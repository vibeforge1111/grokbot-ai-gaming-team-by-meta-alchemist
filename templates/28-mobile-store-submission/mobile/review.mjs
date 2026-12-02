// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Normalized, read-only review for any distribution target.
// Bind each required check to a local observation on the same build.
import { profileWeights } from "../engine/lens-kit.mjs";
import { LENS } from "../engine/lens.mjs";

export const groups = ["config","hard","perm","privacy","billing","accounts","secrets","signing","listing"];
const GROUP_LINE = {
  config: "build-config:1",
  hard: "build-config:2",
  perm: "privacy:1",
  privacy: "privacy:2",
  billing: "store-policy:1",
  accounts: "store-policy:2",
  secrets: "signing:1",
  signing: "signing:2",
  listing: "submission:2",
};

export function review(input) {
  const metrics = {}, findings = [], artifacts = [], warnings = [];
  const applied = profileWeights(LENS.rubric, input.profile?.rubricProfile);
  for (const group of groups) {
    const isNA = !applied.error && applied.weights?.[GROUP_LINE[group]] === 0;
    const rawRequired = input.profile.requirements[group];
    const required = isNA && rawRequired === undefined ? [] : rawRequired;
    if (!Array.isArray(required) || new Set(required).size !== required.length || required.some(k => typeof k !== "string" || !k.trim())) {
      throw new Error(`profile.requirements.${group} must be a list of unique check ids (for example ["L-screenshots"]); an empty list reads U, or select an approved profile in profile.rubricProfile to mark the line not applicable.`);
    }
    const observed = [];
    const incompleteDetails = [];
    for (const id of required) {
      const sameBuild = input.checks.filter(c => c.group === group && c.id === id && c.build === input.liveSha);
      const otherBuild = input.checks.filter(c => c.group === group && c.id === id && c.build !== input.liveSha);
      if (sameBuild.length > 1) {
        const reason = `duplicate rows on build ${input.liveSha}`;
        warnings.push(`${group}/${id}: ${reason}`);
        incompleteDetails.push(`${id} (${reason})`);
        findings.push({ group, id, status: "UNMEASURED", reason });
      } else if (sameBuild.length === 1) {
        const row = sameBuild[0];
        if (typeof row.passed !== "boolean") {
          const reason = `invalid passed value (must be boolean true or false, got ${JSON.stringify(row.passed)})`;
          warnings.push(`${group}/${id}: ${reason}`);
          incompleteDetails.push(`${id} (${reason})`);
          findings.push({ group, id, status: "UNMEASURED", reason });
        } else if (typeof row.source !== "string" || !row.source.trim()) {
          const reason = "blank or missing source";
          warnings.push(`${group}/${id}: ${reason}`);
          incompleteDetails.push(`${id} (${reason})`);
          findings.push({ group, id, status: "UNMEASURED", reason });
        } else {
          observed.push(row);
          findings.push({
            group, id,
            status: row.passed ? "PASS" : "REVIEW",
            source: row.source,
            ...(row.severity ? { severity: row.severity } : {}),
            ...(row.target ? { target: row.target } : {}),
            ...(row.title ? { title: row.title } : {}),
            ...(row.fix ? { fix: row.fix } : {}),
          });
        }
      } else if (otherBuild.length > 0) {
        const reason = `stale row on build ${otherBuild[0].build} (expected ${input.liveSha})`;
        warnings.push(`${group}/${id}: ${reason}`);
        incompleteDetails.push(`${id} (${reason})`);
        findings.push({ group, id, status: "UNMEASURED", reason });
      } else {
        const reason = "missing observation on this build";
        incompleteDetails.push(`${id} (${reason})`);
        findings.push({ group, id, status: "UNMEASURED", reason });
      }
    }
    const evidence = group + "-review";
    const complete = required.length > 0 && observed.length === required.length;
    const failures = observed.filter(c => !c.passed).length;
    const blockerFailures = observed.filter(c => !c.passed && c.severity === "blocker").length;
    const highFailures = observed.filter(c => !c.passed && (!c.severity || c.severity === "high")).length;
    const entry = {
      artifact: evidence,
      measuredCases: observed.length,
      highFailures,
    };
    // Omit zero failure/blocker counts when the group is incomplete so unverified safety blockers appear in unmeasuredBlockers.
    // Keep positive counts so a witnessed leak or blocker in a partial scan still blocks release.
    if (complete || failures > 0) entry.failures = failures;
    if (complete || blockerFailures > 0) entry.blockerFailures = blockerFailures;
    // Omit complete when required checks are missing, stale or invalid so the line reads U while keeping
    // any measured failures in the partial group visible instead of hiding them behind a range guard.
    if (complete) {
      entry.complete = true;
    } else if (required.length > 0) {
      entry.incompleteReason = `required check rows missing, stale or invalid: ${incompleteDetails.join("; ")}`;
    }
    metrics[group] = entry;
    if (observed.length) artifacts.push({ id: evidence, kind: "static" });
  }
  return { metrics, artifacts, findings, warnings };
}
