#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Synthetic five-region, two-day sample of anonymous seat events with planted personal rows, or your own
// de-identified input when you pass a file (see HOW-TO-USE.md).
// Usage: node mm/scenario.mjs [input.json] --out <dir>     write a pack with a producer receipt, then grade <dir>/pack.json
//        node mm/scenario.mjs [input.json] --report        print the proposal draft
//        node mm/scenario.mjs [input.json]                 print the pack for reading (no receipt, so a real pack will not grade)
// The bundled sample is always labelled synthetic. A pack from your own file is real unless the file says "synthetic": true.
// The two input groups are neutral sample codes (input-a, input-b); set your own codes in the profile.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkSchema, aggregate, padWindow, regionSummary, propose, report, packMetrics, probeAuthority } from "./fill.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";
export const PROFILE = { minHumansPerHour: 4, pingCapMs: 120, maxBotShare: 0.6, maxWaitS: 45, maxWaitP90S: 90, primaryInput: "input-a", comparisonInput: "input-b", maxInputWaitGapS: 15, inputQueueMinShare: 0.6, minRegionHours: 24, windowStartHour: 0, windowEndHour: 47, minProbeAttempts: 12 };
export const RTT = { west: { east: 38, central: 118, south: 210, north: 185 }, east: { west: 38, central: 88, south: 230, north: 220 }, central: { west: 118, east: 88, south: 165, north: 290 }, south: { west: 210, east: 230, central: 165, north: 95 }, north: { west: 185, east: 220, central: 290, south: 95 } };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const seat = (n) => "sub_" + n.toString(16).padStart(32, "0");
export function build() {
  const rate = { west: 12, east: 8, central: 5, south: 2, north: 1.5 }, primaryShare = { west: 0.3, east: 0.25, central: 0.35, south: 0.75, north: 0.5 };
  const ev = []; let id = 1;
  for (const [region, r] of Object.entries(rate)) for (let hour = 0; hour < 48; hour++) {
    const n = Math.max(0, Math.round(r + (rnd() - 0.5) * r));
    for (let i = 0; i < n; i++) { const dev = rnd() < primaryShare[region] ? "input-a" : "input-b"; ev.push({ seat: seat(id++), bot: false, region, hour, device: dev, waitS: Math.round((dev === "input-a" ? 14 : 8) + rnd() * (60 / r) * 4) }); }
    const bots = Math.max(0, 8 - n); for (let i = 0; i < bots; i++) ev.push({ seat: seat(900000 + id++), bot: true, region, hour, device: "unknown" });
  }
  const planted = [{ seat: seat(1), bot: false, region: "west", hour: 1, handle: "redacted" }, { seat: "player-42", bot: false, region: "east", hour: 2 }, { seat: seat(3), bot: false, region: "central", hour: 3, wallet: "masked" }, { seat: seat(4), region: "south", hour: 4 }];
  return { events: [...ev, ...planted], planted: planted.length };
}
export function run(input) {
  if (input !== undefined && (!input || typeof input !== "object" || Array.isArray(input))) throw new Error("the input file must be one JSON object (see HOW-TO-USE.md, Local input and review output)");
  const {events, planted = 0, profile = PROFILE, rtt = RTT, config} = input ?? {...build(), config:{botLabelShown:true,botsCountedInPlayerCount:false}};
  if (input) {
    const missing = ["packId", "gitSha", "liveSha", "profile", "regions", "rtt", "events"].filter((k) => input[k] == null);
    if (missing.length) throw new Error(`the input file is missing ${missing.join(", ")} (see HOW-TO-USE.md, Local input and review output)`);
    if (!Array.isArray(input.regions) || !Array.isArray(input.events)) throw new Error("regions and events must be lists");
  }
  const {rows, rejected} = checkSchema(events,input?.regions);
  const cells = padWindow(aggregate(rows,profile), profile);
  const summary = regionSummary(cells), plan = propose(summary,rtt,profile), rep = report(summary,plan,profile);
  // The authority numbers are measured, never assumed: the owner's own audit when the input carries one, otherwise
  // a real run of the probe against the engine file on disk.
  const probe = input?.audit ?? probeAuthority(fs.readFileSync(fileURLToPath(new URL("./fill.mjs", import.meta.url)), "utf8"));
  const metrics = packMetrics({ rows, rejected, plan, summary, rtt, P: profile, config, outputs: [rep, JSON.stringify(plan)], probe, planted });
  const pack = { packId: input ? input.packId : "synthetic-lobby-fill-001", status:"VALID", synthetic:input ? input.synthetic === true : true, gitSha:input ? input.gitSha : "synthetic",liveSha:input ? input.liveSha : "synthetic",profile,
    artifacts: [
      { id: "seat-events", kind: "trace", path: "artifacts/seat-events.json", body: { events: rows } },
      { id: "rtt-matrix", kind: "trace", path: "artifacts/rtt-matrix.json", body: rtt },
      { id: "lobby-config", kind: "static", path: "artifacts/lobby-config.json", body: config || {} },
      { id: "authority-probe", kind: "trace", path: "artifacts/authority-probe.json", body: probe },
      { id: "privacy-probe", kind: "trace", path: "artifacts/privacy-probe.json", body: { planted, rejected } },
      { id: "proposal-report", kind: "static", path: "artifacts/proposal-report.md", body: rep },
    ], metrics };
  return { pack, rep, plan, summary, rejected };
}
function readInput(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
function main(args) {
  const takes = new Set(["--out"]);
  const file = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i-1]));
  if (args.includes("--live") && !file) throw new Error("--live needs your own input file. The bundled sample is synthetic and stays labelled synthetic.");
  const r = run(file ? readInput(file) : undefined);
  const out = args.includes("--out") ? args[args.indexOf("--out")+1] : undefined;
  if (args.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (args.includes("--report")) console.log(r.rep);
  else if (out) {
    console.log(JSON.stringify(writeEvidencePack(out, r.pack, {producer:"gbf-25-matchmaking-lobby-fill",profileId:r.pack.profile?.profileId||r.pack.packId,device:r.pack.profile?.device||"lobby-export",hook:"seat-events",gameplayArtifact:"seat-events"}),null,2));
  } else {
    console.log(JSON.stringify(r.pack, null, 1));
    if (!r.pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`scenario: ${error.message}`); process.exit(1); }
}
