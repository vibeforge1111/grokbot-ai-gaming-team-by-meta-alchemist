#!/usr/bin/env node
// Intake verification for Game Economy Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Self-contained (no sibling imports) so skills-only installs run cleanly via engine/build-pack.mjs.
// Checks:
//  1. Plain-object JSON for profile.json, group files and case-receipts.json.
//  2. entitlementDrills rows: discrepancy === |observed - expected| (cannot zero discrepancy to hide a grant/loss).
//  3. progression.json: every assumption source is "measured" or "assumed", and measuredAssumptions matches the count.
//  4. randomRewards.json: adjustedLow/adjustedHigh match the exact Bonferroni Wilson interval for (rare, drops, tiersChecked);
//     when tiersChecked > 1 (or a drop-table file is present), verifies against the full drop-table tiers so tiers cannot be cherry-picked.
//  5. Cross-checks balance.json, rewards.json and simulationRun receipts against their JSON trace/log artifacts when present.
// Usage: node engine/check-intake.mjs <intake-folder>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const floor6 = (x) => Math.max(0, Math.floor(x * 1e6) / 1e6);
const ceil6 = (x) => Math.min(1, Math.ceil(x * 1e6) / 1e6);

function wilson(k, n, z = 1.96) {
  if (!Number.isSafeInteger(n) || n <= 0 || !Number.isSafeInteger(k) || k < 0 || k > n) return null;
  const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d;
  const h = (z / d) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, c - h), Math.min(1, c + h)];
}

function zForTwoSidedAlpha(alpha) {
  const p = alpha / 2;
  if (!(p > 0 && p < 0.5)) throw new Error("alpha must be in (0, 1)");
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const pLow = 0.02425;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = p - 0.5;
  const r = q * q;
  return -(((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

function selectWorstTier(tiers, maxRelWidth) {
  const z = tiers.length === 1 ? 1.96 : zForTwoSidedAlpha(0.05 / tiers.length);
  const results = [];
  for (const row of tiers) {
    if (!isPlainObject(row)) throw new Error("every tier row in drop table must be a JSON object");
    const name = String(row.tier || "").trim();
    if (!name) throw new Error("every tier row in drop table needs a non-empty tier name");
    const { configuredRate, rare, drops } = row;
    if (!Number.isFinite(configuredRate) || configuredRate <= 0 || configuredRate > 1) throw new Error(`drop table ${name}: configuredRate must be in (0, 1]`);
    if (!Number.isSafeInteger(drops) || drops <= 0) throw new Error(`drop table ${name}: drops must be a positive integer`);
    if (!Number.isSafeInteger(rare) || rare < 0 || rare > drops) throw new Error(`drop table ${name}: rare must be an integer in 0..drops`);
    const [low95, high95] = wilson(rare, drops, 1.96);
    const [lowAdj, highAdj] = wilson(rare, drops, z);
    const adjustedLow = floor6(lowAdj);
    const adjustedHigh = ceil6(highAdj);
    const relWidth = (high95 - low95) / configuredRate;
    const containsConfigured = configuredRate >= adjustedLow && configuredRate <= adjustedHigh;
    const widthOk = Number.isFinite(maxRelWidth) && maxRelWidth > 0 ? relWidth <= maxRelWidth : true;
    results.push({ tier: name, configuredRate, rare, drops, adjustedLow, adjustedHigh, relWidth, containsConfigured, widthOk, pass: containsConfigured && widthOk });
  }
  results.sort((a, b) => {
    if (a.containsConfigured !== b.containsConfigured) return a.containsConfigured ? 1 : -1;
    if (a.widthOk !== b.widthOk) return a.widthOk ? 1 : -1;
    if (!a.pass && !b.pass) return b.relWidth - a.relWidth;
    return a.configuredRate - b.configuredRate;
  });
  return results[0];
}

function readJsonObject(file, label, issues) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { issues.push(`${label} is not valid JSON: ${err.message}`); return null; }
  if (!isPlainObject(parsed)) {
    issues.push(`${label} must be a JSON object`);
    return null;
  }
  return parsed;
}

function findArtifactJson(intakeDir, kindDir, artifactId) {
  if (typeof artifactId !== "string" || !artifactId.trim()) return null;
  const candidate = path.join(intakeDir, kindDir, `${artifactId}.json`);
  if (fs.existsSync(candidate)) return candidate;
  const subDir = path.join(intakeDir, kindDir);
  if (!fs.existsSync(subDir)) return null;
  for (const name of fs.readdirSync(subDir)) {
    if (name.endsWith(".json") && name.slice(0, -5) === artifactId) return path.join(subDir, name);
  }
  return null;
}

export function checkIntake(intakeDir) {
  const dir = path.resolve(intakeDir);
  const issues = [];
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    return { status: "FAIL", issues: [`intake folder not found: ${dir}`] };
  }
  const profilePath = path.join(dir, "profile.json");
  if (!fs.existsSync(profilePath)) {
    return { status: "FAIL", issues: ["profile.json is missing from the intake folder"] };
  }
  const profile = readJsonObject(profilePath, "profile.json", issues);
  if (!profile) return { status: "FAIL", issues };

  // 1. Validate case-receipts.json (entitlementDrills discrepancy consistency & simulationRun log consistency)
  const receiptsPath = path.join(dir, "case-receipts.json");
  if (fs.existsSync(receiptsPath)) {
    const receipts = readJsonObject(receiptsPath, "case-receipts.json", issues);
    if (receipts) {
      if (Array.isArray(receipts.entitlementDrills)) {
        for (const [i, row] of receipts.entitlementDrills.entries()) {
          if (!isPlainObject(row)) { issues.push(`case-receipts.json: entitlementDrills[${i}] must be a JSON object`); continue; }
          if (Number.isSafeInteger(row.expected) && row.expected >= 0 && Number.isSafeInteger(row.observed) && row.observed >= 0) {
            const absDelta = Math.abs(row.observed - row.expected);
            if (!Number.isSafeInteger(row.discrepancy) || row.discrepancy !== absDelta) {
              issues.push(`case-receipts.json: entitlementDrills[${i}] (${row.id ?? "unnamed"}) has discrepancy ${JSON.stringify(row.discrepancy)}, expected |observed - expected| = ${absDelta}`);
            }
          }
        }
      }
      if (Array.isArray(receipts.simulationRun)) {
        for (const [i, row] of receipts.simulationRun.entries()) {
          if (!isPlainObject(row)) { issues.push(`case-receipts.json: simulationRun[${i}] must be a JSON object`); continue; }
          const logFile = findArtifactJson(dir, "static", row.artifact);
          if (logFile) {
            const log = readJsonObject(logFile, `static/${path.basename(logFile)}`, issues);
            if (log) {
              if (typeof log.medianDays === "number" && typeof row.estimateDays === "number" && row.estimateDays !== log.medianDays) {
                issues.push(`case-receipts.json: simulationRun[${i}] estimateDays (${row.estimateDays}) disagrees with static/${path.basename(logFile)} medianDays (${log.medianDays})`);
              }
              if (isPlainObject(log.medianCi95)) {
                if (typeof log.medianCi95.lowDays === "number" && typeof row.lowDays === "number" && row.lowDays !== log.medianCi95.lowDays) {
                  issues.push(`case-receipts.json: simulationRun[${i}] lowDays (${row.lowDays}) disagrees with static/${path.basename(logFile)} medianCi95.lowDays (${log.medianCi95.lowDays})`);
                }
                if (typeof log.medianCi95.highDays === "number" && typeof row.highDays === "number" && row.highDays !== log.medianCi95.highDays) {
                  issues.push(`case-receipts.json: simulationRun[${i}] highDays (${row.highDays}) disagrees with static/${path.basename(logFile)} medianCi95.highDays (${log.medianCi95.highDays})`);
                }
              }
              if (Array.isArray(log.perRunCompletionDays) && typeof row.repetitions === "number" && row.repetitions !== log.perRunCompletionDays.length) {
                issues.push(`case-receipts.json: simulationRun[${i}] repetitions (${row.repetitions}) disagrees with static/${path.basename(logFile)} perRunCompletionDays length (${log.perRunCompletionDays.length})`);
              }
            }
          }
        }
      }
    }
  }

  // 2. Validate progression.json assumptionsStated and measuredAssumptions
  const progPath = path.join(dir, "progression.json");
  if (fs.existsSync(progPath)) {
    const prog = readJsonObject(progPath, "progression.json", issues);
    if (prog && Array.isArray(prog.assumptionsStated)) {
      let measuredCount = 0;
      for (const [i, item] of prog.assumptionsStated.entries()) {
        if (!isPlainObject(item)) {
          issues.push(`progression.json: assumptionsStated[${i}] must be an object with name, value and source`);
          continue;
        }
        if (item.source !== "measured" && item.source !== "assumed") {
          issues.push(`progression.json: assumptionsStated[${i}].source must be "measured" or "assumed", got ${JSON.stringify(item.source)}`);
        } else if (item.source === "measured") {
          measuredCount += 1;
        }
      }
      if (!Number.isSafeInteger(prog.measuredAssumptions) || prog.measuredAssumptions !== measuredCount) {
        issues.push(`progression.json: measuredAssumptions (${JSON.stringify(prog.measuredAssumptions)}) must equal the number of assumptions with source "measured" (${measuredCount})`);
      }
    }
  }

  // 3. Validate randomRewards.json Bonferroni adjusted bounds (and backing drop-table when multi-tier or present)
  const rrPath = path.join(dir, "randomRewards.json");
  if (fs.existsSync(rrPath)) {
    const rr = readJsonObject(rrPath, "randomRewards.json", issues);
    if (rr) {
      const { drops, rare, configuredRate, tiersChecked, adjustedLow, adjustedHigh } = rr;
      if (!Number.isSafeInteger(tiersChecked) || tiersChecked < 1) {
        issues.push(`randomRewards.json: tiersChecked must be a positive integer, got ${JSON.stringify(tiersChecked)}`);
      } else if (Number.isSafeInteger(drops) && drops > 0 && Number.isSafeInteger(rare) && rare >= 0 && rare <= drops) {
        const z = tiersChecked === 1 ? 1.96 : zForTwoSidedAlpha(0.05 / tiersChecked);
        const [low95, high95] = wilson(rare, drops, 1.96);
        const [lowAdj, highAdj] = wilson(rare, drops, z);
        const expLow = floor6(lowAdj);
        const expHigh = ceil6(highAdj);
        if (typeof adjustedLow !== "number" || !Number.isFinite(adjustedLow) || Math.abs(adjustedLow - expLow) > 1e-5 || adjustedLow > low95) {
          issues.push(`randomRewards.json: adjustedLow (${JSON.stringify(adjustedLow)}) does not match Bonferroni Wilson lower bound ${expLow} for ${rare}/${drops} across ${tiersChecked} tier(s)`);
        }
        if (typeof adjustedHigh !== "number" || !Number.isFinite(adjustedHigh) || Math.abs(adjustedHigh - expHigh) > 1e-5 || adjustedHigh < high95) {
          issues.push(`randomRewards.json: adjustedHigh (${JSON.stringify(adjustedHigh)}) does not match Bonferroni Wilson upper bound ${expHigh} for ${rare}/${drops} across ${tiersChecked} tier(s)`);
        }
        // Locate drop-table backing file if present (required when tiersChecked > 1)
        const candidates = [
          findArtifactJson(dir, "static", rr.artifact),
          path.join(dir, "static", "drop-table.json"),
          path.join(dir, "drop-table.json"),
        ].filter((p) => p && fs.existsSync(p));
        let dropTableFile = null;
        let dropTableTiers = null;
        for (const cand of candidates) {
          try {
            const parsed = JSON.parse(fs.readFileSync(cand, "utf8"));
            if (Array.isArray(parsed?.tiers) && parsed.tiers.length) {
              dropTableFile = cand;
              dropTableTiers = parsed.tiers;
              break;
            }
          } catch { /* reported below if needed */ }
        }
        if (tiersChecked > 1 && !dropTableTiers) {
          issues.push(`randomRewards.json: tiersChecked is ${tiersChecked}, which requires a backing drop-table JSON with a tiers array (for example static/drop-table.json cited as artifact)`);
        } else if (dropTableTiers) {
          if (dropTableTiers.length !== tiersChecked) {
            issues.push(`randomRewards.json: tiersChecked (${tiersChecked}) disagrees with ${path.relative(dir, dropTableFile)} tiers length (${dropTableTiers.length})`);
          } else {
            try {
              const worst = selectWorstTier(dropTableTiers, profile.maxRewardRelativeWidth);
              if (drops !== worst.drops || rare !== worst.rare || configuredRate !== worst.configuredRate) {
                issues.push(`randomRewards.json: must report worst/rarest tier "${worst.tier}" (${worst.rare}/${worst.drops} at ${worst.configuredRate}) from ${path.relative(dir, dropTableFile)}; re-run engine/check-odds.mjs`);
              }
            } catch (err) {
              issues.push(`${path.relative(dir, dropTableFile)}: ${err.message}`);
            }
          }
        }
      }
    }
  }

  // 4. Cross-check balance.json and rewards.json against their JSON trace files when present
  const balPath = path.join(dir, "balance.json");
  if (fs.existsSync(balPath)) {
    const bal = readJsonObject(balPath, "balance.json", issues);
    if (bal) {
      const traceFile = findArtifactJson(dir, "traces", bal.artifact);
      if (traceFile) {
        const trace = readJsonObject(traceFile, `traces/${path.basename(traceFile)}`, issues);
        if (trace) {
          if (typeof trace.operations === "number" && typeof bal.operations === "number" && bal.operations !== trace.operations) {
            issues.push(`balance.json: operations (${bal.operations}) disagrees with traces/${path.basename(traceFile)} (${trace.operations})`);
          }
          if (typeof trace.mismatches === "number" && typeof bal.mismatches === "number" && bal.mismatches !== trace.mismatches) {
            issues.push(`balance.json: mismatches (${bal.mismatches}) disagrees with traces/${path.basename(traceFile)} (${trace.mismatches})`);
          }
        }
      }
    }
  }

  const rewPath = path.join(dir, "rewards.json");
  if (fs.existsSync(rewPath)) {
    const rew = readJsonObject(rewPath, "rewards.json", issues);
    if (rew) {
      const traceFile = findArtifactJson(dir, "traces", rew.artifact);
      if (traceFile) {
        const trace = readJsonObject(traceFile, `traces/${path.basename(traceFile)}`, issues);
        if (trace) {
          if (typeof trace.retriesSimulated === "number" && typeof rew.retriesSimulated === "number" && rew.retriesSimulated !== trace.retriesSimulated) {
            issues.push(`rewards.json: retriesSimulated (${rew.retriesSimulated}) disagrees with traces/${path.basename(traceFile)} (${trace.retriesSimulated})`);
          }
          if (Array.isArray(trace.duplicateGrantsByPath) && Array.isArray(rew.duplicateGrantsByPath) && JSON.stringify(rew.duplicateGrantsByPath) !== JSON.stringify(trace.duplicateGrantsByPath)) {
            issues.push(`rewards.json: duplicateGrantsByPath (${JSON.stringify(rew.duplicateGrantsByPath)}) disagrees with traces/${path.basename(traceFile)} (${JSON.stringify(trace.duplicateGrantsByPath)})`);
          }
        }
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-folder>");
    process.exit(2);
  }
  const res = checkIntake(dir);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.status === "PASS" ? 0 : 1);
}
