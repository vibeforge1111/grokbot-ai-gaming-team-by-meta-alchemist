# Changelog

All notable changes to Game Server Fairness & Anti-Cheat Guard (`gbf-15-mcp-anticheat-director`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [2.2.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/Sy2vHcQbuD97wOm8bW-4f, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [2.2.3] - 2026-12-05

### Changed

- The template is now called "Game Server Fairness & Anti-Cheat Guard" (it was "Server Fairness & Anti-Cheat Guard"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "For online games, review whether your server enforces the game's rules fairly against cheats, and compare scene data across engines."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (the one server rule you care about most (for example movement speed or damage) and a log or replay of one match). `template.json` carries that line as `firstSend`.

## [2.2.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [2.2.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [2.2.0] - 2026-12-04

### Added

- `mcp-anticheat-lens-engine-part-2` and `mcp-anticheat-lens-engine-part-3`: the files bundled with `mcp-anticheat-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `mcp-anticheat-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [2.1.0] - 2026-12-02

### Added

- `engine/check-intake.mjs` (embedded in `mcp-anticheat-lens-engine` and run automatically by `engine/build-pack.mjs`) to refuse building any intake where `authority.authorizedLocal` is not `true` before grading starts, plus `tests/test-check-intake.mjs`.
- Swapped-label level-1 receipt fixtures (`cadenceCases#swapped-rate-type` and `parityCases#swapped-input-path`) plus combined under-sized flood + crash and zero-attempt + leak fixtures.

### Changed

- Rubric `gbf-15-mcp-anticheat-director` bumped to 2.1.0: changed `exposure-and-abuse:2` submitted-rate guards and `recovery-and-detection:1` attempt-count guards from U to level 2 so under-sized flood or join tests never hide malformed crashes or reconnect state leaks behind U.
- Clarified in `mcp-anticheat-getting-started`, `server-authority-fairness-audit` and `README.md` that `maxMsgsPerSecond`, `flood.submittedPerSecond` and `flood.peakAcceptedPerSecond` are all per connection (one player), never an aggregate across multiple test clients.
- Updated `cross-editor-scene-parity` to use canonical SHA-256 digests as a fast equality pre-check and compare per-object transforms within owner-approved position and rotation epsilons when converted exports sit on a rounding boundary.

### Fixed

- Removed the stale `handoffs` block from `template.json` so team metadata comes solely from `produces` and `consumes`.

## [2.0.0] - 2026-12-02

### Breaking

- Rubric `gbf-15-mcp-anticheat-director` bumped to 2.0.0: required `flood.submittedPerSecond > maxMsgsPerSecond` and `flood.connectionsSubmittedPerSecond > maxConnectionsPerSecond` on `exposure-and-abuse:2` so tests that never exceeded the rate limit read U instead of passing; required `joins.duplicateJoinsAttempted >= 1` and `joins.reconnectsTested >= 1` on `recovery-and-detection:1` so untested duplicate-join or reconnect paths read U; and split `sceneParity` in the `scene-parity` growth check into `sceneClient` and `sceneServer` so both export artifact ids are verified against `pack.artifacts`.

### Added

- Additional receipt failure fixtures on `authorityCases` (wrong scenario, non-isolated run) and `assistDevices` (wrong expected percentage, negative and over-100 assist strength) plus `scene-parity` fixtures for missing client or server export artifacts.
- Expanded `fixtures/example-intake/traces/art-joins.json` to 10 synthetic duplicate-join and reconnect sample rows.

### Changed

- Updated `mcp-anticheat-getting-started` to skip questions already answered in the first prompt, name `profile.json` destination keys (`game`, `testServer`, `evidenceSource`, `editors`, `coordinates`, `reviewer`), clarify local/staging capture wording, and note that `fixtures/example-intake/` is repository-only.
- Updated `PROMPTS.md` first prompt to ask for `<commit and build id>` instead of `<URL or path>`.
- Added Blender handedness (`right handed`) in `cross-editor-scene-parity`, removed the off-topic Playtest 02 sentence from `README.md`, `HOW-TO-USE.md` and the pipeline guide, and replaced internal condition-tier codes in `README.md` with plain words.

## [1.3.0] - 2026-12-02

### Added

- `action` axis (`profile.cadenceActions`) on `cadenceCases` alongside `rateType` so games can cover multiple rate-limited actions without failing the case matrix check.
- Explicit non-negative and upper-bound range checks on `detection.falsePositives` and `detection.falseNegatives` (including fractional negative inputs such as `-0.1`).
- Synthetic decision rows, flood buckets, detector cohort counts and exported collider/spawn records inside `fixtures/example-intake/traces/*.json` so newcomers can see what real evidence files look like.

### Changed

- Rubric `gbf-15-mcp-anticheat-director` bumped to 1.6.0: aligned `parityCases` `decisionDigest` cap to level 2 so consistent scripted-input drift scores 2 while bot drift still scores 0; replaced the hard-coded two-device minimum on `parity:2` with `len(P.assistDevices)` so single-device games with input assist can pass; updated `exposure-and-abuse:2` level 3 anchor to name connection rate limits; and rewrote the version note in plain words.
- Updated `MEMORY.md` and `recipe.json` memory/routines to reference rubric `v1.6.0` and the producer workflow (`build-pack.mjs` before `lens.mjs`).
- Split stacked onboarding questions in `mcp-anticheat-getting-started` into single questions, added `parityCases` to `server-authority-fairness-audit` Inputs, and removed the inaccurate "visibility" claim from Scene Parity descriptions (visibility filtering is graded on `exposure-and-abuse:1`).

## [1.2.0] - 2026-12-02

### Added

- `rateType` axis (`profile.cadenceRateTypes` covering both `"over-rate"` and `"valid"`) on `cadenceCases` receipts so a server cannot pass `cadence-and-timing:1` without testing legitimate in-rate actions.
- `flood.connectionsAcceptedPerSecond <= P.maxConnectionsPerSecond` on `exposure-and-abuse:2` so connection-flood abuse is measured alongside message floods and malformed packets.
- `parityCases` receipts on `parity:1` verifying 64-hex SHA-256 server decision-log digests for a shared action script across `human`, `bot` and `script` input paths.
- Tier-u range guards across count, rate, rewind and assist conditions (with matching U-expecting fixture cases) so negative or impossible values read U instead of false failures or silent passes.
- Labelled synthetic intake folder at `fixtures/example-intake/` (with `"synthetic": true`, raw traces under `traces/`, and `case-receipts.json`) and realistic sample sizes in `fixtures/good-pack.json`, including the `sample-sceneParity-client-export` and `sample-sceneParity-server-export` artifacts.
- Onboarding questions for `profile.cases.authorityCases`, `profile.cases.cadenceCases`, `profile.cases.parityCases`, and `maxConnectionsPerSecond`, plus plain-word glossary entries (`95% Wilson upper bound`, `gitSha`/`liveSha`, `P0`) in `README.md`.

### Changed

- Rubric `gbf-15-mcp-anticheat-director` bumped to 1.5.0; `scene-parity` growth check validates 64-hex SHA-256 digests (`clientDigests` and `serverDigests`) alongside distinct export ids.
- Updated `template.json` `layout-brief` `whenMissing` text to refer to `sceneParity.json` instead of the removed `profile.cases.sceneParity`.
- Synced `recipe.json` weekly routine text with `PROMPTS.md` (removing the blurred U/N/A wording and restoring release blockers, growth checks and team artifact outputs).
- Clarified in `server-authority-fairness-audit` that `authority.impossibleActions` must equal the number of `authorityCases` rows and defined `actionParity` values as SHA-256 decision-log digests.

## [1.1.0] - 2026-12-01

### Added

- Approved not-applicable rubric profiles `no-bots`, `no-detector`, `no-hidden-info` and `no-sessions` alongside `turn-based` and `no-input-assist`, so online card games, board games and stateless leaderboard games can grade cleanly to PASS 100.
- Dedicated `scene-parity` growth check for cross-editor geometry, rotation and spawn digests, decoupling scene geometry from `exposure-and-abuse:1` hidden-information checks.
- Per-case `cadenceCases` receipts on `cadence-and-timing:1` verifying both over-rate throttling and valid-rate allowance.
- Release blocker `unauthorized-test` on `server-authority:1` setting verdict to BLOCKED and grade to 0 when `authority.authorizedLocal` is false.
- Explicit "What you hand back" and "When to stop" sections in `cross-editor-scene-parity` and `server-authority-fairness-audit`, documenting how to write `fairness-findings` and `enforcement-policy-draft` and how to use optional team inputs.
- Isolated negative and exact-level fixtures covering every condition in the lens (0 untested conditions).

### Changed

- Rubric `gbf-15-mcp-anticheat-director` updated to 1.4.0: `parity:2` and `assistDevices` now check each device's measured assist strength against its own declared `expectedPct` target within `maxAssistDeltaPct` (supporting intentional crossplay designs such as pad 30%, mouse 0%); `recovery-and-detection:2` is renamed to "Automatic detection meets its error budgets" and evaluates both direct count ratios and 95% Wilson upper bounds without redundant `fpRate`/`fnRate` fields; generic level 1 to 3 anchors are replaced with plain line-specific anchors.
- Rewrote lens `why` strings and `server-authority:2` level-4 anchor into genre-neutral wording.

### Fixed

- Fixed duplicate question numbering (`14, 15, 14, 15`) in `mcp-anticheat-getting-started` and moved the profile read-back instruction out of the numbered question list.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- README explains its terms in plain words and states that `exposure-and-abuse:1` reads U for a game with no level geometry.
- Getting-started asks about level geometry, and a stacked question is split.
- The audit skill tells you to write detector rates as the exact division of their counts, because the engine recomputes them.
- Worked example: scene parity uses its own client and server export artifacts.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of Server Fairness & Anti-Cheat Guard: For games with a server, compare scene data across engines and review whether the server enforces your game's rules fairly.
- Rubric `gbf-15-mcp-anticheat-director` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `turn-based`, `no-input-assist`.
- Team spec 1.0.0: produces `fairness-findings` 1.0.0, `enforcement-policy-draft` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `layout-brief`, `tracker-export`, `incident-report`, `support-case-draft`.
- Shared memory: reads `decisions`, `incidents`, `regions`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `triggerParity` to `actionParity`; `wallObscuredSent` to `hiddenStateSent`; `relyOnRadiusOnly` to `relyOnDistanceOnly`; `interest` to `hiddenInfo`; check sybil to multi-account. Grades are unchanged; rename these fields in older packs.
- Skill `cross-engine-mcp-scene-bridge` from pre-release copies is now `cross-editor-scene-parity`.
