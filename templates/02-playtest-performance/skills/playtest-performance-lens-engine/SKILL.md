---
name: playtest-performance-lens-engine
description: "Use before the first grade: write the Playtest and Performance Director engine files to disk byte for byte, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Playtest and Performance Director: lens engine

Write these seven files exactly as shown (Node 18+, no dependencies), then run `node engine/lens.mjs fixtures/good-pack.json`. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens-kit.mjs

```js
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

## engine/lens.mjs

```js
// Playtest and Performance Director lens 1.5.0 for rubric gbf-02-playtest-performance v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.5.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-02-playtest-performance","version":"0.6.0","hash":"sha256:10edc1e46464c656caa6cbab83889a1b02f3aa9f1641b6d00e09ba800a179fc7","sampleFields":{},"releaseBlockers":[{"id":"crash-free-below-budget","line":"stability:1","evidence":"trace","reason":"Crash-free session share fell below profile crashFreeMin.","condition":["stability.crashFreeShare",">=","P.crashFreeMin","zero"],"fixture":{"metrics.stability.crashFreeShare":0.5}},{"id":"wrong-build-trace","line":"coverage:2","evidence":"static","reason":"Captured traces did not match the declared liveSha on the pack.","condition":["identity.traceMatchesLiveSha","true",null,"zero"],"fixture":{"metrics.identity.traceMatchesLiveSha":false}}],"lines":[{"id":"journeys:1","weight":10,"passAt":3,"evidence":"capture","name":"Opening journey completes inside the time budget","level4":"p95 opening duration is inside openingBudgetS, completion share meets openingShareMin, and at least minOpeningAttempts attempts were recorded.","level0":"Opening completion share fell below profile openingShareFloor (most attempts failed to finish)."},{"id":"journeys:2","weight":10,"passAt":3,"evidence":"trace","name":"Core journey completes on each required viewport","level4":"Every required viewport has a completed core journey trace and completion share meets or exceeds coreShareMin.","level0":"At least one required viewport did not complete the core journey."},{"id":"scenarios:1","weight":10,"passAt":3,"evidence":"trace","name":"Planned scenarios have a trace","level4":"At least profile scenariosMin scenarios were planned and every one has a recorded trace.","level0":"One or more planned scenarios have no trace (scenarios.missingTrace > 0)."},{"id":"scenarios:2","weight":10,"passAt":3,"evidence":"static","name":"Failed scenarios are recorded and explained","level4":"Every failed scenario has a record and is explained or tagged as a known issue the owner already accepted.","level0":"One or more failed scenarios left no failure record (scenarios.failedUnrecorded > 0)."},{"id":"stability:1","weight":10,"passAt":3,"evidence":"trace","name":"Sessions stay crash-free, with errors explained","level4":"Crash-free share meets profile crashFreeMin with zero unexplained errors across at least minStabilitySessions sessions.","level0":"Crash-free session share fell below profile crashFreeMin (blocks release with verdict BLOCKED and grade 0)."},{"id":"stability:2","weight":10,"passAt":3,"evidence":"trace","name":"Repeated sessions do not grow memory past the slope budget","level4":"Post-cleanup heap trend stays inside heapSlopeMax across at least minHeapSessions repeated sessions.","level0":"Post-cleanup heap size grows faster than profile heapSlopeMax across repeated sessions."},{"id":"performance:1","weight":10,"passAt":3,"evidence":"trace","name":"Primary device present intervals and pacing stay inside budget","level4":"Primary device p95, p99, derived hitches per minute and consecutive present-interval delta stay inside owner budgets across at least minFrameSamples frames.","level0":"p99 present interval on the primary device exceeded profile frameP99BudgetMs (severe tail spikes)."},{"id":"performance:2","weight":10,"passAt":3,"evidence":"trace","name":"Additional required device profiles stay inside their budgets","level4":"Every additional device profile in extraProfiles has a measured row in deviceProfiles backed by a named raw trace with at least minExtraFrameSamples frames and stayed inside its own p95 budget in extraFrameBudgetsMs.","level0":"At least one additional device profile in extraProfiles has no measured frame-p95 row in deviceProfiles."},{"id":"coverage:1","weight":10,"passAt":3,"evidence":"static","name":"Required viewports and seeds were run","level4":"All required viewports, at least knownSeedsMin known seeds and at least heldOutSeedsMin held-out seeds were run.","level0":"At least one viewport in requiredViewports was skipped."},{"id":"coverage:2","weight":10,"passAt":3,"evidence":"static","name":"Capture conditions and build-match confirmation recorded","level4":"The trace's reported build string is recorded, the owner confirmed it matches liveSha, and capture length, vsync state and power mode are recorded.","level0":"Captured traces did not match the declared liveSha (identity.traceMatchesLiveSha is false; blocks release with verdict BLOCKED and grade 0)."}],"profiles":{"single-device":{"reason":"The owner has one device profile in scope, so additional device lines are not scored. Select only after the owner approves it, before scoring.","weights":{"journeys:1":10,"journeys:2":10,"scenarios:1":10,"scenarios:2":10,"stability:1":10,"stability:2":10,"performance:1":20,"performance:2":0,"coverage:1":10,"coverage:2":10}}}},"lines":{"journeys:1":{"kind":"computed","why":"Record opening-journey duration in seconds and whether each attempt completed.","miss":"opening.durationS","conds":[["P.openingJourney","nonEmpty",null,"u"],["opening.completedShare",">=",0,"u"],["opening.completedShare","<=",1,"u"],["min(opening.durationS)",">",0,"u"],["opening.completedShare",">=","P.openingShareFloor","zero"],["opening.completedShare",">=","P.openingShareMin","d"],["p95(opening.durationS)","<=","P.openingBudgetS","h"],["len(opening.durationS)",">=","P.minOpeningAttempts","4"]],"neg":[{"metrics.opening.completedShare":0.2},{"metrics.opening.completedShare":0.65},{"metrics.opening.durationS":[80,90,100]}],"cases":[{"id":"journeys:1#share-negative","expect":"U","set":{"metrics.opening.completedShare":-0.1}},{"id":"journeys:1#share-over-one","expect":"U","set":{"metrics.opening.completedShare":1.5}},{"id":"journeys:1#duration-nonpositive","expect":"U","set":{"metrics.opening.durationS":[0,8,9]}},{"id":"journeys:1#floor-zero","expect":0,"set":{"metrics.opening.completedShare":0.2}},{"id":"journeys:1#share-cap2","expect":2,"set":{"metrics.opening.completedShare":0.65}},{"id":"journeys:1#few-attempts-cap3","expect":3,"set":{"metrics.opening.durationS":[8,9]}},{"id":"journeys:1#missing-journey-desc","expect":"U","set":{"profile.openingJourney":""}}]},"journeys:2":{"kind":"computed","why":"Record a core-journey completion on each required viewport.","miss":"core.viewportsCompleted","conds":[["P.coreJourney","nonEmpty",null,"u"],["core.completedShare",">=",0,"u"],["core.completedShare","<=",1,"u"],["missing(core.viewportsCompleted, P.requiredViewports)","==",0,"zero"],["core.completedShare",">=","P.coreShareMin","h"]],"neg":[{"metrics.core.viewportsCompleted":["desktop"]},{"metrics.core.completedShare":0.4}],"cases":[{"id":"journeys:2#share-negative","expect":"U","set":{"metrics.core.completedShare":-0.2}},{"id":"journeys:2#share-over-one","expect":"U","set":{"metrics.core.completedShare":2}},{"id":"journeys:2#missing-journey-desc","expect":"U","set":{"profile.coreJourney":""}}]},"scenarios:1":{"kind":"computed","why":"Count planned scenarios and confirm each has a trace.","miss":"scenarios.planned","conds":[["scenarios.missingTrace",">=",0,"u"],["scenarios.planned",">=",0,"u"],["scenarios.missingTrace","==",0,"zero"],["scenarios.planned",">=","P.scenariosMin","d"]],"neg":[{"metrics.scenarios.missingTrace":1},{"metrics.scenarios.planned":2}],"cases":[{"id":"scenarios:1#neg-missingTrace","expect":"U","set":{"metrics.scenarios.missingTrace":-1}},{"id":"scenarios:1#neg-planned","expect":"U","set":{"metrics.scenarios.planned":-1}}]},"scenarios:2":{"kind":"computed","why":"Every failed scenario has a record and is explained or tagged as a known issue.","miss":"scenarios.unexplainedFails","conds":[["scenarios.failedUnrecorded",">=",0,"u"],["scenarios.unexplainedFails",">=",0,"u"],["scenarios.failedUnrecorded","==",0,"zero"],["scenarios.unexplainedFails","==",0,"h"]],"neg":[{"metrics.scenarios.failedUnrecorded":1},{"metrics.scenarios.unexplainedFails":2}],"cases":[{"id":"scenarios:2#neg-failedUnrecorded","expect":"U","set":{"metrics.scenarios.failedUnrecorded":-1}},{"id":"scenarios:2#neg-unexplainedFails","expect":"U","set":{"metrics.scenarios.unexplainedFails":-1}}]},"stability:1":{"kind":"computed","why":"Record crash-free share and unexplained errors from the same sessions.","miss":"stability.crashFreeShare","conds":[["P.minStabilitySessions",">=",1,"u"],["stability.crashFreeShare",">=",0,"u"],["stability.crashFreeShare","<=",1,"u"],["stability.unexplainedErrors",">=",0,"u"],["stability.crashFreeShare",">=","P.crashFreeMin","zero"],["stability.unexplainedErrors","==",0,"h"],["stability.measuredCases",">=","P.minStabilitySessions","4"]],"neg":[{"metrics.stability.crashFreeShare":0.5},{"metrics.stability.unexplainedErrors":3}],"cases":[{"id":"stability:1#min-sessions-nonpositive","expect":"U","set":{"profile.minStabilitySessions":0}},{"id":"stability:1#share-negative","expect":"U","set":{"metrics.stability.crashFreeShare":-0.1}},{"id":"stability:1#share-over-one","expect":"U","set":{"metrics.stability.crashFreeShare":42}},{"id":"stability:1#neg-errors","expect":"U","set":{"metrics.stability.unexplainedErrors":-1}},{"id":"stability:1#few-sessions-cap3","expect":3,"set":{"metrics.stability.measuredCases":10}}]},"stability:2":{"kind":"computed","why":"Record heap size after cleanup at the end of each repeated session.","miss":"stability.heapPostCleanupMb","conds":[["min(stability.heapPostCleanupMb)",">=",0,"u"],["slope(stability.heapPostCleanupMb)","<=","P.heapSlopeMax","zero"],["len(stability.heapPostCleanupMb)",">=","P.minHeapSessions","4"]],"neg":[{"metrics.stability.heapPostCleanupMb":[80,96,120,150,190]}],"cases":[{"id":"stability:2#neg-heap","expect":"U","set":{"metrics.stability.heapPostCleanupMb":[-5,80,80,79,78]}},{"id":"stability:2#few-sessions-cap3","expect":3,"set":{"metrics.stability.heapPostCleanupMb":[80,80,79,79]}}]},"performance:1":{"kind":"computed","why":"Record primary-device per-frame present intervals (ms) and consecutive present deltas to check p95, p99, derived hitches per minute and pacing against owner budgets.","miss":"performance.primaryFrameMs","conds":[["P.primaryDevice","nonEmpty",null,"u"],["P.refreshHz",">",0,"u"],["P.minFrameSamples",">=",1,"u"],["min(performance.primaryFrameMs)",">",0,"u"],["min(performance.frameDeltaMs)",">=",0,"u"],["len(performance.frameDeltaMs)","==","diff(len(performance.primaryFrameMs), 1)","u"],["p99(performance.primaryFrameMs)","<=","P.frameP99BudgetMs","zero"],["p95(performance.primaryFrameMs)","<=","P.frameP95BudgetMs","h"],["ratio(countGt(performance.primaryFrameMs, P.hitchThresholdMs), ratio(sum(performance.primaryFrameMs), 60000))","<=","P.hitchesPerMinMax","d"],["p95(performance.frameDeltaMs)","<=","P.pacingDeltaP95MaxMs","d"],["len(performance.primaryFrameMs)",">=","P.minFrameSamples","4"]],"neg":[{"metrics.performance.primaryFrameMs":[14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,30.5,31],"metrics.performance.frameDeltaMs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,16.5,0.5]},{"metrics.performance.primaryFrameMs":[18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2,18.2],"metrics.performance.frameDeltaMs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},{"metrics.performance.primaryFrameMs":[13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,35,36,37,38],"metrics.performance.frameDeltaMs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,22,1,1,1]},{"metrics.performance.frameDeltaMs":[5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5]}],"cases":[{"id":"performance:1#missing-primary-device","expect":"U","set":{"profile.primaryDevice":""}},{"id":"performance:1#nonpos-refresh","expect":"U","set":{"profile.refreshHz":0}},{"id":"performance:1#nonpos-min-frames","expect":"U","set":{"profile.minFrameSamples":0}},{"id":"performance:1#nonpos-frame","expect":"U","set":{"metrics.performance.primaryFrameMs":[0,14,14],"metrics.performance.frameDeltaMs":[14,0]}},{"id":"performance:1#neg-delta","expect":"U","set":{"metrics.performance.primaryFrameMs":[14,14,14],"metrics.performance.frameDeltaMs":[-1,0]}},{"id":"performance:1#short-deltas","expect":"U","set":{"metrics.performance.frameDeltaMs":[0.1]}},{"id":"performance:1#p99-zero","expect":0,"set":{"metrics.performance.primaryFrameMs":[14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,30.5,31],"metrics.performance.frameDeltaMs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,16.5,0.5]}},{"id":"performance:1#hitches-cap2","expect":2,"set":{"metrics.performance.primaryFrameMs":[13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,35,36,37,38],"metrics.performance.frameDeltaMs":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,22,1,1,1]}},{"id":"performance:1#pacing-delta-cap2","expect":2,"set":{"metrics.performance.frameDeltaMs":[5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.5]}},{"id":"performance:1#few-frames-cap3","expect":3,"set":{"metrics.performance.primaryFrameMs":[12,12.5,13,13.5,14],"metrics.performance.frameDeltaMs":[0.5,0.5,0.5,0.5]}}]},"performance:2":{"kind":"computed","why":"Record per-device raw trace reference, sampleCount and derived p95Ms rows for every additional device profile in extraProfiles and compare each against extraFrameBudgetsMs.","miss":"performance.deviceProfiles","conds":[["P.minExtraFrameSamples",">=",1,"u"],["countWhere(performance.deviceProfiles, \"trace\")","==","len(performance.deviceProfiles)","u"],["minOf(performance.deviceProfiles, \"sampleCount\")",">=",1,"u"],["minOf(performance.deviceProfiles, \"p95Ms\")",">",0,"u"],["coversTasks(performance.deviceProfiles, P.extraProfiles, [\"frame-p95\"])","true",null,"zero"],["withinShare(performance.deviceProfiles, \"p95Ms\", P.extraFrameBudgetsMs, \"device\")","==",1,"h"],["minOf(performance.deviceProfiles, \"sampleCount\")",">=","P.minExtraFrameSamples","4"]],"neg":[{"metrics.performance.deviceProfiles":[{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":18.4}]},{"metrics.performance.deviceProfiles":[{"caseId":"dev-desktop","device":"desktop","task":"frame-p95","trace":"desktop-frames","sampleCount":300,"p95Ms":22.5},{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":18.4}]}],"cases":[{"id":"performance:2#min-extra-samples-nonpositive","expect":"U","set":{"profile.minExtraFrameSamples":0}},{"id":"performance:2#missing-trace-ref","expect":"U","set":{"metrics.performance.deviceProfiles":[{"caseId":"dev-desktop","device":"desktop","task":"frame-p95","sampleCount":300,"p95Ms":13.8},{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":17.6}]}},{"id":"performance:2#zero-sample-count","expect":"U","set":{"metrics.performance.deviceProfiles":[{"caseId":"dev-desktop","device":"desktop","task":"frame-p95","trace":"desktop-frames","sampleCount":0,"p95Ms":13.8},{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":17.6}]}},{"id":"performance:2#nonpos-p95","expect":"U","set":{"metrics.performance.deviceProfiles":[{"caseId":"dev-desktop","device":"desktop","task":"frame-p95","trace":"desktop-frames","sampleCount":300,"p95Ms":0},{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":17.6}]}},{"id":"performance:2#missing-device-row-zero","expect":0,"set":{"metrics.performance.deviceProfiles":[{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":18.4}]}},{"id":"performance:2#few-extra-frames-cap3","expect":3,"set":{"metrics.performance.deviceProfiles":[{"caseId":"dev-desktop","device":"desktop","task":"frame-p95","trace":"desktop-frames","sampleCount":60,"p95Ms":13.8},{"caseId":"dev-mid-phone","device":"mid-phone","task":"frame-p95","trace":"mid-phone-frames","sampleCount":300,"p95Ms":17.6}]}}]},"coverage:1":{"kind":"computed","why":"List viewports and seeds that were actually run.","miss":"coverage.viewportsRun","conds":[["coverage.knownSeedsRun",">=",0,"u"],["coverage.heldOutSeedsRun",">=",0,"u"],["missing(coverage.viewportsRun, P.requiredViewports)","==",0,"zero"],["coverage.knownSeedsRun",">=","P.knownSeedsMin","h"],["coverage.heldOutSeedsRun",">=","P.heldOutSeedsMin","4"]],"neg":[{"metrics.coverage.viewportsRun":["desktop"]},{"metrics.coverage.knownSeedsRun":1}],"cases":[{"id":"coverage:1#neg-known","expect":"U","set":{"metrics.coverage.knownSeedsRun":-1}},{"id":"coverage:1#neg-heldout","expect":"U","set":{"metrics.coverage.heldOutSeedsRun":-1}},{"id":"coverage:1#heldout-cap3","expect":3,"set":{"metrics.coverage.heldOutSeedsRun":0}}]},"coverage:2":{"kind":"computed","why":"Record the build string reported inside captured traces, owner confirmation that it matches liveSha, and capture conditions.","miss":"identity.traceMatchesLiveSha","conds":[["identity.traceReportedSha","nonEmpty",null,"u"],["identity.traceMatchesLiveSha","true",null,"zero"],["identity.captureConditionsRecorded","true",null,"d"]],"neg":[{"metrics.identity.traceMatchesLiveSha":false},{"metrics.identity.captureConditionsRecorded":false}],"cases":[{"id":"coverage:2#missing-trace-sha","expect":"U","set":{"metrics.identity.traceReportedSha":""}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

## engine/team-memory.mjs

```js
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

## engine/write-pack.mjs

```js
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

## engine/build-pack.mjs

```js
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

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
#!/usr/bin/env node
// Automatic intake pre-check hook for Playtest and Performance Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Self-contained so a skills-only install with -lens-engine alone runs every intake check.
// Called automatically by engine/build-pack.mjs before building a pack: refuses wrong-build identity claims,
// mismatched pacing deltas, trace/array drift, and extra-device rows whose trace, sampleCount or p95Ms disagrees with raw CSV.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function readJsonObject(file) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${file} must contain a JSON object`);
  }
  return parsed;
}

export function pct(a, p) {
  if (!Array.isArray(a) || !a.length || !a.every(Number.isFinite)) return undefined;
  const s = a.slice().sort((x, y) => x - y);
  const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1));
  return s[i];
}

export function parsePresentCsv(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  if (lines.length < 2) throw new Error("present trace CSV needs a header and at least one frame row");
  const cols = lines[0].split(",").map((c) => c.trim().toLowerCase());
  const intervalIdx = cols.findIndex((c) => ["ms_between_presents", "msbetweenpresents", "ms_between_display_change", "msbetweendisplaychange", "frame_ms", "present_interval_ms"].includes(c));
  const tsIdx = cols.findIndex((c) => ["present_ms", "timestamp_ms", "timeinseconds", "time_ms"].includes(c));
  if (intervalIdx < 0 && tsIdx < 0) {
    throw new Error("CSV header must include ms_between_presents (or MsBetweenPresents / frame_ms) or present_ms timestamps");
  }
  const primaryFrameMs = [];
  let prevTs = null;
  const isSec = tsIdx >= 0 && cols[tsIdx] === "timeinseconds";
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",").map((s) => s.trim());
    if (intervalIdx >= 0) {
      const v = Number(parts[intervalIdx]);
      if (!Number.isFinite(v) || v <= 0) throw new Error(`row ${i + 1}: invalid positive present interval "${parts[intervalIdx]}"`);
      primaryFrameMs.push(Number(v.toFixed(3)));
    } else {
      const ts = Number(parts[tsIdx]) * (isSec ? 1000 : 1);
      if (!Number.isFinite(ts)) throw new Error(`row ${i + 1}: invalid timestamp "${parts[tsIdx]}"`);
      if (prevTs !== null) {
        const dt = ts - prevTs;
        if (!(dt > 0)) throw new Error(`row ${i + 1}: non-increasing timestamp (${ts} <= ${prevTs})`);
        primaryFrameMs.push(Number(dt.toFixed(3)));
      }
      prevTs = ts;
    }
  }
  if (primaryFrameMs.length < 2) throw new Error("present trace needs at least 2 frame intervals to compute frameDeltaMs");
  const frameDeltaMs = [];
  for (let i = 1; i < primaryFrameMs.length; i++) {
    frameDeltaMs.push(Number(Math.abs(primaryFrameMs[i] - primaryFrameMs[i - 1]).toFixed(3)));
  }
  const captureMinutes = Number((primaryFrameMs.reduce((s, v) => s + v, 0) / 60000).toFixed(4));
  return { primaryFrameMs, frameDeltaMs, captureMinutes };
}

export function tracePathFor(intakeDir, name) {
  const clean = name.endsWith(".csv") ? name : `${name}.csv`;
  return path.join(intakeDir, "traces", clean);
}

export function firstArrayMismatch(actual, expected, tol = 0.002) {
  for (let i = 0; i < expected.length; i++) {
    if (!Number.isFinite(actual[i]) || Math.abs(actual[i] - expected[i]) > tol) {
      return { index: i, actual: actual[i], expected: expected[i] };
    }
  }
  return null;
}

export function verifyIntake(intakeDir, { traceFile = null, write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJsonObject(profilePath);
  const issues = [];

  const perfPath = path.join(intakeDir, "performance.json");
  const existingPerf = fs.existsSync(perfPath) ? readJsonObject(perfPath) : null;
  const artifactCsv = typeof existingPerf?.artifact === "string" && existingPerf.artifact.trim()
    ? tracePathFor(intakeDir, existingPerf.artifact.trim())
    : null;
  const defaultTrace = path.join(intakeDir, "traces", "present-frames.csv");
  const chosenTrace = traceFile
    ? path.resolve(traceFile)
    : (artifactCsv && fs.existsSync(artifactCsv) ? artifactCsv : (fs.existsSync(defaultTrace) ? defaultTrace : null));
  let derived = null;
  if (chosenTrace) {
    if (!fs.existsSync(chosenTrace)) throw new Error(`trace file not found: ${chosenTrace}`);
    derived = parsePresentCsv(fs.readFileSync(chosenTrace, "utf8"));
  }

  if (write && (derived || existingPerf)) {
    const next = { ...(existingPerf || {}) };
    if (derived) {
      next.artifact = next.artifact || path.basename(chosenTrace).replace(/\.[^.]+$/, "");
      next.primaryFrameMs = derived.primaryFrameMs;
      next.frameDeltaMs = derived.frameDeltaMs;
      next.measuredCases = next.measuredCases || 1;
    } else if (Array.isArray(next.primaryFrameMs) && next.primaryFrameMs.length >= 2 && next.primaryFrameMs.every((v) => Number.isFinite(v) && v > 0)) {
      next.frameDeltaMs = [];
      for (let i = 1; i < next.primaryFrameMs.length; i++) {
        next.frameDeltaMs.push(Number(Math.abs(next.primaryFrameMs[i] - next.primaryFrameMs[i - 1]).toFixed(3)));
      }
    }
    if (Array.isArray(next.deviceProfiles)) {
      next.deviceProfiles = next.deviceProfiles.map((row) => {
        if (!row || typeof row !== "object" || Array.isArray(row)) return row;
        const copy = { ...row };
        if (typeof copy.trace === "string" && copy.trace.trim()) {
          const p = tracePathFor(intakeDir, copy.trace.trim());
          if (!fs.existsSync(p)) throw new Error(`device profile trace not found: ${p}`);
          const d = parsePresentCsv(fs.readFileSync(p, "utf8"));
          copy.sampleCount = d.primaryFrameMs.length;
          copy.p95Ms = Number(pct(d.primaryFrameMs, 95).toFixed(3));
          delete copy.frameMs;
        } else if (Array.isArray(copy.frameMs) && copy.frameMs.length >= 2 && copy.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
          copy.sampleCount = copy.frameMs.length;
          copy.p95Ms = Number(pct(copy.frameMs, 95).toFixed(3));
        }
        return copy;
      });
    }
    delete next.captureMinutes;
    fs.writeFileSync(perfPath, JSON.stringify(next, null, 2) + "\n");
  } else if (existingPerf) {
    const perf = existingPerf;
    if (derived) {
      if (!Array.isArray(perf.primaryFrameMs) || perf.primaryFrameMs.length !== derived.primaryFrameMs.length) {
        issues.push(`performance.json primaryFrameMs length (${perf.primaryFrameMs?.length ?? 0}) differs from ${path.basename(chosenTrace)} (${derived.primaryFrameMs.length}); run prepare-intake.mjs with --write to derive it.`);
      } else {
        const mm = firstArrayMismatch(perf.primaryFrameMs, derived.primaryFrameMs);
        if (mm) {
          issues.push(`performance.json primaryFrameMs[${mm.index}] (${mm.actual}) differs from ${path.basename(chosenTrace)} (${mm.expected}); run prepare-intake.mjs with --write to derive it.`);
        }
      }
    }
    if (Array.isArray(perf.primaryFrameMs) && perf.primaryFrameMs.length >= 2) {
      const validFrames = perf.primaryFrameMs.every((v) => Number.isFinite(v) && v > 0);
      if (validFrames) {
        const expectedDeltas = [];
        for (let i = 1; i < perf.primaryFrameMs.length; i++) {
          expectedDeltas.push(Number(Math.abs(perf.primaryFrameMs[i] - perf.primaryFrameMs[i - 1]).toFixed(3)));
        }
        if (!Array.isArray(perf.frameDeltaMs) || perf.frameDeltaMs.length !== expectedDeltas.length) {
          issues.push(`performance.json frameDeltaMs length (${perf.frameDeltaMs?.length ?? 0}) must equal primaryFrameMs.length - 1 (${expectedDeltas.length}); run prepare-intake.mjs with --write to derive it.`);
        } else {
          const dm = firstArrayMismatch(perf.frameDeltaMs, expectedDeltas);
          if (dm) {
            issues.push(`performance.json frameDeltaMs[${dm.index}] (${dm.actual}) does not match |primaryFrameMs[${dm.index + 1}] - primaryFrameMs[${dm.index}]| (${dm.expected}); run prepare-intake.mjs with --write to recompute.`);
          }
        }
      }
    }
    if (Array.isArray(perf.deviceProfiles)) {
      for (const row of perf.deviceProfiles) {
        const label = row?.device || row?.caseId || "unknown";
        if (!row || typeof row !== "object" || Array.isArray(row)) {
          issues.push("performance.json deviceProfiles contains a non-object row.");
          continue;
        }
        let rawFrames = null;
        if (typeof row.trace === "string" && row.trace.trim()) {
          const p = tracePathFor(intakeDir, row.trace.trim());
          if (fs.existsSync(p)) {
            const d = parsePresentCsv(fs.readFileSync(p, "utf8"));
            rawFrames = d.primaryFrameMs;
            if (row.frameMs !== undefined) {
              if (!Array.isArray(row.frameMs) || row.frameMs.length !== rawFrames.length || firstArrayMismatch(row.frameMs, rawFrames)) {
                issues.push(`performance.json deviceProfiles row "${label}" frameMs does not match ${path.relative(intakeDir, p)}; run prepare-intake.mjs with --write.`);
              }
            }
          } else if (Array.isArray(row.frameMs) && row.frameMs.length >= 2 && row.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
            rawFrames = row.frameMs;
          } else {
            const tracesDir = path.join(intakeDir, "traces");
            const hasAnyCsv = fs.existsSync(tracesDir) && fs.readdirSync(tracesDir).some((f) => f.endsWith(".csv"));
            if (hasAnyCsv || !Number.isSafeInteger(row.sampleCount) || row.sampleCount < 1 || !Number.isFinite(row.p95Ms) || row.p95Ms <= 0) {
              issues.push(`performance.json deviceProfiles row "${label}" names trace "${row.trace}", but ${path.relative(intakeDir, p)} does not exist.`);
            }
            continue;
          }
        } else if (Array.isArray(row.frameMs) && row.frameMs.length >= 2 && row.frameMs.every((v) => Number.isFinite(v) && v > 0)) {
          rawFrames = row.frameMs;
        } else {
          issues.push(`performance.json deviceProfiles row "${label}" must name a raw CSV trace in "trace" under traces/ (or supply raw positive present intervals in frameMs); do not rely on a hand-typed p95Ms alone.`);
          continue;
        }
        if (!Number.isSafeInteger(row.sampleCount) || row.sampleCount !== rawFrames.length) {
          issues.push(`performance.json deviceProfiles row "${label}" sampleCount (${row.sampleCount}) does not match raw frame count (${rawFrames.length}); run prepare-intake.mjs with --write to compute it.`);
        }
        const expectedP95 = Number(pct(rawFrames, 95).toFixed(3));
        if (!Number.isFinite(row.p95Ms) || Math.abs(row.p95Ms - expectedP95) > 0.002) {
          issues.push(`performance.json deviceProfiles row "${label}" p95Ms (${row.p95Ms}) does not match p95 of raw frames (${expectedP95}); run prepare-intake.mjs with --write to compute it.`);
        }
      }
    }
  }

  let shaCheck = "skipped";
  const idPath = path.join(intakeDir, "identity.json");
  if (fs.existsSync(idPath)) {
    const id = readJsonObject(idPath);
    const reported = typeof id.traceReportedSha === "string" ? id.traceReportedSha.trim() : "";
    const live = typeof profile.liveSha === "string" ? profile.liveSha.trim() : "";
    if (!reported) {
      shaCheck = "missing-reported-sha";
      issues.push("identity.json needs a non-empty traceReportedSha.");
    } else {
      const matches = reported === live;
      shaCheck = matches ? "match" : "mismatch";
      if (write) {
        id.traceMatchesLiveSha = matches;
        fs.writeFileSync(idPath, JSON.stringify(id, null, 2) + "\n");
      } else if (id.traceMatchesLiveSha === true && !matches) {
        issues.push(`identity.json sets traceMatchesLiveSha true, but traceReportedSha (${reported}) differs from profile.liveSha (${live}).`);
      }
    }
  }

  return {
    status: issues.length ? "FAIL" : "PASS",
    traceParsed: chosenTrace ? path.basename(chosenTrace) : null,
    frames: derived ? derived.primaryFrameMs.length : null,
    captureMinutes: derived ? derived.captureMinutes : null,
    shaCheck,
    issues,
  };
}

export function checkIntake(intakeDir) {
  return verifyIntake(intakeDir, { write: false });
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-dir>");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir);
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
```

## fixtures/good-pack.json (synthetic)

```json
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
  "frameP95BudgetMs": 17.7,
  "frameP99BudgetMs": 25,
  "hitchThresholdMs": 25,
  "hitchesPerMinMax": 2,
  "pacingDeltaP95MaxMs": 3,
  "minFrameSamples": 1800,
  "extraProfiles": [
   "desktop",
   "mid-phone"
  ],
  "extraFrameBudgetsMs": {
   "desktop": 17.7,
   "mid-phone": 20
  },
  "knownSeedsMin": 3,
  "heldOutSeedsMin": 1,
  "openingJourney": "Launch build, press Play, and reach first controllable moment in the starter arena.",
  "coreJourney": "Complete one full synthetic round from spawn through combat encounter to reward screen.",
  "primaryDevice": "primary-desktop",
  "refreshHz": 60,
  "minStabilitySessions": 100,
  "minExtraFrameSamples": 300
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
   "durationS": [
    8,
    9,
    10
   ],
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
   "heapPostCleanupMb": [
    80,
    80,
    79,
    79,
    78
   ],
   "artifact": "art-stability",
   "measuredCases": 100
  },
  "performance": {
   "primaryFrameMs": [
    14.68,
    15.91,
    15.68,
    15.44,
    15.87,
    15.62,
    15.36,
    15.09,
    15.49,
    15.22,
    14.95,
    14.68,
    15.08,
    14.82,
    14.56,
    15.75,
    14.73,
    14.49,
    15.72,
    15.5,
    14.51,
    15.76,
    15.57,
    15.39,
    15.89,
    15.71,
    15.55,
    15.38,
    15.89,
    15.72,
    15.55,
    15.38,
    15.87,
    15.68,
    15.48,
    15.28,
    15.73,
    15.5,
    15.26,
    15.69,
    15.43,
    15.16,
    16.33,
    15.26,
    16.42,
    16.12,
    15.83,
    16.2,
    15.9,
    15.6,
    15.3,
    15.69,
    15.4,
    15.13,
    14.86,
    15.28,
    15.03,
    14.79,
    14.56,
    15.01,
    14.8,
    14.59,
    15.84,
    14.86,
    14.67,
    15.92,
    15.73,
    14.75,
    16,
    15.79,
    15.57,
    16.02,
    15.79,
    15.55,
    15.97,
    15.7,
    15.43,
    15.15,
    15.53,
    15.23,
    14.93,
    14.62,
    14.98,
    14.66,
    14.34,
    14.03,
    14.39,
    14.09,
    15.24,
    14.95,
    13.89,
    15.07,
    14.81,
    14.55,
    14.99,
    14.76,
    14.53,
    14.32,
    14.79,
    14.59,
    14.4,
    14.21,
    14.7,
    14.51,
    14.33,
    14.13,
    14.61,
    14.41,
    14.2,
    14.66,
    14.43,
    14.2,
    15.4,
    14.37,
    14.11,
    15.29,
    15.01,
    13.96,
    15.12,
    14.83,
    14.54,
    14.93,
    14.64,
    14.36,
    14.08,
    14.49,
    14.22,
    13.97,
    13.73,
    14.17,
    13.95,
    13.74,
    14.99,
    14.03,
    13.85,
    15.12,
    14.96,
    14.02,
    15.31,
    15.15,
    15,
    15.51,
    15.35,
    15.18,
    15.01,
    15.5,
    15.31,
    15.11,
    15.57,
    15.35,
    15.13,
    14.89,
    15.31,
    15.06,
    14.8,
    14.53,
    14.94,
    14.67,
    14.39,
    15.57,
    14.53,
    15.72,
    15.46,
    15.21,
    15.64,
    15.41,
    15.19,
    14.97,
    15.44,
    15.25,
    15.06,
    14.88,
    15.38,
    15.22,
    15.05,
    14.89,
    15.4,
    15.24,
    15.08,
    16.36,
    15.4,
    15.22,
    16.47,
    15.49,
    15.28,
    16.5,
    16.27,
    15.24,
    16.43,
    16.17,
    15.89,
    16.28,
    16,
    15.7,
    15.41,
    15.78,
    15.49,
    15.19,
    14.9,
    15.29,
    15.02,
    14.75,
    14.49,
    14.91,
    14.66,
    15.88,
    15.66,
    14.66,
    15.9,
    15.7,
    15.5,
    18.4,
    15.79,
    15.6,
    15.4,
    15.88,
    15.68,
    15.47,
    15.93,
    15.71,
    15.47,
    15.23,
    15.65,
    15.39,
    15.11,
    14.83,
    15.21,
    14.91,
    14.6,
    15.74,
    14.65,
    14.33,
    15.47,
    15.15,
    14.07,
    15.21,
    14.91,
    14.62,
    15.01,
    14.74,
    14.47,
    14.22,
    14.65,
    14.42,
    14.2,
    13.99,
    14.45,
    14.25,
    14.06,
    15.31,
    14.35,
    14.16,
    15.41,
    14.44,
    14.24,
    15.48,
    15.27,
    14.27,
    15.48,
    15.24,
    14.99,
    15.41,
    15.14,
    14.86,
    14.58,
    14.97,
    14.68,
    14.38,
    14.09,
    14.47,
    14.18,
    13.89,
    13.61,
    14.01,
    13.75,
    13.49,
    14.7,
    13.69,
    14.91,
    14.7,
    14.5,
    14.98,
    14.8,
    14.62,
    14.45,
    14.96,
    14.8,
    14.64,
    14.48,
    14.99,
    14.83,
    14.65,
    15.15,
    14.96,
    14.77,
    14.57,
    15.03,
    14.81,
    14.57,
    15.78,
    14.76,
    14.5,
    15.69,
    15.42,
    14.38,
    15.56,
    15.28,
    15.02,
    15.42,
    15.16,
    14.91,
    14.66,
    15.09,
    14.87,
    14.65,
    14.44,
    14.91,
    14.72,
    14.54,
    14.36,
    14.87,
    14.7,
    15.99,
    15.84,
    14.9,
    16.19,
    16.03,
    15.08,
    16.36,
    16.18,
    15.99,
    16.46,
    16.25,
    16.03,
    15.79,
    16.22,
    15.97,
    15.7,
    15.43,
    15.83,
    15.54,
    15.25,
    14.96,
    15.35,
    15.05,
    14.77,
    15.93,
    14.88,
    14.61,
    15.79,
    15.54,
    14.51,
    15.73,
    15.5,
    15.28,
    15.74,
    15.54,
    15.34,
    15.15,
    15.63,
    15.44,
    15.25,
    15.74,
    15.54,
    15.34,
    15.14,
    15.6,
    15.38,
    15.14,
    16.35,
    15.32,
    15.06,
    16.24,
    15.95,
    14.88,
    16.04,
    15.73,
    15.42,
    15.78,
    15.46,
    15.14,
    14.83,
    15.19,
    14.89,
    14.59,
    14.3,
    14.69,
    14.42,
    14.15,
    13.9,
    14.33,
    14.1,
    13.88,
    15.11,
    14.13,
    15.38,
    15.18,
    14.21,
    15.46,
    15.27,
    15.07,
    15.54,
    15.34,
    15.12,
    14.9,
    15.35,
    15.11,
    14.86,
    14.61,
    15.02,
    14.74,
    14.46,
    14.17,
    14.55,
    14.26,
    13.96,
    15.11,
    14.03,
    13.74,
    14.9,
    14.61,
    13.56,
    14.74,
    14.48,
    14.24,
    14.67,
    14.45,
    14.23,
    14.03,
    14.5,
    14.32,
    14.14,
    13.97,
    14.47,
    14.31,
    14.14,
    14.65,
    14.49,
    14.32,
    15.59,
    14.63,
    14.44,
    15.69,
    15.49,
    14.49,
    15.72,
    15.48,
    15.24,
    15.66,
    15.4,
    15.14,
    14.87,
    15.27,
    15,
    14.73,
    14.46,
    14.86,
    14.6,
    14.35,
    14.1,
    14.54,
    14.31,
    14.1,
    15.34,
    14.37,
    14.18,
    15.45,
    15.28,
    14.33,
    15.62,
    15.47,
    15.99,
    15.83,
    15.67,
    15.51,
    16.02,
    15.85,
    15.67,
    15.48,
    15.95,
    15.75,
    15.53,
    15.29,
    15.73,
    15.48,
    15.21,
    16.4,
    15.35,
    15.06,
    16.23,
    15.95,
    14.88,
    16.05,
    15.76,
    15.49,
    15.89,
    15.62,
    15.36,
    15.12,
    15.55,
    15.32,
    15.1,
    14.88,
    15.35,
    15.15,
    14.96,
    15.45,
    15.26,
    15.08,
    14.89,
    15.38,
    15.19,
    16.44,
    16.24,
    15.25,
    16.48,
    16.25,
    16.01,
    16.43,
    16.17,
    15.9,
    15.62,
    16,
    15.7,
    15.4,
    15.09,
    15.45,
    15.13,
    14.82,
    14.5,
    14.87,
    14.56,
    14.27,
    15.43,
    14.37,
    14.1,
    15.29,
    15.04,
    14.02,
    15.24,
    15.01,
    14.02,
    15.26,
    15.06,
    14.86,
    15.34,
    15.14,
    14.94,
    14.75,
    15.21,
    15,
    14.79,
    14.56,
    15,
    14.76,
    14.51,
    15.7,
    14.65,
    14.37,
    15.53,
    15.24,
    14.16,
    15.31,
    15.01,
    14.7,
    15.08,
    14.78,
    14.48,
    14.19,
    14.59,
    14.31,
    14.05,
    13.8,
    14.23,
    14.01,
    13.79,
    13.58,
    14.05,
    13.86,
    13.68,
    14.18,
    14.01,
    13.84,
    15.12,
    14.17,
    14,
    15.28,
    19.6,
    15.58,
    15.39,
    15.18,
    14.97,
    15.42,
    15.19,
    14.95,
    14.7,
    15.12,
    14.86,
    14.59,
    14.32,
    14.72,
    14.44,
    14.17,
    15.35,
    14.31,
    14.05,
    15.24,
    15,
    13.99,
    15.21,
    15,
    14.79,
    15.27,
    15.08,
    14.91,
    15.41,
    15.24,
    15.09,
    14.93,
    15.45,
    15.3,
    15.14,
    14.98,
    15.49,
    15.32,
    15.14,
    14.96,
    15.43,
    15.22,
    16.46,
    16.23,
    15.21,
    16.41,
    16.16,
    15.89,
    16.29,
    16.01,
    15.73,
    15.45,
    15.84,
    15.56,
    15.29,
    15.01,
    15.42,
    15.16,
    14.91,
    14.67,
    15.11,
    14.88,
    14.67,
    15.14,
    14.94,
    14.74,
    16.01,
    15.05,
    14.87,
    16.14,
    15.96,
    15,
    16.26,
    16.07,
    15.87,
    16.34,
    16.12,
    15.89,
    15.65,
    16.08,
    15.82,
    15.55,
    15.27,
    15.65,
    15.35,
    15.05,
    16.19,
    15.1,
    14.79,
    15.93,
    15.62,
    14.54,
    15.69,
    15.39,
    15.1,
    15.5,
    15.23,
    14.97,
    14.72,
    15.16,
    14.93,
    14.7,
    15.16,
    14.96,
    14.75,
    14.55,
    15.03,
    14.83,
    14.63,
    14.43,
    14.9,
    14.68,
    14.46,
    15.68,
    14.67,
    14.42,
    15.62,
    15.35,
    15.75,
    15.46,
    15.17,
    14.88,
    15.25,
    14.94,
    14.63,
    14.32,
    14.69,
    14.39,
    14.09,
    13.8,
    14.19,
    13.91,
    13.65,
    14.84,
    13.82,
    13.59,
    14.82,
    13.83,
    13.63,
    14.88,
    14.7,
    13.74,
    15.01,
    14.84,
    14.67,
    15.17,
    14.99,
    14.81,
    14.62,
    15.1,
    14.9,
    14.69,
    14.48,
    14.92,
    14.69,
    14.44,
    14.19,
    14.6,
    14.33,
    14.06,
    15.24,
    14.18,
    15.35,
    15.08,
    14.81,
    15.21,
    14.95,
    14.7,
    14.45,
    14.89,
    14.66,
    14.45,
    14.92,
    14.72,
    14.54,
    14.36,
    14.86,
    14.7,
    14.54,
    14.39,
    14.91,
    14.76,
    14.6,
    15.9,
    14.95,
    14.78,
    16.06,
    15.87,
    14.89,
    16.14,
    15.92,
    15.69,
    16.13,
    15.88,
    15.63,
    15.36,
    15.77,
    15.49,
    15.22,
    14.94,
    15.33,
    15.06,
    14.78,
    15.97,
    14.93,
    14.68,
    15.88,
    14.87,
    14.64,
    15.88,
    15.67,
    14.69,
    15.95,
    15.76,
    15.58,
    16.07,
    15.9,
    15.73,
    15.55,
    16.05,
    15.86,
    15.67,
    15.48,
    15.95,
    15.73,
    15.51,
    15.27,
    15.7,
    15.44,
    15.17,
    16.35,
    15.28,
    14.99,
    16.14,
    15.83,
    16.2,
    15.89,
    15.58,
    15.27,
    15.65,
    15.35,
    15.06,
    14.77,
    15.17,
    14.91,
    14.65,
    15.08,
    14.84,
    14.61,
    14.4,
    14.86,
    14.65,
    14.45,
    15.7,
    14.72,
    14.53,
    15.78,
    15.57,
    14.59,
    15.82,
    15.6,
    15.37,
    15.8,
    15.55,
    15.29,
    15.02,
    15.41,
    15.12,
    14.83,
    14.53,
    14.89,
    14.59,
    14.27,
    13.96,
    14.33,
    14.02,
    13.72,
    14.87,
    13.81,
    14.98,
    14.72,
    13.68,
    14.89,
    14.65,
    14.43,
    14.88,
    14.68,
    14.48,
    14.29,
    14.78,
    14.6,
    14.42,
    14.24,
    14.73,
    14.55,
    14.37,
    14.17,
    14.65,
    14.44,
    14.23,
    15.45,
    14.44,
    14.2,
    15.4,
    15.14,
    14.1,
    15.27,
    15,
    14.72,
    15.11,
    14.83,
    14.55,
    14.28,
    14.68,
    14.42,
    14.16,
    14.59,
    14.35,
    14.13,
    13.91,
    14.38,
    14.18,
    14,
    15.27,
    14.32,
    14.16,
    15.45,
    15.3,
    14.37,
    15.67,
    15.51,
    15.35,
    15.86,
    15.69,
    15.51,
    15.32,
    15.8,
    15.59,
    15.37,
    15.15,
    15.58,
    15.34,
    15.08,
    14.82,
    15.23,
    14.95,
    14.68,
    15.86,
    14.8,
    14.53,
    15.71,
    14.67,
    15.87,
    15.62,
    15.38,
    15.82,
    15.6,
    15.39,
    15.19,
    15.67,
    15.48,
    15.3,
    15.12,
    15.63,
    15.46,
    15.29,
    15.12,
    15.62,
    15.44,
    15.25,
    16.51,
    15.53,
    15.32,
    16.55,
    16.32,
    15.3,
    16.49,
    16.23,
    15.95,
    16.34,
    16.05,
    15.76,
    15.46,
    15.82,
    15.52,
    15.21,
    14.91,
    15.29,
    14.99,
    14.71,
    15.1,
    14.83,
    14.57,
    14.32,
    14.75,
    14.52,
    15.74,
    15.53,
    14.54,
    15.79,
    15.59,
    15.39,
    15.87,
    15.67,
    15.47,
    15.27,
    15.73,
    15.51,
    15.29,
    15.06,
    15.48,
    15.23,
    14.97,
    14.7,
    15.09,
    14.8,
    14.5,
    15.64,
    14.56,
    14.25,
    15.38,
    15.07,
    13.98,
    15.12,
    14.82,
    13.74,
    14.9,
    14.62,
    14.36,
    14.77,
    14.52,
    14.28,
    14.06,
    14.51,
    14.3,
    14.1,
    13.91,
    14.39,
    14.21,
    14.02,
    15.29,
    14.33,
    14.14,
    15.4,
    15.2,
    14.22,
    21.8,
    15.23,
    15.01,
    15.44,
    15.19,
    14.93,
    14.67,
    15.07,
    14.79,
    14.51,
    14.22,
    14.61,
    14.33,
    14.04,
    14.44,
    14.17,
    13.9,
    13.64,
    14.07,
    13.83,
    13.6,
    14.83,
    13.85,
    15.1,
    14.92,
    14.74,
    15.24,
    15.08,
    14.92,
    14.76,
    15.28,
    15.13,
    14.97,
    14.81,
    15.32,
    15.15,
    14.96,
    14.77,
    15.25,
    15.04,
    14.82,
    16.04,
    15.03,
    14.78,
    15.98,
    15.72,
    14.67,
    15.85,
    15.58,
    14.53,
    15.71,
    15.44,
    15.18,
    15.59,
    15.34,
    15.1,
    14.86,
    15.31,
    15.09,
    14.89,
    14.69,
    15.17,
    14.99,
    14.82,
    14.65,
    15.15,
    14.99,
    16.27,
    16.11,
    15.16,
    16.44,
    16.25,
    16.07,
    16.54,
    16.33,
    16.12,
    15.89,
    16.32,
    16.07,
    15.81,
    15.54,
    15.93,
    15.64,
    15.35,
    15.05,
    15.43,
    15.13,
    14.83,
    15.2,
    14.91,
    14.62,
    15.79,
    14.74,
    14.48,
    15.67,
    15.42,
    14.41,
    15.63,
    15.41,
    15.2,
    15.67,
    15.47,
    15.27,
    15.07,
    15.55,
    15.36,
    15.16,
    14.95,
    15.42,
    15.2,
    14.98,
    16.19,
    15.17,
    14.92,
    16.1,
    15.83,
    14.77,
    15.92,
    15.62,
    15.32,
    15.68,
    15.37,
    15.05,
    15.41,
    15.09,
    14.78,
    14.48,
    14.85,
    14.56,
    14.28,
    14.01,
    14.42,
    14.18,
    13.94,
    13.71,
    14.16,
    13.95,
    13.74,
    15,
    14.03,
    15.29,
    15.1,
    14.91,
    15.4,
    15.2,
    15.01,
    14.8,
    15.27,
    15.05,
    14.82,
    14.58,
    15.01,
    14.75,
    14.49,
    14.22,
    14.61,
    14.33,
    14.04,
    14.43,
    14.14,
    13.85,
    15.01,
    13.95,
    13.67,
    14.86,
    14.6,
    13.57,
    14.78,
    14.55,
    14.33,
    14.79,
    14.59,
    14.4,
    14.22,
    14.72,
    14.56,
    14.4,
    14.24,
    14.76,
    14.6,
    14.44,
    14.28,
    14.78,
    14.6,
    15.87,
    15.68,
    14.7,
    15.94,
    15.72,
    15.49,
    15.92,
    15.68,
    15.42,
    15.16,
    15.56,
    15.29,
    15.02,
    15.42,
    15.16,
    14.89,
    14.63,
    15.05,
    14.8,
    14.56,
    14.33,
    14.78,
    14.57,
    14.37,
    15.62,
    14.66,
    14.48,
    15.76,
    15.6,
    14.66,
    15.95,
    15.79,
    15.62,
    16.13,
    15.96,
    15.78,
    15.6,
    16.08,
    15.87,
    15.66,
    15.43,
    15.87,
    15.62,
    15.36,
    16.54,
    15.49,
    15.21,
    16.37,
    15.3,
    15.01,
    16.16,
    15.86,
    14.79,
    15.96,
    15.68,
    15.4,
    15.81,
    15.55,
    15.3,
    15.06,
    15.5,
    15.27,
    15.06,
    14.85,
    15.32,
    15.13,
    14.94,
    14.74,
    15.22,
    15.03,
    14.83,
    16.08,
    15.1,
    16.33,
    16.11,
    15.87,
    16.3,
    16.05,
    15.78,
    15.51,
    15.9,
    15.6,
    15.3,
    15.67,
    15.36,
    15.04,
    14.73,
    15.08,
    14.77,
    14.46,
    14.15,
    14.53,
    14.24,
    13.96,
    15.13,
    14.1,
    13.84,
    15.05,
    14.82,
    13.83,
    15.06,
    14.86,
    14.66,
    15.13,
    14.94,
    14.75,
    14.56,
    15.04,
    14.84,
    14.64,
    14.43,
    14.89,
    14.66,
    14.43,
    14.18,
    14.6,
    14.34,
    15.52,
    14.47,
    14.18,
    15.34,
    15.05,
    13.98,
    15.14,
    14.84,
    14.55,
    14.94,
    14.66,
    14.38,
    14.12,
    14.54,
    14.3,
    14.06,
    13.84,
    14.3,
    14.1,
    13.91,
    13.73,
    14.23,
    14.06,
    13.89,
    15.18,
    14.24,
    14.08,
    15.37,
    15.2,
    14.25,
    15.53,
    15.34,
    15.14,
    15.61,
    15.4,
    15.17,
    14.94,
    15.37,
    15.12,
    14.86,
    15.27,
    15,
    14.73,
    14.46,
    14.86,
    14.6,
    14.33,
    15.52,
    14.49,
    14.24,
    15.46,
    15.23,
    14.24,
    15.48,
    15.28,
    15.09,
    15.58,
    15.41,
    15.24,
    15.08,
    15.6,
    15.44,
    15.28,
    15.12,
    15.63,
    15.46,
    15.29,
    15.11,
    15.59,
    15.38,
    15.17,
    16.4,
    15.39,
    15.14,
    16.34,
    15.3,
    16.48,
    16.2,
    15.91,
    16.3,
    16.01,
    15.72,
    15.43,
    15.81,
    15.53,
    15.26,
    14.99,
    15.4,
    15.15,
    14.9,
    14.67,
    15.11,
    14.9,
    14.69,
    15.94,
    14.96,
    14.77,
    16.03,
    15.85,
    14.88,
    16.14,
    15.95,
    15.75,
    16.21,
    16,
    15.78,
    15.54,
    15.97,
    15.72,
    15.46,
    15.85,
    15.57,
    15.28,
    14.98,
    15.34,
    15.03,
    14.72,
    15.85,
    14.76,
    14.44,
    15.58,
    15.28,
    14.21,
    15.37,
    15.08,
    14.81,
    15.23,
    14.98,
    14.74,
    14.5,
    14.95,
    14.74,
    14.53,
    14.33,
    14.81,
    14.61,
    14.42,
    14.22,
    14.7,
    14.5,
    14.29,
    15.53,
    14.53,
    14.3,
    15.51,
    14.48,
    14.22,
    15.4,
    15.13,
    15.52,
    15.23,
    14.94,
    14.64,
    15.01,
    14.71,
    19.2,
    14.12,
    14.5,
    14.21,
    13.94,
    13.67,
    14.09,
    13.84,
    13.6,
    14.83,
    13.84,
    13.63,
    14.89,
    14.7,
    13.75,
    15.02,
    14.86,
    14.69,
    15.2,
    15.04,
    14.87,
    14.7,
    15.19,
    15.01,
    14.82,
    14.62,
    15.08,
    14.86,
    14.63,
    15.07,
    14.82,
    14.57,
    14.31,
    14.72,
    14.45,
    14.18,
    15.35,
    14.31,
    15.49,
    15.22,
    14.96,
    15.38,
    15.14,
    14.9,
    14.68,
    15.14,
    14.93,
    14.74,
    14.55,
    15.05,
    14.87,
    14.71,
    14.55,
    15.07,
    14.91,
    14.76,
    16.05,
    15.11,
    14.95,
    16.23,
    16.04,
    15.08,
    16.33,
    16.12,
    15.12,
    16.34,
    16.1,
    15.84,
    16.26,
    15.99,
    15.71,
    15.43,
    15.82,
    15.54,
    15.25,
    14.97,
    15.36,
    15.08,
    14.81,
    16,
    14.97,
    14.72,
    15.93,
    15.7,
    14.71,
    15.95,
    15.75,
    15.55,
    16.03,
    15.84,
    15.66,
    15.48,
    15.97,
    15.78,
    15.59,
    15.39,
    15.86,
    15.65,
    15.43,
    15.87,
    15.63,
    15.38,
    15.11,
    15.51,
    15.23,
    14.94,
    16.09,
    15.01,
    14.7,
    15.83,
    15.52,
    15.88,
    15.57,
    15.26,
    14.96,
    15.33,
    15.05,
    14.77,
    14.5,
    14.91,
    14.66,
    14.42,
    14.19,
    14.64,
    14.43,
    14.22,
    15.47,
    14.49,
    14.3,
    15.55,
    15.35,
    14.37,
    15.62,
    15.41,
    14.41,
    15.64,
    15.4,
    15.16,
    15.57,
    15.31,
    15.04,
    14.76,
    15.14,
    14.85,
    14.55,
    14.24,
    14.61,
    14.31,
    14.01,
    13.71,
    14.09,
    13.8,
    13.52,
    14.7,
    13.66,
    14.86,
    14.62,
    14.39,
    14.85,
    14.64,
    14.44,
    14.25,
    14.74,
    14.57,
    14.39,
    14.22,
    14.73,
    14.56,
    14.39,
    14.21,
    14.7,
    14.51,
    14.32,
    14.78,
    14.57,
    14.34,
    15.56,
    14.54,
    14.29,
    15.49,
    15.22,
    14.17,
    15.35,
    15.08,
    14.8,
    15.2,
    14.93,
    14.67,
    14.41,
    14.83,
    14.59,
    14.35,
    14.13,
    14.59,
    14.38,
    14.19,
    15.45,
    14.5,
    14.33,
    15.62,
    15.46,
    20.4,
    15.83,
    15.67,
    15.52,
    16.03,
    15.87,
    15.7,
    16.19,
    16,
    15.8,
    15.59,
    16.05,
    15.82,
    15.58,
    15.33,
    15.74,
    15.48,
    15.21,
    14.93,
    15.32,
    15.04,
    14.76,
    15.93,
    14.88,
    14.61,
    15.79,
    15.53,
    15.96,
    15.72,
    15.49,
    15.27,
    15.73,
    15.52,
    15.33,
    15.14,
    15.62,
    15.44,
    15.26,
    15.09,
    15.58,
    15.4,
    15.21,
    15.69,
    15.49,
    15.28,
    16.51,
    15.51,
    15.27,
    16.47,
    16.21,
    15.16,
    16.33,
    16.04,
    15.74,
    16.11,
    15.8,
    15.49,
    15.18,
    15.54,
    15.23,
    14.93,
    14.63,
    15.01,
    14.72,
    14.45,
    14.18,
    14.6,
    14.35,
    14.11,
    15.33,
    14.33,
    15.57,
    15.36,
    15.16,
    15.64,
    15.44,
    15.24,
    15.04,
    15.51,
    15.3,
    15.09,
    15.54,
    15.31,
    15.07,
    14.82,
    15.23,
    14.97,
    14.69,
    14.4,
    14.79,
    14.49,
    14.18,
    15.33,
    14.24,
    13.93,
    15.07,
    14.77,
    13.7,
    14.85,
    14.57,
    14.3,
    14.71,
    14.45,
    14.21,
    13.98,
    14.43,
    14.22,
    14.02,
    13.83,
    14.31
   ],
   "frameDeltaMs": [
    1.23,
    0.23,
    0.24,
    0.43,
    0.25,
    0.26,
    0.27,
    0.4,
    0.27,
    0.27,
    0.27,
    0.4,
    0.26,
    0.26,
    1.19,
    1.02,
    0.24,
    1.23,
    0.22,
    0.99,
    1.25,
    0.19,
    0.18,
    0.5,
    0.18,
    0.16,
    0.17,
    0.51,
    0.17,
    0.17,
    0.17,
    0.49,
    0.19,
    0.2,
    0.2,
    0.45,
    0.23,
    0.24,
    0.43,
    0.26,
    0.27,
    1.17,
    1.07,
    1.16,
    0.3,
    0.29,
    0.37,
    0.3,
    0.3,
    0.3,
    0.39,
    0.29,
    0.27,
    0.27,
    0.42,
    0.25,
    0.24,
    0.23,
    0.45,
    0.21,
    0.21,
    1.25,
    0.98,
    0.19,
    1.25,
    0.19,
    0.98,
    1.25,
    0.21,
    0.22,
    0.45,
    0.23,
    0.24,
    0.42,
    0.27,
    0.27,
    0.28,
    0.38,
    0.3,
    0.3,
    0.31,
    0.36,
    0.32,
    0.32,
    0.31,
    0.36,
    0.3,
    1.15,
    0.29,
    1.06,
    1.18,
    0.26,
    0.26,
    0.44,
    0.23,
    0.23,
    0.21,
    0.47,
    0.2,
    0.19,
    0.19,
    0.49,
    0.19,
    0.18,
    0.2,
    0.48,
    0.2,
    0.21,
    0.46,
    0.23,
    0.23,
    1.2,
    1.03,
    0.26,
    1.18,
    0.28,
    1.05,
    1.16,
    0.29,
    0.29,
    0.39,
    0.29,
    0.28,
    0.28,
    0.41,
    0.27,
    0.25,
    0.24,
    0.44,
    0.22,
    0.21,
    1.25,
    0.96,
    0.18,
    1.27,
    0.16,
    0.94,
    1.29,
    0.16,
    0.15,
    0.51,
    0.16,
    0.17,
    0.17,
    0.49,
    0.19,
    0.2,
    0.46,
    0.22,
    0.22,
    0.24,
    0.42,
    0.25,
    0.26,
    0.27,
    0.41,
    0.27,
    0.28,
    1.18,
    1.04,
    1.19,
    0.26,
    0.25,
    0.43,
    0.23,
    0.22,
    0.22,
    0.47,
    0.19,
    0.19,
    0.18,
    0.5,
    0.16,
    0.17,
    0.16,
    0.51,
    0.16,
    0.16,
    1.28,
    0.96,
    0.18,
    1.25,
    0.98,
    0.21,
    1.22,
    0.23,
    1.03,
    1.19,
    0.26,
    0.28,
    0.39,
    0.28,
    0.3,
    0.29,
    0.37,
    0.29,
    0.3,
    0.29,
    0.39,
    0.27,
    0.27,
    0.26,
    0.42,
    0.25,
    1.22,
    0.22,
    1,
    1.24,
    0.2,
    0.2,
    2.9,
    2.61,
    0.19,
    0.2,
    0.48,
    0.2,
    0.21,
    0.46,
    0.22,
    0.24,
    0.24,
    0.42,
    0.26,
    0.28,
    0.28,
    0.38,
    0.3,
    0.31,
    1.14,
    1.09,
    0.32,
    1.14,
    0.32,
    1.08,
    1.14,
    0.3,
    0.29,
    0.39,
    0.27,
    0.27,
    0.25,
    0.43,
    0.23,
    0.22,
    0.21,
    0.46,
    0.2,
    0.19,
    1.25,
    0.96,
    0.19,
    1.25,
    0.97,
    0.2,
    1.24,
    0.21,
    1,
    1.21,
    0.24,
    0.25,
    0.42,
    0.27,
    0.28,
    0.28,
    0.39,
    0.29,
    0.3,
    0.29,
    0.38,
    0.29,
    0.29,
    0.28,
    0.4,
    0.26,
    0.26,
    1.21,
    1.01,
    1.22,
    0.21,
    0.2,
    0.48,
    0.18,
    0.18,
    0.17,
    0.51,
    0.16,
    0.16,
    0.16,
    0.51,
    0.16,
    0.18,
    0.5,
    0.19,
    0.19,
    0.2,
    0.46,
    0.22,
    0.24,
    1.21,
    1.02,
    0.26,
    1.19,
    0.27,
    1.04,
    1.18,
    0.28,
    0.26,
    0.4,
    0.26,
    0.25,
    0.25,
    0.43,
    0.22,
    0.22,
    0.21,
    0.47,
    0.19,
    0.18,
    0.18,
    0.51,
    0.17,
    1.29,
    0.15,
    0.94,
    1.29,
    0.16,
    0.95,
    1.28,
    0.18,
    0.19,
    0.47,
    0.21,
    0.22,
    0.24,
    0.43,
    0.25,
    0.27,
    0.27,
    0.4,
    0.29,
    0.29,
    0.29,
    0.39,
    0.3,
    0.28,
    1.16,
    1.05,
    0.27,
    1.18,
    0.25,
    1.03,
    1.22,
    0.23,
    0.22,
    0.46,
    0.2,
    0.2,
    0.19,
    0.48,
    0.19,
    0.19,
    0.49,
    0.2,
    0.2,
    0.2,
    0.46,
    0.22,
    0.24,
    1.21,
    1.03,
    0.26,
    1.18,
    0.29,
    1.07,
    1.16,
    0.31,
    0.31,
    0.36,
    0.32,
    0.32,
    0.31,
    0.36,
    0.3,
    0.3,
    0.29,
    0.39,
    0.27,
    0.27,
    0.25,
    0.43,
    0.23,
    0.22,
    1.23,
    0.98,
    1.25,
    0.2,
    0.97,
    1.25,
    0.19,
    0.2,
    0.47,
    0.2,
    0.22,
    0.22,
    0.45,
    0.24,
    0.25,
    0.25,
    0.41,
    0.28,
    0.28,
    0.29,
    0.38,
    0.29,
    0.3,
    1.15,
    1.08,
    0.29,
    1.16,
    0.29,
    1.05,
    1.18,
    0.26,
    0.24,
    0.43,
    0.22,
    0.22,
    0.2,
    0.47,
    0.18,
    0.18,
    0.17,
    0.5,
    0.16,
    0.17,
    0.51,
    0.16,
    0.17,
    1.27,
    0.96,
    0.19,
    1.25,
    0.2,
    1,
    1.23,
    0.24,
    0.24,
    0.42,
    0.26,
    0.26,
    0.27,
    0.4,
    0.27,
    0.27,
    0.27,
    0.4,
    0.26,
    0.25,
    0.25,
    0.44,
    0.23,
    0.21,
    1.24,
    0.97,
    0.19,
    1.27,
    0.17,
    0.95,
    1.29,
    0.15,
    0.52,
    0.16,
    0.16,
    0.16,
    0.51,
    0.17,
    0.18,
    0.19,
    0.47,
    0.2,
    0.22,
    0.24,
    0.44,
    0.25,
    0.27,
    1.19,
    1.05,
    0.29,
    1.17,
    0.28,
    1.07,
    1.17,
    0.29,
    0.27,
    0.4,
    0.27,
    0.26,
    0.24,
    0.43,
    0.23,
    0.22,
    0.22,
    0.47,
    0.2,
    0.19,
    0.49,
    0.19,
    0.18,
    0.19,
    0.49,
    0.19,
    1.25,
    0.2,
    0.99,
    1.23,
    0.23,
    0.24,
    0.42,
    0.26,
    0.27,
    0.28,
    0.38,
    0.3,
    0.3,
    0.31,
    0.36,
    0.32,
    0.31,
    0.32,
    0.37,
    0.31,
    0.29,
    1.16,
    1.06,
    0.27,
    1.19,
    0.25,
    1.02,
    1.22,
    0.23,
    0.99,
    1.24,
    0.2,
    0.2,
    0.48,
    0.2,
    0.2,
    0.19,
    0.46,
    0.21,
    0.21,
    0.23,
    0.44,
    0.24,
    0.25,
    1.19,
    1.05,
    0.28,
    1.16,
    0.29,
    1.08,
    1.15,
    0.3,
    0.31,
    0.38,
    0.3,
    0.3,
    0.29,
    0.4,
    0.28,
    0.26,
    0.25,
    0.43,
    0.22,
    0.22,
    0.21,
    0.47,
    0.19,
    0.18,
    0.5,
    0.17,
    0.17,
    1.28,
    0.95,
    0.17,
    1.28,
    4.32,
    4.02,
    0.19,
    0.21,
    0.21,
    0.45,
    0.23,
    0.24,
    0.25,
    0.42,
    0.26,
    0.27,
    0.27,
    0.4,
    0.28,
    0.27,
    1.18,
    1.04,
    0.26,
    1.19,
    0.24,
    1.01,
    1.22,
    0.21,
    0.21,
    0.48,
    0.19,
    0.17,
    0.5,
    0.17,
    0.15,
    0.16,
    0.52,
    0.15,
    0.16,
    0.16,
    0.51,
    0.17,
    0.18,
    0.18,
    0.47,
    0.21,
    1.24,
    0.23,
    1.02,
    1.2,
    0.25,
    0.27,
    0.4,
    0.28,
    0.28,
    0.28,
    0.39,
    0.28,
    0.27,
    0.28,
    0.41,
    0.26,
    0.25,
    0.24,
    0.44,
    0.23,
    0.21,
    0.47,
    0.2,
    0.2,
    1.27,
    0.96,
    0.18,
    1.27,
    0.18,
    0.96,
    1.26,
    0.19,
    0.2,
    0.47,
    0.22,
    0.23,
    0.24,
    0.43,
    0.26,
    0.27,
    0.28,
    0.38,
    0.3,
    0.3,
    1.14,
    1.09,
    0.31,
    1.14,
    0.31,
    1.08,
    1.15,
    0.3,
    0.29,
    0.4,
    0.27,
    0.26,
    0.25,
    0.44,
    0.23,
    0.23,
    0.46,
    0.2,
    0.21,
    0.2,
    0.48,
    0.2,
    0.2,
    0.2,
    0.47,
    0.22,
    0.22,
    1.22,
    1.01,
    0.25,
    1.2,
    0.27,
    0.4,
    0.29,
    0.29,
    0.29,
    0.37,
    0.31,
    0.31,
    0.31,
    0.37,
    0.3,
    0.3,
    0.29,
    0.39,
    0.28,
    0.26,
    1.19,
    1.02,
    0.23,
    1.23,
    0.99,
    0.2,
    1.25,
    0.18,
    0.96,
    1.27,
    0.17,
    0.17,
    0.5,
    0.18,
    0.18,
    0.19,
    0.48,
    0.2,
    0.21,
    0.21,
    0.44,
    0.23,
    0.25,
    0.25,
    0.41,
    0.27,
    0.27,
    1.18,
    1.06,
    1.17,
    0.27,
    0.27,
    0.4,
    0.26,
    0.25,
    0.25,
    0.44,
    0.23,
    0.21,
    0.47,
    0.2,
    0.18,
    0.18,
    0.5,
    0.16,
    0.16,
    0.15,
    0.52,
    0.15,
    0.16,
    1.3,
    0.95,
    0.17,
    1.28,
    0.19,
    0.98,
    1.25,
    0.22,
    0.23,
    0.44,
    0.25,
    0.25,
    0.27,
    0.41,
    0.28,
    0.27,
    0.28,
    0.39,
    0.27,
    0.28,
    1.19,
    1.04,
    0.25,
    1.2,
    1.01,
    0.23,
    1.24,
    0.21,
    0.98,
    1.26,
    0.19,
    0.18,
    0.49,
    0.17,
    0.17,
    0.18,
    0.5,
    0.19,
    0.19,
    0.19,
    0.47,
    0.22,
    0.22,
    0.24,
    0.43,
    0.26,
    0.27,
    1.18,
    1.07,
    0.29,
    1.15,
    0.31,
    0.37,
    0.31,
    0.31,
    0.31,
    0.38,
    0.3,
    0.29,
    0.29,
    0.4,
    0.26,
    0.26,
    0.43,
    0.24,
    0.23,
    0.21,
    0.46,
    0.21,
    0.2,
    1.25,
    0.98,
    0.19,
    1.25,
    0.21,
    0.98,
    1.23,
    0.22,
    0.23,
    0.43,
    0.25,
    0.26,
    0.27,
    0.39,
    0.29,
    0.29,
    0.3,
    0.36,
    0.3,
    0.32,
    0.31,
    0.37,
    0.31,
    0.3,
    1.15,
    1.06,
    1.17,
    0.26,
    1.04,
    1.21,
    0.24,
    0.22,
    0.45,
    0.2,
    0.2,
    0.19,
    0.49,
    0.18,
    0.18,
    0.18,
    0.49,
    0.18,
    0.18,
    0.2,
    0.48,
    0.21,
    0.21,
    1.22,
    1.01,
    0.24,
    1.2,
    0.26,
    1.04,
    1.17,
    0.27,
    0.28,
    0.39,
    0.28,
    0.28,
    0.27,
    0.4,
    0.26,
    0.26,
    0.43,
    0.24,
    0.22,
    0.22,
    0.47,
    0.2,
    0.18,
    1.27,
    0.95,
    0.16,
    1.29,
    0.15,
    0.93,
    1.3,
    0.16,
    0.16,
    0.51,
    0.17,
    0.18,
    0.19,
    0.48,
    0.21,
    0.22,
    0.22,
    0.43,
    0.24,
    0.26,
    0.26,
    0.41,
    0.28,
    0.27,
    1.18,
    1.06,
    0.27,
    1.18,
    1.04,
    1.2,
    0.25,
    0.24,
    0.44,
    0.22,
    0.21,
    0.2,
    0.48,
    0.19,
    0.18,
    0.18,
    0.51,
    0.17,
    0.17,
    0.17,
    0.5,
    0.18,
    0.19,
    1.26,
    0.98,
    0.21,
    1.23,
    0.23,
    1.02,
    1.19,
    0.26,
    0.28,
    0.39,
    0.29,
    0.29,
    0.3,
    0.36,
    0.3,
    0.31,
    0.3,
    0.38,
    0.3,
    0.28,
    0.39,
    0.27,
    0.26,
    0.25,
    0.43,
    0.23,
    1.22,
    0.21,
    0.99,
    1.25,
    0.2,
    0.2,
    0.48,
    0.2,
    0.2,
    0.2,
    0.46,
    0.22,
    0.22,
    0.23,
    0.42,
    0.25,
    0.26,
    0.27,
    0.39,
    0.29,
    0.3,
    1.14,
    1.08,
    0.31,
    1.13,
    0.31,
    1.09,
    1.14,
    0.3,
    1.08,
    1.16,
    0.28,
    0.26,
    0.41,
    0.25,
    0.24,
    0.22,
    0.45,
    0.21,
    0.2,
    0.19,
    0.48,
    0.18,
    0.19,
    1.27,
    0.96,
    0.19,
    1.26,
    0.2,
    0.98,
    7.58,
    6.57,
    0.22,
    0.43,
    0.25,
    0.26,
    0.26,
    0.4,
    0.28,
    0.28,
    0.29,
    0.39,
    0.28,
    0.29,
    0.4,
    0.27,
    0.27,
    0.26,
    0.43,
    0.24,
    0.23,
    1.23,
    0.98,
    1.25,
    0.18,
    0.18,
    0.5,
    0.16,
    0.16,
    0.16,
    0.52,
    0.15,
    0.16,
    0.16,
    0.51,
    0.17,
    0.19,
    0.19,
    0.48,
    0.21,
    0.22,
    1.22,
    1.01,
    0.25,
    1.2,
    0.26,
    1.05,
    1.18,
    0.27,
    1.05,
    1.18,
    0.27,
    0.26,
    0.41,
    0.25,
    0.24,
    0.24,
    0.45,
    0.22,
    0.2,
    0.2,
    0.48,
    0.18,
    0.17,
    0.17,
    0.5,
    0.16,
    1.28,
    0.16,
    0.95,
    1.28,
    0.19,
    0.18,
    0.47,
    0.21,
    0.21,
    0.23,
    0.43,
    0.25,
    0.26,
    0.27,
    0.39,
    0.29,
    0.29,
    0.3,
    0.38,
    0.3,
    0.3,
    0.37,
    0.29,
    0.29,
    1.17,
    1.05,
    0.26,
    1.19,
    0.25,
    1.01,
    1.22,
    0.22,
    0.21,
    0.47,
    0.2,
    0.2,
    0.2,
    0.48,
    0.19,
    0.2,
    0.21,
    0.47,
    0.22,
    0.22,
    1.21,
    1.02,
    0.25,
    1.18,
    0.27,
    1.06,
    1.15,
    0.3,
    0.3,
    0.36,
    0.31,
    0.32,
    0.36,
    0.32,
    0.31,
    0.3,
    0.37,
    0.29,
    0.28,
    0.27,
    0.41,
    0.24,
    0.24,
    0.23,
    0.45,
    0.21,
    0.21,
    1.26,
    0.97,
    1.26,
    0.19,
    0.19,
    0.49,
    0.2,
    0.19,
    0.21,
    0.47,
    0.22,
    0.23,
    0.24,
    0.43,
    0.26,
    0.26,
    0.27,
    0.39,
    0.28,
    0.29,
    0.39,
    0.29,
    0.29,
    1.16,
    1.06,
    0.28,
    1.19,
    0.26,
    1.03,
    1.21,
    0.23,
    0.22,
    0.46,
    0.2,
    0.19,
    0.18,
    0.5,
    0.16,
    0.16,
    0.16,
    0.52,
    0.16,
    0.16,
    0.16,
    0.5,
    0.18,
    1.27,
    0.19,
    0.98,
    1.24,
    0.22,
    0.23,
    0.43,
    0.24,
    0.26,
    0.26,
    0.4,
    0.27,
    0.27,
    0.4,
    0.26,
    0.27,
    0.26,
    0.42,
    0.25,
    0.24,
    0.23,
    0.45,
    0.21,
    0.2,
    1.25,
    0.96,
    0.18,
    1.28,
    0.16,
    0.94,
    1.29,
    0.16,
    0.17,
    0.51,
    0.17,
    0.18,
    0.18,
    0.48,
    0.21,
    0.21,
    0.23,
    0.44,
    0.25,
    0.26,
    1.18,
    1.05,
    0.28,
    1.16,
    1.07,
    0.29,
    1.15,
    0.3,
    1.07,
    1.17,
    0.28,
    0.28,
    0.41,
    0.26,
    0.25,
    0.24,
    0.44,
    0.23,
    0.21,
    0.21,
    0.47,
    0.19,
    0.19,
    0.2,
    0.48,
    0.19,
    0.2,
    1.25,
    0.98,
    1.23,
    0.22,
    0.24,
    0.43,
    0.25,
    0.27,
    0.27,
    0.39,
    0.3,
    0.3,
    0.37,
    0.31,
    0.32,
    0.31,
    0.35,
    0.31,
    0.31,
    0.31,
    0.38,
    0.29,
    0.28,
    1.17,
    1.03,
    0.26,
    1.21,
    0.23,
    0.99,
    1.23,
    0.2,
    0.2,
    0.47,
    0.19,
    0.19,
    0.19,
    0.48,
    0.2,
    0.2,
    0.21,
    0.46,
    0.23,
    0.23,
    0.25,
    0.42,
    0.26,
    1.18,
    1.05,
    0.29,
    1.16,
    0.29,
    1.07,
    1.16,
    0.3,
    0.29,
    0.39,
    0.28,
    0.28,
    0.26,
    0.42,
    0.24,
    0.24,
    0.22,
    0.46,
    0.2,
    0.19,
    0.18,
    0.5,
    0.17,
    0.17,
    1.29,
    0.94,
    0.16,
    1.29,
    0.17,
    0.95,
    1.28,
    0.19,
    0.2,
    0.47,
    0.21,
    0.23,
    0.23,
    0.43,
    0.25,
    0.26,
    0.41,
    0.27,
    0.27,
    0.27,
    0.4,
    0.26,
    0.27,
    1.19,
    1.03,
    0.25,
    1.22,
    0.23,
    0.99,
    1.24,
    0.2,
    0.19,
    0.49,
    0.17,
    0.17,
    0.16,
    0.52,
    0.16,
    0.16,
    0.16,
    0.51,
    0.17,
    0.17,
    0.18,
    0.48,
    0.21,
    0.21,
    1.23,
    1.01,
    0.25,
    1.2,
    1.04,
    1.18,
    0.28,
    0.29,
    0.39,
    0.29,
    0.29,
    0.29,
    0.38,
    0.28,
    0.27,
    0.27,
    0.41,
    0.25,
    0.25,
    0.23,
    0.44,
    0.21,
    0.21,
    1.25,
    0.98,
    0.19,
    1.26,
    0.18,
    0.97,
    1.26,
    0.19,
    0.2,
    0.46,
    0.21,
    0.22,
    0.24,
    0.43,
    0.25,
    0.26,
    0.39,
    0.28,
    0.29,
    0.3,
    0.36,
    0.31,
    0.31,
    1.13,
    1.09,
    0.32,
    1.14,
    0.3,
    1.07,
    1.16,
    0.29,
    0.27,
    0.42,
    0.25,
    0.24,
    0.24,
    0.45,
    0.21,
    0.21,
    0.2,
    0.48,
    0.2,
    0.19,
    0.2,
    0.48,
    0.2,
    0.21,
    1.24,
    1,
    0.23,
    1.21,
    1.03,
    0.26,
    1.18,
    0.27,
    0.39,
    0.29,
    0.29,
    0.3,
    0.37,
    0.3,
    4.49,
    5.08,
    0.38,
    0.29,
    0.27,
    0.27,
    0.42,
    0.25,
    0.24,
    1.23,
    0.99,
    0.21,
    1.26,
    0.19,
    0.95,
    1.27,
    0.16,
    0.17,
    0.51,
    0.16,
    0.17,
    0.17,
    0.49,
    0.18,
    0.19,
    0.2,
    0.46,
    0.22,
    0.23,
    0.44,
    0.25,
    0.25,
    0.26,
    0.41,
    0.27,
    0.27,
    1.17,
    1.04,
    1.18,
    0.27,
    0.26,
    0.42,
    0.24,
    0.24,
    0.22,
    0.46,
    0.21,
    0.19,
    0.19,
    0.5,
    0.18,
    0.16,
    0.16,
    0.52,
    0.16,
    0.15,
    1.29,
    0.94,
    0.16,
    1.28,
    0.19,
    0.96,
    1.25,
    0.21,
    1,
    1.22,
    0.24,
    0.26,
    0.42,
    0.27,
    0.28,
    0.28,
    0.39,
    0.28,
    0.29,
    0.28,
    0.39,
    0.28,
    0.27,
    1.19,
    1.03,
    0.25,
    1.21,
    0.23,
    0.99,
    1.24,
    0.2,
    0.2,
    0.48,
    0.19,
    0.18,
    0.18,
    0.49,
    0.19,
    0.19,
    0.2,
    0.47,
    0.21,
    0.22,
    0.44,
    0.24,
    0.25,
    0.27,
    0.4,
    0.28,
    0.29,
    1.15,
    1.08,
    0.31,
    1.13,
    0.31,
    0.36,
    0.31,
    0.31,
    0.3,
    0.37,
    0.28,
    0.28,
    0.27,
    0.41,
    0.25,
    0.24,
    0.23,
    0.45,
    0.21,
    0.21,
    1.25,
    0.98,
    0.19,
    1.25,
    0.2,
    0.98,
    1.25,
    0.21,
    1,
    1.23,
    0.24,
    0.24,
    0.41,
    0.26,
    0.27,
    0.28,
    0.38,
    0.29,
    0.3,
    0.31,
    0.37,
    0.3,
    0.3,
    0.3,
    0.38,
    0.29,
    0.28,
    1.18,
    1.04,
    1.2,
    0.24,
    0.23,
    0.46,
    0.21,
    0.2,
    0.19,
    0.49,
    0.17,
    0.18,
    0.17,
    0.51,
    0.17,
    0.17,
    0.18,
    0.49,
    0.19,
    0.19,
    0.46,
    0.21,
    0.23,
    1.22,
    1.02,
    0.25,
    1.2,
    0.27,
    1.05,
    1.18,
    0.27,
    0.28,
    0.4,
    0.27,
    0.26,
    0.26,
    0.42,
    0.24,
    0.24,
    0.22,
    0.46,
    0.21,
    0.19,
    1.26,
    0.95,
    0.17,
    1.29,
    0.16,
    4.94,
    4.57,
    0.16,
    0.15,
    0.51,
    0.16,
    0.17,
    0.49,
    0.19,
    0.2,
    0.21,
    0.46,
    0.23,
    0.24,
    0.25,
    0.41,
    0.26,
    0.27,
    0.28,
    0.39,
    0.28,
    0.28,
    1.17,
    1.05,
    0.27,
    1.18,
    0.26,
    0.43,
    0.24,
    0.23,
    0.22,
    0.46,
    0.21,
    0.19,
    0.19,
    0.48,
    0.18,
    0.18,
    0.17,
    0.49,
    0.18,
    0.19,
    0.48,
    0.2,
    0.21,
    1.23,
    1,
    0.24,
    1.2,
    0.26,
    1.05,
    1.17,
    0.29,
    0.3,
    0.37,
    0.31,
    0.31,
    0.31,
    0.36,
    0.31,
    0.3,
    0.3,
    0.38,
    0.29,
    0.27,
    0.27,
    0.42,
    0.25,
    0.24,
    1.22,
    1,
    1.24,
    0.21,
    0.2,
    0.48,
    0.2,
    0.2,
    0.2,
    0.47,
    0.21,
    0.21,
    0.45,
    0.23,
    0.24,
    0.25,
    0.41,
    0.26,
    0.28,
    0.29,
    0.39,
    0.3,
    0.31,
    1.15,
    1.09,
    0.31,
    1.14,
    0.3,
    1.07,
    1.15,
    0.28,
    0.27,
    0.41,
    0.26,
    0.24,
    0.23,
    0.45,
    0.21,
    0.2,
    0.19,
    0.48
   ],
   "deviceProfiles": [
    {
     "caseId": "dev-desktop",
     "device": "desktop",
     "task": "frame-p95",
     "trace": "desktop-frames",
     "p95Ms": 13.65,
     "sampleCount": 300
    },
    {
     "caseId": "dev-mid-phone",
     "device": "mid-phone",
     "task": "frame-p95",
     "trace": "mid-phone-frames",
     "p95Ms": 17.55,
     "sampleCount": 300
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
