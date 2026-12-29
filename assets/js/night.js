/* TraceLoop · the night, and the parser.
   Sample scenario: one load, one driver, one customer, 47 minutes.
   Everything below computes. Nothing is fetched, stored or sent anywhere. */

(function () {
  "use strict";

  /* ---------- the sample night ---------- */
  const NIGHT = {
    load: "TRL 4482",
    driver: "Marek W.",
    customer: "Priya, Northgate Interiors",
    lane: "DIRFT \u2192 Trafford Park",
    bookedMin: 19,          /* 19:00, which is 19 minutes after 18:41 */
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
  function addMinutes(clock, mins) {
    const [h, m] = clock.split(":").map(Number);
    const total = h * 60 + m + Math.round(mins);
    const hh = Math.floor((total % 1440) / 60);
    const mm = total % 60;
    return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  }
  const at = (mins) => addMinutes(NIGHT.startClock, mins);

  function etaFrom(minutes) {
    if (minutes == null) return null;
    return addMinutes(NIGHT.startClock, minutes);
  }

  function minDiff(a, b) {
    const p = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
    return p(a) - p(b);
  }

  /* ---------- the lane, northbound on the M6 ---------- */
  const PLACES = [
    { keys: ["trafford", "trafford park", "m17", "old trafford"], label: "Trafford Park", remaining: 4 },
    { keys: ["manchester", "manchester city"], label: "Manchester", remaining: 9 },
    { keys: ["warrington", "m62", "j21", "j21a"], label: "Warrington, M6 J21", remaining: 14 },
    { keys: ["knutsford", "j19", "j18", "mobberley"], label: "Knutsford, M6 J19", remaining: 19 },
    { keys: ["crewe", "j16", "junction 16"], label: "Crewe, M6 J16", remaining: 32 },
    { keys: ["stoke", "stoke-on-trent", "j15", "junction 15", "keele"], label: "past Stoke, M6 J15", remaining: 45 },
    { keys: ["stafford", "j14", "junction 14"], label: "Stafford, M6 J14", remaining: 57 },
    { keys: ["walsall", "j10", "junction 10"], label: "Walsall, M6 J10", remaining: 78 },
    { keys: ["birmingham", "bham", "brum", "m5", "j7"], label: "Birmingham, M6 J7", remaining: 94 },
    { keys: ["rugby", "m6 j1", "j1"], label: "Rugby, M6 J1", remaining: 104 },
    { keys: ["daventry", "dirft", "j18 m1"], label: "DIRFT, Daventry", remaining: 138 },
    { keys: ["lutterworth", "magna park"], label: "Magna Park", remaining: 142 },
  ];

  const NUMBER_WORDS = {
    jeden: 1, jedna: 1, dwa: 2, dwie: 2, trzy: 3, cztery: 4, piec: 5, szesc: 6, siedem: 7,
    osiem: 8, dziewiec: 9, dziesiec: 10, jedenascie: 11, dwanascie: 12, pietnascie: 15,
    dwadziescia: 20, trzydziesci: 30, czterdziesci: 40, piecdziesiat: 50,
    one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, fifteen: 15, twenty: 20,
    thirty: 30, forty: 40, fortyfive: 45, fifty: 50, sixty: 60,
  };

  const HEDGES = ["chyba", "moze byc", "przypuszczam", "maybe", "probably", "i think", "not sure", "guess"];

  const TRAFFIC = ["korek", "korku", "traffic", "slow", "stoj", "jam", "roadworks", "zamkniet",
    "accident", "wypadek", "held", "delay", "opoznien"];

  const ARRIVED = ["na miejscu", "pod brama", "jestem na miejscu", "arrived", "at the gate", "on site",
    "tipped", "delivered", "rozladunek", "roz\u0142adunek", "podjechalem", "podjecha\u0142em"];

  function normalise(raw) {
    return String(raw || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")   /* strip diacritics */
      .replace(/[\u0142]/g, "l")                            /* polish l with stroke */
      .replace(/\s+/g, " ")
      .trim();
  }

  function detectLanguage(norm, raw) {
    if (/[\u0105\u0107\u0119\u0142\u0144\u00f3\u015b\u017a\u017c]/i.test(raw)) return "pl";
    if (/\b(jestem|jakies|minut|korek|zjazd|godz|dzieki|prosze|bede|jade)\b/.test(norm)) return "pl";
    if (/\b(var|dakika|geliyorum|tamam)\b/.test(norm)) return "tr";
    if (/\b(ich|bin|minuten|unterwegs)\b/.test(norm)) return "de";
    return "en";
  }

  function findMinutes(norm) {
    /* "45 min", "45 minut", "45minz", "45 m", "za 40", "40 minutes" */
    let m = norm.match(/(\d{1,3})\s*(?:min|minut|minz|mins|minutes?|m\b)/);
    if (m) return { value: Math.min(600, parseInt(m[1], 10)), evidence: m[0] };
    m = norm.match(/\bza\s+(\d{1,3})\b/);
    if (m) return { value: Math.min(600, parseInt(m[1], 10)), evidence: m[0] };
    m = norm.match(/\b(?:o\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(?:h|godz)/);
    if (m) return { value: parseInt(m[1], 10) * 60 + (m[2] ? parseInt(m[2], 10) : 0), evidence: m[0] };
    if (/\bpol godziny\b|\bhalf an hour\b|\b30 min\b/.test(norm)) return { value: 30, evidence: "pol godziny" };
    const words = norm.split(/[^a-z]+/).filter(Boolean);
    for (const w of words) {
      if (NUMBER_WORDS[w] != null && /\b(min|minut|minutes|godz)\b/.test(norm)) {
        return { value: NUMBER_WORDS[w], evidence: w };
      }
    }
    return null;
  }

  function findPlace(norm) {
    let best = null;
    for (const p of PLACES) {
      for (const key of p.keys) {
        const i = norm.indexOf(key);
        if (i > -1 && (!best || key.length > best.key.length)) best = { key, place: p, index: i };
      }
    }
    return best;
  }

  function findAny(norm, list) {
    for (const w of list) if (norm.includes(w)) return w;
    return null;
  }

  /* ---------- the parse ---------- */
  function parse(raw, opts) {
    const options = Object.assign({ base: NIGHT.startClock }, opts || {});
    const norm = normalise(raw);
    const language = detectLanguage(norm, raw);
    const evidence = [];
    const mins = findMinutes(norm);
    const place = findPlace(norm);
    const hedge = findAny(norm, HEDGES);
    const traffic = findAny(norm, TRAFFIC);
    const arrived = findAny(norm, ARRIVED);

    if (mins) evidence.push({ at: mins.evidence, means: "a number, in minutes" });
    if (place) evidence.push({ at: place.key, means: place.place.label });
    if (hedge) evidence.push({ at: hedge, means: "hedged, so not a promise" });
    if (traffic) evidence.push({ at: traffic, means: "traffic, so slower than plan" });
    if (arrived) evidence.push({ at: arrived, means: "already on site" });

    let confidence = 0.2;
    if (arrived) confidence = Math.max(confidence, 0.82);
    if (mins) confidence += 0.34;
    if (place) confidence += 0.24;
    if (arrived) confidence += 0.12;
    if (traffic) confidence += 0.04;
    if (hedge) confidence -= 0.14;
    if (!hedge && (mins || arrived)) confidence += 0.08;
    if (!norm) confidence = 0;
    confidence = Math.max(0, Math.min(0.97, Math.round(confidence * 100) / 100));

    /* minutes: the driver's number, or the lane table, or nothing */
    let minutes = mins ? mins.value : null;
    let source = mins ? "driver" : null;
    if (minutes == null && place && !arrived) {
      minutes = place.place.remaining;
      source = "lane table";
    }
    if (arrived) {
      minutes = 0;
      source = "on site";
    }

    const eta = minutes == null ? null : addMinutes(options.base, minutes);
    const lateBy = eta == null || arrived ? null : minDiff(eta, "19:00");

    let kind = "unknown";
    if (arrived) kind = "arrived";
    else if (eta != null && confidence >= 0.5) kind = "eta";

    let band = "escalate";
    if (confidence >= 0.72) band = "auto";
    else if (confidence >= 0.5) band = "review";

    const tolerance = arrived ? 2 : confidence >= 0.72 ? 4 : confidence >= 0.5 ? 9 : 45;

    const out = {
      kind,
      minutes,
      place: place ? place.place.label : null,
      traffic: Boolean(traffic),
      language,
      confidence,
      evidence,
      eta,
      lateBy,
      band,
      tolerance,
      source,
      at: options.base,
    };
    out.draft = draftFor(out, raw);
    out.ops = opsFor(out);
    out.status = statusFor(out);
    return out;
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

  window.TraceLoop = { NIGHT, HAND, LOOP, PRESETS, parse, stateAt, addMinutes, at, etaFrom, normalise };
})();
