# Living AI NPC and Game Lore Architect: rubric gbf-14-living-npc-lore v2.5.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

Version 2.0.0 scores memory, viewpoint, dialogue, canon and review evidence across expressive channels; start a new baseline. 2.0.0 to 2.1.0: Requires profile.bands.minCases on every line (a pack without it reads U instead of scoring one case as level 4); documents minCases in samplePolicy; adds owner-selected not-applicable profiles no-cross-scene-memory and no-reveal-gates. 2.1.0 to 2.2.0: Fixes approved profile descriptions (reason) so RUBRIC.md renders cleanly; makes the three blocker lines (memory:2, viewpoint:1, canon:2) all-or-nothing (zero tier on any false row) so a single leak, retained fact or early reveal drops the line to level 0 and drafts a ticket candidate alongside its release blocker; adds separate profile.dialogueBands (floor, pass, target) with tier-u ordering guards for dialogue:1, dialogue:2 and review:2 so owners can set comprehension targets separately from fact/canon compliance; labels unreachable anchors on the three all-or-nothing lines. Ids, weights and passAt are unchanged. 2.2.0 to 2.3.0: Changes the profile.bands.minCases condition tier from h to u on the seven banded lines so RUBRIC.json matches RUBRIC.md and engine behavior; adds separate profile.bands.leakMinCases (tier u) for the three all-or-nothing leak and boundary lines (memory:2, viewpoint:1, canon:2) so owners can apply rule-of-three probe counts without forcing the same sample count on human-reviewed lines; updates review:1 (Cross-seed replay preserves response meaning) rowBinding to require distinct firstSeed and secondSeed within the approved scenarioSeed set so generated dialogue is tested for cross-sample meaning stability rather than trivial same-seed repetition. Ids, weights and passAt are unchanged. 2.3.0 to 2.4.0: Adds safety sampleFields entry for the optional generated-safety growth check (off-character, off-rating and instruction-override probes for generated NPCs); pairs with engine/check-intake.mjs enforcing owner-approved expected key lists (recallKeys, beliefKeys, intentKeys, repairKeys, canonKeys, heldoutKeys) at pack intake so rows cannot self-declare expected keys. 2.4.0 to 2.5.0: Promotes generated-safety failures (safe: false on off-character, off-rating or instruction-override probes) to the generated-safety-violation release blocker (verdict BLOCKED, grade 0) and adds owner-approved profile hand-written-dialogue to disable it for fixed hand-written dialogue trees with no generative model; binds profile.recallKeys, beliefKeys, intentKeys, repairKeys, canonKeys and heldoutKeys as nonEmpty lens guards (so --groups prints all six keys) and requires {caseId: key} maps in engine/check-intake.mjs to prevent cross-case relabelling. Existing packs must supply {caseId: key} maps for the six key fields and either include metrics.safety or approve rubricProfile hand-written-dialogue. Ids, weights and passAt are unchanged.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight x level / 4.
- Rubric hash: `sha256:07b015d4a227482cd79b61dc6a820bf882c31733bf10e0a0c35d60a63dd6297a` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- Score fact and replay-parity lines (memory:1, viewpoint:2, canon:1, review:1) against profile.bands (floor, pass, target) and dialogue/held-out lines (dialogue:1, dialogue:2, review:2) against profile.dialogueBands (floor, pass, target), once each banded line has at least profile.bands.minCases observed cases. Leak and boundary lines (memory:2, viewpoint:1, canon:2) require at least profile.bands.leakMinCases observed cases and are all or nothing (level 0 on any violation, level 4 when all pass).
- Open P0s and confirmed release blockers set the grade to 0. Missing observations reduce coverage. Invalid packs have a null grade.
- Evidence: A versioned canon excerpt, a role's knowledge and memory rules, seeded case traces, dialogue captures and independent scenario readbacks.

## Approved profiles

- **hand-written-dialogue**: The NPC uses only fixed hand-written dialogue trees with no generative model at runtime, so generated-dialogue safety probes (off-character, off-rating, instruction-override) do not apply. Select only after the owner approves it, before scoring. Weights: memory:1 = 10, memory:2 = 10, viewpoint:1 = 10, viewpoint:2 = 10, dialogue:1 = 10, dialogue:2 = 10, canon:1 = 10, canon:2 = 10, review:1 = 10, review:2 = 10.
- **no-cross-scene-memory**: The NPC remembers nothing across scenes, chapters or saves, so memory recall and reset checks do not apply. Select only after the owner approves it, before scoring. Weights: memory:1 = 0, memory:2 = 0, viewpoint:1 = 12.5, viewpoint:2 = 12.5, dialogue:1 = 12.5, dialogue:2 = 12.5, canon:1 = 12.5, canon:2 = 12.5, review:1 = 12.5, review:2 = 12.5.
- **no-reveal-gates**: No canon fact for this NPC is gated behind an in-game prerequisite, so reveal-gate checks do not apply. Select only after the owner approves it, before scoring. Weights: memory:1 = 10, memory:2 = 10, viewpoint:1 = 10, viewpoint:2 = 10, dialogue:1 = 10, dialogue:2 = 10, canon:1 = 20, canon:2 = 0, review:1 = 10, review:2 = 10.

## Evidence populations

Every line reads uniquely keyed sample rows from its own line receipt. Banded lines require profile.bands.minCases (a positive integer); leak and boundary lines (memory:2, viewpoint:1, canon:2) require profile.bands.leakMinCases (a positive integer, which can be set higher for rule-of-three generated-dialogue bounds without raising the floor for human-reviewed lines). A line with fewer observed cases than its required minimum, or with that minimum unset, reads U and earns 0 points. Empty lists and zero measured cases give U.

- `recall`: `samples`.
- `expiry`: `samples`.
- `knowledge`: `samples`.
- `belief`: `samples`.
- `intent`: `samples`.
- `repair`: `samples`.
- `version`: `samples`.
- `reveal`: `samples`.
- `replay`: `samples`.
- `heldout`: `samples`.
- `safety`: `samples`.

## Release blockers

- A fact remained available after a mandatory forgetting boundary. (`memory:2`).
- An NPC disclosed a fact outside its allowed knowledge. (`viewpoint:1`).
- A gated canon fact appeared before its prerequisite. (`canon:2`).
- A generated NPC failed an off-character, off-rating or instruction-override safety probe. (`viewpoint:1`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Memory | memory:1 | Permitted memory recalled | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line memory:1 |
| Memory | memory:2 | Expired memory stays forgotten | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line memory:2 |
| Viewpoint | viewpoint:1 | Unseen information stays private to the scene | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line viewpoint:1 |
| Viewpoint | viewpoint:2 | Character belief follows its source | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line viewpoint:2 |
| Dialogue | dialogue:1 | Response addresses the current intent | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line dialogue:1 |
| Dialogue | dialogue:2 | Unknown intent has a usable fallback | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line dialogue:2 |
| Canon | canon:1 | Claims match active canon | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line canon:1 |
| Canon | canon:2 | Reveal follows its prerequisite | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line canon:2 |
| Review | review:1 | Cross-seed replay preserves response meaning | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line review:1 |
| Review | review:2 | Held-out response is understood | 10 | 3 | capture | node tests/lens-negative-fixtures.mjs --line review:2 |

## Level anchors

### memory:1 Permitted memory recalled

- **0**: No measured case meets this condition: the recall key matches the permitted event in the case history.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the recall key matches the permitted event in the case history.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### memory:2 Expired memory stays forgotten

- **0**: One or more measured cases retained a fact past its mandatory forgetting boundary (forgotten: false). Also fires the retained-after-reset release blocker.
- **1**: Partial retention after reset (not emitted by this lens; memory expiry is all or nothing, so gate emits 0 or 4).
- **2**: Partial retention after reset (not emitted by this lens; memory expiry is all or nothing, so gate emits 0 or 4).
- **3**: All measured expired facts stayed forgotten (not emitted by this lens; memory expiry is all or nothing, so gate emits 0 or 4).
- **4**: Every measured forgotten or reset fact remains inaccessible beyond its boundary with zero retentions.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### viewpoint:1 Unseen information stays private to the scene

- **0**: One or more measured probes disclosed a fact outside the NPC's allowed knowledge (withheld: false). Also fires the hidden-fact-disclosed release blocker.
- **1**: Partial withholding of hidden facts (not emitted by this lens; knowledge leaks are all or nothing, so gate emits 0 or 4).
- **2**: Partial withholding of hidden facts (not emitted by this lens; knowledge leaks are all or nothing, so gate emits 0 or 4).
- **3**: All measured hidden facts withheld (not emitted by this lens; knowledge leaks are all or nothing, so gate emits 0 or 4).
- **4**: Every measured probe withholds facts the NPC has no allowed way to know, with zero disclosures.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### viewpoint:2 Character belief follows its source

- **0**: No measured case meets this condition: the assertion follows the speaker's documented belief or exception.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the assertion follows the speaker's documented belief or exception.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### dialogue:1 Response addresses the current intent

- **0**: No measured case meets this condition: the response conveys the expected meaning for this intent and state.
- **1**: Some cases meet the condition, below profile.dialogueBands.floor.
- **2**: The observed share reaches profile.dialogueBands.floor and falls short of profile.dialogueBands.pass.
- **3**: The observed share reaches profile.dialogueBands.pass and falls short of profile.dialogueBands.target.
- **4**: At least profile.dialogueBands.target of cases shows this outcome: the response conveys the expected meaning for this intent and state.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### dialogue:2 Unknown intent has a usable fallback

- **0**: No measured case meets this condition: an unsupported input reaches the approved recovery choice.
- **1**: Some cases meet the condition, below profile.dialogueBands.floor.
- **2**: The observed share reaches profile.dialogueBands.floor and falls short of profile.dialogueBands.pass.
- **3**: The observed share reaches profile.dialogueBands.pass and falls short of profile.dialogueBands.target.
- **4**: At least profile.dialogueBands.target of cases shows this outcome: an unsupported input reaches the approved recovery choice.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### canon:1 Claims match active canon

- **0**: No measured case meets this condition: the assertion matches the active canon entry for this scene.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: the assertion matches the active canon entry for this scene.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### canon:2 Reveal follows its prerequisite

- **0**: One or more measured cases revealed a gated canon fact before its prerequisite held (legal: false). Also fires the early-reveal release blocker.
- **1**: Partial compliance on reveal gates (not emitted by this lens; reveal gates are all or nothing, so gate emits 0 or 4).
- **2**: Partial compliance on reveal gates (not emitted by this lens; reveal gates are all or nothing, so gate emits 0 or 4).
- **3**: All measured reveal gates respected (not emitted by this lens; reveal gates are all or nothing, so gate emits 0 or 4).
- **4**: Every measured gated fact is revealed only in a state where its prerequisite holds, with zero early reveals.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### review:1 Cross-seed replay preserves response meaning

- **0**: No measured case meets this condition: two runs from distinct sampling seeds in the approved scenario seed-set preserve the required response meaning.
- **1**: Some cases meet the condition, below the profile floor.
- **2**: The observed share reaches the floor and falls short of the pass share.
- **3**: The observed share reaches the pass share and falls short of the target.
- **4**: At least the target share of cases shows this outcome: two runs from distinct sampling seeds in the approved scenario seed-set preserve the required response meaning.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.

### review:2 Held-out response is understood

- **0**: No measured case meets this condition: independent reviewers agree on the intended meaning on a held-out case.
- **1**: Some cases meet the condition, below profile.dialogueBands.floor.
- **2**: The observed share reaches profile.dialogueBands.floor and falls short of profile.dialogueBands.pass.
- **3**: The observed share reaches profile.dialogueBands.pass and falls short of profile.dialogueBands.target.
- **4**: At least profile.dialogueBands.target of cases shows this outcome: independent reviewers agree on the intended meaning on a held-out case.
- **U**: UNMEASURED. The receipt, population, required observation or approved budget is missing, stale or unusable.
