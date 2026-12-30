/* TraceLoop · the tests that decide whether this build is honest.
   No framework. node scripts/test.mjs, exit code 1 on the first failure.

   They check the claims the page makes: the five sample messages land in the
   documented bands, the two lanes both work, the loop writes the row and the
   draft, auto-send stays off unless it is switched on, and a webhook without a
   good signature is refused. */

import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { analyse } = require("../shared/parse.js");
const lanes = require("../shared/lanes.js");
const { compose, opsLine } = require("../lib/compose.js");
const pipeline = require("../lib/pipeline.js");
const auth = require("../lib/auth.js");
const store = require("../lib/store.js");
const health = require("../api/health.js");
const parseApi = require("../api/parse.js");

let passed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log("  ok   " + name);
  } catch (err) {
    failures.push({ name, err });
    console.log("  FAIL " + name + "\n       " + err.message);
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log("  ok   " + name);
  } catch (err) {
    failures.push({ name, err });
    console.log("  FAIL " + name + "\n       " + err.message);
  }
}

function fakeRes() {
  const res = {
    statusCode: 0,
    headers: {},
    body: "",
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = b; },
  };
  return res;
}

function fakeReq(body, headers, method) {
  return { method: method || "POST", headers: headers || {}, rawBody: body, url: "/" };
}

console.log("\nparser · the five sample messages, UK lane\n");

const UK = { lane: "uk", base: "18:41", booking: "19:00" };
const samples = {
  pl: { text: "jestem po Stoke, zjazd 15, jakies 45 min do was, korek przy 16", band: "auto", confidence: 0.9, eta: "19:26", late: 26 },
  en: { text: "just past Stoke services, about 45 mins out, slow at J16", band: "auto", confidence: 0.9, eta: "19:26", late: 26 },
  vague: { text: "bede za chwile, jestem w drodze", band: "escalate", confidence: 0.2, eta: null },
  hedged: { text: "chyba jestem po Crewe, jakies 30 min, moze byc korek", band: "review", confidence: 0.68, eta: "19:11" },
  delivered: { text: "jestem na miejscu, pod brama, czekam na rozladunek", band: "auto", confidence: 0.97, eta: "18:41", arrived: true },
};

for (const [key, expected] of Object.entries(samples)) {
  test(key + " lands in " + expected.band + " at " + expected.confidence, () => {
    const plan = analyse(expected.text, UK);
    assert.equal(plan.band, expected.band);
    assert.equal(plan.confidence, expected.confidence);
    assert.equal(plan.eta, expected.eta);
    if (expected.late !== undefined) assert.equal(plan.lateBy, expected.late);
    if (expected.arrived) assert.equal(plan.kind, "arrived");
  });
}

console.log("\nparser · the US lane, the same loop on I-35\n");

test("Hinglish reply with a number and a place", () => {
  const plan = analyse("bhai, Waxahachie se nikal gaya, 40 minute", { lane: "us" });
  assert.equal(plan.language, "hi");
  assert.equal(plan.band, "auto");
  assert.equal(plan.eta, "12:21");
  assert.equal(plan.lateBy, 6);
});

test("hedged US reply goes to review, not auto", () => {
  const plan = analyse("shayad Hillsboro ke paas hoon, 30 minute", { lane: "us" });
  assert.equal(plan.band, "review");
});

test("both lanes are exported and distinct", () => {
  assert.ok(lanes.uk && lanes.us);
  assert.notEqual(lanes.uk.booking, lanes.us.booking);
});

console.log("\nthe draft\n");

test("auto band writes a signed draft with the late minutes", () => {
  const plan = analyse(samples.pl.text, UK);
  const draft = compose(plan, { load: "TRL 4482", customer: "Priya, Northgate Interiors", driver: "Marek W.", booking: "19:00" });
  assert.ok(draft.subject.includes("19:26"));
  assert.ok(draft.body.includes("26 minutes later"));
  assert.ok(draft.body.endsWith("Dawn\nHarding Freight"));
});

test("escalate band quotes no time at all", () => {
  const plan = analyse(samples.vague.text, UK);
  const draft = compose(plan, { load: "TRL 4482", customer: "Priya, Northgate Interiors", driver: "Marek W.", booking: "19:00" });
  assert.equal(draft.state, "holding reply");
  assert.ok(!/19:\d\d/.test(draft.body));
});

console.log("\nthe loop\n");

await testAsync("UK reply: row written, ops line raised, no send", async () => {
  const result = await pipeline.onDriverReply({ loadId: "TRL 4482", text: samples.pl.text, channel: "whatsapp" });
  assert.equal(result.mode, "draft");
  assert.equal(result.row.eta, "19:26");
  assert.equal(result.row.against_booking, "26 late");
  assert.equal(result.row.sent_at, "");
  assert.ok(result.ops.includes("26 min late"));
  const stored = await store.find("TRL 4482");
  assert.equal(stored.eta, "19:26");
});

await testAsync("US reply: same pipeline, US lane, six minutes late", async () => {
  const result = await pipeline.onDriverReply({ loadId: "DEMO 7741", text: "bhai, Waxahachie se nikal gaya, 40 minute" });
  assert.equal(result.analysis.lane, "us");
  assert.equal(result.row.eta, "12:21");
  assert.equal(result.row.against_booking, "6 late");
});

await testAsync("a vague reply escalates and holds the customer", async () => {
  const result = await pipeline.onDriverReply({ loadId: "TRL 4482", text: samples.vague.text });
  assert.equal(result.mode, "escalated");
  assert.equal(result.analysis.eta, null);
  assert.ok(result.ops.includes("nothing has gone to the customer".toLowerCase()) || result.ops.includes("Nothing has gone"));
});

await testAsync("auto-send stays off by default", async () => {
  assert.equal(require("../lib/env.js").config.autoSend, false);
  const result = await pipeline.onDriverReply({ loadId: "TRL 4482", text: samples.pl.text });
  assert.notEqual(result.mode, "sent");
});

console.log("\nauth\n");

test("admin endpoint refuses a request with no token", () => {
  assert.equal(auth.isAdmin({ headers: {} }), false);
});

test("cron endpoint refuses a request with no token", () => {
  assert.equal(auth.isCron({ headers: {} }), false);
});

test("whatsapp signature check fails closed without a secret", () => {
  const result = auth.verifyWhatsApp("{}", "sha256=deadbeef");
  assert.equal(result.ok, false);
  assert.equal(result.reason, "no_app_secret");
});

await testAsync("whatsapp webhook refuses an unsigned call", async () => {
  const handler = require("../api/webhooks/whatsapp.js");
  const res = fakeRes();
  await handler(fakeReq(JSON.stringify({ entry: [] }), { "x-hub-signature-256": "sha256=nope" }), res);
  assert.equal(res.statusCode, 401);
});

console.log("\nhttp surface\n");

await testAsync("health says what is configured, without leaking values", async () => {
  const res = fakeRes();
  await health(fakeReq(null, {}, "GET"), res);
  const body = JSON.parse(res.body);
  assert.equal(body.ok, true);
  assert.equal(typeof body.capabilities.gmail, "boolean");
  assert.ok(!res.body.includes("refresh_token"));
});

await testAsync("parse endpoint answers with an analysis and a draft", async () => {
  const res = fakeRes();
  await parseApi(fakeReq(JSON.stringify({ text: samples.pl.text }), {}, "POST"), res);
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.analysis.eta, "19:26");
  assert.ok(body.draft.subject.includes("TRL 4482"));
});

await testAsync("parse endpoint rejects an empty body", async () => {
  const res = fakeRes();
  await parseApi(fakeReq(JSON.stringify({ text: "" }), {}, "POST"), res);
  assert.equal(res.statusCode, 400);
});

console.log("\n" + passed + " passed, " + failures.length + " failed\n");
if (failures.length) process.exit(1);
