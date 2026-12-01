---
name: shader-alchemist-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first Shader Alchemist grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# TSL and WebGPU Shader Alchemist: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Write each answer into `profile.json` under the key named in the question. Never fill in a threshold the owner did not give. A missing key leaves its line unmeasured (U).

1. Which game are we reviewing?
2. Which engine does it use?
3. Which shader or material system does it use (for example TSL, another node graph, or hand-written shaders)?
4. Which commit was the build we are grading made from? Write it as `gitSha` in `profile.json`, beside the thresholds.
5. Which commit does the running build report? Write it as `liveSha`.
6. How many graphics backends must give matching results (for example WebGPU and a WebGL fallback)? Keep the list in your notes and write how many there are as `backendsMin`.
7. If only one backend ships, do you approve the `single-backend` rubric profile? If yes, write `rubricProfile` as `single-backend`: `parity:1` and `parity:2` read N/A and their 20 points are shared over the other eight lines.
8. If two or more backends ship, which comparison method will you use (for example `max-channel-diff` or a perceptual metric)? Write it as `parityMethod`.
9. Under that method, what is the maximum allowed difference between backends on any compared view (for example `0.02`)? Write it as `parityToleranceMax`.
10. How long may shader pre-warm take, in milliseconds? Write it as `prewarmMsMax`.
11. How many first-use shader or PSO compile hitches are allowed during a scripted pass over every required shader (typically `0`)? Write it as `firstUseHitchesMax`.
12. What is the 95th percentile GPU time budget per frame for the passes that use these shaders, in milliseconds? Write it as `gpuP95MsMax`.
13. Above what 95th percentile GPU time is the overrun severe (level 0, for example twice `gpuP95MsMax`)? Write it as `gpuP95SevereMsMax`.
14. How many GPU frame-time samples are needed for full marks (for example `3` or more)? Write it as `minGpuSamples`.
15. What is the memory budget for these shaders and the textures and buffers they allocate, in megabytes? Write it as `memoryMbMax`.
16. Above what shader memory figure is the overrun severe (level 0, for example twice `memoryMbMax`)? Write it as `memoryMbSevereMax`.
17. How many required variants (feature or quality permutations) must be built? Write it as `requiredVariantsMin`.
18. What is the upper cap on total compiled shader variants to prevent permutation explosion? Write it as `variantsMax`.
19. What is the maximum allowed shader build time, in minutes? Write it as `variantBuildMinutesMax`.
20. Who reviews the local finding drafts?
21. Where should the local drafts be saved?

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

If the engine files are not on disk yet, write them from the `shader-alchemist-lens-engine` skill first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs fixtures/example-intake --out <pack-folder>  # try the synthetic intake folder
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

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
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-07-shader-alchemist` and `0.3.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
