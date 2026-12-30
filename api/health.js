/* GET /api/health
   The only public statement about configuration. Booleans, never values. */

"use strict";

const { config, capabilities } = require("../lib/env.js");
const pkg = { name: "traceloop", version: "1.0.0" };

module.exports = async function handler(req, res) {
  const { json } = require("../lib/http.js");
  const caps = capabilities();
  const ready = caps.gmail || caps.sheets || caps.whatsapp || caps.telegram;
  json(res, 200, {
    ok: true,
    name: pkg.name,
    version: pkg.version,
    commit: process.env.VERCEL_GIT_COMMIT_SHA || null,
    environment: process.env.VERCEL_ENV || "local",
    mode: ready ? "production" : "unconfigured",
    lane: config.lane,
    autoSend: config.autoSend,
    geminiFallback: config.geminiFallback,
    capabilities: caps,
    endpoints: [
      "POST /api/parse",
      "GET  /api/loads (bearer)",
      "POST /api/approve (bearer)",
      "GET  /api/webhooks/whatsapp (verify)",
      "POST /api/webhooks/whatsapp",
      "POST /api/webhooks/telegram",
      "POST /api/cron/chase (bearer)",
    ],
  });
};
