---
name: shader-alchemist-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first Shader Alchemist grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# WebGPU Game Shader Alchemist: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: one shader (a TSL node graph or a shader file) and a screenshot of how it should look on your target device. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Skip any question the first prompt already answered, and say which answers you took from it. Write each answer into the intake folder's `profile.json` (your game profile, separate from the template root's `bot-profile.json` avatar file) under the key named in the question. Suggested starting values below are only suggestions the owner must confirm or replace; never fill in a threshold the owner did not confirm. A missing key leaves its line unmeasured (U).

1. Which game are we reviewing?
2. Which engine does it use?
3. Which shader or material system does it use (for example TSL, another node graph, or hand-written shaders)?
4. Which commit was the build we are grading made from? Write it as `gitSha` in the intake folder's `profile.json`, beside the thresholds.
5. Which commit does the running build report? Write it as `liveSha`. If there is no live deployment yet, use the commit id for both `gitSha` and `liveSha` and add a `note` saying it is a local build.
6. Does this build ship on one graphics backend, or two or more? If only one backend ships, ask up front: "Do you approve the `single-backend` rubric profile so `parity:1` and `parity:2` read N/A and their 20 points are shared over the other eight lines?" If approved, write `"rubricProfile": "single-backend"`.
7. Which graphics backends must compile cleanly (suggested starting list: `["webgpu", "webgl2"]` for two backends, or `["webgpu"]` for a single-backend build)? Write the list of backend names as `requiredBackends` (used by `compile:1` for every build, and by `parity:1` when two or more backends ship).
8. If two or more backends ship, which image comparison method will you use (suggested starting value: `"flip-mean"` or `"pct-pixels-over-delta"`; perceptual or pixel-share metrics are far less brittle across rasterization backends than single-pixel max-channel diff)? Write it as `parityMethod`.
9. Under `parityMethod`, what is the maximum allowed difference on any unaccepted compared view (suggested starting value: `0.05` for `flip-mean`)? Write it as `parityToleranceMax`.
10. If two or more backends ship, how many compared views may the owner explicitly accept as benign differences before `parity:2` drops below pass (suggested starting value: `1`)? Write it as `acceptedViewsMax`.
11. How long may shader pre-warm take, in milliseconds (suggested starting value: `2000` ms)? Write it as `prewarmMsMax`.
12. What frame-time threshold in milliseconds counts as a first-use shader or PSO compile hitch (suggested starting value: `33.34` ms, twice a 60 Hz frame)? Write it as `hitchMsThreshold`.
13. How many first-use shader or PSO compile hitches above `hitchMsThreshold` are allowed during a scripted pass over every required shader (suggested starting value: `0`)? Write it as `firstUseHitchesMax`.
14. Which target device or GPU tier will you profile shaders on (for example `"mid-range laptop iGPU"` or `"desktop RTX 3060"`)? Write it as `budgetDevice`.
15. Which benchmark scene or worst-case camera view will you profile on (for example `"courtyard-noon"`)? Write it as `budgetScene`.
16. What is the 95th percentile GPU time budget per frame for the passes that use these shaders, in milliseconds (suggested starting value: `2` ms)? Write it as `gpuP95MsMax`.
17. Above what 95th percentile GPU time is the overrun severe (level 0; suggested starting value: `4` ms, twice `gpuP95MsMax`)? Write it as `gpuP95SevereMsMax`.
18. How many GPU frame-time samples are required for a reliable p95 (suggested starting value: `120` frames; at least 100 frames so p95 is not just the slowest frame; fewer than `minGpuSamples` caps `budget:1` at level 2, below pass)? Write it as `minGpuSamples`.
19. What is the memory budget for these shaders and the textures and buffers they allocate, in megabytes (suggested starting value: `256` MB)? Write it as `memoryMbMax`.
20. Above what shader memory figure is the overrun severe (level 0; suggested starting value: `512` MB, twice `memoryMbMax`)? Write it as `memoryMbSevereMax`.
21. How many required variants (feature or quality permutations) must be built (suggested starting value: `4`)? Write it as `requiredVariantsMin`.
22. What is the upper cap on total compiled shader variants to prevent permutation explosion (suggested starting value: `256`)? Write it as `variantsMax`.
23. What is the maximum allowed shader build time, in minutes (suggested starting value: `5`)? Write it as `variantBuildMinutesMax`.
24. Who reviews the local finding drafts?
25. Where should the local drafts be saved?

## 2. Collect the evidence

The evidence skills fill one file per metric group. `node engine/build-pack.mjs --groups` prints the same list.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `gitSha`, `liveSha`, optional `rubricProfile`) |
| `compile.json` | `shader-graph-and-compile-check` | `compile:1`, `compile:2` |
| `variants.json` | `shader-graph-and-compile-check` | `variants:1`, `variants:2` |
| `parity.json` | `cross-backend-shader-parity-gate` | `parity:1`, `parity:2` (omit under `single-backend`) |
| `budget.json` | `gpu-budget-and-memory-check` | `budget:1`, `budget:2` |
| `safety.json` | `shader-safety-and-log-check` | `safety:1`, `safety:2` |

Every group file also carries `measuredCases`: how many real observations its numbers rest on. It must be 1 or more, or the group reads U. Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them (including `engine/check-intake.mjs`) from the `shader-alchemist-lens-engine` skill and its parts first.

```
node engine/lens.mjs fixtures/good-pack.json                           # synthetic worked example
node engine/check-intake.mjs <intake-folder>                           # optional standalone check (also runs automatically inside build-pack.mjs)
node engine/build-pack.mjs <intake-folder> --out <pack-folder>         # runs check-intake.mjs automatically and builds with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                           # your build
```

(In a repo clone, you can also try the synthetic intake folder with `node engine/build-pack.mjs fixtures/example-intake --out <pack-folder>`; a skills-only install does not bundle `fixtures/example-intake/` and builds directly from your own `<intake-folder>`.)

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID. A synthetic intake whose `profile.json` sets `"synthetic": true` keeps `"synthetic": true` on the built pack and grade record.

## 4. Report in plain English

Lead with verdict, grade and coverage. List U lines as not measured yet with the capture that would measure them. One local ticket draft per measured finding.

Stop and ask the owner when a threshold is missing, when a file you need does not exist, or when the evidence came from a different build than the one being graded.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (optional, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Continue with the work that needs no grade. Without a pack there is no grade; record NOT_RUN and say which lines stay unmeasured. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `evidence-pack` 1.0.0 | JSON evidence pack plus a local manifest | `.grokbot-team/artifacts/evidence-pack/` | this template's own lens |
| `grade-record` 1.0.0 | JSON (the engine's grade record inside the team artifact envelope) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-07-shader-alchemist` and `0.8.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
