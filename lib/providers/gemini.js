/* Gemini · the second opinion, and only the second opinion.
   The deterministic parser runs first. If it lands in the escalate band and the
   fallback is switched on, the model gets one job: pull a number and a place out
   of the text, and say how sure it is. It never writes the customer email. */

"use strict";

const { config } = require("../env.js");

function ready() {
  return Boolean(config.gemini.key);
}

const SCHEMA = {
  type: "object",
  properties: {
    minutes: { type: "number", description: "minutes until arrival, or -1 if the message has no usable time" },
    place: { type: "string", description: "the place the driver named, in English, or an empty string" },
    arrived: { type: "boolean" },
    language: { type: "string" },
    confidence: { type: "number" },
  },
  required: ["minutes", "place", "arrived", "language", "confidence"],
};

async function extract(text, laneLabel) {
  if (!ready()) throw new Error("gemini not configured: GEMINI_API_KEY");
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + config.gemini.model + ":generateContent?key=" + config.gemini.key;
  const body = {
    contents: [{ role: "user", parts: [{ text: "A truck driver was asked for an arrival time on the lane " + laneLabel + ". Their message: " + JSON.stringify(text) + "\nReturn only the fields in the schema. If there is no number, use -1. Do not guess a place that was not named." }] }],
    generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA },
  };
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("gemini failed: " + (data.error && data.error.message ? data.error.message : res.status));
  const part = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0];
  if (!part || !part.text) throw new Error("gemini returned no text");
  return JSON.parse(part.text);
}

module.exports = { ready, extract };
