/* TraceLoop · API checks against the real dev server.
   The runner starts scripts/dev.mjs with test values for the four secrets, so both the
   happy path and every refusal can be checked. Nothing here sends a message: with no
   provider keys the store is in memory and every send is a no-op that records what it
   would have done. */

import { ok, eq, includes, excludes } from "../lib/harness.mjs";

const ADMIN = "test-admin-token";
const CRON = "test-cron-secret";
const VERIFY = "test-verify-token";

async function json(res) {
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body, text };
}

export default [
  {
    id: "I8",
    name: "GET /api/health answers and lists the endpoints",
    async run({ base }) {
      const { status, body } = await json(await fetch(base + "/api/health"));
      eq(status, 200, "health status");
      eq(body.ok, true, "health ok");
      eq(body.name, "traceloop", "health name");
      ok(Array.isArray(body.endpoints) && body.endpoints.length >= 6, "endpoints listed: " + (body.endpoints || []).length);
    },
  },
  {
    id: "I9",
    name: "health reports booleans, never a value",
    async run({ base }) {
      const { text, body } = await json(await fetch(base + "/api/health"));
      excludes(text, ADMIN, "health body");
      excludes(text, VERIFY, "health body");
      excludes(text, "test-app-secret", "health body");
      ok(body.capabilities && typeof body.capabilities === "object", "capabilities object");
      for (const [name, value] of Object.entries(body.capabilities)) {
        eq(typeof value, "boolean", "capability " + name);
      }
      eq(body.lane, "uk", "lane");
    },
  },
  {
    id: "I8",
    name: "POST /api/parse parses the Polish message and writes the draft",
    async run({ base }) {
      const { status, body } = await json(
        await fetch(base + "/api/parse", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: "jestem po Stoke, zjazd 15, jakies 45 min do was, korek przy 16" }),
        })
      );
      eq(status, 200, "parse status");
      eq(body.analysis.eta, "19:26", "parsed ETA");
      eq(body.analysis.band, "auto", "parsed band");
      eq(body.analysis.language, "pl", "parsed language");
      includes(body.draft.subject, "TRL 4482", "draft subject");
    },
  },
  {
    id: "I8",
    name: "parse refuses a GET and an empty body",
    async run({ base }) {
      const get = await fetch(base + "/api/parse");
      eq(get.status, 405, "GET parse status");
      const empty = await fetch(base + "/api/parse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: "" }),
      });
      eq(empty.status, 400, "empty body status");
    },
  },
  {
    id: "I15",
    name: "the sheet is not public: /api/loads needs the bearer token",
    async run({ base }) {
      const denied = await fetch(base + "/api/loads");
      eq(denied.status, 401, "no token");
      const allowed = await json(
        await fetch(base + "/api/loads", { headers: { authorization: "Bearer " + ADMIN } })
      );
      eq(allowed.status, 200, "with token");
      eq(allowed.body.ok, true, "loads ok");
      eq(allowed.body.store, "memory", "store in a keyless run");
      ok(Array.isArray(allowed.body.loads), "loads array");
    },
  },
  {
    id: "I15",
    name: "a person presses send: approve needs the token and a real load",
    async run({ base }) {
      const denied = await fetch(base + "/api/approve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ loadId: "TRL 4482" }),
      });
      eq(denied.status, 401, "approve without token");
      const missing = await fetch(base + "/api/approve", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + ADMIN },
        body: JSON.stringify({ loadId: "TRL 0000" }),
      });
      eq(missing.status, 409, "approve an unknown load");
    },
  },
  {
    id: "I15",
    name: "auto-send is off unless it is switched on",
    async run({ base }) {
      const { body } = await json(await fetch(base + "/api/health"));
      eq(body.autoSend, false, "autoSend flag");
      eq(body.geminiFallback, false, "gemini fallback flag");
    },
  },
  {
    id: "I8",
    name: "the chase endpoint needs the cron secret",
    async run({ base }) {
      const denied = await fetch(base + "/api/cron/chase", { method: "POST" });
      eq(denied.status, 401, "chase without secret");
      const allowed = await json(
        await fetch(base + "/api/cron/chase", {
          method: "POST",
          headers: { authorization: "Bearer " + CRON, "content-type": "application/json" },
          body: "{}",
        })
      );
      eq(allowed.status, 200, "chase with secret");
      eq(allowed.body.ok, true, "chase ok");
    },
  },
  {
    id: "I8",
    name: "the WhatsApp webhook verifies with the token and refuses a wrong one",
    async run({ base }) {
      const good = await fetch(
        base + "/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=" + VERIFY + "&hub.challenge=42"
      );
      eq(good.status, 200, "verify status");
      eq((await good.text()).trim(), "42", "challenge echoed");
      const bad = await fetch(
        base + "/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=42"
      );
      eq(bad.status, 403, "wrong token status");
    },
  },
  {
    id: "I8",
    name: "the Telegram webhook refuses a body with no secret",
    async run({ base }) {
      const res = await fetch(base + "/api/webhooks/telegram", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: { text: "jestem po Stoke, 45 min", chat: { id: 1 } } }),
      });
      ok(res.status === 401 || res.status === 403, "unauthorised telegram webhook status: " + res.status);
    },
  },
  {
    id: "I8",
    name: "the unsigned WhatsApp POST is refused",
    async run({ base }) {
      const res = await fetch(base + "/api/webhooks/whatsapp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ entry: [] }),
      });
      ok(res.status === 401 || res.status === 403, "unsigned webhook status: " + res.status);
    },
  },
];
