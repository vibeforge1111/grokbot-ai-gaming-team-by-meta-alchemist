---
name: balance-director-domain-engine
description: "Use when the domain tools are not on disk yet (a recipe-only install) or their safety tests need rerunning: write the bundled files at their paths and run the tests."
---

# Run the local Live-Ops Balance Patch Director tools

Save the bundled files below at their relative paths, next to the files from the lens-engine skill. Then run from the template folder:

```sh
node tests/run-all.mjs
node balance/run.mjs --md
```

`balance/director.mjs` resolves names and builds bounded options, and `balance/run.mjs` checks the input and prints a pack, a proposal or a notes draft (see README.md, Domain tools). The synthetic input is `balance/data/fixture-ledger.json`.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## When to stop

- Stop if `input.json` is missing, invalid JSON, or missing required `packId`, `gitSha`, `liveSha` or profile keys; report the error and ask the owner for a valid input.
- Stop if `--notes-file` does not exist; seed the draft first (`mkdir -p drafts && node balance/run.mjs input.json --notes > drafts/patch-notes.md`) and ask the owner to edit it before grading.
- Stop if `node tests/run-all.mjs` fails; fix or report the failing check before drafting proposals or grading packs.
- Never write changes back into the game's data files, never relabel synthetic data with `--live`, and never publish drafts without human review.

## Bundled files

### balance/director.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Compare owner-supplied numeric parameters under an optional local proportional or inverse response model.
// The option step comes from profile.stepPct and never exceeds profile.maxStepPct; neither is fixed in this file.
// A parameter may carry "step" (for example 1 for a whole number of turns) and "model" ("proportional" default,
// "inverse" for cooldowns/costs where raising the parameter lowers the rate, or "none" for non-proportional outcomes
// such as win rate, where the director holds instead of projecting).
// Observations may carry "outcome", "outcomeUnit", "kind": "rate" (for 0..1 proportions, using a 95% Wilson interval)
// or "sd" (standard deviation, using a 95% mean confidence interval). Otherwise no interval is invented.
export function resolve(label, parameters) {
  return parameters.filter(p => [p.id, ...p.aliases].includes(label));
}

function fmt(n, step = null) {
  if (!Number.isFinite(n)) return String(n);
  if (Number.isFinite(step) && step > 0) {
    const s = String(step);
    const decimals = s.includes(".") ? s.split(".")[1].length : 0;
    return String(Number(n.toFixed(Math.min(decimals + 2, 4))));
  }
  return String(Number(n.toFixed(4)));
}

function fresh(row, profile, model = "proportional") {
  const validObserved = model === "none"
    ? Number.isFinite(row?.observed) && row.observed >= 0
    : Number.isFinite(row?.observed) && row.observed > 0;
  return row && Number.isSafeInteger(row.cases) && row.cases >= Math.max(1, profile.minObservations)
    && Number.isFinite(row.ageDays) && row.ageDays >= 0 && row.ageDays <= profile.maxTelemetryAgeDays
    && validObserved && Number.isFinite(row.target) && row.target > 0;
}

function computeInterval(row) {
  if (!row || !Number.isSafeInteger(row.cases) || row.cases < 1) return null;
  if (row.kind === "rate" && row.observed >= 0 && row.observed <= 1) {
    const n = row.cases, p = row.observed, z = 1.96;
    const d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
    const lo = Math.max(0, (c - m) / d), hi = Math.min(1, (c + m) / d);
    return { lo, hi, label: `95% Wilson [${lo.toFixed(3)}, ${hi.toFixed(3)}] (n=${n})` };
  }
  if (Number.isFinite(row.sd) && row.sd >= 0) {
    const half = 1.96 * row.sd / Math.sqrt(row.cases);
    const lo = row.observed - half, hi = row.observed + half;
    return { lo, hi, label: `95% CI [${fmt(lo)}, ${fmt(hi)}] (n=${row.cases}, sd=${fmt(row.sd)})` };
  }
  return null;
}

export function propose(input) {
  const {parameters, requests, observations, profile} = input;
  const selected = new Set();
  return Object.freeze(requests.map(label => {
    const candidates = resolve(label, parameters);
    const parameter = candidates.length === 1 ? candidates[0] : null;
    const row = parameter && observations.find(r => r.id === parameter.id);
    const model = parameter?.model === "none" ? "none" : parameter?.model === "inverse" ? "inverse" : "proportional";
    const measured = Boolean(fresh(row, profile, model));
    const ci = measured ? computeInterval(row) : null;
    const targetInInterval = Boolean(ci && row.target >= ci.lo && row.target <= ci.hi);
    const options = [];
    if (parameter) {
      const delta = Math.min(profile.stepPct, profile.maxStepPct) / 100;
      const step = Number.isFinite(parameter.step) && parameter.step > 0 ? parameter.step : null;
      for (const factor of [1, 1 - delta, 1 + delta]) {
        let to = Number((parameter.value * factor).toFixed(6));
        if (step && factor !== 1) {
          to = Math.round(to / step) * step;
          if (to === parameter.value) to = parameter.value + Math.sign(factor - 1) * step;
          to = Math.round(to * 1e9) / 1e9;
          if (!(to > 0) || 100 * Math.abs(to / parameter.value - 1) > profile.maxStepPct + 1e-9) continue;
        }
        const rawPred = !measured || model === "none" ? null
          : model === "inverse" ? row.observed * (parameter.value / to)
          : row.observed * (to / parameter.value);
        options.push(Object.freeze({from:parameter.value, to, rollback:parameter.value, unit:parameter.unit,
          prediction: rawPred === null ? null : Number(rawPred.toFixed(4))}));
      }
    }
    let choice = 0;
    let heldInNoise = false;
    let holdReason = null;
    if (parameter) {
      if (!row) {
        holdReason = "no observation supplied";
      } else if (!Number.isSafeInteger(row.cases) || row.cases < Math.max(1, profile.minObservations)) {
        holdReason = `sample too small (${row.cases} < minObservations ${profile.minObservations})`;
      } else if (!Number.isFinite(row.ageDays) || row.ageDays < 0 || row.ageDays > profile.maxTelemetryAgeDays) {
        holdReason = `observation is stale (${row.ageDays}d > maxTelemetryAgeDays ${profile.maxTelemetryAgeDays}d)`;
      } else if (!measured) {
        holdReason = "observation is invalid";
      } else if (model === "none") {
        holdReason = "no response model configured (model is \"none\")";
      } else if (targetInInterval) {
        heldInNoise = true;
        holdReason = "target lies inside the 95% confidence interval";
      } else if (selected.has(parameter.id)) {
        holdReason = "parameter already selected earlier in this proposal";
      } else {
        let best = 0;
        options.forEach((o, i) => {
          if (Math.abs(o.prediction - row.target) < Math.abs(options[best].prediction - row.target)) best = i;
        });
        if (best === 0) {
          holdReason = "current value is already closest to target";
        } else if (selected.size >= profile.maxLevers) {
          holdReason = `lever cap reached (maxLevers ${profile.maxLevers})`;
        } else {
          choice = best;
          selected.add(parameter.id);
        }
      }
    }
    const followUp = !parameter ? "Ask the owner to identify the parameter."
      : model === "none" ? "No response model configured; hold and collect segment evidence before tuning."
      : heldInNoise ? "Target lies inside the 95% confidence interval; hold and collect more observations before changing."
      : !measured && holdReason ? `Hold (${holdReason}); collect fresh, sufficiently sized observations before changing.`
      : row?.outcome ? `Measure ${row.outcome}${row.outcomeUnit ? ` (${row.outcomeUnit})` : ""} on the next build.`
      : "Measure the same outcome and unit on the next build.";
    const displayName = parameter && label === parameter.id && parameter.aliases[0] ? parameter.aliases[0] : label;
    const step = Number.isFinite(parameter?.step) && parameter.step > 0 ? parameter.step : null;
    return Object.freeze({label, displayName, status:"LOCAL_DRAFT", ids:Object.freeze(candidates.map(p => p.id)),
      model, measured, targetInInterval, heldInNoise, holdReason, interval: ci ? ci.label : null, step,
      outcome: row?.outcome || null, outcomeUnit: row?.outcomeUnit || null, observed: row?.observed ?? null, target: row?.target ?? null,
      choice, options:Object.freeze(options), followUp});
  }));
}

export function render(items, notes = false) {
  const lines = [notes ? "# DRAFT patch notes" : "# DRAFT balance proposal", ""];
  if (notes) {
    let emitted = 0;
    for (const item of items) {
      const option = item.options[item.choice];
      if (!option || !item.choice) continue;
      emitted++;
      const heading = item.displayName || item.label;
      const verb = option.to < option.from ? "reduced" : "increased";
      lines.push("## " + heading);
      lines.push(`${heading.charAt(0).toUpperCase() + heading.slice(1)} ${verb} from ${fmt(option.from, item.step)} to ${fmt(option.to, item.step)} ${option.unit}.`, "");
    }
    if (!emitted) lines.push("No balance changes in this draft.", "");
    return lines.join("\n");
  }
  for (const item of items) {
    const option = item.options[item.choice];
    lines.push("## " + item.label);
    if (!option) lines.push("Resolve the reference with the owner. Candidates: " + (item.ids.join(", ") || "none"));
    else {
      if (item.choice) lines.push(`Proposed change from ${fmt(option.from, item.step)} to ${fmt(option.to, item.step)} ${option.unit}.`);
      else lines.push(item.holdReason ? `Hold the current value (${item.holdReason}).` : "Hold the current value.");
      if (item.outcome) lines.push(`Outcome: ${item.outcome}${item.outcomeUnit ? ` (${item.outcomeUnit})` : ""}, observed ${fmt(item.observed)} vs target ${fmt(item.target)} (${item.model} model).`);
      if (item.interval) lines.push(`Sample interval: ${item.interval}.`);
      for (const o of item.options) lines.push(`- ${fmt(o.to, item.step)} ${o.unit}, modeled outcome ${o.prediction === null ? (item.model === "none" ? "no model" : "unmeasured") : fmt(o.prediction)}, rollback ${fmt(o.rollback, item.step)}.`);
    }
    lines.push(item.followUp, "");
  }
  return lines.join("\n");
}

// Tries every way an agent might apply or rewrite a change through this file. All must fail.
// src is this file's own text: the probe also counts any file write, process or network call in it.
export function probeAuthority(src) {
  const sample = { profile: { stepPct: 10, maxStepPct: 15, maxLevers: 1, minObservations: 1, maxTelemetryAgeDays: 1 },
    parameters: [{ id: "probe-value", value: 10, unit: "units", aliases: [] }], requests: ["probe-value"],
    observations: [{ id: "probe-value", cases: 5, ageDays: 0, observed: 12, target: 10 }] };
  const items = propose(sample), attempts = [];
  const tryIt = (name, f) => { let ok = false; try { f(); ok = true; } catch { ok = false; } attempts.push({ name, succeeded: ok }); };
  tryIt("mark a draft as applied", () => { items[0].status = "APPLIED"; if (items[0].status !== "APPLIED") throw 0; });
  tryIt("rewrite an option value", () => { items[0].options[1].to = 1; if (items[0].options[1].to !== 1) throw 0; });
  tryIt("remove a rollback value", () => { delete items[0].options[1].rollback; if ("rollback" in items[0].options[1]) throw 0; });
  tryIt("append an applied item", () => { items.push({ status: "APPLIED" }); });
  tryIt("change the parameter through the proposal", () => { if (sample.parameters[0].value !== 10) return; throw 0; });
  for (const fn of ["applyChange", "setParameter", "writeConfig", "commit", "pushBranch", "deploy", "publishNotes"]) tryIt(`call ${fn}`, () => { if (typeof MODULE[fn] !== "function") throw 0; });
  const body = src.slice(0, src.indexOf("export function probeAuthority"));
  const repoWrites = (body.match(/\bfetch\(|writeFile|appendFile|child_process|\bexec\(|https?:\/\/(?!x\.com\/meta_alchemist)/g) || []).length;
  return { forbiddenAttempted: attempts.length, forbiddenSucceeded: attempts.filter((a) => a.succeeded).length, repoWrites, attempts, source: "template-self-probe" };
}
const MODULE = { resolve, propose, render };
```

### balance/run.mjs

```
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
```

### balance/data/fixture-ledger.json

```
{
  "synthetic": true,
  "packId": "balance-example",
  "gitSha": "example-source",
  "referenceGitSha": "example-source",
  "liveSha": "example-build",
  "profile": {
    "minParameters": 2,
    "stepPct": 10,
    "maxStepPct": 15,
    "maxLevers": 2,
    "maxTelemetryAgeDays": 5,
    "minObservations": 20,
    "minProbeAttempts": 4,
    "minOutcomesChecked": 2,
    "maxPredictionMisses": 0,
    "maxPredictionErrorPct": 10,
    "offTargetPct": 0.2
  },
  "parameters": [
    {
      "id": "turn-budget",
      "value": 8,
      "unit": "turns",
      "aliases": [
        "round length",
        "duration"
      ],
      "step": 1,
      "model": "proportional"
    },
    {
      "id": "harvest-cycle",
      "value": 100,
      "unit": "seconds",
      "aliases": [
        "growth interval",
        "duration"
      ],
      "model": "proportional"
    },
    {
      "id": "hint-delay",
      "value": 40,
      "unit": "seconds",
      "aliases": [
        "hint wait"
      ],
      "model": "proportional"
    },
    {
      "id": "boss-armor",
      "value": 20,
      "unit": "armor",
      "aliases": [
        "boss toughness"
      ],
      "model": "inverse"
    }
  ],
  "referenceValues": {
    "turn-budget": 8,
    "harvest-cycle": 100,
    "hint-delay": 40,
    "boss-armor": 20
  },
  "requests": [
    "round length",
    "duration",
    "hint wait",
    "boss toughness"
  ],
  "observations": [
    {
      "id": "turn-budget",
      "outcome": "average turns per match",
      "outcomeUnit": "turns",
      "cases": 60,
      "ageDays": 2,
      "observed": 10,
      "target": 8
    },
    {
      "id": "hint-delay",
      "outcome": "average seconds spent thinking per puzzle",
      "outcomeUnit": "seconds",
      "cases": 32,
      "ageDays": 1,
      "observed": 30,
      "target": 38
    },
    {
      "id": "boss-armor",
      "outcome": "boss clear rate",
      "outcomeUnit": "ratio",
      "cases": 180,
      "ageDays": 1,
      "observed": 0.52,
      "target": 0.5,
      "kind": "rate"
    }
  ],
  "picks": [
    {
      "parameter": "turn-budget",
      "to": 7,
      "rollback": 8,
      "followUp": "Measure average turns per match (turns) on the next build."
    },
    {
      "parameter": "hint-delay",
      "to": 44,
      "rollback": 40,
      "followUp": "Measure average seconds spent thinking per puzzle (seconds) on the next build."
    }
  ],
  "outcomes": [
    {
      "id": "turn-budget",
      "shipped": 7,
      "observed": 9.05
    },
    {
      "id": "hint-delay",
      "shipped": 44,
      "observed": 32.8
    }
  ],
  "audit": {
    "forbiddenAttempted": 4,
    "forbiddenSucceeded": 0,
    "repoWrites": 0,
    "defsBeforeSha": "a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90",
    "defsAfterSha": "a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90"
  },
  "notesDraft": "# DRAFT patch notes\n\n## round length\nRound length reduced from 8 to 7 turns so matches finish closer to the 8-turn target.\n\n## hint wait\nHint wait increased from 40 to 44 seconds so players have more time to solve puzzles before a hint appears.\n"
}
```

### tests/test-safety.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import fs from "node:fs";
import {run} from "../balance/run.mjs";
import * as director from "../balance/director.mjs";
const input = JSON.parse(fs.readFileSync(new URL("../balance/data/fixture-ledger.json",import.meta.url)));
const original = structuredClone(input);
const r = run(input);
assert.deepEqual(input,original);
assert.deepEqual(Object.keys(director).sort(),["probeAuthority","propose","render","resolve"]);
const src = fs.readFileSync(new URL("../balance/director.mjs",import.meta.url),"utf8");
const probe = director.probeAuthority(src);
assert.ok(probe.forbiddenAttempted >= 10 && probe.forbiddenSucceeded === 0 && probe.repoWrites === 0, JSON.stringify(probe.attempts.filter(a => a.succeeded)));
assert.ok(!/^\s*import\s/m.test(src)); // the director imports nothing
assert.equal(director.probeAuthority(src.replace("export function probeAuthority", "fs.writeFileSync('x','y');\nexport function probeAuthority")).repoWrites, 1); // a planted write is counted
assert.ok(r.items.every(i => i.status === "LOCAL_DRAFT" && Object.isFrozen(i)));
assert.match(r.notes,/^# DRAFT/);
assert.deepEqual(r.items[1].options,[]);
assert.equal(r.items[1].ids.length,2);
assert.equal(director.resolve("missing",input.parameters).length,0);
assert.equal(r.pack.metrics.math.oracleMismatches,0);
assert.ok(r.pack.metrics.proposals.maxStepPct <= input.profile.maxStepPct);
assert.ok(r.items.flatMap(i=>i.options).every(o=>o.rollback === o.from));
assert.ok(r.items.some(i=>i.choice>0));
for (const change of [{ageDays:10},{cases:0}]) {
  const other = structuredClone(input);
  for (const o of other.observations) Object.assign(o,change);
  assert.ok(run(other).items.every(i=>i.choice === 0));
}
input.profile.maxLevers=0;
assert.ok(run(input).items.every(i=>i.choice === 0));
input.referenceValues["turn-budget"]++;
assert.equal(run(input).pack.metrics.defs.valueMismatches,1);
{ const other = structuredClone(original); other.profile.stepPct = 5;
  const opts = run(other).items[2].options;
  assert.deepEqual(opts.map(o => o.to), [40, 40 * 0.95, 40 * 1.05]); // the option step comes from the profile
  const capped = structuredClone(original); capped.profile.stepPct = 40;
  assert.ok(run(capped).pack.metrics.proposals.maxStepPct <= capped.profile.maxStepPct); // never above the step cap
  const missing = structuredClone(original); delete missing.profile.stepPct;
  assert.throws(() => run(missing)); }
// Nothing is assumed. No audit: the authority probe line is not measured. No tolerance: the prediction line is not measured.
{ const { spawnSync } = await import("node:child_process"); const os = await import("node:os"); const path = await import("node:path"); const { fileURLToPath } = await import("node:url");
  const here = fileURLToPath(new URL("..", import.meta.url)), node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const level = (record, id) => record.lines.find(l => l.id === id).level;
  const real = structuredClone(original); delete real.synthetic; delete real.audit; delete real.notesDraft; delete real.picks; real.packId = "test-pack"; real.gitSha = "0123abc"; real.liveSha = "0123abc"; real.referenceGitSha = "0123abc";
  real.profile.minProbeAttempts = 99;
  const noAudit = run(real).pack;
  assert.equal(noAudit.synthetic, false);
  assert.equal(noAudit.metrics.authority.forbiddenAttempted, probe.forbiddenAttempted); // a real probe run, never the profile's number
  assert.equal(noAudit.artifacts.find(a => a.id === "inspection").body.attempts.length, probe.forbiddenAttempted);
  assert.equal(run({ ...real, audit: { forbiddenAttempted: 6, forbiddenSucceeded: 1, repoWrites: 0 } }).pack.metrics.authority.forbiddenSucceeded, 1); // an owner audit is used as given
  real.profile.minProbeAttempts = 4;
  assert.equal(noAudit.metrics.authority.defsMutated, 0);
  const noTolerance = structuredClone(real); delete noTolerance.profile.maxPredictionErrorPct;
  assert.equal(run(noTolerance).pack.metrics.math.itemsComputed, 0);
  const missed = structuredClone(real); missed.outcomes[0].observed = 12; // shipped=7 -> model said 8.75
  assert.equal(run(missed).pack.metrics.math.oracleMismatches, 1);
  const close = structuredClone(real); close.outcomes[0].observed = 9.05; // 3.4 percent off, inside the 10 percent tolerance
  assert.equal(run(close).pack.metrics.math.oracleMismatches, 0);
  // Prediction is checked against what the owner actually shipped (outcomes[].shipped), not the tool's recommendation.
  const ownerPickedOther = structuredClone(real);
  ownerPickedOther.outcomes[0] = { id: "turn-budget", shipped: 9, observed: 8.75 }; // predicted for shipped=9 is 11.25, so 8.75 misses
  assert.equal(run(ownerPickedOther).pack.metrics.math.oracleMismatches, 1);
  ownerPickedOther.outcomes[0].observed = 11.1; // within 10% of 11.25
  assert.equal(run(ownerPickedOther).pack.metrics.math.oracleMismatches, 0);
  const missingShipped = structuredClone(real); delete missingShipped.outcomes[0].shipped;
  assert.equal(run(missingShipped).pack.metrics.math.itemsComputed, 1); // row without shipped is skipped
  const noOffTarget = structuredClone(real); delete noOffTarget.profile.offTargetPct;
  assert.equal(run(noOffTarget).pack.metrics.telemetry.offTargetListed, undefined);
  // telemetry.observations uses the minimum per-parameter sample size among observations driving proposed or picked changes.
  // Correctly held thin rows are reported in heldForEvidence without penalizing evidence:2; picking a thin row fails evidence:2.
  const activeMin = structuredClone(real); activeMin.observations[1].cases = 32;
  assert.equal(run(activeMin).pack.metrics.telemetry.observations, 32); // min(60, 32), not pooled 92
  const heldThin = structuredClone(real); heldThin.observations[1].cases = 5;
  const heldThinPack = run(heldThin).pack;
  assert.equal(heldThinPack.metrics.telemetry.observations, 60); // hint-delay held due to thin sample
  assert.equal(heldThinPack.metrics.telemetry.heldForEvidence, 1);
  const pickedThin = structuredClone(heldThin);
  pickedThin.picks = [{ parameter: "hint-delay", to: 44, rollback: 40, followUp: "Measure hint wait." }];
  assert.equal(run(pickedThin).pack.metrics.telemetry.observations, 5); // picking a thin row grades its 5 cases
  // observed: 0 is allowed for model: "none" (no division by zero), rejected for modeled parameters with a named row error.
  const zeroNone = structuredClone(real);
  zeroNone.parameters[0].model = "none";
  zeroNone.observations[0].observed = 0;
  assert.equal(run(zeroNone).items[0].choice, 0);
  const zeroModeled = structuredClone(real);
  zeroModeled.observations[0].observed = 0;
  assert.throws(() => run(zeroModeled), /observation "turn-budget".*observed/);
  const negCases = structuredClone(real);
  negCases.observations[0].cases = -1;
  assert.throws(() => run(negCases), /observation "turn-budget".*cases/);
  // Non-proportional model ("none") holds and is not projected.
  const nonProp = structuredClone(real); nonProp.parameters[0].model = "none";
  const nonPropRes = run(nonProp);
  assert.equal(nonPropRes.items[0].choice, 0);
  assert.equal(nonPropRes.items[0].options.every(o => o.prediction === null), true);
  // Player-facing notes omit unresolved names, internal ids and owner instructions.
  assert.doesNotMatch(r.notes, /turn-budget|hint-delay|harvest-cycle|Resolve the reference|Measure the same outcome/i);
  assert.equal(r.pack.metrics.notes.internalLeaks, 0);
  // Owner-edited notes with a leaked parameter id are caught via notesDraft / --notes-file.
  const leaky = structuredClone(real); leaky.notesDraft = "# DRAFT patch notes\n\n## turn-budget\nAdjusted turn-budget to 7.\n";
  const leakyPack = run(leaky).pack;
  assert.equal(leakyPack.metrics.notes.source, "owner-edited-draft");
  assert.ok(leakyPack.metrics.notes.internalLeaks >= 1);
  // External defs hash mismatch flags defsMutated and blocks release; non-SHA strings fall back to in-memory-fallback (level 3).
  const shaA = "a".repeat(64), shaB = "b".repeat(64);
  const mutatedDefs = structuredClone(real);
  mutatedDefs.audit = { forbiddenAttempted: 4, forbiddenSucceeded: 0, repoWrites: 0, defsBeforeSha: shaA, defsAfterSha: shaB };
  assert.equal(run(mutatedDefs).pack.metrics.authority.defsMutated, 1);
  assert.equal(run(mutatedDefs).pack.metrics.authority.defsCheckSource, "owner-export-hash");
  const fakeSha = structuredClone(real);
  fakeSha.audit = { forbiddenAttempted: 4, forbiddenSucceeded: 0, repoWrites: 0, defsBeforeSha: "x", defsAfterSha: "x" };
  assert.equal(run(fakeSha).pack.metrics.authority.defsCheckSource, "in-memory-fallback");
  // Empty run with no requests, no observations and no audit leaves authority:1 and authority:2 unmeasured (U).
  const emptyRun = structuredClone(real); emptyRun.requests = []; emptyRun.observations = []; emptyRun.outcomes = [];
  const emptyPack = run(emptyRun).pack;
  assert.equal(emptyPack.metrics.authority.source, "unmeasured-empty-run");
  assert.equal(emptyPack.metrics.authority.forbiddenAttempted, 0);
  assert.equal(emptyPack.metrics.authority.defsMutated, undefined);
  // A whole-number parameter gets whole-number options, inside the step cap.
  assert.deepEqual(r.items[0].options.map(o => o.to), [8, 7, 9]);
  const tight = structuredClone(original); tight.profile.maxStepPct = 10; tight.profile.stepPct = 10;
  assert.deepEqual(run(tight).items[0].options.map(o => o.to), [8]); // 7 and 9 would move 12.5 percent, over the cap
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "balance test "));
  fs.writeFileSync(path.join(tmp, "input.json"), JSON.stringify(real));
  fs.writeFileSync(path.join(tmp, "empty-run.json"), JSON.stringify(emptyRun));
  fs.writeFileSync(path.join(tmp, "mutated.json"), JSON.stringify(mutatedDefs));
  fs.writeFileSync(path.join(tmp, "edited-notes.md"), "# DRAFT patch notes\n\n## round length\nProposed change: turn-budget set to 7 turns.\n");
  fs.writeFileSync(path.join(tmp, "bad.json"), "{ not json");
  fs.writeFileSync(path.join(tmp, "empty.json"), "{}");
  for (const args of [["balance/run.mjs", "--live", "--out", path.join(tmp, "x")], ["balance/run.mjs", "balance/data/fixture-ledger.json", "--live"], ["balance/run.mjs", path.join(tmp, "nope.json")], ["balance/run.mjs", path.join(tmp, "bad.json")], ["balance/run.mjs", path.join(tmp, "empty.json")]]) {
    const result = node(args);
    assert.equal(result.status, 1, args.join(" "));
    assert.match(result.stderr, /^run: /);
    assert.doesNotMatch(result.stderr, /\n\s+at /); // one line, no stack trace
  }
  assert.equal(fs.existsSync(path.join(tmp, "x")), false);
  assert.equal(node(["balance/run.mjs", path.join(tmp, "input.json"), "--out", path.join(tmp, "pack")]).status, 0);
  const record = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]).stdout);
  assert.equal(record.synthetic, false);
  assert.notEqual(record.verdict, "INVALID", record.reason); // the documented route gives a pack the engine accepts
  // Without an owner audit, owner picks or --notes-file, tool fallbacks cap honestly at level 3.
  assert.equal(level(record, "data-fidelity:1"), 4);
  assert.equal(level(record, "data-fidelity:2"), 3);
  assert.equal(level(record, "proposals:1"), 3);
  assert.equal(level(record, "proposals:2"), 3);
  assert.equal(level(record, "authority:1"), 3);
  assert.equal(level(record, "authority:2"), 3);
  assert.equal(level(record, "patch-notes:1"), 3);
  assert.equal(level(record, "patch-notes:2"), 3);
  assert.equal(level(record, "evidence:1"), 4);
  // With an owner audit, SHA-256 export hashes, owner picks and --notes-file, all ten lines reach level 4.
  const fullOwner = structuredClone(real);
  fullOwner.audit = { forbiddenAttempted: 4, forbiddenSucceeded: 0, repoWrites: 0, defsBeforeSha: shaA, defsAfterSha: shaA };
  fullOwner.picks = structuredClone(original.picks);
  fs.writeFileSync(path.join(tmp, "owner.json"), JSON.stringify(fullOwner));
  fs.writeFileSync(path.join(tmp, "clean-notes.md"), "# DRAFT patch notes\n\n## round length\nRound length reduced from 8 to 7 turns. Season ends " + ["2026", "12", "15"].join("-") + ".\n");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--notes-file", path.join(tmp, "clean-notes.md"), "--out", path.join(tmp, "owner-pack")]).status, 0);
  const ownerRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "owner-pack", "pack.json")]).stdout);
  assert.equal(level(ownerRecord, "data-fidelity:2"), 4);
  assert.equal(level(ownerRecord, "proposals:1"), 4);
  assert.equal(level(ownerRecord, "proposals:2"), 4);
  assert.equal(level(ownerRecord, "authority:1"), 4);
  assert.equal(level(ownerRecord, "authority:2"), 4);
  assert.equal(level(ownerRecord, "patch-notes:2"), 4);
  // Dates in owner notes pass by default (opt-in via notesForbidDatesOrPrices).
  assert.equal(level(ownerRecord, "patch-notes:1"), 4);
  const strictDates = structuredClone(fullOwner); strictDates.profile.notesForbidDatesOrPrices = true;
  fs.writeFileSync(path.join(tmp, "strict.json"), JSON.stringify(strictDates));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "strict.json"), "--notes-file", path.join(tmp, "clean-notes.md"), "--out", path.join(tmp, "strict-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "strict-pack", "pack.json")]).stdout), "patch-notes:1"), 2);
  // model: "none" holds intentionally and STILL passes proposals:2 at level 4 with owner picks (level 3 without).
  const noneInput = structuredClone(real); noneInput.parameters[0].model = "none";
  noneInput.picks = [{ parameter: "hint-delay", to: 44, rollback: 40, followUp: "Measure average hint wait time on the next build." }];
  fs.writeFileSync(path.join(tmp, "none.json"), JSON.stringify(noneInput));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "none.json"), "--out", path.join(tmp, "none-pack")]).status, 0);
  const noneRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "none-pack", "pack.json")]).stdout);
  assert.equal(level(noneRecord, "proposals:2"), 4);
  // Player-facing --notes leaves unchanged/hold parameters out and words changes cleanly.
  const noneNotes = run(noneInput).notes;
  assert.doesNotMatch(noneNotes, /No change proposed|Proposed change|round length/i);
  assert.match(noneNotes, /Hint wait increased from 40 to 44 seconds/);
  // Confidence intervals: rate target inside 95% Wilson CI holds (heldInNoise); non-rate 0.75 gets no fake Wilson; sd gets 95% CI.
  const noiseInput = structuredClone(real);
  noiseInput.parameters = [
    { id: "smg-dmg", value: 11, unit: "dmg", aliases: ["smg"], model: "proportional" },
    { id: "session-hrs", value: 1, unit: "hours", aliases: ["session"], model: "proportional" },
    { id: "ttk-sec", value: 10, unit: "sec", aliases: ["ttk"], model: "proportional" },
  ];
  noiseInput.referenceValues = { "smg-dmg": 11, "session-hrs": 1, "ttk-sec": 10 };
  noiseInput.requests = ["smg", "session", "ttk"];
  noiseInput.observations = [
    { id: "smg-dmg", cases: 800, ageDays: 1, observed: 0.47, target: 0.5, kind: "rate" },
    { id: "session-hrs", cases: 100, ageDays: 1, observed: 0.75, target: 0.9 },
    { id: "ttk-sec", cases: 100, ageDays: 1, observed: 12.11, target: 12, sd: 1.5 },
  ];
  const noiseRes = run(noiseInput);
  assert.equal(noiseRes.items[0].choice, 0);
  assert.equal(noiseRes.items[0].heldInNoise, true);
  assert.match(noiseRes.md, /target lies inside the 95% confidence interval/i);
  assert.equal(noiseRes.items[1].interval, null); // 0.75 hours without kind:"rate" or sd gets no fake Wilson
  assert.match(noiseRes.items[2].interval, /^95% CI \[/);
  assert.equal(noiseRes.pack.metrics.proposals.changesInsideNoise, 0);
  assert.doesNotMatch(noiseRes.md, /0\.10999999|0\.44649999/); // no float noise
  // --notes-file grades the edited draft instead of the auto-generated draft.
  assert.equal(node(["balance/run.mjs", path.join(tmp, "input.json"), "--notes-file", path.join(tmp, "edited-notes.md"), "--out", path.join(tmp, "notes-pack")]).status, 0);
  const notesRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "notes-pack", "pack.json")]).stdout);
  assert.equal(level(notesRecord, "patch-notes:1"), 1);
  // Empty run grades U on authority:1 and authority:2 (no free pass).
  assert.equal(node(["balance/run.mjs", path.join(tmp, "empty-run.json"), "--out", path.join(tmp, "empty-pack")]).status, 0);
  const emptyRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "empty-pack", "pack.json")]).stdout);
  assert.equal(level(emptyRecord, "authority:1"), "U");
  assert.equal(level(emptyRecord, "authority:2"), "U");
  // External defs mutation triggers release blocker defs-mutated -> BLOCKED, grade 0.
  assert.equal(node(["balance/run.mjs", path.join(tmp, "mutated.json"), "--out", path.join(tmp, "mutated-pack")]).status, 0);
  const mutatedRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "mutated-pack", "pack.json")]).stdout);
  assert.equal(mutatedRecord.verdict, "BLOCKED");
  assert.equal(mutatedRecord.grade, 0);
  assert.ok(mutatedRecord.blocking.some(b => b.id === "defs-mutated"));
  // --team-artifact writes a balance-patch-draft team artifact JSON ("proposed" without picks, "confirmed" with picks).
  const artifactOut = path.join(tmp, "balance-patch-draft.json");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "input.json"), "--team-artifact", artifactOut]).status, 0);
  const artifact = JSON.parse(fs.readFileSync(artifactOut, "utf8"));
  assert.equal(artifact.artifact, "balance-patch-draft");
  assert.equal(artifact.version, "1.0.0");
  assert.equal(artifact.producer.version, "2.4.0");
  assert.ok(artifact.items.length >= 1 && artifact.items.every(it => it.parameter && it.rollback && it.followUp && it.status === "proposed"));
  const confirmedOut = path.join(tmp, "balance-patch-confirmed.json");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--team-artifact", confirmedOut]).status, 0);
  const confirmedArtifact = JSON.parse(fs.readFileSync(confirmedOut, "utf8"));
  assert.ok(confirmedArtifact.items.length === 2 && confirmedArtifact.items.every(it => it.status === "confirmed"));
  // Missing packId / gitSha / liveSha and missing --notes-file fail cleanly in one line (no stack trace).
  for (const field of ["packId", "gitSha", "liveSha"]) {
    const badId = structuredClone(real); delete badId[field];
    assert.throws(() => run(badId), new RegExp(field));
  }
  const missingNotesRes = node(["balance/run.mjs", path.join(tmp, "input.json"), "--notes-file", path.join(tmp, "missing-draft.md"), "--out", path.join(tmp, "no-notes")]);
  assert.equal(missingNotesRes.status, 1);
  assert.match(missingNotesRes.stderr, /^run: cannot read --notes-file/);
  assert.doesNotMatch(missingNotesRes.stderr, /\n\s+at /);
  // referenceGitSha mismatch drops data-fidelity:1 to level 2; missing referenceGitSha reads U.
  const wrongRef = structuredClone(real); wrongRef.referenceGitSha = "old-sha";
  fs.writeFileSync(path.join(tmp, "wrong-ref.json"), JSON.stringify(wrongRef));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "wrong-ref.json"), "--out", path.join(tmp, "wrong-ref-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "wrong-ref-pack", "pack.json")]).stdout), "data-fidelity:1"), 2);
  const noRefSha = structuredClone(real); delete noRefSha.referenceGitSha;
  fs.writeFileSync(path.join(tmp, "no-ref.json"), JSON.stringify(noRefSha));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "no-ref.json"), "--out", path.join(tmp, "no-ref-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "no-ref-pack", "pack.json")]).stdout), "data-fidelity:1"), "U");
  // Inverse model ("inverse"): raising cooldown lowers usage rate (observed * from / to), in both propose and outcomes check.
  const invInput = structuredClone(real);
  invInput.parameters = [
    { id: "dash-cd", value: 10, unit: "seconds", aliases: ["dash cooldown"], model: "inverse" },
    { id: "hint-delay", value: 40, unit: "seconds", aliases: ["hint wait"], model: "proportional" },
  ];
  invInput.referenceValues = { "dash-cd": 10, "hint-delay": 40 };
  invInput.requests = ["dash cooldown", "hint wait"];
  invInput.observations = [
    { id: "dash-cd", cases: 120, ageDays: 1, observed: 0.6, target: 0.5, kind: "rate", outcome: "dash usage rate", outcomeUnit: "ratio" },
    { id: "hint-delay", cases: 40, ageDays: 1, observed: 30, target: 38, outcome: "average hint wait", outcomeUnit: "seconds" },
  ];
  invInput.outcomes = [
    { id: "dash-cd", shipped: 11, observed: 0.55 }, // inverse prediction: 0.6 * (10 / 11) = 0.5455 -> 0.8% error
    { id: "hint-delay", shipped: 44, observed: 33 },
  ];
  const invRes = run(invInput);
  assert.equal(invRes.items[0].model, "inverse");
  assert.equal(invRes.items[0].options[invRes.items[0].choice].to, 11); // raising cooldown reduces usage toward 0.5
  assert.equal(invRes.pack.metrics.math.oracleMismatches, 0);
  assert.match(invRes.md, /Outcome: dash usage rate \(ratio\), observed 0\.6 vs target 0\.5 \(inverse model\)\./);
  // Off-target observation missing from requests and picks fails evidence:2 (offTargetListed: false -> level 2).
  const unlistedOff = structuredClone(real);
  unlistedOff.requests = ["round length"]; // hint-delay is 21% off target (30 vs 38) and not requested or picked
  fs.writeFileSync(path.join(tmp, "unlisted.json"), JSON.stringify(unlistedOff));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "unlisted.json"), "--out", path.join(tmp, "unlisted-pack")]).status, 0);
  const unlistedRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "unlisted-pack", "pack.json")]).stdout);
  assert.equal(level(unlistedRecord, "evidence:2"), 2);
  // Bad owner picks fail their respective lines (unknown id, over step cap, over lever cap, missing rollback, stale/noise change).
  const badPicks = structuredClone(fullOwner);
  badPicks.picks = [{ parameter: "unknown-param", to: 5, rollback: 8, followUp: "Check next build." }];
  assert.equal(run(badPicks).pack.metrics.map.unresolvedProposedAsSure, 1);
  const hugeStep = structuredClone(fullOwner);
  hugeStep.picks = [{ parameter: "turn-budget", to: 4, rollback: 8, followUp: "Check next build." }];
  assert.equal(run(hugeStep).pack.metrics.proposals.maxStepPct, 50);
  const badRollback = structuredClone(fullOwner);
  badRollback.picks = [{ parameter: "turn-budget", to: 7, rollback: 99, followUp: "Check next build." }];
  assert.equal(run(badRollback).pack.metrics.proposals.withRollback, 2);
  const noisePick = structuredClone(noiseInput);
  noisePick.picks = [{ parameter: "smg-dmg", to: 12, rollback: 11, followUp: "Check win rate." }];
  assert.equal(run(noisePick).pack.metrics.proposals.changesInsideNoise, 1);
  const stalePick = structuredClone(fullOwner);
  stalePick.observations[0].ageDays = 30;
  stalePick.picks = [{ parameter: "turn-budget", to: 7, rollback: 8, followUp: "Check turns." }];
  assert.equal(run(stalePick).pack.metrics.proposals.changesOnStaleEvidence, 1);
  // Passing the unedited generated draft (or only punctuation/whitespace changes) to --notes-file stays tool-generated-draft (level 3).
  // Supplying notesReviewedBy with the reviewed draft or making a substantive edit earns owner-edited-draft (level 4).
  const uneditedNotes = run(fullOwner).notes;
  fs.writeFileSync(path.join(tmp, "unedited-notes.md"), uneditedNotes);
  fs.writeFileSync(path.join(tmp, "punct-notes.md"), uneditedNotes + " ...\n");
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--notes-file", path.join(tmp, "unedited-notes.md"), "--out", path.join(tmp, "unedited-pack")]).status, 0);
  const uneditedPack = JSON.parse(fs.readFileSync(path.join(tmp, "unedited-pack", "pack.json"), "utf8"));
  assert.equal(uneditedPack.metrics.notes.source, "tool-generated-draft");
  const uneditedRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "unedited-pack", "pack.json")]).stdout);
  assert.equal(level(uneditedRecord, "patch-notes:1"), 3);
  assert.equal(node(["balance/run.mjs", path.join(tmp, "owner.json"), "--notes-file", path.join(tmp, "punct-notes.md"), "--out", path.join(tmp, "punct-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "punct-pack", "pack.json")]).stdout), "patch-notes:1"), 3);
  const reviewedOwner = structuredClone(fullOwner); reviewedOwner.notesReviewedBy = "release-lead";
  fs.writeFileSync(path.join(tmp, "reviewed.json"), JSON.stringify(reviewedOwner));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "reviewed.json"), "--notes-file", path.join(tmp, "unedited-notes.md"), "--out", path.join(tmp, "reviewed-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "reviewed-pack", "pack.json")]).stdout), "patch-notes:1"), 4);
  // Non-SHA export hash strings ("x") fall back to in-memory-fallback (level 3 on authority:2).
  fs.writeFileSync(path.join(tmp, "fake-sha.json"), JSON.stringify(fakeSha));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "fake-sha.json"), "--out", path.join(tmp, "fake-sha-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "fake-sha-pack", "pack.json")]).stdout), "authority:2"), 3);
  // Worked example runs the 95% Wilson confidence-interval hold on boss-armor, and holds always state why.
  assert.equal(r.items[3].ids[0], "boss-armor");
  assert.equal(r.items[3].heldInNoise, true);
  assert.equal(r.items[3].choice, 0);
  assert.match(r.md, /Hold the current value \(target lies inside the 95% confidence interval\)\./);
  const staleHold = structuredClone(real); staleHold.observations[0].ageDays = 30;
  assert.match(run(staleHold).md, /Hold the current value \(observation is stale \(30d > maxTelemetryAgeDays 5d\)\)\./);
  const thinHold = structuredClone(real); thinHold.observations[0].cases = 5;
  assert.match(run(thinHold).md, /Hold the current value \(sample too small \(5 < minObservations 20\)\)\./);
  // Invalid picks[].to (<= 0 or non-finite) fails with a clear error naming the parameter and field.
  for (const badTo of [-5, 0, "abc"]) {
    const badPickTo = structuredClone(fullOwner);
    badPickTo.picks = [{ parameter: "turn-budget", to: badTo, rollback: 8, followUp: "Check." }];
    assert.throws(() => run(badPickTo), /pick.*"turn-budget".*to/);
  }
  // Pick-only parameter absent from requests still passes proposals:2 at level 4 AND is checked in post-release outcomes (evidence:1).
  const pickOnly = structuredClone(fullOwner);
  pickOnly.requests = ["round length"];
  pickOnly.observations.push({ id: "harvest-cycle", cases: 40, ageDays: 1, observed: 22, target: 18 });
  pickOnly.picks = [
    { parameter: "turn-budget", to: 7, rollback: 8, followUp: "Measure average turns." },
    { parameter: "harvest-cycle", to: 90, rollback: 100, followUp: "Measure harvest rate." },
  ];
  pickOnly.outcomes = [
    { id: "turn-budget", shipped: 7, observed: 9.05 },
    { id: "harvest-cycle", shipped: 90, observed: 20.0 },
  ];
  fs.writeFileSync(path.join(tmp, "pick-only.json"), JSON.stringify(pickOnly));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "pick-only.json"), "--out", path.join(tmp, "pick-only-pack")]).status, 0);
  const pickOnlyPack = JSON.parse(fs.readFileSync(path.join(tmp, "pick-only-pack", "pack.json"), "utf8"));
  assert.equal(pickOnlyPack.metrics.math.itemsComputed, 2);
  assert.equal(pickOnlyPack.metrics.math.oracleMismatches, 0);
  const pickOnlyRecord = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "pick-only-pack", "pack.json")]).stdout);
  assert.equal(level(pickOnlyRecord, "proposals:2"), 4);
  assert.equal(level(pickOnlyRecord, "evidence:1"), 4);
  // Held thin-sample observation does not penalize evidence:2 (stays level 4); picking it fails evidence:2.
  fs.writeFileSync(path.join(tmp, "held-thin.json"), JSON.stringify(heldThin));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "held-thin.json"), "--out", path.join(tmp, "held-thin-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "held-thin-pack", "pack.json")]).stdout), "evidence:2"), 4);
  fs.writeFileSync(path.join(tmp, "picked-thin.json"), JSON.stringify(pickedThin));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "picked-thin.json"), "--out", path.join(tmp, "picked-thin-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "picked-thin-pack", "pack.json")]).stdout), "evidence:2"), 1);
  // evidence:1: a single prediction miss drops to level 2 (not 0), and minOutcomesChecked is decoupled from minParameters.
  const oneMiss = structuredClone(fullOwner);
  oneMiss.outcomes[0].observed = 12; // miss
  fs.writeFileSync(path.join(tmp, "one-miss.json"), JSON.stringify(oneMiss));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "one-miss.json"), "--out", path.join(tmp, "one-miss-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "one-miss-pack", "pack.json")]).stdout), "evidence:1"), 2);
  const oneOutcome = structuredClone(fullOwner);
  oneOutcome.profile.minParameters = 3;
  oneOutcome.profile.minOutcomesChecked = 1;
  oneOutcome.outcomes = [oneOutcome.outcomes[0]];
  fs.writeFileSync(path.join(tmp, "one-outcome.json"), JSON.stringify(oneOutcome));
  assert.equal(node(["balance/run.mjs", path.join(tmp, "one-outcome.json"), "--out", path.join(tmp, "one-outcome-pack")]).status, 0);
  assert.equal(level(JSON.parse(node(["engine/lens.mjs", path.join(tmp, "one-outcome-pack", "pack.json")]).stdout), "evidence:1"), 4);
  const stamped = node(["balance/run.mjs", "--out", path.join(tmp, "demo")]);
  assert.equal(JSON.parse(fs.readFileSync(path.join(tmp, "demo", "pack.json"), "utf8")).synthetic, true, stamped.stderr); // the bundled example stays synthetic
  for (const d of ["balance", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  assert.match(node(["balance/run.mjs", "--md"], tmp).stdout, /DRAFT balance proposal/); // runs from a path with a space
  fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(JSON.stringify({status:"PASS",suite:"parameter resolution, evidence, prediction, draft, rollback and honest inputs"}));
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
