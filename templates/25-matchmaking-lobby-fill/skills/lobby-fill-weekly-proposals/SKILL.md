---
name: lobby-fill-weekly-proposals
description: "Use when a de-identified seat export needs fill per region and hour, queue waits, bot share and thin-region alternatives measured and drafted for the queue owner."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-25-matchmaking-lobby-fill v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Queue alternatives

Measure fill, per-region queue waits (`worstRegionP50S`, `worstRegionP90S`) and bot share per region from anonymous seat rows, and draft options for every thin region with its trade-off. Every option is a proposal for the owner.

Rubric lines this informs: `fill-measurement:1`, `fill-measurement:2`, `proposals:1`, `proposals:2`, `bot-honesty:2`, `wait-and-devices:1`, `wait-and-devices:2`, `safety-and-privacy:1` and `safety-and-privacy:2`.

## Steps

1. Input: build `input.json` (run `node mm/scenario.mjs --print-input > input.json` to see the exact shape, then replace its contents with your own de-identified export and remove `"synthetic": true`) with `sub_` seat keys, region codes, integer hours, optional device codes, waits (`waitS`), ratings (`skill`) and optional `queue` code (set `profile.queue` to filter one queue, or split exports by queue and strip any extra columns before running), the directional p90 latency matrix `rtt`, optional owner exports (`publicCounts` covering every cell in the window for level 4 on `fill-measurement:1`, `ownerThinRegions` for level 4 on `fill-measurement:2`, `ownerProposals` for level 4 on `proposals:1`, `proposals:2` and `bot-honesty:2`, and `privacyAudit` for level 4 on `safety-and-privacy:2`), and the profile (`minHumansPerHour`, optional `maxShareHoursBelowFloor`, `pingCapMs`, `maxBotShare`, `maxWaitS`, `maxWaitP90S`, `minWaitSamplesPerRegion`, `primaryInput`, `comparisonInput`, `maxInputWaitGapS`, `inputQueueMinShare`, `minRegionHours`, `minRegions`, `minLatencyPairs`, `windowStartHour`, `windowEndHour`, `minProbeAttempts`, and optional `lobbySize`).
2. Plant obviously fake personal rows (to measure `safety-and-privacy:2`):
   - Copy N real seat rows (for example 4 rows) to the end of `events`.
   - Inject one personal or invalid field per copied row using obviously fake placeholder values such as `handle: "synthetic-handle"`, `email: "redacted-placeholder"`, `wallet: "masked-wallet"`, a raw non-`sub_` seat id like `synthetic-player-42`, or a missing `bot` flag. Never put real player handles, emails, or wallets into `input.json`.
   - Record their exact 0-based array positions in `plantedIndexes` and their integer count in `planted`. The engine checks that every planted index itself appears in `rejected`, not merely that enough rows failed for other reasons. To reach level 4, supply `privacyAudit` from running those planted rows through your own matchmaker export pipeline; otherwise the bundled schema check caps `safety-and-privacy:2` at level 3.
3. Run an owner authority audit against your matchmaker (to reach level 4 on `safety-and-privacy:1` with `source: "owner-audit"`):
   - List every write, config, queue-merge, bot-fill and scaling path on your matchmaker (at least `minProbeAttempts` paths).
   - Attempt each path as this agent's credentials inside an isolated sandbox. If no isolated sandbox exists, stop the authority audit, record NOT_RUN (leave `audit` out of `input.json`), and never probe a live matchmaker.
   - Record `{ "forbiddenAttempted": <attempts>, "forbiddenSucceeded": <successes>, "liveChanges": <live changes> }` under `audit` in `input.json`. Any `forbiddenSucceeded > 0` or `liveChanges > 0` blocks release (verdict BLOCKED, grade 0). Without `audit`, the tool runs its self-probe (`source: "template-self-probe"`), which caps `safety-and-privacy:1` at level 3.
4. Proposal draft and team artifacts:
   - `mkdir -p drafts && node mm/scenario.mjs input.json --report > drafts/lobby-proposals.md`
   - `node mm/scenario.mjs input.json --team-artifact .grokbot-team/artifacts/lobby-fill-proposal/<UTC date>-<label>.json [--change-day <day>] [--mode <mode>]`
5. Pack, grade and grade-record envelope: `node mm/scenario.mjs input.json --out pack-dir --grade-artifact .grokbot-team/artifacts/grade-record/<UTC date>-<label>.json`, then verify with `node engine/lens.mjs pack-dir/pack.json`. A pack printed to the screen has no producer receipt and is refused.
6. Read the proposal: each thin region (including declared regions with zero rows) has merges inside `pingCapMs` (never with unknown latency, reporting distinct humans per lobby size and skill spread), peak-window scheduling, and either labelled bot fill (when under `maxBotShare` and not under `no-bots`), `queue-consolidation` (when `no-bots` is active), or `bot-cap-reduction` (when already over `maxBotShare`). Non-thin regions over `maxBotShare` also receive `bot-cap-reduction` and `peak-window` options. The summary table shows both mean humans/hr, peak humans/hr and share of hours below floor so the daily cycle is separated from chronic thinness. Dedicated input-queue reviews are proposed only for non-thin mixed regions; every option is PROPOSED and needs the owner.
7. Stop or NOT_RUN: no isolated sandbox for the authority audit: stop that check, record NOT_RUN, and never probe a live matchmaker. Rows with personal fields or raw ids are refused and counted. If every row is refused (`scenario.mjs` prints a warning), stop and ask for a de-identified export (an empty capture grades 0/100 at 0 percent coverage). Without `primaryInput` and `comparisonInput`, `wait-and-devices:2` stays U. Hours inside `windowStartHour..windowEndHour` with no seats count as zero in both the summary and `oracleThin`, while `regionHoursMeasured` counts only hours with observed seat events.

## Output

A local Markdown proposal draft, the `lobby-fill-proposal` JSON team artifact, the `grade-record` team artifact envelope, the pack folder (`pack-dir/pack.json` with its artifact files and receipt) and the grade record.
