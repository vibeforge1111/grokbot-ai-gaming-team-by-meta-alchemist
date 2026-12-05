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
