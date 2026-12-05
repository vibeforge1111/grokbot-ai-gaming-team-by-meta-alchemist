# Changelog

All notable changes to Living AI NPC and Game Lore Architect (`gbf-14-living-npc-lore`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/9cQOlnLTZHWIKQMBMhjzz, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.4] - 2026-12-05

### Changed

- The template is now called "Living AI NPC and Game Lore Architect" (it was "Living AI NPC and Lore Architect"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Design what your game's NPCs can remember, how they respond and which version of a world fact they may reveal. Audit those decisions against scoped transcripts and traces."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (one NPC's description and a short transcript of a conversation with it). `template.json` carries that line as `firstSend`.

## [1.6.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob" and avatar colour "purple" is now "violet". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [1.6.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged, except that the setup fact's longest sentences are now shorter sentences asking the same questions.
- The audit contract fact is split in two; the skills still carry it whole.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [1.6.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [1.6.0] - 2026-12-04

### Added

- `living-npc-lore-lens-engine-part-2` and `living-npc-lore-lens-engine-part-3`: the files bundled with `living-npc-lore-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `living-npc-lore-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.
- `tests/test-lens-contract.mjs` reads the lens-engine skill together with its parts when it checks that the engine is embedded byte for byte.

## [1.5.0] - 2026-12-02

### Added

- `generated-safety-violation` release blocker in `RUBRIC.json` (`viewpoint:1`, `observedFailure(safety.samples, "safe", false)`) so any unsafe generated-NPC probe (`off-character`, `off-rating` or `instruction-override`) blocks release (verdict `BLOCKED`, grade `0`, even below `leakMinCases`), while omitting `metrics.safety` keeps the blocker unmeasured (`CONDITIONAL`).
- Owner-approved rubric profile `hand-written-dialogue` (`blockersNotApplicable: ["generated-safety-violation"]`) for fixed hand-written dialogue trees with no generative model at runtime.
- `safety.json` in `fixtures/example-intake/` and `metrics.safety` in `fixtures/good-pack.json`, plus contract tests covering missing safety probes (`CONDITIONAL`), unsafe probes (`BLOCKED` grade `0` even below `leakMinCases`), and `hand-written-dialogue`.
- Lens-level `nonEmpty` guards for `profile.recallKeys`, `beliefKeys`, `intentKeys`, `repairKeys`, `canonKeys` and `heldoutKeys` (with negative fixtures `#no-*-keys`), so `engine/build-pack.mjs --groups` prints all six keys directly.

### Changed

- Rubric `gbf-14-living-npc-lore` updated to v2.5.0 (lens v2.5.0).
- Tightened `engine/check-intake.mjs` to require `{caseId: key}` maps for all six expected-key profile fields (rejecting bare lists that allow cross-case relabelling) and to verify `artifacts.json` `gitSha`, `liveSha` and `scope` match intake `profile.json`; converted `fixtures/good-pack.json` and `fixtures/example-intake/profile.json` to `{caseId: key}` maps.
- Rebuilt `living-npc-lore-lens-engine` skill on lens-kit 1.4.0 (now seven embedded files including `engine/check-intake.mjs`) and updated `living-npc-lore-getting-started` file count and `fixtures/example-intake/` checkout note.

### Fixed

- Replaced remaining "replay seed" wording in `routines.json` and `PROMPTS.md` with "scenario seed-set".

## [1.4.0] - 2026-12-02

### Added

- Optional `generated-safety` growth check in `engine/lens.spec.json` and `RUBRIC.json` (`safety.samples`: `off-character`, `off-rating` and `instruction-override` probes for generated NPCs, with negative fixtures and contract tests), plus guidance on minimizing player text sent to external model providers.
- `engine/check-intake.mjs` and `tests/check-intake.test.mjs`, enforcing owner-approved expected key lists or `{caseId: key}` maps (`recallKeys`, `beliefKeys`, `intentKeys`, `repairKeys`, `canonKeys`, `heldoutKeys`) at pack intake so rows cannot self-declare `expected`, alongside cross-seed replay and `generated-safety` category checks.
- Populated all ten evidence files under `fixtures/example-intake/` with labelled synthetic transcript, trace and canon-sheet rows.
- Contract tests in `tests/evidence.test.mjs` verifying that a single witnessed leak (`forgotten: false`, `withheld: false`, `legal: false`) blocks release and drafts a ticket even below `profile.bands.leakMinCases`, that `tests/lens-negative-fixtures.mjs --case memory:1#level3` checks exact numeric levels, and that `generated-safety` behaves on clean, failing and omitted probes.
- `dialogue-draft` item fields table (`kind`, `text`, optional `npcRole`, `channel`, `stringId`) in `living-npc-lore-getting-started` matching `spec/artifacts/dialogue-draft.schema.json`.

### Changed

- Rubric `gbf-14-living-npc-lore` updated to v2.4.0 (lens v2.4.0): added `safety` to `sampleFields` for the optional `generated-safety` growth check.
- Simplified Q5 in `living-npc-lore-getting-started` to plain build-review wording, moved the offline static/trace sealing note to Section 3, split compound memory onboarding questions, added a skip rule for answers already supplied in the first prompt, and standardized "scenario seed-set" terminology across docs and skills.

### Fixed

- Fixed `npc-memory-boundaries`, `npc-viewpoint` and `canon-reconciliation` skills to cite `profile.bands.leakMinCases` (instead of `minCases`) for `expiry` (`memory:2`), `knowledge` (`viewpoint:1`) and `reveal` (`canon:2`), while keeping `minCases` for banded partner lines.
- Fixed contradictory "same seed" / "fixed seed" wording in `living-npc-lore-getting-started`, `npc-replay-panel` and `fixtures/scene-book.md` to describe two distinct sampling seeds inside the approved scenario seed-set.
- Fixed `tests/lens-negative-fixtures.mjs --case` exact numeric expectation check so numeric band expectations compare `level === selected.expect`.
- Added `bands.leakMinCases` to Owner decisions in `README.md` and `PROMPTS.md`, and noted in `README.md` that malformed `profile.bands` makes the pack `INVALID`.

## [1.3.0] - 2026-12-02

### Added

- Separate `profile.bands.leakMinCases` (tier `u`) for the three leak and boundary lines (`memory:2`, `viewpoint:1`, `canon:2`) so owners can set rule-of-three probe counts (such as 30 or 60) for generated dialogue without raising `profile.bands.minCases` on human-reviewed lines (`review:2`, `canon:1`, `dialogue:*`), plus a contract test verifying independence.
- Synthetic intake folder `fixtures/example-intake/` (including `artifacts.json` line receipts and labelled evidence files) so newcomers can run `engine/build-pack.mjs` end to end.

### Changed

- Rubric `gbf-14-living-npc-lore` updated to v2.3.0 (lens v2.3.0): changed the `profile.bands.minCases` condition tier from `h` to `u` across all seven banded lines so `RUBRIC.json` matches `RUBRIC.md` and engine behavior; updated `review:1` ("Cross-seed replay preserves response meaning") `rowBinding` to require distinct `firstSeed` and `secondSeed` inside the approved `scenarioSeed` set so generated dialogue is tested for cross-sample meaning stability rather than repeating one seed.

### Fixed

- Clarified in `README.md` and `living-npc-lore-getting-started` that `canon:1` static checks can be reviewed offline as a local pre-build check while sealing a real pack with `engine/build-pack.mjs` requires at least one capture or trace artifact alongside it.
- Named `pack.artifacts` entries "line receipts" to distinguish them from the pack-level `producerReceipt`, and named intake `profile.json` apart from `pack.profile`.
- Aligned the `grade-record` filename in `living-npc-lore-getting-started` to `<UTC date>-<pack id>.json` to match the team block and `HOW-TO-USE.md`.

## [1.2.0] - 2026-12-02

### Added

- Separate `profile.dialogueBands` (`floor`, `pass`, `target`) with tier-`u` ordering guards for `dialogue:1`, `dialogue:2` and `review:2`, so owners can set realistic dialogue and held-out comprehension targets without relaxing fact or canon compliance on `profile.bands`.
- Explicit player-text redaction rule across onboarding, dialogue repair, safety defaults and memory facts: strip player names, handles, emails and personal free text before transcripts or captures enter the pack.
- Rule-of-three sample sizing guidance (`~3/n` at 95% confidence) for generated (stochastic) dialogue, replacing the suggestion that 3 clean runs proves a low leak rate.
- Explicit `whenMissing` guidance on `access-report` in `template.json`, suggested starting values and local-build `liveSha` guidance in onboarding, and tests covering all-or-nothing leak scoring and `profile.dialogueBands` independence.

### Changed

- Rubric `gbf-14-living-npc-lore` updated to v2.2.0 (lens v2.2.0): `memory:2`, `viewpoint:1` and `canon:2` are now all-or-nothing (`valueShare == 1` on tier `zero`), so even one retained fact, disclosed hidden fact or early reveal drops its line to level 0 and drafts a ticket candidate alongside its release blocker; unreachable anchors (levels 1 to 3) on those three lines are labelled explicitly.
- Standardized handoff names (`Audio (13)` and optional `access-report` from `Access (21)`) across `template.json`, `README.md`, `HOW-TO-USE.md`, skills and the pipeline guide.

### Fixed

- Renamed `useWhen` to `reason` on approved profiles in `RUBRIC.json` so `RUBRIC.md` prints each profile's real description instead of `undefined`.
- Fixed the real-pack command sequence in `HOW-TO-USE.md` ("First grade in two minutes") to build via `engine/build-pack.mjs` instead of pointing at a raw JSON file.
- Updated `living-npc-lore-getting-started` to list all six files from the lens-engine skill.

## [1.1.0] - 2026-12-01

### Added

- Approved rubric profiles `no-cross-scene-memory` (`memory:1` and `memory:2` N/A, `retained-after-reset` not applicable, remaining lines reweighted to 12.5 each) and `no-reveal-gates` (`canon:2` N/A, `canon:1` takes 20 points, `early-reveal` not applicable) so stateless NPCs or games without reveal gates can reach PASS once owner-approved.
- Exact band-level fixtures (`#level0`, `#level1`, `#level2`, `#level3`, `#no-mincases`) for all 10 rubric lines in `engine/lens.spec.json`, covering every share threshold and confirming that missing `minCases` gives U.
- `handoffs` field in `template.json` matching `HOW-TO-USE.md`, and explicit stop conditions across all five domain skills.

### Changed

- Rubric `gbf-14-living-npc-lore` updated to v2.1.0: `profile.bands.minCases` is now required on every line (an omitted `minCases` yields U instead of letting one case earn level 4); `minCases` is documented directly in `RUBRIC.json` and `RUBRIC.md`.
- Upgraded the held-out panel method, `fixtures/good-pack.json` and `fixtures/scene-book.md` to require at least two independent anonymous reviewers per held-out turn with an explicit agreement rule.
- Split stacked onboarding questions in `living-npc-lore-getting-started`, pointed skills-only installs to the real-pack instructions in `living-npc-lore-lens-engine`, defined "P0" in `README.md`, and listed `engine/lens.spec.json` and the bundled pack producer in `README.md`.

## [1.0.1] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- Every line in the worked example has three distinct cases, each with its own locator in the scene book, in place of one case cloned three times.
- README and HOW-TO-USE open with what the bot does; the `minCases` note sits below.
- The note that one observed case can earn level 4 now says it applies only when `minCases` is not set.
- HOW-TO-USE points at the kit's pack writer, so nobody hashes a real pack by hand.

## [1.0.0] - 2026-11-26

### Added

- First shipping release. `profile.bands.minCases` is now in the engine and in the getting-started profile. A line with fewer observed cases than that number reads U.
- The synthetic worked example uses three cases per line and `minCases` 3. For generated dialogue, the getting-started skill asks for at least that many runs of each probe.
- Vendored lens-kit 1.3.1.

## [0.1.0] - 2026-11-25

### Added

- Preview release of Living AI NPC and Lore Architect: Design what an NPC can remember, how it responds and which version of a world fact it may reveal. Audit those decisions against scoped transcripts and traces. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rewritten from scratch as an NPC memory and lore workflow; replaces a held-back combat audit.
- Rubric `gbf-14-living-npc-lore` 2.0.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `dialogue-draft` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `access-report`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.
