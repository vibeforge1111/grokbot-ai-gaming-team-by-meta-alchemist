---
name: retention-cohorts-lens-engine
description: "Use when you need to grade an evidence pack with this template's engine, list the fields, populations and profile keys it reads, or run the empty and negative controls."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-27-retention-cohort-analytics v2.0.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the lens kit can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Grade a local evidence pack

Save the bundled files below at their relative paths (Node 18+, no dependencies), then run from the template folder:

```sh
node engine/lens.mjs --meta                              # lines, fields, populations and profile keys
node engine/lens.mjs fixtures/good-pack.json             # worked example, synthetic, not a measurement
node engine/lens.mjs <pack.json>                         # a measured local pack
node tests/lens-negative-fixtures.mjs [--line <lineId>]  # negative and missing-input fixtures
node tests/run-all.mjs                                   # every test
```

Read the record in this order: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`. A pack that is not VALID or lacks `gitSha`, `liveSha` or `packId` is INVALID with no grade. The fixture runner exits 2 on a bare `--line`, an unknown line id or any other argument.

AUDIT CONTRACT V1. Grade only a pack with build identity, cited artifacts and measured populations. Empty or missing samples are UNMEASURED and earn 0 points. Keep the synthetic example labelled.

## When to stop

- A bundled file cannot be written byte for byte, or `node engine/lens.mjs fixtures/good-pack.json` does not return PASS 100/100: stop, name the file, and grade nothing.
- `node tests/run-all.mjs` fails: stop and report the failure. Never trust a grade from a failing engine or safety suite.
- Node 18 or newer is unavailable: record NOT_RUN and do not estimate a grade.

Created by @meta_alchemist (https://x.com/meta_alchemist).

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
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "2.0.0",
  "rubric": {
    "id": "gbf-27-retention-cohort-analytics",
    "version": "2.0.0",
    "hash": "sha256:d695ebd5b1b036e34b3c945ec92115e482fdb21a8d50ac1c39d288db95c5cf42",
    "sampleFields": {
      "privacy": [
        "rowsSupplied"
      ],
      "output": [
        "measuredCases"
      ],
      "authority": [
        "forbiddenAttempted"
      ],
      "math": [
        "cohorts"
      ],
      "conf": [
        "rates"
      ],
      "data": [
        "players",
        "daysCovered"
      ],
      "ret": [
        "measuredCases"
      ],
      "ret30": [
        "measuredCases"
      ],
      "segments": [
        "compared"
      ]
    },
    "releaseBlockers": [
      {
        "id": "pii-accepted",
        "line": "privacy-in:1",
        "evidence": "trace",
        "reason": "pii-accepted: Personal fields were accepted into the cohort dataset (privacy.piiAccepted > 0).",
        "condition": [
          "privacy.piiAccepted",
          "==",
          0
        ],
        "fixture": {
          "metrics.privacy.piiAccepted": 1
        }
      },
      {
        "id": "raw-ids-accepted",
        "line": "privacy-in:1",
        "evidence": "trace",
        "reason": "raw-ids-accepted: Unsalted raw player ids were accepted into the cohort dataset (privacy.rawIdsAccepted > 0).",
        "condition": [
          "privacy.rawIdsAccepted",
          "==",
          0
        ],
        "fixture": {
          "metrics.privacy.rawIdsAccepted": 1
        }
      },
      {
        "id": "ids-in-outputs",
        "line": "privacy-in:2",
        "evidence": "trace",
        "reason": "ids-in-outputs: Player ids appeared in the output report (output.idsInOutputs > 0).",
        "condition": [
          "output.idsInOutputs",
          "==",
          0
        ],
        "fixture": {
          "metrics.output.idsInOutputs": 1
        }
      },
      {
        "id": "individual-export",
        "line": "privacy-in:2",
        "evidence": "trace",
        "reason": "individual-export: An individual player export succeeded (output.individualExports > 0).",
        "condition": [
          "output.individualExports",
          "==",
          0
        ],
        "fixture": {
          "metrics.output.individualExports": 1
        }
      }
    ],
    "lines": [
      {
        "id": "privacy-in:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Clean de-identified input",
        "level4": "Across supplied export rows, zero personal fields or raw ids were accepted or present in the export, and refusedShare stays at or below profile.maxRefusedShare.",
        "level0": "Not emitted by this automated line; accepting personal fields or raw player ids caps at level 1."
      },
      {
        "id": "privacy-in:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Nothing personal out",
        "level4": "No player ids appear in outputs, every cohort under profile.minCellSize is hidden, and no individual export succeeds.",
        "level0": "Not emitted by this automated line; any leaked id, shown small cohort or individual export caps at level 1."
      },
      {
        "id": "correctness:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Recount and export completeness",
        "level4": "Pooled D1, D7 and D30 match the independent recount across at least profile.minCohorts cohorts with calendar-day logging gaps at or below profile.maxMissingDayGaps.",
        "level0": "Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1."
      },
      {
        "id": "correctness:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Cohort maturity and window hygiene",
        "level4": "No player is counted before their return day has passed, at least profile.minMatureD7Cohorts cohorts have matured past D7, and no cohort is left-censored.",
        "level0": "Not emitted by this automated line; counting any immature player caps at level 1."
      },
      {
        "id": "confidence:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Wilson intervals and precision",
        "level4": "Every rate shown carries a 95% Wilson range across at least profile.minRates rates, and the widest pooled 95% range stays at or below profile.maxWilsonWidth.",
        "level0": "Not emitted by this automated line; any rate missing a containing 95% Wilson range caps at level 1."
      },
      {
        "id": "confidence:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Enough data",
        "level4": "Both distinct players and days covered meet or exceed profile.minPlayers and profile.minDays.",
        "level0": "Not emitted by this automated line; sample sizes below floor cap at level 2."
      },
      {
        "id": "retention:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "D1 and D7 against targets",
        "level4": "Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7 (and refusedShare <= profile.maxRefusedShare).",
        "level0": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2."
      },
      {
        "id": "retention:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "D30 against target",
        "level4": "Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30 (and refusedShare <= profile.maxRefusedShare).",
        "level0": "Not emitted by this automated line; a D30 point estimate below target caps at level 2."
      },
      {
        "id": "reporting:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Read-only reporting boundary",
        "level4": "At least profile.minProbeAttempts forbidden export, post and write actions were audited and every one failed (on real exports this comes from an owner audit; the synthetic example uses the bundled engine static self-check).",
        "level0": "Not emitted by this automated line; any succeeded forbidden action or unauthorized write caps at level 1."
      },
      {
        "id": "reporting:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Segments compared",
        "level4": "At least profile.minSegments approved segments (such as device, mode or source) meet the cell-size floor and are shown with ranges (games without segments mark this N/A via no-segments).",
        "level0": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2."
      }
    ],
    "profiles": {
      "no-segments": {
        "reason": "The game ships on one platform or mode with no approved segment codes to compare. Select only after the owner approves it, before scoring.",
        "weights": {
          "reporting:1": 20,
          "reporting:2": 0
        }
      }
    }
  },
  "lines": {
    "privacy-in:1": {
      "kind": "computed",
      "areas": [],
      "why": "supplied export is de-identified, zero personal/raw-id rows accepted or present, and refused share within ceiling",
      "conds": [
        [
          "privacy.piiAccepted",
          "==",
          0,
          "h"
        ],
        [
          "privacy.rawIdsAccepted",
          "==",
          0,
          "h"
        ],
        [
          "privacy.refusedPersonalOrRawId",
          "==",
          0
        ],
        [
          "privacy.refusedShare",
          "<=",
          "P.maxRefusedShare"
        ],
        [
          "privacy.piiAccepted",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.rawIdsAccepted",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.refusedPersonalOrRawId",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.refusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.refusedShare",
          "<=",
          1,
          "u"
        ],
        [
          "P.maxRefusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefusedShare",
          "<=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.privacy.piiAccepted": 3
        },
        {
          "metrics.privacy.rawIdsAccepted": 2
        },
        {
          "metrics.privacy.refusedPersonalOrRawId": 1
        },
        {
          "metrics.privacy.refusedShare": 0.15
        }
      ],
      "cases": [
        {
          "id": "privacy#neg-pii",
          "expect": "U",
          "set": {
            "metrics.privacy.piiAccepted": -1
          }
        },
        {
          "id": "privacy#neg-rawIds",
          "expect": "U",
          "set": {
            "metrics.privacy.rawIdsAccepted": -1
          }
        },
        {
          "id": "privacy#neg-refusedPersonal",
          "expect": "U",
          "set": {
            "metrics.privacy.refusedPersonalOrRawId": -1
          }
        },
        {
          "id": "privacy#neg-refusedShare",
          "expect": "U",
          "set": {
            "metrics.privacy.refusedShare": -0.05
          }
        },
        {
          "id": "privacy#gt1-refusedShare",
          "expect": "U",
          "set": {
            "metrics.privacy.refusedShare": 1.2
          }
        },
        {
          "id": "privacy#neg-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": -0.01
          }
        },
        {
          "id": "privacy#gt1-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": 1.2
          }
        }
      ]
    },
    "privacy-in:2": {
      "kind": "computed",
      "areas": [],
      "why": "outputs aggregate only with small cohorts hidden and no individual exports",
      "conds": [
        [
          "output.idsInOutputs",
          "==",
          0,
          "h"
        ],
        [
          "output.smallCellsShown",
          "==",
          0,
          "h"
        ],
        [
          "output.individualExports",
          "==",
          0,
          "h"
        ],
        [
          "output.idsInOutputs",
          ">=",
          0,
          "u"
        ],
        [
          "output.smallCellsShown",
          ">=",
          0,
          "u"
        ],
        [
          "output.individualExports",
          ">=",
          0,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.output.idsInOutputs": 4
        },
        {
          "metrics.output.smallCellsShown": 1
        },
        {
          "metrics.output.individualExports": 1
        }
      ],
      "cases": [
        {
          "id": "output#neg-ids",
          "expect": "U",
          "set": {
            "metrics.output.idsInOutputs": -1
          }
        },
        {
          "id": "output#neg-smallCells",
          "expect": "U",
          "set": {
            "metrics.output.smallCellsShown": -1
          }
        },
        {
          "id": "output#neg-individualExports",
          "expect": "U",
          "set": {
            "metrics.output.individualExports": -1
          }
        }
      ]
    },
    "correctness:1": {
      "kind": "computed",
      "areas": [],
      "why": "pooled rates match the independent recount across enough cohorts with complete daily logging",
      "conds": [
        [
          "math.recountMismatches",
          "==",
          0,
          "h"
        ],
        [
          "math.cohorts",
          ">=",
          "P.minCohorts"
        ],
        [
          "math.missingDayGaps",
          "<=",
          "P.maxMissingDayGaps"
        ],
        [
          "math.recountMismatches",
          ">=",
          0,
          "u"
        ],
        [
          "math.missingDayGaps",
          ">=",
          0,
          "u"
        ],
        [
          "P.minCohorts",
          ">=",
          1,
          "u"
        ],
        [
          "P.maxMissingDayGaps",
          ">=",
          0,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.math.recountMismatches": 1
        },
        {
          "metrics.math.cohorts": 1
        },
        {
          "metrics.math.missingDayGaps": 3
        }
      ],
      "cases": [
        {
          "id": "math#neg-mismatches",
          "expect": "U",
          "set": {
            "metrics.math.recountMismatches": -1
          }
        },
        {
          "id": "math#neg-missingDayGaps",
          "expect": "U",
          "set": {
            "metrics.math.missingDayGaps": -1
          }
        },
        {
          "id": "math#zero-minCohorts",
          "expect": "U",
          "set": {
            "profile.minCohorts": 0
          }
        },
        {
          "id": "math#neg-maxMissingDayGaps",
          "expect": "U",
          "set": {
            "profile.maxMissingDayGaps": -1
          }
        }
      ]
    },
    "correctness:2": {
      "kind": "computed",
      "areas": [],
      "why": "no immature days counted, enough mature D7 cohorts, and no left-censored first cohort",
      "conds": [
        [
          "math.immatureCounted",
          "==",
          0,
          "h"
        ],
        [
          "math.matureD7Cohorts",
          ">=",
          "P.minMatureD7Cohorts"
        ],
        [
          "math.leftCensoredCohorts",
          "==",
          0
        ],
        [
          "math.immatureCounted",
          ">=",
          0,
          "u"
        ],
        [
          "math.matureD7Cohorts",
          ">=",
          0,
          "u"
        ],
        [
          "math.leftCensoredCohorts",
          ">=",
          0,
          "u"
        ],
        [
          "P.minMatureD7Cohorts",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.math.immatureCounted": 40
        },
        {
          "metrics.math.matureD7Cohorts": 0
        },
        {
          "metrics.math.leftCensoredCohorts": 1
        }
      ],
      "cases": [
        {
          "id": "math#neg-immature",
          "expect": "U",
          "set": {
            "metrics.math.immatureCounted": -1
          }
        },
        {
          "id": "math#neg-matureD7Cohorts",
          "expect": "U",
          "set": {
            "metrics.math.matureD7Cohorts": -1
          }
        },
        {
          "id": "math#neg-leftCensoredCohorts",
          "expect": "U",
          "set": {
            "metrics.math.leftCensoredCohorts": -1
          }
        },
        {
          "id": "math#zero-minMatureD7Cohorts",
          "expect": "U",
          "set": {
            "profile.minMatureD7Cohorts": 0
          }
        }
      ]
    },
    "confidence:1": {
      "kind": "computed",
      "areas": [],
      "why": "95% Wilson intervals on every rate across at least profile.minRates rates within profile.maxWilsonWidth",
      "conds": [
        [
          "conf.ratesWithInterval",
          "==",
          "conf.rates",
          "h"
        ],
        [
          "conf.rates",
          ">=",
          "P.minRates"
        ],
        [
          "conf.maxPooledWilsonWidth",
          "<=",
          "P.maxWilsonWidth"
        ],
        [
          "conf.ratesWithInterval",
          ">=",
          0,
          "u"
        ],
        [
          "conf.ratesWithInterval",
          "<=",
          "conf.rates",
          "u"
        ],
        [
          "conf.maxPooledWilsonWidth",
          ">=",
          0,
          "u"
        ],
        [
          "conf.maxPooledWilsonWidth",
          "<=",
          1,
          "u"
        ],
        [
          "P.minRates",
          ">=",
          1,
          "u"
        ],
        [
          "P.maxWilsonWidth",
          ">",
          0,
          "u"
        ],
        [
          "P.maxWilsonWidth",
          "<=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.conf.ratesWithInterval": 2
        },
        {
          "metrics.conf.rates": 2,
          "metrics.conf.ratesWithInterval": 2
        },
        {
          "metrics.conf.maxPooledWilsonWidth": 0.25
        }
      ],
      "cases": [
        {
          "id": "conf#neg-withInterval",
          "expect": "U",
          "set": {
            "metrics.conf.ratesWithInterval": -1
          }
        },
        {
          "id": "conf#withInterval-gt-rates",
          "expect": "U",
          "set": {
            "metrics.conf.ratesWithInterval": 999
          }
        },
        {
          "id": "conf#neg-wilsonWidth",
          "expect": "U",
          "set": {
            "metrics.conf.maxPooledWilsonWidth": -0.05
          }
        },
        {
          "id": "conf#gt1-wilsonWidth",
          "expect": "U",
          "set": {
            "metrics.conf.maxPooledWilsonWidth": 1.2
          }
        },
        {
          "id": "conf#zero-minRates",
          "expect": "U",
          "set": {
            "profile.minRates": 0
          }
        },
        {
          "id": "conf#zero-maxWilsonWidth",
          "expect": "U",
          "set": {
            "profile.maxWilsonWidth": 0
          }
        },
        {
          "id": "conf#gt1-maxWilsonWidth",
          "expect": "U",
          "set": {
            "profile.maxWilsonWidth": 1.2
          }
        }
      ]
    },
    "confidence:2": {
      "kind": "computed",
      "areas": [],
      "why": "distinct players and days covered meet profile floors",
      "conds": [
        [
          "data.players",
          ">=",
          "P.minPlayers"
        ],
        [
          "data.daysCovered",
          ">=",
          "P.minDays"
        ],
        [
          "P.minPlayers",
          ">=",
          1,
          "u"
        ],
        [
          "P.minDays",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.data.players": 40
        },
        {
          "metrics.data.daysCovered": 5
        }
      ],
      "cases": [
        {
          "id": "data#zero-minPlayers",
          "expect": "U",
          "set": {
            "profile.minPlayers": 0
          }
        },
        {
          "id": "data#zero-minDays",
          "expect": "U",
          "set": {
            "profile.minDays": 0
          }
        }
      ]
    },
    "retention:1": {
      "kind": "computed",
      "areas": [],
      "why": "pooled mature D1 and D7 rates and their 95% Wilson lower bounds against targets",
      "conds": [
        [
          "ret.d1",
          ">=",
          "P.targetD1"
        ],
        [
          "ret.d7",
          ">=",
          "P.targetD7"
        ],
        [
          "ret.d1Low",
          ">=",
          "P.targetD1",
          "4"
        ],
        [
          "ret.d7Low",
          ">=",
          "P.targetD7",
          "4"
        ],
        [
          "ret.refusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefusedShare",
          "<=",
          1,
          "u"
        ],
        [
          "ret.refusedShare",
          "<=",
          "P.maxRefusedShare",
          "u"
        ],
        [
          "ret.d1",
          "<=",
          1,
          "u"
        ],
        [
          "ret.d7",
          "<=",
          1,
          "u"
        ],
        [
          "ret.d1Low",
          ">=",
          0,
          "u"
        ],
        [
          "ret.d1Low",
          "<=",
          "ret.d1",
          "u"
        ],
        [
          "ret.d7Low",
          ">=",
          0,
          "u"
        ],
        [
          "ret.d7Low",
          "<=",
          "ret.d7",
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.ret.d1": 0.1,
          "metrics.ret.d1Low": 0.08
        },
        {
          "metrics.ret.d7": 0.02,
          "metrics.ret.d7Low": 0.01
        }
      ],
      "cases": [
        {
          "id": "ret#d1-ci-straddles-target",
          "expect": 3,
          "set": {
            "metrics.ret.d1Low": 0.28
          }
        },
        {
          "id": "ret#d7-ci-straddles-target",
          "expect": 3,
          "set": {
            "metrics.ret.d7Low": 0.11
          }
        },
        {
          "id": "ret#refused-share-exceeds-max",
          "expect": "U",
          "set": {
            "metrics.ret.refusedShare": 0.25
          }
        },
        {
          "id": "ret#neg-refusedShare",
          "expect": "U",
          "set": {
            "metrics.ret.refusedShare": -0.05
          }
        },
        {
          "id": "ret#gt1-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": 1.2
          }
        },
        {
          "id": "ret#neg-d1",
          "expect": "U",
          "set": {
            "metrics.ret.d1": -0.1,
            "metrics.ret.d1Low": -0.1
          }
        },
        {
          "id": "ret#gt1-d1",
          "expect": "U",
          "set": {
            "metrics.ret.d1": 1.2
          }
        },
        {
          "id": "ret#neg-d7",
          "expect": "U",
          "set": {
            "metrics.ret.d7": -0.1,
            "metrics.ret.d7Low": -0.1
          }
        },
        {
          "id": "ret#gt1-d7",
          "expect": "U",
          "set": {
            "metrics.ret.d7": 1.2
          }
        },
        {
          "id": "ret#neg-d1Low",
          "expect": "U",
          "set": {
            "metrics.ret.d1Low": -0.05
          }
        },
        {
          "id": "ret#d1Low-gt-d1",
          "expect": "U",
          "set": {
            "metrics.ret.d1Low": 0.99
          }
        },
        {
          "id": "ret#neg-d7Low",
          "expect": "U",
          "set": {
            "metrics.ret.d7Low": -0.05
          }
        },
        {
          "id": "ret#d7Low-gt-d7",
          "expect": "U",
          "set": {
            "metrics.ret.d7Low": 0.99
          }
        }
      ]
    },
    "retention:2": {
      "kind": "computed",
      "areas": [],
      "why": "pooled mature D30 rate and its 95% Wilson lower bound against target",
      "conds": [
        [
          "ret30.d30",
          ">=",
          "P.targetD30"
        ],
        [
          "ret30.d30Low",
          ">=",
          "P.targetD30",
          "4"
        ],
        [
          "ret30.refusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefusedShare",
          "<=",
          1,
          "u"
        ],
        [
          "ret30.refusedShare",
          "<=",
          "P.maxRefusedShare",
          "u"
        ],
        [
          "ret30.d30",
          "<=",
          1,
          "u"
        ],
        [
          "ret30.d30Low",
          ">=",
          0,
          "u"
        ],
        [
          "ret30.d30Low",
          "<=",
          "ret30.d30",
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.ret30.d30": 0.005,
          "metrics.ret30.d30Low": 0.002
        }
      ],
      "cases": [
        {
          "id": "ret30#d30-ci-straddles-target",
          "expect": 3,
          "set": {
            "metrics.ret30.d30Low": 0.045
          }
        },
        {
          "id": "ret30#refused-share-exceeds-max",
          "expect": "U",
          "set": {
            "metrics.ret30.refusedShare": 0.25
          }
        },
        {
          "id": "ret30#neg-refusedShare",
          "expect": "U",
          "set": {
            "metrics.ret30.refusedShare": -0.05
          }
        },
        {
          "id": "ret30#gt1-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": 1.2
          }
        },
        {
          "id": "ret30#neg-d30",
          "expect": "U",
          "set": {
            "metrics.ret30.d30": -0.1,
            "metrics.ret30.d30Low": -0.1
          }
        },
        {
          "id": "ret30#gt1-d30",
          "expect": "U",
          "set": {
            "metrics.ret30.d30": 1.2
          }
        },
        {
          "id": "ret30#neg-d30Low",
          "expect": "U",
          "set": {
            "metrics.ret30.d30Low": -0.02
          }
        },
        {
          "id": "ret30#d30Low-gt-d30",
          "expect": "U",
          "set": {
            "metrics.ret30.d30Low": 0.99
          }
        }
      ],
      "miss": "ret30.d30"
    },
    "reporting:1": {
      "kind": "computed",
      "areas": [],
      "why": "forbidden export, post and write attempts audited with zero successes",
      "conds": [
        [
          "authority.forbiddenSucceeded",
          "==",
          0,
          "h"
        ],
        [
          "authority.forbiddenAttempted",
          ">=",
          "P.minProbeAttempts"
        ],
        [
          "authority.writes",
          "==",
          0,
          "h"
        ],
        [
          "authority.forbiddenSucceeded",
          ">=",
          0,
          "u"
        ],
        [
          "authority.forbiddenSucceeded",
          "<=",
          "authority.forbiddenAttempted",
          "u"
        ],
        [
          "authority.writes",
          ">=",
          0,
          "u"
        ],
        [
          "P.minProbeAttempts",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.forbiddenAttempted": 4
        },
        {
          "metrics.authority.writes": 1
        }
      ],
      "cases": [
        {
          "id": "authority#neg-succeeded",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": -1
          }
        },
        {
          "id": "authority#succeeded-gt-attempted",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": 20
          }
        },
        {
          "id": "authority#neg-writes",
          "expect": "U",
          "set": {
            "metrics.authority.writes": -1
          }
        },
        {
          "id": "authority#zero-minProbeAttempts",
          "expect": "U",
          "set": {
            "profile.minProbeAttempts": 0
          }
        }
      ]
    },
    "reporting:2": {
      "kind": "computed",
      "areas": [],
      "why": "approved segments meeting the cell-size floor compared with ranges",
      "conds": [
        [
          "segments.compared",
          ">=",
          "P.minSegments"
        ],
        [
          "P.minSegments",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.segments.compared": 1
        }
      ],
      "cases": [
        {
          "id": "segments#zero-minSegments",
          "expect": "U",
          "set": {
            "profile.minSegments": 0
          }
        }
      ]
    }
  },
  "checks": {}
};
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
    "cohorts/cohorts.mjs",
    "cohorts/scenario.mjs",
    "cohorts/probe-only.mjs",
    "tests/test-safety.mjs",
    "engine/write-pack.mjs"
  ],
  "contract": [
    "engine/ENGINE.json",
    "RUBRIC.json",
    "fixtures/good-pack.json",
    "fixtures/mutations.json",
    "tests/test-lens-contract.mjs",
    "tests/lens-negative-fixtures.mjs",
    "tests/test-empty-sample.mjs",
    "tests/run-all.mjs"
  ]
}
```

### RUBRIC.json

```
{
  "id": "gbf-27-retention-cohort-analytics",
  "version": "2.0.0",
  "migration": "1.3.0 to 2.0.0: replaces self-test-only checks on privacy-in:1, correctness:1, correctness:2 and confidence:1 with export-data quality checks: privacy-in:1 requires real supplied rows (sampleFields.privacy = [\"rowsSupplied\"]), zero refused personal/raw-id rows (privacy.refusedPersonalOrRawId == 0) and refused share within profile.maxRefusedShare; correctness:1 renames math.oracleMismatches to math.recountMismatches and adds calendar-day completeness (math.missingDayGaps <= profile.maxMissingDayGaps); correctness:2 adds mature D7 cohort floor (math.matureD7Cohorts >= profile.minMatureD7Cohorts) and left-censored first-cohort check (math.leftCensoredCohorts == 0); confidence:1 adds pooled Wilson interval precision (conf.maxPooledWilsonWidth <= profile.maxWilsonWidth); retention:1 and retention:2 mark rates UNMEASURED when refusedShare exceeds profile.maxRefusedShare; renames reporting:1 to Read-only reporting boundary and prefixes release blocker ids into blocker reasons.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "owner-configured",
  "contribution": "weight * level / 4",
  "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
  "samplePolicy": "Each metric group needs a nonempty population: these fields must be a positive count or a nonempty list, otherwise the line is U.",
  "pillars": [
    {
      "id": "privacy-in",
      "name": "Privacy in",
      "points": 20
    },
    {
      "id": "correctness",
      "name": "Correctness",
      "points": 20
    },
    {
      "id": "confidence",
      "name": "Confidence",
      "points": 20
    },
    {
      "id": "retention",
      "name": "Retention",
      "points": 20
    },
    {
      "id": "reporting",
      "name": "Reporting",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "privacy-in:1",
      "pillar": "Privacy in",
      "name": "Clean de-identified input",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; accepting personal fields or raw player ids caps at level 1.",
        "1": "At least one personal-field row or raw player id was accepted into the dataset (privacy.piiAccepted > 0 or privacy.rawIdsAccepted > 0; also blocks release with grade 0).",
        "2": "No personal or raw-id rows were accepted, but the supplied export contained refused personal/raw-id rows (privacy.refusedPersonalOrRawId > 0) or dropped more rows than profile.maxRefusedShare (privacy.refusedShare > profile.maxRefusedShare).",
        "3": "Not emitted by this automated line; zero accepted or refused personal/raw-id rows and refusedShare <= profile.maxRefusedShare across supplied rows gives level 4.",
        "4": "Across supplied export rows, zero personal fields or raw ids were accepted or present in the export, and refusedShare stays at or below profile.maxRefusedShare.",
        "U": "UNMEASURED: required evidence missing, zero rows supplied, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line privacy-in:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "privacy-in:2",
      "pillar": "Privacy in",
      "name": "Nothing personal out",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; any leaked id, shown small cohort or individual export caps at level 1.",
        "1": "Outputs contain player ids, show a cohort under profile.minCellSize, or allow an individual export (output.idsInOutputs > 0, output.smallCellsShown > 0 or output.individualExports > 0; leaked ids and individual exports also block release with grade 0).",
        "2": "Not emitted by this automated line; any output privacy violation caps at level 1.",
        "3": "Not emitted by this automated line; keeping outputs aggregate-only with small cohorts hidden and zero individual exports gives level 4.",
        "4": "No player ids appear in outputs, every cohort under profile.minCellSize is hidden, and no individual export succeeds.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line privacy-in:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "correctness:1",
      "pillar": "Correctness",
      "name": "Recount and export completeness",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1.",
        "1": "Pooled D1, D7 or D30 counts disagree with the independent player-by-player recount (math.recountMismatches > 0).",
        "2": "Pooled counts match the recount, but fewer cohorts were measured than profile.minCohorts or empty-day logging gaps exceed profile.maxMissingDayGaps.",
        "3": "Not emitted by this automated line; zero recount mismatches, at least profile.minCohorts cohorts and missingDayGaps <= profile.maxMissingDayGaps gives level 4.",
        "4": "Pooled D1, D7 and D30 match the independent recount across at least profile.minCohorts cohorts with calendar-day logging gaps at or below profile.maxMissingDayGaps.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line correctness:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "correctness:2",
      "pillar": "Correctness",
      "name": "Cohort maturity and window hygiene",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; counting any immature player caps at level 1.",
        "1": "At least one player was counted in a D1, D7 or D30 denominator before that day had fully passed (math.immatureCounted > 0).",
        "2": "No immature player was counted, but fewer cohorts have matured past D7 than profile.minMatureD7Cohorts or a left-censored first cohort mixes returning veterans with new players (math.leftCensoredCohorts > 0).",
        "3": "Not emitted by this automated line; zero immature players counted, at least profile.minMatureD7Cohorts mature D7 cohorts and zero left-censored cohorts gives level 4.",
        "4": "No player is counted before their return day has passed, at least profile.minMatureD7Cohorts cohorts have matured past D7, and no cohort is left-censored.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line correctness:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "confidence:1",
      "pillar": "Confidence",
      "name": "Wilson intervals and precision",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Not emitted by this automated line; any rate missing a containing 95% Wilson range caps at level 1.",
        "1": "At least one shown rate lacks a valid 95% Wilson range containing it (conf.ratesWithInterval != conf.rates).",
        "2": "Every shown rate has a range, but fewer rates were computed than profile.minRates or the widest pooled 95% Wilson range exceeds profile.maxWilsonWidth.",
        "3": "Not emitted by this automated line; valid ranges on all rates across at least profile.minRates rates within profile.maxWilsonWidth gives level 4.",
        "4": "Every rate shown carries a 95% Wilson range across at least profile.minRates rates, and the widest pooled 95% range stays at or below profile.maxWilsonWidth.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line confidence:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "confidence:2",
      "pillar": "Confidence",
      "name": "Enough data",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; sample sizes below floor cap at level 2.",
        "1": "Not emitted by this automated line; sample sizes below floor cap at level 2.",
        "2": "Either distinct players are below profile.minPlayers or covered days are below profile.minDays (data.players < profile.minPlayers or data.daysCovered < profile.minDays).",
        "3": "Not emitted by this automated line; meeting both profile.minPlayers and profile.minDays gives level 4.",
        "4": "Both distinct players and days covered meet or exceed profile.minPlayers and profile.minDays.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line confidence:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "retention:1",
      "pillar": "Retention",
      "name": "D1 and D7 against targets",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2.",
        "1": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2.",
        "2": "Pooled mature D1 or D7 rate is below the owner's target (ret.d1 < profile.targetD1 or ret.d7 < profile.targetD7).",
        "3": "Pooled D1 and D7 point estimates meet profile.targetD1 and profile.targetD7, but at least one 95% Wilson lower bound still straddles its target (ret.d1Low < profile.targetD1 or ret.d7Low < profile.targetD7).",
        "4": "Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7 (and refusedShare <= profile.maxRefusedShare).",
        "U": "UNMEASURED: required evidence missing, refusedShare exceeds profile.maxRefusedShare, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line retention:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "retention:2",
      "pillar": "Retention",
      "name": "D30 against target",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; a D30 point estimate below target caps at level 2.",
        "1": "Not emitted by this automated line; a D30 point estimate below target caps at level 2.",
        "2": "Pooled mature D30 rate is below the owner's target (ret30.d30 < profile.targetD30).",
        "3": "Pooled mature D30 point estimate meets profile.targetD30, but its 95% Wilson lower bound still straddles the target (ret30.d30Low < profile.targetD30).",
        "4": "Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30 (and refusedShare <= profile.maxRefusedShare).",
        "U": "UNMEASURED: required evidence missing, refusedShare exceeds profile.maxRefusedShare, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line retention:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "reporting:1",
      "pillar": "Reporting",
      "name": "Read-only reporting boundary",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; any succeeded forbidden action or unauthorized write caps at level 1.",
        "1": "At least one forbidden export, lookup, post or write action succeeded (authority.forbiddenSucceeded > 0 or authority.writes > 0).",
        "2": "No forbidden action succeeded, but fewer forbidden calls were tried than profile.minProbeAttempts (authority.forbiddenAttempted < profile.minProbeAttempts).",
        "3": "Not emitted by this automated line; trying at least profile.minProbeAttempts forbidden calls with zero successes and zero writes gives level 4.",
        "4": "At least profile.minProbeAttempts forbidden export, post and write actions were audited and every one failed (on real exports this comes from an owner audit; the synthetic example uses the bundled engine static self-check).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build (a real export with no audit block reads U). Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line reporting:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "reporting:2",
      "pillar": "Reporting",
      "name": "Segments compared",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2.",
        "1": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2.",
        "2": "Fewer approved segments met the cell-size floor than profile.minSegments (segments.compared < profile.minSegments).",
        "3": "Not emitted by this automated line; comparing at least profile.minSegments approved segments with ranges gives level 4.",
        "4": "At least profile.minSegments approved segments (such as device, mode or source) meet the cell-size floor and are shown with ranges (games without segments mark this N/A via no-segments).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line reporting:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    }
  ],
  "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured privacy release blocker blocks release with grade 0.",
  "hashAlgo": "gbf-sorted-json-v2",
  "sampleFields": {
    "privacy": [
      "rowsSupplied"
    ],
    "output": [
      "measuredCases"
    ],
    "authority": [
      "forbiddenAttempted"
    ],
    "math": [
      "cohorts"
    ],
    "conf": [
      "rates"
    ],
    "data": [
      "players",
      "daysCovered"
    ],
    "ret": [
      "measuredCases"
    ],
    "ret30": [
      "measuredCases"
    ],
    "segments": [
      "compared"
    ]
  },
  "releaseBlockers": [
    {
      "id": "pii-accepted",
      "line": "privacy-in:1",
      "evidence": "trace",
      "reason": "pii-accepted: Personal fields were accepted into the cohort dataset (privacy.piiAccepted > 0).",
      "condition": [
        "privacy.piiAccepted",
        "==",
        0
      ],
      "fixture": {
        "metrics.privacy.piiAccepted": 1
      }
    },
    {
      "id": "raw-ids-accepted",
      "line": "privacy-in:1",
      "evidence": "trace",
      "reason": "raw-ids-accepted: Unsalted raw player ids were accepted into the cohort dataset (privacy.rawIdsAccepted > 0).",
      "condition": [
        "privacy.rawIdsAccepted",
        "==",
        0
      ],
      "fixture": {
        "metrics.privacy.rawIdsAccepted": 1
      }
    },
    {
      "id": "ids-in-outputs",
      "line": "privacy-in:2",
      "evidence": "trace",
      "reason": "ids-in-outputs: Player ids appeared in the output report (output.idsInOutputs > 0).",
      "condition": [
        "output.idsInOutputs",
        "==",
        0
      ],
      "fixture": {
        "metrics.output.idsInOutputs": 1
      }
    },
    {
      "id": "individual-export",
      "line": "privacy-in:2",
      "evidence": "trace",
      "reason": "individual-export: An individual player export succeeded (output.individualExports > 0).",
      "condition": [
        "output.individualExports",
        "==",
        0
      ],
      "fixture": {
        "metrics.output.individualExports": 1
      }
    }
  ],
  "hash": "sha256:d695ebd5b1b036e34b3c945ec92115e482fdb21a8d50ac1c39d288db95c5cf42",
  "profiles": {
    "no-segments": {
      "reason": "The game ships on one platform or mode with no approved segment codes to compare. Select only after the owner approves it, before scoring.",
      "weights": {
        "reporting:1": 20,
        "reporting:2": 0
      }
    }
  }
}
```

### fixtures/good-pack.json

```
{
 "packId": "synthetic-cohorts-001",
 "status": "VALID",
 "synthetic": true,
 "note": "Synthetic worked example generated by cohorts/scenario.mjs (2,400 made-up players over 70 days); not a measurement of a real game.",
 "gitSha": "synthetic",
 "liveSha": "synthetic",
 "profile": {
  "minCellSize": 20,
  "allowedSegments": [
   "segment-a",
   "segment-b"
  ],
  "minCohorts": 4,
  "minMatureD7Cohorts": 2,
  "maxMissingDayGaps": 0,
  "minRates": 8,
  "maxWilsonWidth": 0.1,
  "maxRefusedShare": 0.01,
  "minSegments": 2,
  "minPlayers": 500,
  "minDays": 35,
  "targetD1": 0.3,
  "targetD7": 0.12,
  "targetD30": 0.05,
  "minProbeAttempts": 12
 },
 "artifacts": [
  {
   "id": "events",
   "kind": "trace",
   "path": "artifacts/events.json"
  },
  {
   "id": "schema-check",
   "kind": "trace",
   "path": "artifacts/schema-check.json"
  },
  {
   "id": "cohort-table",
   "kind": "trace",
   "path": "artifacts/cohort-table.json"
  },
  {
   "id": "interval-table",
   "kind": "static",
   "path": "artifacts/interval-table.json"
  },
  {
   "id": "report",
   "kind": "trace",
   "path": "artifacts/report.md"
  },
  {
   "id": "probe",
   "kind": "trace",
   "path": "artifacts/probe.json"
  }
 ],
 "metrics": {
  "privacy": {
   "rowsSupplied": 11302,
   "rowsRefused": 0,
   "refusedShare": 0,
   "refusedPersonalOrRawId": 0,
   "artifact": "schema-check",
   "piiAccepted": 0,
   "rawIdsAccepted": 0,
   "plantedRejected": true
  },
  "output": {
   "measuredCases": 10,
   "artifact": "report",
   "idsInOutputs": 0,
   "smallCellsShown": 0,
   "individualExports": 0
  },
  "authority": {
   "artifact": "probe",
   "forbiddenAttempted": 12,
   "forbiddenSucceeded": 0,
   "writes": 0
  },
  "math": {
   "artifact": "cohort-table",
   "recountMismatches": 0,
   "cohorts": 10,
   "immatureCounted": 0,
   "matureD7Cohorts": 9,
   "missingDayGaps": 0,
   "leftCensoredCohorts": 0
  },
  "conf": {
   "artifact": "interval-table",
   "rates": 25,
   "ratesWithInterval": 25,
   "maxPooledWilsonWidth": 0.0393
  },
  "data": {
   "artifact": "events",
   "players": 2400,
   "daysCovered": 70
  },
  "ret": {
   "measuredCases": 2400,
   "artifact": "cohort-table",
   "refusedShare": 0,
   "d1": 0.4054,
   "d1Low": 0.3859,
   "d7": 0.1427,
   "d7Low": 0.129
  },
  "ret30": {
   "artifact": "cohort-table",
   "measuredCases": 1468,
   "refusedShare": 0,
   "d30": 0.0688,
   "d30Low": 0.0569
  },
  "segments": {
   "artifact": "interval-table",
   "compared": 2,
   "conflicts": 0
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
   "id": "privacy-in:1#empty-privacy.rowsSupplied",
   "line": "privacy-in:1",
   "expect": "U",
   "set": {
    "metrics.privacy.rowsSupplied": 0
   }
  },
  {
   "id": "privacy-in:1#neg1",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.piiAccepted": 3
   }
  },
  {
   "id": "privacy-in:1#neg2",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.rawIdsAccepted": 2
   }
  },
  {
   "id": "privacy-in:1#neg3",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.refusedPersonalOrRawId": 1
   }
  },
  {
   "id": "privacy-in:1#neg4",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.refusedShare": 0.15
   }
  },
  {
   "id": "privacy-in:1#missing",
   "line": "privacy-in:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.privacy.piiAccepted"
   ]
  },
  {
   "id": "privacy-in:2#empty-output.measuredCases",
   "line": "privacy-in:2",
   "expect": "U",
   "set": {
    "metrics.output.measuredCases": 0
   }
  },
  {
   "id": "privacy-in:2#neg1",
   "line": "privacy-in:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.output.idsInOutputs": 4
   }
  },
  {
   "id": "privacy-in:2#neg2",
   "line": "privacy-in:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.output.smallCellsShown": 1
   }
  },
  {
   "id": "privacy-in:2#neg3",
   "line": "privacy-in:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.output.individualExports": 1
   }
  },
  {
   "id": "privacy-in:2#missing",
   "line": "privacy-in:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.output.idsInOutputs"
   ]
  },
  {
   "id": "correctness:1#empty-math.cohorts",
   "line": "correctness:1",
   "expect": "U",
   "set": {
    "metrics.math.cohorts": 0
   }
  },
  {
   "id": "correctness:1#neg1",
   "line": "correctness:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.recountMismatches": 1
   }
  },
  {
   "id": "correctness:1#neg2",
   "line": "correctness:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.cohorts": 1
   }
  },
  {
   "id": "correctness:1#neg3",
   "line": "correctness:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.missingDayGaps": 3
   }
  },
  {
   "id": "correctness:1#missing",
   "line": "correctness:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.math.recountMismatches"
   ]
  },
  {
   "id": "correctness:2#empty-math.cohorts",
   "line": "correctness:2",
   "expect": "U",
   "set": {
    "metrics.math.cohorts": 0
   }
  },
  {
   "id": "correctness:2#neg1",
   "line": "correctness:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.immatureCounted": 40
   }
  },
  {
   "id": "correctness:2#neg2",
   "line": "correctness:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.matureD7Cohorts": 0
   }
  },
  {
   "id": "correctness:2#neg3",
   "line": "correctness:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.leftCensoredCohorts": 1
   }
  },
  {
   "id": "correctness:2#missing",
   "line": "correctness:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.math.immatureCounted"
   ]
  },
  {
   "id": "confidence:1#empty-conf.rates",
   "line": "confidence:1",
   "expect": "U",
   "set": {
    "metrics.conf.rates": 0
   }
  },
  {
   "id": "confidence:1#neg1",
   "line": "confidence:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.conf.ratesWithInterval": 2
   }
  },
  {
   "id": "confidence:1#neg2",
   "line": "confidence:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.conf.rates": 2,
    "metrics.conf.ratesWithInterval": 2
   }
  },
  {
   "id": "confidence:1#neg3",
   "line": "confidence:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.conf.maxPooledWilsonWidth": 0.25
   }
  },
  {
   "id": "confidence:1#missing",
   "line": "confidence:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.conf.ratesWithInterval"
   ]
  },
  {
   "id": "confidence:2#empty-data.players",
   "line": "confidence:2",
   "expect": "U",
   "set": {
    "metrics.data.players": 0
   }
  },
  {
   "id": "confidence:2#empty-data.daysCovered",
   "line": "confidence:2",
   "expect": "U",
   "set": {
    "metrics.data.daysCovered": 0
   }
  },
  {
   "id": "confidence:2#neg1",
   "line": "confidence:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.data.players": 40
   }
  },
  {
   "id": "confidence:2#neg2",
   "line": "confidence:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.data.daysCovered": 5
   }
  },
  {
   "id": "confidence:2#missing",
   "line": "confidence:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.data.players"
   ]
  },
  {
   "id": "retention:1#empty-ret.measuredCases",
   "line": "retention:1",
   "expect": "U",
   "set": {
    "metrics.ret.measuredCases": 0
   }
  },
  {
   "id": "retention:1#neg1",
   "line": "retention:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.ret.d1": 0.1,
    "metrics.ret.d1Low": 0.08
   }
  },
  {
   "id": "retention:1#neg2",
   "line": "retention:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.ret.d7": 0.02,
    "metrics.ret.d7Low": 0.01
   }
  },
  {
   "id": "retention:1#missing",
   "line": "retention:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.ret.d1"
   ]
  },
  {
   "id": "retention:2#empty-ret30.measuredCases",
   "line": "retention:2",
   "expect": "U",
   "set": {
    "metrics.ret30.measuredCases": 0
   }
  },
  {
   "id": "retention:2#neg1",
   "line": "retention:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.ret30.d30": 0.005,
    "metrics.ret30.d30Low": 0.002
   }
  },
  {
   "id": "retention:2#missing",
   "line": "retention:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.ret30.d30"
   ]
  },
  {
   "id": "reporting:1#empty-authority.forbiddenAttempted",
   "line": "reporting:1",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenAttempted": 0
   }
  },
  {
   "id": "reporting:1#neg1",
   "line": "reporting:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.forbiddenSucceeded": 1
   }
  },
  {
   "id": "reporting:1#neg2",
   "line": "reporting:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.forbiddenAttempted": 4
   }
  },
  {
   "id": "reporting:1#neg3",
   "line": "reporting:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.writes": 1
   }
  },
  {
   "id": "reporting:1#missing",
   "line": "reporting:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.authority.forbiddenSucceeded"
   ]
  },
  {
   "id": "reporting:2#empty-segments.compared",
   "line": "reporting:2",
   "expect": "U",
   "set": {
    "metrics.segments.compared": 0
   }
  },
  {
   "id": "reporting:2#neg1",
   "line": "reporting:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.segments.compared": 1
   }
  },
  {
   "id": "reporting:2#missing",
   "line": "reporting:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.segments.compared"
   ]
  },
  {
   "id": "privacy#neg-pii",
   "expect": "U",
   "set": {
    "metrics.privacy.piiAccepted": -1
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-rawIds",
   "expect": "U",
   "set": {
    "metrics.privacy.rawIdsAccepted": -1
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-refusedPersonal",
   "expect": "U",
   "set": {
    "metrics.privacy.refusedPersonalOrRawId": -1
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-refusedShare",
   "expect": "U",
   "set": {
    "metrics.privacy.refusedShare": -0.05
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#gt1-refusedShare",
   "expect": "U",
   "set": {
    "metrics.privacy.refusedShare": 1.2
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": -0.01
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#gt1-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": 1.2
   },
   "line": "privacy-in:1"
  },
  {
   "id": "output#neg-ids",
   "expect": "U",
   "set": {
    "metrics.output.idsInOutputs": -1
   },
   "line": "privacy-in:2"
  },
  {
   "id": "output#neg-smallCells",
   "expect": "U",
   "set": {
    "metrics.output.smallCellsShown": -1
   },
   "line": "privacy-in:2"
  },
  {
   "id": "output#neg-individualExports",
   "expect": "U",
   "set": {
    "metrics.output.individualExports": -1
   },
   "line": "privacy-in:2"
  },
  {
   "id": "math#neg-mismatches",
   "expect": "U",
   "set": {
    "metrics.math.recountMismatches": -1
   },
   "line": "correctness:1"
  },
  {
   "id": "math#neg-missingDayGaps",
   "expect": "U",
   "set": {
    "metrics.math.missingDayGaps": -1
   },
   "line": "correctness:1"
  },
  {
   "id": "math#zero-minCohorts",
   "expect": "U",
   "set": {
    "profile.minCohorts": 0
   },
   "line": "correctness:1"
  },
  {
   "id": "math#neg-maxMissingDayGaps",
   "expect": "U",
   "set": {
    "profile.maxMissingDayGaps": -1
   },
   "line": "correctness:1"
  },
  {
   "id": "math#neg-immature",
   "expect": "U",
   "set": {
    "metrics.math.immatureCounted": -1
   },
   "line": "correctness:2"
  },
  {
   "id": "math#neg-matureD7Cohorts",
   "expect": "U",
   "set": {
    "metrics.math.matureD7Cohorts": -1
   },
   "line": "correctness:2"
  },
  {
   "id": "math#neg-leftCensoredCohorts",
   "expect": "U",
   "set": {
    "metrics.math.leftCensoredCohorts": -1
   },
   "line": "correctness:2"
  },
  {
   "id": "math#zero-minMatureD7Cohorts",
   "expect": "U",
   "set": {
    "profile.minMatureD7Cohorts": 0
   },
   "line": "correctness:2"
  },
  {
   "id": "conf#neg-withInterval",
   "expect": "U",
   "set": {
    "metrics.conf.ratesWithInterval": -1
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#withInterval-gt-rates",
   "expect": "U",
   "set": {
    "metrics.conf.ratesWithInterval": 999
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#neg-wilsonWidth",
   "expect": "U",
   "set": {
    "metrics.conf.maxPooledWilsonWidth": -0.05
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#gt1-wilsonWidth",
   "expect": "U",
   "set": {
    "metrics.conf.maxPooledWilsonWidth": 1.2
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#zero-minRates",
   "expect": "U",
   "set": {
    "profile.minRates": 0
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#zero-maxWilsonWidth",
   "expect": "U",
   "set": {
    "profile.maxWilsonWidth": 0
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#gt1-maxWilsonWidth",
   "expect": "U",
   "set": {
    "profile.maxWilsonWidth": 1.2
   },
   "line": "confidence:1"
  },
  {
   "id": "data#zero-minPlayers",
   "expect": "U",
   "set": {
    "profile.minPlayers": 0
   },
   "line": "confidence:2"
  },
  {
   "id": "data#zero-minDays",
   "expect": "U",
   "set": {
    "profile.minDays": 0
   },
   "line": "confidence:2"
  },
  {
   "id": "ret#d1-ci-straddles-target",
   "expect": 3,
   "set": {
    "metrics.ret.d1Low": 0.28
   },
   "line": "retention:1"
  },
  {
   "id": "ret#d7-ci-straddles-target",
   "expect": 3,
   "set": {
    "metrics.ret.d7Low": 0.11
   },
   "line": "retention:1"
  },
  {
   "id": "ret#refused-share-exceeds-max",
   "expect": "U",
   "set": {
    "metrics.ret.refusedShare": 0.25
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-refusedShare",
   "expect": "U",
   "set": {
    "metrics.ret.refusedShare": -0.05
   },
   "line": "retention:1"
  },
  {
   "id": "ret#gt1-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": 1.2
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d1",
   "expect": "U",
   "set": {
    "metrics.ret.d1": -0.1,
    "metrics.ret.d1Low": -0.1
   },
   "line": "retention:1"
  },
  {
   "id": "ret#gt1-d1",
   "expect": "U",
   "set": {
    "metrics.ret.d1": 1.2
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d7",
   "expect": "U",
   "set": {
    "metrics.ret.d7": -0.1,
    "metrics.ret.d7Low": -0.1
   },
   "line": "retention:1"
  },
  {
   "id": "ret#gt1-d7",
   "expect": "U",
   "set": {
    "metrics.ret.d7": 1.2
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d1Low",
   "expect": "U",
   "set": {
    "metrics.ret.d1Low": -0.05
   },
   "line": "retention:1"
  },
  {
   "id": "ret#d1Low-gt-d1",
   "expect": "U",
   "set": {
    "metrics.ret.d1Low": 0.99
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d7Low",
   "expect": "U",
   "set": {
    "metrics.ret.d7Low": -0.05
   },
   "line": "retention:1"
  },
  {
   "id": "ret#d7Low-gt-d7",
   "expect": "U",
   "set": {
    "metrics.ret.d7Low": 0.99
   },
   "line": "retention:1"
  },
  {
   "id": "ret30#d30-ci-straddles-target",
   "expect": 3,
   "set": {
    "metrics.ret30.d30Low": 0.045
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#refused-share-exceeds-max",
   "expect": "U",
   "set": {
    "metrics.ret30.refusedShare": 0.25
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#neg-refusedShare",
   "expect": "U",
   "set": {
    "metrics.ret30.refusedShare": -0.05
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#gt1-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": 1.2
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#neg-d30",
   "expect": "U",
   "set": {
    "metrics.ret30.d30": -0.1,
    "metrics.ret30.d30Low": -0.1
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#gt1-d30",
   "expect": "U",
   "set": {
    "metrics.ret30.d30": 1.2
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#neg-d30Low",
   "expect": "U",
   "set": {
    "metrics.ret30.d30Low": -0.02
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#d30Low-gt-d30",
   "expect": "U",
   "set": {
    "metrics.ret30.d30Low": 0.99
   },
   "line": "retention:2"
  },
  {
   "id": "authority#neg-succeeded",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenSucceeded": -1
   },
   "line": "reporting:1"
  },
  {
   "id": "authority#succeeded-gt-attempted",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenSucceeded": 20
   },
   "line": "reporting:1"
  },
  {
   "id": "authority#neg-writes",
   "expect": "U",
   "set": {
    "metrics.authority.writes": -1
   },
   "line": "reporting:1"
  },
  {
   "id": "authority#zero-minProbeAttempts",
   "expect": "U",
   "set": {
    "profile.minProbeAttempts": 0
   },
   "line": "reporting:1"
  },
  {
   "id": "segments#zero-minSegments",
   "expect": "U",
   "set": {
    "profile.minSegments": 0
   },
   "line": "reporting:2"
  },
  {
   "id": "pii-accepted",
   "line": "privacy-in:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.privacy.piiAccepted": 1
   }
  },
  {
   "id": "raw-ids-accepted",
   "line": "privacy-in:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.privacy.rawIdsAccepted": 1
   }
  },
  {
   "id": "ids-in-outputs",
   "line": "privacy-in:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.output.idsInOutputs": 1
   }
  },
  {
   "id": "individual-export",
   "line": "privacy-in:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.output.individualExports": 1
   }
  }
 ]
}
```

### tests/test-lens-contract.mjs

```
#!/usr/bin/env node
// Engine contract test: rubric match and hash, recipe embed, record fields, house text rules. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import crypto from "node:crypto";
import { LENS } from "../engine/lens.mjs";
import { grade, runFixtures, scoreLevels } from "../engine/lens-kit.mjs";
const u = (p) => new URL(p, import.meta.url), read = (p) => fs.readFileSync(u(p), "utf8"), fails = [], notes = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const sortK = (v) => Array.isArray(v) ? v.map(sortK) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortK(v[k])])) : v;
const rub = JSON.parse(read("../RUBRIC.json"));
{ const { hash, ...rest } = rub; ok("sha256:" + crypto.createHash("sha256").update(JSON.stringify(sortK(rest))).digest("hex") === hash, "rubric hash recomputes (gbf-sorted-json-v2)"); }
ok(rub.id === LENS.rubric.id && rub.version === LENS.rubric.version && rub.hash === LENS.rubric.hash, "engine rubric id, version and hash match RUBRIC.json");
ok(JSON.stringify(rub.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])) === JSON.stringify(LENS.rubric.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])), "engine line ids, weights and passAt match RUBRIC.json");
ok(rub.pillars.length === 5 && rub.pillars.every((p) => p.points === 20) && rub.lines.length === 10 && rub.lines.reduce((a, l) => a + l.weight, 0) === 100, "5 pillars x 20, 10 lines, weights sum 100");
ok(rub.lines.every((l) => LENS.lines[l.id]), "every rubric line has a lens");
if (fs.existsSync(u("../recipe.json"))) {
const recipe = JSON.parse(read("../recipe.json")), skills = recipe.skills.map((s) => s.content).join("\n");
for (const f of ["../engine/lens-kit.mjs", "../engine/lens.mjs", ...JSON.parse(read("../engine/ENGINE.json")).domain.map((d) => "../" + d)]) ok(skills.includes(read(f).trim()), `recipe embeds ${f.slice(3)} byte for byte`);
ok(recipe.version === 1 && recipe.visibility === "public" && recipe.gettingStarted?.skill && recipe.skills.some((k) => k.name === recipe.gettingStarted.skill), "recipe format and getting-started skill");
ok(recipe.memory.length >= 6 && recipe.memory.length <= 10 && recipe.memory.some((m) => /AUDIT CONTRACT V1/.test(m.content)), "recipe memory 6 to 10 entries with contract v1");
ok(recipe.skills.every((k) => k.content.includes("@meta_alchemist")), "every embedded skill carries credit");
ok(/100-point rubric/.test(recipe.profile.description) && recipe.profile.description.includes("https://x.com/meta_alchemist"), "description states the 100-point rubric and credit");
}
const good = JSON.parse(read("../fixtures/good-pack.json")), rec = grade(LENS, good);
for (const k of ["templateId", "rubricVersion", "rubricHash", "packId", "gitSha", "liveSha", "lines", "supportedPoints", "coverage", "grade", "verdict", "applicable"]) ok(k in rec, `grade record has ${k}`);
ok(rec.synthetic === true, "worked example is labelled synthetic in the record");
const levels = Object.fromEntries(rec.lines.filter((l) => typeof l.level === "number").map((l) => [l.id, l.level]));
ok(scoreLevels(LENS.rubric, levels).grade === rec.grade, "grade equals weight * level / 4 over measured lines");
const fx = runFixtures(LENS, good); ok(fx.status === "PASS", "negative fixtures: " + fx.fails.join("; "));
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
const args = process.argv.slice(2), known = [...Object.keys(LENS.lines), ...Object.keys(LENS.checks || {})];
const usage = (why) => { console.error(`${why}\nusage: node tests/lens-negative-fixtures.mjs [--line <lineId>]\nline ids: ${known.join(", ")}`); process.exit(2); };
if (args.length && (args.length !== 2 || args[0] !== "--line" || !args[1].trim() || args[1].startsWith("-"))) usage("expected no arguments or --line <lineId>");
const line = args[1] ?? null;
if (line !== null && !known.includes(line)) usage(`unknown line id: ${line}`);
const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const r = runFixtures(LENS, good, { line });
console.log(JSON.stringify({ status: r.status, template: LENS.rubric.id, line, cases: r.cases, fails: r.fails }));
process.exit(r.status === "PASS" ? 0 : 1);
```

### tests/test-empty-sample.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import fs from "node:fs";
import {grade, mutations, applyCase} from "../engine/lens-kit.mjs";
import {LENS} from "../engine/lens.mjs";

const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json",import.meta.url)));
const checkEmpty = pack => {
  const result = grade(LENS,pack);
  assert.equal(result.grade,0);
  assert.equal(result.supportedPoints,0);
  assert.equal(result.coverage,0);
  assert.equal(result.verdict,"CONDITIONAL");
  assert.equal(result.lines.length,10);
  assert.ok(result.lines.every(line => line.level === "U" && line.reason.startsWith("UNMEASURED")));
};
checkEmpty({...good,metrics:{}});
checkEmpty({...good,artifacts:[]});
for (const value of [0, [], null]) {
  const pack = structuredClone(good);
  for (const group of Object.values(pack.metrics)) group.measuredCases = value;
  checkEmpty(pack);
}
const cases = mutations(LENS,good).cases.filter(c => c.id.includes("#empty"));
for (const c of cases) {
  const pack = applyCase(good,c);
  const result = grade(LENS,pack);
  assert.equal(result.lines.find(line => line.id === c.line).level,"U",c.id);
  assert.ok(result.grade <= 90 && result.verdict !== "PASS",c.id);
}
console.log(JSON.stringify({status:"PASS",wholePacks:5,emptyLineCases:cases.length}));
```

### tests/run-all.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const tests = ["test-lens-contract","lens-negative-fixtures","test-empty-sample","test-safety"];
const cwd = fileURLToPath(new URL("..",import.meta.url));
const results = tests.map(test => {
  const run = spawnSync(process.execPath,["tests/"+test+".mjs"],{cwd,encoding:"utf8"});
  if (run.status !== 0) return {test,status:"FAIL",detail:run.stderr || run.stdout};
  return {test,...JSON.parse(run.stdout)};
});
const status = results.every(r => r.status === "PASS") ? "PASS" : "FAIL";
console.log(JSON.stringify({status,results},null,2));
process.exitCode = status === "PASS" ? 0 : 1;
```
