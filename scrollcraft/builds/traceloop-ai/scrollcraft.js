/* scrollcraft engine. The mechanism. Authored to the skill's documented
   contract (data-sc-* attributes drive it; it never generates DOM). Do not
   edit per-project; theme with tokens and write your own markup. */
(function () {
  'use strict';

  var RM = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* data-sc-cue="from [to [rampIn [rampOut]]]", all in act progress 0..1.
     "0.2"            fades in at 0.2, holds to the end of the act
     "0.1 0.6"        in, plateau, out; ramps default to 30% of the window
     "0 0.78 0"       greet: full when the act begins, then fades
     "0.1 0.9 0.15 0.4"  fast in, long slow out
     "0 1 0 0"        greet and hold: full at p=0, no ramp at either end  */
  function parseCue(str) {
    var v = String(str).trim().split(/\s+/).map(Number);
    if (!v.length || v.some(isNaN)) return { a: 0, b: 1, rIn: 0.3, rOut: 0.3 };
    if (v.length === 1) return { a: v[0], b: 1, rIn: 0.3, rOut: 0 };
    if (v.length === 2) return { a: v[0], b: v[1], rIn: 0.3, rOut: 0.3 };
    if (v.length === 3) return { a: v[0], b: v[1], rIn: v[2], rOut: 0.3 };
    return { a: v[0], b: v[1], rIn: v[2], rOut: v[3] };
  }

  function cueOpacity(c, p, isLast) {
    if (p < 0) return c.a === 0 && c.rIn === 0 ? 1 : 0;
    if (p > 1) return isLast && c.rOut === 0 ? 1 : 0;
    if (p < c.a) return 0;
    if (p > c.b) return c.rOut === 0 ? 1 : 0;
    var win = c.b - c.a;
    var inEnd = c.a + win * c.rIn;
    var outStart = c.b - win * c.rOut;
    if (p < inEnd) {
      if (inEnd === c.a) return 1;
      return (p - c.a) / (inEnd - c.a);
    }
    if (p > outStart) {
      if (c.rOut === 0) return 1;
      return (c.b - p) / (c.b - outStart);
    }
    return 1;
  }

  function windowed(q, a, b, r) {
    if (q <= a) return 0;
    if (q >= b) return 1;
    var win = b - a;
    var inEnd = a + win * r;
    var outStart = b - win * r;
    if (q < inEnd) return (q - a) / (inEnd - a);
    if (q > outStart) return (b - q) / (b - outStart);
    return 1;
  }

  function clipFor(dir, o) {
    var k = (1 - o) * 100;
    switch (dir) {
      case 'up': return 'inset(0 0 ' + k + '% 0)';
      case 'down': return 'inset(' + k + '% 0 0 0)';
      case 'left': return 'inset(0 ' + k + '% 0 0)';
      case 'right': return 'inset(0 0 0 ' + k + '%)';
      case 'iris': return 'circle(calc(' + (o * 150) + '%) at 50% 50%)';
      default: return 'inset(0)';
    }
  }

  function mount(root) {
    root = root || document.body;

    var acts = Array.prototype.slice.call(root.querySelectorAll('[data-sc-act]'));
    var lastAct = acts.length ? acts[acts.length - 1] : null;

    acts.forEach(function (act) {
      var span = parseFloat(act.getAttribute('data-sc-span'));
      if (isNaN(span) || span < 0.2) span = 3;
      act._scSpan = span;
      if (act.getAttribute('data-sc-act') === 'pin') {
        act.style.height = ((span + 1) * window.innerHeight) + 'px';
      }
      act._scCues = Array.prototype.slice.call(act.querySelectorAll('[data-sc-cue]'))
        .map(function (el) {
          return { el: el, c: parseCue(el.getAttribute('data-sc-cue')) };
        });
      var drift = act.getAttribute('data-sc-drift');
      if (drift) act.style.backgroundColor = drift;
    });

    var ins = Array.prototype.slice.call(root.querySelectorAll('[data-sc-in]'));
    ins.forEach(function (el) {
      var stagger = parseFloat(el.getAttribute('data-sc-stagger')) || 0;
      if (stagger) {
        Array.prototype.forEach.call(el.children, function (child, i) {
          child.style.setProperty('--i', String(i * stagger));
        });
      }
    });
    if (RM) {
      ins.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px' });
      ins.forEach(function (el) { io.observe(el); });
    }

    var reveals = Array.prototype.slice.call(root.querySelectorAll('[data-sc-reveal]'));
    reveals.forEach(function (el) {
      var at = (el.getAttribute('data-sc-reveal-at') || '0.1 0.9')
        .trim().split(/\s+/).map(Number);
      el._scRev = {
        dir: el.getAttribute('data-sc-reveal') || 'up',
        a: at[0],
        b: at.length > 1 ? at[1] : 0.9
      };
      if (RM) el.style.clipPath = 'none';
    });

    var progressSpan = root.querySelector('[data-sc-progress]');
    var vh = window.innerHeight;
    var last = {};

    function frame() {
      var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
      vh = window.innerHeight;
      var docH = document.documentElement.scrollHeight;
      var gp = clamp(sy / Math.max(1, docH - vh), 0, 1);
      if (progressSpan) {
        var gw = (gp * 100).toFixed(2) + '%';
        if (last.gp !== gw) { progressSpan.style.width = gw; last.gp = gw; }
      }

      acts.forEach(function (act, ai) {
        var rect = act.getBoundingClientRect();
        var top = rect.top + sy;
        var p;
        if (act.getAttribute('data-sc-act') === 'pin') {
          p = clamp((sy - top) / (act._scSpan * vh), 0, 1);
        } else {
          p = clamp(((sy + vh) - rect.bottom) / (rect.height + vh), 0, 1);
        }
        var sp = p.toFixed(4);
        if (act._scP !== sp) {
          act.style.setProperty('--sc-p', sp);
          act._scP = sp;
        }
        var isLast = act === lastAct;
        act._scCues.forEach(function (cue) {
          var o = cueOpacity(cue.c, p, isLast).toFixed(3);
          if (cue.el._scOp !== o) {
            cue.el.style.opacity = o;
            cue.el._scOp = o;
          }
        });
      });

      reveals.forEach(function (el) {
        if (RM) return;
        var rect = el.getBoundingClientRect();
        var q = clamp(((sy + vh) - rect.bottom) / (rect.height + vh), 0, 1);
        var o = windowed(q, el._scRev.a, el._scRev.b, 0.25).toFixed(4);
        var cp = clipFor(el._scRev.dir, parseFloat(o));
        if (el._scClip !== cp) {
          el.style.clipPath = cp;
          el._scClip = cp;
        }
      });
    }

    var raf = 0;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; frame(); });
    }

    function onResize() {
      clearTimeout(onResize._t);
      onResize._t = setTimeout(function () {
        acts.forEach(function (act) {
          if (act.getAttribute('data-sc-act') === 'pin') {
            act.style.height = ((act._scSpan + 1) * window.innerHeight) + 'px';
          }
        });
        frame();
      }, 150);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(frame);
    }
    frame();
  }

  var ScrollCraft = { mount: mount, reduced: RM };
  /* test surface for the cue contract (used by the build's verification) */
  ScrollCraft.__test = { clamp: clamp, parseCue: parseCue, cueOpacity: cueOpacity, windowed: windowed };
  if (typeof window !== 'undefined') window.ScrollCraft = ScrollCraft;
})();
