# Changelog

All notable changes to Multiplayer Netcode and Bot-Swarm Director (`gbf-04-netcode-swarm`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [0.8.5] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/AxSErZzEe08GkVksAZ4On, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [0.8.4] - 2026-12-05

### Changed

- The one-line summary and the bot profile's description speak to game makers in game terms: "Grade prediction, server authority, desync and bot-swarm load for your multiplayer game, then write a local evidence pack and ticket drafts."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a short recording of a match with your network stats on screen, or your server tick rate and the player count you are aiming for). `template.json` carries that line as `firstSend`.

## [0.8.3] - 2026-12-05

### Changed

- The bot profile's avatar shape "circle" is now "blob". Grok Bot refused the old value when staging a listing; the new one is on the list it accepts.

## [0.8.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [0.8.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [0.8.0] - 2026-12-04

### Added

- `netcode-swarm-lens-engine-part-2`, `netcode-swarm-lens-engine-part-3` and `netcode-swarm-lens-engine-part-4`: the files bundled with `netcode-swarm-lens-engine` are now split across 4 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `netcode-swarm-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [0.7.0] - 2026-12-02

### Breaking

- Rubric `gbf-04-netcode-swarm` bumped to 0.6.0: changed `authority:1` unobserved required events from U to level 2 so missing an event type never hides client-decided events or accepted spoofed claims; replaced `prediction.bufferUnderruns` and `profile.bufferUnderrunsMax` with per-minute rates (`prediction.bufferUnderrunsPerMinute` and `profile.bufferUnderrunsPerMinMax`) so capture duration does not skew `prediction:2`; added `prediction.correctionDistanceByProfile` so per-condition p95 values in `profileP95s` are computed and verified from raw samples instead of hand-copied.

### Added

- `engine/check-intake.mjs` (embedded in `netcode-swarm-lens-engine` and run automatically by `engine/build-pack.mjs`) to verify `prediction.profileP95s` and `prediction.correctionDistance` against `prediction.correctionDistanceByProfile`, with `--write` to compute them automatically, plus `tests/test-check-intake.mjs`.

### Changed

- Updated `netcode-swarm-getting-started` with a rollback-specific suggestion for `correctionsPerMinMax` and the per-minute buffer-underrun rate question (`bufferUnderrunsPerMinMax`).
- Updated `HOW-TO-USE.md` to clarify that group files must cite raw trace files under `traces/` in `"artifact"` and to build real packs from an intake folder instead of stamping a ready pack.

### Fixed

- Removed the leftover `identity.json` reference in `netcode-safety-check` and updated the `netcode-swarm-lens-engine` banner to say it writes the engine that computes the grade.

## [0.6.0] - 2026-12-02

### Breaking

- Rubric `gbf-04-netcode-swarm` bumped to 0.5.0: split `authority:1` into observed required events (`eventsObserved`) and client-decided event count (`clientDecidedCount`) so a required event that never occurred in a short trace reads U instead of level 0; replaced `sync.desyncRate` with `sync.stateDisagreements` so the engine computes the rate from `stateDisagreements / stateChecks` and rejects impossible rates; split `severeMultiplier` into three independent keys (`predictionSevereMultiplier`, `soakSevereMultiplier`, `tickSevereMultiplier`); and kept `swarm:1` (server or host simulation tick budget) active under `peer-to-peer` so every active line carries equal 12.5 weight.

### Changed

- Rebuilt `fixtures/example-intake/traces/session-01.csv` as three realistic multi-minute sessions (one per network profile, ~30 seconds between corrections matching 2 corrections/min, `match-result` emitted once at the end of each session) and listed each scanned file in `static/safety-scan-01.txt`.
- Updated `netcode-swarm-getting-started` to skip questions already answered in the first prompt, remove the misleading claim that local server traces stay U when `gitSha` equals `liveSha`, and clarify that `fixtures/example-intake/` is repository-only (with `--groups` and skill JSON examples for chat-only installs).
- Updated `authoritative-prediction-and-interpolation-audit`, `bot-swarm-and-soak-report`, `HOW-TO-USE.md`, and the pipeline guide to match rubric 0.5.0.

## [0.5.0] - 2026-12-02

### Breaking

- Rubric `gbf-04-netcode-swarm` bumped to 0.4.0: replaced hard-coded zero buffer-underrun tolerance on `prediction:2` with profile key `bufferUnderrunsMax`, split `minSamples` into `minCorrectionSamples` (`prediction:1`) and `minTickSamples` (`swarm:1`), and marked `swarm:1` not applicable under the `peer-to-peer` profile.

### Added

- Approved `rollback` rubric profile (`prediction:2` not applicable; `prediction:1` takes 20 points and accepts rollback depth in frames or owner world units).
- Expanded synthetic raw traces (`traces/session-01.csv` with 100 correction rows and `traces/soak-01.log` with 1,000 server tick samples and a 50-minute periodic checksum interval matching 1,000 state checks).

### Changed

- Reworded the rubric version note in plain words (no internal range-guard jargon) and noted `peer-to-peer`'s disabled `client-trusted-valuable` blocker in `RUBRIC.md`.
- Updated `netcode-swarm-getting-started` to offer `rollback` alongside `lockstep`, ask separate questions for `bufferUnderrunsMax`, `minCorrectionSamples` (suggested 100) and `minTickSamples` (suggested 1,000 ticks), and restrict `reviewer` and `draftsDir` to role labels and repo-relative paths.
- Updated `README.md`, `MEMORY.md`, `PROMPTS.md`, `routines.json`, `HOW-TO-USE.md` and the pipeline guide to match the producer workflow, `sync.stateChecks`, and the new profile keys.

## [0.4.0] - 2026-12-02

### Breaking

- Rubric `gbf-04-netcode-swarm` bumped to 0.3.0: moved severity multipliers and minimum sample sizes into the game profile (`severeMultiplier`, `minSamples`, `desyncSevereMax`, `minStateChecks`, `serverTickP99MaxMs`), replaced division in `sync:1` with profile limits so `desyncRateMax: 0` works cleanly for deterministic lockstep, added `prediction.profileP95s` so LAN samples cannot mask poor-network spikes, added `sync.stateChecks` as the sync population, and added a p99 server tick check on `swarm:1`.

### Added

- Tier-u range guards across all ten rubric lines (with matching negative cases expecting U) so negative counts, shares above 1, or `spoofedClaimsRejected > spoofedClaimsTested` read U instead of false failures or false release blockers.
- Labelled synthetic raw evidence files (`traces/session-01.csv`, `traces/soak-01.log`, `static/safety-scan-01.txt`) in `fixtures/example-intake/` cited by each group file, with `"synthetic": true` in `fixtures/example-intake/profile.json`.
- Stop conditions in `skills/netcode-swarm-lens-engine/SKILL.md`.
- Glossary entries for p95, p99 and P0 in `HOW-TO-USE.md`.

### Changed

- Updated `netcode-swarm-getting-started` to ask about each not-applicable `rubricProfile` up front, name every `profile.json` key, give owner-confirmed suggested starting values, document local-build `liveSha` handling, and state `> 0` constraints.
- Updated `authoritative-prediction-and-interpolation-audit` so authority gaps flagged by `fairness-findings` are proposed for `profile.serverOwnedEvents` with owner approval, and updated `netcode-safety-check` so omitting `liveWrites` leaves only `safety:2` U without dropping `safety:1`.
- Switched `swarm.botsFlagged` to the typed boolean check (`true`), and synced `PROMPTS.md` with `routines.json`.

## [0.3.0] - 2026-12-01

### Breaking

- Rubric `gbf-04-netcode-swarm` bumped to 0.2.0: renamed `prediction.errorMs` and `predictionBudgetMs` to `prediction.correctionDistance` (owner world unit) and `predictionErrorMax`, replaced `authorityOwnedMin` with `serverOwnedEvents` and `authority.serverOwnedSeen`, dropped the redundant `identity` metric group from `safety:2`, and expanded `prediction`, `authority`, and `swarm` metrics with correction rate, network profiles, interpolation buffer underruns, spoofed-claim rejection, server tick times, and peak bot connections.
- Renamed `headless-bot-swarm-load-tester` to `bot-swarm-and-soak-report` and `netcode-desync-and-soak-proof` to `netcode-safety-check` so skill names match what each skill does.

### Added

- Not-applicable rubric profiles `lockstep`, `peer-to-peer`, and `no-bot-swarm`, so games without client prediction, authoritative servers, or bot swarms can grade cleanly without permanent U lines.
- Release blockers for client-trusted valuable events (`authority:2`), personal-data leaks (`safety:1`), and live-server writes (`safety:2`), setting verdict to BLOCKED and grade to 0 on any confirmed violation.
- Graded failure tiers and isolated negative and exact-level fixtures covering every condition in the lens.
- Labelled synthetic intake folder at `fixtures/example-intake/` demonstrating real pack assembly with `engine/build-pack.mjs`.

### Changed

- Replaced generic level 1 to 3 anchor text in `RUBRIC.json` and `RUBRIC.md` with plain, line-specific anchors that match the levels the engine emits.
- Added an explicit step in `authoritative-prediction-and-interpolation-audit` explaining how to use optional `fairness-findings` from Server Fairness (15).
- Fixed circular handoff links and removed the inaccurate claim in HOW-TO-USE and the pipeline guide that Server Fairness (15) grades a 04 pack.

## [0.2.0] - 2026-12-01

### Changed

- HOW-TO-USE names each intake file and its fields, says `node engine/build-pack.mjs --groups` lists them, and says a real pack with missing files is refused. The old route of copying the sample pack and setting synthetic to false is gone, because an unstamped real pack grades INVALID.
- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The pack producer is now the kit's shared one. It reads its file list from this template's own lens (`node engine/build-pack.mjs --groups`) and refuses a real pack whose evidence files are missing. The old producer wrote a stand-in file for a missing one, and read Playtest's file list in place of this template's.
- The getting-started skill asks one thing per question, covers every profile key the lens reads and names the key.
- Each evidence skill names every field the lens reads with its unit, its output and a stop condition.
- `netcode-desync-and-soak-proof` promised a desync check its body lacked. Its description and the HOW-TO-USE row now say identity and safety only.
- An unused bot-count question is gone, and questions for `interpolationOvershootMax` and `authorityOwnedMin` are added.
- `desyncRate` has a definition and a denominator.
- MEMORY.md and the memory facts in recipe.json are rebuilt from their source, so the TEAM fact carries the current version.

## [0.1.0] - 2026-11-26

### Added

- Preview release of Multiplayer Netcode and Bot-Swarm Director: Grade prediction, authority, desync, and bot-swarm load for any multiplayer game, then write a local evidence pack and ticket drafts. Not yet held to the release standard; see the README for what it needs before it can ship.
- Rubric `gbf-04-netcode-swarm` 0.1.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Pack producer `engine/build-pack.mjs` that can write artifact bytes and a lens-kit 1.3.1 producer receipt from owner-supplied files.
