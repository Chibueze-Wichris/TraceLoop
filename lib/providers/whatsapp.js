/* WhatsApp Cloud API · the check-in, and the reply that comes back.
   Free service tier. Outside the 24 hour window a message must use an approved
   template, which is the slow part of onboarding a driver, not the model. */

"use strict";

const { config } = require("../env.js");

const GRAPH = "https://graph.facebook.com/v21.0";

function ready() {
  return Boolean(config.whatsapp.token && config.whatsapp.phoneNumberId);
}

async function call(path, body) {
  if (!ready()) throw new Error("whatsapp not configured: WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID");
  const res = await fetch(GRAPH + "/" + config.whatsapp.phoneNumberId + path, {
    method: "POST",
    headers: { authorization: "Bearer " + config.whatsapp.token, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("whatsapp send failed: " + (data.error && data.error.message ? data.error.message : res.status));
  return data;
}

/* a reply inside an open conversation */
async function sendText(to, text) {
  return call("/messages", {
    messaging_product: "whatsapp",
    to: to,
    type: "text",
    text: { preview_url: false, body: text },
  });
}

/* the first contact with a new driver: an approved template, named in env */
async function sendTemplate(to, name, language, params) {
  return call("/messages", {
    messaging_product: "whatsapp",
    to: to,
    type: "template",
    template: {
      name: name,
      language: { code: language || "en" },
      components: [{ type: "body", parameters: (params || []).map((p) => ({ type: "text", text: p })) }],
    },
  });
}

/* pull the first text message out of a webhook payload */
function inbound(body) {
  const entry = body && body.entry && body.entry[0];
  const change = entry && entry.changes && entry.changes[0];
  const value = change && change.value;
  const message = value && value.messages && value.messages[0];
  if (!message) return null;
  const contact = (value.contacts && value.contacts[0]) || {};
  return {
    channel: "whatsapp",
    from: message.from,
    name: (contact.profile && contact.profile.name) || null,
    id: message.id,
    text: (message.text && message.text.body) || (message.button && message.button.text) || "",
    at: message.timestamp ? new Date(Number(message.timestamp) * 1000).toISOString() : new Date().toISOString(),
  };
}

module.exports = { ready, sendText, sendTemplate, inbound };
