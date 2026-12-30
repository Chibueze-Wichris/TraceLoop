/* POST /api/webhooks/telegram
   Telegram can carry a secret token header, so we set one when we register the
   webhook and check it on every call. No secret, no loop. */

"use strict";

const tg = require("../../lib/providers/telegram.js");
const pipeline = require("../../lib/pipeline.js");
const store = require("../../lib/store.js");
const auth = require("../../lib/auth.js");
const { json, readRaw, parseJson, method } = require("../../lib/http.js");

module.exports = async function handler(req, res) {
  if (method(req) !== "POST") return json(res, 405, { ok: false, error: "use POST" });
  const check = auth.verifyTelegram(req);
  if (!check.ok) return json(res, 401, { ok: false, error: "secret token check failed", reason: check.reason });

  const message = tg.inbound(parseJson(await readRaw(req)) || {});
  if (!message) return json(res, 200, { ok: true, ignored: "no text message" });

  const load = await store.findByChat(message.from);
  if (!load) return json(res, 200, { ok: true, ignored: "chat not on any row", from: message.from });

  try {
    const result = await pipeline.onDriverReply({
      loadId: load.id, text: message.text, channel: "telegram", at: null,
    });
    return json(res, 200, { ok: true, load: load.id, mode: result.mode, eta: result.analysis.eta });
  } catch (err) {
    return json(res, 500, { ok: false, error: err.message });
  }
};

module.exports.config = { api: { bodyParser: false } };
