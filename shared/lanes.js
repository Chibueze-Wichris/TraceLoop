/* TraceLoop · lanes.
   One table per market: the places a driver names, and roughly how many minutes
   each one is from the drop. The demo uses the UK lane. The API flips to the US
   lane with one variable, because the product has to work in both markets.

   Loaded as a <script> in the page (window.TraceLoopLanes) and required by
   shared/parse.js on the server. No dependencies either way. */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TraceLoopLanes = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* the UK lane the page runs on: DIRFT to Trafford Park, northbound M6 */
  const uk = {
    id: "uk",
    label: "DIRFT \u2192 Trafford Park",
    base: "18:41",
    booking: "19:00",
    currency: "GBP",
    tz: "Europe/London",
    places: [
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
    ],
  };

  /* the US lane: Laredo to Dallas, northbound I-35, same loop, different road */
  const us = {
    id: "us",
    label: "Laredo \u2192 Dallas",
    base: "11:41",
    booking: "12:15",
    currency: "USD",
    tz: "America/Chicago",
    places: [
      { keys: ["dallas", "i-35e", "i35e", "hutchins"], label: "Dallas", remaining: 8 },
      { keys: ["waxahachie", "waxahachie tx", "i-35 south"], label: "past Waxahachie, I-35", remaining: 42 },
      { keys: ["hillsboro", "hillsboro tx", "i-35"], label: "Hillsboro, I-35", remaining: 68 },
      { keys: ["waco", "waco tx", "i-35 north"], label: "Waco, I-35", remaining: 95 },
      { keys: ["austin", "austin tx"], label: "Austin, I-35", remaining: 195 },
      { keys: ["san marcos", "san marcos tx"], label: "San Marcos, I-35", remaining: 225 },
      { keys: ["san antonio", "san antonio tx"], label: "San Antonio, I-35", remaining: 275 },
      { keys: ["laredo", "world trade bridge", "i-35 south end"], label: "Laredo", remaining: 340 },
    ],
  };

  return { uk: uk, us: us, list: [uk, us] };
});
