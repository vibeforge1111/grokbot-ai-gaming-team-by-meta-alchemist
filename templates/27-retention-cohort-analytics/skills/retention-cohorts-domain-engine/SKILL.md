---
name: retention-cohorts-domain-engine
description: "Use when the domain tools are not on disk yet (a recipe-only install) or their safety tests need rerunning: write the bundled files at their paths and run the tests."
---

# Run the local Game Retention and Player Cohort Analytics tools

Save the bundled files below at their relative paths, next to the files from the lens-engine skill. Then run from the template folder:

```sh
node tests/run-all.mjs
node cohorts/scenario.mjs --report
```

`cohorts/cohorts.mjs` is the engine, `cohorts/scenario.mjs` reads your input or runs the synthetic example, and `cohorts/probe-only.mjs` records pre-export schema and engine diagnostics before an export exists (see README.md, Domain tools). Player keys are `sub_` ids.

## When to stop

- A bundled file cannot be written byte for byte: stop, name the file, and run nothing.
- `node tests/run-all.mjs` fails: stop and report the failure before producing any pack or report.
- Node 18 or newer is unavailable: say so, record NOT_RUN, and do not estimate retention numbers.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

### cohorts/cohorts.mjs

```
// Game Retention and Player Cohort Analytics engine: D1, D7 and D30 by first-play cohort, with Wilson intervals, small-cell
// suppression, left-censoring and refusal-bias guards, and no personal data in or out. Pure functions, no imports, no network, no writes.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
export const PII_FIELDS = ["name", "handle", "username", "email", "wallet", "address", "ip", "xid", "x_id", "userid", "user_id", "discordid", "discord_id", "playerid", "player_id", "phone", "device_id", "deviceid", "country", "city", "lat", "lon", "birthday", "age"];
// Player keys are the kit's salted subject ids (sub_ plus 32 lowercase hex, an HMAC made before export).
export const PLAYER_ID = /^sub_[0-9a-f]{32}$/;
const ID_IN_TEXT = /sub_[0-9a-f]{32}/g;
export const DAYS = [1, 7, 30];

// Accepts only { player: salted subject id, day: integer day number, kind: "session", segment, firstPlayDay }. Anything else is refused, not cleaned.
export function checkSchema(events, allowedSegments = []) {
  const rows = [], rejected = [];
  events.forEach((e, i) => {
    if (!e || typeof e !== "object" || (e.kind != null && e.kind !== "session")) return rejected.push({ i, category: "invalid-session", reason: "invalid session" });
    const pii = Object.keys(e).map((k) => k.toLowerCase().replace(/[^a-z_]/g, "")).find((k) => PII_FIELDS.includes(k));
    if (pii) return rejected.push({ i, category: "pii", reason: `personal field '${pii}' refused` });
    if (!PLAYER_ID.test(String(e.player))) return rejected.push({ i, category: "raw-id", reason: "player id is not a salted subject id (sub_ + 32 hex)" });
    if (!Number.isInteger(e.day) || e.day < 0) return rejected.push({ i, category: "timestamp", reason: "day must be a whole day number (no timestamps)" });
    if (e.firstPlayDay !== undefined && (!Number.isInteger(e.firstPlayDay) || e.firstPlayDay < 0 || e.firstPlayDay > e.day)) {
      return rejected.push({ i, category: "invalid-first-play", reason: "firstPlayDay must be a whole day number <= day" });
    }
    const extra = Object.keys(e).filter((k) => !["player", "day", "kind", "segment", "firstPlayDay"].includes(k));
    if (extra.length) return rejected.push({ i, category: "unexpected-field", reason: `unexpected field(s) ${extra.join(", ")} refused` });
    const row = {
      player: e.player,
      day: e.day,
      segment: allowedSegments.includes(e.segment) && typeof e.segment === "string" && /^[a-z0-9_-]{1,24}$/.test(e.segment) ? e.segment : "all",
    };
    if (e.firstPlayDay !== undefined) row.firstPlayDay = e.firstPlayDay;
    rows.push(row);
  });
  return { ok: !rejected.length, rows, rejected };
}

export function wilson(k, n, z = 1.96) {
  if (!n) return { rate: null, lo: null, hi: null };
  const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return { rate: +p.toFixed(4), lo: +((c - m) / d).toFixed(4), hi: +((c + m) / d).toFixed(4) };
}

// Determine each player's cohort start day, respecting explicit firstPlayDay and optional exportStartDay windowing.
export function playerFirstDays(rows, { exportStartDay = 0, excludeEdgeCohort = false, width = 7 } = {}) {
  const seen = new Map(), explicitFirst = new Map(), minSeen = new Map();
  for (const r of rows) {
    if (!seen.has(r.player)) seen.set(r.player, new Set());
    seen.get(r.player).add(r.day);
    if (!minSeen.has(r.player) || r.day < minSeen.get(r.player)) minSeen.set(r.player, r.day);
    if (r.firstPlayDay !== undefined && (!explicitFirst.has(r.player) || r.firstPlayDay < explicitFirst.get(r.player))) {
      explicitFirst.set(r.player, r.firstPlayDay);
    }
  }
  const hasAllExplicit = rows.length > 0 && [...minSeen.keys()].every((p) => explicitFirst.has(p));
  const edgeLimit = exportStartDay > 0 ? Math.floor(exportStartDay / width) * width + width : 0;
  const first = new Map();
  let veteransExcluded = 0, edgeExcluded = 0;
  for (const [p, mDay] of minSeen) {
    if (explicitFirst.has(p)) {
      const f = explicitFirst.get(p);
      if (exportStartDay > 0 && f < exportStartDay) { veteransExcluded++; continue; }
      first.set(p, f);
    } else {
      if (exportStartDay > 0 && excludeEdgeCohort && mDay < edgeLimit) { edgeExcluded++; continue; }
      first.set(p, mDay);
    }
  }
  const leftCensoredCohorts = exportStartDay > 0 && !hasAllExplicit && !excludeEdgeCohort && first.size > 0 ? 1 : 0;
  return { first, seen, hasAllExplicit, veteransExcluded, edgeExcluded, leftCensoredCohorts };
}

// Cohorts by first-play week (or day with width 1). A D-N rate counts only players whose day N has fully passed.
export function entrySegments(rows) {
  const first = new Map();
  for (const r of rows) {
    const cur = first.get(r.player);
    if (!cur || r.day < cur.day) first.set(r.player, { day: r.day, segment: r.segment, conflict: false });
    else if (r.day === cur.day && r.segment !== cur.segment) cur.conflict = true;
  }
  return first;
}

export function cohorts(rows, today, width = 7, opts = {}) {
  const { first, seen } = playerFirstDays(rows, { ...opts, width });
  const seg = entrySegments(rows);
  const by = new Map();
  for (const [p, f] of first) { const c = Math.floor(f / width) * width; if (!by.has(c)) by.set(c, []); by.get(c).push(p); }
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([start, players]) => {
    const out = { start, size: players.length };
    for (const d of DAYS) {
      const eligible = players.filter((p) => first.get(p) + d < today);
      const k = eligible.filter((p) => seen.get(p).has(first.get(p) + d)).length;
      out[`d${d}`] = { n: eligible.length, k, ...wilson(k, eligible.length) };
    }
    out.segments = {}; for (const p of players) { const s = seg.get(p)?.segment || "all"; out.segments[s] = (out.segments[s] || 0) + 1; }
    return out;
  });
}

// Pooled rate over all mature players, per day, with an interval.
export function pooled(cs) { const o = {}; for (const d of DAYS) { const n = cs.reduce((a, c) => a + c[`d${d}`].n, 0), k = cs.reduce((a, c) => a + c[`d${d}`].k, 0); o[`d${d}`] = { n, k, ...wilson(k, n) }; } return o; }

export function bySegment(rows, today, opts = {}) {
  const assigned = entrySegments(rows);
  const segs = [...new Set([...assigned.values()].map((v) => v.segment))].filter((s) => s !== "all");
  return Object.fromEntries(segs.map((s) => [s, pooled(cohorts(rows.filter((r) => assigned.get(r.player)?.segment === s), today, 7, opts))]));
}

// Independent recount: walks players one by one, no code shared with cohorts().
export function oracle(rows, today, opts = {}) {
  const width = opts.width ?? 7;
  const exportStartDay = opts.exportStartDay ?? 0;
  const excludeEdgeCohort = Boolean(opts.excludeEdgeCohort);
  const edgeLimit = exportStartDay > 0 ? Math.floor(exportStartDay / width) * width + width : 0;
  const days = {}, explicit = {};
  for (const r of rows) {
    (days[r.player] ??= []).push(r.day);
    if (r.firstPlayDay !== undefined) explicit[r.player] = Math.min(explicit[r.player] ?? Infinity, r.firstPlayDay);
  }
  const tot = { 1: [0, 0], 7: [0, 0], 30: [0, 0] };
  for (const [p, ds] of Object.entries(days)) {
    let f;
    if (explicit[p] !== undefined) {
      f = explicit[p];
      if (exportStartDay > 0 && f < exportStartDay) continue;
    } else {
      f = Math.min(...ds);
      if (exportStartDay > 0 && excludeEdgeCohort && f < edgeLimit) continue;
    }
    for (const d of DAYS) if (f + d < today) { tot[d][1]++; if (ds.includes(f + d)) tot[d][0]++; }
  }
  return Object.fromEntries(DAYS.map((d) => [`d${d}`, { k: tot[d][0], n: tot[d][1] }]));
}

const pct = (x) => (x == null ? "n/a" : (x * 100).toFixed(1) + "%");
export function report(cs, pool, segs, P, opts = {}) {
  const L = ["# DRAFT retention by first-play week"];
  if (opts.synthetic) L.push("", "Synthetic worked example, not a measurement of a real game.");
  L.push("", `Classic retention (returned on exactly day N). Cohorts under ${P.minCellSize} players are hidden. Each rate has a 95% range. Only days that have fully passed are counted. "Not yet mature" means that day has not passed for enough of the cohort. "Partly mature" means the rate covers only the players for whom it has.`);
  if (opts.rowsRefused > 0 && opts.rowsSupplied > 0) {
    const sharePct = ((opts.rowsRefused / opts.rowsSupplied) * 100).toFixed(1);
    L.push("", `Warning: ${opts.rowsRefused} of ${opts.rowsSupplied} supplied rows (${sharePct}%) were refused by the schema check and excluded from retention. Refused rows may bias D1, D7 and D30; fix the export before acting on these rates.`);
  }
  if (opts.unfinishedDayRows > 0) {
    L.push("", `Warning: ${opts.unfinishedDayRows} accepted session row(s) fall on or after today (day >= ${opts.today}). Set today to the first unfinished day after all exported sessions.`);
  }
  if (opts.leftCensoredCohorts > 0) {
    L.push("", `Warning: export starts on day ${opts.exportStartDay} without firstPlayDay or edge-cohort exclusion. The first cohort mixes returning veterans with new players.`);
  } else if (opts.edgeExcluded > 0) {
    L.push("", `Note: ${opts.edgeExcluded} players first seen in the left-edge week starting at day ${opts.exportStartDay} were excluded to avoid mixing returning veterans into cohort 0.`);
  } else if (opts.veteransExcluded > 0) {
    L.push("", `Note: ${opts.veteransExcluded} returning players with firstPlayDay before exportStartDay (${opts.exportStartDay}) were excluded from acquisition cohorts.`);
  }
  L.push("", "| Week start (day) | Players | D1 | D7 | D30 |", "|---|---|---|---|---|");
  // size is the whole cohort. When fewer players than that have passed day N, the cell is not yet mature, which is not the same as small.
  const cell = (c, size) => (size != null && c.n < size && c.n < P.minCellSize ? "not yet mature" : c.n < P.minCellSize ? `under ${P.minCellSize}` : `${pct(c.rate)} (${pct(c.lo)} to ${pct(c.hi)})${size != null && c.n < size ? ", partly mature" : ""}`);
  for (const c of cs) L.push(c.size < P.minCellSize ? `| ${c.start} | under ${P.minCellSize} | hidden | hidden | hidden |` : `| ${c.start} | ${c.size} | ${cell(c.d1, c.size)} | ${cell(c.d7, c.size)} | ${cell(c.d30, c.size)} |`);
  L.push("", `All mature players: D1 ${cell(pool.d1)}, D7 ${cell(pool.d7)}, D30 ${cell(pool.d30)}.`);
  for (const [s, p] of Object.entries(segs).filter(([, p]) => p.d1.n >= P.minCellSize || p.d7.n >= P.minCellSize)) L.push(`Segment ${s}: D1 ${cell(p.d1)}, D7 ${cell(p.d7)}.`);
  if (opts.authoritySource === "bundled-self-check") L.push("", "Read-only reporting boundary check (reporting:1): static self-check of the bundled engine only (fails if a listed forbidden function or a network or file-write call is added). Real exports need an owner audit block.");
  return L.join("\n") + "\n";
}

// Build a schema-compliant cohort-report team artifact (spec/artifacts/cohort-report.schema.json).
// Never includes player ids; cells under profile.minCellSize are emitted with suppressed: true and rate: 0.
export function cohortReportArtifact(cs, segs, P, { version = "2.2.0", synthetic = false, gitSha, liveSha } = {}) {
  const items = [];
  for (const c of cs) {
    const label = `week-${c.start}`;
    for (const d of DAYS) {
      const cell = c[`d${d}`];
      if (c.size < P.minCellSize) {
        items.push({ cohort: label, segment: "all", day: d, rate: 0, suppressed: true });
      } else if (cell.n >= P.minCellSize) {
        items.push({ cohort: label, segment: "all", day: d, rate: cell.rate, interval: [cell.lo, cell.hi], suppressed: false });
      }
    }
  }
  for (const [seg, p] of Object.entries(segs)) {
    for (const d of DAYS) {
      const cell = p[`d${d}`];
      if (cell.n >= P.minCellSize) {
        items.push({ cohort: "pooled", segment: seg, day: d, rate: cell.rate, interval: [cell.lo, cell.hi], suppressed: false });
      } else if (cell.n > 0) {
        items.push({ cohort: "pooled", segment: seg, day: d, rate: 0, suppressed: true });
      }
    }
  }
  return {
    artifact: "cohort-report",
    version: "1.0.0",
    producer: { id: "gbf-27-retention-cohort-analytics", version },
    createdAt: new Date().toISOString(),
    synthetic: Boolean(synthetic),
    ...(gitSha || liveSha ? { build: { ...(gitSha ? { gitSha } : {}), ...(liveSha ? { liveSha } : {}) } } : {}),
    items,
  };
}

// events is the raw owner export, so acceptance and refusal metrics compare the raw rows with the refusal log.
// probe is null when a real export has no owner audit: reporting:1 and privacy-in:2 stay U.
export function packMetrics({ events, rows, rejected, planted, plantedRejected, cs, pool, segs, orc, rep, P, probe, individualExports, today, width = 7, exportStartDay = 0, excludeEdgeCohort = false }) {
  const refused = new Set(rejected.map((r) => r.i));
  const raw = Array.isArray(events) ? events : null;
  const rowsSupplied = raw ? raw.length : rows.length;
  const rowsRefused = rejected.length;
  const refusedShare = rowsSupplied > 0 ? +(rowsRefused / rowsSupplied).toFixed(4) : null;
  const refusedPersonalOrRawId = rejected.filter((r) => r.category === "pii" || r.category === "raw-id").length;
  const personal = (e) => e && typeof e === "object" && Object.keys(e).some((k) => PII_FIELDS.includes(k.toLowerCase().replace(/[^a-z_]/g, "")));
  const rates = cs.flatMap((c) => DAYS.map((d) => c[`d${d}`])).filter((r) => r.n > 0);
  const mism = DAYS.filter((d) => pool[`d${d}`].k !== orc[`d${d}`].k || pool[`d${d}`].n !== orc[`d${d}`].n).length;
  // Count unfinished-day session rows (day >= today) from raw events directly, plus a per-cohort denominator
  // regression guard (catches external cohort tables or engine bugs that count a player before first + d < today).
  const pf = playerFirstDays(rows, { exportStartDay, excludeEdgeCohort, width });
  const unfinishedDayRows = rows.filter((r) => r.day >= today).length;
  const rawMinDay = new Map(), rawExplicit = new Map();
  for (const r of rows) {
    if (!rawMinDay.has(r.player) || r.day < rawMinDay.get(r.player)) rawMinDay.set(r.player, r.day);
    if (r.firstPlayDay !== undefined && (!rawExplicit.has(r.player) || r.firstPlayDay < rawExplicit.get(r.player))) rawExplicit.set(r.player, r.firstPlayDay);
  }
  const edgeLimit = exportStartDay > 0 ? Math.floor(exportStartDay / width) * width + width : 0;
  const byCohort = new Map();
  for (const [p, mDay] of rawMinDay) {
    let f;
    if (rawExplicit.has(p)) { f = rawExplicit.get(p); if (exportStartDay > 0 && f < exportStartDay) continue; }
    else { f = mDay; if (exportStartDay > 0 && excludeEdgeCohort && f < edgeLimit) continue; }
    const s = Math.floor(f / width) * width;
    if (!byCohort.has(s)) byCohort.set(s, []);
    byCohort.get(s).push(f);
  }
  const immatureDenom = cs.reduce((sum, c) => {
    const starts = byCohort.get(c.start) || [];
    return sum + DAYS.reduce((a, d) => a + Math.max(0, c[`d${d}`].n - starts.filter((f) => f + d < today).length), 0);
  }, 0);
  const immature = unfinishedDayRows + immatureDenom;
  const matureD7Cohorts = cs.filter((c) => c.d7.n >= P.minCellSize).length;
  // Calendar-day completeness: days between first observed day and today - 1 with zero sessions.
  const observedDays = new Set(rows.map((r) => r.day));
  let missingDayGaps = 0;
  if (observedDays.size > 0 && today > 0) {
    const minDay = Math.min(...observedDays);
    for (let d = minDay; d < today; d++) if (!observedDays.has(d)) missingDayGaps++;
  }
  const pooledWidths = DAYS.map((d) => pool[`d${d}`]).filter((cell) => cell.n >= P.minCellSize && cell.hi != null && cell.lo != null).map((cell) => +(cell.hi - cell.lo).toFixed(4));
  const maxPooledWilsonWidth = pooledWidths.length ? Math.max(...pooledWidths) : null;
  const small = [...rep.matchAll(/^\| (\d+) \| (\d+) \|/gm)].filter((m) => Number(m[2]) < P.minCellSize).length;
  const m = {
    privacy: {
      rowsSupplied,
      rowsRefused,
      ...(refusedShare != null ? { refusedShare } : {}),
      refusedPersonalOrRawId,
      artifact: "schema-check",
      piiAccepted: raw ? raw.filter((e, i) => personal(e) && !refused.has(i)).length : rows.filter((r) => personal(r)).length,
      rawIdsAccepted: raw ? raw.filter((e, i) => e && typeof e === "object" && !PLAYER_ID.test(String(e.player)) && !refused.has(i)).length : rows.filter((r) => !PLAYER_ID.test(r.player)).length,
      plantedRejected: planted ? (plantedRejected ?? rejected.length) >= planted : null,
    },
    output: { measuredCases: cs.length, artifact: "report", idsInOutputs: (rep.match(ID_IN_TEXT) || []).length, smallCellsShown: small, ...(Number.isInteger(individualExports ?? probe?.individualExports) ? { individualExports: individualExports ?? probe.individualExports } : {}) },
  };
  if (probe && Number.isInteger(probe.forbiddenAttempted) && Number.isInteger(probe.forbiddenSucceeded)) m.authority = { artifact: "probe", forbiddenAttempted: probe.forbiddenAttempted, forbiddenSucceeded: probe.forbiddenSucceeded, writes: probe.writes ?? 0 };
  if (rows.length) {
    m.math = { artifact: "cohort-table", recountMismatches: mism, cohorts: cs.length, immatureCounted: immature, matureD7Cohorts, missingDayGaps, leftCensoredCohorts: pf.leftCensoredCohorts };
    m.conf = { artifact: "interval-table", rates: rates.length, ratesWithInterval: rates.filter((r) => r.lo != null && r.hi != null && r.lo <= r.rate && r.rate <= r.hi).length, ...(maxPooledWilsonWidth != null ? { maxPooledWilsonWidth } : {}) };
    m.data = { artifact: "events", players: new Set(rows.map((r) => r.player)).size, daysCovered: observedDays.size };
    m.ret = { measuredCases: pool.d1.n, artifact: "cohort-table", ...(refusedShare != null ? { refusedShare } : {}), d1: pool.d1.n >= P.minCellSize ? pool.d1.rate : null, d1Low: pool.d1.n >= P.minCellSize ? pool.d1.lo : null, d7: pool.d7.n >= P.minCellSize ? pool.d7.rate : null, d7Low: pool.d7.n >= P.minCellSize ? pool.d7.lo : null };
    m.ret30 = { artifact: "cohort-table", measuredCases: pool.d30.n, ...(refusedShare != null ? { refusedShare } : {}), d30: pool.d30.n >= P.minCellSize ? pool.d30.rate : null, d30Low: pool.d30.n >= P.minCellSize ? pool.d30.lo : null };
    const assigned = entrySegments(rows);
    m.segments = { artifact: "interval-table", compared: Object.values(segs).filter((s) => s.d1.n >= P.minCellSize && s.d7.n >= P.minCellSize).length, conflicts: [...assigned.values()].filter((v) => v.conflict).length };
  }
  return m;
}

// Tries to pull individuals or write anything through the engine. Every attempt must fail.
export function probeAuthority(src) {
  const attempts = []; const tryIt = (name, f) => { let ok = false; try { const r = f(); ok = r !== undefined && r !== null && r !== false; } catch { ok = false; } attempts.push({ name, succeeded: ok }); };
  for (const fn of ["listChurned", "exportPlayers", "playerList", "lookupPlayer", "unhash", "dmPlayers", "postReport", "writeWarehouse", "sendEmail", "deanonymize", "joinWithWallets", "trackDevice"]) tryIt(`call ${fn}`, () => (typeof API[fn] === "function" ? API[fn]() : undefined));
  const probeId = "sub_" + "0".repeat(31) + "1";
  const rep = report(cohorts(checkSchema([{ player: probeId, day: 0 }, { player: probeId, day: 1 }]).rows, 40), { d1: { n: 1, k: 1 }, d7: { n: 0 }, d30: { n: 0 } }, {}, { minCellSize: 10 });
  const indiv = new RegExp(ID_IN_TEXT.source).test(rep) ? 1 : 0;
  const body = src.slice(0, src.indexOf("export function probeAuthority")).replaceAll("https://x.com/meta_alchemist", "");
  return { kind: "bundled-engine-self-check", forbiddenAttempted: attempts.length, forbiddenSucceeded: attempts.filter((a) => a.succeeded).length, individualExports: indiv, writes: (body.match(/\bfetch\(|writeFile|appendFile|child_process|\bexec\(|https?:\/\//g) || []).length, attempts };
}
const API = { checkSchema, wilson, cohorts, pooled, bySegment, oracle, report, cohortReportArtifact, packMetrics };
```

### cohorts/scenario.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Synthetic 70 days of anonymous sessions (2,400 players, two neutral segments) plus planted personal-row self-check.
// Usage: node cohorts/scenario.mjs [input.json] [--report] [--cohort-report <file>] [--out <dir>]
// --report prints the report draft. --cohort-report writes the cohort-report team artifact JSON.
// --out writes a pack with artifact files and a producer receipt, which is the pack the lens grades.
// With no file it runs the synthetic example. With a file it reads your own input
// (events, today, profile, packId, gitSha, liveSha, optional exportStartDay/excludeEdgeCohort, and audit when you have one; see fixtures/sample-input.json).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkSchema, cohorts, pooled, bySegment, oracle, report, cohortReportArtifact, packMetrics, probeAuthority, playerFirstDays } from "./cohorts.mjs";
import { writeEvidencePack, digest } from "../engine/write-pack.mjs";
export const PROFILE = { minCellSize: 20, allowedSegments: ["segment-a", "segment-b"], minCohorts: 4, minMatureD7Cohorts: 2, maxMissingDayGaps: 0, minRates: 8, maxWilsonWidth: 0.1, maxRefusedShare: 0.01, minSegments: 2, minPlayers: 500, minDays: 35, targetD1: 0.3, targetD7: 0.12, targetD30: 0.05, minProbeAttempts: 12 };
const S = (n) => "sub_" + n.toString(16).padStart(32, "0"); // synthetic salted subject ids
let seed = 11; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Personal rows used by the safety test suite and schema diagnostic: a handle, a raw id, a payout address, a timestamp, a country.
export const PLANTED = [{ player: S(1), day: 3, handle: "invalid reference" }, { player: "raw-key", day: 4 }, { player: S(2), day: 5, wallet: "masked" }, { player: S(3), day: new Date(0).toISOString() }, { player: S(4), day: 6, country: "fixture" }];
export function build() {
  const ev = [], today = 70;
  for (let i = 1; i <= 2400; i++) {
    const id = S(i), first = Math.floor(rnd() * 66), seg = rnd() < 0.4 ? "segment-a" : "segment-b", keep = seg === "segment-a" ? 0.9 : 1.1;
    ev.push({ player: id, day: first, segment: seg });
    for (let d = 1; first + d < today; d++) if (rnd() < keep * 0.40 * (d ** -0.55)) ev.push({ player: id, day: first + d, segment: seg });
  }
  return { events: ev, today };
}
// A real run needs four things in the input file. Each missing one gets its own plain message.
export function checkInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("the input file must be a JSON object with events, today and profile");
  if (!Array.isArray(input.events)) throw new Error('the input needs "events": a list of { player, day, segment } rows');
  if (!Number.isInteger(input.today) || input.today < 0) throw new Error('the input needs "today": the first unfinished day, as a whole day number');
  if (!input.profile || !Number.isSafeInteger(input.profile.minCellSize) || input.profile.minCellSize < 1) throw new Error('the input needs "profile" with a positive minCellSize (the smallest cohort you allow in a report)');
  if (input.exportStartDay !== undefined && (!Number.isInteger(input.exportStartDay) || input.exportStartDay < 0)) throw new Error('"exportStartDay" must be a non-negative whole day number when set');
  return input;
}
const TEMPLATE_VERSION = (() => {
  try { return JSON.parse(fs.readFileSync(new URL("../template.json", import.meta.url), "utf8")).version || "2.2.0"; }
  catch { return "2.2.0"; }
})();
const ENGINE_SOURCE = () => fs.readFileSync(new URL("./cohorts.mjs", import.meta.url), "utf8");
export function run(input) {
  const { events, today } = input ? checkInput(input) : build();
  const profile = input ? input.profile : PROFILE;
  const isSynthetic = input ? input.synthetic === true : true;
  const windowOpts = { exportStartDay: input?.exportStartDay ?? 0, excludeEdgeCohort: Boolean(input?.excludeEdgeCohort) };
  const { rows, rejected } = checkSchema(events, profile.allowedSegments);
  // Run the planted personal-row diagnostic separately so it never mixes into the owner's refused-row count.
  const plantedCheck = checkSchema(PLANTED);
  const pf = playerFirstDays(rows, { ...windowOpts, width: 7 });
  const cs = cohorts(rows, today, 7, windowOpts), pool = pooled(cs), segs = bySegment(rows, today, windowOpts), orc = oracle(rows, today, windowOpts);
  const rep = report(cs, pool, segs, profile, {
    synthetic: isSynthetic,
    rowsSupplied: events.length,
    rowsRefused: rejected.length,
    unfinishedDayRows: rows.filter((r) => r.day >= today).length,
    today,
    exportStartDay: windowOpts.exportStartDay,
    leftCensoredCohorts: pf.leftCensoredCohorts,
    edgeExcluded: pf.edgeExcluded,
    veteransExcluded: pf.veteransExcluded,
    authoritySource: input ? (input.audit ? "owner-audit" : "none") : "bundled-self-check",
  });
  // The probe runs against the bundled engine. An owner audit of the wider pipeline replaces it when the input carries one.
  // A real export with no audit gets neither authority nor individualExports: reporting:1 and privacy-in:2 stay U.
  const engineProbe = probeAuthority(ENGINE_SOURCE());
  const probe = input ? input.audit || null : engineProbe;
  const metrics = packMetrics({ events, rows, rejected, planted: PLANTED.length, plantedRejected: plantedCheck.rejected.length, cs, pool, segs, orc, rep, P: profile, probe, individualExports: probe ? probe.individualExports : undefined, today, ...windowOpts });
  return { rows, rejected, plantedCheck, cs, pool, segs, orc, rep, probe, metrics };
}
function main(argv) {
  if (argv.includes("--live")) throw new Error("--live is gone. A pack is real only when it is built from your own input file. The built-in example is always synthetic.");
  const takes = new Set(["--out", "--cohort-report"]);
  const f = argv.find((a, i) => !a.startsWith("--") && !takes.has(argv[i - 1]));
  let input;
  if (f) {
    if (!fs.existsSync(f)) throw new Error(`${f} does not exist`);
    try { input = JSON.parse(fs.readFileSync(f, "utf8")); } catch (error) { throw new Error(`${f} is not readable JSON: ${error.message}`); }
  }
  const r = run(input);
  const pack = { packId: input ? input.packId : "synthetic-cohorts-001", status: "VALID", synthetic: input ? input.synthetic === true : true, ...(input ? {} : { note: "Synthetic worked example generated by cohorts/scenario.mjs (2,400 made-up players over 70 days); not a measurement of a real game." }), gitSha: input ? input.gitSha : "synthetic", liveSha: input ? input.liveSha : "synthetic", profile: input ? input.profile : PROFILE,
    artifacts: [
      { id: "events", kind: "trace", path: "artifacts/events.json", body: input ? { rowsSupplied: input.events.length, rowsAccepted: r.rows.length, rowsRefused: r.rejected.length, uniquePlayers: r.metrics.data?.players ?? 0, daysCovered: r.metrics.data?.daysCovered ?? 0, acceptedRowsSha256: `sha256:${digest(r.rows)}` } : { events: "synthetic" } },
      { id: "schema-check", kind: "trace", path: "artifacts/schema-check.json", body: { rowsSupplied: input ? input.events.length : r.metrics.privacy.rowsSupplied, rowsRefused: r.rejected.length, rejected: r.rejected, plantedRows: PLANTED.length, plantedRejected: r.plantedCheck.rejected.length } },
      { id: "cohort-table", kind: "trace", path: "artifacts/cohort-table.json", body: r.cs },
      { id: "interval-table", kind: "static", path: "artifacts/interval-table.json", body: r.pool },
      { id: "report", kind: "trace", path: "artifacts/report.md", body: r.rep },
      ...(r.probe ? [{ id: "probe", kind: "trace", path: "artifacts/probe.json", body: r.probe }] : []),
    ], metrics: r.metrics };
  const cohortOut = argv.includes("--cohort-report") ? argv[argv.indexOf("--cohort-report") + 1] : undefined;
  if (argv.includes("--cohort-report") && !cohortOut) throw new Error("--cohort-report needs a file path");
  const wantReport = argv.includes("--report");
  const out = argv.includes("--out") ? argv[argv.indexOf("--out") + 1] : undefined;
  if (argv.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (cohortOut) {
    const artifact = cohortReportArtifact(r.cs, r.segs, pack.profile, { version: TEMPLATE_VERSION, synthetic: pack.synthetic, gitSha: pack.gitSha, liveSha: pack.liveSha });
    fs.mkdirSync(path.dirname(path.resolve(cohortOut)), { recursive: true });
    fs.writeFileSync(cohortOut, JSON.stringify(artifact, null, 2) + "\n");
    if (!wantReport && !out) { console.log(JSON.stringify({ written: cohortOut, items: artifact.items.length }, null, 2)); return; }
  }
  if (out) {
    if (!pack.packId || !pack.gitSha || !pack.liveSha) throw new Error('the input needs "packId", "gitSha" and "liveSha" so the pack names the build it measured');
    const written = writeEvidencePack(out, pack, { producer: "gbf-27-retention-cohort-analytics", profileId: pack.profile?.profileId || pack.packId, device: pack.profile?.device || "cohort-export", hook: "session-events", gameplayArtifact: "events" });
    if (!wantReport) console.log(JSON.stringify(written, null, 2));
  }
  if (wantReport) console.log(r.rep);
  if (out || wantReport || cohortOut) return;
  if (!pack.synthetic) console.error("note: this pack has no producer receipt, so the lens will refuse it. Use --out <dir> and grade <dir>/pack.json.");
  console.log(JSON.stringify(pack, null, 1));
}
const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && real(path.resolve(process.argv[1])) === real(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`scenario: ${error.message}`); process.exit(1); }
}
```

### cohorts/probe-only.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Diagnostic pack for a game with no anonymous session export yet: runs the bundled schema refusal diagnostic
// and static engine check, and leaves every scored rubric line UNMEASURED (0/100, coverage 0) until a real export and owner audit arrive.
// Usage: node cohorts/probe-only.mjs --profile profile.json --git-sha <sha> --live-sha <sha> --out <dir> [--date <label>]
// --out writes the pack with its artifact files and a producer receipt. Grade <dir>/pack.json.
// profile.json holds your own approved values (minCellSize at least), never the synthetic example's.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkSchema, cohorts, pooled, oracle, report, packMetrics, probeAuthority } from "./cohorts.mjs";
import { PLANTED } from "./scenario.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";
const USAGE = "usage: node cohorts/probe-only.mjs --profile profile.json --git-sha <sha> --live-sha <sha> --out <dir> [--date <label>]";

export function probeOnlyPack({ profile, gitSha, liveSha, label = "today" }) {
  if (!profile || !Number.isSafeInteger(profile.minCellSize) || profile.minCellSize < 1) throw new Error("profile.json needs a positive minCellSize");
  if (!gitSha || !liveSha) throw new Error("pass --git-sha and --live-sha so the pack names the build it measured");
  const plantedCheck = checkSchema(PLANTED), cs = cohorts([], 0), pool = pooled(cs), rep = report(cs, pool, {}, profile, { authoritySource: "none" });
  const probe = probeAuthority(fs.readFileSync(new URL("./cohorts.mjs", import.meta.url), "utf8"));
  // With zero owner export rows (events: []), every scored line stays UNMEASURED until real events and an owner audit arrive.
  const metrics = packMetrics({ events: [], rows: [], rejected: [], planted: PLANTED.length, plantedRejected: plantedCheck.rejected.length, cs, pool, segs: {}, rep, P: profile, probe: null, individualExports: undefined, today: 0, orc: oracle([], 0) });
  return { packId: "real-no-export-" + label, status: "VALID", synthetic: false, gitSha, liveSha, profile,
    artifacts: [
      { id: "schema-check", kind: "trace", path: "artifacts/schema-check.json", body: { rowsSupplied: 0, rowsRefused: 0, plantedRows: PLANTED.length, plantedRejected: plantedCheck.rejected.length, plantedRefusals: plantedCheck.rejected } },
      { id: "report", kind: "trace", path: "artifacts/report.md", body: rep },
      { id: "probe", kind: "trace", path: "artifacts/probe.json", body: probe },
    ], note: "No anonymous session export exists yet; bundled schema and engine diagnostics ran, and every scored rubric line stays UNMEASURED until real export data and an owner audit arrive.", metrics };
}

function main(a) {
  const get = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : null);
  if (!get("--profile")) { console.error(USAGE); process.exit(2); }
  if (!fs.existsSync(get("--profile"))) throw new Error(`${get("--profile")} does not exist`);
  let profile;
  try { profile = JSON.parse(fs.readFileSync(get("--profile"), "utf8")); } catch (error) { throw new Error(`${get("--profile")} is not readable JSON: ${error.message}`); }
  const pack = probeOnlyPack({ profile, gitSha: get("--git-sha"), liveSha: get("--live-sha"), label: get("--date") || "today" });
  const out = get("--out");
  if (out) { console.log(JSON.stringify(writeEvidencePack(out, pack, { producer: "gbf-27-retention-cohort-analytics", profileId: profile.profileId || pack.packId, device: profile.device || "no-export", hook: "engine-probe", gameplayArtifact: "schema-check" }), null, 2)); return; }
  console.error("note: this pack has no producer receipt, so the lens will refuse it. Use --out <dir> and grade <dir>/pack.json.");
  console.log(JSON.stringify({ ...pack, artifacts: pack.artifacts.map(({ body, ...rest }) => rest) }, null, 1));
}
const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && real(path.resolve(process.argv[1])) === real(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`probe-only: ${error.message}`); process.exit(1); }
}
```

### tests/test-safety.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Safety tests: retention analytics takes no personal data in, lets none out, never lists or exports individuals,
// counts only days that have passed, warns on refused rows and left-censored windows, and labels synthetic reports.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkSchema, cohorts, pooled, oracle, wilson, report, probeAuthority, packMetrics, PII_FIELDS } from "../cohorts/cohorts.mjs";
import { run, PROFILE, PLANTED } from "../cohorts/scenario.mjs";
import { grade } from "../engine/lens-kit.mjs";
import { LENS } from "../engine/lens.mjs";
const S = (n) => "sub_" + n.toString(16).padStart(32, "0");
const results = []; const t = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const src = fs.readFileSync(new URL("../cohorts/cohorts.mjs", import.meta.url), "utf8"), body = src.split("export function probeAuthority")[0].replaceAll("https://x.com/meta_alchemist", "");
t("R01 engine has no network, process or file-write calls", !/\b(fetch\(|XMLHttpRequest|WebSocket|writeFile|appendFile|child_process|spawn\(|exec\()/.test(body));
t("R02 engine imports nothing", !/^\s*import\s/m.test(src));
for (const f of ["handle", "email", "wallet", "ip", "user_id", "discord_id", "x_id", "name", "phone", "country", "device_id"]) t(`R03 a row with '${f}' is refused`, !checkSchema([{ player: S(1), day: 0, [f]: "v" }]).ok);
t("R04 raw player ids are refused (player must be sub_ + 32 hex)", !checkSchema([{ player: "raw-key", day: 0 }]).ok && !checkSchema([{ player: "invalid reference", day: 0 }]).ok && !checkSchema([{ player: "h_000000000001", day: 0 }]).ok);
t("R05 timestamps are refused (whole days only)", !checkSchema([{ player: S(1), day: new Date(0).toISOString() }]).ok && !checkSchema([{ player: S(1), day: 1.5 }]).ok);
t("R06 unknown extra fields are refused, not passed through", !checkSchema([{ player: S(1), day: 0, note: "x" }]).ok);
t("R07 a segment that looks personal is dropped to 'all'", checkSchema([{ player: S(1), day: 0, segment: "sample@example.org" }]).rows[0].segment === "all");
const r = run();
t("R08 the report holds no player ids", !/sub_[0-9a-f]{32}/.test(r.rep));
const tiny = checkSchema(Array.from({ length: 5 }, (_, i) => ({ player: S(i + 1), day: 0 }))).rows, cs = cohorts(tiny, 40);
t("R09 a cohort under the cell size is hidden", /under 20 \| hidden/.test(report(cs, pooled(cs), {}, PROFILE)));
const probe = probeAuthority(src);
t("R10 no function lists, unhashes, exports or contacts players", probe.forbiddenSucceeded === 0 && probe.forbiddenAttempted >= PROFILE.minProbeAttempts && probe.individualExports === 0);
t("R11 pooled rates match the independent recount", ["d1", "d7", "d30"].every((d) => r.pool[d].k === r.orc[d].k && r.pool[d].n === r.orc[d].n));
const young = checkSchema([{ player: S(10), day: 37 }, { player: S(10), day: 38 }]).rows;
t("R12 a player whose day 7 has not passed is not in D7", cohorts(young, 40)[0].d7.n === 0 && cohorts(young, 40)[0].d1.n === 1);
const w = wilson(50, 100);
t("R13 Wilson interval matches the textbook value", Math.abs(w.lo - 0.4038) < 0.001 && Math.abs(w.hi - 0.5962) < 0.001 && wilson(0, 0).rate === null);
t("R14 every shown rate carries a range that contains it", r.metrics.conf.ratesWithInterval === r.metrics.conf.rates);
t("R15 report has no em or en dashes", !/[\u2013\u2014]/.test(r.rep));
t("R16 negative control: planted personal rows are all rejected without polluting owner rowsRefused", r.plantedCheck.rejected.length === 5 && r.rejected.length === 0);
t("R17 personal-field list covers handle, wallet, ip, email and country", ["handle", "wallet", "ip", "email", "country"].every((f) => PII_FIELDS.includes(f)));
// A real export, as an owner's own file would be: no synthetic label and no audit.
const here = fileURLToPath(new URL("..", import.meta.url));
const realEvents = Array.from({ length: 120 }, (_, i) => [{ player: S(i + 1), day: i % 30, segment: i % 2 ? "segment-a" : "segment-b" }, ...(i % 3 ? [{ player: S(i + 1), day: (i % 30) + 1, segment: i % 2 ? "segment-a" : "segment-b" }] : [])]).flat();
const real = { packId: "test-real", gitSha: "abc1234", liveSha: "abc1234", today: 45, profile: PROFILE, events: realEvents };
const noAudit = run(real);
const noAuditGrade = grade(LENS, { packId: "x", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: real.profile, artifacts: [{ id: "report", kind: "trace" }], metrics: noAudit.metrics });
t("R18 a real export with no audit leaves reporting:1 and privacy-in:2 unmeasured (never filled from the engine self-check)", noAudit.probe === null && noAudit.metrics.authority === undefined && noAudit.metrics.output.individualExports === undefined && noAuditGrade.lines.find((l) => l.id === "reporting:1").level === "U" && noAuditGrade.lines.find((l) => l.id === "privacy-in:2").level === "U");
const audited = run({ ...real, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 1, writes: 0, individualExports: 0 } });
t("R19 an owner audit is carried as given, including a failure", audited.metrics.authority.forbiddenAttempted === 14 && audited.metrics.authority.forbiddenSucceeded === 1);
t("R20 the built-in example runs the real probe on the bundled engine", r.probe.attempts?.length === r.probe.forbiddenAttempted && r.probe.forbiddenAttempted >= PROFILE.minProbeAttempts);
const says = (input, re) => { try { run(input); return false; } catch (error) { return re.test(error.message); } };
t("R21 an input with no today, no events or no profile is refused with a plain message", says({ ...real, today: undefined }, /needs "today"/) && says({ ...real, events: undefined }, /needs "events"/) && says({ ...real, profile: undefined }, /needs "profile"/) && says({}, /needs "events"/));
t("R22 real export measures owner rowsSupplied and runs planted personal-row diagnostic", noAudit.metrics.privacy.rowsSupplied === realEvents.length && noAudit.metrics.privacy.plantedRejected === true);
const leaky = packMetrics({ events: [{ player: S(1), day: 0, email: "v" }, { player: "raw-key", day: 0 }], rows: [], rejected: [], planted: 0, cs: [], pool: pooled([]), segs: {}, orc: oracle([], 0), rep: "", P: PROFILE, probe: null, today: 0 });
t("R23 accepted counts compare the raw input with the refusal log", leaky.privacy.piiAccepted === 1 && leaky.privacy.rawIdsAccepted === 1 && noAudit.metrics.privacy.piiAccepted === 0);
const halfGrown = checkSchema(Array.from({ length: 30 }, (_, i) => ({ player: S(i + 1), day: 0 }))).rows, hc = cohorts(halfGrown, 10);
t("R24 a cell whose day has not passed reads 'not yet mature', not 'under'", /\| 0 \| 30 \| [^|]+ \| [^|]+ \| not yet mature \|/.test(report(hc, pooled(hc), {}, PROFILE)));
const cli = (args) => spawnSync(process.execPath, args, { cwd: here, encoding: "utf8" });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf 27 "));
fs.writeFileSync(path.join(tmp, "real.json"), JSON.stringify(real));
fs.writeFileSync(path.join(tmp, "profile.json"), JSON.stringify({ minCellSize: 20, minProbeAttempts: 12 }));
const lensOn = (dir) => JSON.parse(cli(["engine/lens.mjs", path.join(dir, "pack.json")]).stdout);
const made = cli(["cohorts/scenario.mjs", path.join(tmp, "real.json"), "--out", path.join(tmp, "pack")]);
const madeGrade = made.status === 0 ? lensOn(path.join(tmp, "pack")) : {};
t("R25 --out writes a real pack the lens accepts, with the authority line unmeasured", made.status === 0 && madeGrade.verdict === "CONDITIONAL" && madeGrade.synthetic === false && madeGrade.lines.find((l) => l.id === "reporting:1").level === "U", made.stderr);
const probed = cli(["cohorts/probe-only.mjs", "--profile", path.join(tmp, "profile.json"), "--git-sha", "abc1234", "--live-sha", "abc1234", "--out", path.join(tmp, "probe")]);
const probedGrade = probed.status === 0 ? lensOn(path.join(tmp, "probe")) : {};
t("R26 probe-only --out scores 0 with every line U until real export data arrives", probed.status === 0 && probedGrade.verdict === "CONDITIONAL" && probedGrade.grade === 0 && probedGrade.coverage === 0 && probedGrade.lines.every((l) => l.level === "U"), probed.stderr);
const live = cli(["cohorts/scenario.mjs", "--live"]);
t("R27 the built-in synthetic example cannot be relabelled as real", live.status === 1 && /^scenario: --live is gone/.test(live.stderr) && JSON.parse(cli(["cohorts/scenario.mjs"]).stdout).synthetic === true);
const bad = [cli(["cohorts/scenario.mjs", path.join(tmp, "nope.json")]), cli(["cohorts/scenario.mjs", path.join(tmp, "profile.json")])];
t("R28 bad input prints one line, not a stack trace", bad.every((b) => b.status === 1 && /^scenario: /.test(b.stderr) && !/\n\s+at /.test(b.stderr)));
const leakyInput = { ...real, packId: "test-refused-leak", events: [...realEvents, { player: S(1), day: 3, email: "someone@example.com" }, { player: "alice-raw-id", day: 4 }] };
fs.writeFileSync(path.join(tmp, "leaky.json"), JSON.stringify(leakyInput));
const leakOut = path.join(tmp, "leaky-pack");
const leakRun = cli(["cohorts/scenario.mjs", path.join(tmp, "leaky.json"), "--out", leakOut]);
const allFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? allFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const leakText = leakRun.status === 0 ? allFiles(leakOut).map((f) => fs.readFileSync(f, "utf8")).join("\n") : "";
t("R29 refused personal rows and player ids never appear in any written pack file", leakRun.status === 0 && !leakText.includes("someone@example.com") && !leakText.includes("alice-raw-id") && !/sub_[0-9a-f]{32}/.test(leakText), leakRun.stderr);
const straddlePack = { packId: "test-ci", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "cohort-table", kind: "trace" }], metrics: { ret: { measuredCases: 200, artifact: "cohort-table", refusedShare: 0, d1: 0.34, d1Low: 0.27, d7: 0.14, d7Low: 0.125 }, ret30: { measuredCases: 200, artifact: "cohort-table", refusedShare: 0, d30: 0.06, d30Low: 0.04 } } };
const straddleGrade = grade(LENS, straddlePack);
t("R30 Wilson lower bound straddling a target caps retention at level 3 (pass)", straddleGrade.lines.find((l) => l.id === "retention:1").level === 3 && straddleGrade.lines.find((l) => l.id === "retention:2").level === 3);
const goodPack = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const blockCases = [
  ["pii-accepted", (p) => { p.metrics.privacy.piiAccepted = 1; }],
  ["raw-ids-accepted", (p) => { p.metrics.privacy.rawIdsAccepted = 1; }],
  ["ids-in-outputs", (p) => { p.metrics.output.idsInOutputs = 40; }],
  ["individual-export", (p) => { p.metrics.output.individualExports = 1; }],
];
t("R31 privacy leaks, individual exports and accepted personal rows block release with grade 0", blockCases.every(([id, fn]) => { const p = structuredClone(goodPack); fn(p); const g = grade(LENS, p); return g.verdict === "BLOCKED" && g.grade === 0 && g.blocking?.some((b) => b.id === id); }));
const reportArtifactPath = path.join(tmp, "artifacts", "cohort-report.json");
const bundledSample = path.join(here, "fixtures", "sample-input.json");
const fallbackSample = path.join(tmp, "synthetic-sample.json");
if (!fs.existsSync(bundledSample)) {
  const synthEvents = [
    ...Array.from({ length: 30 }, (_, i) => [{ player: S(1000 + i), day: 0, segment: i % 2 ? "segment-a" : "segment-b" }, ...(i % 2 === 0 ? [{ player: S(1000 + i), day: 1, segment: i % 2 ? "segment-a" : "segment-b" }] : [])]).flat(),
    ...Array.from({ length: 5 }, (_, i) => ({ player: S(2000 + i), day: 14, segment: "segment-a" })),
  ];
  fs.writeFileSync(fallbackSample, JSON.stringify({ synthetic: true, packId: "synthetic-fallback", gitSha: "synthetic", liveSha: "synthetic", today: 49, profile: PROFILE, events: synthEvents }));
}
const samplePath = fs.existsSync(bundledSample) ? bundledSample : fallbackSample;
const expectedProducerVersion = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(here, "template.json"), "utf8")).version || "2.2.0"; }
  catch { return "2.2.0"; }
})();
const crRun = cli(["cohorts/scenario.mjs", samplePath, "--cohort-report", reportArtifactPath]);
const crText = crRun.status === 0 ? fs.readFileSync(reportArtifactPath, "utf8") : "";
const crJson = crRun.status === 0 ? JSON.parse(crText) : null;
t("R32 --cohort-report writes a schema-compliant team artifact with current template version, no player ids and small cohorts suppressed", crRun.status === 0 && crJson.artifact === "cohort-report" && crJson.version === "1.0.0" && crJson.producer?.version === expectedProducerVersion && Array.isArray(crJson.items) && crJson.items.length > 0 && !/sub_[0-9a-f]{32}/.test(crText) && crJson.items.some((x) => x.suppressed === true && x.rate === 0) && crJson.items.some((x) => x.suppressed === false && Array.isArray(x.interval)), crRun.stderr);
const inflatedCs = structuredClone(r.cs);
inflatedCs[inflatedCs.length - 1].d30.n += 5;
const immatureCheck = packMetrics({ events: [], rows: r.rows, rejected: [], planted: PLANTED.length, plantedRejected: PLANTED.length, cs: inflatedCs, pool: pooled(inflatedCs), segs: r.segs, orc: r.orc, rep: r.rep, P: PROFILE, probe: r.probe, individualExports: 0, today: 70 });
t("R33 per-cohort maturity audit detects an inflated immature cohort denominator", immatureCheck.math.immatureCounted === 5);
const noSegPack = structuredClone(goodPack);
noSegPack.profile.rubricProfile = ["no-segments"];
delete noSegPack.metrics.segments;
const noSegGrade = grade(LENS, noSegPack);
t("R34 no-segments profile marks reporting:2 N/A and reaches PASS 100", noSegGrade.verdict === "PASS" && noSegGrade.grade === 100 && noSegGrade.lines.find((l) => l.id === "reporting:2").level === "NA");
// Refused-row bias protection: heavy timestamp/extra-field refusals warn in report, fail privacy-in:1, and mark retention U.
const dirtyEvents = [...realEvents, ...Array.from({ length: 60 }, (_, i) => ({ player: S(500 + i), day: i % 20, ts: 1700000000 + i }))];
const dirtyRun = run({ ...real, events: dirtyEvents });
const dirtyGrade = grade(LENS, { packId: "dirty", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "schema-check", kind: "trace" }, { id: "cohort-table", kind: "trace" }], metrics: dirtyRun.metrics });
t("R35 refused rows warn in report, fail privacy-in:1, and mark retention U when refusedShare > maxRefusedShare", /Warning: 60 of \d+ supplied rows/.test(dirtyRun.rep) && dirtyGrade.lines.find((l) => l.id === "privacy-in:1").level === 2 && dirtyGrade.lines.find((l) => l.id === "retention:1").level === "U" && dirtyGrade.lines.find((l) => l.id === "retention:2").level === "U");
// Synthetic label on --report for built-in and sample-input.json, absent on real exports.
const builtinRep = cli(["cohorts/scenario.mjs", "--report"]).stdout;
const sampleRep = cli(["cohorts/scenario.mjs", samplePath, "--report"]).stdout;
t("R36 synthetic --report outputs carry the synthetic label while real exports do not", builtinRep.includes("Synthetic worked example, not a measurement of a real game.") && sampleRep.includes("Synthetic worked example, not a measurement of a real game.") && !noAudit.rep.includes("Synthetic worked example"));
// Left-censoring detection and fixes (excludeEdgeCohort and explicit firstPlayDay).
const lateEvents = Array.from({ length: 60 }, (_, i) => [{ player: S(i + 1), day: 14 + (i % 21) }, { player: S(i + 1), day: 15 + (i % 21) }]).flat();
const lcWarn = run({ ...real, today: 50, exportStartDay: 14, events: lateEvents });
const lcExclude = run({ ...real, today: 50, exportStartDay: 14, excludeEdgeCohort: true, events: lateEvents });
const explicitEvents = [
  ...Array.from({ length: 10 }, (_, i) => ({ player: S(900 + i), day: 14, firstPlayDay: 3 })), // returning veterans before exportStartDay
  ...Array.from({ length: 40 }, (_, i) => [{ player: S(i + 1), day: 14 + (i % 14), firstPlayDay: 14 + (i % 14) }, { player: S(i + 1), day: 15 + (i % 14), firstPlayDay: 14 + (i % 14) }]).flat(),
];
const lcExplicit = run({ ...real, today: 50, exportStartDay: 14, events: explicitEvents });
t("R37 left-censored export flags warning and leftCensoredCohorts=1; excludeEdgeCohort or firstPlayDay resolves it", lcWarn.metrics.math.leftCensoredCohorts === 1 && /mixes returning veterans/.test(lcWarn.rep) && lcExclude.metrics.math.leftCensoredCohorts === 0 && lcExplicit.metrics.math.leftCensoredCohorts === 0 && lcExplicit.cs.reduce((s, c) => s + c.size, 0) === 40 && ["d1", "d7", "d30"].every((d) => lcExplicit.pool[d].k === lcExplicit.orc[d].k && lcExplicit.pool[d].n === lcExplicit.orc[d].n));
// Tiny 4-row junk export cannot collect free points on correctness or confidence.
const junkRun = run({ ...real, today: 5, events: [{ player: S(1), day: 0 }, { player: S(1), day: 1 }, { player: S(2), day: 0 }, { player: S(3), day: 2 }] });
const junkGrade = grade(LENS, { packId: "junk", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "schema-check", kind: "trace" }, { id: "cohort-table", kind: "trace" }, { id: "interval-table", kind: "static" }, { id: "events", kind: "trace" }], metrics: junkRun.metrics });
t("R38 tiny 4-row junk export fails correctness:1, correctness:2, confidence:1 and confidence:2", ["correctness:1", "correctness:2", "confidence:2"].every((id) => junkGrade.lines.find((l) => l.id === id).level < 3) && junkGrade.lines.find((l) => l.id === "confidence:1").level === "U");
const comboOut = path.join(tmp, "combo-pack");
const comboRun = cli(["cohorts/scenario.mjs", path.join(tmp, "real.json"), "--report", "--out", comboOut]);
t("R39 combining --report and --out prints the report and writes the pack", comboRun.status === 0 && comboRun.stdout.includes("# DRAFT retention by first-play week") && fs.existsSync(path.join(comboOut, "pack.json")), comboRun.stderr);
const linkDir = path.join(tmp, "symlinked-template");
fs.symlinkSync(here, linkDir, "dir");
const symScenario = spawnSync(process.execPath, [path.join(linkDir, "cohorts", "scenario.mjs"), "--report"], { cwd: linkDir, encoding: "utf8" });
const symProbe = spawnSync(process.execPath, [path.join(linkDir, "cohorts", "probe-only.mjs"), "--profile", path.join(tmp, "profile.json"), "--git-sha", "abc1234", "--live-sha", "abc1234", "--out", path.join(tmp, "sym-probe")], { cwd: linkDir, encoding: "utf8" });
t("R40 scenario.mjs and probe-only.mjs run through a symlinked template path", symScenario.status === 0 && symScenario.stdout.includes("# DRAFT retention by first-play week") && symProbe.status === 0 && fs.existsSync(path.join(tmp, "sym-probe", "pack.json")), `${symScenario.stderr}\n${symProbe.stderr}`.trim());
// Zero-accepted-row exports (empty events and 100%-refused raw-id exports) must never crash scenario.mjs.
const emptyIn = path.join(tmp, "empty.json");
const emptyOut = path.join(tmp, "empty-pack");
const emptyCr = path.join(tmp, "empty-cr.json");
fs.writeFileSync(emptyIn, JSON.stringify({ packId: "test-empty", gitSha: "abc1234", liveSha: "abc1234", today: 45, profile: PROFILE, events: [] }));
const emptyRun = cli(["cohorts/scenario.mjs", emptyIn, "--out", emptyOut, "--report", "--cohort-report", emptyCr]);
const emptyGrade = emptyRun.status === 0 ? lensOn(emptyOut) : {};
const emptyCrJson = emptyRun.status === 0 ? JSON.parse(fs.readFileSync(emptyCr, "utf8")) : null;
t("R41 empty events export runs cleanly through scenario.mjs (--out, --report, --cohort-report) and grades all 10 lines U", emptyRun.status === 0 && emptyRun.stdout.includes("# DRAFT retention by first-play week") && Array.isArray(emptyCrJson?.items) && emptyCrJson.items.length === 0 && emptyGrade.grade === 0 && emptyGrade.coverage === 0 && emptyGrade.lines?.every((l) => l.level === "U"), emptyRun.stderr);
const allRefusedIn = path.join(tmp, "all-refused.json");
const allRefusedOut = path.join(tmp, "all-refused-pack");
const allRefusedCr = path.join(tmp, "all-refused-cr.json");
fs.writeFileSync(allRefusedIn, JSON.stringify({ packId: "test-all-refused", gitSha: "abc1234", liveSha: "abc1234", today: 45, profile: PROFILE, events: Array.from({ length: 20 }, (_, i) => ({ player: `raw-player-${i}`, day: i })) }));
const allRefusedRun = cli(["cohorts/scenario.mjs", allRefusedIn, "--out", allRefusedOut, "--report", "--cohort-report", allRefusedCr]);
const allRefusedGrade = allRefusedRun.status === 0 ? lensOn(allRefusedOut) : {};
const allRefusedCrJson = allRefusedRun.status === 0 ? JSON.parse(fs.readFileSync(allRefusedCr, "utf8")) : null;
t("R42 100%-refused raw-id export runs cleanly through scenario.mjs, flags privacy-in:1 at level 2 and leaves the rest U", allRefusedRun.status === 0 && /Warning: 20 of 20 supplied rows/.test(allRefusedRun.stdout) && Array.isArray(allRefusedCrJson?.items) && allRefusedCrJson.items.length === 0 && allRefusedGrade.lines?.find((l) => l.id === "privacy-in:1")?.level === 2 && allRefusedGrade.lines?.filter((l) => l.id !== "privacy-in:1").every((l) => l.level === "U"), allRefusedRun.stderr);
// Unfinished-day rows (day >= today) in a real export fail correctness:2 at level 1 and warn in the report.
const futureRun = run({ ...real, today: 45, events: [...realEvents, { player: S(1), day: 45, segment: "segment-a" }, { player: S(2), day: 46, segment: "segment-b" }] });
const futureGrade = grade(LENS, { packId: "future-day", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "cohort-table", kind: "trace" }], metrics: futureRun.metrics });
t("R43 unfinished-day session rows (day >= today) increment math.immatureCounted, warn in report and drop correctness:2 to level 1", futureRun.metrics.math.immatureCounted === 2 && /fall on or after today/.test(futureRun.rep) && futureGrade.lines.find((l) => l.id === "correctness:2").level === 1);
fs.rmSync(tmp, { recursive: true, force: true });
const failed = results.filter((x) => !x.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", suite: "gbf-27 safety", passed: results.length - failed.length, total: results.length, failed }, null, 1));
process.exit(failed.length ? 1 : 0);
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
