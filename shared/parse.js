/* TraceLoop · the parser.
   One implementation, loaded by the page and by the API. It turns a driver's
   casual message into a typed plan: minutes, place, language, confidence, band,
   ETA against the booking. It never invents a number it was not given.

   Browser: <script src="shared/lanes.js"> then <script src="shared/parse.js">
            gives window.TraceLoopParse
   Server:  require("./shared/parse.js")

   Everything here is deterministic. No network, no model, no clock. The same
   input and the same lane give the same output everywhere, which is the point. */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./lanes.js"));
  else root.TraceLoopParse = factory(root.TraceLoopLanes);
})(typeof globalThis !== "undefined" ? globalThis : this, function (LANES) {
  "use strict";

  const NUMBER_WORDS = {
    jeden: 1, jedna: 1, dwa: 2, dwie: 2, trzy: 3, cztery: 4, piec: 5, szesc: 6, siedem: 7,
    osiem: 8, dziewiec: 9, dziesiec: 10, jedenascie: 11, dwanascie: 12, pietnascie: 15,
    dwadziescia: 20, trzydziesci: 30, czterdziesci: 40, piecdziesiat: 50,
    one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, fifteen: 15, twenty: 20,
    thirty: 30, forty: 40, fortyfive: 45, fifty: 50, sixty: 60,
    pandrah: 15, bees: 20, pachas: 50, saat: 7, aath: 8,
    chalis: 40, pachees: 25, tees: 30, sau: 100,
  };

  const HEDGES = ["chyba", "moze byc", "przypuszczam", "maybe", "probably", "i think", "not sure", "guess",
    "shayad", "lagta hai", "kaafi", "lagbhag"];

  const TRAFFIC = ["korek", "korku", "traffic", "slow", "stoj", "jam", "roadworks", "zamkniet",
    "accident", "wypadek", "held", "delay", "opoznien", "jaam", "block", "construction"];

  const ARRIVED = ["na miejscu", "pod brama", "jestem na miejscu", "arrived", "at the gate", "on site",
    "tipped", "delivered", "rozladunek", "podjechalem", "pahunch gaya", "gate par"];

  function addMinutes(clock, mins) {
    const parts = String(clock).split(":");
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    const total = h * 60 + m + Math.round(mins);
    const hh = Math.floor((total % 1440) / 60);
    const mm = total % 60;
    return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  }

  function minDiff(a, b) {
    const p = (s) => { const q = String(s).split(":"); return Number(q[0]) * 60 + Number(q[1]); };
    return p(a) - p(b);
  }

  function normalise(raw) {
    return String(raw || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")   /* strip diacritics */
      .replace(/[\u0142]/g, "l")                          /* polish l with stroke */
      .replace(/\s+/g, " ")
      .trim();
  }

  function detectLanguage(norm, raw) {
    if (/[\u0105\u0107\u0119\u0142\u0144\u00f3\u015b\u017a\u017c]/i.test(raw)) return "pl";
    if (/\b(jestem|jakies|minut|korek|zjazd|godz|dzieki|prosze|bede|jade)\b/.test(norm)) return "pl";
    if (/\b(var|dakika|geliyorum|tamam)\b/.test(norm)) return "tr";
    if (/\b(ich|bin|minuten|unterwegs)\b/.test(norm)) return "de";
    if (/\b(bhai|bhaiya|hai|nahi|theek|liya|nikal|sadak|khali|pahunch|kar li)\b/.test(norm)) return "hi";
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
    if (/\bpol godziny\b|\bhalf an hour\b|\b30 min\b|\baadha ghanta\b/.test(norm)) {
      return { value: 30, evidence: "half an hour" };
    }
    const words = norm.split(/[^a-z]+/).filter(Boolean);
    for (const w of words) {
      if (NUMBER_WORDS[w] != null && /\b(min|minut|minutes|godz|minute)\b/.test(norm)) {
        return { value: NUMBER_WORDS[w], evidence: w };
      }
    }
    return null;
  }

  function findPlace(norm, places) {
    let best = null;
    for (const p of places || []) {
      for (const key of p.keys) {
        const i = norm.indexOf(key);
        if (i > -1 && (!best || key.length > best.key.length)) best = { key: key, place: p, index: i };
      }
    }
    return best;
  }

  function findAny(norm, list) {
    for (const w of list) if (norm.includes(w)) return w;
    return null;
  }

  function laneOf(opts) {
    const id = (opts && opts.lane) || "uk";
    return (LANES && (LANES[id] || LANES.uk)) || null;
  }

  /* ---------- the parse ---------- */
  function analyse(raw, opts) {
    const options = opts || {};
    const lane = laneOf(options);
    const places = options.places || (lane ? lane.places : []);
    const base = options.base || (lane ? lane.base : "18:41");
    const booking = options.booking || (lane ? lane.booking : "19:00");

    const norm = normalise(raw);
    const language = detectLanguage(norm, raw);
    const evidence = [];
    const mins = findMinutes(norm);
    const place = findPlace(norm, places);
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

    const eta = minutes == null ? null : addMinutes(base, minutes);
    const lateBy = eta == null || arrived ? null : minDiff(eta, booking);

    let kind = "unknown";
    if (arrived) kind = "arrived";
    else if (eta != null && confidence >= 0.5) kind = "eta";

    let band = "escalate";
    if (confidence >= 0.72) band = "auto";
    else if (confidence >= 0.5) band = "review";

    const tolerance = arrived ? 2 : confidence >= 0.72 ? 4 : confidence >= 0.5 ? 9 : 45;

    return {
      kind: kind,
      minutes: minutes,
      place: place ? place.place.label : null,
      placeKey: place ? place.key : null,
      traffic: Boolean(traffic),
      language: language,
      confidence: confidence,
      evidence: evidence,
      eta: eta,
      lateBy: lateBy,
      band: band,
      tolerance: tolerance,
      source: source,
      at: base,
      booking: booking,
      lane: lane ? lane.id : null,
    };
  }

  return {
    analyse: analyse,
    addMinutes: addMinutes,
    minDiff: minDiff,
    normalise: normalise,
    detectLanguage: detectLanguage,
    findMinutes: findMinutes,
    findPlace: findPlace,
    lanes: LANES,
  };
});
