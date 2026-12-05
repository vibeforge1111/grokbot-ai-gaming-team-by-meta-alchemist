# Gaussian Splat Cleaner for Game Worlds in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Grade cleanup, continuity and navigation proxies for the Gaussian splat captures you want as game worlds, then write a local evidence pack and ticket drafts.

**Status: preview, not shipping.** The template works and its tests pass, but it is not held to the release standard. It has a pack producer that can write a receipt, but it still needs evidence from a working cleanup on a real capture and examples from at least two captures. Bring your own cleaner. The source capture must stay untouched. Do not treat the grade as a release gate. The template README lists the remaining ship blockers.

Template folder: [templates/16-gaussian-splat-cleaner](../../templates/16-gaussian-splat-cleaner/). Install and prompts: [HOW-TO-USE.md](../../templates/16-gaussian-splat-cleaner/HOW-TO-USE.md), [PROMPTS.md](../../templates/16-gaussian-splat-cleaner/PROMPTS.md).

## When to use it

- **Stage:** Production.
- **Trigger:** When you have a Gaussian splat or similar 3D capture to clean, and you want a first read of floaters, held-out view fidelity, seams, memory and frame budget, or walkable proxies.

## Inputs and outputs

- **Inputs:** Your game profile (including 64-hex `sourceDigests` and optional `"rubricProfile": "no-proxy"`), a before and after splat or capture, pre- and post-cleanup held-out view fidelity scores, a fixed-camera-path viewer trace under `traces/`, and a proxy walk-test report when a proxy is in scope.
- **Outputs:** A local evidence pack, a 100-point grade, a change list, and local ticket drafts. Nothing is filed until you file it.

## Handoffs

- **Takes from:** The owner's game profile, plus optional captures already stored as an evidence pack.
- **Hands to:** Bug Desk (18) for ticket drafts; Producer (12) for grade records and ticket drafts; Trailer (10) and Patch Notes (20) for build change lists once integrated (the generated team map lists every template that reads the generic `change-list` artifact, including Economy (06), which only uses balance changes).
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `splat-cleaner-getting-started` and answer its questions one at a time. Write the answers, `sourceDigests`, and `"rubricProfile": "no-proxy"` (for non-walkable backdrops) into your game profile.
2. **Collect evidence** with `floater-and-seam-cleanup-review`, `splat-proxy-and-budget-check`, and `splat-source-safety`, or with the owner's own tools. Put the fixed-camera-path viewer trace under `traces/` (cited by `budget.json`) so the producer receipt always has a real trace even under `no-proxy`.
3. **Assemble a pack:** put `profile.json` and one file per metric group in an intake folder (`node engine/build-pack.mjs --groups` lists them, and `fixtures/example-intake/` shows a labelled synthetic intake folder), then run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. It writes `pack.json` with a producer receipt and refuses a real pack whose evidence files are missing. A real pack with no receipt grades INVALID.
4. **Grade:** `node engine/lens.mjs fixtures/good-pack.json` from the template folder shows the synthetic example (verdict PASS, grade 100/100). For a real pack, run `node engine/lens.mjs <pack-folder>/pack.json`.
5. **File locally:** keep the pack, the grade, the change list, and ticket drafts in your exchange folder. You decide what is sent or filed.

See [README.md](README.md) for end to end pipelines that combine templates.
