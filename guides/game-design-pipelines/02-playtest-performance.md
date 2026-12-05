# Game Playtest and Performance Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Find where playtesters get stuck and where the frame rate drops in your game, then write a local evidence pack and ticket drafts.

**Status: preview, not shipping.** The template works and its tests pass, but it is not held to the release standard. It has a pack producer that can write a receipt, but it still needs worked examples from at least two real games and a live capture grade. There is no bundled Playwright runner or GPU sampler; bring your own capture tools. Use it to try a first pass on journeys and frame time. Do not treat the grade as a release gate. The template README lists the remaining ship blockers.

Template folder: [templates/02-playtest-performance](../../templates/02-playtest-performance/). Install and prompts: [HOW-TO-USE.md](../../templates/02-playtest-performance/HOW-TO-USE.md), [PROMPTS.md](../../templates/02-playtest-performance/PROMPTS.md).

## When to use it

- **Stage:** Playtest, after a build can be clicked, tapped, or driven through an opening and a core session.
- **Trigger:** When you want a first read of journeys and frame time. The frame-time budget is yours to set. This bot is not required; you can still collect a pack yourself and hand it to the other bots.

## Inputs and outputs

- **Inputs:** Your game profile (`game-profile`), journey traces or session notes, and frame-time samples. Optional files from Game Feel (01), Game Loop (05), or HUD (09) when those bots have already run.
- **Outputs:** A local evidence pack (`evidence-pack`), a 100-point grade (`grade-record`), and local ticket drafts (`ticket-draft`). Nothing is sent or filed until you do it.

## Handoffs

- **Takes from:** The owner's profile and captures, plus optional `feel-findings`, `loop-report`, and `hud-capture-set`.
- **Hands to:** This template's own lens (`evidence-pack`; other templates need a pack built for their own lens); Bug Desk (18) for ticket drafts; Producer (12) if you use the grade as a milestone note. The human reviews every draft.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `playtest-performance-getting-started` and answer its questions one at a time (journeys, viewports, the frame-time budget, whether a second device is in scope, and `minCases`). Write the answers into your game profile.
2. **Capture journeys:** run `journey-and-scenario-capture` to collect opening and core sessions, planned scenarios, stability logs, coverage and trace-to-build verification (with your own browser runner or manual runs on native builds).
3. **Capture frame time and pacing:** run `frame-time-and-pacing-capture` on the primary device (p95, p99 and hitches) and on any extra device profile in `extraFrameBudgetsMs`, plus repeated-session heap trends. GPU counters are optional context.
4. **Assemble a pack:** put `profile.json` and one file per metric group (with raw captures/traces under `captures/` and `traces/`) in an intake folder (`node engine/build-pack.mjs --groups` lists them), run `node engine/prepare-intake.mjs <intake-folder> --write` to derive present deltas and verify `traceReportedSha` against `liveSha`, then run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. It writes `pack.json` with a producer receipt and refuses a real pack whose evidence files are missing. A real pack with no receipt grades INVALID.
5. **Grade:** run `node engine/lens.mjs <pack-folder>/pack.json` from the template folder. `node engine/lens.mjs fixtures/good-pack.json` shows the synthetic example (verdict PASS, grade 100/100). Never copy a synthetic row into a real pack.
6. **File locally:** keep the pack, the grade, and ticket drafts in your exchange folder. You decide what is sent or filed.

See [README.md](README.md) for end to end pipelines that combine templates.
