---
name: bug-desk-triage-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Bug Desk and Playtest Triage Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-18-bug-desk-triage v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Bug Desk and Playtest Triage Director: Getting Started

Turn playtest observations into reproducible issues, group duplicate reports and verify fixes against the affected build. This works for any genre: a bug is a bug whether it shows up in a puzzle board, a race, a story choice or a save file.

If the engine files are not on disk yet, write the seven files the `bug-desk-triage-lens-engine` skill lists, byte for byte, first (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Game profile (`pack.profile`):** the owner's settings, such as which bugs may be P0. Thresholds live here, never in the engine.
- **Severity vs priority:** severity (`S0` to `S3`) measures player impact; priority (`P0` to `P3`) is when to fix, set by the owner. **P0** is the top stop-and-fix-now priority, restricted to S0-impact scopes in `profile.p0Scopes`.
- **Flaky:** a bug that happens on some runs and not others.
- **Case and receipt:** a case is one item the owner approved for checking (for example one high-priority ticket), listed in `profile.cases`. A receipt is the matching row under `receipts` that records what was run, on which build, and what happened.
- **gitSha and liveSha:** the source revision under review, and the build players actually run (the deployed or shipped build, or the build sent to testers).
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a test was planned but did not run.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a few raw bug reports from one playtest (chat messages, notes or a form export). Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it.

1. "Which game are we working on? Tell me its name, genre and the platforms it ships on."
2. "Which build should I look at first? A build id, commit or version number is enough."
3. "Where will the evidence come from: a CI run, a manual playtest capture or an export from your tracker?"
4. "Which kinds of bug may be given P0 stop-and-fix-now priority for your game? Suggested starting values (confirm or change, not defaults): `payments`, `entitlements` and `saved-state` for an online game with purchases, or `saved-state` and `crash-on-start` for a single-player offline game." Store the answer as `p0Scopes` in the profile.
5. "How many hours may a P0 stay open before it counts as overdue? Suggested starting value (confirm or change, not a default): `24` hours." Store the answer as `p0ResponseHours`. Without it the `p0-response` check reads U.
6. "How many replay attempts must the desk run on a high-priority report before recording an honest `cannot-reproduce` outcome with a `routingNote` asking for more information? Suggested starting value (confirm or change, not a default): `3` attempts." Store the answer as `minReplayAttempts`.
7. "When a bug only happens some of the time, what minimum floor of clean runs in a row should each flaky report pass before it can leave flaky status? Suggested starting floor (confirm or change, not a default): `10` runs, and when `attempts` and `reproduced` are known, require at least `ceil(ln(0.05) / ln(1 - p_low))` clean runs using the 95% Wilson lower bound `p_low` (the conservative lowest true failure rate consistent with the sample; for example 17 runs at 4/10, 27 runs at 3/10) with this floor as the minimum." Store the floor as `flakyRunsRequired`. If no flaky reports are proposed to leave flaky status on this build (either zero flaky reports exist or all stay open as flaky), ask the owner to approve the `no-flaky-reports` profile before scoring (`reproducibility:2` reads N/A and `reproducibility:1` takes 20 points).
8. "Which issue tracker do you use (GitHub, GitLab, Jira, Linear, a spreadsheet or plain files)?"
9. "Can you provide a read-only `tracker-export` of open and recently closed tickets (with fixer, verifier, severity, scope and confidence where you track them)?" If the export shows zero review or grading mistakes for this build, ask the owner to approve the `no-audit-defects` profile before scoring (`severity:2` reads N/A and `severity:1` takes 20 points).
10. "Which approved case lists go into `profile.cases` before capture (`intakeReplay` high-priority tickets, `buildLag`, and `closureReview` closures)?"
11. "Which target device and play scenes should the repro and capture skills run against?"
12. "Who should review my local ticket drafts before anything is filed?"

Read any selected profiles (`no-flaky-reports`, `no-audit-defects`) back to the owner and, once approved, set `"rubricProfile": [...]` in `pack.profile` before scoring. Name active profiles next to the grade.

Before grading a real pack, check that its build and profile match what the owner chose. Record unavailable capture or execution as NOT_RUN. Check every metric group's sample population listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An evidence pack (JSON) built with `engine/build-pack.mjs` from an intake folder (an intake `profile.json` holding your game profile thresholds and build IDs, one `<group>.json` per metric group, `case-receipts.json`, `populations.json`, and evidence files under `traces/`, `static/` and `config/`). A complete synthetic intake folder (`fixtures/example-intake/`) is included in the repository checkout (not embedded in a skills-only install; run `node engine/build-pack.mjs --groups` in any install to print the required layout). A valid pack needs `status: "VALID"`, a `liveSha` (if there is no live deployment yet, use the local build or commit id you tested and note that it was a local run), a `gitSha`, a `packId` and an `artifacts` list. Keep intake `profile.json` distinct from `pack.profile`, and keep case receipts (`case-receipts.json` / `pack.receipts`) distinct from the producer receipt (`producerReceipt`). Static triage checks (`correct-dedup:2`, `severity:1`, `severity:2`) can be prepared offline from tracker exports as a local pre-build review, while sealing a real pack with `engine/build-pack.mjs` requires at least one `trace` or `capture` artifact alongside them; replay, action-capture and closure verification lines require a running build and stay U until captured.
- A `populations.json` file in your intake folder (written to `pack.populations`) with read-only tracker export records for `intakeReplay` (required by `reproducibility:1`) and `closureReview` (required by `closure-quality:1`). Each record has four fields: `count` (integer matching the number of approved cases), `liveSha` (matching the pack), `artifact` (the trace artifact id of the read-only export) and `source` (`"read-only-export"`).
- Optional team artifacts under `.grokbot-team/artifacts/`: `tracker-export` (read-only export of open and closed tickets), `ticket-draft` (findings from other templates), `incident-report` (from Live Service 22) and `support-case-draft` (from Support Desk 23). Any missing optional artifact is skipped with an `"ASSUMPTION: no <artifact> available"` note.
- Profile values in `pack.profile`: `p0Scopes`, `p0ResponseHours`, `minReplayAttempts`, `flakyRunsRequired` and the approved `cases`. A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect.

Metric groups this engine reads, and the skill that fills each one:

| Group | Evidence type | What it holds | Skill |
|---|---|---|---|
| `repro` | trace | high-priority tickets (`id`, `outcome`, `handled`) showing each was reproduced or documented `cannot-reproduce` after `minReplayAttempts` attempts | `minimal-repro-builder` |
| `flaky` | trace | per-report rows `flaky.reports` for flaky reports proposed to leave flaky status (`id`, `attempts`, `reproduced`, `cleanRuns`, `fixedBelowCriterion`) | `minimal-repro-builder` |
| `captures` | trace | findings about play, and how many have a capture of the actual action | `minimal-repro-builder` |
| `liveBehind` | config | `measuredCases` and whether you checked if the live build is behind the source (`recorded`) | `issue-draft-and-fix-verification` |
| `dedup` | trace + static | candidate duplicate pairs and what happened to each (`artifact` trace id for `correct-dedup:1`, plus `artifactsByLine["correct-dedup:2"]` static artifact id for `correct-dedup:2`) | `duplicate-report-grouping` |
| `severity` | static | `tickets` (each with `caseId`, `severity` `S0` to `S3`, `priority`, `scope`, `confidenceRecorded`) and `p0ScopesUsed` (exact scope of every `priority: "P0"` ticket, verified against `tickets` on intake by `engine/build-pack.mjs`) | `severity-and-regression-bisect` |
| `routing` | static | grading mistakes and how many went to the audit fix list | `severity-and-regression-bisect` |
| `closure` | trace | closed tickets with fixer, verifier and raw artifacts | `issue-draft-and-fix-verification` |
| `mismatch` | trace | `measuredCases` and closures allowed despite an artifact mismatch (must be 0) | `issue-draft-and-fix-verification` |
| `sla` | static | age in hours of the oldest open P0, compared with `p0ResponseHours` (growth check only; cite a `static/` file in `"artifact"`) | `severity-and-regression-bisect` |
| `crashIntake` | static | crash reports with a build id, triaged in the agreed window (growth check only; cite a `static/` file in `"artifact"`) | `duplicate-report-grouping` |
| `integrationIntake` | static | external integration reports (store hooks, deep links, platform SDKs; optional growth check only, leave out if not used) | `duplicate-report-grouping` |

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json   # worked example, synthetic, not a measurement
node engine/build-pack.mjs --groups            # intake folder layout for a real pack
node engine/build-pack.mjs <intake> --out <dir> # build a real pack with producer receipt
node engine/lens.mjs <dir>/pack.json           # grade your real pack
node engine/lens.mjs --meta                    # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json  # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade, never scored) and `tickets` (candidate ticket drafts, already deduplicated).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call an unmeasured line a defect, but if the engine also lists measured findings on a U line (because some receipts were missing or stale while metrics or complete rows still proved a failure such as self-verification), report those measured findings and draft local tickets for them.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: reproducibility:1, reproducibility:2, evidence-completeness:1, evidence-completeness:2, correct-dedup:1, correct-dedup:2, severity:1, severity:2, closure-quality:1, closure-quality:2.
- Two rubric names need a plain reading. "Captures show real play" (`evidence-completeness:1`) means findings about play have a capture of real play (a level, a race, a puzzle board or a story chapter), not only menus or loading. "Build lag recorded and applied" (`evidence-completeness:2`) means you recorded whether the build players run is older than the source. When it is, a bug seen only in that build's console or logs is marked capped: it stays unconfirmed until it reproduces on the current build.

## 5. Skills in this template

- `duplicate-report-grouping`: Use when many crash reports, error logs, player reports or findings from other templates may describe the same bug: propose candidate duplicate groups for the human to confirm, and never merge different root causes automatically. Feeds `correct-dedup:1` and `correct-dedup:2`.
- `minimal-repro-builder`: Use when turning a crash, desync or player report into a replay that fails on the affected build, shrinking it to the smallest input that still fails, checking that captures show real play, and deciding when a flaky bug may leave flaky status. Feeds `reproducibility:1`, `reproducibility:2` and `evidence-completeness:1`.
- `severity-and-regression-bisect`: Use when setting a bug's severity and confidence, keeping P0 to the scopes your profile allows, sending grading mistakes to the audit fix list instead of the bug list, and bisecting a working repro to the change that introduced the bug. Feeds `severity:1` and `severity:2`.
- `issue-draft-and-fix-verification`: Use when writing a reproducible bug report as a local draft for any tracker, recording which build players actually run, and checking that a fix was verified on the right build by someone other than the fixer before it closes. Feeds `closure-quality:1`, `closure-quality:2` and `evidence-completeness:2`.
- `bug-desk-triage-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Needs your real ticket export; the worked example is synthetic.

Before capture, agree on the case ids and expected values in `profile.cases` (for example the high-priority tickets to replay and the closures to review). Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case under `receipts`, including its id, liveSha and artifact id. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue: intake and closure receipts are NOT_RUN and their lines stay unmeasured; write "ASSUMPTION: no tracker-export available" in the report and ask the owner for a read-only export. |
| `ticket-draft` (optional, ^1.0.0) | 01 Game Feel, 02 Playtest, 03 Prop and Rig, 04 Netcode, 05 Game Loop, 06 Economy, 07 Shader, 08 World and Biome, 09 HUD, 10 Trailer, 11 Environment, 13 Audio, 14 NPC and Lore, 15 Server Fairness, 16 Splat Cleaner, 17 Sprites, 19 Store Page, 20 Patch Notes, 21 Access, 22 Live Service, 23 Support Desk, 24 Ledger, 25 Matchmaking, 26 Balance Patch, 27 Retention, 28 App Store, 29 Studio, 30 Clipmaker, 00 Starter | `.grokbot-team/artifacts/ticket-draft/` | Continue: group only crash and player reports, and say cross-template grouping was not measured. |
| `incident-report` (optional, ^1.0.0) | 22 Live Service | `.grokbot-team/artifacts/incident-report/` | Continue without it: triage playtest and tracker reports as usual, and note "ASSUMPTION: no incident-report available" in the report. |
| `support-case-draft` (optional, ^1.0.0) | 23 Support Desk | `.grokbot-team/artifacts/support-case-draft/` | Continue without it: triage playtest and tracker reports as usual, and note "ASSUMPTION: no support-case-draft available" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer |
| `change-list` 1.0.0 | JSON (closures verified on the fixed build) | `.grokbot-team/artifacts/change-list/` | 06 Economy, 10 Trailer, 20 Patch Notes |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `releases`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-18-bug-desk-triage` and `1.6.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
