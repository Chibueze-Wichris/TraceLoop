/* TraceLoop · the night.
   The sample scenario: one load, one driver, one customer, 47 minutes.
   The parser itself lives in shared/parse.js, which the API imports too, so the
   sandbox on this page and the server behind /api/parse cannot drift apart.
   Everything here computes. Nothing is fetched, stored or sent anywhere. */

(function () {
  "use strict";

  const core = window.TraceLoopParse;

  /* ---------- the sample night ---------- */
  const NIGHT = {
    load: "TRL 4482",
    driver: "Marek W.",
    customer: "Priya, Northgate Interiors",
    lane: "DIRFT \u2192 Trafford Park",
    bookedMin: 19,          /* 19:00, which is 19 minutes after 18:41 */
    booking: "19:00",
    startClock: "18:41",
    endMin: 47,             /* 19:28 */
  };

  const HAND = [
    { m: 0, clock: "18:41", text: "Priya asks where TRL 4482 is.", tag: "gmail" },
    { m: 2, clock: "18:43", text: "Dawn opens WhatsApp Web. Nine chats, four unread.", tag: "whatsapp" },
    { m: 6, clock: "18:47", text: "Calls Marek. No answer.", tag: "call" },
    { m: 12, clock: "18:53", text: "\u201cWhere are you?\u201d Sent. Two blue ticks.", tag: "whatsapp" },
    { m: 21, clock: "19:02", text: "Same question on Telegram, in case.", tag: "telegram", late: true },
    { m: 27, clock: "19:08", text: "Calls again. Voicemail.", tag: "call", late: true },
    { m: 33, clock: "19:14", text: "A 38 second voice note arrives, in Polish.", tag: "voice", late: true },
    { m: 38, clock: "19:19", text: "Plays it twice. Hears \u201cabout forty\u201d.", tag: "guess", late: true },
    { m: 43, clock: "19:24", text: "Types the customer email from memory.", tag: "gmail", late: true },
    { m: 46, clock: "19:27", text: "Sends. 46 minutes after the question.", tag: "sent", late: true },
    { m: 47, clock: "19:28", text: "Priya asks again: \u201cIs that still right?\u201d", tag: "gmail", late: true },
  ];

  const LOOP = [
    { m: 0, clock: "18:41", text: "Gmail trigger. \u201cTRL 4482\u201d matches the row.", tag: "trigger" },
    { m: 0, clock: "18:41", text: "WhatsApp check in, in Polish, to the number Marek saved.", tag: "whatsapp" },
    { m: 2, clock: "18:43", text: "Marek replies: \u201cjestem po Stoke, jakies 45 min\u201d.", tag: "reply" },
    { m: 2, clock: "18:43", text: "Parse: 45 minutes, past Stoke, traffic at J16.", tag: "parse" },
    { m: 3, clock: "18:44", text: "Row updated. ETA 19:26. Booked 19:00. Late by 26.", tag: "sheet" },
    { m: 3, clock: "18:44", text: "#ops gets one line, not a paragraph.", tag: "slack" },
    { m: 4, clock: "18:45", text: "Customer draft saved. Nothing sends.", tag: "draft" },
    { m: 10, clock: "18:51", text: "Dawn reads it and presses send.", tag: "human" },
    { m: 11, clock: "18:52", text: "Priya replies: \u201cThanks, that is all I needed.\u201d", tag: "customer" },
  ];

  /* ---------- time ---------- */
  const addMinutes = core.addMinutes;
  const minDiff = core.minDiff;
  const at = (mins) => addMinutes(NIGHT.startClock, mins);
  const etaFrom = (minutes) => (minutes == null ? null : addMinutes(NIGHT.startClock, minutes));

  /* ---------- the parse, plus the copy this scenario writes ---------- */
  function parse(raw, opts) {
    const plan = core.analyse(raw, Object.assign({ base: NIGHT.startClock, booking: NIGHT.booking }, opts || {}));
    plan.draft = draftFor(plan, raw);
    plan.ops = opsFor(plan);
    plan.status = statusFor(plan);
    return plan;
  }

  function statusFor(p) {
    if (p.kind === "arrived") return "On site at Trafford Park";
    if (p.eta == null) return "Unknown, asking the driver";
    const where = p.place ? p.place.replace(/^past\s+/i, "") : null;
    if (where && p.traffic) return "Past " + where + ", traffic";
    if (where) return "Past " + where;
    return "Moving";
  }

  function draftFor(p, raw) {
    const first = "Hi Priya,";
    const sign = "\n\nDawn\nHarding Freight";
    if (p.kind === "unknown") {
      return {
        state: "holding reply",
        subject: NIGHT.load + " \u00b7 checking now",
        body: first + "\n\nI have the driver on the road and I am getting a time from him now. I will come back to you within ten minutes with a firm arrival, not an estimate." + sign,
        note: "No ETA is quoted. The customer gets a time, or an honest wait.",
      };
    }
    if (p.kind === "arrived") {
      return {
        state: "arrival",
        subject: NIGHT.load + " \u00b7 on site",
        body: first + "\n\nMarek is on site at Trafford Park now and is at the gate. The tail lift is confirmed and the paperwork is with him." + sign,
        note: "Arrival is the one message that can go without a time in it.",
      };
    }
    const late = p.lateBy != null && p.lateBy > 0;
    const sign_off = late
      ? "\n\nI will message you again if that moves by more than ten minutes."
      : "\n\nMarek is running to the booked slot.";
    const why = p.traffic ? " There is traffic at junction 16, which is where the extra minutes are." : "";
    if (p.band === "auto") {
      return {
        state: "ready for sign off",
        subject: NIGHT.load + " \u00b7 " + (late ? "revised arrival " : "arrival ") + p.eta,
        body: first + "\n\nMarek is " + (p.place || "on the route") + " and expects to be with you at about " + p.eta +
          (late ? ", which is " + p.lateBy + " minutes later than the 19:00 booking." : ".") + why + sign_off + sign,
        note: "Written from the parse. Saved as a draft. Nothing sends until Dawn presses send.",
      };
    }
    return {
      state: "hedged draft",
      subject: NIGHT.load + " \u00b7 early indication, not a promise",
      body: first + "\n\nMarek is " + (p.place || "on the route") + " and expects roughly " + (p.eta || "a short while") +
        ". I am confirming the time with him now and will send it on as soon as he answers." + sign,
      note: "Confidence " + Math.round(p.confidence * 100) + "%. The number is hedged because the message was hedged.",
    };
  }

  function opsFor(p) {
    if (p.band === "escalate") {
      return "TRL 4482 \u00b7 reply has no usable time. Asked Marek for a number. Nothing has gone to the customer.";
    }
    if (p.lateBy != null && p.lateBy > 0) {
      return "TRL 4482 \u00b7 " + p.lateBy + " min late against 19:00. ETA " + p.eta + " from the driver at " + p.at + ". Draft is waiting for Dawn.";
    }
    return null;
  }

  /* ---------- the night's known state at a playhead minute ---------- */
  function stateAt(minute) {
    const m = Math.max(0, Math.min(NIGHT.endMin, minute));
    const replied = m >= 2;
    return {
      minute: m,
      clock: at(m),
      eta: replied ? etaFrom(45) : "19:00",
      tolerance: replied ? 4 : 38,
      sheetEta: replied ? etaFrom(45) : "not yet",
      late: replied ? "26 min late" : "not known",
      status: replied ? "Past Stoke, traffic" : "On the M6",
      contact: replied ? "18:43" : "not yet",
      parsed: replied,
      raw: replied ? "\u201cjestem po Stoke, zjazd 15, jakies 45 min do was, korek przy 16\u201d" : "awaiting the driver",
    };
  }

  const PRESETS = {
    pl: "jestem po Stoke, zjazd 15, jakies 45 min do was, korek przy 16",
    en: "just past Stoke services, about 45 mins out, slow at J16",
    vague: "bede za chwile, jestem w drodze",
    hedged: "chyba jestem po Crewe, jakies 30 min, moze byc korek",
    delivered: "jestem na miejscu, pod brama, czekam na rozladunek",
  };

  window.TraceLoop = {
    NIGHT, HAND, LOOP, PRESETS, parse, stateAt,
    addMinutes, at, etaFrom, minDiff,
    normalise: core.normalise,
    analyse: core.analyse,
    lanes: core.lanes,
  };
})();
