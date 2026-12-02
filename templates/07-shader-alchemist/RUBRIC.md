# TSL and WebGPU Shader Alchemist: rubric gbf-07-shader-alchemist v0.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.1.0 to 0.2.0: Added single-backend profile, compile-failure and secret-leak blockers, first-use PSO hitches, parity tolerance, variant caps, log matching and unbounded-loop checks. 0.2.0 to 0.3.0: Added range guards across all counts, timings, memory, diffs, parityMethod and hitchMsThreshold so impossible values or unset definitions read U; replaced backend count on parity:1 with requiredBackends name coverage; removed redundant parity.mismatches field so maxDiff covers unaccepted views cleanly and switched worked example parityMethod to flip-mean; lowered budget:1 under-sampled tier to level 2 (below pass) and expanded example GPU captures to 120 samples; added NaN/Inf propagation (safety.nanInfFrames) and reduced-precision artifact (safety.precisionArtifacts) checks on safety:2; replaced computed-gate anchor wording with plain lens wording. 0.3.0 to 0.4.0: Added wrong-build-log release blocker on safety:2 so logs from another build block the pack instead of earning credit on other lines; added safety.logReportedSha guard on safety:2; added len(requiredBackends) >= 2 guard on parity:1 so single-backend builds use the single-backend profile; added parity.acceptedViews checked against profile acceptedViewsMax on parity:2 (level 2 on exceed) so accepted views cannot silently waive all failures. 0.4.0 to 0.5.0: Added per-backend compile coverage (compile.backendsCompiled covering profile.requiredBackends) on compile:1 so every target backend translation must compile; redefined parity.maxDiff on parity:2 to hold the real measured diff for every compared view (len(parity.maxDiff) == parity.measuredCases) and checked countGt(parity.maxDiff, parityToleranceMax) <= parity.acceptedViews so fully-accepted runs never require a synthetic [0] placeholder; build-pack.mjs now runs engine/check-intake.mjs automatically to refuse secret leaks and wrong-build log claims before packing. 0.5.0 to 0.6.0: Added profile.budgetDevice and profile.budgetScene guards on budget:1 so GPU timing grades always name the target device and scene; check-intake.mjs now verifies budget.gpuMs against traces/<artifact>.csv (and supports --write-budget derivation) and refuses non-object JSON cleanly; build-pack.mjs refuses stamping real packs so intake checks cannot be bypassed. Line ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:e08bf8b31b71b8750e7c8973a5aaea7602479e1d6bae34296662683b2130ee00` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. When building a pack with engine/build-pack.mjs, engine/check-intake.mjs runs automatically and refuses intake files containing secrets or mismatched logReportedSha claims. In the lens, a compile failure, a leaked secret or safety.logMatchesLiveSha set to false sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **single-backend**: The game ships on a single graphics backend, so cross-backend parity lines do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring. Weights: compile:1 = 12.5, compile:2 = 12.5, parity:1 = 0, parity:2 = 0, budget:1 = 12.5, budget:2 = 12.5, variants:1 = 12.5, variants:2 = 12.5, safety:1 = 12.5, safety:2 = 12.5.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.


## Release blockers

- One or more required shaders failed to compile. (`compile:1`).
- A secret or key was found in shader sources or logs. (`safety:1`).
- Compile logs or GPU traces did not match the declared liveSha on the pack. (`safety:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Compile | compile:1 | Required shaders compile without failure | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line compile:1 |
| Compile | compile:2 | Pre-warm and first-use PSO hitches stay inside budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line compile:2 |
| Parity | parity:1 | Required backends were compared | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line parity:1 |
| Parity | parity:2 | Backends match within tolerance, with no silent fallback | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line parity:2 |
| Budget | budget:1 | GPU time stays inside the owner budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line budget:1 |
| Budget | budget:2 | Shader memory stays inside the owner budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line budget:2 |
| Variants | variants:1 | Required variants are built without permutation explosion | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line variants:1 |
| Variants | variants:2 | Debug variants are not shipped | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line variants:2 |
| Safety | safety:1 | Shader sources and logs do not contain secrets | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:1 |
| Safety | safety:2 | Logs match live build and shaders avoid GPU hang, NaN/Inf and precision hazards | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### compile:1 Required shaders compile without failure

- **0**: One or more required shaders failed to compile (blocks release with verdict BLOCKED and grade 0).
- **1**: Zero compile failures were logged, but one or more required backends in profile requiredBackends were missing from compile.backendsCompiled.
- **2**: Not emitted by this lens; compile failures score 0 and block release, and missing required backends score 1.
- **3**: Not emitted by this lens; compiling every required backend cleanly with zero failures earns level 4.
- **4**: Every required shader compiles cleanly (compile.failures is 0) across every required backend in profile requiredBackends.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### compile:2 Pre-warm and first-use PSO hitches stay inside budget

- **0**: First-use shader or PSO compile hitches above profile hitchMsThreshold exceeded profile firstUseHitchesMax in play.
- **1**: First-use hitches met budget, but pre-warm time exceeded profile prewarmMsMax.
- **2**: Not emitted by this lens; over-budget pre-warm scores 1 and excess first-use hitches score 0.
- **3**: Not emitted by this lens; meeting both prewarmMsMax and firstUseHitchesMax under hitchMsThreshold earns level 4.
- **4**: Pre-warm time stays inside prewarmMsMax and first-use compile hitches above hitchMsThreshold stay within firstUseHitchesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### parity:1 Required backends were compared

- **0**: One or more required graphics backends in profile requiredBackends were not compared.
- **1**: Not emitted by this lens; omitting any required backend scores 0.
- **2**: Not emitted by this lens; omitting any required backend scores 0.
- **3**: Not emitted by this lens; comparing every backend in requiredBackends earns level 4.
- **4**: Every required graphics backend in profile requiredBackends was compared on the same views.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### parity:2 Backends match within tolerance, with no silent fallback

- **0**: A backend silently dropped to a cheaper path without logging it (parity.silentFallbacks > 0).
- **1**: No silent fallback occurred, but more compared views exceeded profile parityToleranceMax under parityMethod than were explicitly accepted in parity.acceptedViews.
- **2**: Zero silent fallbacks and every view over parityToleranceMax was accepted, but accepted view count exceeded profile acceptedViewsMax.
- **3**: Not emitted by this lens; zero silent fallbacks, every unaccepted view within parityToleranceMax and acceptedViews within acceptedViewsMax earn level 4.
- **4**: Every compared view's measured diff is recorded in parity.maxDiff (matching parity.measuredCases), every unaccepted view stays within profile parityToleranceMax under parityMethod, acceptedViews stays within acceptedViewsMax, and silentFallbacks is 0.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### budget:1 GPU time stays inside the owner budget

- **0**: p95 GPU time exceeded profile gpuP95SevereMsMax (severe overrun).
- **1**: p95 GPU time exceeded profile gpuP95MsMax.
- **2**: p95 GPU time met budget, but fewer than profile minGpuSamples frames were captured (below pass because p95 over too few frames is unreliable).
- **3**: Not emitted by this lens; severe overrun scores 0, over-budget p95 scores 1, under-sampled captures score 2 and meeting all three earns level 4.
- **4**: p95 GPU time stays inside gpuP95MsMax across at least minGpuSamples captured frames on the declared budgetDevice and budgetScene.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### budget:2 Shader memory stays inside the owner budget

- **0**: Reported shader and texture memory exceeded profile memoryMbSevereMax (severe overrun).
- **1**: Reported shader and texture memory exceeded profile memoryMbMax.
- **2**: Not emitted by this lens; over-budget memory scores 1 and severe overrun scores 0.
- **3**: Not emitted by this lens; staying within memoryMbMax earns level 4.
- **4**: Reported shader and texture memory stays inside profile memoryMbMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### variants:1 Required variants are built without permutation explosion

- **0**: Fewer than profile requiredVariantsMin required shader variants were built.
- **1**: Total variant count exceeded profile variantsMax (permutation explosion).
- **2**: Variant counts met limits, but shader build time exceeded profile variantBuildMinutesMax.
- **3**: Not emitted by this lens; meeting requiredVariantsMin, variantsMax and variantBuildMinutesMax earns level 4.
- **4**: All required variants were built, total permutations stay within variantsMax and shader build time stays within variantBuildMinutesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### variants:2 Debug variants are not shipped

- **0**: One or more debug shader variants were included in the intended build.
- **1**: Not emitted by this lens; any shipped debug variant scores 0.
- **2**: Not emitted by this lens; any shipped debug variant scores 0.
- **3**: Not emitted by this lens; zero shipped debug variants earn level 4.
- **4**: Zero debug shader variants are shipped in the intended build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 Shader sources and logs do not contain secrets

- **0**: Keys or secrets appeared in shader sources or logs (blocks release with verdict BLOCKED and grade 0).
- **1**: Not emitted by this lens; any secret leak scores 0 and blocks release.
- **2**: Not emitted by this lens; any secret leak scores 0 and blocks release.
- **3**: Not emitted by this lens; zero secret leaks earn level 4.
- **4**: Zero secrets or keys appear in shader sources or logs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 Logs match live build and shaders avoid GPU hang, NaN/Inf and precision hazards

- **0**: Compile logs or GPU traces did not verify the declared liveSha on the pack (blocks release with verdict BLOCKED and grade 0).
- **1**: Logs matched liveSha, but shader checks found unbounded-loop GPU hang hazards (TDR) or NaN/Inf propagation frames.
- **2**: Logs matched liveSha with zero hang or NaN/Inf hazards, but reduced-precision (half/mediump) artifacts were found.
- **3**: Not emitted by this lens; matching liveSha with zero hang, NaN/Inf and reduced-precision hazards earns level 4.
- **4**: Compile logs and GPU traces verified the declared liveSha (with logReportedSha recorded), and checks found zero unbounded-loop, NaN/Inf or reduced-precision hazards.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
