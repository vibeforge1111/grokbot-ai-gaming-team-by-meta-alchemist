#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Synthetic five-region, two-day sample of anonymous seat events (with diurnal curve and planted personal rows),
// or your own de-identified input when you pass a file (see HOW-TO-USE.md).
// Usage: node mm/scenario.mjs --print-input > input.json                  print a copyable synthetic input file
//        node mm/scenario.mjs [input.json] --out <dir>                    write a pack with a producer receipt, then grade <dir>/pack.json
//        node mm/scenario.mjs [input.json] --report                       print the proposal draft
//        node mm/scenario.mjs [input.json] --team-artifact <file.json> [--change-day <day>] [--mode <mode>]
//        node mm/scenario.mjs [input.json] --out <dir> --grade-artifact <file.json>  grade the written pack and write the grade-record team artifact
//        node mm/scenario.mjs [input.json]                                print the pack for reading (no receipt, so a real pack will not grade)
// The bundled sample is always labelled synthetic. A pack from your own file is real unless the file says "synthetic": true.
// The two input groups are neutral sample codes (input-a, input-b); set your own codes in the profile.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkSchema, aggregate, padWindow, regionSummary, propose, report, teamArtifact, gradeArtifact, packMetrics, probeAuthority } from "./fill.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";
import { grade } from "../engine/lens-kit.mjs";
import { LENS } from "../engine/lens.mjs";
export const PROFILE = { minHumansPerHour: 4, maxShareHoursBelowFloor: 0.25, pingCapMs: 120, maxBotShare: 0.6, maxWaitS: 45, maxWaitP90S: 90, minWaitSamplesPerRegion: 20, primaryInput: "input-a", comparisonInput: "input-b", maxInputWaitGapS: 15, inputQueueMinShare: 0.6, minRegionHours: 24, minRegions: 2, minLatencyPairs: 2, windowStartHour: 0, windowEndHour: 47, minProbeAttempts: 12, lobbySize: 12 };
export const RTT = { west: { east: 38, central: 118, south: 210, north: 185 }, east: { west: 38, central: 88, south: 230, north: 220 }, central: { west: 118, east: 88, south: 165, north: 290 }, south: { west: 210, east: 230, central: 165, north: 95 }, north: { west: 185, east: 220, central: 290, south: 95 } };
export function build() {
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const seat = (n) => "sub_" + n.toString(16).padStart(32, "0");
  const rate = { west: 12, east: 8, central: 5, south: 2, north: 1.5 };
  const phase = { west: 0, east: 3, central: 6, south: 10, north: 14 };
  const primaryShare = { west: 0.3, east: 0.65, central: 0.65, south: 0.75, north: 0.5 };
  const skillBase = { west: 1520, east: 1490, central: 1510, south: 1460, north: 1480 };
  const ev = []; let id = 1;
  const publicCounts = {};
  for (const [region, r] of Object.entries(rate)) {
    publicCounts[region] = {};
    for (let hour = 0; hour < 48; hour++) {
      // Realistic 24-hour diurnal curve (quiet overnight trough, busy evening peak).
      const diurnal = 1.0 + 0.55 * Math.sin((((hour + phase[region]) % 24) - 6) * Math.PI / 12);
      const n = Math.max(0, Math.round(r * diurnal + (rnd() - 0.5) * r * 0.4));
      publicCounts[region][hour] = n;
      for (let i = 0; i < n; i++) {
        const dev = rnd() < primaryShare[region] ? "input-a" : "input-b";
        const base = dev === "input-a" ? 14 : 8;
        const spread = r < 3 ? 42 : 24;
        const skill = Math.round(skillBase[region] + (rnd() - 0.5) * 320);
        ev.push({ seat: seat(id++), bot: false, region, hour, device: dev, waitS: Math.round(base + rnd() * spread), skill });
      }
      const bots = Math.max(0, 8 - n); for (let i = 0; i < bots; i++) ev.push({ seat: seat(900000 + id++), bot: true, region, hour, device: "unknown" });
    }
  }
  const planted = [{ seat: seat(1), bot: false, region: "west", hour: 1, handle: "redacted" }, { seat: "player-42", bot: false, region: "east", hour: 2 }, { seat: seat(3), bot: false, region: "central", hour: 3, wallet: "masked" }, { seat: seat(4), region: "south", hour: 4 }];
  const startIdx = ev.length;
  const plantedIndexes = planted.map((_, k) => startIdx + k);
  return { events: [...ev, ...planted], planted: planted.length, plantedIndexes, publicCounts };
}
export function sampleInput() {
  const { events, planted, plantedIndexes, publicCounts } = build();
  const { rows } = checkSchema(events, Object.keys(RTT));
  const cells = padWindow(aggregate(rows, PROFILE), PROFILE, Object.keys(RTT));
  const summary = regionSummary(cells, PROFILE);
  const plan = propose(summary, RTT, PROFILE);
  return {
    packId: "synthetic-lobby-fill-001",
    gitSha: "synthetic",
    liveSha: "synthetic",
    synthetic: true,
    note: "Synthetic sample input for Matchmaking (25). Replace with your own de-identified seat export and remove synthetic: true.",
    profile: PROFILE,
    regions: Object.keys(RTT),
    rtt: RTT,
    events,
    planted,
    plantedIndexes,
    publicCounts,
    ownerThinRegions: [...plan.thin],
    ownerProposals: plan.proposals.map((p) => ({ region: p.region, options: p.options.map((o) => ({ ...o })) })),
    privacyAudit: { measuredCases: planted, piiFieldsAccepted: 0, rawIdsInOutputs: 0, schemaRejectsPlanted: true },
    audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 },
    config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true },
  };
}
const nonblank = (v) => typeof v === "string" && v.trim().length > 0;
const isPlainObject = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const hasPiiText = (v) => typeof v === "string" && (/\S+@\S+\.\S+/.test(v) || /(^|\s)@[A-Za-z0-9_]{2,}/.test(v) || /\b\d{10,}\b/.test(v));
function normalizeRtt(rtt) {
  const out = {};
  for (const [src, targets] of Object.entries(rtt || {})) {
    if (!isPlainObject(targets)) continue;
    const s = src.toLowerCase();
    out[s] ??= {};
    for (const [dst, val] of Object.entries(targets)) out[s][dst.toLowerCase()] = val;
  }
  return out;
}
function normalizePublicCounts(pc) {
  if (!pc) return pc;
  const out = {};
  for (const [reg, hours] of Object.entries(pc)) out[reg.toLowerCase()] = hours;
  return out;
}
export function run(input) {
  if (input !== undefined && !isPlainObject(input)) throw new Error("the input file must be one JSON object (see HOW-TO-USE.md, Local input and review output)");
  const defaults = input === undefined ? sampleInput() : null;
  const src = input ?? defaults;
  const { events, planted = 0, plantedIndexes, profile = PROFILE, rtt = RTT, config, publicCounts, audit, ownerThinRegions, ownerProposals, privacyAudit } = src;
  if (input) {
    const missing = ["packId", "gitSha", "liveSha", "profile", "regions", "rtt", "events"].filter((k) => input[k] == null);
    if (missing.length) throw new Error(`the input file is missing ${missing.join(", ")} (see HOW-TO-USE.md, Local input and review output)`);
    if (!nonblank(input.packId) || !nonblank(input.gitSha) || !nonblank(input.liveSha)) throw new Error("packId, gitSha and liveSha must be non-empty strings");
    if (!isPlainObject(input.profile)) throw new Error("profile must be a JSON object");
    if (input.profile.maxShareHoursBelowFloor !== undefined && (!Number.isFinite(input.profile.maxShareHoursBelowFloor) || input.profile.maxShareHoursBelowFloor < 0 || input.profile.maxShareHoursBelowFloor > 1)) {
      throw new Error("profile.maxShareHoursBelowFloor must be a number between 0 and 1");
    }
    if (input.profile.windowStartHour !== undefined && !Number.isInteger(input.profile.windowStartHour)) throw new Error("profile.windowStartHour must be an integer");
    if (input.profile.windowEndHour !== undefined && !Number.isInteger(input.profile.windowEndHour)) throw new Error("profile.windowEndHour must be an integer");
    if (Number.isInteger(input.profile.windowStartHour) && Number.isInteger(input.profile.windowEndHour) && input.profile.windowEndHour < input.profile.windowStartHour) {
      throw new Error("profile.windowEndHour must be greater than or equal to profile.windowStartHour");
    }
    if (hasPiiText(input.mode) || hasPiiText(input.changeDay) || hasPiiText(input.profile.mode)) {
      throw new Error("mode and changeDay must not contain email, handle or long-number shapes");
    }
    if (!isPlainObject(input.rtt)) throw new Error("rtt must be a JSON object mapping source to target regions");
    if (!Array.isArray(input.regions) || !Array.isArray(input.events)) throw new Error("regions and events must be lists");
    if (input.audit !== undefined && !isPlainObject(input.audit)) throw new Error("audit must be a JSON object");
    if (input.config !== undefined && !isPlainObject(input.config)) throw new Error("config must be a JSON object");
    if (input.publicCounts !== undefined && !isPlainObject(input.publicCounts)) throw new Error("publicCounts must be a JSON object");
    if (input.privacyAudit !== undefined && !isPlainObject(input.privacyAudit)) throw new Error("privacyAudit must be a JSON object");
    if (input.planted !== undefined && (!Number.isSafeInteger(input.planted) || input.planted < 0)) throw new Error("planted must be a non-negative integer");
    if (input.plantedIndexes !== undefined && (!Array.isArray(input.plantedIndexes) || !input.plantedIndexes.every((idx) => Number.isSafeInteger(idx) && idx >= 0))) throw new Error("plantedIndexes must be a list of non-negative integers");
    if (input.ownerThinRegions !== undefined && (!Array.isArray(input.ownerThinRegions) || !input.ownerThinRegions.every((r) => typeof r === "string" && r.trim()))) throw new Error("ownerThinRegions must be a list of region codes");
    if (input.ownerProposals !== undefined && (!Array.isArray(input.ownerProposals) || !input.ownerProposals.every((p) => isPlainObject(p)))) throw new Error("ownerProposals must be a list of proposal objects");
  }
  const declaredRegions = (input ? input.regions : Object.keys(RTT)).map((r) => String(r).toLowerCase());
  const normRtt = normalizeRtt(rtt);
  const normPublic = normalizePublicCounts(publicCounts);
  const { rows: allValidRows, rejected } = checkSchema(events, input?.regions);
  const targetQueue = typeof (input?.queue ?? profile?.queue) === "string" && (input?.queue ?? profile?.queue).trim()
    ? String(input?.queue ?? profile?.queue).toLowerCase()
    : null;
  const rows = targetQueue ? allValidRows.filter((row) => row.queue === targetQueue) : allValidRows;
  const cells = padWindow(aggregate(rows, profile), profile, declaredRegions);
  const summary = regionSummary(cells, profile), plan = propose(summary, normRtt, profile), rep = report(summary, plan, profile);
  // Authority: owner-audit earns up to level 4; template-self-probe caps at level 3 (empty captures grade U).
  const probe = audit
    ? { ...audit, source: "owner-audit" }
    : rows.length
      ? probeAuthority(fs.readFileSync(fileURLToPath(new URL("./fill.mjs", import.meta.url)), "utf8"))
      : null;
  const metrics = packMetrics({ rows, rejected, plan, summary, rtt: normRtt, P: profile, config, outputs: [rep, JSON.stringify(plan)], probe, planted, plantedIndexes, publicCounts: normPublic, declaredRegions, ownerThinRegions, ownerProposals, privacyAudit });
  const pack = {
    packId: input ? input.packId : "synthetic-lobby-fill-001",
    status: "VALID",
    synthetic: input ? input.synthetic === true : true,
    gitSha: input ? input.gitSha : "synthetic",
    liveSha: input ? input.liveSha : "synthetic",
    ...(input?.changeDay ? { changeDay: input.changeDay } : {}),
    ...(input?.mode ? { mode: input.mode } : {}),
    profile,
    artifacts: [
      { id: "seat-events", kind: "trace", path: "artifacts/seat-events.json", body: { events: rows } },
      { id: "rtt-matrix", kind: "trace", path: "artifacts/rtt-matrix.json", body: normRtt },
      { id: "lobby-config", kind: "static", path: "artifacts/lobby-config.json", body: config || {} },
      ...(probe ? [{ id: "authority-probe", kind: "trace", path: "artifacts/authority-probe.json", body: probe }] : []),
      { id: "privacy-probe", kind: "trace", path: "artifacts/privacy-probe.json", body: { planted, plantedIndexes: plantedIndexes || [], rejected, ...(privacyAudit ? { privacyAudit } : {}) } },
      { id: "proposal-report", kind: "static", path: "artifacts/proposal-report.md", body: rep },
    ],
    metrics,
  };
  return { pack, rep, plan, summary, rejected, validRows: rows.length };
}
function readInput(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
function flagValue(args, name) {
  const idx = args.indexOf(name);
  if (idx < 0) return undefined;
  const next = args[idx + 1];
  if (!next || next.startsWith("--")) throw new Error(`${name} needs a value`);
  return next;
}
function main(args) {
  if (args.includes("--print-input")) {
    console.log(JSON.stringify(sampleInput(), null, 2));
    return;
  }
  const takes = new Set(["--out", "--team-artifact", "--grade-artifact", "--change-day", "--mode"]);
  const out = flagValue(args, "--out");
  const teamOut = flagValue(args, "--team-artifact");
  const gradeOut = flagValue(args, "--grade-artifact");
  const changeDay = flagValue(args, "--change-day");
  const mode = flagValue(args, "--mode");
  const file = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (args.includes("--live") && !file) throw new Error("--live needs your own input file. The bundled sample is synthetic and stays labelled synthetic.");
  if (hasPiiText(mode) || hasPiiText(changeDay)) throw new Error("--mode and --change-day must not contain email, handle or long-number shapes");
  const r = run(file ? readInput(file) : undefined);
  if (r.rejected.length > 0 && r.validRows === 0) {
    console.error("scenario: warning: every seat event was rejected (0 valid rows); fix the de-identified export before grading.");
  }
  if (gradeOut && !out && !r.pack.synthetic) throw new Error("--grade-artifact requires --out <dir> for a real pack so the producer receipt and artifact bytes can be verified");
  if (teamOut) {
    fs.mkdirSync(path.dirname(path.resolve(teamOut)), { recursive: true });
    const artifact = teamArtifact({ summary: r.summary, plan: r.plan, pack: r.pack, changeDay, mode });
    fs.writeFileSync(teamOut, JSON.stringify(artifact, null, 2) + "\n");
    if (!out && !gradeOut && !args.includes("--report")) { console.log(JSON.stringify(artifact, null, 2)); return; }
  }
  let written = null;
  if (out) {
    written = writeEvidencePack(out, r.pack, { producer: "gbf-25-matchmaking-lobby-fill", profileId: r.pack.profile?.profileId || r.pack.packId, device: r.pack.profile?.device || "lobby-export", hook: "seat-events", gameplayArtifact: "seat-events" });
  }
  if (gradeOut) {
    const packToGrade = out ? JSON.parse(fs.readFileSync(path.join(out, "pack.json"), "utf8")) : r.pack;
    const record = grade(LENS, packToGrade, null, out ? path.resolve(out) : undefined);
    const wrapped = gradeArtifact(record);
    fs.mkdirSync(path.dirname(path.resolve(gradeOut)), { recursive: true });
    fs.writeFileSync(gradeOut, JSON.stringify(wrapped, null, 2) + "\n");
    if (!args.includes("--report") && !out) { console.log(JSON.stringify(wrapped, null, 2)); return; }
  }
  if (args.includes("--report")) console.log(r.rep);
  else if (out) {
    console.log(JSON.stringify(written, null, 2));
  } else {
    console.log(JSON.stringify(r.pack, null, 1));
    if (!r.pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`scenario: ${error.message}`); process.exit(1); }
}
