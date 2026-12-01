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
  const metrics = {}, findings = [], artifacts = [];
  const applied = profileWeights(LENS.rubric, input.profile?.rubricProfile);
  for (const group of groups) {
    const isNA = !applied.error && applied.weights?.[GROUP_LINE[group]] === 0;
    const rawRequired = input.profile.requirements[group];
    const required = isNA && rawRequired === undefined ? [] : rawRequired;
    if (!Array.isArray(required) || new Set(required).size !== required.length || required.some(k => typeof k !== "string" || !k.trim())) {
      throw new Error(`profile.requirements.${group} must be a list of unique check ids (for example ["L-screenshots"]); an empty list reads U, or select an approved profile in profile.rubricProfile to mark the line not applicable.`);
    }
    const observed = [];
    for (const id of required) {
      const rows = input.checks.filter(c => c.group === group && c.id === id && c.build === input.liveSha);
      const row = rows.length === 1 ? rows[0] : null;
      if (!row || typeof row.passed !== "boolean" || typeof row.source !== "string" || !row.source.trim()) {
        findings.push({group,id,status:"UNMEASURED"});
      } else {
        observed.push(row);
        findings.push({
          group,id,
          status:row.passed ? "PASS" : "REVIEW",
          source:row.source,
          ...(row.severity ? {severity:row.severity} : {}),
          ...(row.target ? {target:row.target} : {}),
          ...(row.title ? {title:row.title} : {}),
          ...(row.fix ? {fix:row.fix} : {}),
        });
      }
    }
    const evidence = group + "-review";
    metrics[group] = {
      artifact: evidence,
      measuredCases: observed.length,
      failures: observed.filter(c => !c.passed).length,
      blockerFailures: observed.filter(c => !c.passed && c.severity === "blocker").length,
      highFailures: observed.filter(c => !c.passed && (!c.severity || c.severity === "high")).length,
    };
    if (required.length && observed.length > 0) metrics[group].complete = observed.length === required.length;
    if (observed.length) artifacts.push({id:evidence,kind:"static"});
  }
  return {metrics,artifacts,findings};
}
