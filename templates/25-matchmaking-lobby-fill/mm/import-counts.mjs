#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Turns saved aggregate count snapshots into an evidence pack. It reads files; it never calls the game.
// Counts alone have no human and bot split, no hours, no waits and no seat rows, so every fill, wait, bot and
// privacy line stays UNMEASURED. Without --audit, authority stays UNMEASURED too (0/100 at 0% coverage; never
// awards points from a bundled self-probe). Pass --audit <audit.json> to record your owner authority audit.
// Usage: node mm/import-counts.mjs snapshots.json --profile profile.json --pack-id <id> --git-sha <sha> --live-sha <sha> [--audit audit.json] --out <dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeEvidencePack } from "../engine/write-pack.mjs";

const USAGE = "usage: node mm/import-counts.mjs snapshots.json --profile profile.json --pack-id <id> --git-sha <sha> --live-sha <sha> [--audit audit.json] --out <dir>";
const nonblank = (v) => typeof v === "string" && v.trim().length > 0;
function readJson(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
export function countsPack(snaps, { profile = {}, audit = null, packId, gitSha, liveSha } = {}) {
  if (!Array.isArray(snaps)) throw new Error("the snapshots file must be a list of { region, players } rows");
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) throw new Error("the profile file must be a JSON object");
  if (audit !== null && (!audit || typeof audit !== "object" || Array.isArray(audit))) throw new Error("the audit file must be a JSON object");
  const { synthetic, syntheticExample, ...cleanProfile } = profile;
  const regions = [...new Set(snaps.map((s) => s?.region).filter(Boolean))];
  // Counts alone never award points from a bundled self-probe; only an owner-supplied audit measures authority.
  const probe = snaps.length > 0 && audit ? { ...audit, source: "owner-audit" } : null;
  const metrics = {};
  if (probe && Number.isFinite(probe.forbiddenAttempted) && probe.forbiddenAttempted > 0) {
    metrics.authority = { artifact: "authority-probe", source: "owner-audit", forbiddenAttempted: probe.forbiddenAttempted, forbiddenSucceeded: probe.forbiddenSucceeded, liveChanges: probe.liveChanges };
  }
  return {
    packId: packId || (snaps.length ? "count-snapshot-review" : null),
    status: "VALID",
    synthetic: synthetic === true || syntheticExample === true,
    gitSha,
    liveSha,
    profile: cleanProfile,
    artifacts: [
      { id: "count-snapshots", kind: "trace", path: "artifacts/count-snapshots.json", body: snaps },
      ...(probe ? [{ id: "authority-probe", kind: "trace", path: "artifacts/authority-probe.json", body: probe }] : []),
    ],
    note: `${snaps.length} snapshot(s); region count: ${regions.length}. Counts only: no human and bot split, hours, waits or seat rows, so those lines and the privacy line are not measured.`,
    metrics,
  };
}
function flagValue(a, k) {
  const idx = a.indexOf(k);
  if (idx < 0) return null;
  const next = a[idx + 1];
  if (!next || next.startsWith("--")) throw new Error(`${k} needs a value`);
  return next;
}
function main(a) {
  if (!a[0] || a[0].startsWith("--")) { console.error(USAGE); process.exit(2); }
  const out = flagValue(a, "--out");
  const profilePath = flagValue(a, "--profile");
  const auditPath = flagValue(a, "--audit");
  const packId = flagValue(a, "--pack-id");
  const gitSha = flagValue(a, "--git-sha");
  const liveSha = flagValue(a, "--live-sha");
  const pack = countsPack(readJson(a[0]), { profile: profilePath ? readJson(profilePath) : {}, audit: auditPath ? readJson(auditPath) : null, packId, gitSha, liveSha });
  if (out) {
    if (!nonblank(pack.gitSha) || !nonblank(pack.liveSha) || !nonblank(pack.packId)) {
      throw new Error("writing a pack with --out requires non-empty --git-sha, --live-sha and --pack-id (or nonempty snapshots)");
    }
    console.log(JSON.stringify(writeEvidencePack(out, pack, { producer: "gbf-25-matchmaking-lobby-fill", profileId: pack.profile.profileId || pack.packId, device: pack.profile.device || "count-export", hook: "count-snapshots", gameplayArtifact: "count-snapshots" }), null, 2));
  } else {
    console.log(JSON.stringify(pack, null, 1));
    console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`import-counts: ${error.message}`); process.exit(1); }
}
