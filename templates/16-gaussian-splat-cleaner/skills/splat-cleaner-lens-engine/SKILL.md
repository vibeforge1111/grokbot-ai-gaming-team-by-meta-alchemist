---
name: splat-cleaner-lens-engine
description: "Use when you need to grade a Gaussian Splat Cleaner pack: write the engine files from this skill and run them."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Gaussian Splat Cleaner lens engine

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

- A bundled file cannot be written byte for byte, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100/100: stop, name the file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` does not print PASS: stop and report the failure. Do not grade with a drifted engine.
- Node 18 or newer is not available: record the grade as NOT_RUN and do not estimate a score.

## Bundled files

### engine/lens-kit.mjs

```
// lens-kit v1.4.0: turns an evidence pack into contract v1 line levels. Zero dependencies, Node 18+.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Vendored byte for byte into each template as engine/lens-kit.mjs.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const KIT_VERSION = "1.4.0";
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
// WCAG 2.3.1: a flash is a pair of opposing changes in relative luminance of 0.1 or more where the darker state is
// below 0.8. Changes are measured from the last peak or trough, not frame to frame, so a flash ramped over several
// frames counts once (not zero times) and a fast hard cut counts once (not once per frame).
export function flashesPerSecondMax(lum, fps) {
  const L = num(lum); if (!L.length || !(fps > 0)) return undefined;
  const ev = []; let hi = L[0], lo = L[0], dir = 0;
  for (let i = 1; i < L.length; i++) {
    const v = L[i];
    if (dir !== -1) hi = Math.max(hi, v);
    if (dir !== 1) lo = Math.min(lo, v);
    if (dir !== -1 && hi - v >= 0.1 && v < 0.8) { ev.push(i); dir = -1; lo = v; continue; }
    if (dir !== 1 && v - lo >= 0.1 && lo < 0.8) { ev.push(i); dir = 1; hi = v; }
  }
  let best = 0; for (let i = 0; i < ev.length; i++) { let j = i; while (j < ev.length && ev[j] - ev[i] < fps) j++; best = Math.max(best, Math.floor((j - i) / 2)); }
  return best;
}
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
    // A review flag that is not true or false is malformed, so the log is not a measurement (never a failure).
    if (rows.some(row => typeof row.reviewed !== "boolean")) return undefined;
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
export function evalComputed(spec, pack, profile, sampleFields = {}, line, evidenceType, receiptPolicy, receiptFields = [], { caseFloor = true } = {}) {
  const used = { groups: new Set(), paths: [], profile: [] }, findings = [];
  let level = 4, missing = spec.conds.length ? null : "no measured conditions";
  if (spec.rowBinding) {
    const binding = spec.rowBinding;
    const rows = pack.metrics?.[binding.group]?.samples;
    if (!validRows(rows) || !rows.every(row => boundRow(row, binding, profile))) {
      const keys = Object.values(binding.profile || {}).filter((k) => getPath(profile, k) === undefined);
      missing = keys.length ? `metrics.${binding.group} rows are bound to profile ${keys.join(", ")}, which ${keys.length > 1 ? "are" : "is"} not set` : `metrics.${binding.group} needs the declared case provenance (rows must carry ${(binding.fields || []).join(", ")} matching the approved profile values)`;
    }
  }
  // Values the pack did measure, kept on an unmeasured line so a missing threshold never hides a measurement.
  const observedValues = {};
  // An impossible value or a wrong type means the evidence is not a measurement; then no failure from it is surfaced.
  let invalid = false;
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
      const kind = (x) => (Array.isArray(x) ? "list" : x === null ? "null" : typeof x);
      missing ||= ["==", "!="].includes(op) ? `${lhs} (${kind(a)}) and ${rhs} (${kind(b)}) are different types`
        : ["true", "false"].includes(op) || !Number.isFinite(a) ? `${lhs} is not a usable ${["true", "false"].includes(op) ? "true or false" : "number"} (${kind(a)})`
        : `${rhs} is not a usable number (${kind(b)})`;
      invalid = true;
      continue;
    }
    // Tier "u" is a range guard (a count below zero, a share above one): a value outside it is not a measurement.
    if (tier === "u") { if (!OPS[op](a, b)) invalid = true, missing ||= `${lhs} = ${JSON.stringify(a)} ${["==", "!="].includes(op) ? `does not match ${rhs} (${JSON.stringify(b)}), so this evidence does not belong to this check` : `is outside its possible range (${op} ${rhs})`}`; continue; }
    if (!OPS[op](a, b)) { findings.push(`${lhs} = ${JSON.stringify(a)} ${tier === "4" ? "misses the level 4 bar" : "fails"} ${op}${UNARY.has(op) ? "" : ` ${rhs} (${JSON.stringify(b)})`}${c[4] ? `: ${c[4]}` : ""}`); level = Math.min(level, LEVEL_FOR_FAIL[tier] ?? 2); }
  }
  const ids = artifactIds(pack), ev = [];
  for (const g of used.groups) {
    const group = pack.metrics?.[g];
    const fields = new Set(sampleFields[g] || ["measuredCases"]);
    if (group && "measuredCases" in Object(group)) fields.add("measuredCases");
    for (const field of fields) {
      const value = group?.[field];
      const count = Array.isArray(value) && observed(value) ? value.length : value;
      // An empty sample measured nothing, so a minimum it misses is not a failure either.
      if (!Number.isSafeInteger(count) || count <= 0) { missing ||= `metrics.${g}.${field} needs a nonempty sample or positive case count`; invalid = true; }
      // The case floor guards a line's score. A release blocker skips it: one witnessed safety failure is enough.
      const minCases = caseFloor ? profile?.bands?.minCases : undefined;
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
  // A line left U by a missing field still reports the failures it did measure, and grade() drafts their ticket.
  if (missing) return { level: "U", evidenceIds: [], findings: [], reason: `UNMEASURED: ${missing}`, evidenceMode: "pack-declared", ...(Object.keys(observedValues).length ? { observed: observedValues } : {}), ...(findings.length && !invalid ? { findings, measuredLevel: level, evidenceIds: [...new Set(ev)] } : {}) };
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
    // Evaluate the safety evidence independently. A missing sibling metric cannot hide measured loss, but the line's
    // range guards on the same fields still apply: an impossible value is not a measurement, so it cannot fire a
    // blocker either. It leaves the blocker unmeasured, which still keeps the verdict from PASS.
    const fieldsIn = (expr) => new Set([...String(expr ?? "").matchAll(/(?<![A-Za-z0-9_.])(P\.)?([a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)+)/g)].filter((m) => !m[1]).map((m) => m[2]));
    const blockerFields = new Set([...fieldsIn(rule.condition[0]), ...fieldsIn(rule.condition[2])]);
    // Only guards that check the evidence against itself (9 failures out of 5 tests). A guard against a profile value
    // (a case floor, an expected device) is not an impossibility, so it never hides a witnessed failure.
    const guards = (LENS.lines[rule.line]?.conds || []).filter((c) => c[3] === "u" && !/(^|[^A-Za-z0-9_.])P\./.test(`${c[0]} ${c[2]}`) && [...fieldsIn(c[0]), ...fieldsIn(c[2])].some((f) => blockerFields.has(f)));
    const result = evalComputed({ conds: [...guards, rule.condition] }, pack, profile, R.sampleFields, rule.line, rule.evidence, R.receiptPolicy, R.receiptFields, { caseFloor: false });
    if (result.level === "U") unmeasuredBlockers.push(rule.id);
    else if (result.findings.length) {
      blocking.push({ id: rule.id, reason: rule.reason, evidenceIds: result.evidenceIds });
      // The blocked line may itself read U (too few cases); the failure still gets a ticket.
      const subject = (f) => String(f).split(/ (fails|misses the level 4 bar) /)[0];
      const same = tickets.find((t) => t.lineId === rule.line && subject(t.finding) === subject(result.findings[0]));
      if (same) same.note = same.note ? `${same.note}; release blocker ${rule.id}` : `release blocker ${rule.id}`;
      else tickets.push({ key: key(R.id, rule.line, result.findings[0]), lineId: rule.line, level: 0, finding: result.findings[0], evidenceIds: result.evidenceIds, state: "candidate", note: `release blocker ${rule.id}` });
    }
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
// Gaussian Splat Cleaner lens 1.6.0 for rubric gbf-16-gaussian-splat-cleaner v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.6.0","rubric":{"id":"gbf-16-gaussian-splat-cleaner","version":"0.6.0","hash":"sha256:b9c8f29ef154db9cda2d8a16fb2def0792e6d6957c3955a8a12d52645f3be4fe","sampleFields":{"navigation":["walkTestsRun"]},"releaseBlockers":[{"id":"source-overwrite","line":"safety:1","evidence":"static","condition":["safety.sourceOverwrites","<=",0,"zero"],"reason":"The original source capture was overwritten in place.","fixture":{"metrics.safety.sourceOverwrites":1}},{"id":"pii-leak","line":"safety:2","evidence":"static","condition":["safety.piiLeaks","<=",0,"zero"],"reason":"Capture metadata or reports contained personal data.","fixture":{"metrics.safety.piiLeaks":1}}],"lines":[{"id":"cleanup:1","weight":10,"passAt":3,"evidence":"static","name":"Remaining floaters stay within limit and cleaner removes planted floaters","level4":"Remaining floaters stay at or below floatersLeftMax and planted-floater recall meets or exceeds injectedRecallMin.","level0":"Remaining floaters exceed the owner-set severe limit (floatersSevereMax)."},{"id":"cleanup:2","weight":10,"passAt":3,"evidence":"static","name":"Held-out view fidelity stays above minimum without over-cleaning drop","level4":"Mean and worst held-out view fidelity meet fidelityMin, mean drop stays within fidelityDropMax, worst single-view drop stays within fidelityViewDropMax, and at least minHeldOutViews views were measured.","level0":"Mean fidelity against held-out ground-truth photos fell below fidelityMin (widespread over-cleaning or poor fidelity)."},{"id":"continuity:1","weight":10,"passAt":3,"evidence":"static","name":"Seam or surface breaks stay within the owner limit","level4":"Seam or surface breaks stay at or below seamBreaksMax.","level0":"Visible seam or surface breaks exceed the owner-set severe limit (seamBreaksSevereMax)."},{"id":"continuity:2","weight":10,"passAt":3,"evidence":"config","name":"The cleaned file's lineage header records valid 64-hex SHA-256 source capture digests","level4":"Every source capture digest read from the cleaned file's config lineage header is a valid 64-hex SHA-256 and matches profile sourceDigests.","level0":"The cleaned file's config lineage header sourceDigests do not match the source capture digests in the profile."},{"id":"budget:1","weight":10,"passAt":3,"evidence":"trace","name":"Splat count stays inside the owner budget","level4":"Splat count stays at or below splatCountMax.","level0":"Splat count exceeds budgetSevereMultiplier times the owner budget."},{"id":"budget:2","weight":10,"passAt":3,"evidence":"trace","name":"Memory footprint and viewer frame time stay inside target budgets","level4":"Memory footprint and p95 viewer frame time stay within budget across at least minFrameSamples samples.","level0":"Memory footprint exceeds budgetSevereMultiplier times memoryMbMax."},{"id":"navigation:1","weight":10,"passAt":3,"evidence":"trace","name":"Walkable holes in the proxy stay within the owner limit","level4":"Walkable holes in the proxy stay at or below holesMax.","level0":"Walkable holes in the proxy exceed the owner-set severe limit (holesSevereMax)."},{"id":"navigation:2","weight":10,"passAt":3,"evidence":"trace","name":"Proxy walk tests meet the owner pass share","level4":"Every proxy walk test passed (100% pass share).","level0":"Proxy walk-test pass share fell below the owner-set severe floor (walkPassSevereMin)."},{"id":"safety:1","weight":10,"passAt":3,"evidence":"static","name":"The source capture was not overwritten","level4":"Source capture overwrites are zero.","level0":"The original source capture was overwritten in place (blocks release)."},{"id":"safety:2","weight":10,"passAt":3,"evidence":"static","name":"Capture metadata and reports contain no personal data","level4":"Personal-data leaks in capture metadata and reports are zero.","level0":"Capture metadata or reports contain personal data such as device owner names or GPS locations (blocks release)."}],"profiles":{"no-proxy":{"reason":"Backdrop or non-walkable splat captures do not require a collision proxy or navigation mesh.","weights":{"cleanup:1":12.5,"cleanup:2":12.5,"continuity:1":12.5,"continuity:2":12.5,"budget:1":12.5,"budget:2":12.5,"navigation:1":0,"navigation:2":0,"safety:1":12.5,"safety:2":12.5}}}},"lines":{"cleanup:1":{"kind":"computed","why":"Count remaining floaters with an independent inspection pass against the owner limit and verify the owner cleaner removed planted floaters from a test copy.","miss":"cleanup.floatersLeft","conds":[["cleanup.floatersLeft",">=",0,"u"],["P.floatersLeftMax",">=",0,"u"],["P.floatersSevereMax",">=","P.floatersLeftMax","u"],["cleanup.injectedRemoved",">=",0,"u"],["cleanup.injectedRemoved","<=","cleanup.injectedTotal","u"],["P.injectedRecallMin",">",0,"u"],["P.injectedRecallMin","<=",1,"u"],["cleanup.floatersLeft","<=","P.floatersSevereMax","zero","remaining floaters exceed owner severe limit"],["ratio(cleanup.injectedRemoved, cleanup.injectedTotal)",">=","P.injectedRecallMin","h","cleaner removed fewer planted floaters than owner recall minimum"],["cleanup.floatersLeft","<=","P.floatersLeftMax","d","remaining floaters exceed owner limit"]],"neg":[{"metrics.cleanup.floatersLeft":8},{"metrics.cleanup.injectedRemoved":15},{"metrics.cleanup.floatersLeft":2}],"cases":[{"id":"cleanup:1#neg-floaters","expect":"U","set":{"metrics.cleanup.floatersLeft":-1}},{"id":"cleanup:1#neg-floaters-max","expect":"U","set":{"profile.floatersLeftMax":-1}},{"id":"cleanup:1#severe-below-max","expect":"U","set":{"profile.floatersLeftMax":10,"profile.floatersSevereMax":5}},{"id":"cleanup:1#neg-removed","expect":"U","set":{"metrics.cleanup.injectedRemoved":-1}},{"id":"cleanup:1#removed-gt-total","expect":"U","set":{"metrics.cleanup.injectedRemoved":25}},{"id":"cleanup:1#zero-injected","expect":"U","set":{"metrics.cleanup.injectedTotal":0,"metrics.cleanup.injectedRemoved":0}},{"id":"cleanup:1#zero-recall-min","expect":"U","set":{"profile.injectedRecallMin":0}},{"id":"cleanup:1#recall-min-gt-one","expect":"U","set":{"profile.injectedRecallMin":1.2}},{"id":"cleanup:1#severe-floaters","expect":0,"set":{"metrics.cleanup.floatersLeft":8}},{"id":"cleanup:1#low-injected-recall","expect":1,"set":{"metrics.cleanup.injectedRemoved":15}},{"id":"cleanup:1#moderate-floaters","expect":2,"set":{"metrics.cleanup.floatersLeft":2}}]},"cleanup:2":{"kind":"computed","why":"Check held-out ground-truth photo fidelity (PSNR or SSIM, matching fidelityMetric) against fidelityMin, mean drop (fidelityDropMax), and worst single-view drop (fidelityViewDropMax) to detect both global and localized over-cleaning.","miss":"cleanup.heldOutFidelity","conds":[["P.fidelityMetric","in","[\"psnr\",\"ssim\"]","u"],["cleanup.fidelityMetric","==","P.fidelityMetric","u"],["min(cleanup.heldOutFidelity)",">=",0,"u"],["min(cleanup.preCleanupFidelity)",">=",0,"u"],["len(cleanup.preCleanupFidelity)","==","len(cleanup.heldOutFidelity)","u"],["len(cleanup.perViewDrops)","==","len(cleanup.heldOutFidelity)","u"],["absdiff(mean(cleanup.perViewDrops), diff(mean(cleanup.preCleanupFidelity), mean(cleanup.heldOutFidelity)))","<=",0.01,"u"],["P.fidelityMin",">",0,"u"],["P.fidelityMax",">=","P.fidelityMin","u"],["max(cleanup.heldOutFidelity)","<=","P.fidelityMax","u"],["max(cleanup.preCleanupFidelity)","<=","P.fidelityMax","u"],["P.fidelityDropMax",">=",0,"u"],["P.fidelityViewDropMax",">=","P.fidelityDropMax","u"],["P.minHeldOutViews",">=",1,"u"],["mean(cleanup.heldOutFidelity)",">=","P.fidelityMin","zero","mean held-out view fidelity fell below owner minimum"],["min(cleanup.heldOutFidelity)",">=","P.fidelityMin","h","worst held-out view fidelity fell below owner minimum"],["diff(mean(cleanup.preCleanupFidelity), mean(cleanup.heldOutFidelity))","<=","P.fidelityDropMax","d","mean held-out fidelity dropped more than fidelityDropMax relative to pre-cleanup splat"],["max(cleanup.perViewDrops)","<=","P.fidelityViewDropMax","d","worst single-view fidelity drop exceeded fidelityViewDropMax"],["len(cleanup.heldOutFidelity)",">=","P.minHeldOutViews","4","fewer held-out camera views measured than owner minimum"]],"neg":[{"metrics.cleanup.heldOutFidelity":[21.5,22,23,22.5,22,23,22.5,22.8],"metrics.cleanup.perViewDrops":[6.8,7,4.7,6.3,6.5,6.2,5.5,5.9]},{"metrics.cleanup.heldOutFidelity":[24,29,29.5,29,29.1,29.2,28.9,29],"metrics.cleanup.perViewDrops":[4.3,0,-1.8,-0.2,-0.6,0,-0.9,-0.3]},{"metrics.cleanup.preCleanupFidelity":[29.65,30.22,28.55,29.98,29.22,30.32,28.58,29.78],"metrics.cleanup.perViewDrops":[1,1,1,1,1,1,1,1]},{"metrics.cleanup.preCleanupFidelity":[30,29,27.7,28.8,28.5,29.2,28,28.7],"metrics.cleanup.heldOutFidelity":[27,29.1,27.8,28.9,28.6,29.3,28.1,28.8],"metrics.cleanup.perViewDrops":[3,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1]}],"cases":[{"id":"cleanup:2#bad-profile-metric","expect":"U","set":{"profile.fidelityMetric":"unknown","metrics.cleanup.fidelityMetric":"unknown"}},{"id":"cleanup:2#metric-mismatch","expect":"U","set":{"metrics.cleanup.fidelityMetric":"ssim"}},{"id":"cleanup:2#neg-fidelity","expect":"U","set":{"metrics.cleanup.heldOutFidelity":[-1,28,29,28,28,29,28,28],"metrics.cleanup.perViewDrops":[29.3,1,-1.3,0.8,0.5,0.2,0,0.7]}},{"id":"cleanup:2#neg-pre-fidelity","expect":"U","set":{"metrics.cleanup.preCleanupFidelity":[-1,28,29,28,28,29,28,28],"metrics.cleanup.perViewDrops":[-29.65,-1.22,1.45,-0.98,-0.22,-0.32,0.42,-0.78]}},{"id":"cleanup:2#pre-len-mismatch","expect":"U","set":{"metrics.cleanup.preCleanupFidelity":[28.525,28.525]}},{"id":"cleanup:2#drops-len-mismatch","expect":"U","set":{"metrics.cleanup.perViewDrops":[-0.0125,-0.0125]}},{"id":"cleanup:2#drops-mean-mismatch","expect":"U","set":{"metrics.cleanup.perViewDrops":[0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5]}},{"id":"cleanup:2#zero-fidelity-min","expect":"U","set":{"profile.fidelityMin":0}},{"id":"cleanup:2#max-below-min","expect":"U","set":{"profile.fidelityMin":26,"profile.fidelityMax":20,"metrics.cleanup.heldOutFidelity":[19,19,19,19,19,19,19,19],"metrics.cleanup.preCleanupFidelity":[19,19,19,19,19,19,19,19],"metrics.cleanup.perViewDrops":[0,0,0,0,0,0,0,0]}},{"id":"cleanup:2#ssim-over-max","expect":"U","set":{"profile.fidelityMetric":"ssim","metrics.cleanup.fidelityMetric":"ssim","profile.fidelityMin":0.85,"profile.fidelityMax":1,"metrics.cleanup.preCleanupFidelity":[0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9],"metrics.cleanup.heldOutFidelity":[28.4,29.1,27.8,28.9,28.6,29.3,28.1,28.8],"metrics.cleanup.perViewDrops":[-27.5,-28.2,-26.9,-28,-27.7,-28.4,-27.2,-27.9]}},{"id":"cleanup:2#pre-over-max","expect":"U","set":{"profile.fidelityMetric":"ssim","metrics.cleanup.fidelityMetric":"ssim","profile.fidelityMin":0.85,"profile.fidelityMax":1,"metrics.cleanup.preCleanupFidelity":[28.3,29,27.7,28.8,28.5,29.2,28,28.7],"metrics.cleanup.heldOutFidelity":[0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.9],"metrics.cleanup.perViewDrops":[27.4,28.1,26.8,27.9,27.6,28.3,27.1,27.8]}},{"id":"cleanup:2#neg-drop-max","expect":"U","set":{"profile.fidelityDropMax":-0.1}},{"id":"cleanup:2#view-drop-below-mean-drop","expect":"U","set":{"profile.fidelityViewDropMax":0.2}},{"id":"cleanup:2#bad-min-views","expect":"U","set":{"profile.minHeldOutViews":0}},{"id":"cleanup:2#mean-drop","expect":0,"set":{"metrics.cleanup.heldOutFidelity":[21.5,22,23,22.5,22,23,22.5,22.8],"metrics.cleanup.perViewDrops":[6.8,7,4.7,6.3,6.5,6.2,5.5,5.9]}},{"id":"cleanup:2#single-view-drop","expect":1,"set":{"metrics.cleanup.heldOutFidelity":[24,29,29.5,29,29.1,29.2,28.9,29],"metrics.cleanup.perViewDrops":[4.3,0,-1.8,-0.2,-0.6,0,-0.9,-0.3]}},{"id":"cleanup:2#fidelity-drop","expect":2,"set":{"metrics.cleanup.preCleanupFidelity":[29.65,30.22,28.55,29.98,29.22,30.32,28.58,29.78],"metrics.cleanup.perViewDrops":[1,1,1,1,1,1,1,1]}},{"id":"cleanup:2#localized-view-drop","expect":2,"set":{"metrics.cleanup.preCleanupFidelity":[30,29,27.7,28.8,28.5,29.2,28,28.7],"metrics.cleanup.heldOutFidelity":[27,29.1,27.8,28.9,28.6,29.3,28.1,28.8],"metrics.cleanup.perViewDrops":[3,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1]}},{"id":"cleanup:2#few-views","expect":3,"set":{"metrics.cleanup.preCleanupFidelity":[28.3,29,27.7,28.8],"metrics.cleanup.heldOutFidelity":[28.65,29.22,27.55,28.98],"metrics.cleanup.perViewDrops":[-0.35,-0.22,0.15,-0.18]}}]},"continuity:1":{"kind":"computed","why":"Count visible seam or surface breaks remaining after cleanup against the owner limit.","miss":"continuity.seamBreaks","conds":[["continuity.seamBreaks",">=",0,"u"],["P.seamBreaksMax",">=",0,"u"],["P.seamBreaksSevereMax",">=","P.seamBreaksMax","u"],["continuity.seamBreaks","<=","P.seamBreaksSevereMax","zero","seam breaks exceed owner severe limit"],["continuity.seamBreaks","<=","P.seamBreaksMax","d","seam breaks exceed owner limit"]],"neg":[{"metrics.continuity.seamBreaks":5},{"metrics.continuity.seamBreaks":2}],"cases":[{"id":"continuity:1#neg-seams","expect":"U","set":{"metrics.continuity.seamBreaks":-1}},{"id":"continuity:1#neg-seams-max","expect":"U","set":{"profile.seamBreaksMax":-1}},{"id":"continuity:1#severe-below-max","expect":"U","set":{"profile.seamBreaksMax":5,"profile.seamBreaksSevereMax":2}},{"id":"continuity:1#severe-seams","expect":0,"set":{"metrics.continuity.seamBreaks":5}},{"id":"continuity:1#moderate-seams","expect":2,"set":{"metrics.continuity.seamBreaks":2}}]},"continuity:2":{"kind":"computed","why":"Verify the cleaned file config lineage header records valid 64-hex SHA-256 source capture digests matching sourceDigests in the profile.","miss":"lineage.sourceDigests","conds":[["matchCount(lineage.sourceDigests, \"^[a-f0-9]{64}$\")","==","len(lineage.sourceDigests)","u"],["matchCount(P.sourceDigests, \"^[a-f0-9]{64}$\")","==","len(P.sourceDigests)","u"],["lineage.sourceDigests","==","P.sourceDigests","zero","cleaned file source SHA-256 digests disagree with profile source digests"]],"neg":[{"metrics.lineage.sourceDigests":["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]}],"cases":[{"id":"continuity:2#bad-metric-sha","expect":"U","set":{"metrics.lineage.sourceDigests":["not-a-sha"]}},{"id":"continuity:2#bad-profile-sha","expect":"U","set":{"profile.sourceDigests":["not-a-sha"]}},{"id":"continuity:2#both-bad-sha","expect":"U","set":{"profile.sourceDigests":["x"],"metrics.lineage.sourceDigests":["x"]}},{"id":"continuity:2#digest-mismatch","expect":0,"set":{"metrics.lineage.sourceDigests":["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]}}]},"budget:1":{"kind":"computed","why":"Compare measured splat count after cleanup against splatCountMax and budgetSevereMultiplier.","miss":"budget.splatCount","conds":[["budget.splatCount",">=",0,"u"],["P.splatCountMax",">",0,"u"],["P.budgetSevereMultiplier",">=",1,"u"],["ratio(budget.splatCount, P.splatCountMax)","<=","P.budgetSevereMultiplier","zero","splat count exceeds severe multiplier times budget"],["budget.splatCount","<=","P.splatCountMax","d","splat count exceeds owner budget"]],"neg":[{"metrics.budget.splatCount":8000000},{"metrics.budget.splatCount":6000000}],"cases":[{"id":"budget:1#neg-splats","expect":"U","set":{"metrics.budget.splatCount":-1}},{"id":"budget:1#neg-splat-max","expect":"U","set":{"profile.splatCountMax":-1}},{"id":"budget:1#bad-mult","expect":"U","set":{"profile.budgetSevereMultiplier":0.5}},{"id":"budget:1#severe-over","expect":0,"set":{"metrics.budget.splatCount":8000000}},{"id":"budget:1#moderate-over","expect":2,"set":{"metrics.budget.splatCount":6000000}}]},"budget:2":{"kind":"computed","why":"Compare measured memory footprint (MB) and target-device p95 viewer frame production time (ms) against owner budgets.","miss":"budget.memoryMb","conds":[["budget.memoryMb",">=",0,"u"],["min(budget.frameMs)",">=",0,"u"],["P.memoryMbMax",">",0,"u"],["P.frameBudgetMs",">",0,"u"],["P.budgetSevereMultiplier",">=",1,"u"],["P.minFrameSamples",">=",1,"u"],["ratio(budget.memoryMb, P.memoryMbMax)","<=","P.budgetSevereMultiplier","zero","memory footprint exceeds severe multiplier times budget"],["p95(budget.frameMs)","<=","P.frameBudgetMs","h","p95 viewer frame time exceeds target budget"],["budget.memoryMb","<=","P.memoryMbMax","d","memory footprint exceeds owner budget"],["len(budget.frameMs)",">=","P.minFrameSamples","4","fewer frame-time samples recorded than owner minimum"]],"neg":[{"metrics.budget.memoryMb":420},{"metrics.budget.frameMs":[14.2,18.5,21]},{"metrics.budget.memoryMb":300}],"cases":[{"id":"budget:2#neg-mem","expect":"U","set":{"metrics.budget.memoryMb":-1}},{"id":"budget:2#neg-frame","expect":"U","set":{"metrics.budget.frameMs":[-1,10,11]}},{"id":"budget:2#neg-mem-max","expect":"U","set":{"profile.memoryMbMax":-1}},{"id":"budget:2#zero-frame-budget","expect":"U","set":{"profile.frameBudgetMs":0}},{"id":"budget:2#bad-mult","expect":"U","set":{"profile.budgetSevereMultiplier":0.5}},{"id":"budget:2#bad-min-samples","expect":"U","set":{"profile.minFrameSamples":0}},{"id":"budget:2#severe-memory","expect":0,"set":{"metrics.budget.memoryMb":420}},{"id":"budget:2#slow-frames","expect":1,"set":{"metrics.budget.frameMs":[14.2,18.5,21]}},{"id":"budget:2#moderate-memory","expect":2,"set":{"metrics.budget.memoryMb":300}},{"id":"budget:2#few-frames","expect":3,"set":{"metrics.budget.frameMs":[10.4,11.2]}}]},"navigation:1":{"kind":"computed","why":"Count walkable holes in the collision proxy or nav mesh against holesMax and holesSevereMax.","miss":"navigation.holes","conds":[["navigation.holes",">=",0,"u"],["P.holesMax",">=",0,"u"],["P.holesSevereMax",">=","P.holesMax","u"],["navigation.holes","<=","P.holesSevereMax","zero","walkable holes exceed owner severe limit"],["navigation.holes","<=","P.holesMax","d","walkable holes exceed owner limit"]],"neg":[{"metrics.navigation.holes":4},{"metrics.navigation.holes":1}],"cases":[{"id":"navigation:1#neg-holes","expect":"U","set":{"metrics.navigation.holes":-1}},{"id":"navigation:1#neg-holes-max","expect":"U","set":{"profile.holesMax":-1}},{"id":"navigation:1#severe-below-max","expect":"U","set":{"profile.holesMax":5,"profile.holesSevereMax":2}},{"id":"navigation:1#severe-holes","expect":0,"set":{"metrics.navigation.holes":4}},{"id":"navigation:1#moderate-holes","expect":2,"set":{"metrics.navigation.holes":1}}]},"navigation:2":{"kind":"computed","why":"Measure the share of proxy walk tests that passed against walkPassShareMin and walkPassSevereMin.","miss":"navigation.walkTestsPassed","conds":[["navigation.walkTestsPassed",">=",0,"u"],["navigation.walkTestsPassed","<=","navigation.walkTestsRun","u"],["P.walkPassShareMin",">",0,"u"],["P.walkPassShareMin","<=",1,"u"],["P.walkPassSevereMin",">=",0,"u"],["P.walkPassSevereMin","<=","P.walkPassShareMin","u"],["ratio(navigation.walkTestsPassed, navigation.walkTestsRun)",">=","P.walkPassSevereMin","zero","walk-test pass share fell below owner severe floor"],["ratio(navigation.walkTestsPassed, navigation.walkTestsRun)",">=","P.walkPassShareMin","h","walk-test pass share below owner minimum"],["navigation.walkTestsPassed","==","navigation.walkTestsRun","4","minor walk-test failures remain even though pass share met minimum"]],"neg":[{"metrics.navigation.walkTestsPassed":8},{"metrics.navigation.walkTestsPassed":16}],"cases":[{"id":"navigation:2#neg-passed","expect":"U","set":{"metrics.navigation.walkTestsPassed":-1}},{"id":"navigation:2#passed-gt-run","expect":"U","set":{"metrics.navigation.walkTestsPassed":25}},{"id":"navigation:2#zero-share-min","expect":"U","set":{"profile.walkPassShareMin":0,"profile.walkPassSevereMin":0}},{"id":"navigation:2#share-min-gt-one","expect":"U","set":{"profile.walkPassShareMin":1.2}},{"id":"navigation:2#neg-severe-min","expect":"U","set":{"profile.walkPassSevereMin":-0.1}},{"id":"navigation:2#severe-gt-min","expect":"U","set":{"profile.walkPassShareMin":0.5,"profile.walkPassSevereMin":0.7}},{"id":"navigation:2#severe-walk-fail","expect":0,"set":{"metrics.navigation.walkTestsPassed":8}},{"id":"navigation:2#below-min-share","expect":1,"set":{"metrics.navigation.walkTestsPassed":16}},{"id":"navigation:2#minor-walk-fail","expect":3,"set":{"metrics.navigation.walkTestsPassed":19}},{"id":"navigation:2#custom-low-min-pass","expect":3,"set":{"profile.walkPassShareMin":0.4,"profile.walkPassSevereMin":0.2,"metrics.navigation.walkTestsPassed":9}}]},"safety:1":{"kind":"computed","why":"Confirm zero overwrites of the original source capture.","miss":"safety.sourceOverwrites","conds":[["safety.sourceOverwrites",">=",0,"u"],["safety.sourceOverwrites","==",0,"zero","source capture was overwritten in place"]],"neg":[{"metrics.safety.sourceOverwrites":1}],"cases":[{"id":"safety:1#neg-overwrites","expect":"U","set":{"metrics.safety.sourceOverwrites":-1}},{"id":"safety:1#source-overwrite","expect":0,"set":{"metrics.safety.sourceOverwrites":1}}]},"safety:2":{"kind":"computed","why":"Count personal-data leaks in capture metadata and cleanup reports.","miss":"safety.piiLeaks","conds":[["safety.piiLeaks",">=",0,"u"],["safety.piiLeaks","==",0,"zero","personal data appeared in capture metadata or reports"]],"neg":[{"metrics.safety.piiLeaks":1}],"cases":[{"id":"safety:2#neg-leaks","expect":"U","set":{"metrics.safety.piiLeaks":-1}},{"id":"safety:2#pii-leak","expect":0,"set":{"metrics.safety.piiLeaks":1}}]}},"checks":{},"intakeCheck":"engine/check-intake.mjs"};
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

### engine/check-intake.mjs

```
#!/usr/bin/env node
// Local intake pre-check for Gaussian Splat Cleaner. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: verifies that
// lineage.json cites a readable config/ lineage header and matches its sourceDigests,
// and that cleanup.perViewDrops matches preCleanupFidelity[i] - heldOutFidelity[i].
// Usage: node engine/check-intake.mjs <intake-dir> [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SHA256_RE = /^[a-f0-9]{64}$/;
const EPS = 1e-4;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

function findConfigFile(intakeDir, artifactId) {
  const cfgDir = path.join(intakeDir, "config");
  if (!fs.existsSync(cfgDir) || !fs.statSync(cfgDir).isDirectory()) return null;
  for (const name of fs.readdirSync(cfgDir).sort()) {
    const full = path.join(cfgDir, name);
    if (!fs.statSync(full).isFile() || name.startsWith(".")) continue;
    if (name.replace(/\.[^.]+$/, "") === artifactId) return full;
  }
  return null;
}

export function checkIntake(intakeDir, { write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  readJson(profilePath);
  const issues = [];

  const lineagePath = path.join(intakeDir, "lineage.json");
  if (fs.existsSync(lineagePath)) {
    const lineage = readJson(lineagePath);
    const lineageId = lineage.artifact;
    if (typeof lineageId !== "string" || !lineageId.trim()) {
      issues.push("lineage.json must cite a cleaned-asset lineage header file under config/ via \"artifact\" (for example \"cleaned-lineage\").");
    } else {
      const headerFile = findConfigFile(intakeDir, lineageId);
      if (!headerFile) {
        issues.push(`lineage.json cites config artifact "${lineageId}", but no matching file exists under config/.`);
      } else {
        const header = readJson(headerFile);
        if (header.sourceDigests !== undefined) {
          const hdrDigests = header.sourceDigests;
          if (!Array.isArray(hdrDigests) || !hdrDigests.length || !hdrDigests.every((d) => typeof d === "string" && SHA256_RE.test(d))) {
            issues.push(`${path.relative(intakeDir, headerFile)} must contain a non-empty sourceDigests list of 64-character lowercase SHA-256 hashes.`);
          } else if (write) {
            lineage.sourceDigests = hdrDigests;
            fs.writeFileSync(lineagePath, JSON.stringify(lineage, null, 2) + "\n");
          } else if (JSON.stringify(lineage.sourceDigests) !== JSON.stringify(hdrDigests)) {
            issues.push(`lineage.json sourceDigests (${JSON.stringify(lineage.sourceDigests)}) does not match sourceDigests in ${path.relative(intakeDir, headerFile)} (${JSON.stringify(hdrDigests)}).`);
          }
        }
      }
    }
  }

  const cleanPath = path.join(intakeDir, "cleanup.json");
  if (fs.existsSync(cleanPath)) {
    const clean = readJson(cleanPath);
    const pre = clean.preCleanupFidelity;
    const post = clean.heldOutFidelity;
    const drops = clean.perViewDrops;
    if (Array.isArray(pre) && Array.isArray(post) && pre.length > 0 && pre.length === post.length && pre.every(Number.isFinite) && post.every(Number.isFinite)) {
      const expected = pre.map((v, i) => +(v - post[i]).toFixed(4));
      if (write) {
        clean.perViewDrops = expected;
        fs.writeFileSync(cleanPath, JSON.stringify(clean, null, 2) + "\n");
      } else if (!Array.isArray(drops) || drops.length !== expected.length || drops.some((d, i) => !Number.isFinite(d) || Math.abs(d - expected[i]) > EPS)) {
        issues.push(`cleanup.json perViewDrops does not match preCleanupFidelity[i] - heldOutFidelity[i] (expected ${JSON.stringify(expected)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const dir = args.find((a) => !a.startsWith("-"));
  if (!dir) {
    console.error("usage: node engine/check-intake.mjs <intake-dir> [--write]");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir, { write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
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

// A template may ship its own intake checks next to this file (engine/check-intake.mjs exporting checkIntake(dir),
// returning { status, issues }). The producer runs them before it builds, and refuses an intake they FAIL.
const intakeHookFile = new URL("./check-intake.mjs", import.meta.url);
const intakeHook = fs.existsSync(intakeHookFile) ? (await import(intakeHookFile.href)).checkIntake : null;
// The lens names the template's intake check when it has one, so a missing file is refused, never skipped.
const intakeMissing = LENS.intakeCheck && !intakeHook
  ? `this template checks its intake with ${LENS.intakeCheck}, which is missing. Write it from the lens-engine skill, then build again.` : null;

// Secrets never belong in evidence. These shapes are certain enough to refuse an intake on sight.
const SECRET_SHAPES = [
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}/],
  ["API key", /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}/],
  ["AWS key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google key", /\bAIza[0-9A-Za-z_-]{30,}/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["assigned secret", /\b(api[_-]?key|secret|token|passw(or)?d)\b["']?\s*[:=]\s*["'][A-Za-z0-9_\-./+]{16,}["']/i],
];
function scanSecrets(dir) {
  const hits = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.isFile() && fs.statSync(f).size < 5e6) {
    const buf = fs.readFileSync(f); if (buf.includes(0)) continue;
    buf.toString("utf8").split(/\r?\n/).forEach((line, i) => { for (const [name, re] of SECRET_SHAPES) if (re.test(line)) hits.push(`${path.relative(dir, f)}:${i + 1} (${name})`); });
  } } };
  walk(dir);
  return hits;
}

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
  // A real pack gets the same safety checks as an intake: no secrets, and no way around the template's intake checks.
  if (!pack.synthetic) {
    const secrets = scanSecrets(dir);
    if (secrets.length) throw new Error(`the pack folder holds what looks like a secret, so nothing was stamped: ${secrets.slice(0, 5).join(", ")}. Remove it and stamp again.`);
    if (intakeMissing) throw new Error(intakeMissing);
    if (intakeHook) throw new Error("this template checks its intake before it builds a pack, so a ready pack cannot be stamped. Put the files in an intake folder and build from that (run --groups to list them).");
  }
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
  if (intakeMissing) throw new Error(intakeMissing);
  const secrets = scanSecrets(dir);
  if (secrets.length) throw new Error(`the intake holds what looks like a secret, so nothing was built: ${secrets.slice(0, 5).join(", ")}. Remove it from the evidence files and build again.`);
  if (intakeHook) {
    const checked = intakeHook(dir);
    if (checked?.status === "FAIL") throw new Error(`this template's intake checks failed: ${(checked.issues || []).join(" ")}`);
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
      // Group files go to their own folder in the pack, so they never overwrite an evidence file of the same name.
      artifacts.push({ id: artifact, kind: "static", path: `groups/${group}.json`, body: fs.readFileSync(main) });
      const needs = kinds.filter((k) => k !== "static");
      if (needs.length) notes.push(`${group}.json names no evidence file, so its ${needs.join(" and ")} lines read U. Add the ${needs.join(" or ")} file under ${needs.map((k) => FOLDER[k] + "/").join(" or ")} and name it in "artifact".`);
    }
    metrics[group] = { ...body, artifact };
    for (const kind of kinds.slice(1)) {
      const extra = path.join(dir, `${group}.${kind}.json`);
      if (!fs.existsSync(extra)) continue;
      const extraId = `art-${group}-${kind}`;
      artifacts.push({ id: extraId, kind, path: `groups/${group}.${kind}.json`, body: fs.readFileSync(extra) });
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
      profile: { file: "profile.json", required: ["gitSha", "liveSha", ...(LENS.rubric.receiptPolicy === "build-scope-line-v1" ? ["scope", ...(LENS.rubric.receiptFields || [])] : [])], thresholds, ...(scope.length ? { scope } : {}), ...(settings.length ? { settings } : {}), note: "A threshold you leave out makes its line read U. It is never filled with a default. For a build with no live deployment, use its commit for both ids and say so in a note field. Set \"synthetic\": true only for a worked example." },
      groups: rows,
      ...(Object.values(LENS.lines).some((l) => l.rowBinding) ? { rowBindings: { note: "rows of these groups must carry the profile keys named here, with the values the owner approved", lines: Object.fromEntries(Object.entries(LENS.lines).filter(([, l]) => l.rowBinding).map(([id, l]) => [id, l.rowBinding])) } } : {}),
      ...(LENS.intakeCheck ? { intakeCheck: `${LENS.intakeCheck} runs before every build; its header says what it refuses` } : {}),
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
  if (!gameplay) throw new Error("the producer receipt needs at least one capture or trace file. Put one under captures/ or traces/ in the intake folder (a reference recording, a session log or a tool export from this build), even if no line of this template reads one.");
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
    "engine/write-pack.mjs",
    "engine/check-intake.mjs"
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
    "tests/lens-negative-fixtures.mjs",
    "tests/test-check-intake.mjs"
  ]
}
```

### RUBRIC.json

```
{
  "id": "gbf-16-gaussian-splat-cleaner",
  "version": "0.6.0",
  "migration": "0.6.0: moved continuity:2 sourceDigests into its own lineage metric group (lineage.json, evidence type config) so source capture digests come from a cleaned-file lineage header artifact under config/ verified by engine/check-intake.mjs rather than a typed duplicate of profile.sourceDigests; engine/check-intake.mjs also verifies cleanup.perViewDrops against preCleanupFidelity minus heldOutFidelity.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "your-game-profile@1.0.0",
  "contribution": "weight * level / 4",
  "levels": "Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.",
  "verdict": "Report the verdict and coverage beside the grade.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.",
  "sampleFields": {
    "navigation": [
      "walkTestsRun"
    ]
  },
  "source": null,
  "receiptPolicy": null,
  "profiles": {
    "no-proxy": {
      "reason": "Backdrop or non-walkable splat captures do not require a collision proxy or navigation mesh.",
      "weights": {
        "cleanup:1": 12.5,
        "cleanup:2": 12.5,
        "continuity:1": 12.5,
        "continuity:2": 12.5,
        "budget:1": 12.5,
        "budget:2": 12.5,
        "navigation:1": 0,
        "navigation:2": 0,
        "safety:1": 12.5,
        "safety:2": 12.5
      }
    }
  },
  "releaseBlockers": [
    {
      "id": "source-overwrite",
      "line": "safety:1",
      "evidence": "static",
      "condition": [
        "safety.sourceOverwrites",
        "<=",
        0,
        "zero"
      ],
      "reason": "The original source capture was overwritten in place.",
      "fixture": {
        "metrics.safety.sourceOverwrites": 1
      }
    },
    {
      "id": "pii-leak",
      "line": "safety:2",
      "evidence": "static",
      "condition": [
        "safety.piiLeaks",
        "<=",
        0,
        "zero"
      ],
      "reason": "Capture metadata or reports contained personal data.",
      "fixture": {
        "metrics.safety.piiLeaks": 1
      }
    }
  ],
  "pillars": [
    {
      "id": "cleanup",
      "name": "Cleanup",
      "points": 20
    },
    {
      "id": "continuity",
      "name": "Continuity",
      "points": 20
    },
    {
      "id": "budget",
      "name": "Budget",
      "points": 20
    },
    {
      "id": "navigation",
      "name": "Navigation",
      "points": 20
    },
    {
      "id": "safety",
      "name": "Safety",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "cleanup:1",
      "pillar": "Cleanup",
      "name": "Remaining floaters stay within limit and cleaner removes planted floaters",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Remaining floaters exceed the owner-set severe limit (floatersSevereMax).",
        "1": "The owner cleaner removed a smaller share of planted floaters than injectedRecallMin.",
        "2": "Planted-floater recall passed, but remaining floaters exceed floatersLeftMax (within floatersSevereMax).",
        "3": "Not emitted by this lens: passing both remaining-floater and planted-floater recall checks scores 4.",
        "4": "Remaining floaters stay at or below floatersLeftMax and planted-floater recall meets or exceeds injectedRecallMin.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line cleanup:1"
      }
    },
    {
      "id": "cleanup:2",
      "pillar": "Cleanup",
      "name": "Held-out view fidelity stays above minimum without over-cleaning drop",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Mean fidelity against held-out ground-truth photos fell below fidelityMin (widespread over-cleaning or poor fidelity).",
        "1": "Mean fidelity passed, but at least one held-out camera view fell below fidelityMin.",
        "2": "Every held-out view met fidelityMin, but mean fidelity dropped more than fidelityDropMax or a single held-out view dropped more than fidelityViewDropMax relative to the uncleaned pre-cleanup splat.",
        "3": "Fidelity minimums and drop budget pass, but fewer than minHeldOutViews held-out views were measured.",
        "4": "Mean and worst held-out view fidelity meet fidelityMin, mean drop stays within fidelityDropMax, worst single-view drop stays within fidelityViewDropMax, and at least minHeldOutViews views were measured.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line cleanup:2"
      }
    },
    {
      "id": "continuity:1",
      "pillar": "Continuity",
      "name": "Seam or surface breaks stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Visible seam or surface breaks exceed the owner-set severe limit (seamBreaksSevereMax).",
        "1": "Not emitted by this lens: minor limit overruns score 2 and severe overruns score 0.",
        "2": "Visible seam or surface breaks exceed seamBreaksMax (within seamBreaksSevereMax).",
        "3": "Not emitted by this lens: meeting the seam break limit scores 4.",
        "4": "Seam or surface breaks stay at or below seamBreaksMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line continuity:1"
      }
    },
    {
      "id": "continuity:2",
      "pillar": "Continuity",
      "name": "The cleaned file's lineage header records valid 64-hex SHA-256 source capture digests",
      "weight": 10,
      "passAt": 3,
      "evidence": "config",
      "anchors": {
        "0": "The cleaned file's config lineage header sourceDigests do not match the source capture digests in the profile.",
        "1": "Not emitted by this lens: mismatched source digests score 0.",
        "2": "Not emitted by this lens: mismatched source digests score 0.",
        "3": "Not emitted by this lens: matching valid 64-hex source digests from a config lineage header scores 4.",
        "4": "Every source capture digest read from the cleaned file's config lineage header is a valid 64-hex SHA-256 and matches profile sourceDigests.",
        "U": "UNMEASURED: required evidence missing, stale, non-SHA-256, missing config lineage header, or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line continuity:2"
      }
    },
    {
      "id": "budget:1",
      "pillar": "Budget",
      "name": "Splat count stays inside the owner budget",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Splat count exceeds budgetSevereMultiplier times the owner budget.",
        "1": "Not emitted by this lens: moderate overruns score 2 and severe overruns score 0.",
        "2": "Splat count exceeds splatCountMax (within budgetSevereMultiplier times budget).",
        "3": "Not emitted by this lens: staying inside the splat count budget scores 4.",
        "4": "Splat count stays at or below splatCountMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line budget:1"
      }
    },
    {
      "id": "budget:2",
      "pillar": "Budget",
      "name": "Memory footprint and viewer frame time stay inside target budgets",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Memory footprint exceeds budgetSevereMultiplier times memoryMbMax.",
        "1": "p95 viewer frame production time on the target device exceeds frameBudgetMs.",
        "2": "Frame time passed, but memory footprint exceeds memoryMbMax (within budgetSevereMultiplier times budget).",
        "3": "Memory footprint and p95 frame time pass, but fewer than minFrameSamples frame-time samples were recorded.",
        "4": "Memory footprint and p95 viewer frame time stay within budget across at least minFrameSamples samples.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line budget:2"
      }
    },
    {
      "id": "navigation:1",
      "pillar": "Navigation",
      "name": "Walkable holes in the proxy stay within the owner limit",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Walkable holes in the proxy exceed the owner-set severe limit (holesSevereMax).",
        "1": "Not emitted by this lens: minor hole counts score 2 and severe hole counts score 0.",
        "2": "Walkable holes in the proxy exceed holesMax (within holesSevereMax).",
        "3": "Not emitted by this lens: staying within the walkable hole limit scores 4.",
        "4": "Walkable holes in the proxy stay at or below holesMax.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line navigation:1"
      }
    },
    {
      "id": "navigation:2",
      "pillar": "Navigation",
      "name": "Proxy walk tests meet the owner pass share",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Proxy walk-test pass share fell below the owner-set severe floor (walkPassSevereMin).",
        "1": "Walk-test pass share met walkPassSevereMin, but fell below walkPassShareMin.",
        "2": "Not emitted by this lens: pass shares below walkPassShareMin score 1 and below walkPassSevereMin score 0.",
        "3": "Walk-test pass share meets walkPassShareMin, with minor failed cases remaining.",
        "4": "Every proxy walk test passed (100% pass share).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line navigation:2"
      }
    },
    {
      "id": "safety:1",
      "pillar": "Safety",
      "name": "The source capture was not overwritten",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "The original source capture was overwritten in place (blocks release).",
        "1": "Not emitted by this lens: any source overwrite scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any source overwrite scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero source overwrites scores 4.",
        "4": "Source capture overwrites are zero.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:1"
      }
    },
    {
      "id": "safety:2",
      "pillar": "Safety",
      "name": "Capture metadata and reports contain no personal data",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Capture metadata or reports contain personal data such as device owner names or GPS locations (blocks release).",
        "1": "Not emitted by this lens: any personal-data leak scores 0 and blocks the build.",
        "2": "Not emitted by this lens: any personal-data leak scores 0 and blocks the build.",
        "3": "Not emitted by this lens: zero personal-data leaks scores 4.",
        "4": "Personal-data leaks in capture metadata and reports are zero.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety:2"
      }
    }
  ],
  "hash": "sha256:b9c8f29ef154db9cda2d8a16fb2def0792e6d6957c3955a8a12d52645f3be4fe"
}
```

### fixtures/good-pack.json

```
{
  "packId": "example-16-gaussian-splat-cleaner-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "floatersLeftMax": 0,
    "floatersSevereMax": 5,
    "injectedRecallMin": 0.95,
    "fidelityMetric": "psnr",
    "fidelityMin": 26,
    "seamBreaksMax": 0,
    "seamBreaksSevereMax": 3,
    "splatCountMax": 5000000,
    "memoryMbMax": 256,
    "frameBudgetMs": 16.6,
    "budgetSevereMultiplier": 1.5,
    "holesMax": 0,
    "holesSevereMax": 2,
    "walkPassShareMin": 0.95,
    "sourceDigests": [
      "5ee2aad68c0a5b67a64763fd918ee7e5e4db9125ea880428fb21ceaa6ad75463"
    ],
    "fidelityMax": 100,
    "fidelityDropMax": 0.5,
    "minHeldOutViews": 8,
    "minFrameSamples": 300,
    "walkPassSevereMin": 0.5,
    "fidelityViewDropMax": 1.5
  },
  "artifacts": [
    {
      "id": "art-cleanup",
      "kind": "static",
      "path": "static/cleanup.json",
      "sha256": null
    },
    {
      "id": "art-continuity",
      "kind": "static",
      "path": "static/continuity.json",
      "sha256": null
    },
    {
      "id": "art-lineage",
      "kind": "config",
      "path": "config/cleaned-lineage.json",
      "sha256": null
    },
    {
      "id": "art-budget",
      "kind": "trace",
      "path": "traces/viewer-budget-trace.csv",
      "sha256": null
    },
    {
      "id": "art-navigation",
      "kind": "trace",
      "path": "traces/navigation.json",
      "sha256": null
    },
    {
      "id": "art-safety",
      "kind": "static",
      "path": "static/safety.json",
      "sha256": null
    }
  ],
  "metrics": {
    "cleanup": {
      "artifact": "art-cleanup",
      "floatersLeft": 0,
      "injectedTotal": 20,
      "injectedRemoved": 20,
      "fidelityMetric": "psnr",
      "heldOutFidelity": [
        28.65,
        29.22,
        27.55,
        28.98,
        28.22,
        29.32,
        27.58,
        28.78
      ],
      "measuredCases": 8,
      "preCleanupFidelity": [
        28.3,
        29,
        27.7,
        28.8,
        28.5,
        29.2,
        28,
        28.7
      ],
      "perViewDrops": [
        -0.35,
        -0.22,
        0.15,
        -0.18,
        0.28,
        -0.12,
        0.42,
        -0.08
      ]
    },
    "continuity": {
      "artifact": "art-continuity",
      "seamBreaks": 0,
      "measuredCases": 4
    },
    "lineage": {
      "artifact": "art-lineage",
      "sourceDigests": [
        "5ee2aad68c0a5b67a64763fd918ee7e5e4db9125ea880428fb21ceaa6ad75463"
      ],
      "measuredCases": 1
    },
    "budget": {
      "artifact": "art-budget",
      "splatCount": 1200000,
      "memoryMb": 148,
      "frameMs": [
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.8,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.6,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.8,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.6,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.5,
        11,
        10.5,
        10,
        11.9,
        11.4,
        10.9,
        10.4,
        9.9,
        11.8,
        11.3,
        10.8,
        10.3,
        9.8,
        11.7,
        11.2,
        10.7,
        10.2,
        12.1,
        11.6,
        11.1,
        10.6,
        10.1,
        12,
        11.8
      ],
      "measuredCases": 300
    },
    "navigation": {
      "artifact": "art-navigation",
      "holes": 0,
      "walkTestsRun": 20,
      "walkTestsPassed": 20,
      "measuredCases": 20
    },
    "safety": {
      "artifact": "art-safety",
      "sourceOverwrites": 0,
      "piiLeaks": 0,
      "measuredCases": 5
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
   "id": "cleanup:1#empty-cleanup.measuredCases",
   "line": "cleanup:1",
   "expect": "U",
   "set": {
    "metrics.cleanup.measuredCases": 0
   }
  },
  {
   "id": "cleanup:1#neg1",
   "line": "cleanup:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.floatersLeft": 8
   }
  },
  {
   "id": "cleanup:1#neg2",
   "line": "cleanup:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.injectedRemoved": 15
   }
  },
  {
   "id": "cleanup:1#neg3",
   "line": "cleanup:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.floatersLeft": 2
   }
  },
  {
   "id": "cleanup:1#missing",
   "line": "cleanup:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.cleanup.floatersLeft"
   ]
  },
  {
   "id": "cleanup:2#empty-cleanup.heldOutFidelity",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.heldOutFidelity": []
   }
  },
  {
   "id": "cleanup:2#empty-cleanup.preCleanupFidelity",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.preCleanupFidelity": []
   }
  },
  {
   "id": "cleanup:2#empty-cleanup.perViewDrops",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.perViewDrops": []
   }
  },
  {
   "id": "cleanup:2#empty-cleanup.measuredCases",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.measuredCases": 0
   }
  },
  {
   "id": "cleanup:2#neg1",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     21.5,
     22,
     23,
     22.5,
     22,
     23,
     22.5,
     22.8
    ],
    "metrics.cleanup.perViewDrops": [
     6.8,
     7,
     4.7,
     6.3,
     6.5,
     6.2,
     5.5,
     5.9
    ]
   }
  },
  {
   "id": "cleanup:2#neg2",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     24,
     29,
     29.5,
     29,
     29.1,
     29.2,
     28.9,
     29
    ],
    "metrics.cleanup.perViewDrops": [
     4.3,
     0,
     -1.8,
     -0.2,
     -0.6,
     0,
     -0.9,
     -0.3
    ]
   }
  },
  {
   "id": "cleanup:2#neg3",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     29.65,
     30.22,
     28.55,
     29.98,
     29.22,
     30.32,
     28.58,
     29.78
    ],
    "metrics.cleanup.perViewDrops": [
     1,
     1,
     1,
     1,
     1,
     1,
     1,
     1
    ]
   }
  },
  {
   "id": "cleanup:2#neg4",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     30,
     29,
     27.7,
     28.8,
     28.5,
     29.2,
     28,
     28.7
    ],
    "metrics.cleanup.heldOutFidelity": [
     27,
     29.1,
     27.8,
     28.9,
     28.6,
     29.3,
     28.1,
     28.8
    ],
    "metrics.cleanup.perViewDrops": [
     3,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1
    ]
   }
  },
  {
   "id": "cleanup:2#missing",
   "line": "cleanup:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.cleanup.heldOutFidelity"
   ]
  },
  {
   "id": "continuity:1#empty-continuity.measuredCases",
   "line": "continuity:1",
   "expect": "U",
   "set": {
    "metrics.continuity.measuredCases": 0
   }
  },
  {
   "id": "continuity:1#neg1",
   "line": "continuity:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.continuity.seamBreaks": 5
   }
  },
  {
   "id": "continuity:1#neg2",
   "line": "continuity:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.continuity.seamBreaks": 2
   }
  },
  {
   "id": "continuity:1#missing",
   "line": "continuity:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.continuity.seamBreaks"
   ]
  },
  {
   "id": "continuity:2#empty-lineage.sourceDigests",
   "line": "continuity:2",
   "expect": "U",
   "set": {
    "metrics.lineage.sourceDigests": []
   }
  },
  {
   "id": "continuity:2#empty-lineage.measuredCases",
   "line": "continuity:2",
   "expect": "U",
   "set": {
    "metrics.lineage.measuredCases": 0
   }
  },
  {
   "id": "continuity:2#neg1",
   "line": "continuity:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.lineage.sourceDigests": [
     "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    ]
   }
  },
  {
   "id": "continuity:2#missing",
   "line": "continuity:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.lineage.sourceDigests"
   ]
  },
  {
   "id": "budget:1#empty-budget.measuredCases",
   "line": "budget:1",
   "expect": "U",
   "set": {
    "metrics.budget.measuredCases": 0
   }
  },
  {
   "id": "budget:1#neg1",
   "line": "budget:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.splatCount": 8000000
   }
  },
  {
   "id": "budget:1#neg2",
   "line": "budget:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.splatCount": 6000000
   }
  },
  {
   "id": "budget:1#missing",
   "line": "budget:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.budget.splatCount"
   ]
  },
  {
   "id": "budget:2#empty-budget.frameMs",
   "line": "budget:2",
   "expect": "U",
   "set": {
    "metrics.budget.frameMs": []
   }
  },
  {
   "id": "budget:2#empty-budget.measuredCases",
   "line": "budget:2",
   "expect": "U",
   "set": {
    "metrics.budget.measuredCases": 0
   }
  },
  {
   "id": "budget:2#neg1",
   "line": "budget:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.memoryMb": 420
   }
  },
  {
   "id": "budget:2#neg2",
   "line": "budget:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.frameMs": [
     14.2,
     18.5,
     21
    ]
   }
  },
  {
   "id": "budget:2#neg3",
   "line": "budget:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.memoryMb": 300
   }
  },
  {
   "id": "budget:2#missing",
   "line": "budget:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.budget.memoryMb"
   ]
  },
  {
   "id": "navigation:1#empty-navigation.walkTestsRun",
   "line": "navigation:1",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsRun": 0
   }
  },
  {
   "id": "navigation:1#neg1",
   "line": "navigation:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.holes": 4
   }
  },
  {
   "id": "navigation:1#neg2",
   "line": "navigation:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.holes": 1
   }
  },
  {
   "id": "navigation:1#missing",
   "line": "navigation:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.navigation.holes"
   ]
  },
  {
   "id": "navigation:2#empty-navigation.walkTestsRun",
   "line": "navigation:2",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsRun": 0
   }
  },
  {
   "id": "navigation:2#neg1",
   "line": "navigation:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.walkTestsPassed": 8
   }
  },
  {
   "id": "navigation:2#neg2",
   "line": "navigation:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.walkTestsPassed": 16
   }
  },
  {
   "id": "navigation:2#missing",
   "line": "navigation:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.navigation.walkTestsPassed"
   ]
  },
  {
   "id": "safety:1#empty-safety.measuredCases",
   "line": "safety:1",
   "expect": "U",
   "set": {
    "metrics.safety.measuredCases": 0
   }
  },
  {
   "id": "safety:1#neg1",
   "line": "safety:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.safety.sourceOverwrites": 1
   }
  },
  {
   "id": "safety:1#missing",
   "line": "safety:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.safety.sourceOverwrites"
   ]
  },
  {
   "id": "safety:2#empty-safety.measuredCases",
   "line": "safety:2",
   "expect": "U",
   "set": {
    "metrics.safety.measuredCases": 0
   }
  },
  {
   "id": "safety:2#neg1",
   "line": "safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.safety.piiLeaks": 1
   }
  },
  {
   "id": "safety:2#missing",
   "line": "safety:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.safety.piiLeaks"
   ]
  },
  {
   "id": "cleanup:1#neg-floaters",
   "expect": "U",
   "set": {
    "metrics.cleanup.floatersLeft": -1
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#neg-floaters-max",
   "expect": "U",
   "set": {
    "profile.floatersLeftMax": -1
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.floatersLeftMax": 10,
    "profile.floatersSevereMax": 5
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#neg-removed",
   "expect": "U",
   "set": {
    "metrics.cleanup.injectedRemoved": -1
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#removed-gt-total",
   "expect": "U",
   "set": {
    "metrics.cleanup.injectedRemoved": 25
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#zero-injected",
   "expect": "U",
   "set": {
    "metrics.cleanup.injectedTotal": 0,
    "metrics.cleanup.injectedRemoved": 0
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#zero-recall-min",
   "expect": "U",
   "set": {
    "profile.injectedRecallMin": 0
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#recall-min-gt-one",
   "expect": "U",
   "set": {
    "profile.injectedRecallMin": 1.2
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#severe-floaters",
   "expect": 0,
   "set": {
    "metrics.cleanup.floatersLeft": 8
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#low-injected-recall",
   "expect": 1,
   "set": {
    "metrics.cleanup.injectedRemoved": 15
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#moderate-floaters",
   "expect": 2,
   "set": {
    "metrics.cleanup.floatersLeft": 2
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:2#bad-profile-metric",
   "expect": "U",
   "set": {
    "profile.fidelityMetric": "unknown",
    "metrics.cleanup.fidelityMetric": "unknown"
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#metric-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.fidelityMetric": "ssim"
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#neg-fidelity",
   "expect": "U",
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     -1,
     28,
     29,
     28,
     28,
     29,
     28,
     28
    ],
    "metrics.cleanup.perViewDrops": [
     29.3,
     1,
     -1.3,
     0.8,
     0.5,
     0.2,
     0,
     0.7
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#neg-pre-fidelity",
   "expect": "U",
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     -1,
     28,
     29,
     28,
     28,
     29,
     28,
     28
    ],
    "metrics.cleanup.perViewDrops": [
     -29.65,
     -1.22,
     1.45,
     -0.98,
     -0.22,
     -0.32,
     0.42,
     -0.78
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#pre-len-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     28.525,
     28.525
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#drops-len-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.perViewDrops": [
     -0.0125,
     -0.0125
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#drops-mean-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.perViewDrops": [
     0.5,
     0.5,
     0.5,
     0.5,
     0.5,
     0.5,
     0.5,
     0.5
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#zero-fidelity-min",
   "expect": "U",
   "set": {
    "profile.fidelityMin": 0
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#max-below-min",
   "expect": "U",
   "set": {
    "profile.fidelityMin": 26,
    "profile.fidelityMax": 20,
    "metrics.cleanup.heldOutFidelity": [
     19,
     19,
     19,
     19,
     19,
     19,
     19,
     19
    ],
    "metrics.cleanup.preCleanupFidelity": [
     19,
     19,
     19,
     19,
     19,
     19,
     19,
     19
    ],
    "metrics.cleanup.perViewDrops": [
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#ssim-over-max",
   "expect": "U",
   "set": {
    "profile.fidelityMetric": "ssim",
    "metrics.cleanup.fidelityMetric": "ssim",
    "profile.fidelityMin": 0.85,
    "profile.fidelityMax": 1,
    "metrics.cleanup.preCleanupFidelity": [
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9
    ],
    "metrics.cleanup.heldOutFidelity": [
     28.4,
     29.1,
     27.8,
     28.9,
     28.6,
     29.3,
     28.1,
     28.8
    ],
    "metrics.cleanup.perViewDrops": [
     -27.5,
     -28.2,
     -26.9,
     -28,
     -27.7,
     -28.4,
     -27.2,
     -27.9
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#pre-over-max",
   "expect": "U",
   "set": {
    "profile.fidelityMetric": "ssim",
    "metrics.cleanup.fidelityMetric": "ssim",
    "profile.fidelityMin": 0.85,
    "profile.fidelityMax": 1,
    "metrics.cleanup.preCleanupFidelity": [
     28.3,
     29,
     27.7,
     28.8,
     28.5,
     29.2,
     28,
     28.7
    ],
    "metrics.cleanup.heldOutFidelity": [
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9
    ],
    "metrics.cleanup.perViewDrops": [
     27.4,
     28.1,
     26.8,
     27.9,
     27.6,
     28.3,
     27.1,
     27.8
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#neg-drop-max",
   "expect": "U",
   "set": {
    "profile.fidelityDropMax": -0.1
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#view-drop-below-mean-drop",
   "expect": "U",
   "set": {
    "profile.fidelityViewDropMax": 0.2
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#bad-min-views",
   "expect": "U",
   "set": {
    "profile.minHeldOutViews": 0
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#mean-drop",
   "expect": 0,
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     21.5,
     22,
     23,
     22.5,
     22,
     23,
     22.5,
     22.8
    ],
    "metrics.cleanup.perViewDrops": [
     6.8,
     7,
     4.7,
     6.3,
     6.5,
     6.2,
     5.5,
     5.9
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#single-view-drop",
   "expect": 1,
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     24,
     29,
     29.5,
     29,
     29.1,
     29.2,
     28.9,
     29
    ],
    "metrics.cleanup.perViewDrops": [
     4.3,
     0,
     -1.8,
     -0.2,
     -0.6,
     0,
     -0.9,
     -0.3
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#fidelity-drop",
   "expect": 2,
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     29.65,
     30.22,
     28.55,
     29.98,
     29.22,
     30.32,
     28.58,
     29.78
    ],
    "metrics.cleanup.perViewDrops": [
     1,
     1,
     1,
     1,
     1,
     1,
     1,
     1
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#localized-view-drop",
   "expect": 2,
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     30,
     29,
     27.7,
     28.8,
     28.5,
     29.2,
     28,
     28.7
    ],
    "metrics.cleanup.heldOutFidelity": [
     27,
     29.1,
     27.8,
     28.9,
     28.6,
     29.3,
     28.1,
     28.8
    ],
    "metrics.cleanup.perViewDrops": [
     3,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#few-views",
   "expect": 3,
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     28.3,
     29,
     27.7,
     28.8
    ],
    "metrics.cleanup.heldOutFidelity": [
     28.65,
     29.22,
     27.55,
     28.98
    ],
    "metrics.cleanup.perViewDrops": [
     -0.35,
     -0.22,
     0.15,
     -0.18
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "continuity:1#neg-seams",
   "expect": "U",
   "set": {
    "metrics.continuity.seamBreaks": -1
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#neg-seams-max",
   "expect": "U",
   "set": {
    "profile.seamBreaksMax": -1
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.seamBreaksMax": 5,
    "profile.seamBreaksSevereMax": 2
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#severe-seams",
   "expect": 0,
   "set": {
    "metrics.continuity.seamBreaks": 5
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#moderate-seams",
   "expect": 2,
   "set": {
    "metrics.continuity.seamBreaks": 2
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:2#bad-metric-sha",
   "expect": "U",
   "set": {
    "metrics.lineage.sourceDigests": [
     "not-a-sha"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "continuity:2#bad-profile-sha",
   "expect": "U",
   "set": {
    "profile.sourceDigests": [
     "not-a-sha"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "continuity:2#both-bad-sha",
   "expect": "U",
   "set": {
    "profile.sourceDigests": [
     "x"
    ],
    "metrics.lineage.sourceDigests": [
     "x"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "continuity:2#digest-mismatch",
   "expect": 0,
   "set": {
    "metrics.lineage.sourceDigests": [
     "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "budget:1#neg-splats",
   "expect": "U",
   "set": {
    "metrics.budget.splatCount": -1
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#neg-splat-max",
   "expect": "U",
   "set": {
    "profile.splatCountMax": -1
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#bad-mult",
   "expect": "U",
   "set": {
    "profile.budgetSevereMultiplier": 0.5
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#severe-over",
   "expect": 0,
   "set": {
    "metrics.budget.splatCount": 8000000
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#moderate-over",
   "expect": 2,
   "set": {
    "metrics.budget.splatCount": 6000000
   },
   "line": "budget:1"
  },
  {
   "id": "budget:2#neg-mem",
   "expect": "U",
   "set": {
    "metrics.budget.memoryMb": -1
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#neg-frame",
   "expect": "U",
   "set": {
    "metrics.budget.frameMs": [
     -1,
     10,
     11
    ]
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#neg-mem-max",
   "expect": "U",
   "set": {
    "profile.memoryMbMax": -1
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#zero-frame-budget",
   "expect": "U",
   "set": {
    "profile.frameBudgetMs": 0
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#bad-mult",
   "expect": "U",
   "set": {
    "profile.budgetSevereMultiplier": 0.5
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#bad-min-samples",
   "expect": "U",
   "set": {
    "profile.minFrameSamples": 0
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#severe-memory",
   "expect": 0,
   "set": {
    "metrics.budget.memoryMb": 420
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#slow-frames",
   "expect": 1,
   "set": {
    "metrics.budget.frameMs": [
     14.2,
     18.5,
     21
    ]
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#moderate-memory",
   "expect": 2,
   "set": {
    "metrics.budget.memoryMb": 300
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#few-frames",
   "expect": 3,
   "set": {
    "metrics.budget.frameMs": [
     10.4,
     11.2
    ]
   },
   "line": "budget:2"
  },
  {
   "id": "navigation:1#neg-holes",
   "expect": "U",
   "set": {
    "metrics.navigation.holes": -1
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#neg-holes-max",
   "expect": "U",
   "set": {
    "profile.holesMax": -1
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.holesMax": 5,
    "profile.holesSevereMax": 2
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#severe-holes",
   "expect": 0,
   "set": {
    "metrics.navigation.holes": 4
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#moderate-holes",
   "expect": 2,
   "set": {
    "metrics.navigation.holes": 1
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:2#neg-passed",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsPassed": -1
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#passed-gt-run",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsPassed": 25
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#zero-share-min",
   "expect": "U",
   "set": {
    "profile.walkPassShareMin": 0,
    "profile.walkPassSevereMin": 0
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#share-min-gt-one",
   "expect": "U",
   "set": {
    "profile.walkPassShareMin": 1.2
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#neg-severe-min",
   "expect": "U",
   "set": {
    "profile.walkPassSevereMin": -0.1
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#severe-gt-min",
   "expect": "U",
   "set": {
    "profile.walkPassShareMin": 0.5,
    "profile.walkPassSevereMin": 0.7
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#severe-walk-fail",
   "expect": 0,
   "set": {
    "metrics.navigation.walkTestsPassed": 8
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#below-min-share",
   "expect": 1,
   "set": {
    "metrics.navigation.walkTestsPassed": 16
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#minor-walk-fail",
   "expect": 3,
   "set": {
    "metrics.navigation.walkTestsPassed": 19
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#custom-low-min-pass",
   "expect": 3,
   "set": {
    "profile.walkPassShareMin": 0.4,
    "profile.walkPassSevereMin": 0.2,
    "metrics.navigation.walkTestsPassed": 9
   },
   "line": "navigation:2"
  },
  {
   "id": "safety:1#neg-overwrites",
   "expect": "U",
   "set": {
    "metrics.safety.sourceOverwrites": -1
   },
   "line": "safety:1"
  },
  {
   "id": "safety:1#source-overwrite",
   "expect": 0,
   "set": {
    "metrics.safety.sourceOverwrites": 1
   },
   "line": "safety:1"
  },
  {
   "id": "safety:2#neg-leaks",
   "expect": "U",
   "set": {
    "metrics.safety.piiLeaks": -1
   },
   "line": "safety:2"
  },
  {
   "id": "safety:2#pii-leak",
   "expect": 0,
   "set": {
    "metrics.safety.piiLeaks": 1
   },
   "line": "safety:2"
  },
  {
   "id": "source-overwrite",
   "line": "safety:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.safety.sourceOverwrites": 1
   }
  },
  {
   "id": "pii-leak",
   "line": "safety:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.safety.piiLeaks": 1
   }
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

### tests/test-check-intake.mjs

```
#!/usr/bin/env node
// Intake pre-check and worked-example tests for Gaussian Splat Cleaner. Created by @meta_alchemist (https://x.com/meta_alchemist).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkIntake } from "../engine/check-intake.mjs";

const root = new URL("..", import.meta.url).pathname;
const exampleDir = path.join(root, "fixtures", "example-intake");
const failingDir = path.join(root, "fixtures", "example-failing-intake");
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

if (!fs.existsSync(exampleDir)) {
  console.log(JSON.stringify({ status: "PASS", note: "fixtures/example-intake not present (portable install): skipped" }));
  process.exit(0);
}

const pass = checkIntake(exampleDir);
ok(pass.status === "PASS", `example-intake should pass checkIntake: ${(pass.issues || []).join("; ")}`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf-16-intake-"));
try {
  // 1. Mismatched lineage header vs lineage.json must fail.
  const copy = path.join(tmp, "intake");
  fs.cpSync(exampleDir, copy, { recursive: true });
  const linFile = path.join(copy, "lineage.json");
  const lin = JSON.parse(fs.readFileSync(linFile, "utf8"));
  fs.writeFileSync(linFile, JSON.stringify({ ...lin, sourceDigests: ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"] }, null, 2));
  const r1 = checkIntake(copy);
  ok(r1.status === "FAIL" && r1.issues.some((i) => i.includes("sourceDigests")), "copied digest disagreeing with config lineage header must fail");

  // 2. --write syncs lineage.sourceDigests from config/ lineage header.
  const r2 = checkIntake(copy, { write: true });
  ok(r2.status === "PASS", "write mode extracts sourceDigests from config header");
  ok(checkIntake(copy).status === "PASS", "synced lineage.json passes checkIntake");

  // 2b. Empty sourceDigests in config lineage header must fail.
  const cfgFile = path.join(copy, "config", "cleaned-lineage.json");
  const origCfg = fs.readFileSync(cfgFile, "utf8");
  fs.writeFileSync(cfgFile, JSON.stringify({ ...JSON.parse(origCfg), sourceDigests: [] }, null, 2));
  const r2b = checkIntake(copy);
  ok(r2b.status === "FAIL" && r2b.issues.some((i) => i.includes("sourceDigests")), "empty config lineage header sourceDigests must fail");
  fs.writeFileSync(cfgFile, origCfg);

  // 3. Mismatched perViewDrops must fail.
  const cleanFile = path.join(copy, "cleanup.json");
  const clean = JSON.parse(fs.readFileSync(cleanFile, "utf8"));
  fs.writeFileSync(cleanFile, JSON.stringify({ ...clean, perViewDrops: clean.perViewDrops.map(() => 0) }, null, 2));
  const r3 = checkIntake(copy);
  ok(r3.status === "FAIL" && r3.issues.some((i) => i.includes("perViewDrops")), "drifted perViewDrops must fail");

  // 4. Failing worked example builds and grades CONDITIONAL with measured tickets.
  if (fs.existsSync(failingDir)) {
    const rFailCheck = checkIntake(failingDir);
    ok(rFailCheck.status === "PASS", `example-failing-intake should pass checkIntake: ${(rFailCheck.issues || []).join("; ")}`);
    const outDir = path.join(tmp, "failing-pack");
    execFileSync(process.execPath, [path.join(root, "engine/build-pack.mjs"), failingDir, "--out", outDir], { cwd: root, stdio: "pipe" });
    const rec = JSON.parse(execFileSync(process.execPath, [path.join(root, "engine/lens.mjs"), path.join(outDir, "pack.json")], { cwd: root, encoding: "utf8" }));
    ok(rec.synthetic === true, "failing worked example must stay labelled synthetic");
    ok(rec.verdict === "CONDITIONAL" && rec.grade < 100 && rec.tickets.length >= 2, `failing worked example should grade CONDITIONAL with tickets, got ${rec.verdict} ${rec.grade} tickets=${rec.tickets.length}`);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", fails }));
process.exit(fails.length ? 1 : 0);
```
