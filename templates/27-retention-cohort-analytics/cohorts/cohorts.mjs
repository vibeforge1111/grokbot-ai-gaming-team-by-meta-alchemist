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
