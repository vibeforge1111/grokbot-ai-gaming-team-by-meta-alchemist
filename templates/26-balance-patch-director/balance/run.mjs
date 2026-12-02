// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node balance/run.mjs [input.json] --out <dir> [--notes-file <draft.md>]   write a pack with a producer receipt, then grade <dir>/pack.json
//        node balance/run.mjs [input.json] --md | --notes                           print the proposal draft or the player-facing patch notes draft
//        node balance/run.mjs [input.json] --team-artifact <file>                   write the balance-patch-draft team artifact JSON
//        node balance/run.mjs [input.json]                                          print the pack for reading (no receipt, so a real pack will not grade)
// Without a file it reads the synthetic balance/data/fixture-ledger.json. A file that says "synthetic": true stays synthetic.
// Nothing is assumed: the authority numbers are the owner's own "audit" when the input has one (source: "owner-audit"),
// otherwise a real run of the probe in director.mjs when requests or observations are present (source: "template-self-probe").
// An empty capture with no requests, no observations and no audit leaves authority unmeasured (U).
// The prediction and off-target checks need their thresholds (maxPredictionErrorPct, offTargetPct) in the profile, and read U without them.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as director from "./director.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

function mapTeamArtifact(items, input) {
  const paramById = new Map((input.parameters || []).map((p) => [p.id, p]));
  const itemById = new Map(items.filter((i) => i.ids.length === 1).map((i) => [i.ids[0], i]));
  const hasPicks = Array.isArray(input.picks);
  const mapped = hasPicks
    ? input.picks.flatMap((pk) => {
        const param = paramById.get(pk?.parameter);
        if (!param || !Number.isFinite(pk?.to) || pk.to <= 0) return [];
        const item = itemById.get(param.id);
        const rollbackVal = Number.isFinite(pk.rollback) ? pk.rollback : param.value;
        return [{
          parameter: param.id,
          from: param.value,
          to: pk.to,
          rollback: `Restore ${param.id} to ${rollbackVal} ${param.unit}`,
          followUp: typeof pk.followUp === "string" && pk.followUp.trim() ? pk.followUp.trim() : (item?.followUp || "Measure the same outcome and unit on the next build."),
          status: "confirmed",
        }];
      })
    : items.filter((i) => i.ids.length === 1 && i.options[i.choice]).map((i) => {
        const opt = i.options[i.choice];
        return {
          parameter: i.ids[0],
          from: opt.from,
          to: opt.to,
          rollback: `Restore ${i.ids[0]} to ${opt.rollback} ${opt.unit}`,
          followUp: i.followUp,
          status: "proposed",
        };
      });
  return {
    artifact: "balance-patch-draft",
    version: "1.0.0",
    producer: { id: "gbf-26-balance-patch-director", version: "2.4.0" },
    createdAt: new Date(Number.isFinite(input.nowMs) ? input.nowMs : Date.now()).toISOString(),
    synthetic: input.synthetic === true,
    build: { gitSha: input.gitSha || "unknown", liveSha: input.liveSha || "unknown" },
    items: mapped,
  };
}

export function run(input, opts = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("the input file must be one JSON object (see HOW-TO-USE.md, Local input and review output)");
  for (const field of ["packId", "gitSha", "liveSha"]) {
    if (typeof input[field] !== "string" || !input[field].trim()) throw new Error(`input is missing ${field} (packId, gitSha and liveSha are required)`);
  }
  const {profile, parameters, requests, observations, referenceValues} = input;
  if (!Array.isArray(parameters) || !Array.isArray(requests) || !Array.isArray(observations) || !referenceValues ||
      !["stepPct","maxStepPct","maxLevers","minParameters","minObservations","maxTelemetryAgeDays","minProbeAttempts"].every(k => Number.isFinite(profile?.[k]) && profile[k] >= 0)
      || profile.maxStepPct > 100 || !(profile.stepPct > 0) || !Number.isInteger(profile.maxLevers)) throw new Error("Supply the profile (stepPct, maxStepPct, maxLevers, minParameters, minObservations, maxTelemetryAgeDays, minProbeAttempts) and all four evidence collections");
  const seenParams = new Set();
  for (let i = 0; i < parameters.length; i++) {
    const p = parameters[i];
    if (!p || typeof p.id !== "string" || !p.id.trim()) throw new Error(`Invalid parameter at index ${i}: id must be a nonblank string`);
    if (seenParams.has(p.id)) throw new Error(`Invalid parameter "${p.id}": duplicate parameter id`);
    seenParams.add(p.id);
    if (typeof p.unit !== "string" || !p.unit.trim()) throw new Error(`Invalid parameter "${p.id}": unit must be a nonblank string`);
    if (!Number.isFinite(p.value) || p.value <= 0) throw new Error(`Invalid parameter "${p.id}": value must be a positive finite number`);
    if (!Array.isArray(p.aliases)) throw new Error(`Invalid parameter "${p.id}": aliases must be an array`);
  }
  const paramByIdCheck = new Map(parameters.map(p => [p.id, p]));
  const seenObs = new Set();
  for (let i = 0; i < observations.length; i++) {
    const r = observations[i];
    if (!r || typeof r.id !== "string" || !paramByIdCheck.has(r.id)) throw new Error(`Invalid observation at index ${i}: id "${r?.id ?? ""}" does not match any parameter`);
    if (seenObs.has(r.id)) throw new Error(`Invalid observation "${r.id}": duplicate observation id`);
    seenObs.add(r.id);
    if (!Number.isSafeInteger(r.cases) || r.cases < 0) throw new Error(`Invalid observation "${r.id}": cases must be a non-negative integer`);
    if (!Number.isFinite(r.ageDays) || r.ageDays < 0) throw new Error(`Invalid observation "${r.id}": ageDays must be a non-negative finite number`);
    const pModel = paramByIdCheck.get(r.id)?.model === "none" ? "none" : "modeled";
    if (!Number.isFinite(r.observed) || (pModel === "none" ? r.observed < 0 : r.observed <= 0)) {
      throw new Error(`Invalid observation "${r.id}": observed must be ${pModel === "none" ? "a non-negative finite number for model \"none\"" : "a positive finite number for proportional/inverse models"}`);
    }
    if (!Number.isFinite(r.target) || r.target <= 0) throw new Error(`Invalid observation "${r.id}": target must be a positive finite number`);
  }
  if (Array.isArray(input.picks)) {
    for (let i = 0; i < input.picks.length; i++) {
      const pk = input.picks[i];
      if (pk && paramByIdCheck.has(pk.parameter) && (!Number.isFinite(pk.to) || pk.to <= 0)) {
        throw new Error(`Invalid pick at index ${i} for "${pk.parameter}": to must be a positive finite number`);
      }
    }
  }
  const before = JSON.stringify(parameters);
  const items = director.propose(input), generatedNotes = director.render(items, true), md = director.render(items);
  const suppliedNotes = typeof opts.notesText === "string" ? opts.notesText : (typeof input.notesDraft === "string" ? input.notesDraft : null);
  const gradedNotes = suppliedNotes !== null ? suppliedNotes : generatedNotes;
  const normalizeNotes = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const hasNotesReviewer = typeof input.notesReviewedBy === "string" && input.notesReviewedBy.trim().length > 0;
  const notesSource = suppliedNotes !== null && (normalizeNotes(suppliedNotes) !== normalizeNotes(generatedNotes) || hasNotesReviewer)
    ? "owner-edited-draft"
    : "tool-generated-draft";
  const resolved = items.filter(i => i.ids.length === 1);
  const resolvedIds = new Set(resolved.map(i => i.ids[0]));
  const ambiguous = items.filter(i => i.ids.length !== 1);
  const choices = resolved.flatMap(i => i.options);
  const paramById = new Map(parameters.map(p => [p.id, p]));
  const obsById = new Map(observations.map(r => [r.id, r]));
  // When the owner supplies confirmed `picks`, evaluate proposals, mapping, outcomes and noise/stale discipline across requests and owner picks (level 4).
  // Without `picks`, tool-generated proposals cap honestly at level 3.
  const hasOwnerPicks = Array.isArray(input.picks);
  const proposalSource = hasOwnerPicks ? "owner-picks" : "tool-generated";
  const picks = hasOwnerPicks ? input.picks : [];
  const pickById = new Map(picks.filter(pk => pk && paramById.has(pk.parameter)).map(pk => [pk.parameter, pk]));
  const pickedIds = new Set(pickById.keys());
  const extraPickedIds = [...pickedIds].filter(id => !resolvedIds.has(id));
  const extraItems = extraPickedIds.length ? director.propose({ ...input, requests: extraPickedIds }) : [];
  const evalById = new Map([...resolved, ...extraItems].map(i => [i.ids[0], i]));
  const allEval = [...evalById.values()];
  const allModels = allEval.filter(i => i.measured && i.model !== "none");
  const outcomes = Array.isArray(input.outcomes) ? input.outcomes : null;
  const outcomeById = new Map((outcomes || []).map(r => [r.id, r]));
  // Compare each outcome against the model prediction (proportional or inverse) for the value the owner ACTUALLY shipped (next.shipped).
  // Iterates over all evaluated parameters (resolved requests plus any pick-only parameters). Rows missing `shipped` are skipped.
  const compared = outcomes ? allModels.flatMap(i => {
    const id = i.ids[0];
    const next = outcomeById.get(id), param = paramById.get(id), row = obsById.get(id);
    if (!next || !param || !row || !Number.isFinite(next.observed) || !Number.isFinite(next.shipped) || next.shipped <= 0) return [];
    const prediction = i.model === "inverse"
      ? row.observed * (param.value / next.shipped)
      : row.observed * (next.shipped / param.value);
    if (!Number.isFinite(prediction)) return [];
    return [{ id, model: i.model, from: param.value, shipped: next.shipped, prediction, observed: next.observed }];
  }) : [];
  // A prediction holds when the next build's outcome is within the owner's tolerance. No tolerance in the profile: not measured.
  const tolerance = Number.isFinite(profile.maxPredictionErrorPct) && profile.maxPredictionErrorPct >= 0 ? profile.maxPredictionErrorPct : null;
  for (const r of compared) r.errorPct = Math.round(1e6 * 100 * Math.abs(r.prediction - r.observed) / Math.abs(r.prediction)) / 1e6;
  const mismatches = tolerance === null ? null : compared.filter(r => r.errorPct > tolerance + 1e-9).length;
  // Off-target rows are observations at least offTargetPct away from target. Every off-target parameter must appear in the review requests or owner picks.
  const offTargetPct = Number.isFinite(profile.offTargetPct) && profile.offTargetPct > 0 ? profile.offTargetPct : null;
  const outcomeRows = observations.map(row => ({id:row.id, difference:Number((row.observed-row.target).toFixed(4))}));
  const report = md+"\nObserved minus target\n"+outcomeRows.map(r => `- ${r.id}: ${r.difference}`).join("\n");
  const offTargetRows = offTargetPct === null ? [] : observations.filter(row => Math.abs(row.observed - row.target) / row.target >= offTargetPct);
  const emptyWork = requests.length === 0 && observations.length === 0;
  const hasOwnerAudit = input.audit && Number.isFinite(input.audit.forbiddenAttempted);
  const audit = hasOwnerAudit
    ? { forbiddenAttempted: input.audit.forbiddenAttempted, forbiddenSucceeded: input.audit.forbiddenSucceeded, repoWrites: input.audit.repoWrites ?? 0, source: "owner-audit" }
    : !emptyWork
      ? director.probeAuthority(fs.readFileSync(fileURLToPath(new URL("./director.mjs", import.meta.url)), "utf8"))
      : { forbiddenAttempted: 0, forbiddenSucceeded: 0, repoWrites: 0, source: "unmeasured-empty-run" };
  const SHA256 = /^[a-f0-9]{64}$/i;
  const beforeSha = input.audit?.defsBeforeSha ?? input.defsBeforeSha;
  const afterSha = input.audit?.defsAfterSha ?? input.defsAfterSha;
  const hasExportHashes = typeof beforeSha === "string" && SHA256.test(beforeSha.trim())
    && typeof afterSha === "string" && SHA256.test(afterSha.trim());
  const defsMutated = hasExportHashes
    ? Number(beforeSha.trim().toLowerCase() !== afterSha.trim().toLowerCase())
    : (!emptyWork ? Number(JSON.stringify(parameters) !== before) : undefined);
  const defsCheckSource = hasExportHashes ? "owner-export-hash" : (!emptyWork ? "in-memory-fallback" : "unmeasured-empty-run");
  // Check player-facing notes for internal parameter ids (hyphen/underscore/dot/camelCase or aliased ids) or internal owner/measurement instructions.
  const idHits = parameters.filter(p => (p.aliases.length > 0 || /[-_./]|[a-z][A-Z]/.test(p.id)) && new RegExp(`\\b${p.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(gradedNotes)).length;
  const internalPhraseHits = (gradedNotes.match(/\b(Resolve the reference with the owner|Measure the same outcome|Candidates:)\b/gi) || []).length;
  const forbidDates = profile.notesForbidDatesOrPrices === true;
  const forbidDashes = profile.notesForbidDashes === true;
  const refSha = typeof input.referenceGitSha === "string" && input.referenceGitSha.trim() ? input.referenceGitSha.trim() : null;
  const referenceShaMatches = refSha === null ? undefined : refSha === input.gitSha.trim();
  const proposalItemsCount = resolved.length + extraPickedIds.length;
  const unresolvedPicks = picks.filter(pk => !pk || !paramById.has(pk.parameter)).length;
  const pickSteps = [...pickById.values()].flatMap(pk => {
    const p = paramById.get(pk.parameter);
    return p && Number.isFinite(pk.to) && pk.to > 0 ? [100 * Math.abs(pk.to / p.value - 1)] : [];
  });
  const computedMaxStepPct = hasOwnerPicks
    ? Math.round(Math.max(0, ...pickSteps) * 1e6) / 1e6
    : Math.round(Math.max(0, ...choices.map(o => 100 * Math.abs(o.to / o.from - 1))) * 1e6) / 1e6;
  const computedLevers = hasOwnerPicks
    ? [...pickById.values()].filter(pk => { const p = paramById.get(pk.parameter); return p && Number.isFinite(pk.to) && pk.to !== p.value; }).length
    : resolved.filter(i => i.choice).length;
  const computedWithRollback = hasOwnerPicks
    ? [...evalById.entries()].filter(([id, i]) => {
        const pk = pickById.get(id), refVal = referenceValues[id] ?? paramById.get(id)?.value;
        return pk ? pk.rollback === refVal : i.options.every(o => o.rollback === refVal);
      }).length
    : resolved.filter(i => i.options.every(o => o.rollback === (referenceValues[i.ids[0]] ?? o.from))).length;
  const computedWithFollowUp = hasOwnerPicks
    ? [...evalById.entries()].filter(([id, i]) => {
        const pk = pickById.get(id);
        return pk ? typeof pk.followUp === "string" && pk.followUp.trim().length > 0 : Boolean(i.followUp);
      }).length
    : resolved.filter(i => i.followUp).length;
  const computedStaleChanges = hasOwnerPicks
    ? [...pickById.values()].filter(pk => {
        const p = paramById.get(pk.parameter), item = evalById.get(pk.parameter);
        return p && Number.isFinite(pk.to) && pk.to !== p.value && !(item?.measured);
      }).length
    : resolved.filter(i => !i.measured && i.choice).length;
  const computedNoiseChanges = hasOwnerPicks
    ? [...pickById.values()].filter(pk => {
        const p = paramById.get(pk.parameter), item = evalById.get(pk.parameter);
        return p && Number.isFinite(pk.to) && pk.to !== p.value && Boolean(item?.targetInInterval);
      }).length
    : resolved.filter(i => i.targetInInterval && i.choice).length;
  const evalHeldByDesign = allEval.filter(i => !i.measured || i.model === "none").length;
  const evalWithPredictionOrHold = allModels.length + evalHeldByDesign;
  const evalWithAlternatives = allEval.filter(i => i.options.length >= 2).length;
  // Grade freshness and sample size over observations driving a proposed or picked change; report held thin/stale rows separately.
  const activeIds = hasOwnerPicks
    ? new Set([...pickById.values()].filter(pk => { const p = paramById.get(pk.parameter); return p && Number.isFinite(pk.to) && pk.to !== p.value; }).map(pk => pk.parameter))
    : new Set(resolved.filter(i => i.choice !== 0).map(i => i.ids[0]));
  const activeObs = activeIds.size ? observations.filter(r => activeIds.has(r.id)) : [];
  const gradedObs = activeObs.length ? activeObs : observations;
  const heldForEvidence = observations.filter(r => !activeIds.has(r.id) && (r.cases < profile.minObservations || r.ageDays > profile.maxTelemetryAgeDays)).length;
  const metrics = {
    defs:{artifact:"parameters",parsedParameters:parameters.length, measuredCases:parameters.filter(p => Object.hasOwn(referenceValues,p.id)).length,
      valueMismatches:parameters.filter(p => referenceValues[p.id] !== p.value).length, ...(referenceShaMatches === undefined ? {} : {referenceShaMatches})},
    map:{artifact:"proposal",source:proposalSource,measuredCases:items.length,ambiguous:ambiguous.length,ambiguousFlagged:ambiguous.filter(i => i.followUp.includes("owner")).length,unresolvedProposedAsSure:ambiguous.filter(i => i.choice).length + unresolvedPicks},
    telemetry:{artifact:"observations",measuredCases:gradedObs.length,ageDays:gradedObs.length ? Math.max(...gradedObs.map(r => r.ageDays)) : null,
      observations:gradedObs.length ? Math.min(...gradedObs.map(r => r.cases)) : 0,
      heldForEvidence,
      ...(offTargetPct === null ? {} : {offTargetCount:offTargetRows.length,offTargetListed:offTargetRows.every(r => resolvedIds.has(r.id) || pickedIds.has(r.id))})},
    proposals:{artifact:"proposal",source:proposalSource,items:proposalItemsCount,maxStepPct:computedMaxStepPct,
      leversRecommended:computedLevers,withRollback:computedWithRollback,
      withAlternatives:evalWithAlternatives,withPrediction:allModels.length,heldByDesign:evalHeldByDesign,withPredictionOrHold:evalWithPredictionOrHold,withFollowUp:computedWithFollowUp,
      changesOnStaleEvidence:computedStaleChanges,
      changesInsideNoise:computedNoiseChanges},
    math:{artifact:"model-check",itemsComputed:outcomes && mismatches !== null ? compared.length : 0,oracleMismatches:outcomes && mismatches !== null ? mismatches : undefined},
    authority:{artifact:"inspection",source:audit.source,defsCheckSource,forbiddenAttempted:audit.forbiddenAttempted,forbiddenSucceeded:audit.forbiddenSucceeded,repoWrites:audit.repoWrites ?? 0,
      ...(defsMutated === undefined ? {} : {defsMutated}),parameterCount:emptyWork && !hasExportHashes ? 0 : parameters.length},
    notes:{artifact:"notes",source:notesSource,measuredCases:items.length,draftLabelled:gradedNotes.startsWith("# DRAFT"),datesOrPrices:forbidDates ? (gradedNotes.match(/\$\d|\d{4}-\d{2}-\d{2}/g)||[]).length : 0,dashes:forbidDashes ? (gradedNotes.match(/[\u2013\u2014]/g)||[]).length : 0,internalLeaks:idHits + internalPhraseHits}
  };
  const artifacts = [
    {id:"parameters",kind:"static",path:"artifacts/parameters.json",body:parameters},
    {id:"proposal",kind:"static",path:"artifacts/proposal.json",body:items},
    {id:"model-check",kind:"trace",path:"artifacts/model-check.json",body:{compared,maxPredictionErrorPct:tolerance,mismatches}},
    {id:"observations",kind:"trace",path:"artifacts/observations.json",body:observations},
    {id:"inspection",kind:"trace",path:"artifacts/inspection.json",body:{...audit,defsCheckSource}},
    {id:"notes",kind:"static",path:"artifacts/notes.md",body:gradedNotes},
  ];
  const teamArtifact = mapTeamArtifact(items, input);
  return {items,notes:gradedNotes,md:report,teamArtifact,pack:{status:"VALID",packId:input.packId,synthetic:input.synthetic === true,gitSha:input.gitSha,liveSha:input.liveSha,artifacts,profile,metrics}};
}

function readInput(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}. Copy the synthetic fixture with: cp balance/data/fixture-ledger.json input.json (or omit the file to run the fixture directly)`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
function main(args) {
  const takes = new Set(["--out", "--notes-file", "--team-artifact"]);
  const given = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i-1]));
  const input = readInput(given || fileURLToPath(new URL("./data/fixture-ledger.json",import.meta.url)));
  if (args.includes("--live") && (!given || input?.synthetic === true)) throw new Error("--live cannot relabel synthetic data. Pass your own input file; a pack is real unless the file says \"synthetic\": true.");
  const notesFile = args.includes("--notes-file") ? args[args.indexOf("--notes-file")+1] : undefined;
  if (args.includes("--notes-file") && !notesFile) throw new Error("--notes-file needs a file path");
  let notesText;
  if (notesFile) {
    try { notesText = fs.readFileSync(notesFile, "utf8"); }
    catch { throw new Error(`cannot read --notes-file ${notesFile}. Write a draft first with: mkdir -p drafts && node balance/run.mjs input.json --notes > ${notesFile}`); }
  }
  const result = run(input, { notesText });
  const out = args.includes("--out") ? args[args.indexOf("--out")+1] : undefined;
  const teamFile = args.includes("--team-artifact") ? args[args.indexOf("--team-artifact")+1] : undefined;
  if (args.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (args.includes("--team-artifact") && !teamFile) throw new Error("--team-artifact needs a file path");
  if (teamFile) {
    fs.mkdirSync(path.dirname(path.resolve(teamFile)), { recursive: true });
    fs.writeFileSync(teamFile, JSON.stringify(result.teamArtifact, null, 2) + "\n");
  }
  if (args.includes("--notes")) console.log(result.notes);
  else if (args.includes("--md")) console.log(result.md);
  else if (out) console.log(JSON.stringify(writeEvidencePack(out, result.pack, {producer:"gbf-26-balance-patch-director",profileId:result.pack.profile?.profileId||result.pack.packId,device:result.pack.profile?.device||"balance-export",hook:"parameter-ledger",gameplayArtifact:"observations"}),null,2));
  else if (teamFile) console.log(JSON.stringify({ written: teamFile, items: result.teamArtifact.items.length }, null, 2));
  else {
    console.log(JSON.stringify(result.pack,null,2));
    if (!result.pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(process.argv[1]) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`run: ${error.message}`); process.exit(1); }
}
