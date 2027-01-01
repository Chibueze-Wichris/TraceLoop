/* TraceLoop · frontend checks in a real browser.
   Each check names the changelog entry it validates. Where an entry recorded a measurement
   or a behaviour, the check re-measures or re-runs that behaviour rather than trusting the
   note. Pages are re-opened before anything that clicks, so no check inherits another's
   state. */

import { ok, eq, includes, excludes } from "../lib/harness.mjs";

const isVisible = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    return !!(el && el.offsetParent !== null);
  }, sel);

export default [
  {
    id: "I1",
    name: "six acts, each with its own id",
    async run(ctx) {
      const page = await ctx.newPage();
      const ids = ["split", "chase", "quiet", "loop", "price", "run"];
      const found = await page.evaluate((list) => list.map((id) => !!document.getElementById(id)), ids);
      eq(found, [true, true, true, true, true, true], "act ids");
      const acts = await page.evaluate(() => document.querySelectorAll("section[data-act]").length);
      eq(acts, 6, "sections with data-act");
    },
  },
  {
    id: "I1",
    name: "the rail has six stops and jumps to the act",
    async run(ctx) {
      const page = await ctx.newPage();
      const stops = await page.evaluate(() => document.querySelectorAll(".rail__stops button").length);
      eq(stops, 6, "rail stops");
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      await page.evaluate(() => document.querySelectorAll(".rail__stops button")[4].click());
      await page.waitForTimeout(900);
      const y = await page.evaluate(() => window.scrollY);
      ok(y > 1000, "the price stop moved the page: scrollY " + y);
    },
  },
  {
    id: "I1",
    name: "no console error and no horizontal overflow at five widths",
    async run(ctx) {
      const page = await ctx.newPage();
      for (const [width, height] of [[1440, 900], [1280, 800], [1024, 768], [390, 844], [1920, 1080]]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(250);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        ok(!wide, "horizontal overflow at " + width + "x" + height);
      }
      eq(ctx.errors, [], "page errors");
    },
  },
  {
    id: "I1",
    name: "the sandbox parses a real reply and fills the row",
    async run(ctx) {
      const page = await ctx.newPage();
      await page.evaluate(() => document.querySelector("#msg").scrollIntoView({ block: "center" }));
      await page.waitForTimeout(400);
      await page.click('.preset[data-preset="pl"]');
      await page.waitForTimeout(400);
      const out = await page.evaluate(() => document.querySelector(".sb__out").innerText.replace(/\s+/g, " "));
      includes(out, "19:26", "sandbox output ETA");
      includes(out, "26 min late", "sandbox output lateness");
    },
  },
  {
    id: "I1",
    name: "reduced motion resolves the page instead of animating it",
    async run(ctx) {
      const page = await ctx.newPage();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      const state = await page.evaluate(() => {
        const card = document.querySelector(".plan");
        const styles = card ? getComputedStyle(card) : null;
        return { opacity: styles ? styles.opacity : null, transform: styles ? styles.transform : null };
      });
      eq(state.opacity, "1", "card opacity with reduced motion");
      eq(state.transform, "none", "card transform with reduced motion");
      await page.emulateMedia({ reducedMotion: "no-preference" });
    },
  },
  {
    id: "I3",
    name: "the split survives in one act only, never in the acts it was cut from",
    async run(ctx) {
      const page = await ctx.newPage();
      const where = await page.evaluate(() =>
        [...document.querySelectorAll(".split")].map((el) => el.closest("section")?.id || "none")
      );
      eq(where, ["loop"], "sections that still use the split");
      const cut = await page.evaluate(() =>
        ["chase", "quiet", "price", "run"].map((id) => {
          const act = document.getElementById(id);
          return { id, split: act.querySelectorAll(".split").length, panes: act.querySelectorAll(".pane").length };
        })
      );
      for (const act of cut) eq(act, { id: act.id, split: 0, panes: 0 }, act.id + " carries no split");
    },
  },
  {
    id: "I5",
    name: "the head is one stage, not a divided screen",
    async run(ctx) {
      const page = await ctx.newPage();
      const head = await page.evaluate(() => {
        const act = document.getElementById("split");
        return {
          panes: act.querySelectorAll(".pane").length,
          split: act.querySelectorAll(".split").length,
          answers: act.querySelectorAll(".hero__answer").length,
          headings: act.querySelectorAll("h1").length,
        };
      });
      eq(head.panes, 0, "#split panes");
      eq(head.split, 0, "#split split grids");
      eq(head.answers, 1, "#split has one answer panel");
      eq(head.headings, 1, "#split has one headline");
    },
  },
  {
    id: "I7",
    name: "every card action names its plan for a screen reader",
    async run(ctx) {
      const page = await ctx.newPage();
      const ctas = await page.evaluate(() =>
        [...document.querySelectorAll(".plan__btn")].map((a) => ({
          href: a.getAttribute("href"),
          sr: (a.querySelector(".sr") || {}).textContent || "",
        }))
      );
      eq(ctas.length, 6, "card actions across both sets");
      for (const cta of ctas) {
        eq(cta.href, "#run", "every card action goes to the sandbox");
        ok(cta.sr.trim().length > 3, "screen-reader suffix present: " + JSON.stringify(cta.sr));
      }
    },
  },
  {
    id: "I10",
    name: "the seller's ledger is off the page",
    async run(ctx) {
      const page = await ctx.newPage();
      const gone = await page.evaluate(() => ({
        cost: !!document.getElementById("cost"),
        text: document.body.innerText.toLowerCase(),
      }));
      ok(!gone.cost, "#cost must not exist");
      excludes(gone.text, "free tier", "page text");
      excludes(gone.text, "ceilings named", "page text");
    },
  },
  {
    id: "I11",
    name: "the board report is off the page",
    async run(ctx) {
      const page = await ctx.newPage();
      const gone = await page.evaluate(() => ({
        board: !!document.getElementById("board"),
        text: document.body.innerText.toLowerCase(),
      }));
      ok(!gone.board, "#board must not exist");
      excludes(gone.text, "veto", "page text");
    },
  },
  {
    id: "I13",
    name: "the price act carries three cards in each set",
    async run(ctx) {
      const page = await ctx.newPage();
      const counts = await page.evaluate(() => ({
        monthly: document.querySelectorAll("#price-monthly .plan").length,
        annual: document.querySelectorAll("#price-annual .plan").length,
      }));
      eq(counts, { monthly: 3, annual: 3 }, "cards per set");
    },
  },
  {
    id: "I18",
    name: "each set is aligned: bands, chips and actions share a top",
    async run(ctx) {
      const page = await ctx.newPage();
      await page.evaluate(() => document.querySelector("#price-head").scrollIntoView({ block: "center" }));
      await page.waitForTimeout(900);
      const read = () =>
        page.evaluate(() => {
          const shown = [...document.querySelectorAll(".plan")].filter((c) => c.offsetParent !== null);
          const tops = (sel) => shown.map((c) => Math.round(c.querySelector(sel).getBoundingClientRect().top));
          return {
            bands: shown.map((c) => Math.round(c.querySelector(".plan__top").getBoundingClientRect().height)),
            chips: tops(".plan__scope"),
            btns: tops(".plan__btn"),
          };
        });
      const annual = await read();
      ok(new Set(annual.bands).size === 1, "annual band heights equal: " + annual.bands);
      eq(new Set(annual.chips).size, 1, "annual chip tops");
      eq(new Set(annual.btns).size, 1, "annual action tops");
      await page.click("#bill-monthly");
      await page.waitForTimeout(700);
      const monthly = await read();
      ok(new Set(monthly.bands).size === 1, "monthly band heights equal: " + monthly.bands);
      eq(new Set(monthly.chips).size, 1, "monthly chip tops");
    },
  },
  {
    id: "I20",
    name: "the page opens on the yearly prices",
    async run(ctx) {
      const page = await ctx.newPage();
      const state = await page.evaluate(() => ({
        annualVisible: document.querySelector("#price-annual").offsetParent !== null,
        monthlyHidden: document.querySelector("#price-monthly").hasAttribute("hidden"),
        head: document.querySelector("#price-head").textContent.trim(),
        prices: [...document.querySelectorAll("#price-annual .plan__price")].map((p) =>
          p.textContent.replace(/\s+/g, " ").trim()
        ),
        per: [...document.querySelectorAll("#price-annual .plan__per")].map((p) => p.textContent.trim()),
      }));
      ok(state.annualVisible, "annual set visible on load");
      ok(state.monthlyHidden, "monthly set hidden on load");
      eq(state.head, "£1,500 a year.", "heading on load");
      eq(state.prices, ["£1,500", "£2,500", "Quoted"], "annual prices");
      eq(state.per, ["a year, billed yearly", "a year, billed yearly", "a year, per desk"], "annual basis lines");
    },
  },
  {
    id: "I21",
    name: "each tab shows one basis and nothing of the other",
    async run(ctx) {
      const page = await ctx.newPage();
      const read = () =>
        page.evaluate(() => {
          const shown = [...document.querySelectorAll(".plans")].filter((p) => p.offsetParent !== null);
          return {
            sets: shown.map((p) => p.id),
            text: shown.map((p) => p.innerText.replace(/\s+/g, " ")).join(" "),
            head: document.querySelector("#price-head").textContent.trim(),
            note: document.querySelector("#billing-note").textContent.trim(),
          };
        });
      const annual = await read();
      eq(annual.sets, ["price-annual"], "one set visible on load");
      excludes(annual.text, "£239", "annual set");
      excludes(annual.text, "£499", "annual set");
      excludes(annual.text, "per month, billed monthly", "annual set");
      eq(annual.head, "£1,500 a year.", "annual heading");
      includes(annual.note, "Showing yearly prices", "annual note");

      await page.click("#bill-monthly");
      await page.waitForTimeout(500);
      const monthly = await read();
      eq(monthly.sets, ["price-monthly"], "one set visible after Monthly");
      excludes(monthly.text, "£1,500", "monthly set");
      excludes(monthly.text, "£2,500", "monthly set");
      excludes(monthly.text, "billed yearly", "monthly set");
      eq(monthly.head, "£239 a month.", "monthly heading");
      includes(monthly.note, "Showing monthly prices", "monthly note");
    },
  },
  {
    id: "I22",
    name: "sterling only: no dollar sign anywhere, three named plans",
    async run(ctx) {
      const page = await ctx.newPage();
      const page1 = await page.evaluate(() => ({
        dollars: (document.body.innerText.match(/\$/g) || []).length,
        names: [...document.querySelectorAll("#price-annual .plan__name")].map((n) =>
          n.textContent.replace(/\s+/g, " ").trim()
        ),
        scopes: [...document.querySelectorAll("#price-annual .plan__scope")].map((s) => s.textContent.trim()),
        savings: [...document.querySelectorAll("#price-annual .plan__equiv")].map((s) => s.textContent.trim()),
      }));
      eq(page1.dollars, 0, "dollar signs on the annual tab");
      eq(page1.names, ["Starter UK", "Pro UK", "Bigger operations quoted"], "plan names");
      eq(page1.scopes, ["up to 300 loads", "up to 500 loads", "quoted in sterling"], "scope chips");
      eq(page1.savings, ["saves £1,368 a year", "saves £3,488 a year"], "stated savings");

      await page.click("#bill-monthly");
      await page.waitForTimeout(400);
      const monthly = await page.evaluate(() => ({
        dollars: (document.body.innerText.match(/\$/g) || []).length,
        prices: [...document.querySelectorAll("#price-monthly .plan__price")].map((p) =>
          p.textContent.replace(/\s+/g, " ").trim()
        ),
      }));
      eq(monthly.dollars, 0, "dollar signs on the monthly tab");
      eq(monthly.prices, ["£239", "£499", "Quoted"], "monthly prices");
    },
  },
  {
    id: "I23",
    name: "two brand buttons: big enough to hit, and they say which is on",
    async run(ctx) {
      const page = await ctx.newPage();
      const buttons = await page.evaluate(() =>
        [...document.querySelectorAll(".billing__tab")].map((b) => ({
          h: Math.round(b.getBoundingClientRect().height),
          selected: b.getAttribute("aria-selected"),
          text: b.innerText.replace(/\s+/g, " ").trim(),
          tabIndex: b.tabIndex,
        }))
      );
      eq(buttons.length, 2, "tab buttons");
      ok(buttons.every((b) => b.h >= 44), "both buttons at least 44px tall: " + buttons.map((b) => b.h));
      includes(buttons[1].text.toLowerCase(), "annual", "second button label");
      includes(buttons[1].text.toLowerCase(), "showing", "the chosen button states it");
      excludes(buttons[0].text.toLowerCase(), "showing", "the unchosen button stays quiet");
      eq(buttons.map((b) => b.selected), ["false", "true"], "aria-selected on load");
      eq(buttons.map((b) => b.tabIndex), [-1, 0], "one tab stop for the pair");
    },
  },
  {
    id: "I23",
    name: "the switch answers a click and keys, and it is one tab stop",
    async run(ctx) {
      const page = await ctx.newPage();
      await page.click("#bill-monthly");
      await page.waitForTimeout(350);
      eq(await isVisible(page, "#price-monthly"), true, "monthly visible after a click");
      eq(await isVisible(page, "#price-annual"), false, "annual hidden after a click");

      await page.focus("#bill-monthly");
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(350);
      const state = await page.evaluate(() => ({
        folder: document.activeElement.id,
        annual: document.querySelector("#price-annual").offsetParent !== null,
        head: document.querySelector("#price-head").textContent.trim(),
      }));
      eq(state.folder, "bill-annual", "focus follows the arrow");
      ok(state.annual, "annual set shown by the arrow key");
      eq(state.head, "£1,500 a year.", "heading follows the arrow");

      await page.keyboard.press("Tab");
      const next = await page.evaluate(() => document.activeElement.className);
      includes(next, "plan__btn", "Tab leaves the group for the first card's action");
    },
  },
  {
    id: "I1",
    name: "every small line clears 4.5:1, and approve waits for a draft",
    async run(ctx) {
      const page = await ctx.newPage();
      const contrast = await page.evaluate(() => {
        const lum = (rgb) => {
          const [r, g, b] = rgb.map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const parse = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
        const bgOf = (el) => {
          let node = el;
          while (node) {
            const bg = getComputedStyle(node).backgroundColor;
            const parts = parse(bg);
            const alpha = (bg.match(/rgba?\([^)]*\)/) || [""])[0].includes("rgba") ? Number((bg.match(/[\d.]+\)/) || ["1)"])[0].slice(0, -1)) : 1;
            if (parts.length === 3 && alpha > 0.5) return parts;
            node = node.parentElement;
          }
          return [10, 12, 14];
        };
        const ratio = (el) => {
          const fg = parse(getComputedStyle(el).color);
          const bg = bgOf(el);
          const a = lum(fg) + 0.05;
          const b = lum(bg) + 0.05;
          return Math.round((Math.max(a, b) / Math.min(a, b)) * 100) / 100;
        };
        const pick = (sel) => {
          const el = document.querySelector(sel);
          return el ? ratio(el) : null;
        };
        return {
          scope: pick(".plan__scope"),
          saving: pick(".plan__equiv"),
          note: pick(".billing__note"),
          tabOn: pick('.billing__tab[aria-selected="true"]'),
          tabOff: pick('.billing__tab[aria-selected="false"]'),
        };
      });
      for (const [name, value] of Object.entries(contrast)) {
        ok(value !== null, "contrast sample for " + name);
        ok(value >= 4.5, "contrast " + name + " is " + value + ":1, needs 4.5");
      }
      const approve = await page.evaluate(() => {
        const btn = document.querySelector("[data-approve]");
        return { disabled: btn ? btn.disabled : null, status: (document.querySelector(".sb__status") || {}).textContent || "" };
      });
      eq(approve.disabled, true, "approve is disabled until there is a draft");
    },
  },
];
