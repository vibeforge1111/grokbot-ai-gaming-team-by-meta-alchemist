---
name: economy-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Economy Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-06-game-economy-director v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Economy Director: Getting Started

Model where your game's resources come from and where they go (sources and sinks), how long progression takes, and whether rewards are counted fairly. Combat timing and payment checks are optional modules for games that have them.

If `engine/lens.mjs`, `engine/lens-kit.mjs`, `engine/build-pack.mjs`, `engine/write-pack.mjs`, `engine/check-intake.mjs`, `engine/team-memory.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `economy-director-lens-engine` skill and its parts first (Node 18+, no dependencies), and write `engine/check-odds.mjs` from `resource-sources-and-sinks-model` if your game has random rewards.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: your list of currencies or rewards, with where each one comes from and where it is spent (a spreadsheet export is fine). Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it.

1. Which game are we reviewing?
2. Which build should I grade? (Record `gitSha` and `liveSha` in the intake folder's `profile.json`; for a build with no live deployment yet, use the commit id for both and add a `note` saying it is a local build.)
3. Who or what produces the evidence pack for that build: a CI job or a manual playtest capture?
4. What do players earn and spend in your game? For example coins, wood, energy, lives, cards, crafting materials, keys or experience.
5. How many save paths does your game support (for example `1` for local-only or server-only, or `2` for local and cloud)? Write the count as `savePaths` in `profile.json`. With `savePaths: 1`, we use the `single-save-path` profile: `progression:2` reads N/A and `progression:1` takes the pillar's 20 points.
6. Does the game give random rewards, such as drops, card packs, chests or random harvests? If not, we use the `no-random-rewards` profile: `loot-access:1` reads N/A and `loot-access:2` takes the pillar's 20 points.
7. Does the game have combat? If not, we use the `no-combat` profile: I skip the combat timing module, its two lines read N/A, and their 20 points are shared over the other eight lines.
8. Does the game sell anything for real money (items, currency, a pass, an ad-free upgrade)? If not, we use the `no-store` profile: the paid-path and payment lines read N/A, their partner lines take each pillar's 20 points, and payment release blockers do not apply.
9. If it does sell something: do you have a store sandbox (a test mode with no real money) where you can try failed, duplicate and refunded purchases yourself? I only review your sandbox results; I never make a charge, refund or grant, real or sandbox.
10. How long should a typical player take to reach the next step of progression (a level, a farm upgrade, a city tier, a full card set)? This becomes `maxProgressStepDays`.
11. Then ask the remaining targets one per message, only for the systems the game has. Each suggested starting value below (from the synthetic example in `fixtures/good-pack.json`) is only a starting point the owner must confirm or replace; leave any unconfirmed key out (a missing threshold makes its line U, never a default):
    - Every game: How many sourced assumptions (each with `name`, `value`, and `source`: `measured` or `assumed`) must each progression estimate list (`minAssumptions`, suggested starting value 2)?
    - Every game: What is the minimum number of seeded Monte Carlo simulation runs per approved `simulationRun` case (`minSimulationRuns`, suggested starting value 30)?
    - Every game: What range of permanent outflow divided by generated inflow is healthy per cohort and period (`sinkToSourceBand`, suggested starting value `[0.6, 1.15]`, scored on `progression:1`)?
    - Every game: How many repeated reward claim retries must be simulated (`minRetries`, suggested starting value 10)?
    - Every game: How many earn or spend operations must be reconciled between display and authoritative balance (`minBalanceOperations`, suggested starting value 20)?
    - Every game (growth check): What minimum normalized choice entropy (0 to 1) should the meta keep (`minChoiceEntropy`, suggested starting value 0.6)?
    - Random rewards: How wide may the 95 percent Wilson interval be relative to `configuredRate` before you want more rolls (`maxRewardRelativeWidth`, suggested starting value 0.25)?
    - Something for sale: Over the same period, what share of the paid path should a player who never pays still reach (`minFreeShareOfPaid`, suggested starting value 0.6)?
    - Something for sale: How many sandbox payment failure-path drills must run (`minFailurePathTests`, suggested starting value 3)?
    - Combat: What are the fastest and slowest acceptable median times to defeat a target (`timeToDefeatBandS`, suggested starting value `[1.2, 6]`)?
    - Combat: How far may simulated fights differ from recorded ones (`maxModelDeltaS`, suggested starting value 0.5)?
    - Combat: How large an error is acceptable when several attackers hit one target (`maxMultiAttackerErrS`, suggested starting value 0.05)?
    - Combat: Do all attackers hit on the same beat, or will you export each hit's time and damage (`combatModel`: `simultaneous` or `event-ledger`)?
12. Agree the approved receipt case lists (`profile.cases`), one active system per message, and write them into `profile.json` before capture (`node engine/build-pack.mjs --groups` lists the exact receipt names):
    - Every game (`profile.cases.simulationRun`): which seeded cohort case IDs will be simulated for `progression:1` (example: `[{"id": "cohort"}]`)?
    - Two or more save paths (`profile.cases.storageReplay`): which save-path replay cases and expected `path`, `seed`, `operationDigest` and `stateDigest` values will be checked for `progression:2`?
    - Something for sale (`profile.cases.entitlementDrills`): which isolated sandbox drill case IDs will run for `entitlement-consistency:1` (example: `[{"id": "failed"}, {"id": "duplicate"}, {"id": "rollback"}]`)? Each receipt row records `expected`, `observed` and `discrepancy = |observed - expected|` (any non-zero `discrepancy` blocks release).
    - Combat (`profile.cases.modelInputs`): which multi-attacker cases and expected `routing` values will be checked for `combat-balance:2`?
13. Who reviews the local finding drafts before anything is filed?

Read the profile picks back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-combat", "no-store", "no-random-rewards", "single-save-path"]` in `pack.profile`.

Before grading a real pack, check that its build and profile match the owner's answers. Record a capture or run that could not happen as NOT_RUN. Use the sample sizes listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An intake folder with `profile.json`, your metric group files, evidence files under `captures/`, `traces/`, `static/` or `config/`, and `case-receipts.json` (run `node engine/build-pack.mjs --groups` for the full list). Build the pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` so it carries SHA-256 digests and a producer receipt; a hand-written pack without a receipt grades INVALID.
- Metric groups this engine reads, by system:
  - Every game with resources: `progression` (static), `flow` (static), `reachability` (trace), `rewards` (trace), `balance` (trace), and the growth check `meta` (static).
  - Two or more save paths: `storage` (trace; save the replay trace files under `traces/` and cite one via `"artifact"` in `storage.json`).
  - Random rewards: `randomRewards` (static; run `engine/check-odds.mjs` on a multi-tier drop table under `static/` and cite it via `"artifact"`).
  - Something for sale: `freeVsPaid` (static), `payments` (trace; save the sandbox snapshot and per-drill traces under `traces/` and cite `"artifact"` in `payments.json`), and the growth checks `storePricing` (static) and `paidEdge` (static).
  - Combat: `timeToDefeat` (trace), `multiAttacker` (static).
- Profile thresholds in `profile.json`. A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the intake folder. It grades U (UNMEASURED), which is honest and costs no false defect. With any approved profile (`no-combat`, `no-store`, `no-random-rewards`, `single-save-path`), leave that system's groups out too; its lines read N/A.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                           # worked example, synthetic, not a measurement
node engine/build-pack.mjs --groups                                    # list the intake files, thresholds and receipts
node engine/build-pack.mjs <intake-folder> --out <pack-folder>         # build your pack with a producer receipt
node engine/lens.mjs <pack-folder>/pack.json                           # grade your build
node engine/lens.mjs --meta                                            # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json                # negative and missing-input self-test
```

(In a repo clone, you can also try both synthetic intakes: `fixtures/example-intake` for a farming sim with all four N/A profiles, and `fixtures/example-store-intake` for a card-pack store game using `no-combat` only with 3-tier drops, two save paths and sandbox entitlement drills.)

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects. Name the rubric profiles used next to the grade.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines, grouped by what they need:
  - Every game with resources: `loot-access:2`, `progression:1`, `reward-fairness:1`, `entitlement-consistency:2`.
  - Two or more save paths: `progression:2` (N/A under `single-save-path`).
  - Random rewards: `loot-access:1` (N/A under `no-random-rewards`).
  - Something for sale: `reward-fairness:2`, `entitlement-consistency:1` (N/A under `no-store`).
  - Combat: `combat-balance:1`, `combat-balance:2` (N/A under `no-combat`).

## 5. Skills in this template

- `resource-sources-and-sinks-model`: start here. List every source and sink, model balances over time, and find stuck players, unreachable goals and double-counted rewards.
- `monte-carlo-meta-balancer`: run many seeded simulations of player choices to measure progression time, dominant choices and the effect of a proposed change.
- `combat-timing-auditor`: optional, only if the game has combat. Compare simulated and recorded time to defeat a target.
- `economy-director-lens-engine`: the engine source and how to run it.

## Lines that do not apply to your game

Four approved profiles live in `RUBRIC.json`. The owner approves them before scoring and you set them in `pack.profile.rubricProfile`:

- `no-combat` (no combat): `combat-balance:1` and `combat-balance:2` read N/A, and that pillar's 20 points are shared over the other eight lines (12.5 each). Leave `timeToDefeat`, `multiAttacker` and `receipts.modelInputs` out.
- `no-store` (sells nothing: no paid items, currency or access): `reward-fairness:2` and `entitlement-consistency:1` read N/A, `reward-fairness:1` and `entitlement-consistency:2` take 20 each, and payment release blockers do not apply. Leave `freeVsPaid`, `payments`, `receipts.entitlementDrills`, `storePricing` and `paidEdge` out.
- `no-random-rewards` (no random reward tables): `loot-access:1` reads N/A and `loot-access:2` takes 20. Leave `randomRewards` out.
- `single-save-path` (one save path only): `progression:2` reads N/A and `progression:1` takes 20. Leave `storage` and `receipts.storageReplay` out, and record one entry in `rewards.duplicateGrantsByPath`.

N/A is not U and not a defect, and with every other line at level 3 or more the verdict can be PASS. Any combination of the four profiles works through the same rule (see `docs/RUBRIC_GUIDE.md` in the kit, section Applicability). Never move weights during a run.

## Storage and payment drills (owner-run)

- Storage: the owner runs the same seeded actions on each supported save path in an isolated test copy, saves each replay trace under `traces/` (citing it via `"artifact"` in `storage.json` and each receipt row), and compares the saved state before and after (`receipts.storageReplay`, line `progression:2`).
- Payments, only for a game that sells something: the owner rehearses a declined, duplicate, interrupted and restored purchase with synthetic orders in the store sandbox, saves the snapshot and drill traces under `traces/` (citing `"artifact"` in `payments.json` and each receipt row), and records expected versus actual grants and losses (`receipts.entitlementDrills`, line `entitlement-consistency:1`). `engine/check-intake.mjs` verifies that `discrepancy == |observed - expected|` on every drill row. Without these tests the line never passes.
- Production records are read-only. Only the human operates payments, grants or refunds.

## When to stop

- The owner has not confirmed which systems the game has or which rubric profiles (`no-combat`, `no-store`, `no-random-rewards`, `single-save-path`) apply: stop and ask before scoring.
- `engine/lens.mjs`, `engine/lens-kit.mjs`, `engine/build-pack.mjs`, `engine/write-pack.mjs`, `engine/check-intake.mjs`, or `fixtures/good-pack.json` cannot be written or fails self-test: stop and report the error. Do not estimate a grade.
- No evidence pack or intake folder exists for the build yet: record `NOT_RUN` locally and tell the owner which intake files to gather next. Never invent measurements.

## Blockers to tell the owner about

- For a game with purchases, payment failure evidence needs a sandbox account; the worked example is synthetic.

Before capture, agree on the case IDs and expected values in `profile.cases`. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case under `receipts`, including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `change-list` (optional, ^1.0.0) | the owner, 16 Splat Cleaner, 18 Bug Desk | `.grokbot-team/artifacts/change-list/` | Continue: compare builds by their ids only and write "ASSUMPTION: no change-list available" in the report. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue without it. Start the report with "ASSUMPTION: no tracker-export available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `loop-report` (optional, ^1.0.0) | 05 Game Loop | `.grokbot-team/artifacts/loop-report/` | Continue without it. Start the report with "ASSUMPTION: no loop-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `cohort-report` (optional, ^1.0.0) | 27 Retention | `.grokbot-team/artifacts/cohort-report/` | Continue without it. Start the report with "ASSUMPTION: no cohort-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `balance-patch-draft` (optional, ^1.0.0) | 26 Balance Patch | `.grokbot-team/artifacts/balance-patch-draft/` | Continue without it. Start the report with "ASSUMPTION: no balance-patch-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `entitlement-ledger` (optional, ^1.0.0) | 24 Ledger | `.grokbot-team/artifacts/entitlement-ledger/` | Continue without it. Start the report with "ASSUMPTION: no entitlement-ledger available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `economy-change-list` 1.0.0 | JSON plus a Markdown proposal draft | `.grokbot-team/artifacts/economy-change-list/` | 20 Patch Notes, 22 Live Service, 26 Balance Patch |
| `grade-record` 1.0.0 | JSON (the engine's grade record inside the team artifact envelope) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `balance`, `entitlements`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `balance`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-06-game-economy-director` and `1.6.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
