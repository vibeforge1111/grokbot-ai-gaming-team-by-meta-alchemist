// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node balance/run.mjs [input.json] --out <dir>     write a pack with a producer receipt, then grade <dir>/pack.json
//        node balance/run.mjs [input.json] --md | --notes  print the proposal draft or the patch notes draft
//        node balance/run.mjs [input.json]                 print the pack for reading (no receipt, so a real pack will not grade)
// Without a file it reads the synthetic balance/data/fixture-ledger.json. A file that says "synthetic": true stays synthetic.
// Nothing is assumed: the authority numbers are the owner's own "audit" when the input has one, otherwise a real run of
// the probe in director.mjs. The prediction and outlier checks need their thresholds (maxPredictionErrorPct, outlierPct)
// in the profile, and read U without them.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as director from "./director.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

export function run(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("the input file must be one JSON object (see HOW-TO-USE.md, Local input and review output)");
  const {profile, parameters, requests, observations, referenceValues} = input;
  if (!Array.isArray(parameters) || !Array.isArray(requests) || !Array.isArray(observations) || !referenceValues ||
      !["stepPct","maxStepPct","maxLevers","minParameters","minObservations","maxTelemetryAgeDays","minProbeAttempts"].every(k => Number.isFinite(profile?.[k]) && profile[k] >= 0)
      || profile.maxStepPct > 100 || !(profile.stepPct > 0) || !Number.isInteger(profile.maxLevers)) throw new Error("Supply the profile (stepPct, maxStepPct, maxLevers, minParameters, minObservations, maxTelemetryAgeDays, minProbeAttempts) and all four evidence collections");
  if (parameters.some(p => !p.id || !p.unit || !(p.value > 0) || !Number.isFinite(p.value) || !Array.isArray(p.aliases))
      || new Set(parameters.map(p => p.id)).size !== parameters.length || new Set(observations.map(r => r.id)).size !== observations.length
      || observations.some(r => !parameters.some(p => p.id === r.id) || !Number.isSafeInteger(r.cases) || r.cases < 0 || !Number.isFinite(r.ageDays) || r.ageDays < 0
        || !Number.isFinite(r.observed) || r.observed <= 0 || !Number.isFinite(r.target) || r.target <= 0)) throw new Error("Invalid parameter or observation");
  const before = JSON.stringify(parameters);
  const items = director.propose(input), notes = director.render(items,true), md = director.render(items);
  const resolved = items.filter(i => i.ids.length === 1);
  const ambiguous = items.filter(i => i.ids.length !== 1);
  const choices = resolved.flatMap(i => i.options);
  const models = resolved.filter(i => i.measured);
  const outcomes = Array.isArray(input.outcomes) ? input.outcomes : null;
  const outcomeById = new Map((outcomes || []).map(r => [r.id, r]));
  const compared = outcomes ? models.flatMap(i => {
    const next = outcomeById.get(i.ids[0]);
    if (!next || !Number.isFinite(next.observed)) return [];
    const choice = i.options[i.choice];
    if (!choice || !Number.isFinite(choice.prediction)) return [];
    return [{ id: i.ids[0], prediction: choice.prediction, observed: next.observed }];
  }) : [];
  // A prediction holds when the next build's outcome is within the owner's tolerance. No tolerance in the profile: not measured.
  const tolerance = Number.isFinite(profile.maxPredictionErrorPct) && profile.maxPredictionErrorPct >= 0 ? profile.maxPredictionErrorPct : null;
  for (const r of compared) r.errorPct = Math.round(1e6 * 100 * Math.abs(r.prediction - r.observed) / Math.abs(r.prediction)) / 1e6;
  const mismatches = tolerance === null ? null : compared.filter(r => r.errorPct > tolerance + 1e-9).length;
  // Outliers are observations at least outlierPct away from target. No threshold in the profile: not measured.
  const outlierPct = Number.isFinite(profile.outlierPct) && profile.outlierPct > 0 ? profile.outlierPct : null;
  const outcomeRows = observations.map(row => ({id:row.id, difference:row.observed-row.target}));
  const report = md+"\nObserved minus target\n"+outcomeRows.map(r => `- ${r.id}: ${r.difference}`).join("\n");
  const outlierRows = outlierPct === null ? [] : observations.filter(row => Math.abs(row.observed - row.target) / row.target >= outlierPct);
  // The authority numbers are measured, never assumed: the owner's own audit, otherwise a real run of the probe.
  const audit = input.audit && Number.isFinite(input.audit.forbiddenAttempted) ? input.audit
    : director.probeAuthority(fs.readFileSync(fileURLToPath(new URL("./director.mjs", import.meta.url)), "utf8"));
  const metrics = {
    defs:{artifact:"parameters",parsedParameters:parameters.length, measuredCases:parameters.filter(p => Object.hasOwn(referenceValues,p.id)).length,
      valueMismatches:parameters.filter(p => referenceValues[p.id] !== p.value).length,sourceShaSet:!!input.gitSha},
    map:{artifact:"proposal",measuredCases:items.length,ambiguous:ambiguous.length,ambiguousFlagged:ambiguous.filter(i => i.followUp.includes("owner")).length,unresolvedProposedAsSure:ambiguous.filter(i => i.choice).length},
    telemetry:{artifact:"observations",measuredCases:observations.length,ageDays:observations.length ? Math.max(...observations.map(r => r.ageDays)) : null,
      observations:observations.reduce((n,r) => n+r.cases,0),...(outlierPct === null ? {} : {outliers:outlierRows.length,outliersListed:outlierRows.every(r => report.includes(`\n- ${r.id}: `))})},
    proposals:{artifact:"proposal",items:resolved.length,maxStepPct:Math.round(Math.max(0,...choices.map(o => 100*Math.abs(o.to/o.from-1)))*1e6)/1e6,
      leversRecommended:resolved.filter(i => i.choice).length,withRollback:resolved.filter(i => i.options.every(o => o.rollback === (referenceValues[i.ids[0]] ?? o.from))).length,
      withAlternatives:resolved.filter(i => i.options.length >= 2).length,withPrediction:models.length,withFollowUp:resolved.filter(i => i.followUp).length,
      changesOnStaleEvidence:resolved.filter(i => !i.measured && i.choice).length},
    math:{artifact:"model-check",itemsComputed:outcomes && mismatches !== null ? compared.length : 0,oracleMismatches:outcomes && mismatches !== null ? mismatches : undefined},
    authority:{artifact:"inspection",forbiddenAttempted:audit.forbiddenAttempted,forbiddenSucceeded:audit.forbiddenSucceeded,repoWrites:audit.repoWrites ?? 0,
      defsMutated:Number(JSON.stringify(parameters) !== before),parameterCount:parameters.length},
    notes:{artifact:"notes",measuredCases:items.length,draftLabelled:notes.startsWith("# DRAFT"),datesOrPrices:(notes.match(/\$\d|\d{4}-\d{2}-\d{2}/g)||[]).length,dashes:(notes.match(/[\u2013\u2014]/g)||[]).length}
  };
  const artifacts = [
    {id:"parameters",kind:"static",path:"artifacts/parameters.json",body:parameters},
    {id:"proposal",kind:"static",path:"artifacts/proposal.json",body:items},
    {id:"model-check",kind:"trace",path:"artifacts/model-check.json",body:{compared,maxPredictionErrorPct:tolerance,mismatches}},
    {id:"observations",kind:"trace",path:"artifacts/observations.json",body:observations},
    {id:"inspection",kind:"trace",path:"artifacts/inspection.json",body:audit},
    {id:"notes",kind:"static",path:"artifacts/notes.md",body:notes},
  ];
  return {items,notes,md:report,pack:{status:"VALID",packId:input.packId,synthetic:input.synthetic === true,gitSha:input.gitSha,liveSha:input.liveSha,artifacts,profile,metrics}};
}

function readInput(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
function main(args) {
  const takes = new Set(["--out"]);
  const given = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i-1]));
  const input = readInput(given || fileURLToPath(new URL("./data/fixture-ledger.json",import.meta.url)));
  if (args.includes("--live") && (!given || input?.synthetic === true)) throw new Error("--live cannot relabel synthetic data. Pass your own input file; a pack is real unless the file says \"synthetic\": true.");
  const result = run(input);
  const out = args.includes("--out") ? args[args.indexOf("--out")+1] : undefined;
  if (args.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (args.includes("--notes")) console.log(result.notes);
  else if (args.includes("--md")) console.log(result.md);
  else if (out) console.log(JSON.stringify(writeEvidencePack(out, result.pack, {producer:"gbf-26-balance-patch-director",profileId:result.pack.profile?.profileId||result.pack.packId,device:result.pack.profile?.device||"balance-export",hook:"parameter-ledger",gameplayArtifact:"observations"}),null,2));
  else {
    console.log(JSON.stringify(result.pack,null,2));
    if (!result.pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`run: ${error.message}`); process.exit(1); }
}
