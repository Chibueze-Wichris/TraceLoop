/* TraceLoop · checks that read the repository rather than the rendered page.
   One check per claim in the changelog that lives in a file: the log itself, the keys
   guide, the README, the positioning sheet, the cache headers, the asset versions. */

import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ok, eq, includes, excludes, matches } from "../lib/harness.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

/* the 21 names that must be filled in, kept in one place so every environment check
   measures against the same list */
const CORE_VARS = [
  "TRACELOOP_LANE", "TRACELOOP_AUTO_SEND", "TRACELOOP_COMPANY", "GOOGLE_SHEET_NAME",
  "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN", "GOOGLE_SHEET_ID",
  "WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_APP_SECRET", "WHATSAPP_VERIFY_TOKEN",
  "TELEGRAM_BOT_TOKEN", "TELEGRAM_WEBHOOK_SECRET", "SLACK_WEBHOOK_URL", "TEAMS_WEBHOOK_URL",
  "GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "TRACELOOP_ADMIN_TOKEN",
  "CRON_SECRET",
];

/* read one environment entry out of the log: its text, and every variable it names.
   A name there is upper case with at least one underscore, which keeps the entry's own
   headings (WHAT, WHY, RESULT) out of the list. */
const envEntry = (id) => {
  const log = read("docs/INSTRUCTION-LOG.md");
  const start = log.indexOf(id + " · ");
  ok(start > -1, id + " heading present");
  const rest = log.slice(start);
  /* the heading sits between two rules, so look past the one right after it */
  const body = rest.slice(rest.search(/\n={60,}/) + 1);
  const end = body.search(/\n={60,}/);
  const block = end === -1 ? body : body.slice(0, end);
  const named = new Set([...block.matchAll(/\b([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)\b/g)].map((m) => m[1]));
  return { block, named };
};

const noValues = (block, id) => {
  for (const line of block.split("\n")) {
    ok(!/=[A-Za-z0-9_\-]{12,}/.test(line), "no value may sit in " + id + ": " + line.trim());
  }
};

export default [
  {
    id: "I1",
    name: "index.html carries no key, token or bearer value",
    run() {
      const html = read("index.html");
      excludes(html, "Bearer ", "index.html");
      excludes(html, "api_key", "index.html");
      excludes(html, "service_role", "index.html");
      const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
      ok(scripts.every((s) => !/^https?:/.test(s)), "every script is local, none fetched from a CDN");
      const own = scripts.filter((s) => s.startsWith("assets/js/"));
      eq(own.length, 2, "the page's own scripts");
      eq(
        scripts.filter((s) => s.startsWith("shared/")),
        ["shared/lanes.js", "shared/parse.js"],
        "the shared modules"
      );
    },
  },
  {
    id: "I2",
    name: "two font families, no em dashes, no act counters",
    run() {
      const css = read("assets/css/site.css");
      const faces = [...css.matchAll(/@font-face\{/g)].length;
      eq(faces, 2, "@font-face blocks");
      const html = read("index.html");
      excludes(html, "\u2014", "index.html (em dash)");
      ok(!/\b0\d\s*\/\s*0\d\b/.test(html), "no 01 / 06 style act counters");
    },
  },
  {
    id: "I4",
    name: "README carries the live address",
    run() {
      includes(read("README.md"), "https://traceloop-night.vercel.app/", "README live URL");
    },
  },
  {
    id: "I6",
    name: "the log is committed and the README points at it",
    run() {
      ok(fs.existsSync(path.join(root, "docs/INSTRUCTION-LOG.md")), "docs/INSTRUCTION-LOG.md exists");
      /* lab/ holds screenshots and is ignored on purpose: the log itself must be committed */
      execFileSync("git", ["ls-files", "--error-unmatch", "docs/INSTRUCTION-LOG.md"], { cwd: root });
      includes(read("README.md"), "docs/INSTRUCTION-LOG.md", "the README points at the committed log");
    },
  },
  {
    id: "I9",
    name: "every variable the code reads is written down in .env.example",
    run() {
      const env = read(".env.example");
      const documented = new Set([...env.matchAll(/^([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1]));
      for (const name of CORE_VARS) ok(documented.has(name), ".env.example documents " + name);
      eq(CORE_VARS.length, 21, "core variable count");
      /* nothing secret may carry a value in the example file */
      for (const line of env.split("\n")) {
        const m = line.match(/^([A-Z][A-Z0-9_]+)=(.*)$/);
        if (!m) continue;
        const value = m[2].trim();
        ok(!/^[A-Za-z0-9_\-]{20,}$/.test(value), m[1] + " must not ship a value");
      }
    },
  },
  {
    id: "I12",
    name: "the keys guide covers all eight groups and all 26 names",
    run() {
      const guide = read("docs/KEYS-STEP-BY-STEP.md");
      for (let g = 1; g <= 8; g += 1) includes(guide, "## Group " + g, "guide group " + g);
      const guideNames = new Set([...guide.matchAll(/`([A-Z][A-Z0-9_]{5,})`/g)].map((m) => m[1]));
      eq(guideNames.size, 26, "distinct variable names in the guide");
      const env = read(".env.example");
      for (const name of guideNames) {
        includes(env, name + "=", ".env.example has " + name);
      }
    },
  },
  {
    id: "I8",
    name: "every relative require in api/ and lib/ points at a file that exists",
    run() {
      const files = [];
      const walk = (rel) => {
        for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
          const next = rel + "/" + entry.name;
          if (entry.isDirectory()) walk(next);
          else if (entry.name.endsWith(".js")) files.push(next);
        }
      };
      walk("api");
      walk("lib");
      ok(files.length > 10, "files scanned: " + files.length);
      for (const file of files) {
        const source = fs.readFileSync(path.join(root, file), "utf8");
        for (const [, target] of source.matchAll(/require\("(\.[^"]+)"\)/g)) {
          const resolved = path.resolve(path.dirname(path.join(root, file)), target);
          ok(
            fs.existsSync(resolved) || fs.existsSync(resolved + ".js"),
            file + ' requires "' + target + '", which is not there'
          );
        }
      }
    },
  },
  {
    id: "I26",
    name: "the variables I26 reports on are the documented ones, and it carries no value",
    run() {
      const { block, named } = envEntry("I26");
      ok(named.size >= 15, "variables named in I26: " + named.size);
      const env = read(".env.example");
      for (const name of named) {
        includes(env, name + "=", "I26 names " + name + ", so .env.example must document it");
      }
      noValues(block, "I26");
    },
  },
  {
    id: "I27",
    name: "the two environment readings together account for all 21 required names",
    run() {
      const first = envEntry("I26");
      const second = envEntry("I27");
      ok(second.named.size >= 5, "variables named in I27: " + second.named.size);
      const seen = new Set([...first.named, ...second.named]);
      const unaccounted = CORE_VARS.filter((name) => !seen.has(name));
      ok(
        unaccounted.length === 0,
        "named in neither environment entry: " + unaccounted.join(", ")
      );
      noValues(first.block, "I26");
      noValues(second.block, "I27");
    },
  },
  {
    id: "I14",
    name: "every log entry is atomic: YOU SAID, WHAT, WHY, RESULT",
    run() {
      const log = read("docs/INSTRUCTION-LOG.md");
      const parts = log.split(/^={60,}$/m);
      const blocks = [];
      for (let i = 0; i < parts.length; i += 1) {
        const part = parts[i];
        if (!/^I\d+ · /m.test(part)) continue;
        /* a heading sits alone between two rules: carry its body along */
        if (!part.includes("YOU SAID") && i + 1 < parts.length) {
          blocks.push(part + "\n" + parts[i + 1]);
          i += 1;
        } else {
          blocks.push(part);
        }
      }
      ok(blocks.length >= 24, "entry blocks found: " + blocks.length);
      for (const block of blocks) {
        const id = (block.match(/^I\d+/m) || ["?"])[0];
        for (const part of ["YOU SAID", "WHAT", "WHY", "RESULT"]) {
          ok(block.includes(part), id + " has " + part);
        }
      }
    },
  },
  {
    id: "I16",
    name: "the README names the log",
    run() {
      includes(read("README.md"), "docs/INSTRUCTION-LOG.md", "README log pointer");
    },
  },
  {
    id: "I17",
    name: "the log is complete: every entry numbered, every entry in the glance list",
    run() {
      const log = read("docs/INSTRUCTION-LOG.md");
      const entries = [...log.matchAll(/^I(\d+) · /gm)].map((m) => Number(m[1]));
      ok(entries.length > 0, "entries found");
      const expected = entries.map((_, i) => i + 1);
      eq(entries, expected, "entry numbers run 1..n with no gaps");
      const glance = [...log.matchAll(/^I(\d+)\s\s/gm)].map((m) => Number(m[1]));
      eq(glance, expected, "at-a-glance rows match the entries");
      const ledger = (log.match(/\n {2}[0-9a-f]{7} {2}2026-/g) || []).length;
      ok(ledger >= 20, "ledger commit rows: " + ledger);
    },
  },
  {
    id: "I19",
    name: "the verbatim rule lives in RULES FOR THIS LOG, not in an entry",
    run() {
      const log = read("docs/INSTRUCTION-LOG.md");
      const index = log.indexOf("RULES FOR THIS LOG");
      ok(index > 0, "RULES FOR THIS LOG section exists");
      const rules = log.slice(index);
      includes(rules, "keep my instructions verbatim", "the rule itself");
      includes(rules, "Spelling and sentence capitals are normalised", "how quotes are cleaned");
    },
  },
  {
    id: "I23",
    name: "assets are versioned and the page can never pair fresh HTML with stale chrome",
    run() {
      const html = read("index.html");
      matches(html, /assets\/css\/site\.css\?v=\d+/, "versioned stylesheet");
      matches(html, /assets\/js\/engine\.js\?v=\d+/, "versioned engine");
      matches(html, /assets\/js\/night\.js\?v=\d+/, "versioned night data");
      includes(html, ".plans[hidden]{display:none !important}", "inline critical rule");
      const cfg = JSON.parse(read("vercel.json"));
      const bySource = Object.fromEntries(cfg.headers.map((h) => [h.source, h.headers[0].value]));
      includes(bySource["/"], "no-cache", "root cache header");
      includes(bySource["/index.html"], "no-cache", "index cache header");
      includes(bySource["/assets/css/(.*)"], "must-revalidate", "css cache header");
      includes(bySource["/assets/js/(.*)"], "must-revalidate", "js cache header");
      includes(bySource["/assets/fonts/(.*)"], "immutable", "fonts stay immutable");
    },
  },
  {
    id: "I24",
    name: "the positioning sheet matches the market and the prices on the page",
    run() {
      const sheet = read("docs/POSITIONING.md");
      includes(sheet, "United Kingdom only", "market");
      includes(sheet, "No dollar sign", "sterling rule");
      for (const figure of ["£239", "£1,500", "£499", "£2,500", "Quoted"]) {
        includes(sheet, figure, "positioning figure");
      }
      includes(sheet, "A person presses send", "human in the loop");
      includes(read("README.md"), "docs/POSITIONING.md", "README names the sheet");
    },
  },
];
