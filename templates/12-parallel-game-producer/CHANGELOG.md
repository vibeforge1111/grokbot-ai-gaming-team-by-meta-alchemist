# Changelog

All notable changes to Game Producer and Pitch Deck Architect (`gbf-12-parallel-game-producer`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/OfggwgLROtr8QF9RW2MSk, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.4] - 2026-12-05

### Changed

- The template is now called "Game Producer and Pitch Deck Architect" (it was "Parallel Game Producer and Pitch Architect"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Plan your game's parallel work against your team's real capacity, reconcile ticket rows and turn verified progress into a local pitch deck draft."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (your current task list or board export, plus the date of your next milestone). `template.json` carries that line as `firstSend`.

## [1.6.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [1.6.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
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

- `parallel-game-producer-lens-engine-part-2` and `parallel-game-producer-lens-engine-part-3`: the files bundled with `parallel-game-producer-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `parallel-game-producer-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.
- `tests/test-lens-contract.mjs` reads the lens-engine skill together with its parts when it checks that the engine is embedded byte for byte.

## [1.5.0] - 2026-12-02

### Added

- Optional calendar scheduling in `engine/plan.mjs`: `profile.waveLengthDays` with optional `profile.milestoneDays` or `profile.startDate` and `profile.milestoneDate` outputs a `schedule` block in `--plan` showing each wave's end day or date and `fitsCalendar`, and warns in `decision.warnings` if planned waves overrun the milestone deadline. Added `waveLengthDays: 5` and `milestoneDays: 20` to the synthetic worked example.
- Per-row closure fields (`fixRole`, `verifyRole`, `independent`, `verified`) in `--plan` `ledger.states`, plus explicit `decision.warnings` whenever any group has a measured failure alongside an undecided row (so a failing row is never missed when its line reads U), and `minCases` warnings for `closure` and `risk` lists.
- Tests in `tests/project.test.mjs` covering calendar scheduling, mixed failed and undecided closure warnings, and closure independence visibility in `ledger.states`.

### Fixed

- Updated `skills/decision-gates/SKILL.md` so `store-submission-checklist` gates read `status: "fail"` (not an absent blocker field) and leave `unmeasured` items unmeasured.
- Updated `skills/parallel-game-producer-getting-started/SKILL.md` to name "an unverified lock clash" as the release blocker, matching `README.md` and `parallel-handoffs`, and added an onboarding question for wave length and milestone target.
- Clarified `README.md` on how undecided rows interact with measured failures and listed `engine/lens.spec.json` under Files.

## [1.4.0] - 2026-12-02

### Added

- Rubric `gbf-12-parallel-game-producer` 2.3.0: added the approved `solo-team` rubric profile marking `ledger:2` (independent-role closure verification) not applicable for solo developers with no separate verifier role (`ledger:1` carries the 20-point Ledger pillar, and closed P0 tickets still require a source fix, current passing build verification and valid config state).
- Optional `impact` and `likelihood` fields on risk rows; `engine/plan.mjs --plan` now outputs a ranked `risks` list sorted by impact then likelihood.
- Planner `decision.warnings` when `profile.bands.minCases` exceeds a small census list such as `profile.requiredGates`.
- Tests in `tests/project.test.mjs` covering real `no-pitch` and `["no-pitch", "solo-team"]` projects stamped with `engine/build-pack.mjs`, distinct `fact` ids on deck rows, risk ranking, and `minCases` warnings.

### Changed

- Updated `parallel-game-producer-getting-started` onboarding to skip already-answered questions and name which answers were taken from the first prompt, added `solo-team` guidance, explained how `bands.minCases` affects single-gate milestones, and replaced internal cross-template wording in `HOW-TO-USE.md` and `parallel-game-producer-getting-started`.

### Fixed

- `engine/plan.mjs` now skips `artifacts` and `metrics` entries for lines disabled by `profile.rubricProfile` (such as `pitch:1` and `pitch:2` under `no-pitch`, or `ledger:2` under `solo-team`), so real projects using those profiles stamp cleanly with `engine/build-pack.mjs` without needing omitted evidence files.
- Added `fact` to each `deck` row emitted by `engine/plan.mjs` and updated the `pitch-draft` mapping in `parallel-game-producer-getting-started` to read `factId: slide.fact`.
- Added `unverifiedClash` to the `locks` row fields table in `parallel-game-producer-getting-started`.

## [1.3.0] - 2026-12-02

### Added

- Rubric `gbf-12-parallel-game-producer` 2.2.0: narrowed the `overlapping-lock` release blocker so a lock clash blocks release only when a clashing run failed, timed out or lacks a current passing receipt (`unverifiedClash: true`), while verified overlapping waves score `workstreams:2` below pass without zeroing the grade.
- Stricter risk validation in `engine/plan.mjs` for `release-decision:2`: each risk row now requires a known role in `profile.hoursByRole`, a measurable trigger source (`source` or a known task, gate, ticket or proof reference in `trigger`), a fallback, and a `decision` naming an existing task id or `profile.milestone`.
- Tests in `tests/project.test.mjs` covering verified vs unverified lock clashes, unstamped real-project `--plan` output, risk row validation, and file-named JSON parse errors.

### Changed

- Updated `engine/plan.mjs` so an unstamped real project (`synthetic: false` with no `producerReceipt`) emits `decision.status: "UNSTAMPED"` with stamp instructions instead of an `INVALID` verdict, and updated `parallel-game-producer-getting-started` to map `work-plan` decision items from the stamped grade record.
- Moved the synthetic plan, deck and grade run in `parallel-game-producer-getting-started` right after question 1 so a new owner sees a working grade before answering the rest of the profile questions.
- Updated `README.md` to describe `artifactFiles.<group>.kind` honestly as the declared evidence kind.

### Fixed

- Updated all five domain skills (`milestone-scope`, `parallel-handoffs`, `ledger-reconciliation`, `decision-gates`, `evidence-pitch`), `routines.json`, `PROMPTS.md` and `HOW-TO-USE.md` to use the three-step `plan.mjs --pack` -> `build-pack.mjs --out pack-dir` -> `lens.mjs pack-dir/pack.json` sequence from `templates/12-parallel-game-producer`, and replaced the outdated manual `producerReceipt` note in `parallel-handoffs`.
- Included the file path in JSON read and parse errors printed by `engine/plan.mjs`.

## [1.2.1] - 2026-12-02

### Added

- Mapping table in `parallel-game-producer-getting-started` from `engine/plan.mjs --plan` output to `work-plan` and `pitch-draft` team artifact envelopes.
- Definition of "Lens" in `README.md` under "Words used here".
- Tests in `tests/project.test.mjs` covering `rubricProfile: "no-pitch"` without pitch data, `artifactFiles.<group>.kind` validation, and symlink invocation of `engine/plan.mjs`.

### Changed

- Replaced manual SHA-256 hashing instructions in `HOW-TO-USE.md` and `parallel-game-producer-getting-started` with the two-step `engine/plan.mjs --pack` plus `engine/build-pack.mjs <pack.json> --out <dir>` stamp-mode workflow.
- Split compound onboarding questions in `parallel-game-producer-getting-started`, added "skip already answered questions" and suggested starting bands, and asked about `no-pitch` before pitch questions.
- Removed unused `reviewWindow` from `fixtures/project.json` and marked `genre` as informational in `README.md`.

### Fixed

- `engine/plan.mjs` now skips pitch topics, facts, slides and deck review when `rubricProfile` disables `pitch:1` and `pitch:2` (`no-pitch`), instead of throwing "Choose the required pitch topics".
- `engine/plan.mjs` now reads `artifactFiles.<group>.kind` when present instead of always stamping the rubric's expected kind, and compares real paths so symlinked invocations execute.
- Aligned `HOW-TO-USE.md` onboarding order with `parallel-game-producer-getting-started` and clarified the invalid ledger row error message.

## [1.2.0] - 2026-12-01

### Added

- Rubric `gbf-12-parallel-game-producer` 2.1.0 with the approved `no-pitch` profile for milestone-only reviews and per-line level 1 to 3 anchors.
- Optional `run.hoursSpent` support in `engine/plan.mjs`, so `milestone:2` grades actual hours spent per role and wave when recorded and falls back to task estimates otherwise.
- Exact band fixtures (levels 0 to 3) for every line in `engine/lens.spec.json`, covering all 40 rubric conditions.
- `profile.bands.minCases: 2` in the synthetic worked example (with a second verified closure and second owned risk), plus getting-started guidance on setting `minCases`.
- Portable credit, no-dash and no-local-path text checks in `tests/test-lens-contract.mjs`, and tests for `hoursSpent` and `minCases` in `tests/project.test.mjs`.

### Changed

- Wired `cohort-report`, `store-submission-checklist` and shared memory read topics into `decision-gates` and `template.json`, and aligned `pitch-draft` reader lists across `README.md`, `HOW-TO-USE.md` and the pipeline guide to include Studio Director (29).

### Fixed

- Removed remaining "or role" lock wording in `skills/parallel-handoffs/SKILL.md` and `engine/lens.spec.json`.
- Corrected `milestone-scope` capacity wording and `tracker-export` missing-input wording to match what `engine/plan.mjs` actually computes.

## [1.1.0] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- `engine/plan.mjs`: a role is no longer an exclusive lock. Two tasks for one role share a wave while their hours fit `profile.hoursByRole`; otherwise the second moves to a later wave. Lock conflicts now come only from named locks.
- A missing field is named in the planner's error.
- Getting-started questions 1, 2 and 10 are split into single questions.
- The team table marks `tracker-export` optional, and Quick start opens with the planner.
- Three places in the README and the handoffs skill still called a role a lock. They now match the planner.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Parallel Game Producer and Pitch Architect: Plan parallel work against actual capacity, reconcile ticket rows and turn verified project evidence into a local pitch deck draft.
- Rewritten from scratch with a dependency planner (engine/plan.mjs); replaces a held-back version.
- Rubric `gbf-12-parallel-game-producer` 2.0.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Team spec 1.0.0: produces `work-plan` 1.0.0, `pitch-draft` 1.0.0, `grade-record` 1.0.0; reads `tracker-export`, `grade-record`, `ticket-draft`, `cohort-report`, `store-submission-checklist`.
- Shared memory: reads `decisions`, `incidents`, `entitlements`, `balance`, `regions`, `releases`; writes `decisions`, `releases`.
