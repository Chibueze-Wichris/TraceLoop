/* TraceLoop · tiny test harness. No framework, no dependencies.
   Every check carries the changelog entry it validates, so a suite run can prove that
   each recorded change still passes its own RESULT line. */

export class Suite {
  constructor(label, { live = false } = {}) {
    this.label = label;
    this.live = live;
    this.results = [];
  }

  async check(id, name, fn) {
    const started = Date.now();
    let result;
    try {
      await fn();
      result = { id, name, ok: true, ms: Date.now() - started };
    } catch (err) {
      result = {
        id,
        name,
        ok: false,
        ms: Date.now() - started,
        error: err && err.message ? err.message : String(err),
      };
    }
    this.results.push(result);
    if (this.live) this.line(result);
    return result;
  }

  line(r) {
    console.log("  " + (r.ok ? "ok  " : "FAIL") + " " + String(r.id).padEnd(4) + " " + r.name);
    if (!r.ok) console.log("       " + r.error);
  }

  get passed() {
    return this.results.filter((r) => r.ok).length;
  }

  get failed() {
    return this.results.filter((r) => !r.ok);
  }

  print() {
    for (const r of this.results) this.line(r);
  }
}

export function ok(value, message) {
  if (!value) throw new Error(message);
}

export function eq(actual, expected, what) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(what + ": expected " + b + ", got " + a);
}

export function includes(haystack, needle, what) {
  if (!String(haystack).includes(needle)) {
    throw new Error(what + ": missing " + JSON.stringify(needle));
  }
}

export function excludes(haystack, needle, what) {
  if (String(haystack).includes(needle)) {
    throw new Error(what + ": must not contain " + JSON.stringify(needle));
  }
}

export function matches(haystack, re, what) {
  if (!re.test(String(haystack))) throw new Error(what + ": does not match " + re);
}
