# Changelog

All notable changes to 2D Game Sprite Atlas & Hitbox Packer (`gbf-17-sprite-hitbox-packer`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See [docs/VERSIONING.md](../../docs/VERSIONING.md) for what each kind of change bumps.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## [Unreleased]

## [1.6.4] - 2026-12-05

### Changed

- Option A in `HOW-TO-USE.md` now links the published Grok Bot listing, https://x.ai/bot/egFVc_N9vg-v_XBd2sq03, in place of "Share link coming soon". `template.json` carries it as `install.grokBotShareLink`, with `shareLinkStatus` "live", and the README's Setup line and the catalog lead with it.

## [1.6.3] - 2026-12-05

### Changed

- The template is now called "2D Game Sprite Atlas & Hitbox Packer" (it was "2D Sprite Atlas & Hitbox Packer"), so the name says it is for games and carries the words people search for. The folder, the skill names and the rubric are unchanged.
- The one-line summary and the bot profile's description speak to game makers in game terms: "Pack your game's sprites into atlases with your own tools, then check icon readability, item silhouettes, hitboxes, palettes and download size on your target devices."
- The getting-started skill has a "Send this first" step: right after the sample grade, the bot says in one line what to send to start the first real job (a folder or zip of your sprites (or one sprite sheet), plus your target screen size). `template.json` carries that line as `firstSend`.

## [1.6.2] - 2026-12-05

### Changed

- Every memory fact is at most 500 characters, the most Grok Bot keeps in one fact (a longer one was refused). Longer facts, including the generated TEAM fact, are split at sentence ends; each later fact says which fact it continues, for example "ONBOARDING (continued):" or "TEAM (continued):". The words are unchanged.
- `HOW-TO-USE.md` Option B says Grok Bot keeps skills in the skill library that all your bots share, and to paste each `SKILL.md` whole, including the `---` block at the top. It and the README's Start here say the facts in `MEMORY.md` can go in one message ("Remember each bullet as its own fact for this project, word for word, without the word in brackets."); in a Grok Bot test that saved 16 of 16 Game Feel facts word for word.

## [1.6.1] - 2026-12-05

### Changed

- The getting-started skill opens with "The first session": tell the owner how many questions there are, that "I'm not sure" is a fine answer, and that the session ends with the answers and a capture list, before the first real grade. In a chat that cannot run programs or write files, the bot says so first, gives the answers as one JSON block, and records NOT_RUN instead of estimating a grade.
- The engine skills say a full copy of the kit already has the engine files, so a coding tool checks they are there instead of writing them again, and runs every command from the folder that holds `engine/`. The ENGINE memory fact, where there is one, says the same.
- The TEAM memory fact says the `.grokbot-team/` folders do not exist on a first run, which is normal, and that no subject ids are written until the owner sets `GROKBOT_TEAM_SALT`.
- `MEMORY.md` says what the word in brackets means and that a coding tool can read the file itself.

## [1.6.0] - 2026-12-04

### Added

- `sprite-hitbox-packer-lens-engine-part-2` and `sprite-hitbox-packer-lens-engine-part-3`: the files bundled with `sprite-hitbox-packer-lens-engine` are now split across 3 skills, so every `SKILL.md` stays under 64 KB and fits one paste. Each part carries whole files and names the skill it belongs to. Save them together with `sprite-hitbox-packer-lens-engine`.

### Changed

- The getting-started skill, README, HOW-TO-USE and install order name the engine parts. Paste or save them right after the engine skill they belong to.

## [1.5.0] - 2026-12-02

### Added

- Rubric `gbf-17-sprite-hitbox-packer` 1.8.0: removed the full-product `axes` constraint on `icons:2` `atlasMatrix` so `profile.cases.atlasMatrix` lists only the shipped `(device, sizePx, filter, mip)` combinations, paired with `engine/check-intake.mjs` to check axis membership and uniqueness on every build.
- Captured colour checks on `reward-art:2` `tierSeparation`: receipt rows now record `drawnFirst` and `drawnSecond` sampled from the build capture, verifying each stays within `profile.maxTierPaletteDeltaE` of its approved reference and deriving separation (`distance > 0` and `>= profile.minTierDeltaE`) from the drawn colours.
- GPU block compression guidance (4x4 ASTC, ETC2 and BC block-aligned padding) in `sprite-atlas-packer`.
- Tests in `tests/test-build-pack.mjs` covering `engine/check-intake.mjs` axis/uniqueness validation, non-full-product shipped atlas matrices, and drawn-colour drift and collapse in `tierSeparation`.

### Changed

- Moved `icons.devices covers P.devices` (`icons:1`) and `heightLayer.reproCases >= P.minHeightReproCases` (`hit-shape:2`) from tier `u` to tier `d` so partial coverage scores level 2 without hiding measured failures behind U.
- Updated `fixtures/example-intake/` and `fixtures/good-pack.json` to use 18 shipped atlas combinations (`nearest` at mip 0 for pixel art, `linear` at mips 0 and 1 for smooth UI) and sampled `drawnFirst`/`drawnSecond` colours in `tierSeparation`.
- Split stacked onboarding questions in `sprite-hitbox-packer-getting-started` into one numbered question per item and added explicit questions to approve `profile.cases.atlasMatrix`, `profile.cases.frameColliders` and `profile.cases.tierSeparation` before capture.
- Removed rubric and growth-check ids from the plain-language intro paragraph in `README.md`.

## [1.4.0] - 2026-12-02

### Added

- Rubric `gbf-17-sprite-hitbox-packer` 1.7.0: added icon foreground-to-background contrast check (`contrastMin(icons.contrastPairs) >= profile.minIconContrast`) to `icons:1`; added a level-0 collapse check on `reward-art:2` when two distinct tier references are identical in normal or simulated colour vision; added range guards on the `atlas-packing` (`0 < occupancy <= 1`, `paddingPx >= 0`) and `atlas-limits` (`maxSidePx > 0`, `decodedBytesPerScene > 0`) growth checks.
- Producer test `tests/test-build-pack.mjs` covering the `fixtures/example-intake` build-and-grade round trip, refusal when an evidence file is removed, and growth-check range guards.
- Realistic synthetic sample rows (5 to 6 rows each) in the `fixtures/example-intake/` capture and trace files.

### Changed

- Changed missing device coverage on `icons:1` (`icons.devices covers P.devices`) and too few height-layer repro cases on `hit-shape:2` (`heightLayer.reproCases >= P.minHeightReproCases`) so incomplete captures read U instead of scoring level 2 with a ticket.
- Updated `template.json`, `README.md`, `HOW-TO-USE.md`, `recipe.json`, `sprite-hitbox-packer-getting-started` and the pipeline guide to say "icon readability, item art silhouettes" instead of claiming general sprite silhouettes across all profiles.
- Clarified `sprite-hitbox-packer-getting-started` to skip already-answered questions and name which answers came from the first prompt, note who judges `reward-art:1`, and note that `fixtures/example-intake/` is available in the repository folder while chat-only installs use `build-pack.mjs --groups`.
- Removed kit-authoring rules from the `HOUSE RULES` memory fact in `MEMORY.md` and `recipe.json`.

### Fixed

- Added `minTierCvdDeltaE` and colour-vision separation guidance to Pitfalls and "What you hand back" in `sprite-palette-and-readability-checker`.

## [1.3.0] - 2026-12-02

### Added

- Rubric `gbf-17-sprite-hitbox-packer` 1.6.0: added automated colour-vision safety check `cvdMinDeltaE(tierPalette.references) >= profile.minTierCvdDeltaE` on `reward-art:2`, plus level-2 intermediate bands on `install-icons:2` (partial icon set vs none present) and `texture-weight:1` (between `maxTextureBytesPerScene` and `hardMaxTextureBytesPerScene`, with a tier-u range guard on non-positive bytes).
- Shipped `fixtures/example-intake/` (synthetic `profile.json`, group files, `case-receipts.json`, `judgements.json`, and labelled synthetic evidence files) so newcomers can run `engine/build-pack.mjs` end to end before gathering their own build evidence.

### Changed

- Added `"Use when ..."` trigger phrasing to `sprite-atlas-packer`, `sprite-hit-shape-checker` and `sprite-palette-and-readability-checker`, and reworded `sprite-atlas-packer` step 2 to read occupancy from the owner's packing tool export rather than telling the agent to pack.
- Split the stacked item-art and colour-tier question in `sprite-hitbox-packer-getting-started` into two single-question turns, and aligned `packing` and `atlasDims` artifact kinds (`static`) with `engine/build-pack.mjs`.
- Replaced `"your-game-profile@1.0.0"` in `RUBRIC.json` and `RUBRIC.md` with `"owner-configured (pack.profile)"`.

### Fixed

- Capitalized `. A pack needs status VALID` in `MEMORY.md` and `recipe.json`.

## [1.2.0] - 2026-12-02

### Added

- Rubric `gbf-17-sprite-hitbox-packer` 1.5.0: tied `tierSeparation` receipt rows to approved `case.first` and `case.second` tier reference colours; added required `caller` (consuming gameplay function) and frame-local box geometry (`boxX`, `boxY`, `boxW`, `boxH`) to `frameColliders`; added tier-u range guards on count metrics (`bleedPixels`, `minDisplayedPx`, `bleedFailures`, `resolvedAndDecoded`, `decoded`, `resolvedByDeclaredModel`).
- Negative fixture cases for wrong tier colour, wrong gameplay caller, wrong collider box geometry, and every tier-u range guard.
- All three tier pairs (`common-rare`, `common-epic`, `rare-epic`) in the synthetic worked example's `tierSeparation` cases and receipts.
- Suggested owner starting values in `sprite-hitbox-packer-getting-started` and guidance on listing only captured devices and setting `liveSha` when no live deployment exists.

### Changed

- Updated `sprite-atlas-packer` step 7 and hand-back section to include optional `rotated`, `trim` and `sourceSize` alongside `frame`, `atlas`, `rect`, `pivot` and `boxes` in `atlas-manifest`.
- Updated `sprite-hitbox-packer-getting-started`, `MEMORY.md`, `README.md` and `HOW-TO-USE.md` to document building real packs via `node engine/build-pack.mjs <intake-folder> --out pack-dir` (including `case-receipts.json` and `judgements.json`) and explain level-0 caps.
- Aligned `Takes from` in `template.json` and `HOW-TO-USE.md` to include optional `feel-findings` (01) and `fairness-findings` (15).

### Fixed

- Renamed leftover pre-rename artifact ids `art-rarity` and `art-elevation` in `fixtures/good-pack.json` to `art-tierPalette` and `art-heightLayer`.
- Explained P0 ("open release-stopping bug") in `RUBRIC.json` and `RUBRIC.md`.

## [1.1.0] - 2026-12-01

### Added

- Rubric `gbf-17-sprite-hitbox-packer` 1.4.0 with `no-item-art` approved profile (for games without item or collectible art), `profile.minHeightReproCases` for `hit-shape:2`, and per-line level 0 to 4 anchors matching engine tiers.
- Growth check `atlas-limits` checking `atlasDims.maxSidePx` against `profile.maxAtlasSidePx` and `atlasDims.decodedBytesPerScene` against `profile.maxDecodedBytesPerScene`.
- Negative fixture cases covering every condition in `engine/lens.mjs`.
- `When to stop` and `What you hand back` sections in `sprite-atlas-packer`, `sprite-hit-shape-checker` and `sprite-palette-and-readability-checker`, plus an explicit step in `sprite-atlas-packer` to write the local `atlas-manifest` JSON.

### Changed

- Moved `reward-art:1` (Item art readable) from self-declared counts to a judged line requiring a named judge and capture artifacts in `pack.judgements`.
- Removed the fixed `hitShape.tracedCaller == "gameplay-path"` string condition on `hit-shape:1`, keeping `hitShape.diagnosticsOnly` false and the `receipts.frameColliders` verification.
- Updated `atlas-manifest` format in `template.json` to "JSON frame manifest read from your packer's export (no images)" so it matches the fact that this template does not pack images itself.
- Wired `feel-findings` and `fairness-findings` into `sprite-hit-shape-checker` and updated handoffs in the pipeline guide.
- Shortened the `migration` note in `RUBRIC.json` and explained `install.liveBehindSeparated` in plain words in `README.md`.

## [1.0.2] - 2026-12-01

### Changed

- Vendored lens-kit 1.3.2: a pack the engine refuses exits 1, `--mutations` with no file prints usage, and an open P0 gives BLOCKED with grade 0.
- Start here says what you need before you begin, and the team block no longer lists other templates as a source of evidence packs.

### Fixed

- The EVIDENCE memory fact names the metric groups the engine reads today. It listed names from before a rename, so a bot that followed it built packs whose lines read unmeasured.
- The summary says what is measured: download size, not memory use, and that you pack atlases with your own tools.
- Hands to names the real readers of the atlas manifest: Game Feel, HUD and Store Page.
- Getting-started drops a stacked question that repeated earlier keys.
- Worked example: the atlas matrix covers two mip levels, and the tier colours come from the palette.
- README says what a real pack needs (artifact files, their digests and a producer receipt) and names the kit's pack writer. The old line sent a copied sample pack to an INVALID grade.

## [1.0.1] - 2026-11-26

### Changed

- Vendored lens-kit 1.3.1, which can treat a line as unmeasured when `profile.bands.minCases` is set and the line has fewer observed cases than that number. Templates that do not set `minCases` grade as before.

## [1.0.0] - 2026-11-25

### Added

- First public release of 2D Sprite Atlas & Hitbox Packer: Pack sprites into atlases and check their silhouettes, hitboxes, palettes and memory use on your target devices.
- Rubric `gbf-17-sprite-hitbox-packer` 1.3.0 (100 points, 5 pillars of 20) with a synthetic worked example and negative fixtures.
- Owner-selected not-applicable profiles: `no-height-layer`, `no-item-tiers`, `no-install-icons`, `no-hit-shapes`.
- Team spec 1.0.0: produces `atlas-manifest` 1.0.0, `grade-record` 1.0.0, `ticket-draft` 1.0.0; reads `feel-findings`, `fairness-findings`.
- Shared memory: reads `decisions`, `releases`; writes `decisions`.

### Changed

- Evidence pack names from pre-release copies made genre-neutral: `rewardArt` to `itemArt`; `maxRarityDeltaE` to `maxTierPaletteDeltaE`; `minRewardPx` to `minItemArtPx`; `rarity` to `tierPalette`; `elevation` to `heightLayer`; `damage-path` to `gameplay-path`. Grades are unchanged; rename these fields in older packs.
- Skill `maxrects-extrude-pixel-atlas-packer` from pre-release copies is now `sprite-atlas-packer`.
- Skill `hurt-push-hit-3box-frame-extractor` from pre-release copies is now `sprite-hit-shape-checker`.
- Skill `normal-lit-palette-lut-swapper` from pre-release copies is now `sprite-palette-and-readability-checker`.
