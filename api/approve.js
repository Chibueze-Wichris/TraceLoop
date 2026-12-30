/* POST /api/approve   { loadId, by? }
   A person presses send. This is the only path that emails a customer without
   the auto-send flag, which is why it needs the admin token and writes the name. */

"use strict";

const pipeline = require("../lib/pipeline.js");
const auth = require("../lib/auth.js");
const { json, readRaw, parseJson, method } = require("../lib/http.js");

module.exports = async function handler(req, res) {
  if (method(req) !== "POST") return json(res, 405, { ok: false, error: "use POST" });
  if (!auth.isAdmin(req)) return json(res, 401, { ok: false, error: "bearer token required" });
  const body = parseJson(await readRaw(req)) || {};
  if (!body.loadId) return json(res, 400, { ok: false, error: "loadId is required" });
  try {
    const result = await pipeline.approve(body.loadId, body.by);
    json(res, 200, { ok: true, result: result });
  } catch (err) {
    json(res, 409, { ok: false, error: err.message });
  }
};
