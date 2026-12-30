/* TraceLoop · who is allowed to call what.
   Admin calls need a bearer token. Cron needs its own secret. Webhooks need the
   sender's signature, checked against the shared secret, never against trust. */

"use strict";

const crypto = require("node:crypto");
const { config } = require("./env.js");

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function bearer(req) {
  const header = String(req.headers.authorization || "");
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function isAdmin(req) {
  if (!config.auth.adminToken) return false;
  return safeEqual(bearer(req), config.auth.adminToken);
}

function isCron(req) {
  if (!config.auth.cronSecret) return false;
  return safeEqual(bearer(req), config.auth.cronSecret);
}

/* Meta sends X-Hub-Signature-256: sha256=<hex hmac of the raw body> */
function verifyWhatsApp(raw, header) {
  if (!config.whatsapp.appSecret) return { ok: false, reason: "no_app_secret" };
  if (!header) return { ok: false, reason: "no_signature" };
  if (raw && typeof raw === "object" && raw.preParsed) return { ok: false, reason: "raw_body_unavailable" };
  const expected = "sha256=" + crypto.createHmac("sha256", config.whatsapp.appSecret).update(raw, "utf8").digest("hex");
  return { ok: safeEqual(expected, header), reason: "signature" };
}

function verifyTelegram(req) {
  if (!config.telegram.webhookSecret) return { ok: false, reason: "no_webhook_secret" };
  const header = req.headers["x-telegram-bot-api-secret-token"];
  return { ok: safeEqual(header, config.telegram.webhookSecret), reason: "secret_token" };
}

module.exports = { isAdmin, isCron, bearer, verifyWhatsApp, verifyTelegram, safeEqual };
