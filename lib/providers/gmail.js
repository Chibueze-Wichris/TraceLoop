/* Gmail · the trigger, the draft, and the send the human approves.
   OAuth refresh token, minimum scopes: gmail.modify.
   Nothing here runs unless all three Google values are set. */

"use strict";

const { config } = require("../env.js");

let cache = { token: null, expiresAt: 0 };

function ready() {
  const g = config.google;
  return Boolean(g.clientId && g.clientSecret && g.refreshToken);
}

async function accessToken() {
  if (!ready()) throw new Error("gmail not configured: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN");
  if (cache.token && Date.now() < cache.expiresAt - 30000) return cache.token;
  const body = new URLSearchParams({
    client_id: config.google.clientId,
    client_secret: config.google.clientSecret,
    refresh_token: config.google.refreshToken,
    grant_type: "refresh_token",
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error("gmail token exchange failed: " + (data.error_description || data.error || res.status));
  cache = { token: data.access_token, expiresAt: Date.now() + (data.expires_in || 3600) * 1000 };
  return cache.token;
}

async function call(path, init) {
  const token = await accessToken();
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me" + path, Object.assign({}, init, {
    headers: Object.assign({ authorization: "Bearer " + token, "content-type": "application/json" }, (init && init.headers) || {}),
  }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("gmail " + path + " failed: " + (data.error && data.error.message ? data.error.message : res.status));
  return data;
}

/* find the customer's question: unread, matching the load reference */
async function findQuestions(loadId, max) {
  const q = encodeURIComponent('is:unread newer_than:1d "' + loadId + '"');
  const data = await call("/messages?q=" + q + "&maxResults=" + (max || 5));
  return data.messages || [];
}

function rfc822(parts) {
  const lines = [
    "To: " + parts.to,
    "Subject: " + parts.subject,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
  ];
  if (config.company.replyTo) lines.push("From: " + config.company.replyTo);
  if (parts.threadId) lines.push("In-Reply-To: " + parts.threadId);
  lines.push("", parts.body);
  return lines.join("\r\n");
}

function base64url(str) {
  return Buffer.from(str, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/* a draft, because a person still presses send unless the switch is on */
async function createDraft(parts) {
  const raw = base64url(rfc822(parts));
  const data = await call("/drafts", {
    method: "POST",
    body: JSON.stringify({ message: { raw: raw } }),
  });
  return { id: data.id, messageId: data.message && data.message.id };
}

async function sendDraft(draftId) {
  const data = await call("/drafts/send", { method: "POST", body: JSON.stringify({ id: draftId }) });
  return { messageId: data.id, threadId: data.threadId };
}

/* used when TRACELOOP_AUTO_SEND=on and the band is auto */
async function send(parts) {
  const raw = base64url(rfc822(parts));
  const data = await call("/messages/send", { method: "POST", body: JSON.stringify({ raw: raw }) });
  return { messageId: data.id, threadId: data.threadId };
}

module.exports = { ready, accessToken, findQuestions, createDraft, sendDraft, send, rfc822, base64url };
