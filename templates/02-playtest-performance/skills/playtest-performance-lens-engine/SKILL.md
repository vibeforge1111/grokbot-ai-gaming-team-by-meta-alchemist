---
name: playtest-performance-lens-engine
description: "Use before the first grade: write the Playtest and Performance Director engine files to disk byte for byte, then run them."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Playtest and Performance Director lens engine

Each file under "Bundled files" below has its path in the heading. Write every one to that path, byte for byte (Node 18 or newer, no dependencies). Then run:

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/lens.mjs --meta                                      # weights, metric fields and thresholds per line
node engine/build-pack.mjs --groups                              # the intake files a real pack is built from
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # build a real pack with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # grade it
```

Lead with verdict, grade and coverage. Record a capture you could not run as NOT_RUN. This skill never invents a measurement.

## When to stop

- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100/100: stop, name the file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## Bundled files

### engine/lens-kit.mjs

```
// lens-kit v1.3.6: turns an evidence pack into contract v1 line levels. Zero dependencies, Node 18+.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Vendored byte for byte into each template as engine/lens-kit.mjs.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const KIT_VERSION = "1.3.6";
const LEVEL_FOR_FAIL = { zero: 0, h: 1, d: 2, 4: 3 };

// ---------- numeric and perceptual helpers (all pure) ----------
const num = (a) => (Array.isArray(a) && a.every(Number.isFinite) ? a : []);
const sorted = (a) => num(a).slice().sort((x, y) => x - y);
export function pct(a, p) { const s = sorted(a); if (!s.length) return undefined; const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1)); return s[i]; }
export function slope(a) { const y = num(a), n = y.length; if (n < 2) return undefined; const mx = (n - 1) / 2, my = y.reduce((s, v) => s + v, 0) / n; let nu = 0, de = 0; y.forEach((v, i) => { nu += (i - mx) * (v - my); de += (i - mx) ** 2; }); return nu / de; }
export function wilson(k, n, z = 1.96) { if (!(n > 0)) return undefined; const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [(c - m) / d, (c + m) / d]; }
const hex = (h) => { const s = String(h).replace("#", ""); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); };
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export function relLum(h) { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
export function contrast(a, b) { const [x, y] = [relLum(a), relLum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
function toLab(rgbLin) { const [r, g, b] = rgbLin; let X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883; const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); [X, Y, Z] = [f(X), f(Y), f(Z)]; return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; }
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Machado et al. 2009 full-severity matrices, applied in linear RGB.
const CVD = { protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]], deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]], tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]] };
const mul = (m, v) => m.map((r) => Math.min(1, Math.max(0, r[0] * v[0] + r[1] * v[1] + r[2] * v[2])));
export function cvdMinDeltaE(palette) { const P = (palette || []).map((h) => hex(h).map(lin)); if (P.length < 2) return undefined; let min = Infinity; for (const m of Object.values(CVD)) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) min = Math.min(min, dE(toLab(mul(m, P[i])), toLab(mul(m, P[j])))); return min; }
export function deltaE(a, b) { return dE(toLab(hex(a).map(lin)), toLab(hex(b).map(lin))); }
export function flashesPerSecondMax(lum, fps) { const L = num(lum); if (!L.length || !(fps > 0)) return undefined; const ev = []; for (let i = 1; i < L.length; i++) { const hi = Math.max(L[i], L[i - 1]), lo = Math.min(L[i], L[i - 1]); if (hi - lo >= 0.1 && lo < 0.8) ev.push(i); } let best = 0; for (let i = 0; i < ev.length; i++) { let j = i; while (j < ev.length && ev[j] - ev[i] < fps) j++; best = Math.max(best, Math.floor((j - i) / 2)); } return best; }
export function knnOutliers(points, k = 4, mult = 2) { const P = points || []; if (P.length <= k) return undefined; const d = P.map((p, i) => { const ds = P.map((q, j) => (i === j ? Infinity : Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))).sort((x, y) => x - y); return ds.slice(0, k).reduce((s, v) => s + v, 0) / k; }); const mu = d.reduce((s, v) => s + v, 0) / d.length, sd = Math.sqrt(d.reduce((s, v) => s + (v - mu) ** 2, 0) / d.length); return d.map((v, i) => (v > mu + mult * sd ? i : -1)).filter((i) => i >= 0); }
export function multiAttackerMaxErr(examples, model = "simultaneous") {
  if (!Array.isArray(examples) || !examples.length) return undefined;
  let worst = 0;
  for (const e of examples) {
    if (!e || (e.model ?? "simultaneous") !== model || !Number.isFinite(e.hp) || e.hp <= 0 || !Number.isFinite(e.reportedTtkS) || e.reportedTtkS < 0) return undefined;
    let predicted;
    if (model === "simultaneous") {
      if (!Number.isFinite(e.damage) || e.damage <= 0 || !Number.isSafeInteger(e.attackers) || e.attackers <= 0 || !Number.isFinite(e.intervalS) || e.intervalS <= 0) return undefined;
      predicted = (Math.ceil(e.hp / (e.damage * e.attackers)) - 1) * e.intervalS;
    } else if (model === "event-ledger" && Array.isArray(e.events)) {
      let remaining = e.hp, previous = 0;
      for (const event of e.events) {
        if (!event || !Number.isFinite(event.timeS) || event.timeS < previous || !Number.isFinite(event.applied) || event.applied < 0) return undefined;
        previous = event.timeS;
        remaining -= event.applied;
        if (remaining <= 0 && predicted === undefined) predicted = event.timeS;
      }
    }
    if (!Number.isFinite(predicted)) return undefined;
    worst = Math.max(worst, Math.abs(predicted - e.reportedTtkS));
  }
  return worst;
}
export function shingles(s, n = 3) { const t = String(s).toLowerCase().replace(/\d+/g, "#"); const out = new Set(); for (let i = 0; i + n <= t.length; i++) out.add(t.slice(i, i + n)); return out; }
export function jaccard(a, b) { const A = shingles(a), B = shingles(b); let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i || 1); }

// ---------- case rows (used by rubrics with rowBinding or receiptPolicy) ----------
const scalar = value => typeof value === "boolean" || Number.isFinite(value)
  || (typeof value === "string" && value.trim().length > 0);
const nonnegative = value => Number.isFinite(value) && value >= 0;
function validRows(rows) {
  return Array.isArray(rows) && rows.length > 0
    && rows.every(row => typeof row?.caseId === "string" && row.caseId.trim() && row.status !== "NOT_RUN")
    && new Set(rows.map(row => row.caseId)).size === rows.length;
}
function boundRow(row, binding, profile) {
  if (!row || !binding.fields.every(field => typeof row[field] === "string" && row[field].trim())) return false;
  for (const [field, key] of Object.entries(binding.profile ?? {})) {
    if (!scalar(profile[key]) || row[field] !== profile[key]) return false;
  }
  for (const [field, expected] of Object.entries(binding.values ?? {})) {
    if (row[field] !== expected) return false;
  }
  return (binding.distinct ?? []).every(([a, b]) => row[a] !== row[b]);
}
function share(rows, predicate) {
  if (!validRows(rows)) return undefined;
  const results = rows.map(predicate);
  if (results.includes(undefined)) return undefined;
  return results.filter(result => result === true).length / rows.length;
}
function equalValue(a, b) {
  if (scalar(a) && scalar(b) && typeof a === typeof b) return a === b;
}
// A witnessed failure remains blocking even if a separate outcome is unknown.
function observedFailure(rows, key, value) {
  if (!Array.isArray(rows) || !rows.length) return undefined;
  if (rows.some(row => typeof row?.caseId === "string" && row.caseId.trim() && row.status !== "NOT_RUN" && row[key] === value)) return true;
  if (validRows(rows) && rows.every(row => equalValue(row[key], value) !== undefined)) return false;
}

export const FNS = {
  equalShare: (rows, expected, actual) => share(rows, row => equalValue(row[expected], row[actual])),
  valueShare: (rows, field, value) => share(rows, row => equalValue(row[field], value)),
  elapsedShare: (rows, start, end, budget) => share(rows, row => {
    if (nonnegative(budget) && nonnegative(row[start]) && nonnegative(row[end]) && row[end] >= row[start]) {
      return row[end] - row[start] <= budget;
    }
  }),
  withinShare: (rows, field, limits, roleField) => share(rows, row => {
    const limit = roleField ? limits?.[row[roleField]] : limits;
    if (nonnegative(row[field]) && nonnegative(limit)) return row[field] <= limit;
  }),
  observedFailure,
  p50: (a) => pct(a, 50), p95: (a) => pct(a, 95), p99: (a) => pct(a, 99), max: (a) => (num(a).length ? Math.max(...num(a)) : undefined), min: (a) => (num(a).length ? Math.min(...num(a)) : undefined),
  mean: (a) => (num(a).length ? num(a).reduce((s, v) => s + v, 0) / num(a).length : undefined), sum: (a) => num(a).reduce((s, v) => s + v, 0), len: (a) => (Array.isArray(a) ? a.length : a && typeof a === "object" ? Object.keys(a).length : undefined),
  countTrue: (a) => (Array.isArray(a) ? a.filter(Boolean).length : undefined), countFalse: (a) => (Array.isArray(a) ? a.filter((x) => !x).length : undefined),
  countEq: (a, v) => (Array.isArray(a) ? a.filter((x) => x === v).length : undefined), countGt: (a, v) => (Array.isArray(a) ? num(a).filter((x) => x > v).length : undefined), countLt: (a, v) => (Array.isArray(a) ? num(a).filter((x) => x < v).length : undefined),
  absdiff: (a, b) => Math.abs(a - b), diff: (a, b) => a - b, ratio: (a, b) => (b ? a / b : undefined), slope, wilsonLow: (k, n) => wilson(k, n)?.[0], wilsonWidth: (k, n) => { const w = wilson(k, n); return w && w[1] - w[0]; },
  contrastMin: (pairs) => (Array.isArray(pairs) && pairs.length ? Math.min(...pairs.map(([f, b]) => contrast(f, b))) : undefined), cvdMinDeltaE, deltaEMax: (pairs) => (Array.isArray(pairs) && pairs.length ? Math.max(...pairs.map(([a, b]) => deltaE(a, b))) : undefined),
  flashesPerSecondMax, outlierCount: (pts, k, m) => knnOutliers(pts, k, m)?.length, injectedCaught: (pts, idx) => { const o = knnOutliers(pts); return o && (idx || []).every((i) => o.includes(i)); },
  multiAttackerMaxErr, missing: (have, need) => (Array.isArray(have) && Array.isArray(need) ? need.filter((x) => !have.includes(x)).length : undefined),
  extra: (have, allowed) => (Array.isArray(have) && Array.isArray(allowed) ? have.filter((x) => !allowed.includes(x)).length : undefined),
  dupCount: (a) => (Array.isArray(a) ? a.length - new Set(a.map((x) => JSON.stringify(x))).size : undefined),
  allEq: (a) => (Array.isArray(a) && a.length ? a.length >= 2 && a.every((x) => JSON.stringify(x) === JSON.stringify(a[0])) : undefined),
  countWhere: (a, key) => (Array.isArray(a) ? a.filter((x) => x && x[key]).length : undefined), countWhereNot: (a, key) => (Array.isArray(a) ? a.filter((x) => !(x && x[key])).length : undefined),
  maxOf: (a, key) => (Array.isArray(a) && a.length ? Math.max(...a.map((x) => Number(x?.[key]))) : undefined), minOf: (a, key) => (Array.isArray(a) && a.length ? Math.min(...a.map((x) => Number(x?.[key]))) : undefined),
  countFieldsEq: (a, k1, k2) => (Array.isArray(a) ? a.filter((x) => x && x[k1] === x[k2]).length : undefined),
  maxSimilarDistinct: (pairs) => (Array.isArray(pairs) ? pairs.filter((p) => !p.sameRoot && p.autoMerged).length : undefined),
  coversTasks: (rows, devices, tasks) => devices.every(device =>
    tasks.every(task => rows.some(row => row.device === device && row.task === task))),
  creatorLogComplete: rows => {
    if (!Array.isArray(rows) || rows.some(row => !row || !nonblank(row.observedOn) || !nonblank(row.sourceRef) || !nonblank(row.reason))) return undefined;
    if (rows.some(row => row.sourceOpened !== true)) return undefined;
    return rows.every(row => row.reviewed === true);
  },
  taggedLinks: (links, tag) => links.filter(link => {
    try {
      const url = new URL(link);
      return ["http:", "https:"].includes(url.protocol) && url.searchParams.getAll(tag.replace(/=$/, "")).some(Boolean);
    } catch { return false; }
  }).length,
  matchCount: (a, re) => (Array.isArray(a) ? a.filter((s) => new RegExp(re, "i").test(String(s))).length : undefined),
};

// ---------- pack access ----------
export function getPath(o, p) { return String(p).split(".").reduce((a, k) => (a == null ? undefined : a[k]), o); }
export function setPath(o, p, v) { const ks = String(p).split("."); let c = o; for (const k of ks.slice(0, -1)) { if (c[k] == null || typeof c[k] !== "object") c[k] = {}; c = c[k]; } if (v === "__DELETE__") delete c[ks.at(-1)]; else c[ks.at(-1)] = v; }
export function validatePack(pack) {
  if (!pack || typeof pack !== "object") return "evidence pack missing";
  if (pack.status !== "VALID") return `evidence pack status is ${pack.status ?? "absent"}, not VALID`;
  if (typeof pack.liveSha !== "string" || !pack.liveSha.trim()) return "no liveSha in the pack: no grade without live build identity";
  if (typeof pack.gitSha !== "string" || !pack.gitSha.trim()) return "no gitSha in the pack";
  if (typeof pack.packId !== "string" || !pack.packId.trim()) return "no packId in the pack";
  if (!Array.isArray(pack.artifacts) || pack.artifacts.some(a => !a || typeof a.id !== "string" || !a.id.trim())) return "invalid artifacts list";
  if (pack.openP0 != null && (!Number.isSafeInteger(pack.openP0) || pack.openP0 < 0)) return "invalid open P0 population";
  if (new Set(pack.artifacts.map(a => a.id)).size !== pack.artifacts.length) return "duplicate artifact id";
  return null;
}
const artifactIds = (pack) => new Set((pack.artifacts || []).map((a) => a.id));

function observed(value) {
  if (value == null || (typeof value === "number" && !Number.isFinite(value))) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0 && value.every(observed);
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
}

function resolveArg(tok, pack, profile, used) {
  const t = tok.trim();
  if (/^-?\d+(\.\d+)?(e-?\d+)?$/i.test(t)) return Number(t);
  if (/^".*"$/.test(t) || /^'.*'$/.test(t)) return t.slice(1, -1);
  if (/^\[.*\]$/.test(t)) return JSON.parse(t);
  if (t === "true" || t === "false") return t === "true";
  if (t.startsWith("P.")) { const v = getPath(profile, t.slice(2)); used.profile.push(t); return observed(v) ? v : undefined; }
  used.groups.add(t.split(".")[0]); used.paths.push(t);
  const value = getPath(pack.metrics || {}, t);
  return observed(value) ? value : undefined;
}
function evalExpr(e, pack, profile, used) {
  if (typeof e !== "string") return e;
  const m = e.match(/^(\w+)\((.*)\)$/);
  if (!m) return resolveArg(e, pack, profile, used);
  const fn = FNS[m[1]]; if (!fn) throw new Error(`unknown lens function ${m[1]}`);
  const parts = []; let depth = 0, cur = "";
  for (const ch of m[2]) { if ((ch === "(" || ch === "[") && ++depth) cur += ch; else if ((ch === ")" || ch === "]") && depth--) cur += ch; else if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch; }
  parts.push(cur);
  const args = parts.map((a) => (/^\s*\w+\(.*\)\s*$/.test(a) ? evalExpr(a.trim(), pack, profile, used) : resolveArg(a, pack, profile, used)));
  if (args.some((a) => a === undefined)) return undefined;
  try {
    const value = fn(...args);
    return observed(value) ? value : undefined;
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
    return undefined;
  }
}
const OPS = {
  "<=": (a, b) => a <= b, "<": (a, b) => a < b, ">=": (a, b) => a >= b, ">": (a, b) => a > b, "==": (a, b) => JSON.stringify(a) === JSON.stringify(b), "!=": (a, b) => JSON.stringify(a) !== JSON.stringify(b),
  in: (a, b) => Array.isArray(b) && b.includes(a), covers: (a, b) => Array.isArray(a) && Array.isArray(b) && b.every((x) => a.includes(x)),
  all: (a) => Array.isArray(a) ? a.length > 0 && a.every(Boolean) : a && typeof a === "object" ? Object.values(a).length > 0 && Object.values(a).every(Boolean) : false,
  none: (a) => Array.isArray(a) ? a.every((x) => !x) : a && typeof a === "object" ? Object.values(a).every((x) => !x) : false,
  true: (a) => a === true, false: (a) => a === false, nonEmpty: (a) => (Array.isArray(a) ? a.length > 0 : typeof a === "string" ? a.length > 0 : a && typeof a === "object" ? Object.keys(a).length > 0 : false),
};
const UNARY = new Set(["all", "none", "true", "false", "nonEmpty"]);

// Evaluates one computed spec (rubric line or growth check). Missing data gives U; never a defect.
export function evalComputed(spec, pack, profile, sampleFields = {}, line, evidenceType, receiptPolicy, receiptFields = []) {
  const used = { groups: new Set(), paths: [], profile: [] }, findings = [];
  let level = 4, missing = spec.conds.length ? null : "no measured conditions";
  if (spec.rowBinding) {
    const binding = spec.rowBinding;
    const rows = pack.metrics?.[binding.group]?.samples;
    if (!validRows(rows) || !rows.every(row => boundRow(row, binding, profile))) {
      missing = `metrics.${binding.group} needs the declared case provenance`;
    }
  }
  // Values the pack did measure, kept on an unmeasured line so a missing threshold never hides a measurement.
  const observedValues = {};
  for (const c of spec.conds) {
    const [lhs, op, rhs, tier = "d"] = c;
    const a = evalExpr(lhs, pack, profile, used), b = UNARY.has(op) ? undefined : evalExpr(rhs, pack, profile, used);
    if (a !== undefined && !/^P\./.test(String(lhs).trim())) observedValues[lhs] = a;
    if (a === undefined || (!UNARY.has(op) && b === undefined)) {
      // Name each side that has no usable value, and say whether its field is absent or present but unusable.
      const present = (expr) => [...String(expr).matchAll(/(?<![A-Za-z0-9_.])(P\.)?([a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)+)/g)]
        .some((m) => (m[1] ? getPath(profile, m[2]) : getPath(pack.metrics || {}, m[2])) !== undefined);
      const say = (expr) => `${expr} ${present(expr) ? "is present but not a usable value" : /^P\./.test(String(expr).trim()) ? "is not set in the profile" : "is not in the pack"}`;
      missing = missing || [a === undefined ? say(lhs) : null, !UNARY.has(op) && b === undefined ? say(rhs) : null].filter((x) => x !== null).join("; ");
      continue;
    }
    if ((["<", "<=", ">", ">="].includes(op) && (!Number.isFinite(a) || !Number.isFinite(b))) ||
        (["true", "false"].includes(op) && typeof a !== "boolean") ||
        // An equality between different types (a count written as the string "0") is a malformed field, not a failure.
        (["==", "!="].includes(op) && (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)))) {
      missing ||= `invalid measured type for ${lhs}`;
      continue;
    }
    // Tier "u" is a range guard (a count below zero, a share above one): a value outside it is not a measurement.
    if (tier === "u") { if (!OPS[op](a, b)) missing ||= `${lhs} = ${JSON.stringify(a)} is outside its possible range (${op} ${rhs})`; continue; }
    if (!OPS[op](a, b)) { findings.push(`${lhs} = ${JSON.stringify(a)} fails ${op}${UNARY.has(op) ? "" : ` ${rhs} (${JSON.stringify(b)})`}${c[4] ? `: ${c[4]}` : ""}`); level = Math.min(level, LEVEL_FOR_FAIL[tier] ?? 2); }
  }
  const ids = artifactIds(pack), ev = [];
  for (const g of used.groups) {
    const group = pack.metrics?.[g];
    const fields = new Set(sampleFields[g] || ["measuredCases"]);
    if (group && "measuredCases" in Object(group)) fields.add("measuredCases");
    for (const field of fields) {
      const value = group?.[field];
      const count = Array.isArray(value) && observed(value) ? value.length : value;
      if (!Number.isSafeInteger(count) || count <= 0) missing ||= `metrics.${g}.${field} needs a nonempty sample or positive case count`;
      const minCases = profile?.bands?.minCases;
      if (Number.isSafeInteger(minCases) && minCases >= 1) {
        const observedCount = Array.isArray(value)
          ? value.filter(row => typeof row?.caseId === "string" && row.caseId.trim() && row.status !== "NOT_RUN").length
          : (Number.isSafeInteger(count) ? count : 0);
        if (observedCount < minCases) {
          missing ||= `metrics.${g}.${field} has ${observedCount} observed case(s); profile.bands.minCases requires ${minCases}`;
        }
      }
    }
    const artifact = group?.artifactsByLine?.[line] ?? group?.artifact;
    if (ids.has(artifact)) ev.push(artifact);
    else missing ||= `metrics.${g} has no artifact id present in pack.artifacts`;
    if (receiptPolicy === "build-scope-line-v1") {
      const receipt = pack.artifacts.find(item => item.id === artifact);
      const boundContext = receiptFields.every(field => scalar(profile[field])
        && receipt?.context?.[field] === profile[field]);
      if (!receipt || group?.status === "NOT_RUN" || receipt.status === "NOT_RUN" || !boundContext || typeof receipt.source !== "string" || !receipt.source.trim()
          || receipt.gitSha !== pack.gitSha || receipt.liveSha !== pack.liveSha
          || typeof profile.scope !== "string" || !profile.scope.trim()
          || receipt.scope !== profile.scope || receipt.lineId !== line) {
        missing ||= `metrics.${g} needs a receipt for this build, scope and line`;
      }
    }
  }
  if (evidenceType && !pack.artifacts.some(a => ev.includes(a.id) && a.kind === evidenceType)) missing ||= `line needs ${evidenceType} evidence`;
  if (missing) return { level: "U", evidenceIds: [], findings: [], reason: `UNMEASURED: ${missing}`, evidenceMode: "pack-declared", ...(Object.keys(observedValues).length ? { observed: observedValues } : {}) };
  return { level, evidenceIds: [...new Set(ev)], findings, evidenceMode: "pack-declared" };
}
// Judged lines: a human or model judgement is accepted only with evidence that exists in this pack and matches the line's evidence type.
export function evalJudged(id, evidenceType, pack) {
  const j = pack.judgements?.[id];
  if (!j) return { level: "U", evidenceIds: [], findings: [], reason: "UNMEASURED: no judgement recorded" };
  const ids = artifactIds(pack), kinds = Object.fromEntries((pack.artifacts || []).map((a) => [a.id, a.kind]));
  if (![0, 1, 2, 3, 4].includes(j.level)) return { level: "U", evidenceIds: [], findings: [], reason: "UNMEASURED: judgement level not 0 to 4" };
  if (typeof j.judge !== "string" || !j.judge.trim()) return { level: "U", evidenceIds: [], findings: [], reason: "UNMEASURED: judgement has no named judge" };
  if (!Array.isArray(j.evidenceIds) || !j.evidenceIds.length || !j.evidenceIds.every((e) => ids.has(e))) return { level: "U", evidenceIds: [], findings: [], reason: "UNMEASURED: judgement cites evidence that is not in this pack" };
  if (evidenceType && !j.evidenceIds.some((e) => kinds[e] === evidenceType)) return { level: "U", evidenceIds: [], findings: [], reason: `UNMEASURED: line needs ${evidenceType} evidence` };
  return { level: j.level, evidenceIds: j.evidenceIds, findings: j.level < 3 ? [j.note || "judged below pass"] : [], judge: j.judge };
}

// Contribution = weight * level / 4.
export function scoreLevels(rubric, levels, applicable = true, openP0 = 0) {
  let supported = 0, evaluated = 0, belowPass = 0;
  for (const l of rubric.lines) { const lv = levels[l.id]; if (lv !== undefined && lv !== "U" && lv !== "NA") { supported += (l.weight * lv) / 4; evaluated += l.weight; if (lv < l.passAt) belowPass++; } }
  const coverage = evaluated / 100;
  return { supportedPoints: +supported.toFixed(2), coverage: +coverage.toFixed(2), grade: openP0 > 0 ? 0 : +supported.toFixed(2), verdict: openP0 > 0 ? "BLOCKED" : belowPass > 0 || coverage < 1 ? "CONDITIONAL" : "PASS",
    interval: { low: +supported.toFixed(2), high: +(supported + (100 - evaluated)).toFixed(2), note: "low treats UNMEASURED as 0, high as full credit" } };
}
const key = (...p) => crypto.createHash("sha256").update(p.join("|")).digest("hex").slice(0, 16);

// A case inventory belongs to the approved profile. Each observation cites the live build
// and an artifact of the line's declared kind. Incomplete coverage earns U.
const nonblank = value => typeof value === "string" && value.trim().length > 0;
const receiptTypes = {
  ids: value => Array.isArray(value) && value.length > 0 && value.every(nonblank) && new Set(value).size === value.length,
  samples: value => Array.isArray(value) && value.length > 0 && value.every(x => Number.isFinite(x) && x >= 0),
  text: nonblank, count: value => Number.isSafeInteger(value) && value >= 0,
  positive: value => Number.isSafeInteger(value) && value > 0,
  number: Number.isFinite, bool: value => typeof value === "boolean",
  sha256: value => typeof value === "string" && /^[a-f0-9]{64}$/i.test(value),
  color: value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
};
function receiptLevel(rule, line, pack, profile, previous) {
  const inventory = profile.cases?.[rule.name], rows = pack.receipts?.[rule.name];
  const missing = reason => ({ level: "U", evidenceIds: [], findings: [], reason: "UNMEASURED: " + rule.name + " " + reason });
  if (rule.inventorySource) {
    const exportRecord = pack.populations?.[rule.name];
    if (exportRecord?.source !== "read-only-export" || exportRecord.liveSha !== pack.liveSha ||
        !pack.artifacts.some(a => a.id === exportRecord.artifact && a.kind === rule.inventorySource) ||
        !Number.isSafeInteger(exportRecord.count) || exportRecord.count < 0) return missing("needs the reviewed intake export");
    if (!Array.isArray(inventory) || exportRecord.count !== inventory.length) return missing("case list disagrees with intake export");
    const memberRows = getPath({ metrics: pack.metrics }, rule.members.path);
    if (!exportRecord.count && Array.isArray(rows) && rows.length === 0 && Array.isArray(memberRows) && memberRows.length === 0) {
      return missing("has a verified empty intake export; zero executed cases");
    }
  }
  const keyed = entries => Array.isArray(entries) && entries.length > 0 &&
    entries.every(e => nonblank(e?.id)) && new Set(entries.map(e => e.id)).size === entries.length;
  if (!keyed(inventory) || !keyed(rows) || rows.length !== inventory.length) return missing("needs one row for each approved case");
  const context = { profile, metrics: pack.metrics };
  if (rule.population) {
    const source = getPath(context, rule.population);
    if (rows.length !== (Array.isArray(source) ? source.length : source)) return missing("does not match the measured population");
  }
  if (rule.members) {
    const { path, field, caseField } = rule.members;
    const source = getPath(context, path);
    const keys = inventory.map(c => c[caseField]);
    if (!Array.isArray(source) || source.length !== keys.length || new Set(keys).size !== keys.length ||
        !keys.every(k => source.some(record => record?.[field] === k))) return missing("does not match the source case IDs");
  }
  if (rule.axes) {
    const axes = Object.entries(rule.axes);
    let size = 1;
    for (const [field, source] of axes) {
      const axis = getPath(context, source);
      if (!Array.isArray(axis) || !axis.length || new Set(axis).size !== axis.length ||
          !rows.every(row => axis.includes(row[field]))) return missing("needs the approved " + field + " axis");
      size *= axis.length;
    }
    const combinations = rows.map(row => JSON.stringify(axes.map(([field]) => row[field])));
    if (rows.length !== size || new Set(combinations).size !== size) return missing("needs the complete case matrix");
  }
  if (previous.level === "U") return previous;
  const cases = new Map(inventory.map(e => [e.id, e]));
  const artifacts = new Map(pack.artifacts.map(a => [a.id, a.kind]));
  const evidenceIds = new Set(previous.evidenceIds);
  if (rule.inventorySource) evidenceIds.add(pack.populations[rule.name].artifact);
  const findings = [...previous.findings];
  let level = previous.level;
  const mismatched = new Set();
  let mismatchCap = 3;
  // A stale or incomplete row makes the line unmeasured, but every complete row is still checked, so a failure
  // another row proves is reported (and drafted as a ticket) instead of hidden.
  let incomplete = null;
  rowLoop: for (const entry of rows) {
    const row = { ...entry };
    const target = cases.get(row.id);
    if (!target || row.liveSha !== pack.liveSha || (row.status !== undefined && row.status !== "RUN") || artifacts.get(row.artifact) !== line.evidence) { incomplete ||= "needs a current " + line.evidence + " for " + row.id; continue; }
    for (const [field, type] of Object.entries(rule.fields)) {
      const valid = type.startsWith("artifact:") ? artifacts.get(row[field]) === type.slice(9) : receiptTypes[type](row[field]);
      if (!valid) { incomplete ||= row.id + " needs " + field + " (" + type + ")"; continue rowLoop; }
    }
    evidenceIds.add(row.artifact);
    for (const [field, type] of Object.entries(rule.fields)) if (type.startsWith("artifact:")) evidenceIds.add(row[field]);
    for (const [field, [fn, left, right]] of Object.entries(rule.derive || {})) {
      const operations = { last: list => list.at(-1), ancestorBehind: (chain, live) => chain.includes(live) ? live !== chain.at(-1) : undefined, p95: FNS.p95, length: a => a.length, contrast, deltaE, diff: FNS.diff, ratio: FNS.ratio, absdiff: FNS.absdiff, different: (a, b) => a !== b };
      row[field] = operations[fn](row[left], row[right]);
    }
    for (const [field, op, targetValue, cap] of rule.tests) {
      const match = typeof targetValue === "string" && /^(case|row|profile|pack)\.(.+)$/.exec(targetValue);
      const expected = match ? getPath({case: target, row, profile, pack}, targetValue) : targetValue;
      const actual = row[field];
      if (typeof actual !== typeof expected || !observed(expected)) { incomplete ||= row.id + " needs a comparable " + targetValue; continue rowLoop; }
      if (!OPS[op](actual, expected)) {
        findings.push(rule.name + "/" + row.id + ": " + field + " = " + JSON.stringify(actual) + " fails " + op + " " + targetValue + (match ? " (" + JSON.stringify(expected) + ")" : ""));
        if (rule.matchRate?.fields.includes(field)) {
          mismatched.add(row.id);
          mismatchCap = Math.min(mismatchCap, cap);
        } else level = Math.min(level, cap);
      }
    }
  }
  if (incomplete) {
    const measuredFindings = findings.slice(previous.findings.length);
    return { ...missing(incomplete), ...(measuredFindings.length ? { findings: measuredFindings, measuredLevel: level, evidenceIds: [...evidenceIds] } : {}) };
  }
  if (rule.matchRate) {
    const minimum = getPath(context, rule.matchRate.minimum), matched = rows.length - mismatched.size;
    if (!Number.isFinite(minimum) || minimum < 0 || minimum > 1) return missing("needs a match rate between zero and one");
    if (getPath(context, rule.matchRate.matched) !== matched) {
      findings.push(rule.name + ": reported matches disagree with decoded events");
      level = Math.min(level, 1);
    } else if (mismatched.size) level = Math.min(level, matched / rows.length >= minimum ? 3 : mismatchCap);
  }
  if (rule.spread) {
    const maximum = getPath(context, rule.spread.maximum);
    if (rows.length < 2 || !Number.isFinite(maximum)) return missing("needs two devices and an approved spread");
    const values = rows.map(row => row[rule.spread.field]);
    if (Math.max(...values) - Math.min(...values) > maximum) {
      findings.push(rule.name + ": measured device spread exceeds the approved maximum");
      level = Math.min(level, 1);
    }
  }
  return { ...previous, level, findings, evidenceIds: [...evidenceIds] };
}


// Non-synthetic packs identify a producer's reviewed profile and the local artifact bytes.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  return value;
}
function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r"), buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally { fs.closeSync(fd); }
}
function verifyLive(pack, profile, directory) {
  if (pack.synthetic === true) return null;
  const r = pack.producerReceipt;
  if (!r || r.schema !== "game-evidence-v1" || !nonblank(r.producer) || !nonblank(r.profileId) ||
      r.packId !== pack.packId || r.gitSha !== pack.gitSha || r.liveSha !== pack.liveSha) return "missing or incompatible producer receipt";
  if (!directory) return "local evidence directory required to verify artifact bytes";
  const digest = value => crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
  if (r.artifactsSha256 !== digest(pack.artifacts)) return "artifact manifest differs from producer receipt";
  if (r.profileSha256 !== digest(profile)) return "profile differs from producer receipt";
  if (r.observationsSha256 !== digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0])) return "observations differ from producer receipt";
  if (!nonblank(r.device) || !nonblank(r.hook) || !pack.artifacts.some(a => a.id === r.gameplayArtifact && ["capture", "trace"].includes(a.kind))) return "missing gameplay sample, hook or device";
  try {
    const root = fs.realpathSync(directory);
    for (const a of pack.artifacts) {
      if (!nonblank(a.path) || path.isAbsolute(a.path) || !/^[a-f0-9]{64}$/i.test(a.sha256 || "")) return `missing artifact path or SHA-256 for ${a.id}`;
      let file;
      try { file = fs.realpathSync(path.resolve(root, a.path)); } catch { return `artifact file unavailable: ${a.path} (${a.id})`; }
      const rel = path.relative(root, file);
      if (!rel || rel.startsWith(".." + path.sep) || rel === ".." || path.isAbsolute(rel) || !fs.statSync(file).isFile()) return `artifact outside local evidence files: ${a.path} (${a.id})`;
      if (hashFile(file) !== a.sha256.toLowerCase()) return `artifact bytes differ from producer receipt: ${a.path} (${a.id})`;
    }
  } catch (error) { return `artifact file unavailable (${error.message})`; }
  return null;
}


// Approved rubric profiles mark lines (and, optionally, release blockers) not applicable before scoring.
// Rule: inside a pillar, the applicable line takes the pillar's points; when a whole pillar is not applicable,
// its points are shared out over the remaining lines in proportion to their weights. A single profile keeps
// the weights written in the rubric (the validator checks they follow this rule).
export function ruleWeights(R, notApplicable) {
  const w = Object.fromEntries(R.lines.map((l) => [l.id, l.weight]));
  let freed = 0;
  // Group by pillar; the engine's embedded rubric has no pillar names, and line ids are always "<pillar-slug>:<n>".
  const pillars = new Map();
  for (const l of R.lines) { const k = l.pillar ?? String(l.id).split(":")[0]; if (!pillars.has(k)) pillars.set(k, []); pillars.get(k).push(l); }
  for (const lines of pillars.values()) {
    const open = lines.filter((l) => !notApplicable.has(l.id));
    const total = lines.reduce((t, l) => t + l.weight, 0), current = open.reduce((t, l) => t + l.weight, 0);
    for (const l of lines) w[l.id] = notApplicable.has(l.id) ? 0 : current ? (l.weight * total) / current : 0;
    if (!open.length) freed += total;
  }
  const open = R.lines.filter((l) => w[l.id] > 0), current = open.reduce((t, l) => t + w[l.id], 0);
  if (!open.length) return null;
  if (freed) for (const l of open) w[l.id] = (w[l.id] * (current + freed)) / current;
  return w;
}
export function profileWeights(R, pname) {
  if (pname == null || pname === "" || (Array.isArray(pname) && !pname.length)) return { weights: null, names: [], offBlockers: new Set() };
  const names = [].concat(pname);
  const unknown = names.find((n) => typeof n !== "string" || !R.profiles?.[n]);
  if (unknown !== undefined) return { error: `unknown rubric profile ${unknown}` };
  const offBlockers = new Set(names.flatMap((n) => R.profiles[n].blockersNotApplicable || []));
  if (names.length === 1) return { weights: R.profiles[names[0]].weights, names, offBlockers };
  const na = new Set(names.flatMap((n) => Object.entries(R.profiles[n].weights).filter(([, w]) => w === 0).map(([id]) => id)));
  const weights = ruleWeights(R, na);
  return weights ? { weights, names, offBlockers } : { error: `rubric profiles ${names.join(", ")} leave no line to score` };
}

export function grade(LENS, pack, profileOverride, directory) {
  const profile = { ...(pack?.profile || {}), ...(profileOverride || {}) };
  const R = LENS.rubric, bad = validatePack(pack) || verifyLive(pack, profile, directory);
  const head = { templateId: R.id, rubricVersion: R.version, rubricHash: R.hash, engine: { kit: KIT_VERSION, lens: LENS.lensVersion }, evidenceNote: "Synthetic examples use declared artifacts. For a real pack the engine checks local artifact bytes and the producer receipt. Measurements and producer identity still require owner review." };
  if (bad) return { ...head, packId: pack?.packId ?? null, gitSha: pack?.gitSha ?? null, liveSha: pack?.liveSha ?? null, applicable: true, lines: [], supportedPoints: 0, coverage: 0, grade: null, verdict: "INVALID", reason: bad };
  const base = { ...head, packId: pack.packId, gitSha: pack.gitSha, liveSha: pack.liveSha, synthetic: !!pack.synthetic };
  if (LENS.applicability) { const v = getPath(pack.metrics || {}, LENS.applicability.path); if (v === false || v === undefined || v === null) return { ...base, applicable: false, lines: [], supportedPoints: 0, coverage: 0, grade: null, verdict: "PASS", reason: `N/A: ${LENS.applicability.gate}` }; }
  if (R.receiptPolicy === "build-scope-line-v1" && profile.bands != null) {
    const { floor, pass, target } = profile.bands;
    if ([floor, pass, target].some(value => !Number.isFinite(value)) || !(0 < floor && floor < pass && pass < target && target <= 1)) {
      return { ...base, applicable: true, lines: [], supportedPoints: 0, coverage: 0, grade: null,
        verdict: "INVALID", reason: "profile.bands requires 0 < floor < pass < target <= 1" };
    }
  }
  // Optional. When set, a line with fewer observed cases than minCases reads U.
  if (profile.bands != null && profile.bands.minCases != null) {
    const minCases = profile.bands.minCases;
    if (!Number.isSafeInteger(minCases) || minCases < 1) {
      return { ...base, applicable: true, lines: [], supportedPoints: 0, coverage: 0, grade: null,
        verdict: "INVALID", reason: "profile.bands.minCases must be a positive integer when set" };
    }
  }
  const levels = {}, lines = [], tickets = [];
  // Approved rubric profile (for example single-language): reweights lines; a weight-0 line is N/A by profile and never a defect.
  // Several profiles may be combined (for example ["no-aiming", "offline-only"]); see profileWeights.
  const pname = profile.rubricProfile, applied = profileWeights(R, pname), pw = applied.weights;
  if (applied.error) return { ...base, applicable: true, lines: [], supportedPoints: 0, coverage: 0, grade: null, verdict: "INVALID", reason: applied.error };
  const RL = R.lines.map((l) => (pw && l.id in pw ? { ...l, weight: pw[l.id] } : l)), RW = { ...R, lines: RL };
  for (const rl of RL) {
    if (rl.weight === 0) { levels[rl.id] = "NA"; lines.push({ id: rl.id, kind: "profile", level: "NA", evidenceIds: [], findings: [], reason: `N/A by approved rubric profile ${applied.names.join(", ")}` }); continue; }
    const spec = LENS.lines[rl.id];
    let r = !spec ? { level: "U", evidenceIds: [], findings: [], reason: "UNMEASURED: no lens for this line" } : spec.kind === "judged" ? evalJudged(rl.id, rl.evidence, pack) : evalComputed(spec, pack, profile, R.sampleFields, rl.id, rl.evidence, R.receiptPolicy, R.receiptFields);
    const measured = r;
    for (const rule of rl.receipts || []) {
      if (r.level === "U" && !rule.inventorySource) break;
      r = receiptLevel(rule, rl, pack, profile, r);
    }
    // Missing case receipts leave the line unmeasured, but a failure the metrics already showed is still reported,
    // and still gets a ticket draft, so it is never hidden behind U.
    if (r.level === "U" && !(typeof r.measuredLevel === "number" && r.findings?.length) && typeof measured.level === "number" && measured.level < rl.passAt && measured.findings.length) {
      r = { ...r, findings: measured.findings, measuredLevel: measured.level, evidenceIds: measured.evidenceIds };
    }
    if (r.level === "U" && typeof r.measuredLevel === "number" && r.measuredLevel < rl.passAt && r.findings?.length) {
      tickets.push({ key: key(R.id, rl.id, r.findings[0]), lineId: rl.id, level: r.measuredLevel, finding: r.findings[0], evidenceIds: r.evidenceIds, state: "candidate", note: "the line reads U because some evidence is missing or stale, but this failure was measured" });
    }
    levels[rl.id] = r.level; lines.push({ id: rl.id, kind: spec?.kind ?? "none", ...r });
    if (typeof r.level === "number" && r.level < rl.passAt) tickets.push({ key: key(R.id, rl.id, r.findings[0] || ""), lineId: rl.id, level: r.level, finding: r.findings[0] || "", evidenceIds: r.evidenceIds, state: "candidate" });
  }
  const checks = Object.entries(LENS.checks || {}).map(([id, spec]) => { const r = evalComputed(spec, pack, profile, R.sampleFields); if (typeof r.level === "number" && r.level < 3) tickets.push({ key: key(R.id, id, r.findings[0] || ""), checkId: id, level: r.level, finding: r.findings[0] || "", evidenceIds: r.evidenceIds, state: "candidate" }); return { id, areas: spec.areas || [], pass: typeof r.level === "number" ? r.level >= 3 : null, ...r }; });
  const blocking = [], unmeasuredBlockers = [];
  // A blocker on a line that the approved rubric profile marks not applicable (weight 0) does not apply.
  for (const rule of (R.releaseBlockers || []).filter((b) => RL.find((l) => l.id === b.line)?.weight !== 0 && !applied.offBlockers.has(b.id))) {
    // Evaluate the safety evidence independently. A missing sibling metric cannot hide measured loss.
    const result = evalComputed({ conds: [rule.condition] }, pack, profile, R.sampleFields, rule.line, rule.evidence, R.receiptPolicy, R.receiptFields);
    if (result.level === "U") unmeasuredBlockers.push(rule.id);
    else if (result.findings.length) blocking.push({ id: rule.id, reason: rule.reason, evidenceIds: result.evidenceIds });
  }
  for (const line of RL) for (const rule of line.receipts || []) {
    if (!rule.blockOn || line.weight === 0) continue;
    const rows = pack.receipts?.[rule.name], cases = profile.cases?.[rule.name];
    if (!Array.isArray(rows)) continue;
    const blockTests = rule.tests.filter(([field]) => rule.blockOn.includes(field));
    const fails = (row) => blockTests.filter(([field, op, target]) => {
      const expected = typeof target === "string" && target.startsWith("profile.") ? getPath(profile, target.slice(8)) : target;
      return receiptTypes[rule.fields[field]](row?.[field]) && typeof row[field] === typeof expected && !OPS[op](row[field], expected);
    });
    if (!Array.isArray(cases)) {
      // Without the approved case list the rows cannot be verified, so nothing blocks; but a row that shows a
      // blocking failure is reported as an unmeasured blocker and drafted as a ticket, never dropped.
      for (const row of rows) for (const [field, op, target] of fails(row)) {
        if (!unmeasuredBlockers.includes(rule.name)) unmeasuredBlockers.push(rule.name);
        tickets.push({ key: key(R.id, line.id, rule.name + "/" + row.id + "/" + field), lineId: line.id, level: 0, finding: `${rule.name}/${row.id}: ${field} fails ${op} ${target}`, evidenceIds: row.artifact ? [row.artifact] : [], state: "candidate", note: `profile.cases.${rule.name} is missing, so this row could not be verified; with the case list it would block the release` });
      }
      continue;
    }
    for (const row of rows) {
      if (!row || (row.status !== undefined && row.status !== "RUN") || row.liveSha !== pack.liveSha || !cases.some(c => c?.id === row.id) ||
          !pack.artifacts.some(a => a.id === row.artifact && a.kind === line.evidence)) continue;
      for (const [field, op, target] of rule.tests.filter(([field]) => rule.blockOn.includes(field))) {
        const expected = typeof target === "string" && target.startsWith("profile.") ? getPath(profile, target.slice(8)) : target;
        if (receiptTypes[rule.fields[field]](row[field]) && typeof row[field] === typeof expected && !OPS[op](row[field], expected)) {
          blocking.push({ id: rule.name + "/" + row.id + "/" + field, reason: rule.blockReason ?? `${rule.name} case ${row.id}: ${field} = ${JSON.stringify(row[field])} fails ${op} ${target}`, evidenceIds: [row.artifact] });
        }
      }
    }
  }
  if (R.receiptPolicy === "build-scope-line-v1" && pack.openP0 > 0) {
    blocking.push({ id: "open-p0", reason: "The pack reports an unresolved P0.", evidenceIds: [] });
  }
  const score = scoreLevels(RW, levels, true, pack.openP0 || 0);
  if (blocking.length) { score.verdict = "BLOCKED"; score.grade = 0; }
  else if (unmeasuredBlockers.length && score.verdict === "PASS") score.verdict = "CONDITIONAL";
  return { ...base, applicable: true, lines, ...(pname ? { rubricProfile: pname } : {}), ...score, ...(blocking.length || R.releaseBlockers?.length ? { blocking, unmeasuredBlockers } : {}), checks, tickets };
}

// ---------- fixtures ----------
// When a pack sets minCases, a one-row failure would read U. Repeat the provided rows so the fixture stays a measured miss.
function padMutationSet(set, minCases) {
  if (!(minCases >= 1) || !set) return set;
  const out = { ...set };
  for (const [key, value] of Object.entries(out)) {
    if (!Array.isArray(value) || value.length === 0 || value.length >= minCases) continue;
    if (!value.every(row => row && typeof row.caseId === "string" && row.caseId.trim())) continue;
    const padded = [...value];
    let i = 0;
    while (padded.length < minCases) {
      const src = value[i % value.length];
      i += 1;
      const row = { ...src, caseId: `${src.caseId}-x${padded.length + 1}` };
      if (typeof src.offerRef === "string" && src.offerRef) row.offerRef = `${src.offerRef}-x${padded.length + 1}`;
      padded.push(row);
    }
    out[key] = padded;
  }
  return out;
}

export function mutations(LENS, good) {
  const cases = [];
  const minCases = good?.profile?.bands?.minCases;
  const all = [...Object.entries(LENS.lines).map(([id, s]) => [id, s]), ...Object.entries(LENS.checks || {}).map(([id, s]) => [id, s])];
  for (const [id, s] of all) {
    if (s.kind === "judged") {
      cases.push({ id: `${id}#empty`, line: id, expect: "U", set: { [`judgements.${id}.evidenceIds`]: [] } });
      continue;
    }
    const { groups, paths } = inputs(s);
    const empty = new Map();
    for (const path of paths) if (Array.isArray(getPath(good.metrics, path))) empty.set(path, []);
    for (const group of groups) for (const field of LENS.rubric.sampleFields?.[group] || ["measuredCases"]) {
      const path = `${group}.${field}`;
      empty.set(path, Array.isArray(getPath(good.metrics, path)) ? [] : 0);
    }
    for (const [path, value] of empty) cases.push({ id: `${id}#empty-${path}`, line: id, expect: "U", set: { [`metrics.${path}`]: value } });
    for (const [i, n] of (s.neg || []).entries()) cases.push({ id: `${id}#neg${i + 1}`, line: id, expect: "fail", areas: s.areas || [], set: padMutationSet(n, minCases) });
    const first = s.miss || s.conds.map((c) => String(c[0]).match(/(?<![\w.])(?!P\.)[a-zA-Z]\w*\.[\w.]+/)?.[0]).find(Boolean);
    if (first) cases.push({ id: `${id}#missing`, line: id, expect: "U", areas: [], del: [`metrics.${first}`] });
  }
  for (const line of LENS.rubric.lines) for (const rule of line.receipts || []) {
    const path = "receipts." + rule.name;
    const common = { line: line.id, expect: "U" };
    cases.push({ ...common, id: rule.name + "#missing-row", set: { [path]: good.receipts[rule.name].slice(1) } });
    cases.push({ ...common, id: rule.name + "#stale", set: { [path + ".0.liveSha"]: "other-build" } });
    cases.push({ ...common, id: rule.name + "#artifact", set: { [path + ".0.artifact"]: "unknown-artifact" } });
  }
  for (const line of Object.keys(LENS.lines)) for (const fixture of LENS.lines[line].cases || []) cases.push({ ...fixture, line });
  for (const rule of LENS.rubric.releaseBlockers || []) {
    cases.push({ id: rule.id, line: rule.line, expect: "BLOCKED", set: padMutationSet(rule.fixture, minCases) });
  }
  if (LENS.rubric.receiptPolicy === "build-scope-line-v1") {
    cases.push({ id: "open-p0", line: null, expect: "BLOCKED", set: { openP0: 1 } });
  }
  return { note: "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.", cases };
}
export function applyCase(good, c) { const p = JSON.parse(JSON.stringify(good)); for (const [k, v] of Object.entries(c.set || {})) setPath(p, k, v); for (const k of c.del || []) setPath(p, k, "__DELETE__"); return p; }
export function runFixtures(LENS, good, { line = null } = {}) {
  const fails = [], lv = (rec, id) => (rec.lines.find((l) => l.id === id) || rec.checks?.find((c) => c.id === id))?.level;
  const base = grade(LENS, good);
  if (base.verdict !== "PASS") fails.push(`good pack refused: ${base.reason}`);
  for (const [id, s] of Object.entries(LENS.lines)) if (line === null || line === id) { const v = lv(base, id); if (s.kind !== "judged" && v !== "NA" && !(typeof v === "number" && v >= 3)) fails.push(`good pack should pass ${id}, got ${v}`); }
  const cases = mutations(LENS, good).cases.filter((c) => line === null || c.line === line);
  if (!cases.length) fails.push(`no fixtures for ${line ?? "suite"}`);
  for (const c of cases) {
    const result = grade(LENS, applyCase(good, c));
    if (c.expect === "BLOCKED") {
      if (result.verdict !== "BLOCKED" || result.grade !== 0 || !result.blocking?.some(b => b.id === c.id)) {
        fails.push(`${c.id}: measured safety failure must block with grade 0`);
      }
      continue;
    }
    const got = lv(result, c.line);
    const ok = c.expect === "fail" ? typeof got === "number" && got < 3 : got === c.expect;
    if (!ok) fails.push(`${c.id}: expected ${c.expect}, got ${got}`);
  }
  for (const [label, mut] of [["INVALID status", { status: "INVALID" }], ["no liveSha", { liveSha: null }], ["no pack id", { packId: null }]]) { const r = grade(LENS, { ...good, ...mut }); if (r.verdict !== "INVALID" || r.grade !== null) fails.push(`NEGATIVE: ${label} must be refused`); }
  for (const [id, s] of Object.entries(LENS.lines)) if (s.kind === "judged" && (!line || line === id)) { const p = JSON.parse(JSON.stringify(good)); p.judgements = p.judgements || {}; p.judgements[id] = { level: 4, judge: "fixture", evidenceIds: ["made-up-artifact-id"] }; if (lv(grade(LENS, p), id) !== "U") fails.push(`NEGATIVE: judged ${id} accepted an evidence id not in the pack`); }
  for (const [pn, pd] of Object.entries(LENS.rubric.profiles || {})) if (!line) {
    const r = grade(LENS, { ...good, profile: { ...(good.profile || {}), rubricProfile: pn } }); const zero = Object.entries(pd.weights).filter(([, w]) => w === 0).map(([k]) => k);
    if (r.verdict === "INVALID" || !zero.every((z) => r.lines.find((l) => l.id === z)?.level === "NA")) fails.push(`NEGATIVE: rubric profile ${pn} must mark ${zero.join(", ")} N/A`);
    for (const rule of LENS.rubric.releaseBlockers || []) {
      if (!zero.includes(rule.line) && !(pd.blockersNotApplicable || []).includes(rule.id)) continue;
      const mutated = applyCase(good, { set: rule.fixture });
      const blocked = grade(LENS, { ...mutated, profile: { ...(mutated.profile || {}), rubricProfile: pn } });
      if (blocked.blocking?.some((b) => b.id === rule.id)) fails.push(`NEGATIVE: release blocker ${rule.id} must not apply under rubric profile ${pn}`);
    }
  }
  if (LENS.applicability && !line) { const p = JSON.parse(JSON.stringify(good)); setPath(p.metrics, LENS.applicability.path, "__DELETE__"); const r = grade(LENS, p); if (r.applicable !== false || r.grade !== null) fails.push("NEGATIVE: absent applicability input must give N/A with grade null"); }
  return { status: fails.length ? "FAIL" : "PASS", cases: cases.length, fails };
}


function inputs(spec) {
  const used = { groups: new Set(), paths: [], profile: [] };
  for (const [lhs, op, rhs] of spec.conds || []) {
    evalExpr(lhs, {}, {}, used);
    if (!UNARY.has(op)) evalExpr(rhs, {}, {}, used);
  }
  return used;
}

// ---------- CLI ----------
export function cli(LENS, metaUrl) {
  // Resolve both sides so spaces, Windows drive letters, and symlinks compare equal.
  // Compare real paths, so a folder reached through a symlink (macOS /tmp, a linked checkout) still runs.
  const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
  if (!process.argv[1] || real(path.resolve(process.argv[1])) !== real(fileURLToPath(metaUrl))) return;
  const a = process.argv.slice(2), get = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : null);
  if (a[0] === "--meta") {
    const lines = Object.fromEntries(Object.entries(LENS.lines).map(([k, v]) => {
      const rl = (LENS.rubric.lines || []).find((l) => l.id === k) || {};
      const { groups, paths, profile } = inputs(v);
      const populations = [...groups].flatMap(g => (LENS.rubric.sampleFields?.[g] || ["measuredCases"]).map(f => g + "." + f));
      return [k, { ...(rl.receipts ? { receipts: rl.receipts } : {}), weight: rl.weight, fields: [...new Set([...paths, ...populations])], profile: [...new Set(profile)], kind: v.kind, ...(v.rowBinding ? { rowBinding: v.rowBinding } : {}), areas: v.areas || [], why: v.why || "", name: rl.name || "", level4: rl.level4 || "", level0: rl.level0 || "" }];
    }));
    console.log(JSON.stringify({ templateId: LENS.rubric.id, lensVersion: LENS.lensVersion, ...(LENS.rubric.receiptFields ? { receiptFields: LENS.rubric.receiptFields } : {}), lines, checks: Object.fromEntries(Object.entries(LENS.checks || {}).map(([k, v]) => {
      const { groups, paths, profile } = inputs(v);
      const populations = [...groups].flatMap(g => (LENS.rubric.sampleFields?.[g] || ["measuredCases"]).map(f => g + "." + f));
      return [k, { areas: v.areas || [], why: v.why || "", fields: [...new Set([...paths, ...populations])], profile: [...new Set(profile)] }];
    })) }, null, 1));
    return;
  }
  if (a[0] === "--mutations") {
    if (a.length !== 2 || !a[1]) { console.error("usage: node engine/lens.mjs --mutations <good-pack.json>"); process.exit(2); }
    console.log(JSON.stringify(mutations(LENS, JSON.parse(fs.readFileSync(a[1], "utf8"))), null, 1));
    return;
  }
  if (a[0] === "--fixtures" || a[0] === "--selftest") {
    if (a.length !== 2 || !a[1]) { console.error("usage: node engine/lens.mjs --fixtures <good-pack.json>"); process.exit(2); }
    let goodPack;
    try { goodPack = JSON.parse(fs.readFileSync(a[1], "utf8")); }
    catch (error) { console.error(`--fixtures: ${a[1]} is not a readable pack (${error.message})`); process.exit(1); }
    const r = runFixtures(LENS, goodPack);
    console.log(JSON.stringify(r, null, 1));
    if (r.status !== "PASS") process.exit(1);
    return;
  }
  if (!a[0]) { console.error("usage: node engine/lens.mjs <pack.json> [--profile profile.json] | --meta | --mutations <good-pack.json> | --fixtures <good-pack.json>"); process.exit(2); }
  try {
    const pack = JSON.parse(fs.readFileSync(a[0], "utf8"));
    const prof = get("--profile") ? JSON.parse(fs.readFileSync(get("--profile"), "utf8")) : null;
    const record = grade(LENS, pack, prof, path.dirname(path.resolve(a[0])));
    console.log(JSON.stringify(record, null, 1));
    // A pack the engine refuses is a failed run for scripts and CI, not a quiet success.
    if (record.verdict === "INVALID") process.exitCode = 1;
  } catch (error) {
    console.log(JSON.stringify({ ...grade(LENS, null), reason: error.message }, null, 1));
    process.exitCode = 1;
  }
}
```

### engine/lens.mjs

```
// Playtest and Performance Director lens 1.3.0 for rubric gbf-02-playtest-performance v0.3.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.3.0","rubric":{"id":"gbf-02-playtest-performance","version":"0.3.0","hash":"sha256:03b0de3ebf541de30bb19e958c7349440c197b52e719e78a19600de244a56f38","sampleFields":{},"releaseBlockers":[],"lines":[{"id":"journeys:1","weight":10,"passAt":3,"evidence":"capture","name":"Opening journey completes inside the time budget","level4":"p95 opening duration is inside openingBudgetS, completion share meets openingShareMin, and at least minOpeningAttempts attempts were recorded.","level0":"Opening completion share fell below profile openingShareFloor (most attempts failed to finish)."},{"id":"journeys:2","weight":10,"passAt":3,"evidence":"trace","name":"Core journey completes on each required viewport","level4":"Every required viewport has a completed core journey trace and completion share meets or exceeds coreShareMin.","level0":"At least one required viewport did not complete the core journey."},{"id":"scenarios:1","weight":10,"passAt":3,"evidence":"trace","name":"Planned scenarios have a trace","level4":"At least profile scenariosMin scenarios were planned and every one has a recorded trace.","level0":"One or more planned scenarios have no trace (scenarios.missingTrace > 0)."},{"id":"scenarios:2","weight":10,"passAt":3,"evidence":"static","name":"Failed scenarios are recorded and explained","level4":"Every failed scenario has a record and is explained or tagged as a known issue the owner already accepted.","level0":"One or more failed scenarios left no failure record (scenarios.failedUnrecorded > 0)."},{"id":"stability:1","weight":10,"passAt":3,"evidence":"trace","name":"Sessions stay crash-free, with errors explained","level4":"Crash-free share meets profile crashFreeMin and every recorded error has an explanation.","level0":"Crash-free session share fell below profile crashFreeMin."},{"id":"stability:2","weight":10,"passAt":3,"evidence":"trace","name":"Repeated sessions do not grow memory past the slope budget","level4":"Post-cleanup heap trend stays inside heapSlopeMax across at least minHeapSessions repeated sessions.","level0":"Post-cleanup heap size grows faster than profile heapSlopeMax across repeated sessions."},{"id":"performance:1","weight":10,"passAt":3,"evidence":"trace","name":"Primary device frame time and pacing stay inside budget","level4":"Primary device p95, p99, hitches per minute and frame-to-frame pacing delta stay inside owner budgets across at least minFrameSamples captured frames.","level0":"p99 frame time on the primary device exceeded profile frameP99BudgetMs (severe tail spikes)."},{"id":"performance:2","weight":10,"passAt":3,"evidence":"trace","name":"Additional required device profiles stay inside their budgets","level4":"Every additional device profile in extraProfiles has a measured row in deviceProfiles and stayed inside its own p95 budget in extraFrameBudgetsMs.","level0":"At least one additional device profile in extraProfiles has no measured frame-p95 row in deviceProfiles."},{"id":"coverage:1","weight":10,"passAt":3,"evidence":"static","name":"Required viewports and seeds were run","level4":"All required viewports, at least knownSeedsMin known seeds and at least heldOutSeedsMin held-out seeds were run.","level0":"At least one viewport in requiredViewports was skipped."},{"id":"coverage:2","weight":10,"passAt":3,"evidence":"static","name":"Capture conditions and build-match confirmation recorded","level4":"The trace's reported build string is recorded, the owner confirmed it matches liveSha, and capture length, vsync state and power mode are recorded.","level0":"The owner reported that captured traces did not match the declared liveSha (identity.traceMatchesLiveSha is false)."}],"profiles":{"single-device":{"reason":"The owner has one device profile in scope, so additional device lines are not scored. Select only after the owner approves it, before scoring.","weights":{"journeys:1":10,"journeys:2":10,"scenarios:1":10,"scenarios:2":10,"stability:1":10,"stability:2":10,"performance:1":20,"performance:2":0,"coverage:1":10,"coverage:2":10}}}},"lines":{"journeys:1":{"kind":"computed","why":"Record opening-journey duration in seconds and whether each attempt completed.","miss":"opening.durationS","conds":[["opening.completedShare",">=",0,"u"],["opening.completedShare","<=",1,"u"],["min(opening.durationS)",">",0,"u"],["opening.completedShare",">=","P.openingShareFloor","zero"],["opening.completedShare",">=","P.openingShareMin","d"],["p95(opening.durationS)","<=","P.openingBudgetS","h"],["len(opening.durationS)",">=","P.minOpeningAttempts","4"]],"neg":[{"metrics.opening.completedShare":0.2},{"metrics.opening.completedShare":0.65},{"metrics.opening.durationS":[80,90,100]}],"cases":[{"id":"journeys:1#share-negative","expect":"U","set":{"metrics.opening.completedShare":-0.1}},{"id":"journeys:1#share-over-one","expect":"U","set":{"metrics.opening.completedShare":1.5}},{"id":"journeys:1#duration-nonpositive","expect":"U","set":{"metrics.opening.durationS":[0,8,9]}},{"id":"journeys:1#floor-zero","expect":0,"set":{"metrics.opening.completedShare":0.2}},{"id":"journeys:1#share-cap2","expect":2,"set":{"metrics.opening.completedShare":0.65}},{"id":"journeys:1#few-attempts-cap3","expect":3,"set":{"metrics.opening.durationS":[8,9]}}]},"journeys:2":{"kind":"computed","why":"Record a core-journey completion on each required viewport.","miss":"core.viewportsCompleted","conds":[["core.completedShare",">=",0,"u"],["core.completedShare","<=",1,"u"],["missing(core.viewportsCompleted, P.requiredViewports)","==",0,"zero"],["core.completedShare",">=","P.coreShareMin","h"]],"neg":[{"metrics.core.viewportsCompleted":["desktop"]},{"metrics.core.completedShare":0.4}],"cases":[{"id":"journeys:2#share-negative","expect":"U","set":{"metrics.core.completedShare":-0.2}},{"id":"journeys:2#share-over-one","expect":"U","set":{"metrics.core.completedShare":2}}]},"scenarios:1":{"kind":"computed","why":"Count planned scenarios and confirm each has a trace.","miss":"scenarios.planned","conds":[["scenarios.missingTrace",">=",0,"u"],["scenarios.planned",">=",0,"u"],["scenarios.missingTrace","==",0,"zero"],["scenarios.planned",">=","P.scenariosMin","d"]],"neg":[{"metrics.scenarios.missingTrace":1},{"metrics.scenarios.planned":2}],"cases":[{"id":"scenarios:1#neg-missingTrace","expect":"U","set":{"metrics.scenarios.missingTrace":-1}},{"id":"scenarios:1#neg-planned","expect":"U","set":{"metrics.scenarios.planned":-1}}]},"scenarios:2":{"kind":"computed","why":"Every failed scenario has a record and is explained or tagged as a known issue.","miss":"scenarios.unexplainedFails","conds":[["scenarios.failedUnrecorded",">=",0,"u"],["scenarios.unexplainedFails",">=",0,"u"],["scenarios.failedUnrecorded","==",0,"zero"],["scenarios.unexplainedFails","==",0,"h"]],"neg":[{"metrics.scenarios.failedUnrecorded":1},{"metrics.scenarios.unexplainedFails":2}],"cases":[{"id":"scenarios:2#neg-failedUnrecorded","expect":"U","set":{"metrics.scenarios.failedUnrecorded":-1}},{"id":"scenarios:2#neg-unexplainedFails","expect":"U","set":{"metrics.scenarios.unexplainedFails":-1}}]},"stability:1":{"kind":"computed","why":"Record crash-free share and unexplained errors from the same sessions.","miss":"stability.crashFreeShare","conds":[["stability.crashFreeShare",">=",0,"u"],["stability.crashFreeShare","<=",1,"u"],["stability.unexplainedErrors",">=",0,"u"],["stability.crashFreeShare",">=","P.crashFreeMin","zero"],["stability.unexplainedErrors","==",0,"h"]],"neg":[{"metrics.stability.crashFreeShare":0.5},{"metrics.stability.unexplainedErrors":3}],"cases":[{"id":"stability:1#share-negative","expect":"U","set":{"metrics.stability.crashFreeShare":-0.1}},{"id":"stability:1#share-over-one","expect":"U","set":{"metrics.stability.crashFreeShare":42}},{"id":"stability:1#neg-errors","expect":"U","set":{"metrics.stability.unexplainedErrors":-1}}]},"stability:2":{"kind":"computed","why":"Record heap size after cleanup at the end of each repeated session.","miss":"stability.heapPostCleanupMb","conds":[["min(stability.heapPostCleanupMb)",">=",0,"u"],["slope(stability.heapPostCleanupMb)","<=","P.heapSlopeMax","zero"],["len(stability.heapPostCleanupMb)",">=","P.minHeapSessions","4"]],"neg":[{"metrics.stability.heapPostCleanupMb":[80,96,120,150,190]}],"cases":[{"id":"stability:2#neg-heap","expect":"U","set":{"metrics.stability.heapPostCleanupMb":[-5,80,80,79,78]}},{"id":"stability:2#few-sessions-cap3","expect":3,"set":{"metrics.stability.heapPostCleanupMb":[80,80,79,79]}}]},"performance:1":{"kind":"computed","why":"Record primary-device frame production times (ms), capture minutes and consecutive frame deltas to check p95, p99, hitches per minute and pacing against owner budgets.","miss":"performance.primaryFrameMs","conds":[["min(performance.primaryFrameMs)",">",0,"u"],["min(performance.frameDeltaMs)",">=",0,"u"],["performance.captureMinutes",">",0,"u"],["p99(performance.primaryFrameMs)","<=","P.frameP99BudgetMs","zero"],["p95(performance.primaryFrameMs)","<=","P.frameP95BudgetMs","h"],["ratio(countGt(performance.primaryFrameMs, P.hitchThresholdMs), performance.captureMinutes)","<=","P.hitchesPerMinMax","d"],["p95(performance.frameDeltaMs)","<=","P.pacingDeltaP95MaxMs","d"],["len(performance.primaryFrameMs)",">=","P.minFrameSamples","4"]],"neg":[{"metrics.performance.primaryFrameMs":[14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,30.5,31]},{"metrics.performance.primaryFrameMs":[18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2]},{"metrics.performance.primaryFrameMs":[13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,35,36]},{"metrics.performance.frameDeltaMs":[5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5]}],"cases":[{"id":"performance:1#neg-frame","expect":"U","set":{"metrics.performance.primaryFrameMs":[-1,12,13,14]}},{"id":"performance:1#neg-delta","expect":"U","set":{"metrics.performance.frameDeltaMs":[-0.5,0.2,0.3]}},{"id":"performance:1#nonpos-minutes","expect":"U","set":{"metrics.performance.captureMinutes":-0.5}},{"id":"performance:1#p99-spike-zero","expect":0,"set":{"metrics.performance.primaryFrameMs":[14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,30.5,31]}},{"id":"performance:1#hitches-per-min-cap2","expect":2,"set":{"metrics.performance.primaryFrameMs":[13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,35,36]}},{"id":"performance:1#pacing-delta-cap2","expect":2,"set":{"metrics.performance.frameDeltaMs":[5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5]}},{"id":"performance:1#few-frames-cap3","expect":3,"set":{"metrics.performance.primaryFrameMs":[12,12.5,13,13.5,14]}}]},"performance:2":{"kind":"computed","why":"Record per-device p95 frame time rows for every additional device profile in extraProfiles and compare each against extraFrameBudgetsMs.","miss":"performance.deviceProfiles","conds":[["coversTasks(performance.deviceProfiles, P.extraProfiles, [\"frame-p95\"])","true",null,"zero"],["withinShare(performance.deviceProfiles, \"p95Ms\", P.extraFrameBudgetsMs, \"device\")","==",1,"h"]],"neg":[{"metrics.performance.deviceProfiles":[{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","p95Ms":18.4}]},{"metrics.performance.deviceProfiles":[{"caseId":"dev-desktop","device":"desktop","task":"frame-p95","p95Ms":22.5},{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","p95Ms":18.4}]}],"cases":[{"id":"performance:2#missing-device-row-zero","expect":0,"set":{"metrics.performance.deviceProfiles":[{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","p95Ms":18.4}]}}]},"coverage:1":{"kind":"computed","why":"List viewports and seeds that were actually run.","miss":"coverage.viewportsRun","conds":[["coverage.knownSeedsRun",">=",0,"u"],["coverage.heldOutSeedsRun",">=",0,"u"],["missing(coverage.viewportsRun, P.requiredViewports)","==",0,"zero"],["coverage.knownSeedsRun",">=","P.knownSeedsMin","h"],["coverage.heldOutSeedsRun",">=","P.heldOutSeedsMin","4"]],"neg":[{"metrics.coverage.viewportsRun":["desktop"]},{"metrics.coverage.knownSeedsRun":1}],"cases":[{"id":"coverage:1#neg-known","expect":"U","set":{"metrics.coverage.knownSeedsRun":-1}},{"id":"coverage:1#neg-heldout","expect":"U","set":{"metrics.coverage.heldOutSeedsRun":-1}},{"id":"coverage:1#heldout-cap3","expect":3,"set":{"metrics.coverage.heldOutSeedsRun":0}}]},"coverage:2":{"kind":"computed","why":"Record the build string reported inside captured traces, owner confirmation that it matches liveSha, and capture conditions.","miss":"identity.traceMatchesLiveSha","conds":[["identity.traceReportedSha","nonEmpty",null,"u"],["identity.traceMatchesLiveSha","true",null,"zero"],["identity.captureConditionsRecorded","true",null,"d"]],"neg":[{"metrics.identity.traceMatchesLiveSha":false},{"metrics.identity.captureConditionsRecorded":false}],"cases":[{"id":"coverage:2#missing-trace-sha","expect":"U","set":{"metrics.identity.traceReportedSha":""}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

### engine/team-memory.mjs

```
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

### engine/write-pack.mjs

```
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```

### engine/build-pack.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Assemble an evidence pack for this template from owner-supplied files, and write a producer receipt.
// The metric groups and the kind of artifact each one needs come from this template's own lens (engine/lens.mjs),
// so the same file works in every template that vendors it.
//
// Usage: node engine/build-pack.mjs <intake-dir | pack.json> [--out <dir>] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]
//        node engine/build-pack.mjs --groups        (lists the intake files this template reads)
//
// Intake folder, all optional except profile.json:
//   profile.json            your thresholds, plus gitSha, liveSha (and openP0, the number of open release-stopping bugs).
//                           A worked example sets "synthetic": true, so its pack is never graded as real evidence.
//   <group>.json            one per metric group the lens reads (run --groups for the list). Its own file becomes the
//                           group's artifact, unless it names one with "artifact" (and "artifactsByLine") from the folders below.
//   <group>.<kind>.json     when two lines read one group but need different kinds of evidence
//   captures/ traces/ static/ config/   evidence files; each becomes an artifact of that kind, its id is the file name
//                           without the extension. Receipts and judgements cite these ids.
//   case-receipts.json      per-case receipt rows, keyed by the receipt name the rubric gives
//   judgements.json         judged lines: { "<line>": { level, judge, evidenceIds, note } }
//   populations.json        sample populations, when the lens asks for them
//   artifacts.json          extra fields for evidence files, by id: [{ "id": "...", "source": "...", "scope": "..." }].
//                           Templates whose receipts bind a build, scope and line read these (see the template's README).
// A group with no file is left out, and its lines read U.
// Stamp mode: pass a pack.json that already has metrics and artifacts. Every artifact file must exist under the
// pack's folder. A real pack with a missing file is refused. Only a pack marked synthetic gets labelled placeholders.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LENS } from "./lens.mjs";
import { writeEvidencePack } from "./write-pack.mjs";

const FOLDER = { capture: "captures", trace: "traces", static: "static", config: "config" };

// group -> [{ line, kind }] in rubric order, read from the lens conditions.
export function groupPlan(lens = LENS) {
  const plan = new Map();
  for (const row of lens.rubric.lines || []) {
    const spec = lens.lines[row.id];
    if (!spec || !row.evidence) continue;
    const text = JSON.stringify([spec.conds || [], spec.miss || ""]);
    const groups = new Set([...text.matchAll(/(?<![A-Za-z0-9_.])([a-z][A-Za-z0-9]*)\.[A-Za-z]/g)].map((m) => m[1]));
    for (const group of groups) {
      if (!plan.has(group)) plan.set(group, []);
      plan.get(group).push({ line: row.id, kind: row.evidence });
    }
  }
  for (const [name, check] of Object.entries(lens.checks || {})) {
    const text = JSON.stringify([check.conds || [], check.miss || ""]);
    for (const m of text.matchAll(/(?<![A-Za-z0-9_.])([a-z][A-Za-z0-9]*)\.[A-Za-z]/g)) {
      if (!plan.has(m[1])) plan.set(m[1], [{ line: `check:${name}`, kind: "static" }]);
    }
  }
  return plan;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) { throw new Error(`${file} is not readable JSON: ${error.message}`); }
}

function stamp(ready, dir, options) {
  const pack = { ...ready, synthetic: ready.synthetic === true };
  if (options.packId) pack.packId = options.packId;
  if (options.gitSha) pack.gitSha = options.gitSha;
  if (options.liveSha) pack.liveSha = options.liveSha;
  pack.artifacts = (pack.artifacts || []).map((a) => {
    if (!a?.id) throw new Error("every artifact needs an id");
    if (a.body !== undefined) return { ...a };
    const rel = a.path || `artifacts/${a.id}.json`;
    if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error(`artifact ${a.id}: path must be relative and stay inside the pack folder`);
    const file = path.join(dir, rel);
    if (fs.existsSync(file)) return { ...a, path: rel, body: fs.readFileSync(file) };
    if (pack.synthetic) return { ...a, path: rel, body: { id: a.id, synthetic: true, note: "Synthetic placeholder. This is not evidence from a build." } };
    throw new Error(`missing artifact file for ${a.id}: expected ${rel} next to the pack. A real pack is not stamped without its evidence files.`);
  });
  return pack;
}

export function buildPack(intake, options = {}) {
  if (!fs.existsSync(intake)) throw new Error(`${intake} does not exist. Pass an intake folder or a pack.json.`);
  let dir = intake;
  if (fs.statSync(intake).isFile()) {
    const ready = readJson(intake);
    if (!ready?.metrics || !Array.isArray(ready?.artifacts)) throw new Error(`${intake} is not a pack: it needs "metrics" and an "artifacts" list.`);
    return stamp(ready, path.dirname(intake), options);
  }
  for (const name of ["pack.json", "good-pack.json"]) {
    const file = path.join(dir, name);
    if (fs.existsSync(file)) {
      const ready = readJson(file);
      if (ready?.metrics && Array.isArray(ready?.artifacts)) return stamp(ready, dir, options);
    }
  }
  const profileFile = path.join(dir, "profile.json");
  if (!fs.existsSync(profileFile)) throw new Error(`no profile.json in ${dir}. Supply profile.json and one <group>.json per metric group, or a pack.json to stamp. Run with --groups to list the files.`);
  // A worked example says so in profile.json ("synthetic": true); its pack stays labelled synthetic.
  const { packId, gitSha, liveSha, device, profileId, openP0, synthetic, syntheticExample, ...profile } = readJson(profileFile);
  const metrics = {}, artifacts = [], notes = [];
  // Evidence files first, so group files and receipts can cite them by id.
  for (const [kind, folder] of Object.entries(FOLDER)) {
    const sub = path.join(dir, folder);
    if (!fs.existsSync(sub) || !fs.statSync(sub).isDirectory()) continue;
    for (const name of fs.readdirSync(sub).sort()) {
      const file = path.join(sub, name);
      if (!fs.statSync(file).isFile() || name.startsWith(".")) continue;
      const id = name.replace(/\.[^.]+$/, "");
      if (artifacts.some((a) => a.id === id)) throw new Error(`two evidence files share the id ${id}. Give each file a different name.`);
      artifacts.push({ id, kind, path: `${folder}/${name}`, body: fs.readFileSync(file) });
    }
  }
  const has = (id) => artifacts.some((a) => a.id === id);
  const extraFields = fs.existsSync(path.join(dir, "artifacts.json")) ? readJson(path.join(dir, "artifacts.json")) : [];
  if (!Array.isArray(extraFields)) throw new Error("artifacts.json must be a list of { id, ...fields }");
  for (const extra of extraFields) {
    const target = artifacts.find((a) => a.id === extra?.id);
    if (!target) throw new Error(`artifacts.json names ${extra?.id}, but no evidence file has that id.`);
    const { id, kind, path: _p, body, sha256, ...fields } = extra;
    Object.assign(target, fields);
  }
  for (const [group, uses] of groupPlan()) {
    const kinds = [...new Set(uses.map((u) => u.kind))];
    const main = path.join(dir, `${group}.json`);
    if (!fs.existsSync(main)) continue;
    const body = readJson(main);
    if (body.artifact !== undefined && !has(body.artifact)) throw new Error(`${group}.json names artifact ${body.artifact}, but no evidence file has that id. Put it under captures/, traces/, static/ or config/.`);
    for (const id of Object.values(body.artifactsByLine || {})) if (!has(id)) throw new Error(`${group}.json names artifact ${id} in artifactsByLine, but no evidence file has that id.`);
    let artifact = body.artifact;
    if (artifact === undefined) {
      // A group file holds numbers someone wrote down; it is static evidence. A line that needs a capture or a trace
      // reads U until the group names a real file from captures/ or traces/ in "artifact" (or "artifactsByLine").
      artifact = `art-${group}`;
      if (has(artifact)) throw new Error(`${group}.json would become artifact ${artifact}, which an evidence file already uses. Name it in "artifact" instead.`);
      artifacts.push({ id: artifact, kind: "static", path: `static/${group}.json`, body: fs.readFileSync(main) });
      const needs = kinds.filter((k) => k !== "static");
      if (needs.length) notes.push(`${group}.json names no evidence file, so its ${needs.join(" and ")} lines read U. Add the ${needs.join(" or ")} file under ${needs.map((k) => FOLDER[k] + "/").join(" or ")} and name it in "artifact".`);
    }
    metrics[group] = { ...body, artifact };
    for (const kind of kinds.slice(1)) {
      const extra = path.join(dir, `${group}.${kind}.json`);
      if (!fs.existsSync(extra)) continue;
      const extraId = `art-${group}-${kind}`;
      artifacts.push({ id: extraId, kind, path: `${FOLDER[kind] || "artifacts"}/${group}.${kind}.json`, body: fs.readFileSync(extra) });
      metrics[group].artifactsByLine = { ...(metrics[group].artifactsByLine || {}), ...Object.fromEntries(uses.filter((u) => u.kind === kind).map((u) => [u.line, extraId])) };
    }
  }
  const optional = (name) => (fs.existsSync(path.join(dir, name)) ? readJson(path.join(dir, name)) : undefined);
  const receipts = optional("case-receipts.json"), judgements = optional("judgements.json"), populations = optional("populations.json");
  const artifactFields = Object.fromEntries((LENS.rubric.lines || []).flatMap((l) => (l.receipts || []).map((r) => [r.name, Object.entries(r.fields || {}).filter(([, t]) => String(t).startsWith("artifact:")).map(([f]) => f)])));
  for (const [rule, rows] of Object.entries(receipts || {})) for (const row of Array.isArray(rows) ? rows : []) {
    for (const field of ["artifact", ...(artifactFields[rule] || [])]) {
      if (row?.[field] !== undefined && !has(row[field])) throw new Error(`case-receipts.json: the ${rule} row ${row.id ?? ""} cites ${row[field]} in "${field}", but no evidence file has that id.`);
    }
  }
  for (const [line, j] of Object.entries(judgements || {})) for (const id of j?.evidenceIds || []) {
    if (!has(id)) throw new Error(`judgements.json: ${line} cites ${id}, but no evidence file has that id.`);
  }
  if (!Object.keys(metrics).length && !judgements) throw new Error(`no metric group files in ${dir}. Run with --groups to list the files this template reads.`);
  for (const note of notes) process.stderr.write(`build-pack: note: ${note}\n`);
  return {
    packId: options.packId || packId || `${LENS.rubric.id}-intake`,
    status: "VALID",
    synthetic: synthetic === true || syntheticExample === true,
    gitSha: options.gitSha || gitSha,
    liveSha: options.liveSha || liveSha,
    profile: { ...profile, ...(profileId ? { profileId } : {}), ...(device ? { device } : {}) },
    artifacts,
    metrics,
    ...(receipts ? { receipts } : {}),
    ...(judgements ? { judgements } : {}),
    ...(populations ? { populations } : {}),
    ...(openP0 !== undefined ? { openP0 } : {}),
  };
}

function main(args) {
  if (args.includes("--groups")) {
    // Everything an intake folder needs, read from this template's own lens: each file, the fields its lines read,
    // the population field every group must carry, the profile keys, receipts, judged lines and artifact fields.
    const specs = [...Object.values(LENS.lines), ...Object.values(LENS.checks || {})];
    const text = (spec) => JSON.stringify([spec.conds || [], spec.miss || ""]);
    const fieldsOf = (group) => [...new Set(specs.flatMap((spec) => [...text(spec).matchAll(new RegExp(`(?<![A-Za-z0-9_.])${group}\\.([A-Za-z0-9_.]+)`, "g"))].map((m) => m[1])))].sort();
    const rows = [...groupPlan()].flatMap(([group, uses]) => [...new Set(uses.map((u) => u.kind))].map((kind, i) => ({
      file: i ? `${group}.${kind}.json` : `${group}.json`, kind, lines: uses.filter((u) => u.kind === kind).map((u) => u.line),
      ...(i ? { note: `second evidence file for the lines above; its numbers stay in ${group}.json` } : {
        fields: fieldsOf(group),
        population: (LENS.rubric.sampleFields?.[group] || ["measuredCases"]).map((f) => `${f}: ${f === "measuredCases" ? "the number of real observations behind these numbers (1 or more); without it every line reading this group is U" : "the observed rows as a list, or their count where the lens counts them; an empty list or zero is U"}`),
      }),
    })));
    const receiptText = JSON.stringify((LENS.rubric.lines || []).map((l) => (l.receipts || []).map((r) => [r.tests, r.matchRate, r.spread, r.population, r.axes, r.members])));
    const profileKeys = [...new Set([...specs.flatMap((spec) => [...text(spec).matchAll(/P\.([A-Za-z0-9_.]+)/g)].map((m) => m[1])),
      ...[...receiptText.matchAll(/profile\.([A-Za-z0-9_.]+)/g)].map((m) => m[1]).filter((k) => !k.startsWith("cases."))])].sort();
    const receipts = (LENS.rubric.lines || []).flatMap((l) => (l.receipts || []).map((r) => ({ name: r.name, line: l.id, fields: r.fields ? Object.keys(r.fields) : undefined, caseList: `profile.cases.${r.name}`, ...(r.inventorySource ? { population: `populations.json: ${r.name} (the reviewed export: source, liveSha, artifact, count)` } : {}) })));
    const judged = Object.entries(LENS.lines).filter(([, v]) => v.kind === "judged").map(([id]) => id);
    // Sort profile keys by what the sample pack holds there: lists say what is in scope (devices, viewports, states),
    // numbers and words are thresholds, objects are settings. Without a sample pack every key is listed as a threshold.
    let sampleProfile = {};
    try { sampleProfile = JSON.parse(fs.readFileSync(fileURLToPath(new URL("../fixtures/good-pack.json", import.meta.url)), "utf8")).profile || {}; } catch {}
    const valueAt = (k) => k.split(".").reduce((o, part) => (o == null ? undefined : o[part]), sampleProfile);
    const scope = profileKeys.filter((k) => Array.isArray(valueAt(k)));
    const settings = profileKeys.filter((k) => valueAt(k) && typeof valueAt(k) === "object" && !Array.isArray(valueAt(k)));
    const thresholds = profileKeys.filter((k) => !scope.includes(k) && !settings.includes(k));
    console.log(JSON.stringify({
      templateId: LENS.rubric.id,
      profile: { file: "profile.json", required: ["gitSha", "liveSha"], thresholds, ...(scope.length ? { scope } : {}), ...(settings.length ? { settings } : {}), note: "A threshold you leave out makes its line read U. It is never filled with a default. For a build with no live deployment, use its commit for both ids and say so in a note field. Set \"synthetic\": true only for a worked example." },
      groups: rows,
      ...(receipts.length ? { caseReceipts: { file: "case-receipts.json", rules: receipts, note: "one row per approved case, matching the case list in profile.json (profile.cases.<name>, each case with an id); each row cites an evidence file id in \"artifact\"" } } : {}),
      ...(receipts.some((r) => r.population) ? { populations: { file: "populations.json", note: "the reviewed intake export for each receipt rule that lists one above" } } : {}),
      ...(judged.length ? { judgements: { file: "judgements.json", lines: judged, shape: "{ level, judge, evidenceIds, note }" } } : {}),
      ...(LENS.rubric.receiptPolicy === "build-scope-line-v1" ? { artifactFields: { file: "artifacts.json", fields: ["id", "lineId", "gitSha", "liveSha", "scope", "source", "context"], contextKeys: LENS.rubric.receiptFields || [] } } : {}),
      evidenceFolders: ["captures/", "traces/", "static/", "config/"],
    }, null, 2));
    return;
  }
  const takes = new Set(["--out", "--pack-id", "--git-sha", "--live-sha"]);
  const intake = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (!intake) {
    console.error("usage: node engine/build-pack.mjs <intake-dir | pack.json> [--out <dir>] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]\n       node engine/build-pack.mjs --groups");
    process.exit(2);
  }
  const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
  const pack = buildPack(intake, { packId: value("--pack-id"), gitSha: value("--git-sha"), liveSha: value("--live-sha") });
  const out = value("--out");
  if (!out) { console.log(JSON.stringify({ ...pack, artifacts: pack.artifacts.map(({ body, ...rest }) => rest) }, null, 2)); return; }
  if (!pack.gitSha || !pack.liveSha) throw new Error("the pack needs gitSha and liveSha. Put them in profile.json or pass --git-sha and --live-sha.");
  const gameplay = pack.artifacts.find((a) => a.kind === "trace" || a.kind === "capture");
  if (!gameplay) throw new Error("a receipt needs at least one capture or trace artifact. Add the file for a group that reads a capture or a trace.");
  const written = writeEvidencePack(out, pack, {
    producer: LENS.rubric.id,
    profileId: pack.profile?.profileId || pack.packId,
    device: pack.profile?.device || "owner-export",
    hook: "owner-supplied-files",
    gameplayArtifact: gameplay.id,
  });
  console.log(JSON.stringify(written, null, 2));
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`build-pack: ${error.message}`); process.exit(1); }
}
```

### engine/ENGINE.json

```
{
  "cmd": [
    "node",
    "engine/lens.mjs"
  ],
  "meta": [
    "node",
    "engine/lens.mjs",
    "--meta"
  ],
  "embed": [
    "engine/lens-kit.mjs",
    "engine/lens.mjs",
    "engine/team-memory.mjs",
    "engine/write-pack.mjs"
  ],
  "domain": [
    "engine/build-pack.mjs",
    "engine/write-pack.mjs"
  ],
  "contract": [
    "engine/ENGINE.json",
    "RUBRIC.json",
    "fixtures/good-pack.json",
    "fixtures/mutations.json",
    "tests/test-lens-contract.mjs",
    "tests/lens-negative-fixtures.mjs"
  ]
}
```

### RUBRIC.json

```
{
  "id": "gbf-02-playtest-performance",
  "version": "0.3.0",
  "migration": "0.1.0 to 0.2.0: Added frame pacing checks, extraFrameBudgetsMs, profile-driven minimums, trace-to-liveSha verification and concrete anchors. 0.2.0 to 0.3.0: Added tier-u range guards on shares, frame times, pacing deltas, capture minutes, heap values and counts so impossible values read U; normalized hitches on performance:1 to hitches per minute (hitchesPerMinMax with captureMinutes) and added consecutive frame-to-frame pacing delta (frameDeltaMs against pacingDeltaP95MaxMs); replaced self-reported profilesMeasured and primary duplication on performance:2 with coversTasks over extraProfiles and deviceProfiles; updated coverage:2 to record traceReportedSha alongside owner confirmation and capture conditions; raised example minFrameSamples to 1800 (30 s at 60 Hz). Line ids, weights and passAt are unchanged.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "your-game-profile@1.0.0",
  "contribution": "weight * level / 4",
  "levels": "Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.",
  "verdict": "Report the verdict and coverage beside the grade.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.",
  "source": null,
  "receiptPolicy": null,
  "releaseBlockers": null,
  "pillars": [
    {
      "id": "journeys",
      "name": "Journeys",
      "points": 20
    },
    {
      "id": "scenarios",
      "name": "Scenarios",
      "points": 20
    },
    {
      "id": "stability",
      "name": "Stability",
      "points": 20
    },
    {
      "id": "performance",
      "name": "Performance",
      "points": 20
    },
    {
      "id": "coverage",
      "name": "Coverage",
      "points": 20
    }
  ],
  "profiles": {
    "single-device": {
      "reason": "The owner has one device profile in scope, so additional device lines are not scored. Select only after the owner approves it, before scoring.",
      "weights": {
        "journeys:1": 10,
        "journeys:2": 10,
        "scenarios:1": 10,
        "scenarios:2": 10,
        "stability:1": 10,
        "stability:2": 10,
        "performance:1": 20,
        "performance:2": 0,
        "coverage:1": 10,
        "coverage:2": 10
      }
    }
  },
  "lines": [
    {
      "id": "journeys:1",
      "pillar": "Journeys",
      "name": "Opening journey completes inside the time budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "capture",
      "anchors": {
        "0": "Opening completion share fell below profile openingShareFloor (most attempts failed to finish).",
        "1": "p95 opening duration exceeded profile openingBudgetS.",
        "2": "p95 opening duration met budget, but completion share stayed below profile openingShareMin.",
        "3": "p95 duration and completion share met budget, but fewer than minOpeningAttempts attempts were recorded.",
        "4": "p95 opening duration is inside openingBudgetS, completion share meets openingShareMin, and at least minOpeningAttempts attempts were recorded.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line journeys:1"
      }
    },
    {
      "id": "journeys:2",
      "pillar": "Journeys",
      "name": "Core journey completes on each required viewport",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "At least one required viewport did not complete the core journey.",
        "1": "Every required viewport finished once, but core completion share fell below profile coreShareMin.",
        "2": "Not produced by this computed gate; low completion share scores 1 and a missing viewport scores 0.",
        "3": "Not produced by this computed gate; covering every required viewport at or above coreShareMin earns level 4.",
        "4": "Every required viewport has a completed core journey trace and completion share meets or exceeds coreShareMin.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line journeys:2"
      }
    },
    {
      "id": "scenarios:1",
      "pillar": "Scenarios",
      "name": "Planned scenarios have a trace",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more planned scenarios have no trace (scenarios.missingTrace > 0).",
        "1": "Not produced by this computed gate; missing traces score 0 and too few planned scenarios score 2.",
        "2": "Every planned scenario has a trace, but fewer than profile scenariosMin scenarios were planned.",
        "3": "Not produced by this computed gate; tracing at least scenariosMin planned scenarios earns level 4.",
        "4": "At least profile scenariosMin scenarios were planned and every one has a recorded trace.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line scenarios:1"
      }
    },
    {
      "id": "scenarios:2",
      "pillar": "Scenarios",
      "name": "Failed scenarios are recorded and explained",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "One or more failed scenarios left no failure record (scenarios.failedUnrecorded > 0).",
        "1": "Failures were recorded, but at least one is neither explained nor tagged as an accepted known issue.",
        "2": "Not produced by this computed gate; unexplained failures score 1 and unrecorded failures score 0.",
        "3": "Not produced by this computed gate; recording and explaining every failed scenario earns level 4.",
        "4": "Every failed scenario has a record and is explained or tagged as a known issue the owner already accepted.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line scenarios:2"
      }
    },
    {
      "id": "stability:1",
      "pillar": "Stability",
      "name": "Sessions stay crash-free, with errors explained",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Crash-free session share fell below profile crashFreeMin.",
        "1": "Crash-free share met budget, but one or more console or log errors have no explanation.",
        "2": "Not produced by this computed gate; unexplained errors score 1 and crashes below crashFreeMin score 0.",
        "3": "Not produced by this computed gate; meeting crashFreeMin with zero unexplained errors earns level 4.",
        "4": "Crash-free share meets profile crashFreeMin and every recorded error has an explanation.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line stability:1"
      }
    },
    {
      "id": "stability:2",
      "pillar": "Stability",
      "name": "Repeated sessions do not grow memory past the slope budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Post-cleanup heap size grows faster than profile heapSlopeMax across repeated sessions.",
        "1": "Not produced by this computed gate; slope over budget scores 0 and fewer than minHeapSessions sessions score 3.",
        "2": "Not produced by this computed gate; slope over budget scores 0 and fewer than minHeapSessions sessions score 3.",
        "3": "Heap slope stays within heapSlopeMax, but fewer than profile minHeapSessions repeated sessions were measured.",
        "4": "Post-cleanup heap trend stays inside heapSlopeMax across at least minHeapSessions repeated sessions.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line stability:2"
      }
    },
    {
      "id": "performance:1",
      "pillar": "Performance",
      "name": "Primary device frame time and pacing stay inside budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "p99 frame time on the primary device exceeded profile frameP99BudgetMs (severe tail spikes).",
        "1": "p95 frame time on the primary device exceeded profile frameP95BudgetMs.",
        "2": "p95 and p99 met budget, but hitches per minute above hitchThresholdMs exceeded hitchesPerMinMax or p95 consecutive frame delta exceeded pacingDeltaP95MaxMs.",
        "3": "p95, p99, hitches per minute and pacing delta met budget, but fewer than profile minFrameSamples frames were captured.",
        "4": "Primary device p95, p99, hitches per minute and frame-to-frame pacing delta stay inside owner budgets across at least minFrameSamples captured frames.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line performance:1"
      }
    },
    {
      "id": "performance:2",
      "pillar": "Performance",
      "name": "Additional required device profiles stay inside their budgets",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "At least one additional device profile in extraProfiles has no measured frame-p95 row in deviceProfiles.",
        "1": "Every additional device profile in extraProfiles has a measured row, but at least one exceeded its p95 budget in extraFrameBudgetsMs.",
        "2": "Not produced by this computed gate; an over-budget device scores 1 and a missing device row scores 0.",
        "3": "Not produced by this computed gate; measuring every additional profile inside its extraFrameBudgetsMs cap earns level 4.",
        "4": "Every additional device profile in extraProfiles has a measured row in deviceProfiles and stayed inside its own p95 budget in extraFrameBudgetsMs.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line performance:2"
      }
    },
    {
      "id": "coverage:1",
      "pillar": "Coverage",
      "name": "Required viewports and seeds were run",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "At least one viewport in requiredViewports was skipped.",
        "1": "All required viewports ran, but fewer than profile knownSeedsMin known seeds or setups were run.",
        "2": "Not produced by this computed gate; missing viewports score 0, short known seeds score 1 and short held-out seeds score 3.",
        "3": "All required viewports and known seeds ran, but fewer than profile heldOutSeedsMin held-out seeds were run.",
        "4": "All required viewports, at least knownSeedsMin known seeds and at least heldOutSeedsMin held-out seeds were run.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line coverage:1"
      }
    },
    {
      "id": "coverage:2",
      "pillar": "Coverage",
      "name": "Capture conditions and build-match confirmation recorded",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "The owner reported that captured traces did not match the declared liveSha (identity.traceMatchesLiveSha is false).",
        "1": "Not produced by this computed gate; mismatched liveSha scores 0 and missing capture conditions score 2 (missing traceReportedSha reads U).",
        "2": "The trace build string was recorded and matched liveSha, but capture conditions (capture length, vsync state and power mode) were not recorded.",
        "3": "Not produced by this computed gate; recording traceReportedSha, confirming it matches liveSha, and recording capture conditions earns level 4.",
        "4": "The trace's reported build string is recorded, the owner confirmed it matches liveSha, and capture length, vsync state and power mode are recorded.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line coverage:2"
      }
    }
  ],
  "hash": "sha256:03b0de3ebf541de30bb19e958c7349440c197b52e719e78a19600de244a56f38"
}
```

### fixtures/good-pack.json

```
{
  "packId": "example-playtest-performance-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "openingBudgetS": 20,
    "openingShareMin": 0.8,
    "openingShareFloor": 0.5,
    "minOpeningAttempts": 3,
    "coreShareMin": 0.8,
    "scenariosMin": 3,
    "requiredViewports": [
      "phone-portrait",
      "desktop"
    ],
    "crashFreeMin": 0.99,
    "heapSlopeMax": 1,
    "minHeapSessions": 5,
    "frameP95BudgetMs": 16.67,
    "frameP99BudgetMs": 25,
    "hitchThresholdMs": 33.34,
    "hitchesPerMinMax": 2,
    "pacingDeltaP95MaxMs": 3,
    "minFrameSamples": 1800,
    "extraProfiles": [
      "desktop",
      "mid-phone"
    ],
    "extraFrameBudgetsMs": {
      "desktop": 16.67,
      "mid-phone": 20
    },
    "knownSeedsMin": 3,
    "heldOutSeedsMin": 1
  },
  "artifacts": [
    {
      "id": "art-opening",
      "kind": "capture",
      "path": "captures/opening.json",
      "sha256": null
    },
    {
      "id": "art-core",
      "kind": "trace",
      "path": "traces/core.json",
      "sha256": null
    },
    {
      "id": "art-scenarios",
      "kind": "trace",
      "path": "traces/scenarios.json",
      "sha256": null
    },
    {
      "id": "art-scenarios-static",
      "kind": "static",
      "path": "static/scenarios.json",
      "sha256": null
    },
    {
      "id": "art-stability",
      "kind": "trace",
      "path": "traces/stability.json",
      "sha256": null
    },
    {
      "id": "art-performance",
      "kind": "trace",
      "path": "traces/performance.json",
      "sha256": null
    },
    {
      "id": "art-coverage",
      "kind": "static",
      "path": "static/coverage.json",
      "sha256": null
    },
    {
      "id": "art-identity",
      "kind": "static",
      "path": "static/identity.json",
      "sha256": null
    }
  ],
  "metrics": {
    "opening": {
      "durationS": [8, 9, 10],
      "completedShare": 1,
      "artifact": "art-opening",
      "measuredCases": 3
    },
    "core": {
      "viewportsCompleted": [
        "phone-portrait",
        "desktop"
      ],
      "completedShare": 1,
      "artifact": "art-core",
      "measuredCases": 3
    },
    "scenarios": {
      "planned": 3,
      "missingTrace": 0,
      "failedUnrecorded": 0,
      "unexplainedFails": 0,
      "artifact": "art-scenarios",
      "measuredCases": 3,
      "artifactsByLine": {
        "scenarios:2": "art-scenarios-static"
      }
    },
    "stability": {
      "crashFreeShare": 1,
      "unexplainedErrors": 0,
      "heapPostCleanupMb": [80, 80, 79, 79, 78],
      "artifact": "art-stability",
      "measuredCases": 5
    },
    "performance": {
      "primaryFrameMs": [14.5, 14.19, 14.36, 14.53, 14.68, 14.81, 14.91, 14.98, 15.03, 15.04, 15.02, 14.96, 14.88, 14.76, 14.62, 14.45, 14.27, 14.07, 13.86, 13.65, 13.44, 13.24, 13.05, 12.88, 12.73, 12.6, 12.51, 12.44, 12.4, 12.9, 12.42, 12.48, 12.56, 12.67, 12.79, 12.93, 13.08, 13.24, 13.4, 13.55, 13.69, 13.82, 13.93, 14.01, 14.07, 14.1, 14.1, 14.07, 14.01, 13.92, 13.8, 13.66, 13.49, 13.31, 13.12, 12.93, 12.73, 12.54, 12.85, 12.19, 12.04, 11.91, 11.81, 11.74, 11.71, 11.71, 11.74, 11.8, 11.89, 12.01, 12.16, 12.33, 12.51, 12.7, 12.91, 13.11, 13.31, 13.49, 13.67, 13.82, 13.95, 14.06, 14.13, 14.18, 14.19, 14.18, 14.13, 14.56, 13.96, 13.85, 13.71, 13.56, 13.41, 13.25, 13.1, 12.95, 12.82, 12.71, 12.62, 12.55, 12.51, 12.51, 12.53, 12.58, 12.67, 12.78, 12.92, 13.08, 13.26, 13.46, 13.66, 13.87, 14.07, 14.27, 14.46, 14.63, 15.27, 14.89, 14.99, 15.05, 15.08, 15.07, 15.03, 14.97, 14.87, 14.74, 14.59, 14.43, 14.25, 14.06, 13.87, 13.68, 13.49, 13.32, 13.17, 13.04, 12.93, 12.85, 12.8, 12.77, 12.78, 12.82, 12.89, 12.98, 13.1, 13.73, 13.38, 13.53, 13.69, 13.85, 14, 14.14, 14.27, 14.37, 14.44, 14.49, 14.51, 14.5, 14.46, 14.38, 14.28, 14.15, 13.99, 13.81, 13.62, 13.41, 13.2, 12.99, 12.78, 12.58, 12.39, 12.23, 12.09, 11.97, 12.39, 11.84, 11.82, 11.83, 11.87, 11.95, 12.05, 12.18, 12.33, 12.49, 12.67, 12.85, 13.03, 13.2, 13.37, 13.52, 13.65, 13.76, 13.84, 13.9, 13.92, 13.92, 13.88, 13.82, 13.73, 13.61, 13.48, 13.33, 13.17, 13.5, 12.84, 12.68, 12.52, 12.39, 12.27, 12.18, 12.11, 12.08, 12.07, 12.1, 12.16, 12.25, 12.37, 12.52, 12.69, 12.88, 13.08, 13.29, 13.51, 13.72, 13.93, 14.13, 14.31, 14.46, 14.6, 14.7, 14.77, 14.82, 15.33, 14.8, 14.75, 14.67, 14.56, 14.43, 14.28, 14.12, 13.95, 13.78, 13.61, 13.45, 13.3, 13.17, 13.07, 12.98, 12.93, 12.9, 12.9, 12.94, 13, 13.09, 13.2, 13.34, 13.49, 13.66, 13.83, 14.01, 14.18, 14.85, 14.5, 14.63, 14.74, 14.83, 14.89, 14.91, 14.9, 14.86, 14.79, 14.69, 14.56, 14.4, 14.22, 14.03, 13.82, 13.61, 13.39, 13.18, 12.98, 12.79, 12.62, 12.48, 12.36, 12.27, 12.21, 12.18, 12.18, 12.22, 12.78, 12.37, 12.49, 12.62, 12.77, 12.93, 13.09, 13.25, 13.41, 13.55, 13.68, 13.79, 13.87, 13.93, 13.96, 13.96, 13.93, 13.87, 13.78, 13.67, 13.53, 13.37, 13.2, 13.02, 12.83, 12.64, 12.46, 12.3, 12.14, 12.51, 11.9, 11.82, 11.78, 11.76, 11.78, 11.83, 11.91, 12.02, 12.16, 12.32, 12.5, 12.7, 12.9, 13.11, 13.32, 13.53, 13.72, 13.89, 14.05, 14.18, 14.28, 14.35, 14.39, 14.4, 14.38, 14.33, 14.25, 14.15, 14.53, 13.89, 13.74, 13.58, 13.43, 13.27, 13.13, 13, 12.89, 12.8, 12.74, 12.7, 12.7, 12.72, 12.78, 12.87, 12.98, 13.12, 13.28, 13.46, 13.65, 13.84, 14.04, 14.23, 14.42, 14.59, 14.74, 14.87, 14.97, 15.55, 15.09, 15.1, 15.07, 15.01, 14.93, 14.81, 14.67, 14.5, 14.32, 14.13, 13.93, 13.72, 13.52, 13.33, 13.16, 13, 12.87, 12.76, 12.68, 12.63, 12.61, 12.62, 12.66, 12.73, 12.82, 12.93, 13.07, 13.21, 13.87, 13.52, 13.68, 13.83, 13.96, 14.08, 14.17, 14.24, 14.28, 14.3, 14.28, 14.23, 14.15, 14.04, 13.9, 13.74, 13.57, 13.37, 13.17, 12.96, 12.76, 12.56, 12.37, 12.2, 12.05, 11.92, 11.83, 11.76, 11.73, 12.23, 11.76, 11.82, 11.92, 12.04, 12.18, 12.34, 12.52, 12.71, 12.9, 13.09, 13.28, 13.45, 13.61, 13.75, 13.86, 13.94, 14, 14.02, 14.02, 13.99, 13.92, 13.83, 13.72, 13.59, 13.45, 13.29, 13.13, 12.97, 13.32, 12.68, 12.55, 12.45, 12.37, 12.31, 12.29, 12.29, 12.33, 12.4, 12.5, 12.63, 12.78, 12.96, 13.15, 13.35, 13.57, 13.78, 13.99, 14.19, 14.38, 14.55, 14.69, 14.81, 14.9, 14.96, 14.98, 14.97, 14.94, 15.36, 14.77, 14.64, 14.5, 14.34, 14.16, 13.98, 13.8, 13.62, 13.46, 13.3, 13.17, 13.05, 12.97, 12.91, 12.88, 12.88, 12.91, 12.97, 13.06, 13.17, 13.3, 13.45, 13.6, 13.77, 13.94, 14.1, 14.25, 14.39, 15.01, 14.61, 14.68, 14.72, 14.73, 14.71, 14.65, 14.57, 14.45, 14.31, 14.14, 13.96, 13.75, 13.54, 13.33, 13.11, 12.9, 12.7, 12.52, 12.36, 12.22, 12.11, 12.04, 11.99, 11.97, 11.99, 12.04, 12.12, 12.22, 12.85, 12.5, 12.65, 12.82, 12.99, 13.16, 13.32, 13.47, 13.61, 13.72, 13.81, 13.87, 13.9, 13.9, 13.87, 13.81, 13.73, 13.62, 13.48, 13.33, 13.17, 13, 12.82, 12.65, 12.48, 12.32, 12.19, 12.07, 11.98, 12.42, 11.89, 11.89, 11.93, 12, 12.09, 12.22, 12.37, 12.55, 12.74, 12.95, 13.16, 13.37, 13.59, 13.79, 13.98, 14.15, 14.3, 14.43, 14.52, 14.59, 14.62, 14.62, 14.59, 14.53, 14.44, 14.33, 14.2, 14.05, 14.4, 13.74, 13.57, 13.42, 13.27, 13.14, 13.03, 12.94, 12.87, 12.84, 12.84, 12.86, 12.92, 13, 13.11, 13.25, 13.4, 13.57, 13.75, 13.94, 14.13, 14.31, 14.48, 14.63, 14.77, 14.88, 14.96, 15.02, 15.04, 15.53, 14.98, 14.91, 14.8, 14.67, 14.51, 14.33, 14.13, 13.93, 13.72, 13.51, 13.3, 13.11, 12.93, 12.78, 12.64, 12.54, 12.46, 12.41, 12.4, 12.41, 12.46, 12.53, 12.63, 12.75, 12.89, 13.04, 13.19, 13.35, 14, 13.65, 13.78, 13.9, 13.99, 14.06, 14.09, 14.1, 14.08, 14.03, 13.95, 13.84, 13.7, 13.55, 13.37, 13.19, 12.99, 12.79, 12.6, 12.41, 12.24, 12.08, 11.95, 11.84, 11.76, 11.72, 11.7, 11.72, 11.77, 12.36, 11.97, 12.11, 12.27, 12.45, 12.64, 12.84, 13.04, 13.24, 13.44, 13.61, 13.78, 13.91, 14.03, 14.11, 14.17, 14.19, 14.19, 14.15, 14.09, 14, 13.89, 13.75, 13.61, 13.46, 13.3, 13.15, 13, 12.86, 13.24, 12.64, 12.57, 12.52, 12.5, 12.52, 12.56, 12.64, 12.74, 12.87, 13.03, 13.2, 13.39, 13.6, 13.8, 14.01, 14.21, 14.4, 14.57, 14.73, 14.86, 14.96, 15.03, 15.07, 15.08, 15.05, 14.99, 14.9, 14.78, 15.14, 14.48, 14.31, 14.12, 13.93, 13.74, 13.55, 13.37, 13.22, 13.08, 12.96, 12.87, 12.81, 12.78, 12.78, 12.81, 12.87, 12.95, 13.06, 13.19, 13.33, 13.48, 13.64, 13.8, 13.96, 14.1, 14.23, 14.34, 14.42, 14.98, 14.51, 14.51, 14.48, 14.41, 14.32, 14.19, 14.04, 13.87, 13.68, 13.48, 13.27, 13.06, 12.84, 12.64, 12.45, 12.28, 12.13, 12.01, 11.91, 11.85, 11.82, 11.82, 11.86, 11.92, 12.02, 12.14, 12.28, 12.44, 13.11, 12.79, 12.97, 13.15, 13.32, 13.47, 13.61, 13.73, 13.82, 13.88, 13.92, 13.92, 13.9, 13.84, 13.76, 13.65, 13.52, 13.38, 13.22, 13.06, 12.89, 12.73, 12.57, 12.43, 12.31, 12.21, 12.13, 12.09, 12.07, 12.59, 12.14, 12.22, 12.33, 12.47, 12.63, 12.81, 13.01, 13.22, 13.44, 13.65, 13.87, 14.07, 14.25, 14.42, 14.56, 14.67, 14.75, 14.81, 14.83, 14.81, 14.77, 14.7, 14.6, 14.47, 14.33, 14.17, 14.01, 13.83, 14.16, 13.5, 13.35, 13.21, 13.1, 13.01, 12.94, 12.9, 12.9, 12.92, 12.98, 13.06, 13.16, 13.29, 13.44, 13.61, 13.78, 13.95, 14.13, 14.3, 14.45, 14.59, 14.71, 14.8, 14.87, 14.91, 14.91, 14.88, 14.82, 15.22, 14.6, 14.45, 14.28, 14.09, 13.89, 13.68, 13.46, 13.25, 13.04, 12.85, 12.67, 12.52, 12.39, 12.29, 12.22, 12.18, 12.18, 12.2, 12.26, 12.34, 12.45, 12.58, 12.72, 12.88, 13.04, 13.2, 13.36, 13.51, 14.14, 13.76, 13.85, 13.92, 13.96, 13.97, 13.94, 13.89, 13.81, 13.7, 13.57, 13.42, 13.25, 13.08, 12.89, 12.7, 12.52, 12.35, 12.19, 12.05, 11.94, 11.85, 11.79, 11.76, 11.77, 11.81, 11.88, 11.98, 12.11, 12.77, 12.44, 12.63, 12.84, 13.05, 13.26, 13.46, 13.66, 13.84, 14, 14.14, 14.25, 14.33, 14.38, 14.4, 14.39, 14.35, 14.28, 14.19, 14.07, 13.94, 13.79, 13.63, 13.48, 13.32, 13.17, 13.04, 12.92, 12.82, 13.25, 12.71, 12.7, 12.71, 12.76, 12.84, 12.94, 13.07, 13.23, 13.4, 13.58, 13.78, 13.98, 14.17, 14.36, 14.54, 14.7, 14.83, 14.94, 15.03, 15.08, 15.1, 15.08, 15.04, 14.96, 14.85, 14.71, 14.56, 14.38, 14.69, 13.99, 13.79, 13.59, 13.39, 13.21, 13.05, 12.91, 12.79, 12.7, 12.64, 12.61, 12.61, 12.64, 12.7, 12.79, 12.9, 13.02, 13.17, 13.32, 13.47, 13.63, 13.78, 13.92, 14.04, 14.14, 14.22, 14.27, 14.3, 14.79, 14.25, 14.18, 14.08, 13.95, 13.8, 13.62, 13.44, 13.24, 13.03, 12.82, 12.62, 12.43, 12.25, 12.09, 11.96, 11.85, 11.78, 11.73, 11.72, 11.74, 11.8, 11.88, 11.99, 12.13, 12.29, 12.46, 12.65, 12.84, 13.53, 13.22, 13.4, 13.56, 13.7, 13.82, 13.92, 13.98, 14.02, 14.02, 14, 13.95, 13.87, 13.76, 13.64, 13.49, 13.34, 13.18, 13.02, 12.87, 12.72, 12.59, 12.48, 12.39, 12.33, 12.29, 12.29, 12.32, 12.38, 12.97, 12.59, 12.73, 12.9, 13.09, 13.29, 13.5, 13.71, 13.92, 14.13, 14.32, 14.49, 14.65, 14.78, 14.87, 14.94, 14.98, 14.98, 14.95, 14.89, 14.8, 14.68, 14.55, 14.39, 14.22, 14.04, 13.86, 13.68, 13.51, 13.85, 13.21, 13.09, 12.99, 12.92, 12.89, 12.88, 12.9, 12.95, 13.03, 13.13, 13.26, 13.4, 13.55, 13.72, 13.88, 14.05, 14.2, 14.35, 14.47, 14.58, 14.66, 14.71, 14.73, 14.72, 14.67, 14.6, 14.49, 14.36, 14.7, 14.02, 13.82, 13.61, 13.4, 13.18, 12.97, 12.77, 12.58, 12.41, 12.26, 12.15, 12.06, 12, 11.98, 11.98, 12.02, 12.09, 12.19, 12.31, 12.45, 12.6, 12.77, 12.94, 13.11, 13.27, 13.43, 13.57, 13.69, 14.28, 13.85, 13.89, 13.9, 13.88, 13.83, 13.76, 13.65, 13.53, 13.38, 13.22, 13.05, 12.88, 12.7, 12.53, 12.37, 12.23, 12.11, 12.01, 11.94, 11.9, 11.89, 11.91, 11.97, 12.06, 12.18, 12.32, 12.49, 12.68, 13.38, 13.09, 13.31, 13.52, 13.73, 13.92, 14.1, 14.26, 14.39, 14.5, 14.57, 14.61, 14.62, 14.6, 14.55, 14.47, 14.37, 14.24, 14.1, 13.95, 13.79, 13.62, 13.47, 13.31, 13.18, 13.06, 12.96, 12.89, 12.85, 13.33, 12.85, 12.9, 12.97, 13.08, 13.2, 13.35, 13.52, 13.7, 13.88, 14.07, 14.25, 14.43, 14.59, 14.73, 14.85, 14.94, 15, 15.04, 15.04, 15, 14.93, 14.84, 14.71, 14.56, 14.39, 14.2, 14, 13.79, 14.08, 13.37, 13.17, 12.99, 12.82, 12.68, 12.57, 12.48, 12.42, 12.4, 12.4, 12.44, 12.51, 12.6, 12.71, 12.84, 12.99, 13.14, 13.3, 13.46, 13.6, 13.74, 13.86, 13.96, 14.04, 14.08, 14.1, 14.09, 14.05, 14.48, 13.88, 13.75, 13.6, 13.43, 13.25, 13.05, 12.86, 12.66, 12.47, 12.29, 12.13, 11.99, 11.87, 11.78, 11.73, 11.7, 11.71, 11.75, 11.83, 11.93, 12.06, 12.22, 12.39, 12.58, 12.78, 12.98, 13.18, 13.38, 14.06, 13.73, 13.87, 13.99, 14.09, 14.15, 14.19, 14.19, 14.17, 14.11, 14.03, 13.92, 13.8, 13.66, 13.51, 13.35, 13.19, 13.04, 12.9, 12.78, 12.67, 12.59, 12.53, 12.51, 12.51, 12.55, 12.61, 12.71, 12.83, 13.48, 13.15, 13.33, 13.53, 13.74, 13.94, 14.15, 14.34, 14.52, 14.68, 14.82, 14.93, 15.01, 15.06, 15.08, 15.06, 15.01, 14.93, 14.82, 14.69, 14.54, 14.36, 14.18, 13.99, 13.8, 13.61, 13.43, 13.26, 13.12, 13.49, 12.89, 12.82, 12.78, 12.77, 12.79, 12.84, 12.92, 13.02, 13.14, 13.28, 13.43, 13.59, 13.75, 13.91, 14.06, 14.19, 14.31, 14.4, 14.47, 14.5, 14.51, 14.49, 14.44, 14.35, 14.23, 14.09, 13.93, 13.74, 14.05, 13.34, 13.12, 12.91, 12.7, 12.51, 12.33, 12.18, 12.04, 11.94, 11.87, 11.83, 11.82, 11.84, 11.9, 11.98, 12.1, 12.23, 12.39, 12.55, 12.73, 12.91, 13.09, 13.27, 13.43, 13.57, 13.69, 13.79, 13.87, 14.41, 13.92, 13.91, 13.86, 13.79, 13.69, 13.57, 13.43, 13.27, 13.11, 12.94, 12.78, 12.62, 12.47, 12.34, 12.24, 12.15, 12.1, 12.07, 12.08, 12.12, 12.19, 12.29, 12.42, 12.58, 12.75, 12.95, 13.15, 13.37, 14.09, 13.8, 14, 14.19, 14.37, 14.51, 14.64, 14.73, 14.79, 14.82, 14.82, 14.79, 14.72, 14.63, 14.51, 14.38, 14.22, 14.06, 13.89, 13.72, 13.55, 13.4, 13.25, 13.13, 13.03, 12.96, 12.91, 12.9, 12.91, 13.46, 13.03, 13.13, 13.25, 13.39, 13.55, 13.72, 13.9, 14.07, 14.24, 14.4, 14.55, 14.68, 14.78, 14.85, 14.9, 14.91, 14.89, 14.84, 14.76, 14.64, 14.5, 14.34, 14.15, 13.95, 13.74, 13.53, 13.31, 13.11, 13.41, 12.73, 12.57, 12.43, 12.32, 12.24, 12.19, 12.18, 12.19, 12.24, 12.31, 12.41, 12.53, 12.67, 12.83, 12.99, 13.15, 13.31, 13.46, 13.6, 13.72, 13.82, 13.9, 13.95, 13.97, 13.95, 13.91, 13.84, 13.74, 14.12, 13.47, 13.31, 13.13, 12.95, 12.76, 12.58, 12.4, 12.24, 12.09, 11.97, 11.87, 11.8, 11.77, 11.76, 11.79, 11.85, 11.94, 12.07, 12.21, 12.38, 12.57, 12.77, 12.98, 13.19, 13.4, 13.6, 13.78, 13.95, 14.6, 14.22, 14.31, 14.37, 14.4, 14.4, 14.37, 14.31, 14.22, 14.11, 13.98, 13.84, 13.68, 13.53, 13.37, 13.22, 13.08, 12.96, 12.85, 12.77, 12.72, 12.7, 12.7, 12.74, 12.81, 12.91, 13.03, 13.18, 13.34, 14.02, 13.72, 13.91, 14.11, 14.3, 14.48, 14.65, 14.79, 14.91, 15, 15.07, 15.09, 15.09, 15.05, 14.99, 14.89, 14.76, 14.61, 14.44, 14.25, 14.05, 13.85, 13.65, 13.45, 13.27, 13.1, 12.95, 12.82, 12.72, 13.15, 12.61, 12.61, 12.63, 12.68, 12.76, 12.86, 12.98, 13.12, 13.27, 13.42, 13.58, 13.73, 13.88, 14, 14.11, 14.2, 14.26, 14.29, 14.29, 14.26, 14.2, 14.11, 13.99, 13.85, 13.68, 13.5, 13.3, 13.1, 13.39, 12.69, 12.49, 12.31, 12.14, 12, 11.89, 11.8, 11.74, 11.72, 11.73, 11.78, 11.85, 11.96, 12.09, 12.24, 12.41, 12.59, 12.78, 12.97, 13.16, 13.34, 13.51, 13.66, 13.79, 13.89, 13.97, 14.01, 14.03, 14.51, 13.97, 13.89, 13.8, 13.68, 13.54, 13.39, 13.23, 13.07, 12.92, 12.77, 12.63, 12.51, 12.41, 12.34, 12.3, 12.29, 12.3, 12.35, 12.43, 12.54, 12.68, 12.84, 13.03, 13.22, 13.43, 13.64, 13.86, 14.06, 14.76, 14.44, 14.6, 14.74, 14.85, 14.92, 14.97, 14.98, 14.96, 14.91, 14.83, 14.72, 14.59, 14.44, 14.27, 14.1, 13.92, 13.74, 13.56, 13.4, 13.25, 13.12, 13.02, 12.94, 12.89, 12.88, 12.89, 12.93, 13, 13.59, 13.21, 13.35, 13.5, 13.66, 13.83, 14, 14.16, 14.3, 14.44, 14.55, 14.64, 14.7, 14.73, 14.72, 14.69, 14.62, 14.53, 14.4, 14.25, 14.08, 13.88, 13.68, 13.47, 13.25, 13.03, 12.83, 12.64, 12.46, 12.81, 12.18],
      "frameDeltaMs": [0.31, 0.17, 0.17, 0.15, 0.13, 0.1, 0.07, 0.05, 0.01, 0.02, 0.06, 0.08, 0.12, 0.14, 0.17, 0.18, 0.2, 0.21, 0.21, 0.21, 0.2, 0.19, 0.17, 0.15, 0.13, 0.09, 0.07, 0.04, 0.5, 0.48, 0.06, 0.08, 0.11, 0.12, 0.14, 0.15, 0.16, 0.16, 0.15, 0.14, 0.13, 0.11, 0.08, 0.06, 0.03, 0, 0.03, 0.06, 0.09, 0.12, 0.14, 0.17, 0.18, 0.19, 0.19, 0.2, 0.19, 0.31, 0.66, 0.15, 0.13, 0.1, 0.07, 0.03, 0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.17, 0.18, 0.19, 0.21, 0.2, 0.2, 0.18, 0.18, 0.15, 0.13, 0.11, 0.07, 0.05, 0.01, 0.01, 0.05, 0.43, 0.6, 0.11, 0.14, 0.15, 0.15, 0.16, 0.15, 0.15, 0.13, 0.11, 0.09, 0.07, 0.04, 0, 0.02, 0.05, 0.09, 0.11, 0.14, 0.16, 0.18, 0.2, 0.2, 0.21, 0.2, 0.2, 0.19, 0.17, 0.64, 0.38, 0.1, 0.06, 0.03, 0.01, 0.04, 0.06, 0.1, 0.13, 0.15, 0.16, 0.18, 0.19, 0.19, 0.19, 0.19, 0.17, 0.15, 0.13, 0.11, 0.08, 0.05, 0.03, 0.01, 0.04, 0.07, 0.09, 0.12, 0.63, 0.35, 0.15, 0.16, 0.16, 0.15, 0.14, 0.13, 0.1, 0.07, 0.05, 0.02, 0.01, 0.04, 0.08, 0.1, 0.13, 0.16, 0.18, 0.19, 0.21, 0.21, 0.21, 0.21, 0.2, 0.19, 0.16, 0.14, 0.12, 0.42, 0.55, 0.02, 0.01, 0.04, 0.08, 0.1, 0.13, 0.15, 0.16, 0.18, 0.18, 0.18, 0.17, 0.17, 0.15, 0.13, 0.11, 0.08, 0.06, 0.02, 0, 0.04, 0.06, 0.09, 0.12, 0.13, 0.15, 0.16, 0.33, 0.66, 0.16, 0.16, 0.13, 0.12, 0.09, 0.07, 0.03, 0.01, 0.03, 0.06, 0.09, 0.12, 0.15, 0.17, 0.19, 0.2, 0.21, 0.22, 0.21, 0.21, 0.2, 0.18, 0.15, 0.14, 0.1, 0.07, 0.05, 0.51, 0.53, 0.05, 0.08, 0.11, 0.13, 0.15, 0.16, 0.17, 0.17, 0.17, 0.16, 0.15, 0.13, 0.1, 0.09, 0.05, 0.03, 0, 0.04, 0.06, 0.09, 0.11, 0.14, 0.15, 0.17, 0.17, 0.18, 0.17, 0.67, 0.35, 0.13, 0.11, 0.09, 0.06, 0.02, 0.01, 0.04, 0.07, 0.1, 0.13, 0.16, 0.18, 0.19, 0.21, 0.21, 0.22, 0.21, 0.2, 0.19, 0.17, 0.14, 0.12, 0.09, 0.06, 0.03, 0, 0.04, 0.56, 0.41, 0.12, 0.13, 0.15, 0.16, 0.16, 0.16, 0.16, 0.14, 0.13, 0.11, 0.08, 0.06, 0.03, 0, 0.03, 0.06, 0.09, 0.11, 0.14, 0.16, 0.17, 0.18, 0.19, 0.19, 0.18, 0.16, 0.16, 0.37, 0.61, 0.08, 0.04, 0.02, 0.02, 0.05, 0.08, 0.11, 0.14, 0.16, 0.18, 0.2, 0.2, 0.21, 0.21, 0.21, 0.19, 0.17, 0.16, 0.13, 0.1, 0.07, 0.04, 0.01, 0.02, 0.05, 0.08, 0.1, 0.38, 0.64, 0.15, 0.16, 0.15, 0.16, 0.14, 0.13, 0.11, 0.09, 0.06, 0.04, 0, 0.02, 0.06, 0.09, 0.11, 0.14, 0.16, 0.18, 0.19, 0.19, 0.2, 0.19, 0.19, 0.17, 0.15, 0.13, 0.1, 0.58, 0.46, 0.01, 0.03, 0.06, 0.08, 0.12, 0.14, 0.17, 0.18, 0.19, 0.2, 0.21, 0.2, 0.19, 0.17, 0.16, 0.13, 0.11, 0.08, 0.05, 0.02, 0.01, 0.04, 0.07, 0.09, 0.11, 0.14, 0.14, 0.66, 0.35, 0.16, 0.15, 0.13, 0.12, 0.09, 0.07, 0.04, 0.02, 0.02, 0.05, 0.08, 0.11, 0.14, 0.16, 0.17, 0.2, 0.2, 0.21, 0.2, 0.2, 0.19, 0.17, 0.15, 0.13, 0.09, 0.07, 0.03, 0.5, 0.47, 0.06, 0.1, 0.12, 0.14, 0.16, 0.18, 0.19, 0.19, 0.19, 0.19, 0.17, 0.16, 0.14, 0.11, 0.08, 0.06, 0.02, 0, 0.03, 0.07, 0.09, 0.11, 0.13, 0.14, 0.16, 0.16, 0.16, 0.35, 0.64, 0.13, 0.1, 0.08, 0.06, 0.02, 0, 0.04, 0.07, 0.1, 0.13, 0.15, 0.18, 0.19, 0.2, 0.22, 0.21, 0.21, 0.2, 0.19, 0.17, 0.14, 0.12, 0.09, 0.06, 0.02, 0.01, 0.03, 0.42, 0.59, 0.13, 0.14, 0.16, 0.18, 0.18, 0.18, 0.18, 0.16, 0.16, 0.13, 0.12, 0.08, 0.06, 0.03, 0, 0.03, 0.06, 0.09, 0.11, 0.13, 0.15, 0.15, 0.17, 0.17, 0.16, 0.15, 0.14, 0.62, 0.4, 0.07, 0.04, 0.01, 0.02, 0.06, 0.08, 0.12, 0.14, 0.17, 0.18, 0.21, 0.21, 0.21, 0.22, 0.21, 0.2, 0.18, 0.16, 0.14, 0.11, 0.07, 0.05, 0.02, 0.02, 0.05, 0.08, 0.1, 0.63, 0.35, 0.15, 0.17, 0.17, 0.17, 0.16, 0.15, 0.14, 0.11, 0.09, 0.06, 0.03, 0, 0.03, 0.06, 0.08, 0.11, 0.14, 0.15, 0.16, 0.17, 0.18, 0.17, 0.17, 0.16, 0.13, 0.12, 0.09, 0.44, 0.53, 0, 0.04, 0.07, 0.09, 0.13, 0.15, 0.18, 0.19, 0.21, 0.21, 0.21, 0.22, 0.2, 0.19, 0.17, 0.15, 0.13, 0.09, 0.07, 0.03, 0, 0.03, 0.06, 0.09, 0.11, 0.13, 0.15, 0.35, 0.66, 0.17, 0.15, 0.15, 0.13, 0.11, 0.09, 0.07, 0.03, 0, 0.02, 0.06, 0.08, 0.11, 0.14, 0.15, 0.17, 0.18, 0.19, 0.19, 0.18, 0.17, 0.15, 0.14, 0.11, 0.08, 0.06, 0.02, 0.49, 0.55, 0.07, 0.11, 0.13, 0.16, 0.18, 0.2, 0.2, 0.21, 0.21, 0.21, 0.19, 0.18, 0.15, 0.14, 0.1, 0.08, 0.05, 0.01, 0.01, 0.05, 0.07, 0.1, 0.12, 0.14, 0.15, 0.15, 0.16, 0.65, 0.35, 0.13, 0.12, 0.09, 0.07, 0.03, 0.01, 0.02, 0.05, 0.08, 0.11, 0.14, 0.15, 0.18, 0.18, 0.2, 0.2, 0.19, 0.19, 0.17, 0.16, 0.13, 0.11, 0.08, 0.04, 0.02, 0.02, 0.05, 0.59, 0.39, 0.14, 0.16, 0.18, 0.19, 0.2, 0.2, 0.2, 0.2, 0.17, 0.17, 0.13, 0.12, 0.08, 0.06, 0.02, 0, 0.04, 0.06, 0.09, 0.11, 0.14, 0.14, 0.15, 0.16, 0.15, 0.15, 0.14, 0.38, 0.6, 0.07, 0.05, 0.02, 0.02, 0.04, 0.08, 0.1, 0.13, 0.16, 0.17, 0.19, 0.21, 0.2, 0.21, 0.2, 0.19, 0.17, 0.16, 0.13, 0.1, 0.07, 0.04, 0.01, 0.03, 0.06, 0.09, 0.12, 0.36, 0.66, 0.17, 0.19, 0.19, 0.19, 0.19, 0.18, 0.15, 0.14, 0.12, 0.09, 0.06, 0.03, 0, 0.03, 0.06, 0.08, 0.11, 0.13, 0.14, 0.15, 0.16, 0.16, 0.16, 0.14, 0.13, 0.11, 0.08, 0.56, 0.47, 0, 0.03, 0.07, 0.09, 0.13, 0.15, 0.17, 0.19, 0.2, 0.21, 0.21, 0.22, 0.2, 0.19, 0.17, 0.15, 0.12, 0.1, 0.06, 0.03, 0, 0.04, 0.06, 0.1, 0.12, 0.14, 0.16, 0.67, 0.32, 0.18, 0.18, 0.17, 0.15, 0.14, 0.12, 0.09, 0.06, 0.04, 0, 0.02, 0.06, 0.08, 0.11, 0.13, 0.14, 0.16, 0.16, 0.17, 0.16, 0.16, 0.14, 0.12, 0.1, 0.08, 0.04, 0.02, 0.52, 0.45, 0.08, 0.11, 0.14, 0.16, 0.18, 0.2, 0.21, 0.22, 0.21, 0.22, 0.2, 0.18, 0.17, 0.14, 0.11, 0.08, 0.06, 0.02, 0.02, 0.04, 0.07, 0.1, 0.13, 0.14, 0.16, 0.16, 0.18, 0.33, 0.66, 0.15, 0.14, 0.11, 0.09, 0.07, 0.04, 0, 0.02, 0.06, 0.08, 0.1, 0.13, 0.15, 0.17, 0.17, 0.17, 0.18, 0.17, 0.15, 0.14, 0.12, 0.09, 0.07, 0.04, 0, 0.03, 0.06, 0.4, 0.62, 0.15, 0.17, 0.19, 0.2, 0.21, 0.22, 0.21, 0.21, 0.19, 0.18, 0.15, 0.13, 0.1, 0.07, 0.04, 0, 0.02, 0.06, 0.08, 0.11, 0.13, 0.14, 0.16, 0.16, 0.16, 0.16, 0.15, 0.63, 0.38, 0.09, 0.07, 0.04, 0.01, 0.03, 0.05, 0.08, 0.11, 0.13, 0.15, 0.17, 0.17, 0.19, 0.19, 0.18, 0.17, 0.16, 0.14, 0.11, 0.09, 0.06, 0.03, 0.01, 0.04, 0.07, 0.1, 0.13, 0.66, 0.33, 0.19, 0.21, 0.21, 0.21, 0.2, 0.2, 0.18, 0.16, 0.14, 0.11, 0.08, 0.05, 0.02, 0.01, 0.04, 0.07, 0.09, 0.12, 0.13, 0.15, 0.16, 0.15, 0.16, 0.15, 0.13, 0.12, 0.1, 0.43, 0.54, 0.01, 0.01, 0.05, 0.08, 0.1, 0.13, 0.16, 0.17, 0.18, 0.2, 0.2, 0.19, 0.19, 0.18, 0.16, 0.13, 0.11, 0.09, 0.05, 0.02, 0.02, 0.04, 0.08, 0.11, 0.14, 0.15, 0.18, 0.31, 0.7, 0.2, 0.2, 0.2, 0.18, 0.16, 0.14, 0.12, 0.09, 0.06, 0.03, 0, 0.03, 0.06, 0.09, 0.11, 0.12, 0.15, 0.15, 0.15, 0.16, 0.15, 0.14, 0.12, 0.1, 0.08, 0.05, 0.03, 0.49, 0.54, 0.07, 0.1, 0.13, 0.15, 0.18, 0.18, 0.2, 0.21, 0.21, 0.2, 0.19, 0.18, 0.16, 0.13, 0.11, 0.07, 0.05, 0.01, 0.02, 0.06, 0.08, 0.11, 0.14, 0.16, 0.17, 0.19, 0.19, 0.69, 0.31, 0.18, 0.16, 0.14, 0.12, 0.1, 0.06, 0.04, 0, 0.02, 0.05, 0.08, 0.11, 0.12, 0.15, 0.15, 0.16, 0.16, 0.15, 0.15, 0.13, 0.11, 0.09, 0.06, 0.04, 0, 0.03, 0.06, 0.59, 0.38, 0.14, 0.17, 0.19, 0.2, 0.21, 0.21, 0.21, 0.21, 0.19, 0.17, 0.16, 0.13, 0.09, 0.07, 0.04, 0, 0.03, 0.06, 0.09, 0.12, 0.13, 0.16, 0.17, 0.18, 0.18, 0.18, 0.17, 0.34, 0.64, 0.12, 0.1, 0.07, 0.03, 0.01, 0.02, 0.05, 0.08, 0.1, 0.13, 0.14, 0.15, 0.17, 0.16, 0.17, 0.15, 0.15, 0.12, 0.11, 0.08, 0.05, 0.02, 0.01, 0.05, 0.07, 0.11, 0.13, 0.34, 0.68, 0.2, 0.21, 0.21, 0.22, 0.21, 0.2, 0.19, 0.17, 0.15, 0.11, 0.09, 0.06, 0.02, 0, 0.04, 0.07, 0.1, 0.12, 0.14, 0.15, 0.17, 0.17, 0.17, 0.16, 0.16, 0.14, 0.12, 0.59, 0.43, 0.04, 0.01, 0.02, 0.05, 0.07, 0.11, 0.12, 0.15, 0.16, 0.17, 0.17, 0.18, 0.17, 0.16, 0.14, 0.12, 0.1, 0.07, 0.04, 0.01, 0.02, 0.06, 0.09, 0.12, 0.14, 0.17, 0.19, 0.7, 0.29, 0.22, 0.21, 0.21, 0.19, 0.18, 0.16, 0.13, 0.11, 0.07, 0.04, 0.01, 0.02, 0.05, 0.08, 0.1, 0.13, 0.14, 0.15, 0.16, 0.17, 0.15, 0.16, 0.13, 0.12, 0.1, 0.07, 0.04, 0.48, 0.48, 0.05, 0.07, 0.11, 0.12, 0.15, 0.17, 0.18, 0.18, 0.19, 0.18, 0.18, 0.16, 0.14, 0.12, 0.09, 0.06, 0.04, 0, 0.04, 0.07, 0.09, 0.13, 0.15, 0.17, 0.19, 0.2, 0.21, 0.29, 0.71, 0.2, 0.18, 0.17, 0.14, 0.11, 0.09, 0.06, 0.02, 0, 0.04, 0.07, 0.09, 0.11, 0.13, 0.15, 0.15, 0.16, 0.16, 0.14, 0.14, 0.12, 0.1, 0.08, 0.04, 0.02, 0.01, 0.04, 0.43, 0.6, 0.13, 0.15, 0.17, 0.18, 0.2, 0.19, 0.2, 0.19, 0.18, 0.16, 0.14, 0.12, 0.09, 0.05, 0.03, 0.01, 0.04, 0.08, 0.1, 0.13, 0.16, 0.17, 0.19, 0.2, 0.2, 0.2, 0.2, 0.68, 0.33, 0.14, 0.12, 0.1, 0.06, 0.04, 0, 0.02, 0.06, 0.08, 0.11, 0.12, 0.14, 0.15, 0.16, 0.16, 0.15, 0.14, 0.12, 0.11, 0.08, 0.06, 0.02, 0, 0.04, 0.06, 0.1, 0.12, 0.65, 0.33, 0.18, 0.2, 0.21, 0.2, 0.21, 0.19, 0.18, 0.16, 0.14, 0.11, 0.08, 0.05, 0.02, 0.02, 0.05, 0.08, 0.11, 0.13, 0.15, 0.18, 0.18, 0.19, 0.19, 0.19, 0.18, 0.17, 0.14, 0.37, 0.6, 0.07, 0.04, 0.01, 0.02, 0.05, 0.08, 0.1, 0.12, 0.14, 0.15, 0.16, 0.16, 0.16, 0.15, 0.13, 0.12, 0.09, 0.07, 0.03, 0.01, 0.02, 0.05, 0.09, 0.12, 0.14, 0.16, 0.19, 0.31, 0.71, 0.22, 0.21, 0.21, 0.19, 0.18, 0.15, 0.14, 0.1, 0.07, 0.04, 0.01, 0.02, 0.06, 0.08, 0.12, 0.13, 0.16, 0.16, 0.18, 0.18, 0.18, 0.18, 0.16, 0.14, 0.12, 0.1, 0.08, 0.54, 0.49, 0.01, 0.05, 0.07, 0.1, 0.12, 0.14, 0.16, 0.16, 0.17, 0.16, 0.16, 0.15, 0.13, 0.1, 0.09, 0.05, 0.03, 0.01, 0.04, 0.07, 0.1, 0.13, 0.16, 0.17, 0.2, 0.2, 0.22, 0.72, 0.29, 0.2, 0.19, 0.18, 0.14, 0.13, 0.09, 0.06, 0.03, 0, 0.03, 0.07, 0.09, 0.12, 0.13, 0.16, 0.16, 0.17, 0.17, 0.17, 0.15, 0.15, 0.12, 0.1, 0.07, 0.05, 0.01, 0.01, 0.55, 0.43, 0.1, 0.12, 0.14, 0.16, 0.17, 0.18, 0.17, 0.17, 0.16, 0.15, 0.13, 0.1, 0.07, 0.05, 0.01, 0.02, 0.05, 0.08, 0.12, 0.14, 0.16, 0.19, 0.2, 0.21, 0.21, 0.22, 0.2, 0.3, 0.68, 0.16, 0.14, 0.11, 0.08, 0.05, 0.01, 0.01, 0.05, 0.07, 0.1, 0.12, 0.14, 0.16, 0.16, 0.16, 0.16, 0.15, 0.14, 0.12, 0.1, 0.08, 0.05, 0.02, 0.02, 0.04, 0.07, 0.1, 0.38, 0.65, 0.16, 0.18, 0.18, 0.19, 0.18, 0.18, 0.16, 0.15, 0.12, 0.1, 0.07, 0.03, 0.01, 0.03, 0.06, 0.09, 0.13, 0.14, 0.17, 0.19, 0.2, 0.21, 0.21, 0.21, 0.2, 0.18, 0.17, 0.65, 0.38, 0.09, 0.06, 0.03, 0, 0.03, 0.06, 0.09, 0.11, 0.13, 0.14, 0.16, 0.15, 0.16, 0.15, 0.14, 0.12, 0.11, 0.08, 0.05, 0.02, 0, 0.04, 0.07, 0.1, 0.12, 0.15, 0.16, 0.68, 0.3, 0.19, 0.2, 0.19, 0.18, 0.17, 0.14, 0.12, 0.09, 0.07, 0.02, 0, 0.04, 0.06, 0.1, 0.13, 0.15, 0.17, 0.19, 0.2, 0.2, 0.2, 0.2, 0.18, 0.17, 0.15, 0.13, 0.1, 0.43, 0.54, 0, 0.02, 0.05, 0.08, 0.1, 0.12, 0.14, 0.15, 0.15, 0.16, 0.15, 0.15, 0.12, 0.11, 0.09, 0.06, 0.03, 0, 0.03, 0.06, 0.09, 0.12, 0.14, 0.17, 0.18, 0.2, 0.2, 0.29, 0.7, 0.2, 0.18, 0.17, 0.14, 0.11, 0.09, 0.06, 0.02, 0.01, 0.05, 0.07, 0.11, 0.13, 0.15, 0.17, 0.18, 0.19, 0.19, 0.19, 0.18, 0.17, 0.15, 0.13, 0.1, 0.08, 0.04, 0.02, 0.48, 0.54, 0.08, 0.09, 0.12, 0.14, 0.15, 0.16, 0.16, 0.15, 0.15, 0.14, 0.12, 0.1, 0.07, 0.04, 0.01, 0.01, 0.05, 0.08, 0.11, 0.14, 0.16, 0.19, 0.19, 0.21, 0.21, 0.22, 0.2, 0.7, 0.32, 0.16, 0.14, 0.11, 0.07, 0.05, 0.01, 0.02, 0.05, 0.08, 0.11, 0.13, 0.15, 0.17, 0.17, 0.18, 0.18, 0.18, 0.16, 0.15, 0.13, 0.1, 0.08, 0.05, 0.01, 0.01, 0.04, 0.07, 0.59, 0.38, 0.14, 0.15, 0.16, 0.17, 0.17, 0.16, 0.14, 0.14, 0.11, 0.09, 0.06, 0.03, 0.01, 0.03, 0.07, 0.09, 0.13, 0.15, 0.17, 0.2, 0.2, 0.21, 0.22, 0.22, 0.2, 0.19, 0.18, 0.35, 0.63],
      "captureMinutes": 0.5,
      "deviceProfiles": [
        {
          "caseId": "dev-desktop",
          "device": "desktop",
          "task": "frame-p95",
          "p95Ms": 13.8
        },
        {
          "caseId": "dev-mid-phone",
          "device": "mid-phone",
          "task": "frame-p95",
          "p95Ms": 17.6
        }
      ],
      "artifact": "art-performance",
      "measuredCases": 3
    },
    "coverage": {
      "viewportsRun": [
        "phone-portrait",
        "desktop"
      ],
      "knownSeedsRun": 3,
      "heldOutSeedsRun": 1,
      "artifact": "art-coverage",
      "measuredCases": 3
    },
    "identity": {
      "traceReportedSha": "example-live-sha",
      "traceMatchesLiveSha": true,
      "captureConditionsRecorded": true,
      "artifact": "art-identity",
      "measuredCases": 3
    }
  }
}
```

### fixtures/mutations.json

```
{
 "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
 "cases": [
  {
   "id": "journeys:1#empty-opening.durationS",
   "line": "journeys:1",
   "expect": "U",
   "set": {
    "metrics.opening.durationS": []
   }
  },
  {
   "id": "journeys:1#empty-opening.measuredCases",
   "line": "journeys:1",
   "expect": "U",
   "set": {
    "metrics.opening.measuredCases": 0
   }
  },
  {
   "id": "journeys:1#neg1",
   "line": "journeys:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.opening.completedShare": 0.2
   }
  },
  {
   "id": "journeys:1#neg2",
   "line": "journeys:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.opening.completedShare": 0.65
   }
  },
  {
   "id": "journeys:1#neg3",
   "line": "journeys:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.opening.durationS": [
     80,
     90,
     100
    ]
   }
  },
  {
   "id": "journeys:1#missing",
   "line": "journeys:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.opening.durationS"
   ]
  },
  {
   "id": "journeys:2#empty-core.viewportsCompleted",
   "line": "journeys:2",
   "expect": "U",
   "set": {
    "metrics.core.viewportsCompleted": []
   }
  },
  {
   "id": "journeys:2#empty-core.measuredCases",
   "line": "journeys:2",
   "expect": "U",
   "set": {
    "metrics.core.measuredCases": 0
   }
  },
  {
   "id": "journeys:2#neg1",
   "line": "journeys:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.core.viewportsCompleted": [
     "desktop"
    ]
   }
  },
  {
   "id": "journeys:2#neg2",
   "line": "journeys:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.core.completedShare": 0.4
   }
  },
  {
   "id": "journeys:2#missing",
   "line": "journeys:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.core.viewportsCompleted"
   ]
  },
  {
   "id": "scenarios:1#empty-scenarios.measuredCases",
   "line": "scenarios:1",
   "expect": "U",
   "set": {
    "metrics.scenarios.measuredCases": 0
   }
  },
  {
   "id": "scenarios:1#neg1",
   "line": "scenarios:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.scenarios.missingTrace": 1
   }
  },
  {
   "id": "scenarios:1#neg2",
   "line": "scenarios:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.scenarios.planned": 2
   }
  },
  {
   "id": "scenarios:1#missing",
   "line": "scenarios:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.scenarios.planned"
   ]
  },
  {
   "id": "scenarios:2#empty-scenarios.measuredCases",
   "line": "scenarios:2",
   "expect": "U",
   "set": {
    "metrics.scenarios.measuredCases": 0
   }
  },
  {
   "id": "scenarios:2#neg1",
   "line": "scenarios:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.scenarios.failedUnrecorded": 1
   }
  },
  {
   "id": "scenarios:2#neg2",
   "line": "scenarios:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.scenarios.unexplainedFails": 2
   }
  },
  {
   "id": "scenarios:2#missing",
   "line": "scenarios:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.scenarios.unexplainedFails"
   ]
  },
  {
   "id": "stability:1#empty-stability.measuredCases",
   "line": "stability:1",
   "expect": "U",
   "set": {
    "metrics.stability.measuredCases": 0
   }
  },
  {
   "id": "stability:1#neg1",
   "line": "stability:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.stability.crashFreeShare": 0.5
   }
  },
  {
   "id": "stability:1#neg2",
   "line": "stability:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.stability.unexplainedErrors": 3
   }
  },
  {
   "id": "stability:1#missing",
   "line": "stability:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.stability.crashFreeShare"
   ]
  },
  {
   "id": "stability:2#empty-stability.heapPostCleanupMb",
   "line": "stability:2",
   "expect": "U",
   "set": {
    "metrics.stability.heapPostCleanupMb": []
   }
  },
  {
   "id": "stability:2#empty-stability.measuredCases",
   "line": "stability:2",
   "expect": "U",
   "set": {
    "metrics.stability.measuredCases": 0
   }
  },
  {
   "id": "stability:2#neg1",
   "line": "stability:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.stability.heapPostCleanupMb": [
     80,
     96,
     120,
     150,
     190
    ]
   }
  },
  {
   "id": "stability:2#missing",
   "line": "stability:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.stability.heapPostCleanupMb"
   ]
  },
  {
   "id": "performance:1#empty-performance.primaryFrameMs",
   "line": "performance:1",
   "expect": "U",
   "set": {
    "metrics.performance.primaryFrameMs": []
   }
  },
  {
   "id": "performance:1#empty-performance.frameDeltaMs",
   "line": "performance:1",
   "expect": "U",
   "set": {
    "metrics.performance.frameDeltaMs": []
   }
  },
  {
   "id": "performance:1#empty-performance.measuredCases",
   "line": "performance:1",
   "expect": "U",
   "set": {
    "metrics.performance.measuredCases": 0
   }
  },
  {
   "id": "performance:1#neg1",
   "line": "performance:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.performance.primaryFrameMs": [
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     30.5,
     31
    ]
   }
  },
  {
   "id": "performance:1#neg2",
   "line": "performance:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.performance.primaryFrameMs": [
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2,
     18.2
    ]
   }
  },
  {
   "id": "performance:1#neg3",
   "line": "performance:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.performance.primaryFrameMs": [
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     35,
     36
    ]
   }
  },
  {
   "id": "performance:1#neg4",
   "line": "performance:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.performance.frameDeltaMs": [
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5
    ]
   }
  },
  {
   "id": "performance:1#missing",
   "line": "performance:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.performance.primaryFrameMs"
   ]
  },
  {
   "id": "performance:2#empty-performance.deviceProfiles",
   "line": "performance:2",
   "expect": "U",
   "set": {
    "metrics.performance.deviceProfiles": []
   }
  },
  {
   "id": "performance:2#empty-performance.measuredCases",
   "line": "performance:2",
   "expect": "U",
   "set": {
    "metrics.performance.measuredCases": 0
   }
  },
  {
   "id": "performance:2#neg1",
   "line": "performance:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.performance.deviceProfiles": [
     {
      "caseId": "dev-mid-phone",
      "device": "mid-phone",
      "task": "frame-p95",
      "p95Ms": 18.4
     }
    ]
   }
  },
  {
   "id": "performance:2#neg2",
   "line": "performance:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.performance.deviceProfiles": [
     {
      "caseId": "dev-desktop",
      "device": "desktop",
      "task": "frame-p95",
      "p95Ms": 22.5
     },
     {
      "caseId": "dev-mid-phone",
      "device": "mid-phone",
      "task": "frame-p95",
      "p95Ms": 18.4
     }
    ]
   }
  },
  {
   "id": "performance:2#missing",
   "line": "performance:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.performance.deviceProfiles"
   ]
  },
  {
   "id": "coverage:1#empty-coverage.viewportsRun",
   "line": "coverage:1",
   "expect": "U",
   "set": {
    "metrics.coverage.viewportsRun": []
   }
  },
  {
   "id": "coverage:1#empty-coverage.measuredCases",
   "line": "coverage:1",
   "expect": "U",
   "set": {
    "metrics.coverage.measuredCases": 0
   }
  },
  {
   "id": "coverage:1#neg1",
   "line": "coverage:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.coverage.viewportsRun": [
     "desktop"
    ]
   }
  },
  {
   "id": "coverage:1#neg2",
   "line": "coverage:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.coverage.knownSeedsRun": 1
   }
  },
  {
   "id": "coverage:1#missing",
   "line": "coverage:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.coverage.viewportsRun"
   ]
  },
  {
   "id": "coverage:2#empty-identity.measuredCases",
   "line": "coverage:2",
   "expect": "U",
   "set": {
    "metrics.identity.measuredCases": 0
   }
  },
  {
   "id": "coverage:2#neg1",
   "line": "coverage:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.identity.traceMatchesLiveSha": false
   }
  },
  {
   "id": "coverage:2#neg2",
   "line": "coverage:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.identity.captureConditionsRecorded": false
   }
  },
  {
   "id": "coverage:2#missing",
   "line": "coverage:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.identity.traceMatchesLiveSha"
   ]
  },
  {
   "id": "journeys:1#share-negative",
   "expect": "U",
   "set": {
    "metrics.opening.completedShare": -0.1
   },
   "line": "journeys:1"
  },
  {
   "id": "journeys:1#share-over-one",
   "expect": "U",
   "set": {
    "metrics.opening.completedShare": 1.5
   },
   "line": "journeys:1"
  },
  {
   "id": "journeys:1#duration-nonpositive",
   "expect": "U",
   "set": {
    "metrics.opening.durationS": [
     0,
     8,
     9
    ]
   },
   "line": "journeys:1"
  },
  {
   "id": "journeys:1#floor-zero",
   "expect": 0,
   "set": {
    "metrics.opening.completedShare": 0.2
   },
   "line": "journeys:1"
  },
  {
   "id": "journeys:1#share-cap2",
   "expect": 2,
   "set": {
    "metrics.opening.completedShare": 0.65
   },
   "line": "journeys:1"
  },
  {
   "id": "journeys:1#few-attempts-cap3",
   "expect": 3,
   "set": {
    "metrics.opening.durationS": [
     8,
     9
    ]
   },
   "line": "journeys:1"
  },
  {
   "id": "journeys:2#share-negative",
   "expect": "U",
   "set": {
    "metrics.core.completedShare": -0.2
   },
   "line": "journeys:2"
  },
  {
   "id": "journeys:2#share-over-one",
   "expect": "U",
   "set": {
    "metrics.core.completedShare": 2
   },
   "line": "journeys:2"
  },
  {
   "id": "scenarios:1#neg-missingTrace",
   "expect": "U",
   "set": {
    "metrics.scenarios.missingTrace": -1
   },
   "line": "scenarios:1"
  },
  {
   "id": "scenarios:1#neg-planned",
   "expect": "U",
   "set": {
    "metrics.scenarios.planned": -1
   },
   "line": "scenarios:1"
  },
  {
   "id": "scenarios:2#neg-failedUnrecorded",
   "expect": "U",
   "set": {
    "metrics.scenarios.failedUnrecorded": -1
   },
   "line": "scenarios:2"
  },
  {
   "id": "scenarios:2#neg-unexplainedFails",
   "expect": "U",
   "set": {
    "metrics.scenarios.unexplainedFails": -1
   },
   "line": "scenarios:2"
  },
  {
   "id": "stability:1#share-negative",
   "expect": "U",
   "set": {
    "metrics.stability.crashFreeShare": -0.1
   },
   "line": "stability:1"
  },
  {
   "id": "stability:1#share-over-one",
   "expect": "U",
   "set": {
    "metrics.stability.crashFreeShare": 42
   },
   "line": "stability:1"
  },
  {
   "id": "stability:1#neg-errors",
   "expect": "U",
   "set": {
    "metrics.stability.unexplainedErrors": -1
   },
   "line": "stability:1"
  },
  {
   "id": "stability:2#neg-heap",
   "expect": "U",
   "set": {
    "metrics.stability.heapPostCleanupMb": [
     -5,
     80,
     80,
     79,
     78
    ]
   },
   "line": "stability:2"
  },
  {
   "id": "stability:2#few-sessions-cap3",
   "expect": 3,
   "set": {
    "metrics.stability.heapPostCleanupMb": [
     80,
     80,
     79,
     79
    ]
   },
   "line": "stability:2"
  },
  {
   "id": "performance:1#neg-frame",
   "expect": "U",
   "set": {
    "metrics.performance.primaryFrameMs": [
     -1,
     12,
     13,
     14
    ]
   },
   "line": "performance:1"
  },
  {
   "id": "performance:1#neg-delta",
   "expect": "U",
   "set": {
    "metrics.performance.frameDeltaMs": [
     -0.5,
     0.2,
     0.3
    ]
   },
   "line": "performance:1"
  },
  {
   "id": "performance:1#nonpos-minutes",
   "expect": "U",
   "set": {
    "metrics.performance.captureMinutes": -0.5
   },
   "line": "performance:1"
  },
  {
   "id": "performance:1#p99-spike-zero",
   "expect": 0,
   "set": {
    "metrics.performance.primaryFrameMs": [
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     14,
     30.5,
     31
    ]
   },
   "line": "performance:1"
  },
  {
   "id": "performance:1#hitches-per-min-cap2",
   "expect": 2,
   "set": {
    "metrics.performance.primaryFrameMs": [
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     13,
     35,
     36
    ]
   },
   "line": "performance:1"
  },
  {
   "id": "performance:1#pacing-delta-cap2",
   "expect": 2,
   "set": {
    "metrics.performance.frameDeltaMs": [
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5,
     5.5
    ]
   },
   "line": "performance:1"
  },
  {
   "id": "performance:1#few-frames-cap3",
   "expect": 3,
   "set": {
    "metrics.performance.primaryFrameMs": [
     12,
     12.5,
     13,
     13.5,
     14
    ]
   },
   "line": "performance:1"
  },
  {
   "id": "performance:2#missing-device-row-zero",
   "expect": 0,
   "set": {
    "metrics.performance.deviceProfiles": [
     {
      "caseId": "dev-mid-phone",
      "device": "mid-phone",
      "task": "frame-p95",
      "p95Ms": 18.4
     }
    ]
   },
   "line": "performance:2"
  },
  {
   "id": "coverage:1#neg-known",
   "expect": "U",
   "set": {
    "metrics.coverage.knownSeedsRun": -1
   },
   "line": "coverage:1"
  },
  {
   "id": "coverage:1#neg-heldout",
   "expect": "U",
   "set": {
    "metrics.coverage.heldOutSeedsRun": -1
   },
   "line": "coverage:1"
  },
  {
   "id": "coverage:1#heldout-cap3",
   "expect": 3,
   "set": {
    "metrics.coverage.heldOutSeedsRun": 0
   },
   "line": "coverage:1"
  },
  {
   "id": "coverage:2#missing-trace-sha",
   "expect": "U",
   "set": {
    "metrics.identity.traceReportedSha": ""
   },
   "line": "coverage:2"
  }
 ]
}
```

### tests/test-lens-contract.mjs

```
#!/usr/bin/env node
// Engine contract test: rubric match, recipe embed, kit drift, record fields, house text rules. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { grade, runFixtures, scoreLevels } from "../engine/lens-kit.mjs";
const u = (p) => new URL(p, import.meta.url), read = (p) => fs.readFileSync(u(p), "utf8"), fails = [], notes = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const rub = JSON.parse(read("../RUBRIC.json"));
ok(rub.id === LENS.rubric.id && rub.version === LENS.rubric.version && rub.hash === LENS.rubric.hash, "engine rubric id, version and hash match RUBRIC.json");
ok(JSON.stringify(rub.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])) === JSON.stringify(LENS.rubric.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])), "engine line ids, weights and passAt match RUBRIC.json");
ok(rub.lines.every((l) => LENS.lines[l.id]), "every rubric line has a lens");
// A folder written from the lens-engine skill alone has no recipe.json or README.md. Those checks are then NOT_RUN.
const recipe = fs.existsSync(u("../recipe.json")) ? JSON.parse(read("../recipe.json")) : null, skills = recipe ? recipe.skills.map((s) => s.content).join("\n") : "";
if (recipe) { for (const f of ["../engine/lens-kit.mjs", "../engine/lens.mjs"]) ok(skills.includes(read(f).trim()), `recipe embeds ${f.slice(3)} byte for byte`); }
else notes.push("recipe.json not present (portable install): the recipe embed check is NOT_RUN");
const shared = u("../../../shared/lens-kit/lens-kit.mjs");
if (fs.existsSync(shared)) ok(fs.readFileSync(shared, "utf8") === read("../engine/lens-kit.mjs"), "vendored lens-kit.mjs equals the shared copy"); else notes.push("shared lens-kit not present (portable install): drift check NOT_RUN");
const good = JSON.parse(read("../fixtures/good-pack.json")), rec = grade(LENS, good);
for (const k of ["templateId", "rubricVersion", "rubricHash", "packId", "gitSha", "liveSha", "lines", "supportedPoints", "coverage", "grade", "verdict", "applicable"]) ok(k in rec, `grade record has ${k}`);
ok(rec.synthetic === true, "worked example is labelled synthetic in the record");
const levels = Object.fromEntries(rec.lines.filter((l) => typeof l.level === "number").map((l) => [l.id, l.level]));
ok(rec.applicable === false || scoreLevels(LENS.rubric, levels).grade === rec.grade, "grade equals weight * level / 4 over measured lines");
const fx = runFixtures(LENS, good); ok(fx.status === "PASS", "negative fixtures: " + fx.fails.join("; "));
if (recipe && fs.existsSync(u("../README.md")) && fs.existsSync(u("../RUBRIC.md"))) {
  const pub = [read("../README.md"), read("../RUBRIC.md"), recipe.profile.description, skills, recipe.memory.map((m) => m.content).join("\n")].join("\n");
  ok(pub.includes("@meta_alchemist"), "public text carries the @meta_alchemist credit");
  ok(!/[\u2013\u2014]/.test(pub), "public text has no em or en dash");
  ok(!/\/home\/|\/workspace\/|\/Users\/[A-Za-z]/.test(pub), "public text has no local machine paths");
} else notes.push("README.md, RUBRIC.md or recipe.json not present (portable install): the public text checks are NOT_RUN");
console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", template: LENS.rubric.id, fixtureCases: fx.cases, fails, notes }));
process.exit(fails.length ? 1 : 0);
```

### tests/lens-negative-fixtures.mjs

```
#!/usr/bin/env node
// Negative and missing-input fixtures for the lens engine. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]
import fs from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { runFixtures } from "../engine/lens-kit.mjs";
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== "--line" || !args[1].trim() || args[1].startsWith("-"))) {
  console.error("usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]");
  process.exit(2);
}
const line = args[1] ?? null;
const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const r = runFixtures(LENS, good, { line });
console.log(JSON.stringify({ status: r.status, template: LENS.rubric.id, line, cases: r.cases, fails: r.fails }));
process.exit(r.status === "PASS" ? 0 : 1);
```
