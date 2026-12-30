/* Telegram Bot API · the second channel, the one Eastern European drivers keep
   open. No approval process, which is why it is the fallback on day one. */

"use strict";

const { config } = require("../env.js");

function ready() {
  return Boolean(config.telegram.token);
}

async function sendMessage(chatId, text) {
  if (!ready()) throw new Error("telegram not configured: TELEGRAM_BOT_TOKEN");
  const res = await fetch("https://api.telegram.org/bot" + config.telegram.token + "/sendMessage", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: text, disable_web_page_preview: true }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error("telegram send failed: " + (data.description || res.status));
  return data.result;
}

function inbound(body) {
  const message = (body && (body.message || body.edited_message)) || null;
  if (!message || !message.text) return null;
  return {
    channel: "telegram",
    from: String(message.chat.id),
    name: [message.from && message.from.first_name, message.from && message.from.last_name].filter(Boolean).join(" ") || null,
    id: String(message.message_id),
    text: message.text,
    at: message.date ? new Date(message.date * 1000).toISOString() : new Date().toISOString(),
  };
}

module.exports = { ready, sendMessage, inbound };
