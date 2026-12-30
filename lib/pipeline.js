/* TraceLoop · the loop itself.
   One driver reply goes in. What comes out: a typed plan, a row in the sheet,
   one line to Slack or Teams if the load is late, a draft for a person to sign,
   and, only if the switch is on and the band is auto, a send.

   Every step is recorded and returned, because the product's promise is that the
   answer can be reconstructed. Nothing here decides to email a customer without
   either a human or an explicit environment flag. */

"use strict";

const { config } = require("./env.js");
const { analyse } = require("../shared/parse.js");
const lanes = require("../shared/lanes.js");
const store = require("./store.js");
const audit = require("./audit.js");
const alerts = require("./providers/alerts.js");
const gmail = require("./providers/gmail.js");
const whatsapp = require("./providers/whatsapp.js");
const telegram = require("./providers/telegram.js");

/* the real clock, in the lane's timezone, as HH:MM */
function clockIn(tz, date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz || "UTC", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(date || new Date());
  const h = parts.find((p) => p.type === "hour");
  const m = parts.find((p) => p.type === "minute");
  return (h ? h.value : "00") + ":" + (m ? m.value : "00");
}

function statusText(plan) {
  if (plan.kind === "arrived") return "On site";
  if (plan.eta == null) return "Unknown, asking the driver";
  if (plan.place) return "Past " + plan.place.replace(/^past\s+/i, "") + (plan.traffic ? ", traffic" : "");
  return plan.traffic ? "Moving, traffic" : "Moving";
}

function blankRow(id) {
  return {
    id: id, customer: "", driver: "", channel: "whatsapp", lane: config.lane, booked: "",
    eta: "", against_booking: "", status: "", confidence: "", band: "", last_contact: "",
    draft_id: "", draft_subject: "", approved_by: "", sent_at: "", auto_send: config.autoSend ? "on" : "off",
  };
}

/* the reply arrives: parse, row, alert, draft, maybe send */
async function onDriverReply(input) {
  const steps = [];
  const found = await store.find(input.loadId);
  const record = Object.assign(blankRow(input.loadId), found || {});
  const laneId = input.lane || record.lane || config.lane || "uk";
  const lane = lanes[laneId] || lanes.uk;
  /* a seeded demo row keeps its sample clock; a real row uses the wall clock in
     the lane's timezone, which is the only clock a customer cares about */
  const base = input.at || (record.demo ? (record.last_contact || lane.base) : clockIn(lane.tz));
  const booking = record.booked || lane.booking;

  const plan = analyse(input.text, { lane: laneId, base: base, booking: booking });
  steps.push({ step: "parse", band: plan.band, confidence: plan.confidence, eta: plan.eta, language: plan.language, source: plan.source });

  const ctx = {
    load: record.id,
    customer: record.customer,
    driver: record.driver,
    booking: booking,
    lane: lane.label,
  };
  const compose = require("./compose.js");
  const draft = compose.compose(plan, ctx);
  const ops = compose.opsLine(plan, ctx);

  const row = Object.assign({}, record, {
    lane: laneId,
    booked: booking,
    eta: plan.eta || "",
    against_booking: plan.lateBy == null ? "" : (plan.lateBy > 0 ? plan.lateBy + " late" : Math.abs(plan.lateBy) + " early"),
    status: statusText(plan),
    confidence: String(plan.confidence),
    band: plan.band,
    last_contact: plan.at,
    draft_subject: draft.subject,
    auto_send: config.autoSend ? "on" : "off",
  });

  let mode = plan.band === "escalate" ? "escalated" : plan.band === "review" ? "review" : "draft";

  /* the draft is written whatever the band: a holding reply is still a reply */
  if (gmail.ready() && record.customer) {
    try {
      const made = await gmail.createDraft({
        to: input.customerEmail || record.customer_email || config.company.replyTo || "",
        subject: draft.subject,
        body: draft.body,
      });
      row.draft_id = made.id || "";
      steps.push({ step: "draft", provider: "gmail", id: made.id });
    } catch (err) {
      steps.push({ step: "draft", error: err.message });
    }
  } else {
    steps.push({ step: "draft", stored: "local", reason: gmail.ready() ? "no recipient" : "gmail not configured" });
  }

  /* auto-send is a switch, and it only fires on the auto band */
  if (config.autoSend && plan.band === "auto" && gmail.ready()) {
    try {
      const sent = await gmail.send({
        to: input.customerEmail || record.customer_email || config.company.replyTo || "",
        subject: draft.subject,
        body: draft.body,
      });
      row.sent_at = new Date().toISOString();
      row.approved_by = "auto:" + config.company.from;
      mode = "sent";
      steps.push({ step: "send", provider: "gmail", id: sent.messageId, auto: true });
    } catch (err) {
      steps.push({ step: "send", error: err.message });
    }
  }

  await store.save(row);
  steps.push({ step: "row", wrote: store.sheetBacked() ? "sheets" : "memory" });

  if (ops && alerts.ready()) {
    try {
      const channels = await alerts.notify(ops);
      steps.push({ step: "alert", channels: channels });
    } catch (err) {
      steps.push({ step: "alert", error: err.message });
    }
  }

  await audit.log({
    kind: "driver_reply",
    load: record.id,
    channel: input.channel || record.channel,
    language: plan.language,
    band: plan.band,
    confidence: plan.confidence,
    eta: plan.eta,
    mode: mode,
    text: String(input.text || "").slice(0, 500),
  });

  return { mode: mode, analysis: plan, row: row, draft: draft, ops: ops, steps: steps };
}

/* the check-in, sent on the channel the driver already answers on */
async function sendCheckIn(load) {
  const text = "Hi " + String(load.driver || "").split(" ")[0] + ", where are you on " + load.id +
    "? A rough number of minutes is fine, in any language.";
  if (load.channel === "telegram" && telegram.ready()) {
    return { channel: "telegram", sent: await telegram.sendMessage(load.telegram_chat_id, text) };
  }
  if (whatsapp.ready()) {
    return { channel: "whatsapp", sent: await whatsapp.sendText(load.whatsapp_number, text) };
  }
  throw new Error("no channel configured: set WHATSAPP_TOKEN or TELEGRAM_BOT_TOKEN, and the driver's number on the row");
}

/* the cron: loads with no ETA that have gone quiet */
async function chase(options) {
  const opts = options || {};
  const minutes = Number(opts.afterMinutes || 25);
  const rows = await store.stale(minutes);
  const done = [];
  for (const row of rows) {
    try {
      const result = await sendCheckIn(row);
      done.push({ load: row.id, channel: result.channel, ok: true });
      await audit.log({ kind: "check_in", load: row.id, channel: result.channel });
    } catch (err) {
      done.push({ load: row.id, ok: false, error: err.message });
    }
  }
  return { checked: rows.length, sent: done };
}

/* a person presses send */
async function approve(loadId, by) {
  const row = await store.find(loadId);
  if (!row) throw new Error("no such load: " + loadId);
  if (!row.draft_id) throw new Error("load " + loadId + " has no draft to send");
  if (!gmail.ready()) throw new Error("gmail not configured");
  const sent = await gmail.sendDraft(row.draft_id);
  row.sent_at = new Date().toISOString();
  row.approved_by = by || config.company.from;
  await store.save(row);
  await audit.log({ kind: "approved_send", load: loadId, by: row.approved_by, message: sent.messageId });
  return { load: loadId, sent: true, approved_by: row.approved_by };
}

module.exports = { onDriverReply, chase, approve, sendCheckIn, clockIn, statusText };
