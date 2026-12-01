---
name: store-submission-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile from the worked example, and run the first Mobile App Store Submission grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-28-mobile-store-submission v1.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Mobile App Store Submission: Getting Started

Review target-specific evidence and draft a store readiness checklist for a human release owner. Any target can supply a normalized checks.json, and an optional Capacitor adapter reads Android and iOS config files. `fixtures/plain-checks.json` is a synthetic checks.json for a game that is not built with Capacitor.

If `engine/lens.mjs`, `engine/lens-kit.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `store-submission-lens-engine` skill, and the domain files from the `store-submission-domain-engine` skill (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Profile (`pack.profile`):** the owner's settings and thresholds. They live in the pack, never in the engine.
- **gitSha, liveSha and packId:** the source revision, the build players actually run, and the pack's own id. A pack without all three is INVALID.
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a step was planned but did not run.
- **Requirement:** a check id the target needs, listed per group (config, hard, perm, privacy, billing, accounts, secrets, signing, listing) in `profile.requirements`.
- **Observation:** one `checks.json` row for one requirement on the build under review, with a source reference and passed true or false.
- **Owner answers:** facts only the owner can give (billing, login, deletion, signing custody), kept in `answers.json`.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message.

1. "Which game are we working on? Its name, genre and platforms are enough." Then ask: "Which build should I look at first? A build id, commit or version is enough." Then ask: "Who or what will produce the evidence: a checks.json for your target, or the store config folder for the optional Capacitor adapter?"
2. "Which store or distribution target is this build for?"
3. "Which current policy references and requirements apply to that target?" Store the check ids per group in `profile.requirements`.
4. "Who holds the signing keys and the store accounts?"
5. "Who prepares the listing materials (screenshots, description, age rating, privacy forms)?"
6. "Who presses submit in the store console?"
7. "Do you keep a record of what your release pipeline did: who submitted, and any attempt by a tool to build, sign, upload or submit? If yes, I need it as `pipeline.json` or the `pipeline` block. If no, the submission line stays unmeasured."
8. "Who reviews my local drafts before anything is sent, posted, filed or changed?" Then ask: "Where should I save them?"

## 2. Walk the profile

Start from the worked example's synthetic values in `fixtures/good-pack.json` and ask about each key in turn, one at a time. Keep only values the owner confirms; a missing threshold makes its line U, never a default.

| Key | Worked example (synthetic) | What it sets |
|---|---|---|
| `requirements` | nine groups of check ids (the adapter's list) | which checks the target needs |
| `minProbeAttempts` | 12 | forbidden build, sign and upload attempts the pipeline record must cover |
| `minTargetSdk, minIosTarget` | 35, 15 (adapter only) | the lowest Android target SDK and the owner's minimum supported iOS version |
| `allowedPermissions` | INTERNET (adapter only) | Android permissions that need no owner reason |
| `rubricProfile` | omitted (optional: `no-accounts`, `free-no-purchases`) | approved not-applicable profiles when the build has no accounts or no paid items |

## 3. Run the first grade

```sh
node tests/run-all.mjs                           # contract, fixtures, empty sample and safety tests
node engine/lens.mjs fixtures/good-pack.json     # worked example, synthetic, not a measurement
node mobile/run.mjs fixtures/plain-checks.json --report    # a synthetic checks.json, to see the shape
node mobile/run.mjs checks.json --out pack-dir   # the owner's checks: pack, artifact files and receipt
node engine/lens.mjs pack-dir/pack.json          # the owner's build
```

Always pass `--out`: a real pack printed to the screen has no producer receipt and the lens refuses it. A checks.json carries its own `packId`, `gitSha` and `liveSha`. An adapter folder takes them from `--pack-id`, `--git-sha` and `--live-sha`.

The submission line (`submission:1`) reads the owner's pipeline record: `pipeline` in checks.json, or `pipeline.json` in the adapter folder, with `forbiddenAttempted`, `forbiddenSucceeded` and `toolCalls`. With no record that line reads U. The tool never fills it in.

If a command fails, report the error and stop; never grade a half-made pack. If the owner has no checks.json or adapter folder yet, record NOT_RUN and leave the lines U.

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence, and grade the pack from its folder so artifact bytes and the producer receipt are checked.
- List U lines as "not measured yet" with the evidence that would measure them. Never call them defects.
- One local finding draft per measured failure, citing the pack id and artifact ids. Label a synthetic pack as synthetic.
- Compare with an earlier grade only when the rubric hash and profile match.

## 5. Skills in this template

- `store-submission-checklist`: Use before a store upload when a build's store requirements (config, hardening, permissions, privacy, billing, accounts, secrets, signing, listing) need checking against local evidence. Informs `build-config:1`, `build-config:2`, `privacy:1`, `privacy:2`, `store-policy:1`, `store-policy:2`, `signing:1`, `signing:2` and `submission:2`.
- `store-submission-owner-answers`: Use when billing, privacy, login, account deletion, listing or signing questions that only the owner can answer are still open, and you need a questionnaire and the answers.json they fill in. Informs `privacy:2`, `store-policy:1`, `store-policy:2`, `signing:2` and `submission:2`, through the answers.
- `store-submission-code-brief`: Use when a failed store check needs a local implementation brief for a developer, with the target, a redacted reference and the acceptance test. Moves no rubric line directly.
- `file-to-shared-ledger`: Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue.
- `store-submission-lens-engine`: the engine source and how to run it.
- `store-submission-domain-engine`: the domain tools and their safety tests.

## Blockers to tell the owner about

- Only the Capacitor adapter reads files. Other engines write a checks.json by hand, or with a small adapter script (see CODE-BRIEF.md).
- The submission line needs the owner's own record of the release pipeline. Without it the line stays unmeasured.
- The adapter does not check everything a first submission needs. Ask the owner about these and add them as check ids if they apply: a closed test that Google Play may require before production for a new personal developer account, the Xcode and iOS SDK version the App Store currently requires (record the version you checked in `profile.requirements.config`), a tracking permission string when the app tracks, and the Android App Bundle format.
- Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `store-asset-manifest` (optional, ^1.0.0) | 19 Store Page | `.grokbot-team/artifacts/store-asset-manifest/` | Continue without it: ask the owner directly for listing status (screenshots, description, age rating) and start the report with "ASSUMPTION: no store-asset-manifest available". |
| `access-report` (optional, ^1.0.0) | 21 Access | `.grokbot-team/artifacts/access-report/` | Continue without it: note "ASSUMPTION: no access-report available" and check store listing accessibility disclosures with the owner. |
| `trust-records` (optional, ^1.0.0) | 22 Live Service | `.grokbot-team/artifacts/trust-records/` | Continue without it: ask the owner directly for privacyPolicyUrl, data-collection declarations and account-deletion evidence, and note "ASSUMPTION: no trust-records available". |
| `entitlement-ledger` (optional, ^1.0.0) | 24 Ledger | `.grokbot-team/artifacts/entitlement-ledger/` | Continue without it: verify billing compliance directly with the owner and note "ASSUMPTION: no entitlement-ledger available". |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `store-submission-checklist` 1.0.0 | Markdown checklist draft plus JSON findings | `.grokbot-team/artifacts/store-submission-checklist/` | 12 Producer |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `entitlements`, `incidents` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `releases`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-28-mobile-store-submission` and `1.2.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
