/* Slack or Teams · one line when a load goes late. Both take a JSON webhook, so
   this is one function with two addresses, and either can be absent. */

"use strict";

const { config } = require("../env.js");

function ready() {
  return Boolean(config.slack.webhook || config.teams.webhook);
}

async function post(url, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("alert failed: " + res.status);
  return true;
}

async function notify(text) {
  const sent = [];
  if (config.slack.webhook) {
    await post(config.slack.webhook, { text: text });
    sent.push("slack");
  }
  if (config.teams.webhook) {
    /* the Teams incoming webhook shape is an adaptive card at the root */
    await post(config.teams.webhook, {
      type: "message",
      attachments: [{ contentType: "application/vnd.microsoft.card.adaptive", content: { type: "AdaptiveCard", version: "1.4", body: [{ type: "TextBlock", text: text, wrap: true }] } }],
    });
    sent.push("teams");
  }
  return sent;
}

module.exports = { ready, notify };
