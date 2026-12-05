# Live-Service Game Saves, Payments and Trust in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Review how your live game saves progress, grants items players own and recovers after service failures. Include payment checks when your game sells items or access.

Every game that keeps player progress gets something from this template, even one that sells nothing: save durability, crash and interruption recovery, build identity, privacy and data handling, and rights, age rating and support records. Account and replay checks are added when players sign in, a rollback drill when there is a running service, and purchase checks when the game sells something.

Template folder: [templates/22-live-service-trust](../../templates/22-live-service-trust/). Install and prompts: [HOW-TO-USE.md](../../templates/22-live-service-trust/HOW-TO-USE.md), [PROMPTS.md](../../templates/22-live-service-trust/PROMPTS.md).

## When to use it

- **Stage:** Ship, Live
- **Trigger:** Before you store progress or take money, before each update or live event, and after any save or payment incident.

## Inputs and outputs

- **Inputs:** Save flows and a recovery plan, owner-run test results from a disposable copy, and your privacy, rights and support records. Sandbox purchase results only if the game sells something.
- **Outputs:** Save and recovery findings, a build identity check, a privacy, rights and safety records checklist, an incident summary draft (`incident-report`) and, for games that sell, a purchase reconciliation review.

## Handoffs

- **Takes from:** Game Economy Director (06) for proposed price and reward changes (`economy-change-list`), Game Server Fairness & Anti-Cheat Guard (15) for `fairness-findings` and an `enforcement-policy-draft`, Ledger (24) for the `entitlement-ledger`, your own `tracker-export`, and the approved `game-profile`.
- **Hands to:** Bug Desk (18) for local ticket drafts and the `incident-report`; Server Fairness (15) and Support Desk (23) also read the `incident-report`; Store Page (19) and App Store (28) read the `trust-records`; Producer (12) reads the grade. The owner makes every money and legal decision.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) prepares the draft.

## Recommended process

1. **Set up once:** run `live-service-trust-getting-started`. It asks where progress is kept, which failures the game must survive, whether it sells anything (if not, you approve `no-store` before scoring; if it sells only non-restorable consumables, `no-restorable-items`), whether players sign in (if not, `no-accounts`), whether there is a running service (if not, `no-live-service`), and who the qualified reviewer is. Approved profiles go in `rubricProfile`.
2. **Get a pack:** Put `profile.json`, `<group>.json`, `case-receipts.json`, `traces/`, `config/` and `static/` in an intake folder (`fixtures/example-intake/` shows an offline synthetic example) and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`.
3. **persistence-fault-injection (every game that saves):** review the owner's failure tests for each save path and interruption.
4. **authorization-and-abuse-boundary-audit (games with accounts or an online service):** review cross-account isolation, illegal state-transition checks, replay resistance and burst/payload caps.
5. **live-ops-incident-drill-and-build-identity:** record which build is really published or running; for a running service, review the owner's health, incident and rollback drill.
6. **rights-privacy-and-safety-review (every game):** check privacy, retention, age, rights, safety and support records as files. Never gives legal sign-off.
7. **transaction-idempotency-and-entitlement-audit (only if the game sells something):** reconcile the owner's store sandbox results, including server-side receipt checks. The bot never makes a charge, refund or grant.
8. **live-service-trust-file-to-shared-ledger:** draft a local tracker change for human review with the evidence needed to verify it.
9. **Grade:** `node engine/lens.mjs <pack.json>`. Lead with verdict, grade and coverage. Name any measured release blocker first and the rubric profiles used; keep U lines as not measured yet unless an approved profile marks them N/A.
10. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines at level 3 or above.

## Release blockers

A measured blocker sets the verdict to BLOCKED and the grade to 0: confirmed paid-item loss, a duplicate paid grant, a shortfall after restoring purchases, an accepted transaction replay, confirmed loss of acknowledged saved progress during storage faults, or confirmed failure to recover acknowledged progress after a crash or interruption. Under the approved `no-store` profile the three paid-item blockers do not apply; under `no-restorable-items` `transactions-and-entitlements:2` and the restore blocker do not apply; under `no-accounts` the replay blocker does not apply; under `no-live-service` `operations:1` and `operations:2` read N/A (pack `gitSha`, `liveSha` and per-receipt `liveSha` still enforce build identity). Combining profiles lets an offline game with no store, accounts or backend reach PASS on the four lines that apply to it (25 points each: 50 points for saves and crash recovery, 50 points for privacy, rights, age and support). A blocker that applies but cannot be measured keeps the verdict at CONDITIONAL.

## Rubric pillars

- **Transactions and entitlements** (20, only if the game sells something): Failed, duplicate and reordered operations; Restore and reconciliation
- **Authorization and abuse boundaries** (20, accounts or an online service): Access isolation and state transitions; Replay resistance and bounded resources
- **Durability and recovery** (20, every game that saves): Storage failure and migration; Crash, concurrent sessions and deployment interruption
- **Operations** (20, a running service): Live build vs graded build; Service health, incident drill and rollback
- **Privacy, age, rights, safety and support** (20, every game): Privacy and data handling; Rights, age, safety and support

See [README.md](README.md) for end to end pipelines that combine templates.
