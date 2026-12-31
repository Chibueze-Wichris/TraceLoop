/* TraceLoop · the page's mechanism.
   Scroll publishes progress. Progress drives the replay, the caliper, the rail.
   No framework, no build step, no network. */

(function () {
  "use strict";

  const TL = window.TraceLoop;
  const root = document.documentElement;
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reduce = reduceQuery.matches;

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b || 1, Math.max(a == null ? 0 : a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  /* ============================================================
     The rail: six stops, stamped as they are passed.
     ============================================================ */
  const NAV_LABELS = {
    split: "the gap", chase: "the chase", quiet: "47 minutes", loop: "the loop",
    price: "the price", run: "run the night",
  };
  const sections = $$("[data-nav]");
  const railList = $("[data-rail]");
  const railItems = [];

  sections.forEach((section, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = '<span class="sr">Go to </span><span aria-hidden="true">' + (NAV_LABELS[section.dataset.nav] || section.dataset.nav) + "</span>";
    btn.addEventListener("click", () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    });
    li.appendChild(btn);
    railList.appendChild(li);
    railItems.push({ section, li, btn, id: section.id });
  });

  /* ============================================================
     Measures
     ============================================================ */
  let acts = [];
  function measure() {
    acts = $$("[data-act]").map((el) => {
      const stage = $(".stage", el) || el;
      return { el, stage, pin: el.dataset.act === "pin" };
    });
  }
  measure();
  window.addEventListener("resize", measure, { passive: true });

  /* ============================================================
     Cue windows inside pinned acts
     ============================================================ */
  function cacheCues() {
    acts.forEach((a) => {
      a.cues = $$("[data-cue]", a.el).map((el) => {
        const parts = el.dataset.cue.trim().split(/\s+/).map(Number);
        const inAt = parts[0] || 0;
        const outAt = parts.length > 1 ? parts[1] : 1;
        return { el, inAt, outAt };
      });
    });
  }
  cacheCues();

  /* ============================================================
     The caliper: arrival time and its margin
     ============================================================ */
  const gates = $$("[data-gate]");
  let gateState = { eta: "19:00", tol: 38 };

  function scramble(el, to) {
    if (reduce) { el.textContent = to; return; }
    const frames = 7;
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      const chars = to.split("");
      const out = chars.map((c, i) => (/\d/.test(c) && Math.random() > 0.5 && n < frames ? String(Math.floor(Math.random() * 10)) : c)).join("");
      el.textContent = out;
      if (n >= frames) { clearInterval(id); el.textContent = to; }
    }, 34);
  }

  function setGate(eta, tol, animate) {
    if (eta === gateState.eta && tol === gateState.tol) return;
    const etaChanged = eta !== gateState.eta;
    gateState = { eta, tol };
    gates.forEach((g) => {
      g.style.setProperty("--u", String(tol));
      const e = $("[data-gate-eta]", g);
      const t = $("[data-gate-tol]", g);
      if (e && etaChanged) {
        if (animate) scramble(e, eta); else e.textContent = eta;
      }
      if (t) t.textContent = String(tol);
      g.setAttribute("aria-label", "Arrival estimate: " + eta + ", margin " + tol + " minutes");
    });
  }

  /* ============================================================
     The replay: one clock, two panes, a draggable ruler
     ============================================================ */
  const loopSection = $("#loop");
  const ruler = $("[data-ruler]");
  const handList = $('[data-replay="hand"]');
  const loopClock = $("[data-loop-clock]");
  const mobileFeed = $("[data-replay-mobile]");

  const SAMPLE = TL.parse(TL.PRESETS.pl, { base: "18:41" });

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  if (handList) {
    TL.HAND.forEach((ev) => {
      const li = el("li");
      li.append(el("span", "mono t", ev.clock));
      const wrap = el("span", "feed__text", ev.text);
      li.append(wrap);
      handList.appendChild(li);
      ev.node = li;
    });
  }

  const mobileItems = [];
  if (mobileFeed) {
    const merged = TL.HAND.map((e) => Object.assign({ who: "hand" }, e))
      .concat(TL.LOOP.map((e) => Object.assign({ who: "loop" }, e)))
      .sort((a, b) => (a.m - b.m) || (a.who === "loop" ? -1 : 1));
    merged.forEach((ev) => {
      const li = el("li");
      if (ev.who === "loop") li.classList.add("is-loop");
      li.append(el("span", "who", ev.who === "loop" ? "loop" : "dawn"));
      li.append(el("span", "mono t", ev.clock));
      li.append(el("span", "feed__text", ev.text));
      mobileFeed.appendChild(li);
      li._ev = ev;
      mobileItems.push(li);
    });
  }

  function setText(sel, text) {
    const n = $(sel);
    if (n && n.textContent !== text) n.textContent = text;
  }
  function flash(sel) {
    const n = $(sel);
    if (!n || reduce) return;
    n.classList.remove("flash");
    void n.offsetWidth;
    n.classList.add("flash");
  }

  const els = {
    eta: $('[data-cell="eta"]'), late: $('[data-cell="late"]'), status: $('[data-cell="status"]'),
    contact: $('[data-cell="contact"]'), raw: $("[data-parse-raw]"), typed: $("[data-parse-typed]"),
    draft: $("[data-draft]"), draftState: $("[data-draft-state]"), draftSubject: $("[data-draft-subject]"),
    draftBody: $("[data-draft-body]"), draftNote: $("[data-draft-note]"),
    ops: $("[data-ops]"), opsText: $("[data-ops-text]"), end: $("[data-loop-end]"),
  };


  let lastStage = -1;
  function renderReplay(minute) {
    const stage = minute < 2 ? 0 : minute < 3 ? 1 : minute < 4 ? 2 : 3;

    TL.HAND.forEach((ev) => {
      if (!ev.node) return;
      const c = smooth(clamp((minute - ev.m + 1.1) / 2.0));
      ev.node.style.setProperty("--c", c.toFixed(3));
      ev.node.style.visibility = c > 0.01 ? "visible" : "hidden";
    });

    if (mobileItems.length) {
      const upto = mobileItems.filter((li) => minute >= li._ev.m - 1);
      const tail = upto.slice(-5);
      mobileItems.forEach((li) => {
        li.style.display = tail.indexOf(li) > -1 ? "grid" : "none";
        li.style.setProperty("--c", smooth(clamp((minute - li._ev.m + 1.1) / 2)).toFixed(3));
      });
    }

    if (loopClock) loopClock.textContent = TL.at(minute);
    if (ruler) {
      const rp = clamp(minute / TL.NIGHT.endMin);
      ruler.style.setProperty("--rp", rp.toFixed(4));
      ruler.setAttribute("aria-valuenow", String(Math.round(minute)));
      ruler.setAttribute("aria-valuetext", TL.at(minute) + (minute < 2 ? ", waiting on the driver" : ", ETA 19:26, 26 minutes late"));
    }
    loopSection.style.setProperty("--rp", (minute / TL.NIGHT.endMin).toFixed(4));
    loopSection.style.setProperty("--endc", minute > 36 ? smooth(clamp((minute - 36) / 6)) : 0);

    /* live counters, computed from the events the playhead has passed */
    const shown = TL.HAND.filter((ev) => minute >= ev.m - 1);
    const chases = shown.filter((ev) => ev.tag === "whatsapp" || ev.tag === "telegram").length;
    const calls = shown.filter((ev) => ev.tag === "call").length;
    const answers = shown.filter((ev) => ev.tag === "voice").length;
    const elapsedEl = $("[data-elapsed]");
    if (elapsedEl) elapsedEl.textContent = String(Math.round(minute));
    const sumEl = $("[data-hand-sum]");
    if (sumEl) {
      const txt = chases + (chases === 1 ? " chase" : " chases") + " \u00b7 " + calls + (calls === 1 ? " call" : " calls") + " \u00b7 " + answers + (answers === 1 ? " answer" : " answers");
      if (sumEl.textContent !== txt) sumEl.textContent = txt;
    }

    if (minute === lastStage) return;
    lastStage = minute;

    const st = TL.stateAt(minute);
    const first = lastStage === -1;
    if (els.eta) { els.eta.textContent = st.sheetEta; if (!first && minute > 0) flash('[data-cell="eta"]'); }
    if (els.late) { els.late.textContent = st.late; }
    if (els.status) { els.status.innerHTML = st.status + (st.parsed ? ' <span class="chip">from driver</span>' : ""); }
    if (els.contact) { els.contact.textContent = st.contact; }

    if (stage === 0) {
      if (els.raw) els.raw.innerHTML = '<span class="mono">raw</span> ' + st.raw;
      if (els.typed) els.typed.innerHTML = '<span class="muted">no typed output yet. The message has not arrived.</span>';
      if (els.draft) {
        els.draftState.textContent = "empty";
        els.draftSubject.textContent = "No draft yet.";
        els.draftBody.textContent = "Nothing is written until there is an ETA worth sending.";
        els.draftNote.textContent = "";
      }
      if (els.ops) els.ops.hidden = true;
    } else {
      if (els.raw) els.raw.innerHTML = '<span class="mono">raw</span> \u201cjestem po Stoke, zjazd 15, jakies 45 min do was, korek przy 16\u201d';
      if (els.typed) els.typed.innerHTML = typedBlock(SAMPLE, true);
      if (stage === 1 || stage === 2) {
        if (els.draftState) els.draftState.textContent = "waiting";
        if (els.draftSubject) els.draftSubject.textContent = "Draft opens at 18:45.";
        if (els.draftBody) els.draftBody.textContent = "The row and the alert come first. The customer email comes after both.";
        if (els.draftNote) els.draftNote.textContent = "";
      } else {
        if (els.draftState) els.draftState.textContent = SAMPLE.draft.state;
        if (els.draftSubject) els.draftSubject.textContent = SAMPLE.draft.subject;
        if (els.draftBody) els.draftBody.textContent = SAMPLE.draft.body;
        if (els.draftNote) els.draftNote.textContent = minute >= 10 ? "saved 18:45 \u00b7 sent by Dawn 18:51" : "saved 18:45 \u00b7 waiting for Dawn";
      }
      if (els.ops) {
        const text = stage >= 2 ? SAMPLE.ops : null;
        els.ops.hidden = !text;
        if (text && els.opsText) els.opsText.textContent = text;
      }
    }
  }

  /* ruler interaction: drag or arrow, and the page scrolls to match */
  function loopTravel() {
    const stageEl = $(".stage", loopSection);
    const travel = loopSection.offsetHeight - (stageEl ? stageEl.offsetHeight : window.innerHeight);
    return Math.max(1, travel);
  }
  function minuteToScrollY(minute) {
    const top = loopSection.getBoundingClientRect().top + window.scrollY;
    return top + (clamp(minute / TL.NIGHT.endMin, 0, 1)) * loopTravel();
  }
  function scrollToMinute(minute) {
    /* the page is smooth-scrolled by CSS, which would fight a drag */
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, minuteToScrollY(minute));
    root.style.scrollBehavior = prev;
  }

  if (ruler) {
    let dragging = false;
    let rect = null;
    const fromEvent = (e) => {
      const r = rect || ruler.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, 0, 1);
      scrollToMinute(x * TL.NIGHT.endMin);
    };
    ruler.addEventListener("pointerdown", (e) => {
      dragging = true;
      rect = ruler.getBoundingClientRect();
      ruler.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    ruler.addEventListener("pointermove", (e) => { if (dragging) fromEvent(e); });
    ruler.addEventListener("pointerup", () => { dragging = false; rect = null; });
    ruler.addEventListener("pointercancel", () => { dragging = false; rect = null; });
    ruler.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 5 : 1;
      const now = Number(ruler.getAttribute("aria-valuenow")) || 0;
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") next = now + step;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = now - step;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = TL.NIGHT.endMin;
      if (next == null) return;
      e.preventDefault();
      scrollToMinute(clamp(next, 0, TL.NIGHT.endMin));
    });
  }

  /* ============================================================
     Reveals
     ============================================================ */
  $$("[data-reveal], .limits li, .ledger tr").forEach((n, i) => {
    if (!n.style.getPropertyValue("--i")) n.style.setProperty("--i", String(i % 6));
  });
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
    $$("[data-reveal], .limits li, .ledger tr").forEach((n) => io.observe(n));
  } else {
    $$("[data-reveal], .limits li, .ledger tr").forEach((n) => n.classList.add("is-in"));
  }

  /* ============================================================
     Pointer depth in the hero
     ============================================================ */
  const hero = $("#split");
  if (hero && fineQuery.matches) {
    let raf = null, tx = 0, ty = 0;
    hero.addEventListener("pointermove", (e) => {
      if (reduce) return;
      const r = hero.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        $$(".hero", hero).forEach((p) => {
          p.style.setProperty("--mx", tx.toFixed(3));
          p.style.setProperty("--my", ty.toFixed(3));
        });
      });
    });
    hero.addEventListener("pointerleave", () => {
      $$(".hero", hero).forEach((p) => { p.style.setProperty("--mx", "0"); p.style.setProperty("--my", "0"); });
    });
  }

  /* ============================================================
     The sandbox
     ============================================================ */
  const form = $("[data-form]");
  const msg = $("[data-msg]");
  const status = $("[data-status]");
  const outJson = $("[data-out-json]");
  const outConf = $("[data-out-conf]");
  const outSubjects = {
    subject: $("[data-out-subject]"), body: $("[data-out-body]"), eta: $("[data-out-eta]"),
    late: $("[data-out-late]"), status: $("[data-out-status]"), contact: $("[data-out-contact]"),
    ops: $("[data-out-ops]"), opsText: $("[data-out-ops-text]"), gate: $("[data-out-gate]"),
  };
  const approve = $("[data-approve]");
  const copy = $("[data-copy]");
  const sent = $("[data-sent]");
  let current = null;
  let runToken = 0;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function typedPairs(p) {
    return [
      ["kind", JSON.stringify(p.kind), "s"],
      ["minutes", p.minutes == null ? "null" : String(p.minutes), "n"],
      ["place", p.place ? JSON.stringify(p.place) : "null", "s"],
      ["traffic", String(p.traffic), "b"],
      ["language", JSON.stringify(p.language), "s"],
      ["confidence", p.confidence.toFixed(2), "n"],
      ["eta", p.eta ? JSON.stringify(p.eta) : "null", "s"],
      ["lateBy", p.lateBy == null ? "null" : String(p.lateBy), "n"],
      ["band", JSON.stringify(p.band), "s"],
      ["tolerance", "\u00b1" + p.tolerance + " min", "n"],
    ];
  }
  function typedBlock(p, compact) {
    const pairs = typedPairs(p);
    if (compact) {
      return "<div>" + pairs.map(([k, v, c]) => '<span class="k">' + k + '</span>: <span class="' + c + '">' + esc(v) + "</span>").join("  ") + "</div>";
    }
    const cells = pairs.map(([k, v, c]) => '<div class="jcell"><dt>' + k + '</dt><dd class="' + c + '">' + esc(v) + "</dd></div>").join("");
    const evidence = p.evidence.length
      ? p.evidence.map((e) => '\u201c' + esc(e.at) + '\u201d \u2192 ' + esc(e.means)).join("\n")
      : "nothing quotable";
    return '<dl class="jgrid">' + cells + '</dl><div class="ev"><span class="k">evidence</span>\n' + evidence + "</div>";
  }

  function commit(p, text) {
    current = p;
    const base = "18:41";
    if (outJson) outJson.innerHTML = typedBlock(p);
    if (outConf) outConf.textContent = "confidence " + Math.round(p.confidence * 100) + "% \u00b7 " + p.band;
    if (outSubjects.eta) outSubjects.eta.textContent = p.kind === "arrived" ? "at the gate" : p.eta || "not known";
    if (outSubjects.late) {
      outSubjects.late.textContent = p.kind === "arrived" ? "on site" : p.lateBy == null ? "not known" : p.lateBy > 0 ? p.lateBy + " min late" : "on time";
    }
    if (outSubjects.status) outSubjects.status.textContent = p.status;
    if (outSubjects.contact) outSubjects.contact.textContent = base;
    if (outSubjects.subject) outSubjects.subject.textContent = p.draft.subject;
    if (outSubjects.body) outSubjects.body.textContent = p.draft.body;
    if (outSubjects.gate) outSubjects.gate.textContent = p.band === "auto" ? "human sign off" : p.band === "review" ? "check the number" : "no ETA quoted";
    if (outSubjects.ops) {
      outSubjects.ops.hidden = !p.ops;
      if (p.ops && outSubjects.opsText) outSubjects.opsText.textContent = p.ops;
    }
    if (status) {
      status.textContent = p.band === "auto"
        ? "Row updated. Draft saved. Nothing sent."
        : p.band === "review"
          ? "Row updated as unconfirmed. Hedged draft saved."
          : "No ETA written. Escalated to #ops and asking the driver.";
    }
    if (sent) sent.textContent = "";
    if (approve) {
      approve.disabled = false;
      approve.textContent = "Approve as Dawn";
    }
    if (copy) copy.disabled = false;
    /* the caliper answers to the sandbox too */
    setGate(p.eta || "no eta", p.tolerance, true);
    if (outSubjects.ops) outSubjects.ops.dataset.state = p.band;
  }

  function runPipeline(text, immediate) {
    const token = ++runToken;
    const stages = ["Matching the load in the sheet\u2026", "Asking Marek on WhatsApp\u2026", "Parsing the reply\u2026"];
    const parsed = TL.parse(text, { base: "18:41" });
    if (reduce || immediate) { commit(parsed, text); return; }
    stages.forEach((line, i) => {
      setTimeout(() => {
        if (token !== runToken) return;
        if (status) status.textContent = line;
      }, i * 190);
    });
    setTimeout(() => {
      if (token !== runToken) return;
      commit(parsed, text);
    }, stages.length * 190 + 90);
  }

  if (form && msg) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = msg.value.trim();
      if (!text) {
        if (status) status.textContent = "Paste the driver's message first.";
        msg.focus();
        return;
      }
      runPipeline(text);
    });
  }
  if (form && msg && "IntersectionObserver" in window) {
    const runIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        runIO.disconnect();
        if (!current) runPipeline(msg.value, true);
      }
    }, { threshold: 0.3 });
    runIO.observe($("#run"));
  }

  $$("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset;
      if (!TL.PRESETS[key] || !msg) return;
      msg.value = TL.PRESETS[key];
      $$("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      runPipeline(msg.value);
    });
    btn.setAttribute("aria-pressed", "false");
  });
  if (approve) {
    approve.addEventListener("click", () => {
      if (!current) return;
      approve.disabled = true;
      approve.textContent = "Approved";
      if (sent) sent.textContent = "Sent by Dawn at 18:51. The draft was the only thing the loop wrote to a customer.";
      if (outSubjects.late) outSubjects.late.textContent = current.lateBy > 0 ? current.lateBy + " min late" : "on time";
    });
  }
  if (copy) {
    copy.addEventListener("click", async () => {
      if (!current) return;
      const text = current.draft.subject + "\n\n" + current.draft.body;
      try {
        await navigator.clipboard.writeText(text);
        if (status) status.textContent = "Draft copied to the clipboard.";
      } catch (err) {
        if (status) status.textContent = "Clipboard is blocked here. Select the draft text instead.";
      }
    });
  }

  /* ============================================================
     The frame loop
     ============================================================ */
  const docH = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  let lastY = -1;

  function frame() {
    const y = window.scrollY;
    const vh = window.innerHeight;

    if (y !== lastY) {
      lastY = y;
      const page = clamp(y / docH());
      root.style.setProperty("--page", page.toFixed(4));

      const chromeEl = $(".chrome");
      const seam = $(".chrome__seam");
      const caliper = $(".caliper");
      const caps = $$(".chrome__cap");

      acts.forEach((a) => {
        if (!a.pin) return;
        const r = a.el.getBoundingClientRect();
        const stageH = a.stage.offsetHeight || vh;
        const travel = a.el.offsetHeight - stageH;
        /* no pin (a phone, or a static act): the cues still arrive as it scrolls in */
        const p = travel > 8 ? clamp(-r.top / travel)
          : clamp((vh - r.top) / Math.max(vh * 0.92, a.el.offsetHeight * 0.86));
        a.el.style.setProperty("--p", p.toFixed(4));

        if (a.cues) {
          a.cues.forEach((c) => {
            const raw = clamp((p - c.inAt) / Math.max(0.0001, c.outAt - c.inAt));
            c.el.style.setProperty("--c", smooth(raw).toFixed(3));
            /* the chase log grows in place instead of reserving blank rows */
            if (!reduce && c.el.classList.contains("is-queued")) c.el.style.display = raw > 0.015 ? "" : "none";
          });
        }

        if (a.el.id === "loop") {
          const minute = p * TL.NIGHT.endMin;
          renderReplay(minute);
          const st = TL.stateAt(minute);
          setGate(st.eta, st.tolerance, minute >= 2);
        }

        if (a.el.id === "run") {
          const r2 = reduce ? 1 : clamp((p - 0.02) / 0.34);
          root.style.setProperty("--collapse", r2.toFixed(3));
          if (seam) seam.style.setProperty("--seam-x", (-r2 * (window.innerWidth / 2 - 6)).toFixed(1) + "px");
          caps.forEach((c) => { c.style.opacity = String(1 - clamp(r2 * 1.7)); });
          if (caliper) caliper.style.opacity = String(1 - clamp((r2 - 0.12) / 0.22));
          const stageEl2 = a.stage;
          if (stageEl2) stageEl2.classList.toggle("is-ready", r2 > 0.88);
          document.body.classList.toggle("is-collapsed", r2 > 0.9);
        }
      });

      /* the clock and the rail */
      const loopRect = loopSection.getBoundingClientRect();
      let currentNav = sections[0];
      sections.forEach((s) => {
        if (s.getBoundingClientRect().top <= vh * 0.5) currentNav = s;
      });
      let clock = "18:41";
      if (currentNav.id === "quiet" || currentNav.id === "price" || currentNav.id === "run") clock = "19:28";
      if (currentNav.id === "loop" || (loopRect.top <= vh * 0.55 && loopRect.bottom > vh * 0.45)) {
        const stageEl = $(".stage", loopSection);
        const travel = loopSection.offsetHeight - (stageEl ? stageEl.offsetHeight : vh);
        const p = travel > 8 ? clamp(-loopRect.top / travel) : 1;
        clock = TL.at(p * TL.NIGHT.endMin);
      }
      const clockEl = $("[data-night-clock]");
      if (clockEl && clockEl.textContent !== clock) clockEl.textContent = clock;
      railItems.forEach((item) => {
        const isCurrent = item.section === currentNav;
        item.li.classList.toggle("is-current", isCurrent);
        item.li.classList.toggle("is-passed", item.section.getBoundingClientRect().top <= vh * 0.5);
      });
      document.body.classList.toggle("is-single", currentNav && currentNav.dataset.layout === "single");
      const phaseEl = $("[data-phase]");
      if (phaseEl && currentNav && phaseEl.textContent !== (currentNav.dataset.phase || "")) {
        phaseEl.textContent = currentNav.dataset.phase || "";
      }

      /* gate before and after the peak */
      if (!(loopRect.top <= vh * 0.55 && loopRect.bottom > vh * 0.45)) {
        if (loopRect.top > vh * 0.55) setGate("19:00", 38, false);
        else setGate("19:26", 4, true);
      }
    }

    requestAnimationFrame(frame);
  }

  reduceQuery.addEventListener("change", (e) => {
    reduce = e.matches;
    lastY = -1;
    if (reduce) {
      renderReplay(TL.NIGHT.endMin);
      setGate("19:26", 4, false);
      $$("[data-cue]").forEach((n) => n.style.setProperty("--c", "1"));
      $$(".is-queued").forEach((n) => { n.style.display = ""; });
    }
  });

  if (reduce) {
    renderReplay(TL.NIGHT.endMin);
    setGate("19:26", 4, false);
    root.style.setProperty("--collapse", "1");
    $$(".is-queued").forEach((n) => { n.style.display = ""; });
    const closeStage = document.querySelector(".stage--close");
    if (closeStage) closeStage.classList.add("is-ready");
  } else {
    renderReplay(0);
  }

  requestAnimationFrame(frame);

  /* ============================================================
     The price switch: two tabs, two card sets, annual first
     ============================================================ */
  const billingTabs = $$("[data-billing-tab]");
  const pricePanels = { monthly: $("#price-monthly"), annual: $("#price-annual") };
  const priceHead = $("#price-head");
  const priceNote = $("#billing-note");
  const priceHeads = { monthly: "\u00a3239 a month.", annual: "\u00a31,500 a year." };
  const priceNotes = {
    monthly: "Showing monthly prices: paid each month.",
    annual: "Showing yearly prices: one payment for the year."
  };
  if (billingTabs.length && pricePanels.monthly && pricePanels.annual) {
    const setBilling = (mode, moveFocus, revealNow) => {
      Object.keys(pricePanels).forEach((key) => {
        pricePanels[key].hidden = key !== mode;
      });
      if (priceHead) priceHead.textContent = priceHeads[mode];
      if (priceNote) priceNote.textContent = priceNotes[mode];
      /* a set chosen by hand is presented on purpose: reveal it now, not a frame later */
      if (revealNow) pricePanels[mode].querySelectorAll("[data-reveal]").forEach((card) => card.classList.add("is-in"));
      billingTabs.forEach((tab) => {
        const on = tab.dataset.billingTab === mode;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
        if (on && moveFocus) tab.focus();
      });
      measure();
      cacheCues();
      lastY = -1;
    };

    billingTabs.forEach((tab, i) => {
      tab.addEventListener("click", () => setBilling(tab.dataset.billingTab, false, true));
      tab.addEventListener("keydown", (e) => {
        const key = e.key;
        let next = null;
        if (key === "ArrowRight" || key === "ArrowDown") next = billingTabs[(i + 1) % billingTabs.length];
        else if (key === "ArrowLeft" || key === "ArrowUp") next = billingTabs[(i - 1 + billingTabs.length) % billingTabs.length];
        else if (key === "Home") next = billingTabs[0];
        else if (key === "End") next = billingTabs[billingTabs.length - 1];
        else if (key === "Enter" || key === " ") { e.preventDefault(); setBilling(tab.dataset.billingTab, false, true); return; }
        if (next) { e.preventDefault(); setBilling(next.dataset.billingTab, true, true); }
      });
    });

    setBilling("annual", false);
  }

  /* re-measure once fonts and layout settle */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { measure(); cacheCues(); lastY = -1; });
  }
  window.addEventListener("load", () => { measure(); cacheCues(); lastY = -1; }, { once: true });
})();
