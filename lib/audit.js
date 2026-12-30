/* TraceLoop · the audit trail.
   Every parse, row write, alert and send is one event. Supabase is optional: if
   the two variables are missing the event goes to the server log instead, so the
   loop never fails because the ledger is unavailable. */

"use strict";

const { config } = require("./env.js");

function ready() {
  return Boolean(config.supabase.url && config.supabase.key);
}

async function log(event) {
  const record = Object.assign({ at: new Date().toISOString() }, event);
  if (!ready()) {
    console.log("[trace]", JSON.stringify(record));
    return { stored: false };
  }
  try {
    const res = await fetch(config.supabase.url.replace(/\/$/, "") + "/rest/v1/" + config.supabase.table, {
      method: "POST",
      headers: {
        apikey: config.supabase.key,
        authorization: "Bearer " + config.supabase.key,
        "content-type": "application/json",
        prefer: "return=minimal",
      },
      body: JSON.stringify(record),
    });
    if (!res.ok) throw new Error("audit " + res.status);
    return { stored: true };
  } catch (err) {
    console.warn("[trace] audit write failed:", err.message);
    return { stored: false, error: err.message };
  }
}

module.exports = { ready, log };
