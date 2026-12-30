/* TraceLoop · the row.
   In production the store is a Google Sheet, because the dispatcher already has
   it open and the product has to agree with the screen a person trusts. Without
   credentials it is an in memory map seeded with the two demo loads, so the API
   runs end to end on a laptop with no keys. */

"use strict";

const { config } = require("./env.js");
const sheets = require("./providers/sheets.js");

const SEED = [
  {
    id: "TRL 4482", customer: "Priya, Northgate Interiors", driver: "Marek W.", channel: "whatsapp",
    lane: "uk", demo: "1", booked: "19:00", eta: "", against_booking: "", status: "On the M6",
    confidence: "", band: "", last_contact: "18:41", draft_id: "", draft_subject: "",
    approved_by: "", sent_at: "", auto_send: "off",
  },
  {
    id: "DEMO 7741", customer: "Luis, Corona Freight", driver: "Harpreet S.", channel: "whatsapp",
    lane: "us", demo: "1", booked: "12:15", eta: "", against_booking: "", status: "On the I-35",
    confidence: "", band: "", last_contact: "11:41", draft_id: "", draft_subject: "",
    approved_by: "", sent_at: "", auto_send: "off",
  },
];

const memory = new Map(SEED.map((r) => [r.id, Object.assign({}, r)]));

function sheetBacked() {
  return sheets.ready();
}

async function find(id) {
  if (sheetBacked()) {
    const rows = await sheets.all();
    return rows.find((r) => r.id === id) || null;
  }
  return memory.get(id) || null;
}

async function save(record) {
  if (sheetBacked()) return sheets.upsert(record);
  memory.set(record.id, Object.assign({}, record));
  return { created: false, memory: true };
}

async function list() {
  if (sheetBacked()) return sheets.all();
  return Array.from(memory.values());
}

/* loads with no ETA and no contact for longer than the threshold */
async function stale(minutes, nowMs) {
  const rows = await list();
  const limit = (nowMs || Date.now()) - minutes * 60000;
  return rows.filter((r) => {
    if (r.eta) return false;
    if (!r.last_contact) return true;
    const t = Date.parse(r.last_contact.length <= 5 ? "1970-01-01T" + r.last_contact + ":00Z" : r.last_contact);
    return Number.isFinite(t) ? t < limit : true;
  });
}

/* a driver writes in. The number is the identity, because that is all the
   channel gives us, and the driver is not going to type a load reference. */
async function findOne(field, value) {
  if (!value) return null;
  const rows = await list();
  const hit = rows.find((r) => String(r[field] || "").replace(/\D/g, "") === String(value).replace(/\D/g, ""));
  return hit || null;
}

const findByPhone = (phone) => findOne("whatsapp_number", phone);
const findByChat = (chat) => findOne("telegram_chat_id", chat);

module.exports = { find, save, list, stale, findByPhone, findByChat, sheetBacked, SEED, memory };
