# Changelog

All notable changes to Game Prop and Rig Director (`gbf-03-prop-rig`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [5.0.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/N0A_qfVFUW4LVXeFYv6Ba, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [5.0.3] - 2026-12-05

### Changed

- The template is now called "Game Prop and Rig Director" (it was "Prop and Rig Director"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Build and optimize your game's props and character rigs for your engine. Compare how they look, animate and collide with your art and performance targets."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one prop or rigged character (a glTF or FBX file, or screenshots with its triangle count), plus your engine and target device). `template.json` carries that line as `firstSend`.

## [5.0.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged, except that the ONBOARDING fact's longest sentences are now shorter sentences asking the same questions.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [5.0.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [5.0.0] - 2026-12-04

### Breaking

- Renamed the `entry-scene-optional-interactions` skill to `prop-rig-entry-scene-optional-interactions`, so no two templates in the kit ship a skill with the same name. If you saved `entry-scene-optional-interactions` before, save `prop-rig-entry-scene-optional-interactions` and delete the old one.

### Added

- `prop-rig-lens-engine-part-2` and `prop-rig-lens-engine-part-3`: the files bundled with `prop-rig-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `prop-rig-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [4.1.0] - 2026-12-02

### Changed

- Rubric `gbf-03-prop-rig` updated from 3.0.0 to 3.1.0: added `profile.minFrames` (minimum frame count floor, tier-u range guard) to `collider-agreement:2` (`len(probe.msPerFrame) >= profile.minFrames`) and `scene-budget:1` (`len(scene.frameMs) >= profile.minFrames`) so p95 requires a real trace sample count. Existing packs must add `profile.minFrames` (suggested 20 or more) and supply at least that many frames.
- Updated `MEMORY.md` (via `recipe.json`) to cite rubric v3.1.0, replace removed `maxTriangles` and `maxTextureBytes` keys with `maxTrianglesByClass` and `maxTextureBytesByClass`, add `minFrames`, and include `no-attached-props` in both EVIDENCE and ONBOARDING facts.
- Updated `fixtures/good-pack.json` (`probe.msPerFrame` and `scene.frameMs`) and `fixtures/example-intake/` (`scene.json` and `traces/scene-trace.json`) to carry 24 varied frame samples each, and lowered `fixtures/example-intake/profile.json` `minColliderIoU` from `0.72` to `0.65` so it stays at or below `minColliderIoUByType.capsule`.
- Updated `entry-scene-optional-interactions` (and `prop-rig-getting-started` section 5) so entry-scene checks stay a local review note rather than claiming a nonexistent profile key feeds `scene-budget:1`.
- Updated `prop-rig-getting-started` to list all six embedded engine files, split stacked onboarding questions, ask for `minFrames`, weakest target device and controlled prop test scene, and note that `fixtures/example-intake/` lives in the repository clone rather than a skills-only install.

### Added

- Failing negative test cases for `too-few-frames` and `zero-min-frames` on both `collider-agreement:2` and `scene-budget:1`.

## [4.0.0] - 2026-12-02

### Breaking

- Updated rubric `gbf-03-prop-rig` from 2.0.0 to 3.0.0: replaced flat `profile.maxTriangles` and `profile.maxTextureBytes` with per-class budget maps `profile.maxTrianglesByClass` and `profile.maxTextureBytesByClass`, and replaced `assetBudget.triangles` / `assetBudget.textureBytes` arrays with `assetBudget.assets[]` rows (`{ caseId, assetClass, triangles, textureBytes }`) checked via `withinShare` on `scene-budget:1` so hero assets and small props pass honestly in the same pack.

### Added

- Approved `no-attached-props` rubric profile marking `silhouette:2` N/A (`silhouette:1` takes 20 points) so rigged characters or creatures without held or attached props keep rig-integrity scoring instead of using `static-props`.
- Failing negative test cases for `poseSweep`, `slopeContacts`, `colliderViews`, `seedRuns` and `assetBudget` (including unknown `assetClass`), plus realistic synthetic export rows in `fixtures/example-intake/` capture, trace and static files.

### Changed

- Lowered `p95(scene.frameMs) <= profile.frameP95BudgetMs` on `scene-budget:1` from level 0 to level 2 and clarified that `scene.frameMs` is measured in a controlled prop test scene so unrelated lighting or AI regressions do not zero out prop scores.
- Fixed the level-3 anchor on `animation-and-weapon-clearance:2` (no longer repeats level-0 text), fixed `"Prop & Rig Director"` to `"Prop and Rig Director"` in `entry-scene-optional-interactions`, added a runnable `fixtures/example-intake` example to `README.md` Quick start, defined `p95` in plain words, replaced internal tier wording in `README.md`, aligned `rig` and `assetBudget` artifact kind notes with `engine/build-pack.mjs --groups`, and added a rule in `prop-rig-getting-started` to skip questions already answered in the first prompt.

## [3.0.0] - 2026-12-02

### Breaking

- Renamed template and rubric id from `gbf-03-procedural-rig-crafter` to `gbf-03-prop-rig` and display name to Prop and Rig Director in rubric v2.0.0.
- Promoted rig integrity (`rig.maxInfluences <= profile.maxSkinInfluences`, `rig.unmappedBones == 0`, `rig.rootOrientationOk`, `rig.jointCount <= profile.maxJoints`) into scored line `animation-and-weapon-clearance:1` (remains N/A under `static-props`) and per-asset budgets (`max(assetBudget.triangles) <= profile.maxTriangles`, `max(assetBudget.textureBytes) <= profile.maxTextureBytes`) into scored line `scene-budget:1` so broken rigs and oversized assets fail the grade instead of passing 100.

### Added

- Synthetic example intake folder (`fixtures/example-intake/`) showing a `static-props` and `hand-authored` intake with aligned `colliderViews` and `slopeContacts` case receipts and labelled synthetic capture, trace and static files for `engine/build-pack.mjs`.

### Changed

- Reconciled `fixtures/good-pack.json` so `receipts.colliderViews` (`91/100`, `88/100`, `93/100`, `90/100`) match `metrics.colliders.iou` and `receipts.slopeContacts` (`0.2`, `0.5`, `0.4` cm) match `metrics.grounding.footGapCm`.
- Aligned every skill's audit contract and `MEMORY.md` to the single scalar `frameP95BudgetMs` on the weakest target device (or one pack per device when budgets differ), split stacked onboarding questions in `prop-rig-getting-started`, and updated Section 3 to build real packs through `engine/build-pack.mjs`.

## [2.2.0] - 2026-12-02

### Added

- Tier-u range guards across all numeric rubric lines and growth checks (WCAG contrast 1 to 21, positive pixel height, non-negative counts, penetration, gaps, frame times and IoU 0 to 1), each backed by a negative fixture expecting U.
- Explicit WCAG relative-luminance ratio definition for `minSilhouetteContrast`, rendered bounding-box height definition for `minSilhouettePx`, frame production time definition for `scene.frameMs`, and suggested starting values (labelled as suggestions the owner confirms) in `prop-rig-getting-started`.
- "When to stop" and "What you hand back" sections in `entry-scene-optional-interactions`.

### Changed

- Rubric `gbf-03-procedural-rig-crafter` updated from 1.4.0 to 1.5.0: `animation-and-weapon-clearance:1` now caps fewer than `profile.minimumPoses` at level 1 (fail) instead of level 3 (pass); `animation-and-weapon-clearance:2` caps metric-vs-receipt slope mismatches at level 1 instead of level 3 while a missing slope in both metrics and receipts grades U; rewrote unreachable level 0 and level 3 anchors clearly with "Not emitted" wording.
- Lowered worked example global floor `minColliderIoU` to `0.65` (matching the lowest proxy type in `minColliderIoUByType`) and documented that `minColliderIoU` must be less than or equal to the minimum value in `minColliderIoUByType` so box and capsule proxies are never overridden.
- Split all stacked questions in `prop-rig-getting-started` into single questions asked one at a time.

## [2.1.0] - 2026-12-01

### Added

- Approved `hand-authored` rubric profile (`visual-consistency:2` N/A, `visual-consistency:1` = 20) so hand-modelled props with no procedural seed can reach PASS.
- Two growth checks reported beside the grade: `rig-quality` (`rig.jointCount`, `rig.maxInfluences`, `rig.rootOrientationOk`, `rig.unmappedBones`) and `asset-budgets` (`assetBudget.triangles`, `assetBudget.textureBytes`).
- Per-collider-type IoU guidance (`profile.minColliderIoUByType`) and `colliderType` plus `case.minIoU` fields on `colliderViews` receipts so simple box or capsule proxies are judged against realistic targets.
- Capture steps for `attachedPropSilhouette`, `probe`, `artRef`, `animation.clipsWithFootSlide`, `rig` and `assetBudget` across `procedural-prop-builder`, `turntable-collider-proof` and `asset-lod-and-compression-pipeline`.
- Failing negative fixtures for every rubric and growth-check condition, and a Team handoffs table in `README.md`.

### Changed

- Rubric `gbf-03-procedural-rig-crafter` updated from 1.3.0 to 1.4.0: `static-props` now also marks `collider-agreement:2` (per-frame floor probe) N/A (`collider-agreement:1` = 20); level 0 to 4 anchors are written per line to match engine condition tiers.
- Rewrote `silhouette:2` engine wording to "held or attached props" and added the working directory note to the README Quick start block.

## [2.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Only the line id `animation-and-weapon-clearance` says weapon; the text that said otherwise is corrected.
- HOW-TO-USE and the pipeline page no longer promise geometry and texture budgets the profile does not have.
- `asset-lod-and-compression-pipeline` has a step that writes the `asset-budget-report`.
- Worked example: one penetration value per checked pose, and a named sample asset.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [2.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [2.0.0] - 2026-11-25

### Breaking

- The optional entry-scene skill (interactive decorations on a title, menu or hub screen) is renamed `entry-scene-optional-interactions`; the old name carried an internal codename. The method is the same. Save the skill again under its new name and update any routine or prompt that names it.

## [1.0.0] - 2026-11-25

### Added

- First public release of Prop & Rig Director: Build and optimize props and rigs for your runtime. Compare their appearance, animation and collision shapes with your art and performance targets.
- Rubric `gbf-03-procedural-rig-crafter` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `static-props`.
- Team spec 1.0.0: produces `asset-budget-report` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `layout-brief`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `weaponSilhouette` to `attachedPropSilhouette`; `aim-up` to `reach-up`; `aim-down` to `reach-down`. Grades are unchanged; rename these fields in older packs.
- Skill `procedural-three-group-crafter` from pre-release copies is now `procedural-prop-builder`.
- Skill `glb-decimate-draco-pipeline` from pre-release copies is now `asset-lod-and-compression-pipeline`.
