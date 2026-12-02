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
