/* /api/webhooks/whatsapp
   GET  answers Meta's verification handshake.
   POST verifies the signature, reads the driver's text, runs the loop, returns 200
   in under a second so Meta does not retry. */

"use strict";

const wa = require("../../lib/providers/whatsapp.js");
const pipeline = require("../../lib/pipeline.js");
const store = require("../../lib/store.js");
const auth = require("../../lib/auth.js");
const { config } = require("../../lib/env.js");
const { json, readRaw, parseJson, method, text } = require("../../lib/http.js");

module.exports = async function handler(req, res) {
  /* verification */
  if (method(req) === "GET") {
    const url = new URL(req.url, "http://localhost");
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");
    if (mode === "subscribe" && token && token === config.whatsapp.verifyToken) return text(res, 200, challenge || "ok");
    return text(res, 403, "verification failed");
  }

  if (method(req) !== "POST") return json(res, 405, { ok: false, error: "use GET or POST" });

  const raw = await readRaw(req);
  const signature = auth.verifyWhatsApp(raw, req.headers["x-hub-signature-256"]);
  if (!signature.ok) {
    /* fail closed when a secret exists, and say so loudly when it cannot be checked */
    return json(res, 401, { ok: false, error: "signature check failed", reason: signature.reason });
  }

  const body = parseJson(raw) || {};
  const message = wa.inbound(body);
  if (!message || !message.text) return json(res, 200, { ok: true, ignored: "no text message" });

  const load = await store.findByPhone(message.from);
  if (!load) return json(res, 200, { ok: true, ignored: "number not on any row", from: message.from });

  try {
    const result = await pipeline.onDriverReply({
      loadId: load.id, text: message.text, channel: "whatsapp", at: null,
    });
    return json(res, 200, { ok: true, load: load.id, mode: result.mode, eta: result.analysis.eta });
  } catch (err) {
    return json(res, 500, { ok: false, error: err.message });
  }
};

module.exports.config = { api: { bodyParser: false } };
