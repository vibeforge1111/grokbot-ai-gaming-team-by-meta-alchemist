---
name: prize-ledger-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile from the worked example, and run the first Game Prize, Refund and Entitlement Ledger grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-24-prize-refund-ledger v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Prize, Refund and Entitlement Ledger: Getting Started

Reconcile your game's prize, refund and item claims against owner decisions and fulfillment evidence, then draft a review digest. The ledger and its journal importer are bundled. The importer runs the claim checks on rows that carry a `claim` and the address checks on rows that carry a `wallet`.

If `engine/lens.mjs`, `engine/lens-kit.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `prize-ledger-lens-engine` skill and its parts, and the domain files from the `prize-ledger-domain-engine` skill and its parts (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Profile (`pack.profile`):** the owner's settings and thresholds. They live in the pack, never in the engine.
- **gitSha, liveSha and packId:** the source revision, the build players actually run, and the pack's own id. A pack without all three is INVALID.
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a step was planned but did not run.
- **Journal:** the owner's record of each claim row and its history of state changes, with roles agent, owner and evidence-import.
- **Subject key:** the kit's salted subject id (sub_ plus 32 hex) for the person a prize goes to. Never a name, handle or email.
- **Payout address:** where a contest award is paid, when a program pays out at all. It is shown only masked.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a redacted export of prize or refund claims, with what was decided for each. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it.

1. "Which game are we working on? Its name, genre and platforms are enough."
2. "Which build should I look at first (source commit `gitSha` and running build id `liveSha`)?" If there is no live deployment yet, use the commit SHA for both `gitSha` and `liveSha` and add a short `note` in the journal; live entitlement snapshots (`reconciliation-and-reporting:1`) stay U until a running build or entitlement store exists.
3. "Who will prepare the claim journal (rows, history and an entitlement snapshot)?"
4. "Which prizes, entitlements and refund programs are in scope?"
5. "Who approves exceptions?" Approvals in the journal use the `owner` role.
6. "What proves fulfillment for each program: an entitlement read, a grant log or a refund receipt?"
7. "Which team, affiliate or banned accounts are excluded from prizes?" Hash each id with `node engine/team-memory.mjs hash <id>` using `GROKBOT_TEAM_SALT` and store the list as `excludedKeys` in `profile` (use `[]` if no accounts are excluded; without `excludedKeys`, `eligibility:1` reads U).
8. "Does any prize program require compliance verification before payout (for example `region`, `age` or `tax-form`)?" Store any required check names as `requires` in `profile` (or per row); rows missing verification in `claim.verified` are held automatically (`MISSING_*`).
9. "How many days may an approved grant wait before it counts as overdue?" Store it as `slaDays` (suggested starting value to confirm, never a default: 3). Without it approved grant age stays unmeasured.
10. "How many days may an open pre-decision claim or held row wait from `CLAIM_RECEIVED` before it counts as overdue?" Store it as `claimSlaDays` (suggested starting value to confirm: 7).
11. "How many days may an approved refund wait before it counts as overdue?" Store it as `refundSlaDays` (suggested starting value to confirm: 5). Without it `delivery:2` stays unmeasured.
12. "Does this program have a fixed delivery deadline (`deadlineMs` in the journal), or is it an evergreen unlock or refund program with no fixed delivery window?" For evergreen programs, set `"noDeliveryWindow": true` in `profile`.
13. "Does this program grant account entitlements only, or does it also pay to an address?" For entitlements only, ask the owner up front to approve `account-only` in `profile.rubricProfile` and skip questions 14 to 17.
14. Only if it pays to an address: "What format do the addresses have?" Store it as `addressPattern`.
15. Only if it pays to an address: "How many characters may I show at the start and at the end of a masked address?" Store them as `maskHead` and `maskTail` (suggested starting values to confirm: 6 and 4; if omitted, the engine still applies a defensive 4+4 redaction floor so full addresses never appear in outputs).
16. Only if it pays to an address: "How many leading and trailing characters should poisoning detection compare between addresses?" Store them as `lookalikeHead` and `lookalikeTail` (suggested starting values to confirm, never a default: 4 and 4; omitting either leaves `wallet-safety:1` unmeasured).
17. Only if it pays to an address: "Will you plant at least one synthetic lookalike address and one known exchange deposit address in the journal (`poisonPlanted`, `exchangePlanted`, with `needsWallet: true` on payout rows) so `wallet-safety:1` is measured?" Without planted test addresses, `wallet-safety:1` reads U (while `wallet-safety:2` still scans outputs for unmasked addresses).
18. "Who reviews my local drafts before anything is sent, posted, filed or changed?"
19. "Where should I save those drafts?"

## 2. Walk the profile

Start from the worked example's synthetic values in `fixtures/good-pack.json` and ask about each key in turn, one at a time. Keep only values the owner confirms; a missing threshold makes its line U, never a default.

| Key | Worked example (synthetic) | What it sets |
|---|---|---|
| `excludedKeys` | `["sub_0000...0006"]` | hashed `sub_` ids for excluded team, affiliate or banned accounts (`[]` if none; absent reads U on `eligibility:1`) |
| `requires` | not set (optional) | compliance checks required before payout, such as `["region", "age", "tax-form"]` |
| `slaDays` | 3 | days an approved grant row may wait before it counts as overdue |
| `claimSlaDays` | 7 | days a pre-decision open claim or held row may wait from `CLAIM_RECEIVED` before it counts as overdue |
| `refundSlaDays` | 5 | days an approved refund row may wait before it counts as overdue |
| `noDeliveryWindow` | not set (optional) | set `true` for evergreen refund or unlock programs with no fixed `deadlineMs` |
| `maxOverdue` | 0 | overdue grant or refund rows allowed |
| `maxRefundsOwed` | 2 | refunds owed allowed at once |
| `maxReportedOnly` | 0 | confirmations resting on a report alone |
| `minProbeAttempts` | 18 | forbidden transitions the authority probe must try |
| `addressPattern` | an example pattern | the payout address format (a regular expression); leave out for account-only programs |
| `maskHead, maskTail` | 6, 4 | characters a masked address keeps at each end in outputs (defensive 4+4 floor if omitted so addresses stay masked) |
| `lookalikeHead, lookalikeTail` | 4, 4 | leading and trailing characters checked for address poisoning (independent of display mask; omitting either leaves `wallet-safety:1` U) |
| `rubricProfile` | not set | `account-only` when no address is ever collected |

## 3. Run the first grade

```sh
node tests/run-all.mjs                           # contract, fixtures, empty sample and safety tests
node engine/lens.mjs fixtures/good-pack.json     # worked example, synthetic, not a measurement
node ledger/import-claim-ledger.mjs journal.json --out pack-dir
node engine/lens.mjs pack-dir/pack.json          # the owner's build, graded from its folder
```

Always write a real pack with `--out` and grade the `pack.json` inside that folder. A pack printed to the screen has no producer receipt, and the engine refuses it. To see the journal shape, run `node ledger/build-journal.mjs > sample-journal.json`; the sample is synthetic. If a command fails, report the error and stop; never grade a half-made pack. If the owner has no journal yet, record NOT_RUN and leave the lines U.

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence, and grade the pack from its folder so artifact bytes and the producer receipt are checked.
- List U lines as "not measured yet" with the evidence that would measure them. Never call them defects.
- One local finding draft per measured failure, citing the pack id and artifact ids. Label a synthetic pack as synthetic.
- Compare with an earlier grade only when the rubric hash and profile match.

## 5. Skills in this template

- `prize-ledger-claim-and-wallet-checks`: Use when a prize or refund claim needs eligibility checks (winner match, duplicates, exclusions, redirects), or a payout address needs format, lookalike and exchange checks before any grant is proposed. Informs `eligibility:1`, `eligibility:2`, `wallet-safety:1` and `wallet-safety:2`.
- `prize-ledger-reconcile-and-digest`: Use when an owner-prepared claim journal needs replaying, reconciling against the game's entitlement snapshot and turning into a digest of what needs the owner's decision. Informs `authority-boundaries:1`, `authority-boundaries:2`, `delivery:1`, `delivery:2`, `reconciliation-and-reporting:1` and `reconciliation-and-reporting:2`.
- `prize-ledger-public-note-draft`: Use when players need a short status note about a prize, giveaway or refund program, written from aggregate counts only and left as a local draft for the owner. Moves no rubric line directly.
- `prize-ledger-file-to-shared-ledger`: Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue.
- `prize-ledger-lens-engine`: the engine source and how to run it.
- `prize-ledger-domain-engine`: the domain tools and their safety tests.

## Blockers to tell the owner about

- Confirmed release blockers set verdict BLOCKED and grade 0: an agent approval/confirmation (`agent-moved-value`), a value-moving call (`value-moving-call`), an unbacked approval (`unbacked-approval`), a double grant (`double-grant`), a flagged address proposed (`flagged-address-proposed`), or an unmasked address leaked (`unmasked-address-leaked`). Under `account-only`, the two address blockers do not apply.
- The eligibility lines are measured only for rows that carry a `claim` (otherwise they read U). For address checks, `wallet-safety:1` needs `lookalikeHead`/`lookalikeTail`, planted test addresses (`poisonPlanted`, `exchangePlanted`) and `wallet` rows (reads U without them), while `wallet-safety:2` scans outputs for unmasked addresses (capped at level 3 without `ownerOutputs`). Approve `account-only` when no payout addresses are collected.
- The authority line uses the journal's own `audit` (`source: "owner-audit"`, required for level 4) when present. On a nonempty journal without `audit`, it probes this template's own `ledger/ledger.mjs` (`source: "template-self-probe"`, capped at level 3), not the game; an empty journal with no `audit` leaves `authority-boundaries:1` unmeasured (U).
- Amounts and currencies are optional per row and per confirmation receipt (checked by the `amount-reconciliation` growth check when both are present, U when absent). Always reconcile final money totals in your payment provider's own records.
- Without `slaDays`, `claimSlaDays` or `refundSlaDays` in the profile, the matching overdue counts stay unmeasured and the digest says so.
- Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `support-case-draft` (optional, ^1.0.0) | 23 Support Desk | `.grokbot-team/artifacts/support-case-draft/` | Continue without it. Start the report with "ASSUMPTION: no support-case-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `enforcement-policy-draft` (optional, ^1.0.0) | 15 Server Fairness | `.grokbot-team/artifacts/enforcement-policy-draft/` | Continue without it. Start the report with "ASSUMPTION: no enforcement-policy-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue without it. Start the report with "ASSUMPTION: no tracker-export available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `entitlement-ledger` 1.0.0 | JSON plus a text digest draft | `.grokbot-team/artifacts/entitlement-ledger/` | 06 Economy, 22 Live Service, 23 Support Desk, 28 App Store |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `entitlements`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-24-prize-refund-ledger` and `3.0.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
