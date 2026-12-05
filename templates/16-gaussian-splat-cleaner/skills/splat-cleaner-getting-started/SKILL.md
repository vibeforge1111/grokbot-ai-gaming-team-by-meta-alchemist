---
name: splat-cleaner-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values and optional no-proxy rubric profile, and run the first Gaussian Splat Cleaner for Game Worlds grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Gaussian Splat Cleaner for Game Worlds: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: one Gaussian splat capture (a .splat file) of a scene you want in your game, or screenshots of it. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question, wait for the answer, then ask the next. Skip any question the first prompt already answered, and say which answers you took from it. Write each answer into `profile.json` under the key named in the question. Suggested starting values below are examples the owner must confirm or replace; never fill in a threshold the owner did not approve. A missing key leaves its line unmeasured (U).

1. Which game or scene are we reviewing? Write it as `scene`.
2. Which source capture file is the untouched original? Write a repo-relative path or capture label (never a local machine path) as `sourceCapture`. This bot never writes to the source capture; any overwrite triggers the `source-overwrite` release blocker (BLOCKED, grade 0).
3. What is the 64-character lowercase hexadecimal SHA-256 hash of each untouched source capture file before cleanup? Write the list (one or more 64-hex digests) as `sourceDigests`. Reject any entry that does not match 64 hexadecimal characters (`^[a-f0-9]{64}$`) and ask the owner to recompute it.
4. Is a walkable collision proxy or navigation mesh required for this capture? If this is a non-walkable backdrop, ask the owner to approve setting `"rubricProfile": "no-proxy"` (marks `navigation:1` and `navigation:2` N/A so the remaining 8 lines score cleanly; skip questions 23 through 26). Your viewer budget trace under `traces/` satisfies the producer receipt automatically.
5. Which commit is the cleaned capture stored under? Write it as `gitSha` in `profile.json`.
6. Which commit is the build that loads the capture? Write it as `liveSha`. If no live build loads it yet, use the commit that holds the cleaned file for both `gitSha` and `liveSha` and add a short `note` saying it was captured locally.
7. How many remaining floaters or outliers (counted by an independent inspection pass, not the cleaner itself) are acceptable after cleanup (0 or more; suggested starting point to confirm: `0`)? Write it as `floatersLeftMax`.
8. Above how many remaining floaters should `cleanup:1` drop to level 0 (at least `floatersLeftMax`; suggested starting point to confirm: `5`)? Write it as `floatersSevereMax`.
9. What minimum share of planted synthetic floaters must your cleaner remove on a test copy (between 0 and 1; suggested starting point to confirm: `0.95` for 95 percent)? Write it as `injectedRecallMin`.
10. Which held-out photo fidelity metric do you measure (`"psnr"` in dB or `"ssim"`, 0 to 1; suggested starting point to confirm: `"psnr"`)? Write it as `fidelityMetric`.
11. What minimum held-out camera view fidelity score against held-out ground-truth photos must the cleaned splat keep (greater than 0; suggested starting point to confirm: `26` for PSNR dB or `0.85` for SSIM)? Write it as `fidelityMin`.
12. What is the valid upper bound of that fidelity metric scale (at least `fidelityMin`; suggested starting point to confirm: `1` for SSIM or `100` for PSNR so wrong-unit values read U)? Write it as `fidelityMax`.
13. What maximum mean fidelity drop against the uncleaned pre-cleanup splat on the same held-out views is acceptable before flagging over-cleaning (0 or more; suggested starting point to confirm: `0.5` dB for PSNR or `0.02` for SSIM)? Write it as `fidelityDropMax`.
14. What maximum single-view fidelity drop against the uncleaned pre-cleanup splat on any one held-out view is acceptable (at least `fidelityDropMax`; suggested starting point to confirm: `1.5` dB for PSNR or `0.05` for SSIM)? Write it as `fidelityViewDropMax`.
15. How many held-out camera views are required for full marks on `cleanup:2` (1 or more; suggested starting point to confirm: `8`)? Write it as `minHeldOutViews`.
16. How many seam or surface breaks may remain (0 or more; suggested starting point to confirm: `0`)? Write it as `seamBreaksMax`.
17. Above how many seam breaks should `continuity:1` drop to level 0 (at least `seamBreaksMax`; suggested starting point to confirm: `3`)? Write it as `seamBreaksSevereMax`.
18. What is the splat count budget for the cleaned file (greater than 0; suggested starting point to confirm: `5000000`)? Write it as `splatCountMax`.
19. What is the loaded memory budget, in megabytes, for the cleaned splat asset (greater than 0; suggested starting point to confirm: `256`)? Write it as `memoryMbMax`.
20. What is the target-device 95th-percentile viewer frame production time budget, in milliseconds (greater than 0; suggested starting point to confirm: `16.6` for 60 fps)? Write it as `frameBudgetMs`.
21. What severe-overrun multiplier should drop `budget:1` and `budget:2` to level 0 (1 or greater; suggested starting point to confirm: `1.5`)? Write it as `budgetSevereMultiplier`.
22. How many viewer frame-time samples along a fixed camera path are required for full marks on `budget:2` (1 or more; suggested starting point to confirm: `300` frames so p95 is meaningful)? Write it as `minFrameSamples`.
23. Only if a walkable proxy is in scope: how many walkable holes may the proxy have (0 or more; suggested starting point to confirm: `0`)? Write it as `holesMax`.
24. Only if a walkable proxy is in scope: above how many walkable holes should `navigation:1` drop to level 0 (at least `holesMax`; suggested starting point to confirm: `2`)? Write it as `holesSevereMax`.
25. Only if a walkable proxy is in scope: what minimum share of proxy walk tests must pass (between 0 and 1; suggested starting point to confirm: `0.95` for 95 percent)? Write it as `walkPassShareMin`.
26. Only if a walkable proxy is in scope: below what walk-test pass share should `navigation:2` drop to level 0 (between 0 and `walkPassShareMin`; suggested starting point to confirm: `0.5`)? Write it as `walkPassSevereMin`.
27. Which severity scale should local ticket drafts use (suggested starting point to confirm: `P0` reserved for the two release blockers `source-overwrite` and `pii-leak`, `P1` for non-blocking level 0 and level 1 failures, `P2` for level 2 failures)? Write it as `severityScale`.
28. Which role or team reviews the local finding drafts (use a role or team label, never a personal name)? Write it as `reviewer`.
29. Which repo-relative folder should hold the local drafts (never a local machine path; suggested starting point: `.grokbot-team/drafts/splat-cleaner`)? Write it as `draftsDir`.

Read `profile.json` and any selected `rubricProfile` back to the owner before moving on.

## 2. Collect the evidence

The evidence skills fill one file per metric group. `node engine/build-pack.mjs --groups` prints the same list.

| File | Filled by | Lines it feeds |
|---|---|---|
| `profile.json` | this skill | all (thresholds, `sourceDigests`, `fidelityMetric`, `rubricProfile`, `gitSha`, `liveSha`) |
| `cleanup.json` | `floater-and-seam-cleanup-review` | `cleanup:1`, `cleanup:2` |
| `continuity.json` | `floater-and-seam-cleanup-review` | `continuity:1` |
| `lineage.json` | `floater-and-seam-cleanup-review` (cites cleaned-asset lineage header under `config/`) | `continuity:2` |
| `budget.json` | `splat-proxy-and-budget-check` (cites viewer trace under `traces/`) | `budget:1`, `budget:2` |
| `navigation.json` | `splat-proxy-and-budget-check` (cites walk-test trace under `traces/`) | `navigation:1`, `navigation:2` (omit under `no-proxy`) |
| `safety.json` | `splat-source-safety` | `safety:1`, `safety:2` |

Every group file also carries `measuredCases` (or `walkTestsRun` for `navigation`): how many real observations its numbers rest on. It must be 1 or more, or the group reads U. Leave out a file you have no evidence for. Its lines read U, which is honest.

## 3. Build the pack and run the first grade

If the engine files are not on disk yet, write them from the `splat-cleaner-lens-engine` skill and its parts first.

```
node engine/lens.mjs fixtures/good-pack.json                     # synthetic worked example
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # your files, with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
```

In a repository checkout you can inspect `fixtures/example-intake/` (a passing labelled synthetic intake folder with `"synthetic": true`, `config/cleaned-lineage.json`, and `traces/viewer-budget-trace.csv`) and `fixtures/example-failing-intake/` (a failing synthetic cleanup showing residual floaters, localized over-cleaning and a seam break) before building your own. For a chat-only install without the repository folder, run `node engine/build-pack.mjs --groups` and follow `fixtures/good-pack.json` and the JSON examples in the evidence skills.

The synthetic example prints verdict PASS and grade 100/100. It is not a measurement of any game. The producer refuses a real pack whose evidence files are missing, and a real pack without a receipt grades INVALID.

## 4. Report in plain English

Lead with verdict, grade, coverage, interval and any `rubricProfile` used. Call out any active release blocker first (`source-overwrite` or `pii-leak` sets verdict to BLOCKED and grade to 0). List U lines as not measured yet with the capture that would measure them.

Write the local finding summary in `<draftsDir>/<UTC date>-splat-report.md` and save one local ticket draft per measured finding in `.grokbot-team/artifacts/ticket-draft/<UTC date>-splat-findings.json` (and copy it under `<draftsDir>/`) matching `spec/artifacts/ticket-draft.schema.json`. Map each engine `tickets` entry (`lineId`, `level`, `finding`, `evidenceIds`) to the schema item fields:

- `title`: plain summary from `finding`
- `severity`: follow the owner's `profile.severityScale` (defaulting only when agreed: `"P0"` reserved strictly for the two release blockers `source-overwrite` and `pii-leak`, `"P1"` for non-blocking level 0 and level 1 failures, `"P2"` for level 2 failures)
- `confidence`: `"confirmed"`
- `sourceTemplate`: `"gbf-16-gaussian-splat-cleaner"`
- `evidenceIds`: the finding's `evidenceIds` list
- `status`: `"draft"`
- `lineId` and `packId`: carried beside the fields above for traceability

## Stop when

- A threshold or valid 64-hex `sourceDigests` entry is missing, a file you need does not exist, or the evidence came from a different build than the one being graded. Stop and ask the owner.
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
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-16-gaussian-splat-cleaner` and `0.8.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
