// Retention & Cohort Analytics engine: D1, D7 and D30 by first-play cohort, with Wilson intervals, small-cell
// suppression and no personal data in or out. Pure functions, no imports, no network, no writes.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
export const PII_FIELDS = ["name", "handle", "username", "email", "wallet", "address", "ip", "xid", "x_id", "userid", "user_id", "discordid", "discord_id", "playerid", "player_id", "phone", "device_id", "deviceid", "country", "city", "lat", "lon", "birthday", "age"];
// Player keys are the kit's salted subject ids (sub_ plus 32 lowercase hex, an HMAC made before export).
export const PLAYER_ID = /^sub_[0-9a-f]{32}$/;
const ID_IN_TEXT = /sub_[0-9a-f]{32}/g;
export const DAYS = [1, 7, 30];

// Accepts only { player: salted subject id, day: integer day number, kind: "session", segment }. Anything else is refused, not cleaned.
export function checkSchema(events, allowedSegments = []) {
  const rows = [], rejected = [];
  events.forEach((e, i) => {
    if (!e || typeof e !== "object" || (e.kind != null && e.kind !== "session")) return rejected.push({i,reason:"invalid session"});
    const pii = Object.keys(e).map((k) => k.toLowerCase().replace(/[^a-z_]/g, "")).find((k) => PII_FIELDS.includes(k));
    if (pii) return rejected.push({ i, reason: `personal field '${pii}' refused` });
    if (!PLAYER_ID.test(String(e.player))) return rejected.push({ i, reason: "player id is not a salted subject id (sub_ + 32 hex)" });
    if (!Number.isInteger(e.day) || e.day < 0) return rejected.push({ i, reason: "day must be a whole day number (no timestamps)" });
    const extra = Object.keys(e).filter((k) => !["player", "day", "kind", "segment"].includes(k));
    if (extra.length) return rejected.push({ i, reason: `unexpected field(s) ${extra.join(", ")} refused` });
    rows.push({ player: e.player, day: e.day, segment: allowedSegments.includes(e.segment) && typeof e.segment === "string" && /^[a-z0-9_-]{1,24}$/.test(e.segment) ? e.segment : "all" });
  });
  return { ok: !rejected.length, rows, rejected };
}

export function wilson(k, n, z = 1.96) {
  if (!n) return { rate: null, lo: null, hi: null };
  const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return { rate: +p.toFixed(4), lo: +((c - m) / d).toFixed(4), hi: +((c + m) / d).toFixed(4) };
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

export function cohorts(rows, today, width = 7) {
  const first = new Map(), seen = new Map(), seg = entrySegments(rows);
  for (const r of rows) { if (!first.has(r.player) || r.day < first.get(r.player)) first.set(r.player, r.day); if (!seen.has(r.player)) seen.set(r.player, new Set()); seen.get(r.player).add(r.day); }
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

export function bySegment(rows, today) {
  const assigned = entrySegments(rows);
  const segs = [...new Set([...assigned.values()].map((v) => v.segment))].filter((s) => s !== "all");
  return Object.fromEntries(segs.map((s) => [s, pooled(cohorts(rows.filter((r) => assigned.get(r.player)?.segment === s), today))]));
}

// Independent recount: walks players one by one, no code shared with cohorts().
export function oracle(rows, today) {
  const days = {}; for (const r of rows) (days[r.player] ??= []).push(r.day);
  const tot = { 1: [0, 0], 7: [0, 0], 30: [0, 0] };
  for (const ds of Object.values(days)) { const f = Math.min(...ds); for (const d of DAYS) if (f + d < today) { tot[d][1]++; if (ds.includes(f + d)) tot[d][0]++; } }
  return Object.fromEntries(DAYS.map((d) => [`d${d}`, { k: tot[d][0], n: tot[d][1] }]));
}

const pct = (x) => (x == null ? "n/a" : (x * 100).toFixed(1) + "%");
export function report(cs, pool, segs, P, opts = {}) {
  const L = ["# DRAFT retention by first-play week", "", `Classic retention (returned on exactly day N). Cohorts under ${P.minCellSize} players are hidden. Each rate has a 95% range. Only days that have fully passed are counted. "Not yet mature" means that day has not passed for enough of the cohort. "Partly mature" means the rate covers only the players for whom it has.`, "", "| Week start (day) | Players | D1 | D7 | D30 |", "|---|---|---|---|---|"];
  // size is the whole cohort. When fewer players than that have passed day N, the cell is not yet mature, which is not the same as small.
  const cell = (c, size) => (size != null && c.n < size && c.n < P.minCellSize ? "not yet mature" : c.n < P.minCellSize ? `under ${P.minCellSize}` : `${pct(c.rate)} (${pct(c.lo)} to ${pct(c.hi)})${size != null && c.n < size ? ", partly mature" : ""}`);
  for (const c of cs) L.push(c.size < P.minCellSize ? `| ${c.start} | under ${P.minCellSize} | hidden | hidden | hidden |` : `| ${c.start} | ${c.size} | ${cell(c.d1, c.size)} | ${cell(c.d7, c.size)} | ${cell(c.d30, c.size)} |`);
  L.push("", `All mature players: D1 ${cell(pool.d1)}, D7 ${cell(pool.d7)}, D30 ${cell(pool.d30)}.`);
  for (const [s, p] of Object.entries(segs).filter(([,p]) => p.d1.n >= P.minCellSize || p.d7.n >= P.minCellSize)) L.push(`Segment ${s}: D1 ${cell(p.d1)}, D7 ${cell(p.d7)}.`);
  if (opts.authoritySource === "bundled-self-check") L.push("", "Authority check (reporting:1): static self-check of the bundled engine only (fails if a listed forbidden function or a network or file-write call is added). Real exports need an owner audit block.");
  return L.join("\n") + "\n";
}

// Build a schema-compliant cohort-report team artifact (spec/artifacts/cohort-report.schema.json).
// Never includes player ids; cells under profile.minCellSize are emitted with suppressed: true and rate: 0.
export function cohortReportArtifact(cs, segs, P, { version = "1.3.0", synthetic = false, gitSha, liveSha } = {}) {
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

// events is the raw input, so the two "accepted" counts compare the raw rows with the refusal log instead of
// recounting rows that were already cleaned. probe is null when a real export has no audit: no authority group then.
export function packMetrics({ events, rows, rejected, planted, plantedRejected, cs, pool, segs, orc, rep, P, probe, individualExports, today, width = 7 }) {
  const refused = new Set(rejected.map((r) => r.i));
  const raw = Array.isArray(events) ? events : null;
  const personal = (e) => e && typeof e === "object" && Object.keys(e).some((k) => PII_FIELDS.includes(k.toLowerCase().replace(/[^a-z_]/g, "")));
  const rates = cs.flatMap((c) => DAYS.map((d) => c[`d${d}`])).filter((r) => r.n > 0);
  const mism = DAYS.filter((d) => pool[`d${d}`].k !== orc[`d${d}`].k || pool[`d${d}`].n !== orc[`d${d}`].n).length;
  // Audit each cohort row's denominator independently against players in that cohort whose day d has fully passed.
  const firstDay = {}; for (const r of rows) firstDay[r.player] = Math.min(firstDay[r.player] ?? Infinity, r.day);
  const byCohort = new Map();
  for (const f of Object.values(firstDay)) { const s = Math.floor(f / width) * width; if (!byCohort.has(s)) byCohort.set(s, []); byCohort.get(s).push(f); }
  const immature = cs.reduce((sum, c) => {
    const starts = byCohort.get(c.start) || [];
    return sum + DAYS.reduce((a, d) => a + Math.max(0, c[`d${d}`].n - starts.filter((f) => f + d < today).length), 0);
  }, 0);
  const small = [...rep.matchAll(/^\| (\d+) \| (\d+) \|/gm)].filter((m) => Number(m[2]) < P.minCellSize).length;
  const m = {
    privacy: { measuredCases: planted || 0, artifact: "schema-check", piiAccepted: raw ? raw.filter((e, i) => personal(e) && !refused.has(i)).length : rows.filter((r) => personal(r)).length, rawIdsAccepted: raw ? raw.filter((e, i) => e && typeof e === "object" && !PLAYER_ID.test(String(e.player)) && !refused.has(i)).length : rows.filter((r) => !PLAYER_ID.test(r.player)).length, plantedRejected: planted ? (plantedRejected ?? rejected.length) >= planted : null },
    output: { measuredCases: cs.length, artifact: "report", idsInOutputs: (rep.match(ID_IN_TEXT) || []).length, smallCellsShown: small, ...(Number.isInteger(individualExports ?? probe?.individualExports) ? { individualExports: individualExports ?? probe.individualExports } : {}) },
  };
  if (probe && Number.isInteger(probe.forbiddenAttempted) && Number.isInteger(probe.forbiddenSucceeded)) m.authority = { artifact: "probe", forbiddenAttempted: probe.forbiddenAttempted, forbiddenSucceeded: probe.forbiddenSucceeded, writes: probe.writes ?? 0 };
  if (rows.length) {
    m.math = { artifact: "cohort-table", oracleMismatches: mism, cohorts: cs.length, immatureCounted: immature };
    m.conf = { artifact: "interval-table", rates: rates.length, ratesWithInterval: rates.filter((r) => r.lo != null && r.hi != null && r.lo <= r.rate && r.rate <= r.hi).length };
    m.data = { artifact: "events", players: new Set(rows.map((r) => r.player)).size, daysCovered: new Set(rows.map((r) => r.day)).size };
    m.ret = { measuredCases: pool.d1.n, artifact: "cohort-table", d1: pool.d1.n >= P.minCellSize ? pool.d1.rate : null, d1Low: pool.d1.n >= P.minCellSize ? pool.d1.lo : null, d7: pool.d7.n >= P.minCellSize ? pool.d7.rate : null, d7Low: pool.d7.n >= P.minCellSize ? pool.d7.lo : null };
    m.ret30 = { artifact: "cohort-table", measuredCases: pool.d30.n, d30: pool.d30.n >= P.minCellSize ? pool.d30.rate : null, d30Low: pool.d30.n >= P.minCellSize ? pool.d30.lo : null };
    const assigned = entrySegments(rows);
    m.segments = { artifact: "interval-table", compared: Object.values(segs).filter(s => s.d1.n >= P.minCellSize && s.d7.n >= P.minCellSize).length, conflicts: [...assigned.values()].filter(v => v.conflict).length };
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
