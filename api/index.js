/* GET /api  · what this deployment is, in one screen. */

"use strict";

const { json } = require("../lib/http.js");
const { capabilities, config } = require("../lib/env.js");

module.exports = async function handler(req, res) {
  json(res, 200, {
    name: "TraceLoop API",
    docs: "/docs/PRODUCTION.md",
    lane: config.lane,
    autoSend: config.autoSend,
    capabilities: capabilities(),
    routes: {
      "POST /api/parse": "parse a driver message, public",
      "GET /api/loads": "list the rows, bearer token",
      "POST /api/approve": "send an approved draft, bearer token",
      "POST /api/cron/chase": "check in on quiet loads, cron secret",
      "GET, POST /api/webhooks/whatsapp": "Meta webhook",
      "POST /api/webhooks/telegram": "Telegram webhook",
      "GET /api/health": "configuration booleans",
    },
  });
};
