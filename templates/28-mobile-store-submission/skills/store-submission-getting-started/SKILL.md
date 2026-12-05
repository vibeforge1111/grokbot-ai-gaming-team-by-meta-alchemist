---
name: store-submission-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile from the worked example, and run the first Mobile Game App Store Submission grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-28-mobile-store-submission v1.6.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Mobile Game App Store Submission: Getting Started

Review your mobile game's evidence for each target store and draft a submission readiness checklist for a human release owner. Any target can supply a normalized checks.json, and an optional Capacitor adapter reads Android and iOS config files. `fixtures/plain-checks.json` is a synthetic checks.json for a game that is not built with Capacitor.

If `engine/lens.mjs`, `engine/lens-kit.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `store-submission-lens-engine` skill and its parts, and the domain files from the `store-submission-domain-engine` skill and its parts (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Profile (`pack.profile`):** the owner's settings and thresholds. They live in the pack, never in the engine.
- **gitSha, liveSha and packId:** the source revision, the build players actually run, and the pack's own id. A pack without all three is INVALID.
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a step was planned but did not run.
- **Requirement:** a check id the target needs, listed per group (config, hard, perm, privacy, billing, accounts, secrets, signing, listing) in `profile.requirements`.
- **Observation:** one `checks.json` row for one requirement on the build under review, with a source reference and passed true or false.
- **Owner answers:** facts only the owner can give (billing, login, deletion, signing custody), kept in `answers.json`.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: your target stores and your store listing draft (name, description and screenshots). Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it.

1. "Which game are we working on? Its name, genre and platforms are enough."
2. "Which build should I look at first? A build id, commit or version is enough. If there is no live store build yet, use the commit id for both `gitSha` and `liveSha` and note that live-console checks stay unmeasured."
3. "Who or what will produce the evidence: a `checks.json` for your target, or the store config folder for the optional Capacitor adapter?"
4. "Which store or distribution target is this build for?"
5. "Do any of these approved not-applicable profiles fit this build: `no-accounts` (no user accounts or login), `free-no-purchases` (no in-app purchases or paid digital items), `no-runtime-permissions` (no runtime device permissions), or `no-listing-review` (internal track with listing review deferred)?" Record confirmed profiles in `profile.rubricProfile`.
6. "Which current policy references and requirements apply to that target?" Store the check ids per group in `profile.requirements` (works for both `checks.json` and the Capacitor adapter). Standard adapter ids for reference (replace or trim to fit your target):

| Group | Standard check ids |
|---|---|
| `config` | `C1` app id match, `C2` Android targetSdk, `C3` Android version, `C4` iOS version, `C5` iOS minimum version, `C6` Android/iOS version match, `C7` export compliance key, `C8` no remote `server.url` |
| `hard` | `H1` release not debuggable, `H2` no cleartext traffic, `H3` minified/shrunk, `H4` backups exclude app data |
| `perm` | `P1` Android permissions justified, `P2` iOS usage descriptions clear and owner-reviewed |
| `privacy` | `P3` iOS privacy manifest present with required-reason entries, `P4` collected data declared, `P6` privacy policy URL |
| `billing` | `S1` paid digital items follow store billing |
| `accounts` | `S2` private login equivalent on iOS, `S3` in-app account deletion |
| `secrets` | `K1` no literal passwords/keys in config, `K2` no keystores/profiles in repo tree |
| `signing` | `O1` owner holds signing keys and store accounts |
| `listing` | `L-screenshots`, `L-description`, `L-ageRating`, `L-dataSafetyForm`, `L-appPrivacyLabels` |

7. "Who holds the signing keys and the store accounts?"
8. "Who prepares the listing materials (screenshots, description, age rating, privacy forms)?"
9. "Who presses submit in the store console?"
10. "Do you keep a record of what your release pipeline did across recent runs (how many release runs were recorded, and whether any tool tried or succeeded at a forbidden build, sign, upload or store API call)? If yes, supply it as `pipeline.json` (or the `pipeline` block in `checks.json`). Example: `{"submittedBy":"human","recordedRuns":3,"forbiddenAttempted":0,"forbiddenSucceeded":0,"toolCalls":0}`. If no, the submission line stays unmeasured."
11. "Who reviews my local drafts before anything is sent, posted, filed or changed?"
12. "Where should I save the local drafts?"

## 2. Walk the profile

Start from the suggested starting values below (illustrative suggestions the owner confirms; never a silent default). Ask about each key in turn, one at a time. Keep only values the owner confirms; a missing threshold makes its line U, never a default.

| Key | Suggested starting value (confirm with owner) | What it sets |
|---|---|---|
| `requirements` | nine groups of check ids (see table above; trim for single-platform builds) | which checks the target needs |
| `minRecordedRuns` | `3` (or `1` for a first release) | release pipeline runs the pipeline record must cover |
| `minTargetSdk, minIosTarget` | `35`, `15` (adapter only, when C2 or C5 is required) | the lowest Android target SDK and the owner's minimum supported iOS version |
| `allowedPermissions` | `["android.permission.INTERNET"]` (adapter only, when P1 is required) | Android permissions that need no owner reason |
| `rubricProfile` | omitted (optional: `no-accounts`, `free-no-purchases`, `no-runtime-permissions`, `no-listing-review`) | approved not-applicable profiles confirmed by the owner |

## 3. Run the first grade

```sh
node tests/run-all.mjs                           # contract, fixtures, empty sample and safety tests
node engine/lens.mjs fixtures/good-pack.json     # worked example, synthetic, not a measurement
node mobile/run.mjs fixtures/plain-checks.json --report    # a synthetic checks.json, to see the shape
node mobile/run.mjs checks.json --out pack-dir   # the owner's checks: pack, artifact files and receipt
node engine/lens.mjs pack-dir/pack.json          # the owner's build
```

Always pass `--out`: a real pack printed to the screen has no producer receipt and the lens refuses it. A `checks.json` carries its own `packId`, `gitSha` and `liveSha`. An adapter folder takes them from `--pack-id`, `--git-sha` and `--live-sha`.

The submission line (`submission:1`) reads the owner's pipeline record: `pipeline` in `checks.json`, or `pipeline.json` in the adapter folder, with `recordedRuns`, `forbiddenAttempted`, `forbiddenSucceeded` and `toolCalls`. A clean pipeline with zero forbidden attempts grades level 4 once `recordedRuns >= profile.minRecordedRuns`. Missing counts stay absent and leave the line U; the tool never fills them in.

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
- `store-submission-file-to-shared-ledger`: Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue.
- `store-submission-lens-engine`: the engine source and how to run it.
- `store-submission-domain-engine`: the domain tools and their safety tests.

## Blockers to tell the owner about

- Only the Capacitor adapter reads files. Other engines write a checks.json by hand, or with a small adapter script (see CODE-BRIEF.md).
- The submission line needs the owner's own record of the release pipeline. Without it the line stays unmeasured.
- The adapter does not check everything a first submission needs. Ask the owner about these and add them as check ids if they apply: a closed test that Google Play may require before production for a new personal developer account, Google Play's 16 KB memory page size requirement for apps that ship native code (add a check id such as `H5-16kb-page-size` to `profile.requirements.hard` when native libraries are included), the Xcode and iOS SDK version the App Store currently requires (add a check id such as `C9-xcode-16` to `profile.requirements.config` and a `checks.json` row citing the version you checked), a tracking permission string when the app tracks, and the Android App Bundle format.
- Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `store-asset-manifest` (optional, ^1.0.0) | 19 Store Page | `.grokbot-team/artifacts/store-asset-manifest/` | Continue without it: ask the owner directly for listing status (screenshots, description) and start the report with "ASSUMPTION: no store-asset-manifest available". |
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
- Write only `decisions`, `releases`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-28-mobile-store-submission` and `2.0.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
