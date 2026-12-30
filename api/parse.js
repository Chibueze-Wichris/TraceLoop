/* POST /api/parse
   The parser, on its own. Public on purpose: it is the one part of the product
   that leaks nothing, and it lets anyone check the demo against the server.

   body: { text, lane?, loadId?, at? }
   out:  { analysis, draft, row }                                             */

"use strict";

const { analyse } = require("../shared/parse.js");
const lanes = require("../shared/lanes.js");
const { compose, opsLine } = require("../lib/compose.js");
const { config } = require("../lib/env.js");
const { json, readRaw, parseJson, method } = require("../lib/http.js");

/* a small burst limit, per instance. Not security, just manners. */
const recent = new Map();
function limited(key) {
  const now = Date.now();
  const hits = (recent.get(key) || []).filter((t) => now - t < 60000);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 500) recent.clear();
  return hits.length > 60;
}

module.exports = async function handler(req, res) {
  if (method(req) !== "POST") return json(res, 405, { ok: false, error: "use POST" });
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0] || "local";
  if (limited(ip)) return json(res, 429, { ok: false, error: "slow down" });

  const raw = await readRaw(req);
  const body = parseJson(raw) || {};
  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim()) return json(res, 400, { ok: false, error: "text is required" });
  if (text.length > 2000) return json(res, 413, { ok: false, error: "text is too long" });

  const laneId = body.lane || config.lane;
  const lane = lanes[laneId] || lanes.uk;
  const analysis = analyse(text, {
    lane: laneId,
    base: body.at || lane.base,
    booking: body.booking || lane.booking,
  });

  const ctx = {
    load: body.loadId || "TRL 4482",
    customer: body.customer || "Priya, Northgate Interiors",
    driver: body.driver || "Marek W.",
    booking: body.booking || lane.booking,
    lane: lane.label,
  };
  const draft = compose(analysis, ctx);

  json(res, 200, {
    ok: true,
    lane: laneId,
    analysis: analysis,
    draft: draft,
    ops: opsLine(analysis, ctx),
    note: "The same module the page runs. No key, no model, no clock drift.",
  });
};
