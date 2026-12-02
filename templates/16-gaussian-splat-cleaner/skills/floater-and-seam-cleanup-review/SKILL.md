---
name: floater-and-seam-cleanup-review
description: "Use when reviewing a before and after splat cleanup for remaining floaters, planted-floater recall, held-out ground-truth view fidelity, seam breaks and source capture lineage."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Floater and seam cleanup review

Use this skill to fill `cleanup.json`, `continuity.json`, and `lineage.json` from a before and after pair the owner supplies, and to write the local change list. This skill does not edit the splat itself.

## You need

- From `profile.json`: `floatersLeftMax`, `floatersSevereMax`, `injectedRecallMin`, `fidelityMetric` (`"psnr"` or `"ssim"`), `fidelityMin`, `fidelityMax`, `fidelityDropMax`, `fidelityViewDropMax`, `minHeldOutViews`, `seamBreaksMax`, `seamBreaksSevereMax`, and valid 64-hex `sourceDigests`. Stop and ask the owner if any of these is missing.
- The untouched source capture (read only), the cleaned file, held-out ground-truth camera photos (test images withheld from training and cleanup tuning), and the cleaner's report (including a planted-floater test run on a copy of the capture).

## Cleanup (`cleanup.json`, static)

1. Record `floatersLeft`: how many floaters or outliers remain in the cleaned file, counted by an **independent pass** (human visual inspection of held-out renders or a second detector that did not run the cleanup; never reuse the cleaner's own filter rule, which would read 0 by construction). Name that independent inspection method in the report.
2. Test the owner's actual cleaner by planting known synthetic floaters into a working copy of the capture before cleanup, running the cleaner, and recording how many were planted (`injectedTotal`, 1 or more) and how many the cleaner removed (`injectedRemoved`, 0 to `injectedTotal`). The lens checks `injectedRemoved / injectedTotal >= injectedRecallMin`.
3. Render both the uncleaned source splat and the cleaned splat from camera viewpoints matching held-out ground-truth photos (images withheld from training and cleanup tuning) across at least `minHeldOutViews` views. Record the unit in `fidelityMetric` (`"psnr"` or `"ssim"`, matching `profile.fidelityMetric`), the pre-cleanup per-view scores in `preCleanupFidelity`, the cleaned per-view scores in `heldOutFidelity`, and the per-view drops `pre[i] - post[i]` in `perViewDrops` (all three lists the same length, scores within `0` to `fidelityMax`; negative drop means the view improved). Checking the absolute minimum (`fidelityMin`), the mean drop (`fidelityDropMax`), and the worst single-view drop (`fidelityViewDropMax`) catches both global and localized over-cleaning of thin structures.
4. Record `measuredCases`: how many held-out views or inspected regions stand behind these numbers (1 or more).

```json
{
  "floatersLeft": 0,
  "injectedTotal": 20,
  "injectedRemoved": 20,
  "fidelityMetric": "psnr",
  "preCleanupFidelity": [28.3, 29.0, 27.7, 28.8, 28.5, 29.2, 28.0, 28.7],
  "heldOutFidelity": [28.65, 29.22, 27.55, 28.98, 28.22, 29.32, 27.58, 28.78],
  "perViewDrops": [-0.35, -0.22, 0.15, -0.18, 0.28, -0.12, 0.42, -0.08],
  "measuredCases": 8
}
```

The values above are a synthetic example.

## Continuity (`continuity.json`, static)

1. Save the seam inspection report under `static/` (for example `static/continuity-report.json`) and cite it in `"artifact"`.
2. Record `seamBreaks`: how many visible seams or surface breaks remain after cleanup (0 or more).
3. Record `measuredCases`: how many seams or regions were inspected (1 or more).

```json
{
  "artifact": "continuity-report",
  "seamBreaks": 0,
  "measuredCases": 4
}
```

## Source lineage (`lineage.json`, config)

1. Save the cleaned splat file's lineage metadata header under `config/` (for example `config/cleaned-lineage.json`, containing its `sourceDigests` array) and cite it in `"artifact"`.
2. Extract `sourceDigests` directly from that `config/` lineage header (or run `node engine/check-intake.mjs <intake-folder> --write` to read it from `config/`). `engine/build-pack.mjs` runs `engine/check-intake.mjs` automatically and refuses the intake if `lineage.sourceDigests` disagrees with the `config/` lineage header, so lineage cannot be faked by retyping `profile.sourceDigests`. Any entry that is not 64 hex characters makes `continuity:2` read U, and the lens compares `lineage.sourceDigests` against `profile.sourceDigests`.
3. Record `measuredCases`: how many cleaned files had their lineage header checked (1 or more).

```json
{
  "artifact": "cleaned-lineage",
  "sourceDigests": ["5ee2aad68c0a5b67a64763fd918ee7e5e4db9125ea880428fb21ceaa6ad75463"],
  "measuredCases": 1
}
```

The values above are a synthetic example.

## Change list

When the cleaned capture is integrated into a game build, write a local change list to `.grokbot-team/artifacts/change-list/<UTC date>-splat-cleanup.json` with one item per cleanup change: `change` (what was removed or repaired, citing the source and cleaned capture ids), `area` (the scene or region), `buildFrom` (the game build commit before the cleaned capture was swapped in), `buildTo` (the game build commit after the cleaned capture was swapped in), and `verified` (true when held-out fidelity and seam checks passed).

## Output

- `cleanup.json`, `continuity.json`, and `lineage.json` for the intake folder.
- Local `change-list` file (when integrated into a build) and one local ticket draft per measured finding (mapped to `spec/artifacts/ticket-draft.schema.json` as shown in `splat-cleaner-getting-started`).

## Stop when

- There is no cleaned file yet, no independent residual-floater check, no pre- and post-cleanup held-out ground-truth fidelity scores, or no planted-floater recall run. Leave the missing file out so its lines read U.
- Any `sourceDigests` entry is not a valid 64-hex SHA-256 digest or `fidelityMetric` disagrees with `profile.fidelityMetric`. Stop and ask the owner.
- A step would write to the original source capture. Never overwrite it.

There is no bundled cleaner here.
