#!/usr/bin/env node
/* TraceLoop · the whole test suite.

   node tests/run.mjs              every check
   node tests/run.mjs --only api   one group: api, frontend or repo
   node tests/run.mjs --list       names only, nothing runs

   A run starts the real dev server on a free port, drives the real page in Chromium, and
   tags every check with the changelog entry it validates. It writes the same table to
   lab/test-report.md and exits 1 if anything fails. */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Suite, ok, eq as eqList } from "./lib/harness.mjs";
import { startServer } from "./lib/server.mjs";
import { launchBrowser } from "./lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GROUPS = ["repo", "api", "frontend"];

const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i === -1 ? null : argv[i + 1] || true;
};

const only = flag("--only");
const listOnly = argv.includes("--list");

if (only && only !== true && !GROUPS.includes(only)) {
  console.error("unknown group " + only + ": choose one of " + GROUPS.join(", "));
  process.exit(2);
}

const chosen = only && only !== true ? [only] : GROUPS;

async function main() {
  const cases = {};
  for (const group of chosen) {
    cases[group] = (await import("./cases/" + group + ".mjs")).default;
  }

  if (listOnly) {
    for (const group of chosen) {
      console.log(group);
      for (const c of cases[group]) console.log("  " + c.id.padEnd(4) + " " + c.name);
    }
    return 0;
  }

  const suite = new Suite("TraceLoop", { live: true });
  const started = Date.now();
  const server = await startServer();
  const counts = {};
  let browser = null;

  try {
    if (chosen.includes("frontend")) {
      try {
        browser = await launchBrowser();
      } catch (err) {
        console.error(err.message);
        return 1;
      }
    }

    /* one context for the whole run: closing the only context takes the bundled Chromium
       down with it, so pages come and go inside this one instead */
    const context = browser
      ? await browser.newContext({ viewport: { width: 1440, height: 900 } })
      : null;

    const ctx = {
      base: server.base,
      root: ROOT,
      browser,
      errors: [],
      _page: null,
      async newPage(width = 1440, height = 900) {
        if (!browser || !browser.isConnected()) {
          throw new Error("the browser went away: rerun with CHROME_PATH set, or install the system libraries");
        }
        if (this._page) await this._page.close();
        const page = await context.newPage();
        await page.setViewportSize({ width, height });
        page.setDefaultTimeout(20000);
        page.on("pageerror", (err) => this.errors.push("pageerror: " + err.message));
        page.on("console", (m) => {
          if (m.type() === "error") this.errors.push("console: " + m.text());
        });
        /* the page keeps a clock ticking, so "networkidle" never settles: wait for the DOM
           and for the price act, which is built by the last script on the page */
        await page.goto(this.base + "/", { waitUntil: "domcontentloaded" });
        await page.waitForSelector("#price-annual .plan", { state: "attached" });
        await page.waitForFunction(() => document.querySelectorAll(".rail__stops button").length === 6);
        await page.waitForTimeout(400);
        this._page = page;
        return page;
      },
    };

    for (const group of chosen) {
      console.log("\n" + group);
      const before = suite.results.length;
      for (const c of cases[group]) {
        await suite.check(c.id, c.name, () =>
          Promise.race([
            c.run(ctx),
            new Promise((_, reject) => setTimeout(() => reject(new Error("timed out after 90s")), 90000)),
          ])
        );
      }
      const slice = suite.results.slice(before);
      counts[group] = [slice.filter((r) => r.ok).length, slice.length];
    }

    if (chosen.includes("frontend")) {
      await suite.check("I1", "no console error anywhere in the run", () => {
        if (ctx.errors.length) throw new Error(ctx.errors.join("; "));
      });
      counts.frontend[1] += 1;
      if (suite.results[suite.results.length - 1].ok) counts.frontend[0] += 1;
    }

    /* two checks on the log itself: the summary and the entry headings must agree, and
       every entry must have at least one check carrying its number, or the entry is an
       untested claim. Both are whole-suite invariants, so a single group cannot satisfy
       them and they only run on a full run. */
    const wholeRun = chosen.length === GROUPS.length;
    const log = await fs.readFile(path.join(ROOT, "docs", "INSTRUCTION-LOG.md"), "utf8");
    if (!wholeRun) {
      console.log("  (the two log checks are whole-suite and only run without --only)");
    }
    const entries = [...log.matchAll(/^I(\d+) · /gm)].map((m) => "I" + m[1]);

    if (wholeRun) await suite.check("I17", "the glance list and the entry headings agree", () => {
      ok(entries.length >= 24, "entries in the log: " + entries.length);
      const glance = log.slice(log.indexOf("AT A GLANCE"), log.indexOf("\nI1 · "));
      const listed = [...glance.matchAll(/^I(\d+)\s/gm)].map((m) => "I" + m[1]);
      eqList(listed, entries, "the glance list and the entry headings must agree");
      const numbers = entries.map((id) => Number(id.slice(1)));
      eqList(numbers, numbers.map((_, i) => i + 1), "entries are numbered 1 to n with no gap");
    });

    if (wholeRun) await suite.check("I25", "every entry in the changelog has at least one automated check", () => {
      /* this check is itself tagged I25, so it counts towards covering I25 */
      const tagged = new Set(["I25", ...suite.results.map((r) => r.id)]);
      const uncovered = entries.filter((id) => !tagged.has(id));
      if (uncovered.length) throw new Error("entries with no check: " + uncovered.join(", "));
      console.log("  covered: " + entries.length + " entries, " + tagged.size + " distinct numbers used");
    });

    if (wholeRun) {
      counts.log = [suite.results.slice(-2).filter((r) => r.ok).length, 2];
    }

    if (ctx._page) await ctx._page.close();
    if (context) await context.close();
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.stop();
  }

  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const total = suite.results.length;
  for (const [group, [good, all]] of Object.entries(counts)) {
    console.log(group.padEnd(9) + good + "/" + all);
  }
  console.log("\n" + suite.passed + "/" + total + " passed in " + seconds + "s");
  if (suite.failed.length) {
    console.log("failed: " + suite.failed.map((f) => f.id).join(", "));
  }

  const report = [
    "# Test report",
    "",
    "Generated by `node tests/run.mjs` on " + new Date().toISOString().slice(0, 10) + ".",
    "",
    "| Entry | Check | Result |",
    "| --- | --- | --- |",
    ...suite.results.map(
      (r) => "| " + r.id + " | " + r.name.replace(/\|/g, "\\|") + " | " + (r.ok ? "pass" : "**fail**") + " |"
    ),
    "",
    suite.passed + " of " + total + " checks passed in " + seconds + "s.",
    "",
  ].join("\n");

  await fs.mkdir(path.join(ROOT, "lab"), { recursive: true });
  await fs.writeFile(path.join(ROOT, "lab", "test-report.md"), report);

  return suite.failed.length ? 1 : 0;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    console.error(err && err.stack ? err.stack : err);
    process.exit(1);
  });
