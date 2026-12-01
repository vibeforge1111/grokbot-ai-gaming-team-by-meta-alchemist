---
name: splat-cleaner-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values and optional no-proxy rubric profile, and run the first Gaussian Splat Cleaner grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Gaussian Splat Cleaner: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Write each answer into `profile.json` under the key named in the question. Never fill in a threshold the owner did not give. A missing key leaves its line unmeasured (U).

1. Which game or scene are we reviewing?
2. Which source capture file is it, and what is its SHA-256 hash before cleanup? Write the 64-character hex digest as `sourceSha256`. This bot never writes to the source capture; any overwrite triggers the `source-overwrite` release blocker (BLOCKED, grade 0).
3. Which commit is the cleaned capture stored under? Write it as `gitSha` in `profile.json`, beside the thresholds.
4. Which commit is the build that loads the capture? Write it as `liveSha`. If no build loads it yet, use the commit that holds the cleaned file and say so in the report.
5. What k-nearest-neighbor parameters define a floater outlier here (for example k = 4 neighbors and multiplier = 2 standard deviations)? Write `floaterK` and `floaterMult` into `profile.json`.
6. How many floaters or outliers may remain after cleanup? Write it as `floatersLeftMax`. Use 0 for none.
7. What minimum held-out camera view fidelity score (for example PSNR in dB or SSIM) must the cleaned splat keep so aggressive pruning does not damage good surfaces? Write it as `fidelityMin`.
8. How many seam or surface breaks may remain? Write it as `seamBreaksMax`.
9. What is the splat count budget for the cleaned file? Write it as `splatCountMax`.
10. What is the memory budget, in megabytes, for the loaded splat asset? Write it as `memoryMbMax`.
11. What is the target-device 95th-percentile viewer frame time budget, in milliseconds (for example 16.6 for 60 fps)? Write it as `frameBudgetMs`.
12. Is a walkable collision proxy or nav mesh required for this capture? If this is a non-walkable backdrop, select the approved `"rubricProfile": "no-proxy"` (marks `navigation:1` and `navigation:2` N/A so the remaining 8 lines score cleanly) and skip questions 13 and 14. Note: when `navigation.json` is omitted, place the cleaner's log under `traces/` in the intake folder so `build-pack.mjs` has a trace artifact for the producer receipt.
13. How many walkable holes may the proxy have? Write it as `holesMax`.
14. What minimum share of proxy walk tests must pass (for example 0.95 for 95%)? Write it as `walkPassShareMin`.
15. Who reviews the local finding drafts?
16. Where should the local drafts be saved?

Read `profile.json` and any selected `rubricProfile` back to the owner before moving on.

## 2. Collect the evidence

The evidence skills fill one file per metric group. `node engine/build-pack.mjs --groups` prints the same list.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `sourceSha256`, `rubricProfile`, `gitSha`, `liveSha`) |
| `cleanup.json` | `floater-and-seam-cleanup-review` | `cleanup:1`, `cleanup:2` |
| `continuity.json` | `floater-and-seam-cleanup-review` | `continuity:1`, `continuity:2` |
| `budget.json` | `splat-proxy-and-budget-check` | `budget:1`, `budget:2` |
| `navigation.json` | `splat-proxy-and-budget-check` | `navigation:1`, `navigation:2` (omit under `no-proxy`) |
| `safety.json` | `splat-source-safety-and-identity` | `safety:1`, `safety:2` |
| `traces/<cleaner-log>` | owner's cleaner tool | required trace artifact when `navigation.json` is omitted under `no-proxy` |

Every group file also carries `measuredCases`: how many real observations its numbers rest on. It must be 1 or more, or the group reads U. Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them from the `splat-cleaner-lens-engine` skill first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

You can inspect `fixtures/example-intake/` (a labelled synthetic intake folder including `traces/cleaner-log.txt`) to see the exact file shapes before building your own.

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

## 4. Report in plain English

Lead with verdict, grade, coverage and any `rubricProfile` used. Call out any active release blocker first (`source-overwrite` or `pii-leak` sets verdict to BLOCKED and grade to 0). List U lines as not measured yet with the capture that would measure them. Write one local ticket draft per measured finding.

## Stop when

- A threshold or `sourceSha256` is missing, a file you need does not exist, or the evidence came from a different build than the one being graded. Stop and ask the owner.
- Any release blocker triggers (`sourceOverwrites > 0` or `piiLeaks > 0`). Report BLOCKED with the evidence ids and stop.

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
| `change-list` 1.0.0 | JSON change list | `.grokbot-team/artifacts/change-list/` | 06 Economy, 10 Trailer, 20 Patch Notes |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-16-gaussian-splat-cleaner` and `0.3.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
