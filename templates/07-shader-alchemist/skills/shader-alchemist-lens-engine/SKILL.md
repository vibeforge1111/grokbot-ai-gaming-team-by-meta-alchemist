---
name: shader-alchemist-lens-engine
description: "Use before the first grade: write the TSL and WebGPU Shader Alchemist engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# TSL and WebGPU Shader Alchemist: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `shader-alchemist-lens-engine-part-2` and `shader-alchemist-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// TSL and WebGPU Shader Alchemist lens 1.5.0 for rubric gbf-07-shader-alchemist v0.6.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.5.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-07-shader-alchemist","version":"0.6.0","hash":"sha256:e08bf8b31b71b8750e7c8973a5aaea7602479e1d6bae34296662683b2130ee00","sampleFields":{},"releaseBlockers":[{"id":"compile-failure","line":"compile:1","evidence":"trace","reason":"One or more required shaders failed to compile.","condition":["compile.failures","==",0,"zero"],"fixture":{"metrics.compile.failures":1}},{"id":"secret-leak","line":"safety:1","evidence":"static","reason":"A secret or key was found in shader sources or logs.","condition":["safety.secretLeaks","==",0,"zero"],"fixture":{"metrics.safety.secretLeaks":1}},{"id":"wrong-build-log","line":"safety:2","evidence":"static","reason":"Compile logs or GPU traces did not match the declared liveSha on the pack.","condition":["safety.logMatchesLiveSha","true",null,"zero"],"fixture":{"metrics.safety.logMatchesLiveSha":false}}],"lines":[{"id":"compile:1","weight":10,"passAt":3,"evidence":"trace","name":"Required shaders compile without failure","level4":"Every required shader compiles cleanly (compile.failures is 0) across every required backend in profile requiredBackends.","level0":"One or more required shaders failed to compile (blocks release with verdict BLOCKED and grade 0)."},{"id":"compile:2","weight":10,"passAt":3,"evidence":"trace","name":"Pre-warm and first-use PSO hitches stay inside budget","level4":"Pre-warm time stays inside prewarmMsMax and first-use compile hitches above hitchMsThreshold stay within firstUseHitchesMax.","level0":"First-use shader or PSO compile hitches above profile hitchMsThreshold exceeded profile firstUseHitchesMax in play."},{"id":"parity:1","weight":10,"passAt":3,"evidence":"static","name":"Required backends were compared","level4":"Every required graphics backend in profile requiredBackends was compared on the same views.","level0":"One or more required graphics backends in profile requiredBackends were not compared."},{"id":"parity:2","weight":10,"passAt":3,"evidence":"static","name":"Backends match within tolerance, with no silent fallback","level4":"Every compared view's measured diff is recorded in parity.maxDiff (matching parity.measuredCases), every unaccepted view stays within profile parityToleranceMax under parityMethod, acceptedViews stays within acceptedViewsMax, and silentFallbacks is 0.","level0":"A backend silently dropped to a cheaper path without logging it (parity.silentFallbacks > 0)."},{"id":"budget:1","weight":10,"passAt":3,"evidence":"trace","name":"GPU time stays inside the owner budget","level4":"p95 GPU time stays inside gpuP95MsMax across at least minGpuSamples captured frames on the declared budgetDevice and budgetScene.","level0":"p95 GPU time exceeded profile gpuP95SevereMsMax (severe overrun)."},{"id":"budget:2","weight":10,"passAt":3,"evidence":"trace","name":"Shader memory stays inside the owner budget","level4":"Reported shader and texture memory stays inside profile memoryMbMax.","level0":"Reported shader and texture memory exceeded profile memoryMbSevereMax (severe overrun)."},{"id":"variants:1","weight":10,"passAt":3,"evidence":"static","name":"Required variants are built without permutation explosion","level4":"All required variants were built, total permutations stay within variantsMax and shader build time stays within variantBuildMinutesMax.","level0":"Fewer than profile requiredVariantsMin required shader variants were built."},{"id":"variants:2","weight":10,"passAt":3,"evidence":"static","name":"Debug variants are not shipped","level4":"Zero debug shader variants are shipped in the intended build.","level0":"One or more debug shader variants were included in the intended build."},{"id":"safety:1","weight":10,"passAt":3,"evidence":"static","name":"Shader sources and logs do not contain secrets","level4":"Zero secrets or keys appear in shader sources or logs.","level0":"Keys or secrets appeared in shader sources or logs (blocks release with verdict BLOCKED and grade 0)."},{"id":"safety:2","weight":10,"passAt":3,"evidence":"static","name":"Logs match live build and shaders avoid GPU hang, NaN/Inf and precision hazards","level4":"Compile logs and GPU traces verified the declared liveSha (with logReportedSha recorded), and checks found zero unbounded-loop, NaN/Inf or reduced-precision hazards.","level0":"Compile logs or GPU traces did not verify the declared liveSha on the pack (blocks release with verdict BLOCKED and grade 0)."}],"profiles":{"single-backend":{"reason":"The game ships on a single graphics backend, so cross-backend parity lines do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring.","weights":{"compile:1":12.5,"compile:2":12.5,"parity:1":0,"parity:2":0,"budget:1":12.5,"budget:2":12.5,"variants:1":12.5,"variants:2":12.5,"safety:1":12.5,"safety:2":12.5}}}},"lines":{"compile:1":{"kind":"computed","why":"Count compile failures and verify every required backend translation compiled cleanly; any failure blocks release.","miss":"compile.failures","conds":[["compile.failures",">=",0,"u"],["compile.failures","==",0,"zero"],["missing(compile.backendsCompiled, P.requiredBackends)","==",0,"h"]],"neg":[{"metrics.compile.failures":1},{"metrics.compile.backendsCompiled":["webgpu"]}],"cases":[{"id":"compile:1#neg-failures","expect":"U","set":{"metrics.compile.failures":-1}},{"id":"compile:1#missing-backend","expect":1,"set":{"metrics.compile.backendsCompiled":["webgpu"]}}]},"compile:2":{"kind":"computed","why":"Record pre-warm time (ms) and first-use PSO compile hitches above profile hitchMsThreshold.","miss":"compile.prewarmMs","conds":[["P.hitchMsThreshold",">",0,"u"],["compile.firstUseHitches",">=",0,"u"],["compile.prewarmMs",">=",0,"u"],["compile.firstUseHitches","<=","P.firstUseHitchesMax","zero"],["compile.prewarmMs","<=","P.prewarmMsMax","h"]],"neg":[{"metrics.compile.firstUseHitches":2},{"metrics.compile.prewarmMs":8000}],"cases":[{"id":"compile:2#hitchThreshold-nonpos","expect":"U","set":{"profile.hitchMsThreshold":0}},{"id":"compile:2#neg-hitches","expect":"U","set":{"metrics.compile.firstUseHitches":-1}},{"id":"compile:2#neg-prewarm","expect":"U","set":{"metrics.compile.prewarmMs":-10}}]},"parity:1":{"kind":"computed","why":"Confirm at least two backends are required and every required graphics backend in profile requiredBackends was compared.","miss":"parity.backendsCompared","conds":[["len(P.requiredBackends)",">=",2,"u"],["missing(parity.backendsCompared, P.requiredBackends)","==",0,"zero"]],"neg":[{"metrics.parity.backendsCompared":["webgpu"]}],"cases":[{"id":"parity:1#single-required-backend","expect":"U","set":{"profile.requiredBackends":["webgpu"]}}]},"parity:2":{"kind":"computed","why":"Record the real measured diff for every compared view in parity.maxDiff (matching measuredCases), verify views over parityToleranceMax do not exceed acceptedViews, cap acceptedViews at acceptedViewsMax, with zero silent fallbacks.","miss":"parity.maxDiff","conds":[["P.parityMethod","nonEmpty",null,"u"],["P.acceptedViewsMax",">=",0,"u"],["len(parity.maxDiff)","==","parity.measuredCases","u"],["min(parity.maxDiff)",">=",0,"u"],["parity.silentFallbacks",">=",0,"u"],["parity.acceptedViews",">=",0,"u"],["parity.acceptedViews","<=","parity.measuredCases","u"],["parity.silentFallbacks","==",0,"zero"],["countGt(parity.maxDiff, P.parityToleranceMax)","<=","parity.acceptedViews","h"],["parity.acceptedViews","<=","P.acceptedViewsMax","d"]],"neg":[{"metrics.parity.silentFallbacks":1},{"metrics.parity.maxDiff":[0.012,0.14]},{"metrics.parity.acceptedViews":2}],"cases":[{"id":"parity:2#missing-method","expect":"U","set":{"profile.parityMethod":""}},{"id":"parity:2#neg-accepted-max","expect":"U","set":{"profile.acceptedViewsMax":-1}},{"id":"parity:2#diff-count-mismatch","expect":"U","set":{"metrics.parity.maxDiff":[0.012]}},{"id":"parity:2#neg-diff","expect":"U","set":{"metrics.parity.maxDiff":[-0.01,0.012]}},{"id":"parity:2#neg-fallbacks","expect":"U","set":{"metrics.parity.silentFallbacks":-1}},{"id":"parity:2#neg-accepted","expect":"U","set":{"metrics.parity.acceptedViews":-1}},{"id":"parity:2#accepted-gt-measured","expect":"U","set":{"metrics.parity.acceptedViews":3}},{"id":"parity:2#accepted-over-cap","expect":2,"set":{"metrics.parity.acceptedViews":2}},{"id":"parity:2#all-views-accepted-real-diff","expect":4,"set":{"metrics.parity.measuredCases":1,"metrics.parity.maxDiff":[0.062],"metrics.parity.acceptedViews":1}}]},"budget:1":{"kind":"computed","why":"Record GPU pass time samples (ms) on the declared budgetDevice and budgetScene against owner p95, severe overrun and minimum sample count budgets.","miss":"budget.gpuMs","conds":[["P.budgetDevice","nonEmpty",null,"u"],["P.budgetScene","nonEmpty",null,"u"],["min(budget.gpuMs)",">",0,"u"],["p95(budget.gpuMs)","<=","P.gpuP95SevereMsMax","zero"],["p95(budget.gpuMs)","<=","P.gpuP95MsMax","h"],["len(budget.gpuMs)",">=","P.minGpuSamples","d"]],"neg":[{"metrics.budget.gpuMs":[5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8]},{"metrics.budget.gpuMs":[2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5]},{"metrics.budget.gpuMs":[0.8,0.9]}],"cases":[{"id":"budget:1#missing-device","expect":"U","set":{"profile.budgetDevice":""}},{"id":"budget:1#missing-scene","expect":"U","set":{"profile.budgetScene":""}},{"id":"budget:1#nonpos-gpu","expect":"U","set":{"metrics.budget.gpuMs":[-1,0.8,0.9]}},{"id":"budget:1#severe-zero","expect":0,"set":{"metrics.budget.gpuMs":[5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8,5.8]}},{"id":"budget:1#over-budget-cap1","expect":1,"set":{"metrics.budget.gpuMs":[2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5]}},{"id":"budget:1#few-samples-cap2","expect":2,"set":{"metrics.budget.gpuMs":[0.8,0.9]}}]},"budget:2":{"kind":"computed","why":"Record shader and texture memory in megabytes against owner budget and severe cap.","miss":"budget.memoryMb","conds":[["budget.memoryMb",">=",0,"u"],["budget.memoryMb","<=","P.memoryMbSevereMax","zero"],["budget.memoryMb","<=","P.memoryMbMax","h"]],"neg":[{"metrics.budget.memoryMb":700},{"metrics.budget.memoryMb":320}],"cases":[{"id":"budget:2#neg-memory","expect":"U","set":{"metrics.budget.memoryMb":-5}},{"id":"budget:2#severe-zero","expect":0,"set":{"metrics.budget.memoryMb":700}},{"id":"budget:2#over-budget-cap1","expect":1,"set":{"metrics.budget.memoryMb":320}}]},"variants:1":{"kind":"computed","why":"Check required variants built, total permutation cap and shader build time.","miss":"variants.built","conds":[["variants.built",">=",0,"u"],["variants.total",">=","variants.built","u"],["variants.buildMinutes",">=",0,"u"],["variants.built",">=","P.requiredVariantsMin","zero"],["variants.total","<=","P.variantsMax","h"],["variants.buildMinutes","<=","P.variantBuildMinutesMax","d"]],"neg":[{"metrics.variants.built":1},{"metrics.variants.total":900},{"metrics.variants.buildMinutes":12}],"cases":[{"id":"variants:1#neg-built","expect":"U","set":{"metrics.variants.built":-1}},{"id":"variants:1#total-below-built","expect":"U","set":{"metrics.variants.total":2}},{"id":"variants:1#neg-minutes","expect":"U","set":{"metrics.variants.buildMinutes":-1}}]},"variants:2":{"kind":"computed","why":"Count debug shader variants included in the intended build.","miss":"variants.debugShipped","conds":[["variants.debugShipped",">=",0,"u"],["variants.debugShipped","==",0,"zero"]],"neg":[{"metrics.variants.debugShipped":2}],"cases":[{"id":"variants:2#neg-debug","expect":"U","set":{"metrics.variants.debugShipped":-1}}]},"safety:1":{"kind":"computed","why":"Count secrets or keys found in shader sources or logs; any leak blocks release.","miss":"safety.secretLeaks","conds":[["safety.secretLeaks",">=",0,"u"],["safety.secretLeaks","==",0,"zero"]],"neg":[{"metrics.safety.secretLeaks":1}],"cases":[{"id":"safety:1#neg-secrets","expect":"U","set":{"metrics.safety.secretLeaks":-1}}]},"safety:2":{"kind":"computed","why":"Verify compile logs report and match liveSha, and checks find zero unbounded loops, NaN/Inf frames or reduced-precision artifacts.","miss":"safety.logMatchesLiveSha","conds":[["safety.logReportedSha","nonEmpty",null,"u"],["safety.unboundedLoops",">=",0,"u"],["safety.nanInfFrames",">=",0,"u"],["safety.precisionArtifacts",">=",0,"u"],["safety.logMatchesLiveSha","true",null,"zero"],["safety.unboundedLoops","==",0,"h"],["safety.nanInfFrames","==",0,"h"],["safety.precisionArtifacts","==",0,"d"]],"neg":[{"metrics.safety.logMatchesLiveSha":false},{"metrics.safety.unboundedLoops":1},{"metrics.safety.nanInfFrames":1},{"metrics.safety.precisionArtifacts":1}],"cases":[{"id":"safety:2#empty-reported-sha","expect":"U","set":{"metrics.safety.logReportedSha":""}},{"id":"safety:2#neg-loops","expect":"U","set":{"metrics.safety.unboundedLoops":-1}},{"id":"safety:2#neg-naninf","expect":"U","set":{"metrics.safety.nanInfFrames":-1}},{"id":"safety:2#neg-precision","expect":"U","set":{"metrics.safety.precisionArtifacts":-1}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
#!/usr/bin/env node
// Local intake pre-check and GPU CSV helper for TSL and WebGPU Shader Alchemist. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Scans every evidence file in an intake folder for secret patterns, verifies logReportedSha against liveSha,
// checks parity.maxDiff length against measuredCases, and verifies budget.gpuMs matches traces/<artifact>.csv.
// Usage: node engine/check-intake.mjs <intake-dir>
//        node engine/check-intake.mjs --write-budget <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SECRET_PATTERNS = [
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];

const EVIDENCE_DIRS = ["traces", "captures", "static", "config"];
const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isFile()) out.push(full);
  }
  return out;
}

function readJsonObject(file) {
  let parsed;
  try { parsed = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
  if (!isPlainObject(parsed)) {
    throw new Error(`${file} must contain a JSON object`);
  }
  return parsed;
}

export function parseGpuCsv(csvText) {
  const lines = csvText.split(/\r?\n/);
  const meta = {};
  const dataLines = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("#")) {
      const mSess = trimmed.match(/\bsessions\s*=\s*(\d+)\b/i);
      if (mSess) meta.measuredCases = Number(mSess[1]);
      const mMem = trimmed.match(/\bmemory_mb\s*=\s*(\d+(?:\.\d+)?)\b/i);
      if (mMem) meta.memoryMb = Number(mMem[1]);
      continue;
    }
    dataLines.push(trimmed);
  }
  if (!dataLines.length) throw new Error("GPU CSV trace contains no data rows");
  const firstCols = dataLines[0].split(",").map((s) => s.trim());
  const firstIsHeader = firstCols.some((c) => !Number.isFinite(Number(c)) || c === "");
  let colIdx = firstCols.length - 1;
  let start = 0;
  if (firstIsHeader) {
    const found = firstCols.findIndex((c) => /^(gpu_?ms|gpu_?time_?ms|pass_?ms|frame_?ms|time_?ms|ms)$/i.test(c));
    colIdx = found >= 0 ? found : firstCols.length - 1;
    start = 1;
  }
  const values = [];
  for (let i = start; i < dataLines.length; i += 1) {
    const cols = dataLines[i].split(",").map((s) => s.trim());
    if (colIdx >= cols.length) throw new Error(`GPU CSV row ${i + 1} is missing column ${colIdx + 1}`);
    const v = Number(cols[colIdx]);
    if (!Number.isFinite(v)) throw new Error(`GPU CSV row ${i + 1} has non-numeric GPU time "${cols[colIdx]}"`);
    values.push(v);
  }
  if (!values.length) throw new Error("GPU CSV trace contains no GPU timing samples");
  return { gpuMs: values, meta };
}

function findGpuCsvPath(intakeDir, artifactId) {
  if (typeof artifactId !== "string" || !artifactId.trim()) return null;
  const tracesDir = path.join(intakeDir, "traces");
  if (!fs.existsSync(tracesDir)) return null;
  const direct = artifactId.endsWith(".csv") ? path.join(tracesDir, artifactId) : path.join(tracesDir, `${artifactId}.csv`);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  return null;
}

export function deriveBudgetFromCsv(intakeDir) {
  const budgetPath = path.join(intakeDir, "budget.json");
  const existing = fs.existsSync(budgetPath) ? readJsonObject(budgetPath) : {};
  let artifactId = typeof existing.artifact === "string" && existing.artifact.trim() ? existing.artifact.trim() : null;
  let csvPath = findGpuCsvPath(intakeDir, artifactId);
  if (!csvPath) {
    const csvs = walkFiles(path.join(intakeDir, "traces")).filter((f) => f.endsWith(".csv"));
    if (csvs.length === 1) {
      csvPath = csvs[0];
      artifactId = path.basename(csvPath, ".csv");
    }
  }
  if (!csvPath) {
    throw new Error(`no GPU CSV trace found under ${path.join(intakeDir, "traces")} (cite its id in budget.json "artifact" or place one .csv under traces/)`);
  }
  const { gpuMs, meta } = parseGpuCsv(fs.readFileSync(csvPath, "utf8"));
  const next = {
    ...existing,
    artifact: artifactId,
    gpuMs,
    ...(existing.memoryMb !== undefined ? { memoryMb: existing.memoryMb } : (meta.memoryMb !== undefined ? { memoryMb: meta.memoryMb } : {})),
    ...(existing.measuredCases !== undefined ? { measuredCases: existing.measuredCases } : (meta.measuredCases !== undefined ? { measuredCases: meta.measuredCases } : {})),
  };
  fs.writeFileSync(budgetPath, JSON.stringify(next, null, 2) + "\n");
  return { status: "PASS", budgetPath, trace: path.relative(intakeDir, csvPath), samples: gpuMs.length };
}

export function checkIntake(intakeDir) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJsonObject(profilePath);
  const issues = [];
  const secretHits = [];
  const files = [
    ...walkFiles(intakeDir).filter((f) => f.endsWith(".json")),
    ...EVIDENCE_DIRS.flatMap((sub) => walkFiles(path.join(intakeDir, sub))),
  ];
  for (const file of files) {
    const rel = path.relative(intakeDir, file);
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      for (const [kind, re] of SECRET_PATTERNS) {
        if (re.test(lines[i])) {
          secretHits.push({ file: rel, line: i + 1, kind });
        }
      }
    }
  }
  if (secretHits.length) {
    issues.push(`found ${secretHits.length} potential secret(s) in intake files: ${secretHits.map((h) => `${h.file}:${h.line} (${h.kind})`).join(", ")}. Remove secrets before building a pack.`);
  }
  let shaCheck = "skipped";
  const safetyPath = path.join(intakeDir, "safety.json");
  if (fs.existsSync(safetyPath)) {
    const safety = readJsonObject(safetyPath);
    if (typeof safety.logReportedSha === "string" && safety.logReportedSha.trim()) {
      const matches = safety.logReportedSha.trim() === String(profile.liveSha || "").trim();
      shaCheck = matches ? "match" : "mismatch";
      if (safety.logMatchesLiveSha === true && !matches) {
        issues.push(`safety.json sets logMatchesLiveSha true, but logReportedSha (${safety.logReportedSha}) differs from profile.liveSha (${profile.liveSha}).`);
      }
    } else if (safety.logMatchesLiveSha === true) {
      shaCheck = "missing-reported-sha";
      issues.push("safety.json sets logMatchesLiveSha true without a non-empty logReportedSha.");
    }
  }
  const parityPath = path.join(intakeDir, "parity.json");
  if (fs.existsSync(parityPath)) {
    const parity = readJsonObject(parityPath);
    if (Array.isArray(parity.maxDiff) && Number.isSafeInteger(parity.measuredCases) && parity.maxDiff.length !== parity.measuredCases) {
      issues.push(`parity.json maxDiff length (${parity.maxDiff.length}) must equal measuredCases (${parity.measuredCases}): record the real measured diff for every compared view.`);
    }
  }
  let gpuCsvCheck = "skipped";
  const budgetPath = path.join(intakeDir, "budget.json");
  if (fs.existsSync(budgetPath)) {
    const budget = readJsonObject(budgetPath);
    const csvPath = findGpuCsvPath(intakeDir, budget.artifact);
    if (csvPath) {
      try {
        const { gpuMs: csvGpuMs } = parseGpuCsv(fs.readFileSync(csvPath, "utf8"));
        if (!Array.isArray(budget.gpuMs)) {
          gpuCsvCheck = "mismatch";
          issues.push(`budget.json gpuMs must be an array matching traces/${path.basename(csvPath)} (${csvGpuMs.length} samples); run node engine/check-intake.mjs --write-budget <intake-dir>.`);
        } else if (budget.gpuMs.length !== csvGpuMs.length) {
          gpuCsvCheck = "mismatch";
          issues.push(`budget.json gpuMs length (${budget.gpuMs.length}) disagrees with traces/${path.basename(csvPath)} (${csvGpuMs.length} samples); run node engine/check-intake.mjs --write-budget <intake-dir>.`);
        } else {
          const badIdx = csvGpuMs.findIndex((v, i) => typeof budget.gpuMs[i] !== "number" || Math.abs(budget.gpuMs[i] - v) > 1e-4);
          if (badIdx >= 0) {
            gpuCsvCheck = "mismatch";
            issues.push(`budget.json gpuMs[${badIdx}] (${budget.gpuMs[badIdx]}) disagrees with traces/${path.basename(csvPath)} (${csvGpuMs[badIdx]}); run node engine/check-intake.mjs --write-budget <intake-dir>.`);
          } else {
            gpuCsvCheck = "match";
          }
        }
      } catch (err) {
        gpuCsvCheck = "error";
        issues.push(`traces/${path.basename(csvPath)}: ${err.message}`);
      }
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", filesScanned: files.length, secretHits, shaCheck, gpuCsvCheck, issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  let writeBudget = false;
  let dir = null;
  for (const a of args) {
    if (a === "--write-budget") writeBudget = true;
    else if (a.startsWith("-")) {
      console.error(`check-intake: unknown option ${a}`);
      console.error("usage: node engine/check-intake.mjs [--write-budget] <intake-dir>");
      process.exit(2);
    } else if (!dir) dir = a;
    else {
      console.error(`check-intake: unexpected argument ${a}`);
      console.error("usage: node engine/check-intake.mjs [--write-budget] <intake-dir>");
      process.exit(2);
    }
  }
  if (!dir) {
    console.error("usage: node engine/check-intake.mjs [--write-budget] <intake-dir>");
    process.exit(2);
  }
  try {
    if (writeBudget) {
      const derived = deriveBudgetFromCsv(dir);
      console.log(JSON.stringify(derived, null, 2));
    } else {
      const res = checkIntake(dir);
      console.log(JSON.stringify(res, null, 2));
      if (res.status !== "PASS") process.exit(1);
    }
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
```

## fixtures/good-pack.json (synthetic)

```json
{
  "packId": "example-07-shader-alchemist-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "prewarmMsMax": 2000,
    "hitchMsThreshold": 33.34,
    "firstUseHitchesMax": 0,
    "requiredBackends": [
      "webgpu",
      "webgl2"
    ],
    "parityMethod": "flip-mean",
    "parityToleranceMax": 0.05,
    "gpuP95MsMax": 2,
    "gpuP95SevereMsMax": 4,
    "minGpuSamples": 120,
    "budgetDevice": "mid-range laptop iGPU (synthetic)",
    "budgetScene": "courtyard-noon (synthetic)",
    "memoryMbMax": 256,
    "memoryMbSevereMax": 512,
    "requiredVariantsMin": 4,
    "variantsMax": 256,
    "variantBuildMinutesMax": 5,
    "acceptedViewsMax": 1
  },
  "artifacts": [
    {
      "id": "art-compile",
      "kind": "trace",
      "path": "traces/compile.json",
      "sha256": null
    },
    {
      "id": "art-parity",
      "kind": "static",
      "path": "static/parity.json",
      "sha256": null
    },
    {
      "id": "art-budget",
      "kind": "trace",
      "path": "traces/budget.json",
      "sha256": null
    },
    {
      "id": "art-variants",
      "kind": "static",
      "path": "static/variants.json",
      "sha256": null
    },
    {
      "id": "art-safety",
      "kind": "static",
      "path": "static/safety.json",
      "sha256": null
    }
  ],
  "metrics": {
    "compile": {
      "artifact": "art-compile",
      "backendsCompiled": [
        "webgpu",
        "webgl2"
      ],
      "failures": 0,
      "prewarmMs": 800,
      "firstUseHitches": 0,
      "measuredCases": 4
    },
    "parity": {
      "artifact": "art-parity",
      "backendsCompared": [
        "webgpu",
        "webgl2"
      ],
      "maxDiff": [
        0.012,
        0.018
      ],
      "silentFallbacks": 0,
      "measuredCases": 2,
      "acceptedViews": 0
    },
    "budget": {
      "artifact": "art-budget",
      "gpuMs": [
        0.91,
        1.18,
        1.15,
        1.11,
        1.08,
        1.08,
        1.1,
        1.14,
        1.17,
        1.17,
        1.14,
        1.06,
        0.97,
        0.88,
        0.81,
        0.78,
        0.78,
        1.54,
        0.8,
        0.78,
        1,
        0.94,
        0.88,
        0.85,
        0.86,
        0.9,
        0.97,
        1.04,
        1.08,
        1.08,
        1.05,
        1.01,
        0.97,
        0.96,
        0.97,
        1,
        1.03,
        1.03,
        1,
        1.19,
        1.1,
        1,
        0.93,
        0.9,
        0.9,
        0.91,
        1.68,
        0.92,
        0.88,
        0.82,
        0.77,
        0.74,
        0.75,
        0.79,
        0.86,
        0.93,
        0.97,
        0.98,
        1.22,
        1.17,
        1.13,
        1.1,
        1.11,
        1.13,
        1.16,
        1.16,
        1.12,
        1.05,
        0.95,
        0.86,
        0.79,
        0.75,
        0.75,
        0.77,
        0.79,
        0.79,
        0.76,
        0.98,
        0.93,
        0.9,
        0.9,
        0.95,
        1.01,
        1.79,
        1.13,
        1.14,
        1.11,
        1.06,
        1.01,
        0.98,
        0.97,
        0.99,
        1.01,
        1.01,
        0.98,
        0.91,
        1.08,
        0.98,
        0.91,
        0.87,
        0.87,
        0.89,
        0.92,
        0.93,
        0.91,
        0.87,
        0.82,
        0.79,
        0.8,
        1.88,
        0.9,
        0.97,
        1.02,
        1.03,
        1,
        1.22,
        1.16,
        1.12,
        1.1,
        1.11
      ],
      "memoryMb": 128,
      "measuredCases": 4
    },
    "variants": {
      "artifact": "art-variants",
      "built": 4,
      "total": 64,
      "buildMinutes": 1.5,
      "debugShipped": 0,
      "measuredCases": 4
    },
    "safety": {
      "artifact": "art-safety",
      "secretLeaks": 0,
      "logMatchesLiveSha": true,
      "unboundedLoops": 0,
      "nanInfFrames": 0,
      "precisionArtifacts": 0,
      "measuredCases": 4,
      "logReportedSha": "example-live-sha"
    }
  }
}
```

## engine/team-memory.mjs

```js
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

## engine/write-pack.mjs

```js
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
