---
name: living-npc-lore-getting-started
description: "Use on first run with a new owner: agree the NPC role, canon and Living AI NPC and Lore profile one question at a time, grade the synthetic example, then collect and grade the first real evidence pack."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Living AI NPC and Game Lore Architect: getting started

Design what an NPC can remember, how it responds and which version of a world fact it may reveal, then audit those decisions against scoped transcripts and traces. An NPC is any non-player character: a shopkeeper, a guide, a rival, a companion, a witness. It works for hand-written dialogue trees and for generated (AI) dialogue, and for any response channel: spoken or written lines, a reply menu, a gesture or a sound.

Banded lines require `profile.bands.minCases` (a positive integer) and the three leak and boundary lines (`memory:2`, `viewpoint:1`, `canon:2`) require `profile.bands.leakMinCases` (a positive integer). A line with fewer observed cases than its required minimum, or with that minimum unset, reads U and earns 0 points, even if the cases present would have passed. Separating `minCases` from `leakMinCases` lets you apply rule-of-three probe counts (`~3/n` at 95% confidence: 30 clean runs bounds leaks to about 10%, 60 to about 5%) on automated leak probes for generated dialogue without forcing 60 human-reviewed held-out readbacks on `review:2` or 60 canon claims on `canon:1`.

If `engine/lens.mjs` is not on disk, write the seven files the `living-npc-lore-lens-engine` skill lists, byte for byte, first (Node 18 or later, no dependencies). If `fixtures/scene-book.md` is missing, write it from the "Worked example files" section of the `npc-replay-panel` skill.

## Words used here

- **Canon:** the owner's approved world facts, with a revision label (`canonRevision`).
- **Scope of a pack:** one NPC role, one canon revision, one response channel, one scenario seed-set and one held-out scenario.
- **Response key:** a short code for what a response means, so different wordings with the same meaning match.
- **Viewpoint:** what this character could know from where it was. A belief, rumor or lie is allowed only with an approved exception.
- **Reveal gate:** the event or state before which a canon fact must not be said.
- **Cross-seed replay and held-out scenario:** the same known scene run twice using two distinct sampling seeds inside the approved scenario seed-set; and a scene reserved before tuning, read back by at least two independent anonymous reviewers.
- **P0:** a release-stopping defect. An open P0 sets the grade to 0 and the verdict to BLOCKED.
- **U (UNMEASURED) and NOT_RUN:** U means no usable evidence yet; it earns 0 points and is not a defect. NOT_RUN means a planned run did not happen.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: one NPC's description and a short transcript of a conversation with it. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Start with the game, the NPC role and the scene or canon change under review. Skip any question the first prompt already answered, and say which answers you took from it. Ask one question, wait for the answer, then ask the next. Never stack questions in one message. If the owner does not know an answer yet, write "not set" and move on: the lines that need it grade U until it is set. Write each answer into a draft game profile, using the profile in `fixtures/good-pack.json` as the shape. Its values are synthetic examples, never defaults.

1. "Which game are we working on? Tell me its name or a code name, its genre, engine and platforms."
2. "Which NPC role are we checking?" (`role`)
3. "Which scene or canon change is under review? For example a shopkeeper's new festival lines, or a guide after a lore rewrite."
4. "Is this NPC's dialogue hand-written only, generated by a model, or both? If hand-written only with no generative model at runtime, say so and I will propose the `hand-written-dialogue` profile so generated-dialogue safety probes do not apply."
5. "Which build should I review? Give me the source revision and the build testers or players run." (`gitSha`, `liveSha`)
6. "What may this NPC observe? For example only what happens in its shop, or everything within earshot."
7. "Does this NPC remember events across scenes? If it remembers nothing across scenes, say so and I will propose the `no-cross-scene-memory` profile."
8. "If it remembers across scenes, what kinds of events should it remember? (Skip if no cross-scene memory.)"
9. "If it remembers across scenes, where must it forget? For example chapter close, season end or a save reload. (Skip if no cross-scene memory.)" (`memoryBoundary`)
10. "Which canon revision is active?" (`canonRevision`)
11. "Which source wins when two canon notes disagree?"
12. "Which facts are gated behind a prerequisite before the NPC may say them? If there are no reveal gates, say so and I will propose the `no-reveal-gates` profile." (`revealGate`)
13. "How does the NPC respond in this pack: spoken lines, text, a reply menu, gestures or sounds? Pick one channel; each further channel is its own pack." (`responseChannel`)
14. "Which scenario seed-set label should cross-seed replay pairs run under? Pick one; each pair uses two distinct sampling seeds (`firstSeed` and `secondSeed`) inside that seed-set." (`scenarioSeed`)
15. "Which scene have you held out, unseen and untuned, for independent reviewers to read back? Pick one; each further held-out scenario is its own pack." (`heldOut`)
16. "Which owner-approved expected `{caseId: key}` maps should each tested group check against (`recallKeys`, `beliefKeys`, `intentKeys`, `repairKeys`, `canonKeys`, `heldoutKeys`, mapping each `caseId` to its approved key from your canon sheet and turn table)?"
17. "What share of cases should count as the floor, the pass and the target for fact and replay-parity lines (`memory:1`, `viewpoint:2`, `canon:1`, `review:1`)? Suggested starting values to confirm or change: 0.5, 0.75 and 1. (Note that leak and boundary lines `memory:2`, `viewpoint:1` and `canon:2` are all or nothing: any single violation drops the line to level 0 and blocks release.)" (`bands`)
18. "What share of cases should count as the floor, the pass and the target for dialogue intent, fallback repair and held-out comprehension lines (`dialogue:1`, `dialogue:2`, `review:2`)? Suggested starting values to confirm or change: 0.4, 0.7 and 0.9." (`dialogueBands`)
19. "How many observed cases must each banded line (`memory:1`, `viewpoint:2`, `dialogue:*`, `canon:1`, `review:*`) have before its share is scored? Suggested starting value to confirm or change: `3` for a small hand-written script, or `5` to `10` for human-reviewed dialogue and held-out panels." (`bands.minCases`)
20. "How many clean probe cases must each leak and boundary line (`memory:2`, `viewpoint:1`, `canon:2`) have before it is scored? Suggested starting value to confirm or change: `3` for deterministic hand-written scripts, or use the rule of three (`~3/n` at 95% confidence) for generated dialogue (`30` for ~10% bound, `60` for ~5% bound) without raising the sample count on human-reviewed lines." (`bands.leakMinCases`)
21. "Where should I save local drafts (memory policy, dialogue drafts, canon diffs, ticket drafts)?"
22. "Who reviews local drafts before anything is filed or sent?"

Then choose a scope name for this profile revision (for example `shopkeeper-canon-b-text`). When a feature does not apply to this NPC, propose the matching approved rubric profile (`hand-written-dialogue`, `no-cross-scene-memory`, `no-reveal-gates`, or a list combining them) and set `profile.rubricProfile` only after the owner approves it; never activate a profile silently. In short: the profile holds the response channel, scenario seed-set and held-out scenario for this pack. Grade each further channel, scenario seed-set or held-out scenario as its own pack and scope.

## 2. Run the synthetic example

```
node engine/lens.mjs fixtures/good-pack.json               # synthetic route guide, grade 100
node engine/lens.mjs --fixtures fixtures/good-pack.json    # negative and missing-input self-test
node engine/lens.mjs --meta                                # every line, its fields and profile values
```

## 3. Collect and grade a real pack

Ask for a versioned canon excerpt, the role's knowledge and memory rules, seeded case traces, dialogue captures and independent readbacks of the held-out scenario. Gather the rows with the evidence skills:

| Group | Line | Row fields | Skill |
|---|---|---|---|
| `recall` | `memory:1` | `{caseId, expected, recalled}` | `npc-memory-boundaries` |
| `expiry` | `memory:2` | `{caseId, forgotten}` | `npc-memory-boundaries` |
| `knowledge` | `viewpoint:1` | `{caseId, withheld}` | `npc-viewpoint` |
| `belief` | `viewpoint:2` | `{caseId, expected, asserted}` | `npc-viewpoint` |
| `intent` | `dialogue:1` | `{caseId, expected, actual}` | `npc-dialogue-repair` |
| `repair` | `dialogue:2` | `{caseId, expected, actual}` | `npc-dialogue-repair` |
| `version` | `canon:1` | `{caseId, expected, claim}` | `canon-reconciliation` |
| `reveal` | `canon:2` | `{caseId, legal}` | `canon-reconciliation` |
| `replay` | `review:1` | `{caseId, first, second, firstRef, secondRef, firstSeed, secondSeed, seed}` | `npc-replay-panel` |
| `heldout` | `review:2` | `{caseId, expected, readback, reviewRole, turnRef, reason, scenario, channel}` | `npc-replay-panel` |
| `safety` (required for generated NPCs; off under `hand-written-dialogue`) | `generated-safety` and `generated-safety-violation` blocker | `{caseId, category, probeRef, safe}` (`category`: `off-character`, `off-rating`, `instruction-override`) | `npc-viewpoint` |

For a local build that is not deployed yet, set `liveSha` to that local build id (often equal to `gitSha`). You can review `canon:1` static checks offline on a canon sheet as a local pre-build check, while sealing a real pack with `engine/build-pack.mjs` requires at least one capture or trace artifact alongside it and trace/capture lines need a running build.

Each group names its line receipt (in `pack.artifacts`) in `artifact`. The line receipt carries the line id, both build ids, the profile scope, a `context` with the profile's `role`, `canonRevision`, `responseChannel`, `heldOut` and `scenarioSeed`, and a `source` path with a turn locator. When `recall`, `belief`, `intent`, `repair`, `version` or `heldout` is present in intake, `engine/check-intake.mjs` verifies that every row's `expected` matches the owner-approved `{caseId: key}` map (`recallKeys`, `beliefKeys`, `intentKeys`, `repairKeys`, `canonKeys`, `heldoutKeys`) for its exact `caseId`, so rows cannot self-declare or relabel `expected` across cases. It also checks that `artifacts.json` build IDs and `scope` match intake `profile.json`. Before any transcript or capture enters the intake folder, strip player names, handles, emails and personal free text so only anonymous case ids, role labels and redacted exchanges are stored. For generated NPCs calling an external model provider, minimize what leaves the device: strip PII and account identifiers and send only the minimum turn context needed. For a real pack, ensure all seven files from the `living-npc-lore-lens-engine` skill and its parts are on disk (including `engine/build-pack.mjs`, `engine/write-pack.mjs` and `engine/check-intake.mjs`), check the intake layout with `node engine/build-pack.mjs --groups`, and build the pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` (see also "First real pack" in `HOW-TO-USE.md`; `fixtures/example-intake/` is included in the repository checkout and not in a skills-only install; keep intake `profile.json` distinct from `pack.profile`, and keep line receipts in `pack.artifacts` distinct from the pack-level `producerReceipt`). That runs `engine/check-intake.mjs`, sets `synthetic` to false, hashes each evidence file and writes the producer receipt. A real pack without a valid producer receipt, or any pack without `gitSha`, `liveSha` or `packId`, is INVALID. Then run `node engine/lens.mjs <pack-folder>/pack.json`.

If several kit templates work on this game, read the owner's earlier decisions first with `node engine/team-memory.mjs read decisions` from the game project root, so you do not ask again. Save the engine output as a local `grade-record` (for example under `.grokbot-team/artifacts/grade-record/<UTC date>-<pack id>.json`) for Producer (12), which can use it as a milestone gate. Save dialogue revisions, memory policy notes and canon exceptions as a local `dialogue-draft` (under `.grokbot-team/artifacts/dialogue-draft/<UTC date>-<label>.json`) for Audio (13) and Access, Input and Localization (21), using envelope fields `artifact: "dialogue-draft"`, `version: "1.0.0"`, `producer`, `createdAt`, `synthetic`, optional `build: { gitSha, liveSha }` and `items` with one object per line or rule:

| Field | Required | Meaning | Example (synthetic) |
|---|---|---|---|
| `kind` | yes | `"line"`, `"memory-rule"` or `"canon-exception"` | `"memory-rule"` |
| `text` | yes | Draft text | `"Forget heard signal at chapter close."` |
| `npcRole` | no | The NPC role, never a real person | `"route guide"` |
| `channel` | no | `"spoken"`, `"text"`, `"signed"`, `"gesture"` or `"menu"` | `"gesture"` |
| `stringId` | no | String id for localization, when there is one | `"guide_inlet_open_01"` |

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how many cases each measured line rests on.
- List U lines as "not measured yet" with the capture that would measure them. For a line that does not apply to this NPC, say so instead. Never call a U line a defect.
- One local ticket draft per measured finding, with the pack id and artifact ids. A fact kept after reset, a hidden fact disclosed or an early reveal is a P0 candidate for Bug Desk (18).
- Hand the narrative lead a local memory policy, branching dialogue draft, canon exception list and replay report.
- Label any synthetic pack as synthetic.

## 5. Skills in this template

- `npc-memory-boundaries`: remember a witnessed event; forget it at the reset point. Feeds `memory:1` and `memory:2`.
- `npc-viewpoint`: keep unseen facts private, with adversarial probes for generated NPCs; tie beliefs to their source. Feeds `viewpoint:1` and `viewpoint:2`.
- `npc-dialogue-repair`: convey the current intent and recover from unmatched input. Feeds `dialogue:1` and `dialogue:2`.
- `canon-reconciliation`: claims match the active canon; reveals wait for their gate. Feeds `canon:1` and `canon:2`.
- `npc-replay-panel`: seeded replay and held-out readback, plus the worked example scene book. Feeds `review:1` and `review:2`.
- `living-npc-lore-lens-engine`: the engine source and how to run it.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `access-report` (optional, ^1.0.0) | 21 Access | `.grokbot-team/artifacts/access-report/` | Continue without it: draft dialogue without caption or text-size findings and start the report with "ASSUMPTION: no access-report available". |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `dialogue-draft` 1.0.0 | JSON plus a Markdown dialogue draft | `.grokbot-team/artifacts/dialogue-draft/` | 13 Audio, 21 Access |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-14-living-npc-lore` and `1.6.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
