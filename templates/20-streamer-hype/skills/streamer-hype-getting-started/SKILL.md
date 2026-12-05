---
name: streamer-hype-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Streamer Scout, Patch Notes & Update Hype Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-20-streamer-hype-director v1.9.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set the capture frame-time overhead budget (`maxCaptureOverheadMs`) in your game profile; if target devices need separate budgets, grade one pack per device.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.

> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Streamer Scout, Patch Notes & Update Hype Director: Getting Started

Match streamers and creators to your game's audience and turn verified build changes into patch notes and update posts for players.

This template fits any game. Spectator, streamer-mode and season features apply only if your game has them. "Update Hype" in the name means the build-up to each update, or to each season when your game runs them.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs`, `engine/check-intake.mjs` or `fixtures/good-pack.json` are not on disk yet, write all seven files byte for byte from the `streamer-hype-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: your latest build's change list (commits or notes), plus the kind of streamers you want to reach. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Start every profile value from `fixtures/good-pack.json` and ask the owner to confirm or replace it; the sample values are synthetic examples, never defaults.

1. Which game are we working on?
2. Which build should we check (a commit `gitSha` and running build id `liveSha`)? If the build has no live deployment yet, use the commit SHA for both `gitSha` and `liveSha` and add a short note in `profile.json`; live capture and spectator checks stay U until a running build is captured.
3. What produces the evidence pack: a CI job or a manual capture?
4. How do you update the game: one release with occasional patches, regular updates, or seasons? This sets the rhythm for patch notes. Season wording is used only if you run seasons.
5. Does your game have built-in recording, replays or clip export? If not (creators capture externally with OBS or system capture), ask the owner up front to approve `no-built-in-recording` in `rubricProfile`: `capture-reliability:1` and `:2` read N/A and their 20 points are shared over the remaining lines.
6. Does your game have a streamer mode, or ever show player names, chat or account details on screen? If the answer to both is no, ask the owner up front to approve `no-streamer-mode` in `rubricProfile`: `creator-controls:1` reads N/A, `creator-controls:2` takes its points and the redaction blockers no longer apply.
7. Does your game have a spectator mode, a live watch view or a public feed of live play? If not, ask the owner up front to approve `no-spectator-mode` in `rubricProfile`: the spectator lines read N/A, their 20 points are shared over the other eight lines, and the spectator release blockers no longer apply.
8. Does your game create share or watch links? If not, ask the owner up front to approve `no-share-links` in `rubricProfile`: `creator-controls:2` reads N/A and `creator-controls:1` takes the pillar's 20 points.
9. Does this run include creator shortlisting and outreach, or only patch notes and stream features? If there is no creator outreach this run, ask the owner up front to approve `no-outreach` in `rubricProfile`: `player-safety:2` reads N/A, `player-safety:1` takes the pillar's 20 points, and the `outreach-auto-sent` blocker no longer applies, so a patch-notes-only run can reach PASS. Skip questions 16 and 17.
10. Only if your game has built-in recording: what is the maximum p95 frame production time overhead in milliseconds that recording may add (`maxCaptureOverheadMs`, one scalar budget applied across tested devices, or run separate packs per device)? Suggested starting value to confirm (never a default): 1.5 ms.
11. Only if your game has built-in recording: how many paired frames (capture off vs on of the same replay) are required for level 4 (`minCaptureFrames`)? Suggested starting value to confirm (never a default): 1800 to 3600 frames (30 to 60 seconds at 60 fps).
12. Only if your game has a spectator mode: at which resolutions do creators stream or record your game? This sets `streamResolutions` (suggested starting value to confirm: `["1920x1080", "1280x720"]`).
13. Only if your game has share links: what query key tag should every link carry, so you can tell where visits come from? This sets `shareTag` (suggested starting value to confirm: `"from="`).
14. Only if your game has a spectator or streaming mode: what may a spectator see? This sets the information policy.
15. Only if your game has a spectator or streaming mode: how long must a feed lag behind live play? This sets `minStreamDelayMs`. The delay has to be long enough that what a viewer sees is no longer useful to a player in the same match. That is usually tens of seconds to a few minutes, not a fraction of a second. Suggested starting value to confirm (never a default): 120000 ms (two minutes).
16. Only if this run includes creator outreach: which creators or communities already play games like yours? These are starting points for the shortlist.
17. Only if this run includes creator outreach: what are your brand and age rules for creator outreach safety checks (topics, language or age-rating limits a shortlisted creator must meet)? Keep these rules in your notes for `creator-shortlist-scout`.
18. Does your game include intentional audience-participation features (such as viewer votes or chat-spawned events)? If yes, list the owner-approved viewer actions so `player-safety:1` counts only unintended outcome changes; if no, note that viewer and creator features must stay strictly read-only.
19. Only if built-in recording or spectator mode applies: what are your approved case inventories for `profile.cases` (`capturePairs` for built-in recording devices and `partnerFeeds` for spectator feeds)? (`profile.cases.shippedClaims` is added later by `git-diff-patch-notes-hype-compiler` once you approve the draft patch note lines.) In a full repo clone, see `fixtures/example-intake/profile.json` for a labelled synthetic layout (not bundled in a skills-only install).
20. Who reviews the local drafts: patch notes, outreach messages and findings?

Read the profiles you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-built-in-recording", "no-spectator-mode"]` in `pack.profile`. An N/A line is not U and not a defect, and the verdict can reach PASS.

Before grading a real pack, match its build and profile to what the owner approved. Record unavailable capture or execution as NOT_RUN. Run `node engine/lens.mjs --meta` to see the population each line needs (the list or count of things measured, such as share links or patch note lines).

## 2. What you provide

- An evidence pack (JSON) with `status: "VALID"`, a `liveSha`, a `gitSha` and a `packId` (all three are required), and an `artifacts` list. Every metric group names the artifact id it came from.
- Metric groups this engine reads: `recording` (capture), `captureCost` (trace), `spectatorPolicy` (capture), `spectatorRead` (capture), `spectatorLinks` (capture), `streamerMode` (capture), `links` (trace), `notes` (static), `claims` (static), `fairness` (trace), and `creatorLog` (static). Because a group JSON file holds static numbers, any group whose lines need `capture` or `trace` evidence must name a file from `captures/` or `traces/` in its `"artifact"` field (see `fixtures/example-intake/`).
- Profile thresholds in `pack.profile`. A missing threshold makes its line U, never a default.
- Receipts: one result row per test case agreed in `profile.cases`, with the measured values. For example, one `shippedClaims` row per patch note line with its commit, `inRange` (from `git merge-base --is-ancestor <commit> <liveSha>`) and `switchState` (`"enabled"` for a flagged feature, `"not-flagged"` for a plain bug fix, `"disabled"` if switched off).
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect. A feature your game does not have (for example built-in recording or a spectator mode) also stays out of the pack; when an approved profile covers it, its lines read N/A instead of U.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                     # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out <pack-folder>   # build a real pack with producer receipt
node engine/lens.mjs <pack-folder>/pack.json                     # your build
node engine/lens.mjs --meta                                      # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json          # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `blocking` and `unmeasuredBlockers`, and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- Name the approved rubric profiles used next to the grade. List U lines as "not measured yet" with the capture that would measure them. Never label a U line "does not apply" on your own: a line reads N/A ("does not apply") only through an owner-approved rubric profile (`no-built-in-recording`, `no-spectator-mode`, `no-share-links`, `no-streamer-mode`, `no-outreach`). Never call U or N/A lines defects.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: capture-reliability:1, capture-reliability:2, spectator-comprehension:1, spectator-comprehension:2, creator-controls:1, creator-controls:2, truthful-claims:1, truthful-claims:2, player-safety:1, player-safety:2.

## 5. Skills in this template

- `git-diff-patch-notes-hype-compiler`: patch notes where every line maps to a commit and every claim matches the shipped build. Fills `notes` and `claims` (truthful-claims:1 and 2) and writes `.grokbot-team/artifacts/patch-notes-draft/`.
- `stream-and-replay-features-review`: recording, capture cost, streamer mode, share links, fairness and, if your game has one, the spectator view and stream delay. Fills `recording`, `captureCost`, `streamerMode`, `links`, `fairness`, and for spectator games `spectatorPolicy`, `spectatorRead` and `spectatorLinks`.
- `creator-shortlist-scout`: a creator shortlist with opened dated sources, brand-safety checks, disclosure-ready local outreach drafts and zero automated sends. Fills `creatorLog` (`player-safety:2`) and writes `.grokbot-team/artifacts/creator-shortlist/`.
- `streamer-hype-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Recording checks need a real capture of your build; nothing is published or sent by the agent. Automated outreach (`creatorLog.outreachAutoSent > 0`) blocks release unless `no-outreach` is approved for a patch-notes-only run.
- If your game has a spectator or streaming mode, a measured stream delay or spectator information failure blocks release. If your game has a streamer mode or shows names, an exposed name or sensitive detail in a capture blocks release; without either, the `no-streamer-mode` profile switches those blockers off.

Use the same scene and build for paired capture-on and capture-off runs. Reopen the export and, if your game has spectators, compare spectator views to the approved information and delay policy.

Before capture, agree on the case IDs and expected values in `profile.cases`. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case under `receipts`, including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

## Stop

- A required threshold, approved case inventory or build id (`gitSha` and `liveSha`) is missing: stop and ask the owner. Never invent a default or grade an unnamed build.
- A required capture or trace is missing, comes from a different build, or fails `engine/check-intake.mjs`: stop, record `NOT_RUN` for affected lines, and ask for a valid capture.
- A capture leaks unredacted real player names, personal data or secrets: do not copy the personal data into the report or tickets; redact it, record the leak count so the release blocker fires, and stop for human review.
- The owner asks you to publish patch notes or contact creators directly: refuse and keep every message, shortlist and patch note as a local draft for human review.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `change-list` (optional, ^1.0.0) | the owner, 16 Splat Cleaner, 18 Bug Desk | `.grokbot-team/artifacts/change-list/` | Continue: build the change list from the repository history for the shipped range; without repository access, record NOT_RUN for patch notes. |
| `economy-change-list` (optional, ^1.0.0) | 06 Economy | `.grokbot-team/artifacts/economy-change-list/` | Continue without it. Start the report with "ASSUMPTION: no economy-change-list available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `balance-patch-draft` (optional, ^1.0.0) | 26 Balance Patch | `.grokbot-team/artifacts/balance-patch-draft/` | Continue without it. Start the report with "ASSUMPTION: no balance-patch-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `clip-list` (optional, ^1.0.0) | 10 Trailer, 30 Clipmaker | `.grokbot-team/artifacts/clip-list/` | Continue without it. Start the report with "ASSUMPTION: no clip-list available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `media-export-manifest` (optional, ^1.0.0) | 10 Trailer, 29 Studio | `.grokbot-team/artifacts/media-export-manifest/` | Continue without it. Start the report with "ASSUMPTION: no media-export-manifest available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `store-asset-manifest` (optional, ^1.0.0) | 19 Store Page | `.grokbot-team/artifacts/store-asset-manifest/` | Continue: outreach drafts leave out the press kit link and say so. |
| `fairness-findings` (optional, ^1.0.0) | 15 Server Fairness | `.grokbot-team/artifacts/fairness-findings/` | Continue without it. Start the report with "ASSUMPTION: no fairness-findings available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `work-plan` (optional, ^1.0.0) | 12 Producer, 29 Studio | `.grokbot-team/artifacts/work-plan/` | Continue without it. Start the report with "ASSUMPTION: no work-plan available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `patch-notes-draft` 1.0.0 | Markdown draft plus a JSON map from each line to its change | `.grokbot-team/artifacts/patch-notes-draft/` | 23 Support Desk |
| `creator-shortlist` 1.0.0 | JSON with outreach drafts | `.grokbot-team/artifacts/creator-shortlist/` | the owner |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases`, `balance` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `releases`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-20-streamer-hype-director` and `2.5.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
