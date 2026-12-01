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
