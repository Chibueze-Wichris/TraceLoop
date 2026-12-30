/* TraceLoop · configuration.
   Every value is an environment variable. Nothing is hard coded and nothing is
   read from the browser. An empty string counts as "not configured", so a key
   pasted into the hosting dashboard but left blank behaves like no key at all. */

"use strict";

function get(name, fallback) {
  const v = process.env[name];
  if (v == null || String(v).trim() === "") return fallback === undefined ? null : fallback;
  return String(v).trim();
}

function flag(name, fallback) {
  return (get(name, fallback) || "").toLowerCase() === "on";
}

const config = {
  lane: get("TRACELOOP_LANE", "uk"),
  mode: get("TRACELOOP_MODE", "production"),
  autoSend: flag("TRACELOOP_AUTO_SEND", "off"),
  geminiFallback: flag("TRACELOOP_GEMINI_FALLBACK", "off"),
  company: {
    name: get("TRACELOOP_COMPANY", "Harding Freight"),
    from: get("TRACELOOP_FROM_NAME", "Dawn"),
    replyTo: get("TRACELOOP_REPLY_TO", null),
    bookingLabel: get("TRACELOOP_BOOKING_LABEL", null),
  },
  supabase: {
    url: get("SUPABASE_URL", null),
    key: get("SUPABASE_SERVICE_ROLE_KEY", null),
    table: get("SUPABASE_EVENTS_TABLE", "trace_events"),
  },
  google: {
    clientId: get("GOOGLE_CLIENT_ID", null),
    clientSecret: get("GOOGLE_CLIENT_SECRET", null),
    refreshToken: get("GOOGLE_REFRESH_TOKEN", null),
    sheetId: get("GOOGLE_SHEET_ID", null),
    sheetName: get("GOOGLE_SHEET_NAME", "Loads"),
  },
  whatsapp: {
    token: get("WHATSAPP_TOKEN", null),
    phoneNumberId: get("WHATSAPP_PHONE_NUMBER_ID", null),
    appSecret: get("WHATSAPP_APP_SECRET", null),
    verifyToken: get("WHATSAPP_VERIFY_TOKEN", null),
  },
  telegram: {
    token: get("TELEGRAM_BOT_TOKEN", null),
    webhookSecret: get("TELEGRAM_WEBHOOK_SECRET", null),
  },
  slack: { webhook: get("SLACK_WEBHOOK_URL", null) },
  teams: { webhook: get("TEAMS_WEBHOOK_URL", null) },
  gemini: {
    key: get("GEMINI_API_KEY", null),
    model: get("GEMINI_MODEL", "gemini-2.5-flash"),
  },
  auth: {
    adminToken: get("TRACELOOP_ADMIN_TOKEN", null),
    cronSecret: get("CRON_SECRET", null),
  },
};

/* what the /api/health endpoint is allowed to say out loud: booleans only */
function capabilities() {
  const has = (v) => Boolean(v);
  return {
    parser: true,
    gmail: has(config.google.clientId) && has(config.google.clientSecret) && has(config.google.refreshToken),
    sheets: has(config.google.sheetId) && has(config.google.refreshToken),
    whatsapp: has(config.whatsapp.token) && has(config.whatsapp.phoneNumberId),
    telegram: has(config.telegram.token),
    slack: has(config.slack.webhook),
    teams: has(config.teams.webhook),
    gemini: has(config.gemini.key),
    supabase: has(config.supabase.url) && has(config.supabase.key),
    adminAuth: has(config.auth.adminToken),
    cronAuth: has(config.auth.cronSecret),
  };
}

module.exports = { config, capabilities, get, flag };
