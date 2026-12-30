/* TraceLoop · the customer email, written from the parse.
   Four states, one voice, no promises the parser cannot keep. The demo page has
   its own copy for the sample night; this is the same shape with the names and
   the booking passed in, so a real load reads like the demo and not like a robot. */

"use strict";

const { config } = require("./env.js");

function firstName(customer) {
  return String(customer || "there").split(",")[0].trim();
}

function sign(company, from) {
  return "\n\n" + from + "\n" + company;
}

function compose(plan, ctx) {
  const load = ctx.load;
  const customer = firstName(ctx.customer);
  const driver = ctx.driver || "the driver";
  const booking = ctx.booking || plan.booking;
  const company = config.company.name;
  const from = config.company.from;
  const late = plan.lateBy != null && plan.lateBy > 0;
  const who = driver.split(" ")[0];
  const where = plan.place || "on the route";

  if (plan.kind === "unknown") {
    return {
      state: "holding reply",
      subject: load + " \u00b7 checking now",
      body: "Hi " + customer + ",\n\nI have " + who + " on the road and I am getting a time from them now. I will come back to you within ten minutes with a firm arrival, not an estimate." + sign(company, from),
      note: "No ETA is quoted. The customer gets a time, or an honest wait.",
    };
  }

  if (plan.kind === "arrived") {
    return {
      state: "arrival",
      subject: load + " \u00b7 on site",
      body: "Hi " + customer + ",\n\n" + who + " is on site now and at the gate. I will send the paperwork as soon as it is signed off." + sign(company, from),
      note: "Arrival is the one message that can go without a time in it.",
    };
  }

  const tail = late
    ? "\n\nI will message you again if that moves by more than ten minutes."
    : "\n\n" + who + " is running to the booked slot.";
  const traffic = plan.traffic ? " There is traffic on the way, which is where the extra minutes are." : "";

  if (plan.band === "auto") {
    return {
      state: "ready for sign off",
      subject: load + " \u00b7 " + (late ? "revised arrival " : "arrival ") + plan.eta,
      body: "Hi " + customer + ",\n\n" + who + " is " + where + " and expects to be with you at about " + plan.eta +
        (late ? ", which is " + plan.lateBy + " minutes later than the " + booking + " booking." : ".") + traffic + tail + sign(company, from),
      note: late ? "Late by " + plan.lateBy + " minutes. Written from the parse." : "On time. Written from the parse.",
    };
  }

  return {
    state: "hedged draft",
    subject: load + " \u00b7 early indication, not a promise",
    body: "Hi " + customer + ",\n\n" + who + " is " + where + " and expects roughly " + (plan.eta || "a short while") +
      ". I am confirming the time now and will send it on as soon as I have it." + sign(company, from),
    note: "Confidence " + Math.round(plan.confidence * 100) + "%. The number is hedged because the message was hedged.",
  };
}

/* the one line the ops channel gets, if a load goes late */
function opsLine(plan, ctx) {
  const load = ctx.load;
  if (plan.band === "escalate") {
    return load + " \u00b7 reply has no usable time. Asked " + (ctx.driver || "the driver") + " for a number. Nothing has gone to the customer.";
  }
  if (plan.lateBy != null && plan.lateBy > 0) {
    return load + " \u00b7 " + plan.lateBy + " min late against " + (ctx.booking || plan.booking) + ". ETA " + plan.eta +
      " from the driver at " + plan.at + ". " + (plan.band === "auto" ? "Draft waiting for sign off." : "Hedged, needs review.");
  }
  return null;
}

module.exports = { compose, opsLine };
