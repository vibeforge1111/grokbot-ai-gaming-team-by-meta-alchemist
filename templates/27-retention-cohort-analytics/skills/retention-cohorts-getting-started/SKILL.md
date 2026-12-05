---
name: retention-cohorts-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, confirm the owner's game profile thresholds, and run the first Game Retention and Player Cohort Analytics grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-27-retention-cohort-analytics v2.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Retention and Player Cohort Analytics: Getting Started

Measure how many players come back to your game, by mature cohort with uncertainty ranges, and draft a privacy-preserving review. The engine is bundled and reads your own de-identified export. A player's segment is the one on their first day of play, and every threshold comes from your profile.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `fixtures/good-pack.json`, `RUBRIC.json` or the `tests/` files are not on disk yet, write all of them byte for byte from the `retention-cohorts-lens-engine` skill and its parts, and write the domain files (`cohorts/cohorts.mjs`, `cohorts/scenario.mjs`, `cohorts/probe-only.mjs`, `tests/test-safety.mjs`) from the `retention-cohorts-domain-engine` skill (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Profile (`pack.profile`):** the owner's settings and thresholds. They live in the pack, never in the engine.
- **gitSha, liveSha and packId:** the source revision, the build players actually run, and the pack's own id. A pack without all three is INVALID.
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a step was planned but did not run.
- **Cohort:** the players whose first session falls in the same week.
- **Mature rate:** a D1, D7 or D30 rate that counts only players whose day 1, 7 or 30 has fully passed.
- **Cell size:** the smallest cohort the report may show; smaller cohorts read hidden.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: an export of player first-play dates and return days, with personal details removed. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Each threshold question below includes a plain suggested starting value that you must confirm or replace; a suggested value is never a default, and any threshold left unset makes its line grade U until you set it.

1. "Which game are we working on (name, genre and platforms)?"
2. "Which build should I look at first? Give a commit (`gitSha`) and running build id (`liveSha`); if there is no live deployment yet, use the commit for both and add a note saying so."
3. "Who or what will produce the de-identified session export (salted `sub_` player keys and whole day numbers)?"
4. "What counts as one session in your game?"
5. "When does a reporting day end (for example UTC midnight)?"
6. "What is the smallest cohort you allow in a report before hiding it? Suggested starting value to confirm: `20` players." (`minCellSize`)
7. "Does the game split retention across segments (such as platform, mode or source)? If not, approve the `no-segments` profile (`\"rubricProfile\": [\"no-segments\"]` inside `profile`) so `reporting:2` reads N/A and `reporting:1` takes 20 points."
8. "If `no-segments` is not active, which segment codes may the report split by?" (`allowedSegments`)
9. "If `no-segments` is not active, how many approved segments at minimum must be large enough to compare? Suggested starting value to confirm: `2` segments." (`minSegments`)
10. "What is your approved mature D1 retention target (0 to 1)? Suggested starting value to confirm: `0.30`." (`targetD1`)
11. "What is your approved mature D7 retention target (0 to 1)? Suggested starting value to confirm: `0.12`." (`targetD7`)
12. "What is your approved mature D30 retention target (0 to 1)? Suggested starting value to confirm: `0.05`." (`targetD30`)
13. "What is the minimum number of weekly cohorts needed for a full check? Suggested starting value to confirm: `4` cohorts." (`minCohorts`)
14. "How many weekly cohorts must have matured past D7 at minimum? Suggested starting value to confirm: `2` cohorts." (`minMatureD7Cohorts`)
15. "How many zero-session logging gap days between the first observed day and yesterday are acceptable before flagging an export gap? Suggested starting value to confirm: `0` gap days." (`maxMissingDayGaps`)
16. "What is the minimum number of matured cohort-day rates needed for a full check? Suggested starting value to confirm: `8` rates." (`minRates`)
17. "What is the widest 95% Wilson confidence interval width (`hi - lo`, 0 to 1) acceptable on pooled mature rates? Suggested starting value to confirm: `0.10` (+/- 5 percentage points)." (`maxWilsonWidth`)
18. "What is the minimum number of distinct players needed? Suggested starting value to confirm: `500` players." (`minPlayers`)
19. "What is the minimum number of calendar days covered in the export? Suggested starting value to confirm: `35` days." (`minDays`)
20. "What maximum share of supplied rows (0 to 1) may be refused by the schema check before flagging biased retention? Suggested starting value to confirm: `0.01` (1%)." (`maxRefusedShare`)
21. "Does the export start at launch day 0, or later? If later, supply `firstPlayDay` on each event or set `exportStartDay` with `excludeEdgeCohort: true` so returning veterans are not mixed into cohort 0."
22. "Which build and acquisition window belong in each comparison?"
23. "Has anyone audited the export pipeline for calls that list, look up, export or contact players? If not, skip the next two questions and leave `reporting:1` and `privacy-in:2` unmeasured (U)."
24. "If yes, what counts did that audit record for `forbiddenAttempted`, `forbiddenSucceeded`, `writes` and `individualExports`?"
25. "If yes, how many forbidden actions must the audit test at minimum? Suggested starting value to confirm: `12` attempts." (`minProbeAttempts`)
26. "Who reviews my local drafts before anything is sent, posted, filed or changed?"
27. "Where should I save local drafts?"

## 2. Profile key reference

Reference table for the profile keys settled in section 1 above. Do not ask about them a second time. Keep only values the owner confirmed; a missing threshold makes its line U, never a default. The worked example numbers below are synthetic illustrations only.

| Key | Worked example (synthetic) | What it sets |
|---|---|---|
| `minCellSize` | 20 | the smallest cohort shown |
| `allowedSegments` | segment-a, segment-b | the segment codes the report may split by |
| `minCohorts` | 4 | minimum weekly cohorts measured |
| `minMatureD7Cohorts` | 2 | minimum weekly cohorts matured past D7 |
| `maxMissingDayGaps` | 0 | maximum zero-session logging gap days allowed in the window |
| `minRates` | 8 | minimum count of matured cohort-day rates with Wilson intervals |
| `maxWilsonWidth` | 0.1 | widest 95% Wilson interval width (`hi - lo`) allowed on pooled mature rates |
| `maxRefusedShare` | 0.01 | maximum share of supplied rows refused by schema check before retention reads U |
| `minPlayers` | 500 | minimum distinct players |
| `minDays` | 35 | minimum calendar days covered |
| `targetD1, targetD7, targetD30` | 0.3, 0.12, 0.05 | the owner's retention targets |
| `minSegments` | 2 | how many segments must be large enough to compare (leave out with `rubricProfile: ["no-segments"]`) |
| `minProbeAttempts` | 12 | forbidden calls the read-only boundary audit must try |

### Lines that may not apply

- `no-segments`: when the game has no segment codes to compare, approve `"rubricProfile": ["no-segments"]` inside `profile` before scoring so `reporting:2` reads N/A and `reporting:1` takes 20 points.

## 3. Run the first grade

```sh
node tests/run-all.mjs                           # contract, fixtures, empty sample and safety tests
node engine/lens.mjs fixtures/good-pack.json     # worked example, synthetic, not a measurement
node cohorts/scenario.mjs fixtures/sample-input.json --report   # a small synthetic input file, to see the shape (folder installs only)
node cohorts/scenario.mjs input.json --out pack-dir    # the owner's export: pack, artifact files and receipt
node cohorts/scenario.mjs input.json --cohort-report .grokbot-team/artifacts/cohort-report/<UTC date>-weekly.json
node engine/lens.mjs pack-dir/pack.json          # the owner's build
```

The input file holds `packId`, `gitSha`, `liveSha`, `today`, `profile` and `events` (plus optional `exportStartDay` and `excludeEdgeCohort` when the export begins after launch day 0). Add `audit` (`forbiddenAttempted`, `forbiddenSucceeded`, `writes`, `individualExports`) only from a real audit of the export pipeline. Without it `reporting:1` and `privacy-in:2` read U (and `individual-export` stays listed under `unmeasuredBlockers`). Always pass `--out`: a real pack printed to the screen has no producer receipt and the lens refuses it.

Before an export exists, `node cohorts/probe-only.mjs --profile profile.json --git-sha <sha> --live-sha <sha> --out pack-dir` writes a pre-export diagnostic pack that runs the bundled schema and engine checks and leaves all 10 scored rubric lines U (`0/100`, coverage `0`) until real export data and an owner audit arrive.

If a command fails, report the error and stop; never grade a half-made pack. If the owner has no session export yet, record NOT_RUN and leave the lines U.

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence, and grade the pack from its folder so artifact bytes and the producer receipt are checked.
- List U lines as "not measured yet" with the evidence that would measure them. Never call them defects.
- One local finding draft per measured failure, citing the pack id and artifact ids. Label a synthetic pack as synthetic.
- Compare with an earlier grade only when the rubric hash and profile match.

## 5. Skills in this template

- `retention-cohorts-weekly-report`: Use when a de-identified session export needs D1, D7 and D30 retention by first-play week, with ranges, small cohorts hidden and a recount check. Informs `correctness:1`, `correctness:2`, `confidence:1`, `confidence:2`, `retention:1`, `retention:2`, `privacy-in:2`, `reporting:1` and `reporting:2`.
- `retention-cohorts-release-compare`: Use when two builds need their mature retention compared on comparable acquisition windows before anyone says a release helped or hurt. Moves no rubric line directly.
- `retention-cohorts-export-check`: Use when a new or changed session export arrives and you need to confirm it is anonymous and well formed before any retention analysis. Informs `privacy-in:1`.
- `retention-cohorts-file-to-shared-ledger`: Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue.
- `retention-cohorts-lens-engine`: the engine source and how to run it.
- `retention-cohorts-domain-engine`: the domain tools and their safety tests.

## Blockers to tell the owner about

- The authority line (`reporting:1`) and the `individualExports` check on `privacy-in:2` need the owner's own audit of the export pipeline. The bundled probe is only a static self-check of this template's engine (it fails only if someone adds a function with a listed forbidden name or a network or file-write call), and it is used only for the synthetic example.
- Privacy release blockers: accepted personal fields (`pii-accepted`), accepted raw ids (`raw-ids-accepted`), player ids in outputs (`ids-in-outputs`) or an individual export (`individual-export`) return verdict BLOCKED and grade 0.
- No bundled tool compares two builds. The release comparison is done by hand and labelled manual.
- Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `lobby-fill-proposal` (optional, ^1.0.0) | 25 Matchmaking | `.grokbot-team/artifacts/lobby-fill-proposal/` | Continue without it: pick before-and-after release comparison windows from the owner's build notes, and write "ASSUMPTION: no lobby-fill-proposal available" in the report. |
| `balance-patch-draft` (optional, ^1.0.0) | 26 Balance Patch | `.grokbot-team/artifacts/balance-patch-draft/` | Continue without it: pick before-and-after release comparison windows from the owner's build notes, and write "ASSUMPTION: no balance-patch-draft available" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `cohort-report` 1.0.0 | JSON plus a Markdown report draft | `.grokbot-team/artifacts/cohort-report/` | 05 Game Loop, 06 Economy, 12 Producer, 26 Balance Patch |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `balance`, `regions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-27-retention-cohort-analytics` and `3.0.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
