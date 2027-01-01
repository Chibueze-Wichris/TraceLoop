/* POST /api/cron/chase   { afterMinutes? }
   Quiet loads get one polite check-in on the channel the driver already uses.
   Point a scheduler at it, or call it by hand with the cron secret. */

"use strict";

const pipeline = require("../../lib/pipeline.js");
const auth = require("../../lib/auth.js");
const { json, readRaw, parseJson, method } = require("../../lib/http.js");

module.exports = async function handler(req, res) {
  const m = method(req);
  if (m !== "POST" && m !== "GET") return json(res, 405, { ok: false, error: "use POST" });
  if (!auth.isCron(req)) return json(res, 401, { ok: false, error: "cron secret required" });
  const body = m === "POST" ? (parseJson(await readRaw(req)) || {}) : {};
  const url = new URL(req.url, "http://localhost");
  const after = body.afterMinutes || url.searchParams.get("afterMinutes") || 25;
  try {
    const result = await pipeline.chase({ afterMinutes: after });
    json(res, 200, { ok: true, afterMinutes: Number(after), result: result });
  } catch (err) {
    json(res, 500, { ok: false, error: err.message });
  }
};
