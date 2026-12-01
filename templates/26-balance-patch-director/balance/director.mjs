// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Compare owner-supplied numeric parameters under an optional local proportional-response model.
// The option step comes from profile.stepPct and never exceeds profile.maxStepPct; neither is fixed in this file.
// A parameter may carry "step" (for example 1 for a whole number of turns) and "model" ("proportional" default, or
// "none" for non-proportional outcomes such as win rate, where the director holds instead of projecting).
export function resolve(label, parameters) {
  return parameters.filter(p => [p.id, ...p.aliases].includes(label));
}

function fresh(row, profile) {
  return row && Number.isSafeInteger(row.cases) && row.cases >= Math.max(1, profile.minObservations)
    && Number.isFinite(row.ageDays) && row.ageDays >= 0 && row.ageDays <= profile.maxTelemetryAgeDays
    && Number.isFinite(row.observed) && row.observed > 0 && Number.isFinite(row.target) && row.target > 0;
}

function intervalNote(row) {
  if (!row || !Number.isSafeInteger(row.cases) || row.cases < 1) return null;
  if (row.observed > 0 && row.observed < 1) {
    const n = row.cases, p = row.observed, z = 1.96;
    const d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), m = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
    return `95% Wilson [${((c - m) / d).toFixed(3)}, ${((c + m) / d).toFixed(3)}] (n=${n})`;
  }
  const rel = +(100 / Math.sqrt(row.cases)).toFixed(1);
  return `rough +/-${rel}% sampling margin (n=${row.cases})`;
}

export function propose(input) {
  const {parameters, requests, observations, profile} = input;
  const selected = new Set();
  return Object.freeze(requests.map(label => {
    const candidates = resolve(label, parameters);
    const parameter = candidates.length === 1 ? candidates[0] : null;
    const row = parameter && observations.find(r => r.id === parameter.id);
    const model = parameter?.model === "none" ? "none" : "proportional";
    const measured = Boolean(fresh(row, profile));
    const options = [];
    if (parameter) {
      const delta = Math.min(profile.stepPct, profile.maxStepPct) / 100;
      const step = Number.isFinite(parameter.step) && parameter.step > 0 ? parameter.step : null;
      for (const factor of [1, 1 - delta, 1 + delta]) {
        let to = parameter.value * factor;
        if (step && factor !== 1) {
          to = Math.round(to / step) * step;
          if (to === parameter.value) to = parameter.value + Math.sign(factor - 1) * step;
          to = Math.round(to * 1e9) / 1e9;
          if (!(to > 0) || 100 * Math.abs(to / parameter.value - 1) > profile.maxStepPct + 1e-9) continue;
        }
        options.push(Object.freeze({from:parameter.value, to, rollback:parameter.value, unit:parameter.unit,
          prediction: measured && model === "proportional" ? row.observed * (to / parameter.value) : null}));
      }
    }
    let choice = 0;
    if (measured && model === "proportional" && !selected.has(parameter.id) && selected.size < profile.maxLevers) {
      options.forEach((o,i) => {
        if (Math.abs(o.prediction-row.target) < Math.abs(options[choice].prediction-row.target)) choice = i;
      });
      if (choice) selected.add(parameter.id);
    }
    const followUp = !parameter ? "Ask the owner to identify the parameter."
      : model === "none" ? "No proportional model configured; hold and collect segment evidence before tuning."
      : "Measure the same outcome and unit on the next build.";
    const displayName = parameter && label === parameter.id && parameter.aliases[0] ? parameter.aliases[0] : label;
    return Object.freeze({label, displayName, status:"LOCAL_DRAFT", ids:Object.freeze(candidates.map(p => p.id)),
      model, measured, interval: measured ? intervalNote(row) : null, choice, options:Object.freeze(options), followUp});
  }));
}

export function render(items, notes = false) {
  const lines = [notes ? "# DRAFT patch notes" : "# DRAFT balance proposal", ""];
  for (const item of items) {
    const option = item.options[item.choice];
    if (notes) {
      if (!option) continue;
      const heading = item.displayName || item.label;
      lines.push("## " + heading);
      if (item.choice) {
        const dir = option.to < option.from ? "down" : "up";
        lines.push(`Proposed change: ${heading} adjusted to ${option.to} ${option.unit} (${dir} from ${option.from}).`, "");
      } else {
        lines.push(`No change proposed for ${heading} (stays at ${option.from} ${option.unit}).`, "");
      }
      continue;
    }
    lines.push("## " + item.label);
    if (!option) lines.push("Resolve the reference with the owner. Candidates: " + (item.ids.join(", ") || "none"));
    else {
      lines.push(item.choice ? `Proposed change from ${option.from} to ${option.to} ${option.unit}.` : "Hold the current value.");
      if (item.interval) lines.push(`Sample interval: ${item.interval}.`);
      for (const o of item.options) lines.push(`- ${o.to} ${o.unit}, modeled outcome ${o.prediction ?? (item.model === "none" ? "no model" : "unmeasured")}, rollback ${o.rollback}.`);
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
