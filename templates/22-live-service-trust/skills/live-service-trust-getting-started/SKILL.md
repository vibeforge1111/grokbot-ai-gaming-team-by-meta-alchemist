---
name: live-service-trust-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Live-Service Game Saves, Payments and Trust grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-22-live-service-trust v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. A line that does not apply to your game is marked not applicable only through an approved rubric profile.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> - A measured release blocker sets the grade to 0 and the verdict to BLOCKED, whatever the other lines score.

Created by @meta_alchemist (https://x.com/meta_alchemist).

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Live-Service Game Saves, Payments and Trust: Getting Started

Review how your live game saves progress, grants items players own and recovers after service failures. Include payment checks when your game sells items or access.

Every game that keeps player progress gets something from this template, even one that sells nothing: save and restore checks, crash and interruption recovery, build identity, privacy and data handling, and rights, age rating and support records. Payment checks are added only when the game sells something.

Words used here: an entitlement is something a player owns or has unlocked (an item, a level pack, an ad-free upgrade). Idempotent means a request sent twice has the same effect as once. Fault injection means causing a failure on purpose (a full disk, a cut connection, a crash mid-save) in a disposable test copy. Reconciliation means checking that the store's record, the saved state and the number on screen agree. A replay is the same request sent again, for example a purchase confirmation resent to get the item twice.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six files byte for byte from the `live-service-trust-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a short note on how your game saves progress and what players can buy or unlock. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Skip a question when an earlier answer already settled it.

1. Which game are we reviewing?
2. Which build should I grade (source commit `gitSha` and running/published build id `liveSha`)? If there is no live deployment yet, use the commit SHA for both `gitSha` and `liveSha` and add a short `note` in `profile.json`; deployed service checks (`operations:1` and `operations:2`) stay U or use `no-live-service` until a running service exists.
3. Who or what produces the evidence pack for that build: a CI job or a manual capture?
4. Where does the game keep player progress: on the device, in the cloud, on a server, or more than one of these?
5. Which save failures should we rehearse? Suggested starting list to confirm (never a default): `["storage-failure", "corrupted", "migration", "memory-fallback"]`. These become `storageCases`.
6. For each scenario in `storageCases`, what are the approved case id and expected recovered-state SHA-256 digest? Define `expected` as the SHA-256 digest of a canonical progress export (normalised player state with volatile fields such as timestamps and play time dropped). For `migration` (or any schema upgrade), use the owner's expected post-migration canonical export digest, not raw pre-migration save bytes. Write them under `profile.cases.storageOutcomes` (`[{ "id", "scenario", "expected" }]`).
7. Which interruptions should the game survive? Suggested starting list to confirm (never a default): `["crash"]` for offline builds, or `["crash", "concurrent-clients", "deploy"]` for online services. These become `recoveryCases`.
8. For each scenario in `recoveryCases`, what are the approved case id and expected recovered-state SHA-256 digest? Define `expected` as the SHA-256 digest of the canonical progress export (normalised player state with volatile fields dropped). Write them under `profile.cases.recoveryOutcomes` (`[{ "id", "scenario", "expected" }]`).
9. Which privacy review topics apply to this game (for example `deletion` and `retention`)? Write them under `profile.cases.privacyReview` (`[{ "id", "topic" }]`).
10. Which rights, age, safety and support review topics apply to this game? Every applicable topic (`rights`, `age`, `safety`, `support`) needs a case (leave out only topics that do not apply, such as chat safety in an offline game with no chat). Write them under `profile.cases.rightsReview` (`[{ "id", "topic" }]`).
11. Does the game sell anything for real money: items, currency, a pass, an ad-free upgrade or a subscription? If not, ask the owner up front to approve `no-store` in `rubricProfile` so the payment lines read N/A and the paid-item blockers no longer apply, and skip questions 12 to 14.
12. Does the store sell any restorable durable entitlements (such as an ad-free upgrade, expansion, cosmetic unlock or cloud-synced balance), or only non-restorable consumables? If only consumables with no restorable items, ask the owner up front to approve `no-restorable-items` in `rubricProfile` so `transactions-and-entitlements:2` and the restore blocker read N/A while paid-loss and duplicate-grant checks stay active on `transactions-and-entitlements:1`.
13. Is there an isolated test service or store sandbox (no real money) where you can run failed, duplicate, out-of-order and forged-receipt purchases yourself? Without one, the transaction lines are NOT_RUN and stay unmeasured: never test against real payments. I only review your sandbox results; I never make a charge, refund or grant, real or sandbox.
14. What are the approved transaction case ids and scenarios for your sandbox runs? Suggested starting list to confirm: `failure`, `duplicate`, `reorder`, `forged-receipt`. Write them under `profile.cases.transactionOutcomes` (`[{ "id", "scenario" }]`).
15. Do players sign in to accounts or an online service? If not, ask the owner up front to approve `no-accounts` in `rubricProfile` so `authorization-and-abuse-boundaries:1` and `:2` and the replay blocker are marked N/A, and skip questions 16 to 19.
16. How many forbidden state-transition probes must run before access isolation counts as tested? Write it as `minAuthzProbes` (suggested starting value to confirm, never a default: 3).
17. How many cross-account read probes must run before account isolation counts as tested? Write it as `minCrossAccountProbes` (suggested starting value to confirm, never a default: 3).
18. How many replay probes must run before replay resistance counts as tested? Write it as `minReplayProbes` (suggested starting value to confirm, never a default: 3).
19. How many requests per minute should one player be allowed before the service limits them? Write it as `maxRequestsPerMinute` (suggested starting value to confirm, never a default: 120; your load test will send `burstSent` above this limit and check `burstAcceptedPerMinute <= maxRequestsPerMinute`).
20. Does the game run a service you deploy: servers, a backend or a hosted web build? If not (offline or client-only build), ask the owner up front to approve `no-live-service` in `rubricProfile` so `operations:1` and `operations:2` are marked N/A (pack `gitSha`, `liveSha` and per-receipt `liveSha` checks still enforce build identity), and skip questions 21 to 24.
21. What is the approved case id for checking the running service build identity (for example `runtime`)? Write it under `profile.cases.runningBuild` (`[{ "id" }]`).
22. What is the maximum acceptable time in minutes to detect an incident during a drill? Write it as `maxDetectMinutes` (suggested starting value to confirm, never a default: 15).
23. What is the maximum acceptable time in minutes to restore service during a drill? Write it as `maxRestoreMinutes` (suggested starting value to confirm, never a default: 60).
24. What is the approved case id for your isolated rollback drill (for example `exercise`)? Write it under `profile.cases.rollback` (`[{ "id" }]`).
25. Who is the qualified person (for example a lawyer or a privacy lead) who reviews privacy, rights and age? I only check that the records exist and are complete; I never give legal sign-off.
26. Who reviews the local finding drafts before anything is filed?

Start from the synthetic values in `fixtures/good-pack.json` and confirm or replace each profile value with the owner's answers. Read back any selected rubric profiles (`no-store`, `no-restorable-items`, `no-accounts`, `no-live-service`) and, once the owner approves them before scoring, set `"rubricProfile": [...]` in `pack.profile`. Before grading a real pack, check that its build and profile match those answers. Record a capture or run that could not happen as NOT_RUN. Use the sample sizes listed by `node engine/lens.mjs --meta`.

## 2. What you provide

- An evidence pack (JSON) with `status: "VALID"`, a `liveSha`, a `gitSha` and a `packId` (all three are required), and an `artifacts` list. Every metric group names the artifact id it came from.
- Metric groups this engine reads, by what the game has:
  - Every game: `privacy` (static), `rights` (static).
  - Every game that keeps progress: `storage` (trace), `recovery` (trace).
  - Accounts or an online service: `authz` (trace), `replay` (trace).
  - A running service: `live` (config), `ops` (trace).
  - Something sold for real money: `tx` (trace), `restore` (trace), and the growth check `storePolicy` (static).
  - A contest or prize event: the growth check `contestRules` (static).
- Profile thresholds in `pack.profile`. A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack and grades U (UNMEASURED), which is honest and costs no false defect. Under approved profiles (`no-store`, `no-restorable-items`, `no-accounts`, `no-live-service`), excluded lines read N/A instead.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                     # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # build a real pack with producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
node engine/lens.mjs --meta                                      # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json          # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `blocking` and `unmeasuredBlockers`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call U lines defects, and never label a U line "does not apply" on your own: a line reads N/A ("does not apply") only through an owner-approved rubric profile (`no-store`, `no-restorable-items`, `no-accounts`, `no-live-service`). Name the approved profiles used next to the grade.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines, grouped by what they need:
  - Every game: privacy-age-rights-safety-and-support:1, privacy-age-rights-safety-and-support:2.
  - Every game that saves progress: durability-and-recovery:1, durability-and-recovery:2.
  - Accounts or an online service: authorization-and-abuse-boundaries:1, authorization-and-abuse-boundaries:2.
  - A running service: operations:1, operations:2.
  - Something sold for real money: transactions-and-entitlements:1, transactions-and-entitlements:2.

## If your game sells nothing or runs offline

You still get save durability, crash and interruption recovery, privacy and data handling, and rights, age and support records (and pack `gitSha`, `liveSha` and per-receipt `liveSha` still enforce build identity). With the owner's approval before scoring, combine the profiles that fit the game:

- `no-store`: the game sells nothing; both `transactions-and-entitlements` lines read N/A and the three paid-item blockers do not apply.
- `no-restorable-items`: the store sells only non-restorable consumables; `transactions-and-entitlements:2` and the `entitlement-restore` blocker do not apply while `transactions-and-entitlements:1` keeps paid-loss and duplicate-grant checks active.
- `no-accounts`: no player accounts or online API endpoints; both `authorization-and-abuse-boundaries` lines read N/A and the replay blocker does not apply.
- `no-live-service`: no deployed backend, server or hosted web build; both `operations:1` and `operations:2` read N/A and their 20 points are shared over the remaining lines.

An offline single-player game with `["no-store", "no-accounts", "no-live-service"]` can reach PASS when all four remaining lines are measured and pass (25 points each: 50 points for saves and crash recovery, 50 points for privacy, rights, age and support).

## Blockers to tell the owner about

A confirmed release blocker sets the verdict to BLOCKED and the grade to 0, even if other cases are missing. Payment blockers do not apply under `no-store`, the `entitlement-restore` blocker does not apply under `no-restorable-items`, and the replay blocker does not apply under `no-accounts`:

- Confirmed paid-item loss blocks release: a player paid and did not get the item.
- A duplicate paid grant blocks release: one payment granted the item twice.
- Confirmed paid-entitlement loss during restore blocks release (`restore.lostOnRestore > 0`).
- An accepted transaction replay blocks release: a resent request (a purchase, a reward claim, a save) was accepted again.
- Confirmed loss of acknowledged saved progress during storage faults or interruptions blocks release (`storage.stateLost > 0`, `recovery.unrecovered > 0`, or `stateLost > 0` on a `storageOutcomes` or `recoveryOutcomes` receipt).
- Legal sign-off is never given by the agent; it needs a qualified person.

## 5. Skills in this template

- `transaction-idempotency-and-entitlement-audit`: only if the game sells something. Reconcile purchase and entitlement records across retries, duplicates, out-of-order notifications, forged receipts and restores in the owner's sandbox results.
- `authorization-and-abuse-boundary-audit`: whenever players sign in or call online endpoints (including free games under `no-store`). Check forbidden transitions, cross-account isolation, replay rejection, burst rate limiting and optional `storePolicy` / `contestRules` checks.
- `persistence-fault-injection`: every game that keeps progress. Check that each save path keeps progress through interruptions and storage failures.
- `live-ops-incident-drill-and-build-identity`: record which build is really running or published; for a running service, review a health, incident and rollback drill.
- `rights-privacy-and-safety-review`: check that privacy, data retention, age rating, asset and music rights, player safety and support records exist and are complete. Never gives legal sign-off.
- `live-service-trust-file-to-shared-ledger`: draft a local tracker change for human review with the evidence needed to verify it.
- `live-service-trust-lens-engine`: the engine source and how to run it.

## 6. Intake folder layout

Put your files in one intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. Run `node engine/build-pack.mjs --groups` to print every required field, threshold and receipt rule. In a full repo clone, `fixtures/example-intake/` holds a complete labelled synthetic offline intake folder (not bundled in a skills-only install; use the minimal synthetic snippet below when running from skills alone).

| File or folder | What goes in it |
|---|---|
| `profile.json` | `gitSha`, `liveSha`, approved `rubricProfile` (if any), thresholds (`storageCases`, `recoveryCases`, plus `minAuthzProbes`, `minCrossAccountProbes`, `minReplayProbes`, `maxRequestsPerMinute`, `maxDetectMinutes`, `maxRestoreMinutes` when applicable), and `cases` (approved receipt case inventories: `transactionOutcomes`, `storageOutcomes`, `recoveryOutcomes`, `runningBuild`, `rollback`, `privacyReview`, `rightsReview` for the lines that apply) |
| `<group>.json` | One JSON file per applicable metric group (`storage.json`, `recovery.json`, `privacy.json`, `rights.json`, plus `live.json`, `ops.json`, `authz.json`, `replay.json`, `tx.json`, `restore.json`, `storePolicy.json`, `contestRules.json` when applicable). Because a group file holds written-down numbers (static evidence), any group whose lines need `trace` or `config` evidence must name a file from `traces/` or `config/` in its `"artifact"` field. |
| `case-receipts.json` | One array per applicable receipt rule (`storageOutcomes`, `recoveryOutcomes`, `privacyReview`, `rightsReview`, plus `runningBuild`, `rollback`, `transactionOutcomes`), with one row per approved case in `profile.cases` carrying `id`, `liveSha`, `artifact` (matching a file id under `traces/`, `config/` or `static/`) and the required rule fields |
| `traces/`, `config/`, `static/` | Raw evidence files cited by `artifact`, `before`/`after` or `reviewedRecord` in `case-receipts.json`; each file's id is its filename without the extension |

Minimal synthetic intake example (for a skills-only install; synthetic, not a measurement of any game):

```json
// profile.json
{
  "synthetic": true, "gitSha": "example-git-sha", "liveSha": "example-live-sha",
  "rubricProfile": ["no-store", "no-accounts", "no-live-service"],
  "storageCases": ["storage-failure"], "recoveryCases": ["crash"],
  "cases": {
    "storageOutcomes": [{ "id": "storage-failure", "scenario": "storage-failure", "expected": "d47b53ef49172e39e02ff6427a532d10bc7e77d85b60cbb01972896a3fc02bdd" }],
    "recoveryOutcomes": [{ "id": "crash", "scenario": "crash", "expected": "cdb2e0d0f873ce5326e87cf7dec48de8da3043cfc950a7eba05a059150e873f5" }],
    "privacyReview": [{ "id": "deletion", "topic": "deletion" }],
    "rightsReview": [{ "id": "rights", "topic": "rights" }]
  }
}
// storage.json (with traces/storage-trace.json and traces/storage-failure.json)
{ "artifact": "storage-trace", "cases": ["storage-failure"], "stateLost": 0 }
// recovery.json (with traces/recovery-trace.json and traces/recovery-crash.json)
{ "artifact": "recovery-trace", "cases": ["crash"], "unrecovered": 0 }
// case-receipts.json (add privacyReview and rightsReview rows citing static/ files)
{
  "storageOutcomes": [{ "id": "storage-failure", "liveSha": "example-live-sha", "artifact": "storage-failure", "scenario": "storage-failure", "expected": "d47b53ef49172e39e02ff6427a532d10bc7e77d85b60cbb01972896a3fc02bdd", "recovered": "d47b53ef49172e39e02ff6427a532d10bc7e77d85b60cbb01972896a3fc02bdd", "stateLost": 0 }],
  "recoveryOutcomes": [{ "id": "crash", "liveSha": "example-live-sha", "artifact": "recovery-crash", "scenario": "crash", "expected": "cdb2e0d0f873ce5326e87cf7dec48de8da3043cfc950a7eba05a059150e873f5", "recovered": "cdb2e0d0f873ce5326e87cf7dec48de8da3043cfc950a7eba05a059150e873f5", "stateLost": 0 }]
}
```

Before capture, agree on the case IDs and expected values in `profile.cases`. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case in `case-receipts.json`, including its id, liveSha and artifact ID. A skipped or stale case leaves its line U, while any measured failure on another complete row is still reported. The bundled rows and budgets are synthetic.

## Stop

- The owner has not supplied a required threshold, case inventory or build id (`gitSha` and `liveSha`): stop and ask. Never invent a default or grade an unnamed build.
- A supplied evidence file is missing, from a different build, or contains unredacted real player, account or payment identifiers: stop, record NOT_RUN for affected lines, and ask for a valid redacted capture.
- The owner asks you to run a payment, refund, grant, live deployment, rollback or legal sign-off: refuse and explain that those actions stay with the human owner and qualified reviewer.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `economy-change-list` (optional, ^1.0.0) | 06 Economy | `.grokbot-team/artifacts/economy-change-list/` | Continue: review the current build only, and write "ASSUMPTION: no economy-change-list available" in the report. |
| `fairness-findings` (optional, ^1.0.0) | 15 Server Fairness | `.grokbot-team/artifacts/fairness-findings/` | Continue: grade the authorization lines from this template's own pack. |
| `enforcement-policy-draft` (optional, ^1.0.0) | 15 Server Fairness | `.grokbot-team/artifacts/enforcement-policy-draft/` | Continue without it. Start the report with "ASSUMPTION: no enforcement-policy-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue without it. Start the report with "ASSUMPTION: no tracker-export available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `entitlement-ledger` (optional, ^1.0.0) | 24 Ledger | `.grokbot-team/artifacts/entitlement-ledger/` | Continue without it. Start the report with "ASSUMPTION: no entitlement-ledger available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `incident-report` 1.0.0 | Markdown local draft plus JSON | `.grokbot-team/artifacts/incident-report/` | 15 Server Fairness, 18 Bug Desk, 23 Support Desk |
| `trust-records` 1.0.0 | JSON | `.grokbot-team/artifacts/trust-records/` | 19 Store Page, 28 App Store |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `entitlements`, `regions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `incidents`, `entitlements`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-22-live-service-trust` and `3.0.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
