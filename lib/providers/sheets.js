/* Google Sheets · the system of record. One header row, one row per load.
   The dispatcher never leaves the sheet, so the sheet is the table the product
   actually has to agree with. */

"use strict";

const { config } = require("../env.js");
const gmail = require("./gmail.js");

const HEADERS = [
  "id", "customer", "driver", "channel", "lane", "booked", "eta",
  "against_booking", "status", "confidence", "band", "last_contact",
  "draft_id", "draft_subject", "approved_by", "sent_at", "auto_send",
];

function ready() {
  return Boolean(config.google.sheetId && config.google.refreshToken);
}

function range(a1) {
  return encodeURIComponent((config.google.sheetName || "Loads") + "!" + a1);
}

async function call(path, init) {
  const token = await gmail.accessToken();
  const res = await fetch("https://sheets.googleapis.com/v4/spreadsheets/" + config.google.sheetId + path, Object.assign({}, init, {
    headers: Object.assign({ authorization: "Bearer " + token, "content-type": "application/json" }, (init && init.headers) || {}),
  }));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("sheets failed: " + (data.error && data.error.message ? data.error.message : res.status));
  return data;
}

async function readAll() {
  const data = await call("/values/" + range("A1:Q1000"));
  return data.values || [];
}

async function ensureHeaders() {
  const rows = await readAll();
  if (rows.length && rows[0] && rows[0].length) return rows;
  await call("/values/" + range("A1:Q1") + "?valueInputOption=RAW", {
    method: "PUT",
    body: JSON.stringify({ values: [HEADERS] }),
  });
  return [HEADERS];
}

async function findRow(id) {
  const rows = await ensureHeaders();
  for (let i = 1; i < rows.length; i += 1) {
    if (rows[i][0] === id) return { index: i + 1, headers: rows[0], values: rows[i] };
  }
  return null;
}

async function upsert(record) {
  const headers = HEADERS;
  const row = headers.map((h) => (record[h] == null ? "" : String(record[h]).slice(0, 500)));
  const found = await findRow(record.id);
  if (found) {
    await call("/values/" + range("A" + found.index + ":Q" + found.index) + "?valueInputOption=RAW", {
      method: "PUT",
      body: JSON.stringify({ values: [row] }),
    });
    return { index: found.index, created: false };
  }
  await ensureHeaders();
  const data = await call("/values/" + range("A1:Q1") + ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS", {
    method: "POST",
    body: JSON.stringify({ values: [row] }),
  });
  return { created: true, updatedRange: data.updates && data.updates.updatedRange };
}

async function all() {
  const rows = await readAll();
  if (!rows.length) return [];
  const headers = rows[0];
  return rows.slice(1).filter((r) => r[0]).map((r) => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = r[i] == null ? "" : r[i]; });
    return obj;
  });
}

module.exports = { ready, HEADERS, findRow, upsert, all, readAll };
