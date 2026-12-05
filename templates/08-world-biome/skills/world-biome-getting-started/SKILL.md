---
name: world-biome-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first World and Biome grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Procedural Game World and Biome Architect: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: one seed and a top-down screenshot or map export of the world it makes, plus your engine. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Skip any question the first prompt already answered, and say which answers you took from it. Write each answer into `profile.json` under the key named in the question. Never fill in a threshold the owner did not give. A missing key leaves its line unmeasured (U). If the owner approves more than one not-applicable profile below, combine them as a JSON array in `rubricProfile` (for example `["no-cover", "no-streaming"]`) instead of overwriting earlier choices.

1. Which game are we reviewing?
2. Which engine does it use?
3. How are its worlds generated?
4. Which commit was the build we are grading made from? Write it as `gitSha` in `profile.json`, beside the thresholds.
5. Which commit does the running build report? Write it as `liveSha`. If the build has no live deployment yet, use the same commit for both `gitSha` and `liveSha` and add a short `note` field explaining that it is a local build; runtime streaming and live trace checks stay U until a running build is captured.
6. How many known seeds must be exported on this build? Write it as `knownSeedsMin` (suggested starting value to confirm, never a default: 3), and record the seed values in your notes.
7. How many held-out seeds (seeds nobody tuned against) must be run? Write it as `heldOutSeedsMin` (suggested starting value to confirm: 1).
8. Across all exported seeds, how many distinct world layouts must the generator produce so different seeds do not collapse into identical worlds? Write it as `minDistinctLayouts` (suggested starting value to confirm: 2, or equal to `knownSeedsMin`).
9. Which pairwise layout similarity metric will you use to compare two seeds on a 0 to 1 scale (for example Jaccard similarity over region graphs or biome/tile histograms)? Keep the chosen metric in your notes.
10. What is the highest pairwise layout similarity allowed between any two different seeds under that metric (from 0 to 1, so near-duplicate worlds are caught)? Write it as `maxLayoutSimilarity` (suggested starting value to confirm: 0.8).
11. Which biomes or regions must every world contain? Write the list of ids as `requiredBiomes` in `profile.json`. If Environment Design (11) wrote a `layout-brief` (`producer.id` is `gbf-11-environment-design`), offer its `space` list to confirm.
12. What counts as a biome gap in this game (for example missing biome adjacency, broken transition width, or a region below a minimum area)? Keep the definition in your notes for layout checks.
13. How many biome gaps are allowed across the inspected worlds? Write it as `biomeGapsMax` (suggested starting value to confirm: 0).
14. Does this game have combat cover or sightline gameplay? If no, ask the owner up front to approve `no-cover` in `rubricProfile` (add it to the array if another profile is already approved) so `layout:2` is marked N/A and skip questions 15 and 16.
15. What counts as a cover or sightline gap in this game (for example an exposed lane length or missing cover spacing)? Keep the definition in your notes for layout checks.
16. How many cover or sightline gaps are allowed? Write it as `coverGapsMax` (suggested starting value to confirm: 0).
17. What counts as a walkable route in this game (for example player capsule radius, jump height, or navmesh link rules)? Keep the definition in your notes for traversal checks.
18. How many unwalkable traps (places a player can enter and not leave) are allowed? Write it as `unwalkableTrapsMax` (suggested starting value to confirm: 0). Required objectives, spawns and exits must always remain reachable (`unreachableRequired` must be 0).
19. Does the game stream chunks during play? If no (single-load world), ask the owner up front to approve `no-streaming` in `rubricProfile` (combine with any earlier approved profile as a JSON array, such as `["no-cover", "no-streaming"]`) so `traversal:2` is marked N/A and skip questions 20 and 21.
20. What is the main-thread chunk streaming hitch budget in milliseconds (the frame-time spike on the main thread when a chunk streams in, not background async load time)? Write it as `streamBudgetMsMax` (suggested starting value to confirm: 16 ms for 60 fps or 33 ms for 30 fps).
21. How many chunk-streaming samples must a trace contain to earn level 4 on streaming (must be at least 3 so p95 is meaningful; 3 to `minStreamSamples - 1` within budget earn level 3)? Write it as `minStreamSamples` (suggested starting value to confirm: 20).
22. Does the game place combat or hostile encounters? If no (exploration, puzzle or sandbox world), ask the owner up front to approve `no-encounters` in `rubricProfile` (combine with any earlier approved profiles as a JSON array) so `encounters:1` and `encounters:2` are marked N/A and skip questions 23 to 27.
23. In what unit do you count encounter density per region (for example encounters per region or per minute of travel)? Keep the unit in your notes.
24. Are there peaceful hubs or safe zones that intentionally have zero encounters? Keep any excluded safe-zone ids in your notes.
25. What is the lowest acceptable encounter density per region, in that unit? Write it as `densityLow` (use 0 if peaceful regions are included in `densityByRegion`).
26. What is the highest acceptable encounter density per region, in that unit? Write it as `densityHigh` (it must be at least `densityLow`).
27. How many unfair spawns (for example an inescapable trap encounter) are allowed? Write it as `unfairSpawnsMax` (suggested starting value to confirm: 0).
28. How many spawns overlapping solid geometry are allowed? Write it as `solidOverlapMax` (suggested starting value to confirm: 0). Spawns outside world bounds always block release (`outOfBoundsSpawns` must be 0).
29. Who reviews the local finding drafts?
30. Where should the local drafts be saved?

## 2. Collect the evidence

The evidence skills fill one file per metric group. `node engine/build-pack.mjs --groups` prints the same list. See `fixtures/example-intake/` (bundled in `world-biome-lens-engine` and in the repo) for a labelled synthetic intake folder.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `gitSha`, `liveSha`, optional `rubricProfile`) |
| `seed.json` | `seeded-world-repeatability-check` | `seed:1`, `seed:2` |
| `layout.json` | `traversal-and-cover-audit` | `layout:1`, `layout:2` |
| `traversal.json` | `traversal-and-cover-audit` | `traversal:1`, `traversal:2` |
| `encounters.json` | `encounter-placement-and-world-safety` | `encounters:1`, `encounters:2` |
| `safety.json` | `encounter-placement-and-world-safety` | `safety:1` |
| `bounds.json` | `encounter-placement-and-world-safety` | `safety:2` |

Every group file also carries `measuredCases`: how many real observations its numbers rest on. It must be 1 or more, or the group reads U. Because a group JSON file holds static numbers, `traversal.json`, `encounters.json` and `bounds.json` must also name a trace file stored under `traces/` in their `"artifact"` field so trace lines do not read U. Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them from the `world-biome-lens-engine` skill and its parts first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

## 4. Report in plain English

Lead with verdict, grade and coverage. Name any approved `rubricProfile` used. List U lines as not measured yet with the capture that would measure them. One local ticket draft per measured finding.

Stop and ask the owner when a threshold is missing, when a file you need does not exist, or when the evidence came from a different build than the one being graded.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `layout-brief` (optional, ^1.0.0) | 11 Environment | `.grokbot-team/artifacts/layout-brief/` | Continue without it. Start the report with "ASSUMPTION: no layout-brief available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `evidence-pack` 1.0.0 | JSON evidence pack plus a local manifest | `.grokbot-team/artifacts/evidence-pack/` | this template's own lens |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `layout-brief` 1.0.0 | JSON layout brief | `.grokbot-team/artifacts/layout-brief/` | 03 Prop and Rig, 15 Server Fairness |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-08-world-biome` and `0.8.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
