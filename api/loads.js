/* GET /api/loads          every row (bearer)
   GET /api/loads?id=TRL%204482   one row
   The sheet holds customer names, so this is not public. */

"use strict";

const store = require("../lib/store.js");
const auth = require("../lib/auth.js");
const { json, method } = require("../lib/http.js");

module.exports = async function handler(req, res) {
  if (method(req) !== "GET") return json(res, 405, { ok: false, error: "use GET" });
  if (!auth.isAdmin(req)) return json(res, 401, { ok: false, error: "bearer token required" });
  const url = new URL(req.url, "http://localhost");
  const id = url.searchParams.get("id");
  if (id) {
    const row = await store.find(id);
    if (!row) return json(res, 404, { ok: false, error: "no such load" });
    return json(res, 200, { ok: true, load: row, store: store.sheetBacked() ? "sheets" : "memory" });
  }
  const rows = await store.list();
  json(res, 200, { ok: true, count: rows.length, loads: rows, store: store.sheetBacked() ? "sheets" : "memory" });
};
