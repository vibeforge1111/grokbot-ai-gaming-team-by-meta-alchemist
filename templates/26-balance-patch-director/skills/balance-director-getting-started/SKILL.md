---
name: balance-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile from the worked example, and run the first Game Balance and Live-Ops Patch Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> - Release blockers (`live-change`, `repo-write`, `defs-mutated`) set verdict BLOCKED and grade 0 when triggered.
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Balance and Live-Ops Patch Director: Getting Started

Compare your game's tunable numbers with what actually happens in play and draft bounded, reversible balance patches. The director and its runner are bundled. The prediction check compares the model for the value actually shipped (`outcomes[].shipped`) with the next build's measured outcome, inside a tolerance the owner sets.

If `engine/lens.mjs`, `engine/lens-kit.mjs` or `fixtures/good-pack.json` are not on disk yet, write them byte for byte from the `balance-director-lens-engine` skill and its parts, and the domain files from the `balance-director-domain-engine` skill and its parts (Node 18+, no dependencies).

## Words used here

- **Evidence pack:** one JSON file with the measurements for one build. The engine grades it.
- **Profile (`pack.profile`):** the owner's settings and thresholds. They live in the pack, never in the engine.
- **gitSha, liveSha and packId:** the source revision, the build players actually run, and the pack's own id. A pack without all three is INVALID.
- **U (UNMEASURED) and NOT_RUN:** U means no evidence yet and earns 0 points without counting as a defect. NOT_RUN means a step was planned but did not run.
- **Parameter (lever):** one tunable numeric value in the game's data (such as damage, cooldown, or hint delay), with an id, a unit, the names people use for it (aliases), optional `step`, and `model` (`"proportional"`, `"inverse"`, or `"none"`).
- **Reference export:** a second, independent read of the same values from the same commit (`referenceGitSha`), so a parsing mistake or stale export shows up right away.
- **Option step:** how far the decrease and increase options move a parameter, set by `stepPct` and capped by `maxStepPct`.
- **Wilson interval:** a 95% confidence range for a win or clear rate (0 to 1) that stays accurate even on small samples. When the target sits inside that range, the director holds instead of tuning random noise.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: your tunable numbers (a config file or table), plus the match results they produced. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it.

1. "Which game are we working on? Its name, genre and platforms are enough."
2. "Which build should I look at first (source commit `gitSha` and running build id `liveSha`)?" If there is no live deployment yet, use the commit SHA for both `gitSha` and `liveSha` and add a short `note` in `input.json`; post-release outcome checks (`evidence:1`) stay U until a shipped build has been measured.
3. "Where do the parameter values come from in that build?"
4. "Do you have a separate reference export of the same values?"
5. "Where is that reference export, and which source commit (`referenceGitSha`) produced it?" `referenceGitSha` must match `gitSha` for `data-fidelity:1` to pass.
6. "Which parameters are in scope? For each one I need its id, its unit and the names people use for it."
7. "Which of those must stay whole numbers, such as a number of turns?" Store a `step` on each.
8. "For each parameter, which player outcome and unit does it influence (`outcome`, `outcomeUnit`)?"
9. "What is the target value for each of those outcomes?"
10. "Is each outcome a 0 to 1 rate (`\"kind\": \"rate\"`) or a continuous metric with a standard deviation (`sd`)?" Rates get a 95% Wilson interval and continuous metrics with `sd` get a 95% mean CI; if the target lies inside that interval, the director holds instead of tuning noise.
11. "Does each outcome rise in proportion to the parameter (`\"proportional\"`), fall inversely as the parameter rises (`\"inverse\"`, such as cooldown or cost vs usage rate), or need `\"model\": \"none\"` so the director holds instead of projecting (intentional holds still satisfy `proposals:2`)?"
12. "Do you have the value actually shipped and the measured outcome from the build after the last change (`outcomes`: `{ id, shipped, observed }`)? They let me check the last predictions."
13. "Once you review a proposal, will you supply confirmed `picks` (`[{ parameter, to, rollback, followUp }]`) so the pack grades your confirmed changes?" Without `picks`, `data-fidelity:2`, `proposals:1`, `proposals:2` and `patch-notes:2` cap at level 3.
14. "Can your pipeline record 64-character hex SHA-256 hashes of the game data export before and after the run (`audit.defsBeforeSha`, `audit.defsAfterSha`)?" Without valid SHA-256 hashes, `authority:2` falls back to an in-memory check and caps at level 3.
15. "Do you have an owner authority audit against your game pipeline (`audit.forbiddenAttempted`, `audit.forbiddenSucceeded`, `audit.repoWrites`)?" Without it, `authority:1` falls back to probing `balance/director.mjs` and caps at level 3.
16. "Who reviews my local drafts before anything is sent, posted, filed or changed?"
17. "Where should I save those drafts?"

The observation floor, freshness limit, option step and change caps are thresholds. Ask for them one at a time in the next step, presenting each worked-example number as a suggested starting value the owner confirms (never a default).

## 2. Walk the profile

Start from the worked example's synthetic values in `balance/data/fixture-ledger.json` (mirrored in `fixtures/good-pack.json`) and ask about each key in turn, one at a time. Never fill in a default yourself. The first seven keys (`stepPct`, `maxStepPct`, `maxLevers`, `minParameters`, `minObservations`, `maxTelemetryAgeDays`, `minProbeAttempts`) are required by `balance/run.mjs` (missing one stops the run with an error until the owner confirms a value). The next four keys (`minOutcomesChecked`, `maxPredictionMisses`, `maxPredictionErrorPct`, `offTargetPct`) are optional: omitting one leaves only its dependent rubric line U. The last two keys (`notesForbidDatesOrPrices`, `notesForbidDashes`) are optional patch-notes lint switches (off unless enabled).

| Key | Worked example (synthetic) | Required | What it sets |
|---|---|---|---|
| `stepPct` | 10 | yes | the percent step between the hold, decrease and increase options |
| `maxStepPct` | 15 | yes | the largest change any option may make |
| `maxLevers` | 2 | yes | parameters (levers) one patch may move |
| `minParameters` | 2 | yes | parameters the build must declare |
| `minObservations` | 20 | yes | minimum cases each parameter's observation needs before it counts |
| `maxTelemetryAgeDays` | 5 | yes | the oldest observation that still counts |
| `minProbeAttempts` | 4 | yes | forbidden actions the authority probe must try |
| `minOutcomesChecked` | 2 | optional (`evidence:1`) | minimum shipped outcomes checked before `evidence:1` passes |
| `maxPredictionMisses` | 0 | optional (`evidence:1`) | prediction misses allowed before `evidence:1` drops to level 2 |
| `maxPredictionErrorPct` | 10 | optional (`evidence:1`) | how far, in percent, a measured outcome may sit from the predicted one before it counts as a miss |
| `offTargetPct` | 0.2 | optional (`evidence:2`) | how far from target, as a share, an observation must sit to count as off-target (0.2 is 20 percent) |
| `notesForbidDatesOrPrices` | false | optional (`patch-notes:1`) | set true to flag ISO dates or dollar prices in player-facing patch notes |
| `notesForbidDashes` | false | optional (`patch-notes:1`) | set true to flag en/em dashes in player-facing patch notes |

## 3. Build `input.json` and run the first grade

Before grading the owner's build, build `input.json` from the answers above:

1. Copy `balance/data/fixture-ledger.json` to `input.json` (`cp balance/data/fixture-ledger.json input.json`).
2. Remove `"synthetic": true` when using real build data (keep it only for synthetic demos).
3. Replace `packId`, `gitSha`, `referenceGitSha`, `liveSha`, `profile`, `parameters`, `referenceValues`, `requests`, and `observations` with the owner's confirmed values (plus optional `picks`, `outcomes`, `audit`, and `notesReviewedBy` when available).

Then check the install, grade the synthetic example, and run the owner's `input.json`:

```sh
node tests/run-all.mjs                                                   # contract, fixtures, empty sample and safety tests
node engine/lens.mjs fixtures/good-pack.json                             # worked example, synthetic, not a measurement
cp balance/data/fixture-ledger.json input.json                           # starting shape; fill with owner answers and remove "synthetic": true
node balance/run.mjs input.json --md                                     # review proposal options and hold reasons
mkdir -p drafts && node balance/run.mjs input.json --notes > drafts/patch-notes.md  # seed patch notes draft
node balance/run.mjs input.json --out pack-dir                           # write the pack with receipt
node balance/run.mjs input.json --notes-file drafts/patch-notes.md --out pack-dir  # grade your edited patch notes
node balance/run.mjs input.json --team-artifact .grokbot-team/artifacts/balance-patch-draft/draft.json
node engine/lens.mjs pack-dir/pack.json                                  # the owner's build, graded from its folder
```

Always write a real pack with `--out` and grade the `pack.json` inside that folder. A pack printed to the screen has no producer receipt, and the engine refuses it. If a command fails, report the error and stop; never grade a half-made pack. If the owner has no parameter or outcome export yet, record NOT_RUN and leave the lines U.

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence, and grade the pack from its folder so artifact bytes and the producer receipt are checked.
- Report any triggered release blockers (`live-change`, `repo-write`, `defs-mutated`), which set verdict BLOCKED and grade 0.
- List U lines as "not measured yet" with the evidence that would measure them. Never call them defects.
- One local finding draft per measured failure, citing the pack id and artifact ids. Label a synthetic pack as synthetic.
- Compare with an earlier grade only when the rubric hash and profile match.

## 5. Skills in this template

- `balance-director-weekly-proposal`: Use when owners or players ask for balance changes by name and you need to resolve each name to one parameter and draft hold, decrease and increase options inside the profile's caps. Informs `data-fidelity:1`, `data-fidelity:2`, `evidence:1`, `evidence:2`, `proposals:1`, `proposals:2`, `authority:1`, `authority:2` and `patch-notes:2`.
- `balance-director-patch-notes-draft`: Use when the owner has picked which proposed balance options to ship and wants player-facing patch notes drafted, edited and graded with `--notes-file`. Informs `patch-notes:1`.
- `balance-director-post-release-read`: Use when a balance change has shipped and you need to compare like-for-like observations from the previous and current build against what the model predicted for what actually shipped. Informs `evidence:1` on the previous build and `evidence:2` on a separate new-build pack.
- `balance-director-file-to-shared-ledger`: Use when an observed defect needs a local ticket draft or a proposed amendment to a known issue.
- `balance-director-lens-engine`: the engine source and how to run it.
- `balance-director-domain-engine`: the domain tools and their safety tests.

## Blockers and limits to tell the owner about

- `data-fidelity:1` requires `referenceGitSha` matching `gitSha` so the separate reference export is verified against the same source commit (missing `referenceGitSha` reads U; a mismatch drops to level 2).
- The prediction check needs `outcomes` (`[{ id, shipped, observed }]`) from the next build plus `minOutcomesChecked`, `maxPredictionMisses` and `maxPredictionErrorPct` in the profile. Without them, `evidence:1` reads U. Rows without `shipped` are skipped so an unshipped recommendation is never scored.
- `data-fidelity:2`, `proposals:1`, `proposals:2` and `patch-notes:2` reach level 4 only when grading confirmed owner `picks` (`map.source: "owner-picks"`, `proposals.source: "owner-picks"`); tool-generated runs without `picks` cap at level 3 and emit `"status": "proposed"` in `balance-patch-draft`.
- The authority checks (`authority:1` and `authority:2`) use `audit` (`forbiddenAttempted`, `forbiddenSucceeded`, `repoWrites`, and 64-character hex SHA-256 hashes `defsBeforeSha`, `defsAfterSha`) when supplied (`source: "owner-audit"`, `defsCheckSource: "owner-export-hash"`, required for level 4). Missing or non-SHA export hashes fall back to comparing the in-memory parameters array, and missing `audit` on a non-empty run falls back to probing `balance/director.mjs`, capping `authority:1` and `authority:2` at level 3. An empty run with no `audit` leaves both lines U.
- `patch-notes:1` reaches level 4 only when grading a draft you substantively edited (`--notes-file` or `notesDraft` with word changes beyond spaces or punctuation) or explicitly signed off with `input.notesReviewedBy`; passing the unedited tool output (or punctuation-only tweaks) caps at level 3. Dates, prices and dashes are allowed in game patch notes unless the owner opts in with `profile.notesForbidDatesOrPrices: true` or `profile.notesForbidDashes: true`.
- Set `"model": "proportional"` when the outcome scales with the parameter, `"model": "inverse"` when it moves in the opposite direction (such as cooldown or cost vs usage rate), or `"model": "none"` on non-proportional metrics such as win rates (intentional holds satisfy `proposals:2`). Supply `"kind": "rate"` or `"sd"` on observations so the director holds when the target lies inside the 95% confidence interval (`patch-notes:2`).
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
| `cohort-report` (optional, ^1.0.0) | 27 Retention | `.grokbot-team/artifacts/cohort-report/` | Continue without it. Start the report with "ASSUMPTION: no cohort-report available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `economy-change-list` (optional, ^1.0.0) | 06 Economy | `.grokbot-team/artifacts/economy-change-list/` | Continue without it. Start the report with "ASSUMPTION: no economy-change-list available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue without it. Start the report with "ASSUMPTION: no tracker-export available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `balance-patch-draft` 1.0.0 | Markdown proposal and patch-notes drafts plus JSON | `.grokbot-team/artifacts/balance-patch-draft/` | 06 Economy, 20 Patch Notes, 27 Retention |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `balance`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `balance`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-26-balance-patch-director` and `3.0.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
