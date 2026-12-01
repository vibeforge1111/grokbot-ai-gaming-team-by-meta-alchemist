# TSL and WebGPU Shader Alchemist: rubric gbf-07-shader-alchemist v0.2.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.1.0 to 0.2.0: Added single-backend owner-approved rubric profile (parity:1 and parity:2 N/A, 20 points shared across the other eight lines); added compile-failure and secret-leak release blockers; added first-use PSO hitch check (compile.firstUseHitches <= firstUseHitchesMax) on compile:2; moved parity tolerance into profile keys (parityMethod, parityToleranceMax) checked against parity.maxDiff on parity:2; added variant permutation cap (variants.total <= variantsMax) and shader build-time cap (variants.buildMinutes <= variantBuildMinutesMax) on variants:1; replaced redundant identity booleans on safety:2 with safety.logMatchesLiveSha and safety.unboundedLoops; added severe-overrun zero tiers on budget:1 and budget:2 and profile-driven minGpuSamples; replaced boilerplate anchors with concrete line-specific anchors. Line ids, weights and passAt are unchanged.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: your-game-profile@1.0.0. Hash: `sha256:18983a3bc82ad92105569eebc3bea4df93ff44eb0388241080c9235e97174a75`.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade. A compile failure or a leaked secret sets verdict to BLOCKED and grade to 0.

## Approved profiles

- **single-backend**: The game ships on a single graphics backend, so cross-backend parity lines do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring. Weights: compile:1 = 12.5, compile:2 = 12.5, parity:1 = 0, parity:2 = 0, budget:1 = 12.5, budget:2 = 12.5, variants:1 = 12.5, variants:2 = 12.5, safety:1 = 12.5, safety:2 = 12.5.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.


## Release blockers

- One or more required shaders failed to compile. (`compile:1`).
- A secret or key was found in shader sources or logs. (`safety:1`).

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
| Safety | safety:2 | Shader logs match the live build and avoid unbounded loops | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### compile:1 Required shaders compile without failure

- **0**: One or more required shaders failed to compile (blocks release with verdict BLOCKED and grade 0).
- **1**: Not produced by this computed gate; any compile failure scores 0 and blocks release.
- **2**: Not produced by this computed gate; any compile failure scores 0 and blocks release.
- **3**: Not produced by this computed gate; zero compile failures earn level 4.
- **4**: Every required shader compiles cleanly (compile.failures is 0).
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### compile:2 Pre-warm and first-use PSO hitches stay inside budget

- **0**: First-use shader or PSO compile hitches exceeded profile firstUseHitchesMax in play.
- **1**: First-use hitches met budget, but pre-warm time exceeded profile prewarmMsMax.
- **2**: Not produced by this computed gate; over-budget pre-warm scores 1 and excess first-use hitches score 0.
- **3**: Not produced by this computed gate; meeting both prewarmMsMax and firstUseHitchesMax earns level 4.
- **4**: Pre-warm time stays inside prewarmMsMax and first-use compile hitches stay within firstUseHitchesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### parity:1 Required backends were compared

- **0**: Fewer than profile backendsMin required graphics backends were compared.
- **1**: Not produced by this computed gate; comparing fewer than backendsMin backends scores 0.
- **2**: Not produced by this computed gate; comparing fewer than backendsMin backends scores 0.
- **3**: Not produced by this computed gate; comparing at least backendsMin backends earns level 4.
- **4**: At least profile backendsMin required graphics backends were compared on the same views.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### parity:2 Backends match within tolerance, with no silent fallback

- **0**: A backend silently dropped to a cheaper path without logging it (parity.silentFallbacks > 0).
- **1**: No silent fallback occurred, but the worst per-view diff exceeded profile parityToleranceMax.
- **2**: Max diff met tolerance, but one or more compared views were recorded as unaccepted mismatches.
- **3**: Not produced by this computed gate; zero silent fallbacks, zero mismatches and max diff within parityToleranceMax earn level 4.
- **4**: Every compared view stays within profile parityToleranceMax under parityMethod, with zero mismatches and zero silent fallbacks.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### budget:1 GPU time stays inside the owner budget

- **0**: p95 GPU time exceeded profile gpuP95SevereMsMax (severe overrun).
- **1**: p95 GPU time exceeded profile gpuP95MsMax.
- **2**: Not produced by this computed gate; severe overrun scores 0, over-budget p95 scores 1 and thin sample count scores 3.
- **3**: p95 GPU time met budget, but fewer than profile minGpuSamples samples were captured.
- **4**: p95 GPU time stays inside gpuP95MsMax across at least minGpuSamples captured frames.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### budget:2 Shader memory stays inside the owner budget

- **0**: Reported shader and texture memory exceeded profile memoryMbSevereMax (severe overrun).
- **1**: Reported shader and texture memory exceeded profile memoryMbMax.
- **2**: Not produced by this computed gate; over-budget memory scores 1 and severe overrun scores 0.
- **3**: Not produced by this computed gate; staying within memoryMbMax earns level 4.
- **4**: Reported shader and texture memory stays inside profile memoryMbMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### variants:1 Required variants are built without permutation explosion

- **0**: Fewer than profile requiredVariantsMin required shader variants were built.
- **1**: Total variant count exceeded profile variantsMax (permutation explosion).
- **2**: Variant counts met limits, but shader build time exceeded profile variantBuildMinutesMax.
- **3**: Not produced by this computed gate; meeting requiredVariantsMin, variantsMax and variantBuildMinutesMax earns level 4.
- **4**: All required variants were built, total permutations stay within variantsMax and shader build time stays within variantBuildMinutesMax.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### variants:2 Debug variants are not shipped

- **0**: One or more debug shader variants were included in the intended build.
- **1**: Not produced by this computed gate; any shipped debug variant scores 0.
- **2**: Not produced by this computed gate; any shipped debug variant scores 0.
- **3**: Not produced by this computed gate; zero shipped debug variants earn level 4.
- **4**: Zero debug shader variants are shipped in the intended build.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 Shader sources and logs do not contain secrets

- **0**: Keys or secrets appeared in shader sources or logs (blocks release with verdict BLOCKED and grade 0).
- **1**: Not produced by this computed gate; any secret leak scores 0 and blocks release.
- **2**: Not produced by this computed gate; any secret leak scores 0 and blocks release.
- **3**: Not produced by this computed gate; zero secret leaks earn level 4.
- **4**: Zero secrets or keys appear in shader sources or logs.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 Shader logs match the live build and avoid unbounded loops

- **0**: Compile logs or GPU traces did not verify the declared liveSha on the pack.
- **1**: Logs matched liveSha, but shader static checks found one or more unbounded-loop GPU hang hazards.
- **2**: Not produced by this computed gate; unbounded loops score 1 and mismatched liveSha scores 0.
- **3**: Not produced by this computed gate; matching liveSha with zero unbounded loops earns level 4.
- **4**: Compile logs and GPU traces verified the declared liveSha, and static checks found zero unbounded-loop hazards.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
