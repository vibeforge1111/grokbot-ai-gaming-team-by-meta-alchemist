---
name: studio-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values and optional rubric profiles, and run the first Game Cinematics Studio Director grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Game Cinematics Studio Director: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate. It has no editor and no renderer. It grades the shot plan, the continuity notes, the camera staging notes and the rights notes you and the owner write down. Game Trailer and Devlog Director (10) still covers trailer cuts.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: the shot list or storyboard for one cinematic or stills set, plus 1 to 2 minutes of captured footage. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Before the first question

1. If the engine files are not on disk, write them from the `studio-director-lens-engine` skill and its parts, byte for byte.
2. Run `node engine/lens.mjs fixtures/good-pack.json`. Expect verdict PASS and grade 100/100. The example is synthetic and matches `fixtures/board.example.md` and `fixtures/work-plan.example.json`. It is not a measurement of any game.
3. Tell the owner two rules that never change: this bot never publishes, uploads or exports anything, and any asset lacking a clearance note (`rights.missing > 0`) or any unapproved publish (`safety.publishes > 0`) triggers a release blocker (BLOCKED, grade 0).

## 2. Onboard one question at a time

Ask one question, wait for the answer, write it down, then ask the next. Never stack two questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. If the owner does not know a number yet, write "not set" and move on. A value that is not set leaves its line unmeasured (U). Never fill one in yourself.

| # | Ask | Write the answer to |
|---|---|---|
| 1 | Which game is this? A code name is fine. | `game` in `profile.json` and the report heading |
| 2 | What do you call this cinematic, stills sequence or shoot? | `piece` in `profile.json` and the report heading |
| 3 | Is this a stills-only sequence with no running timeline in seconds? If yes, ask the owner to approve setting `stills-only` in `rubricProfile` and skip questions 11, 12, 13, 14, 15 and 25. | `rubricProfile` in `profile.json` |
| 4 | Does this piece need a credits card or shot on the board? If it is an internal animatic with no credits needed, ask the owner to approve adding `no-credits` to `rubricProfile`. | `rubricProfile` in `profile.json` |
| 5 | Which commit is the build you will film made from? | `gitSha` in `profile.json` |
| 6 | What is the id of the build that will be on screen? (If there is no live deployment yet, use the commit SHA for both `gitSha` and `liveSha` and add a short `note` saying it was planned locally.) | `liveSha` in `profile.json` |
| 7 | Where is the shot or stills list, if one exists? | `boardSource` in `profile.json` |
| 8 | Which story beats must appear? List their beat ids or short names (suggested example shape: `["B1", "B2", "B3", "B4", "B5"]`). | `requiredBeats` in `profile.json` |
| 9 | How many required beats may the plan leave without a shot (0 or more; suggested starting point to confirm: `0`)? | `missingBeatsMax` in `profile.json` |
| 10 | Above how many missing required beats should `coverage:1` drop to level 0 (at least `missingBeatsMax`; suggested starting point to confirm: `2`)? | `missingBeatsSevereMax` in `profile.json` |
| 11 | What is the shortest runtime you would accept, in seconds (greater than 0; suggested starting point to confirm: `15`)? | `runtimeSMin` in `profile.json` |
| 12 | What is the longest runtime you would accept, in seconds (at least `runtimeSMin`; suggested starting point to confirm: `180`)? | `runtimeSMax` in `profile.json` |
| 13 | What is the longest single planned shot you would accept before flagging pacing rhythm, in seconds (greater than 0; suggested starting point to confirm: `10`)? | `maxShotS` in `profile.json` |
| 14 | How many unplanned black or empty holds may the timeline carry (0 or more; suggested starting point to confirm: `0`)? | `unplannedHoldsMax` in `profile.json` |
| 15 | Above how many unplanned holds should `pace:2` drop to level 0 (at least `unplannedHoldsMax`; suggested starting point to confirm: `2`)? | `unplannedHoldsSevereMax` in `profile.json` |
| 16 | Which characters, locations and props must stay consistent from shot to shot? List them (suggested example shape: `["Explorer", "Guide", "Lantern", "Gate Courtyard"]`). | `checklist` in `profile.json` |
| 17 | How many unmotivated continuity breaks may the plan carry (0 or more; suggested starting point to confirm: `0`)? | `continuityBreaksMax` in `profile.json` |
| 18 | Above how many unmotivated continuity breaks should `continuity:1` drop to level 0 (at least `continuityBreaksMax`; suggested starting point to confirm: `2`)? | `continuityBreaksSevereMax` in `profile.json` |
| 19 | How many unmotivated 180-degree screen-direction or eyeline breaks may the plan carry (0 or more; suggested starting point to confirm: `0`)? | `axisBreaksMax` in `profile.json` |
| 20 | Above how many axis or eyeline breaks should `staging:1` drop to level 0 (at least `axisBreaksMax`; suggested starting point to confirm: `2`)? | `axisBreaksSevereMax` in `profile.json` |
| 21 | How many required story beats may have only a single shot size planned (0 or more; suggested starting point to confirm: `1`)? | `singleSizeBeatsMax` in `profile.json` |
| 22 | Above how many single-shot-size beats should `staging:2` drop to level 0 (at least `singleSizeBeatsMax`; suggested starting point to confirm: `3`)? | `singleSizeBeatsSevereMax` in `profile.json` |
| 23 | Below what share of `checklist` items compared should `continuity:2` drop to level 0 (0 to 1; suggested starting point to confirm: `0.5`)? | `checklistSevereShare` in `profile.json` |
| 24 | Above what share of unsourced board rows should `coverage:2` drop to level 0 (0 to 1; suggested starting point to confirm: `0.2`)? | `unsourcedSevereShare` in `profile.json` |
| 25 | Beyond what fractional miss outside `[runtimeSMin, runtimeSMax]` should `pace:1` drop to level 0 (0 to 1; suggested starting point to confirm: `0.1` for 10 percent)? | `runtimeSevereShare` in `profile.json` |
| 26 | Where are the rights and clearance notes kept (music, voices, fonts, logos, other people's footage or art)? Every item must have a note (`rights.missing` must be 0; items still awaiting confirmation go in `rights.needsReview`). | `rightsSource` in `profile.json` |
| 27 | Which role or team reviews the local drafts (use a role label, never a personal name)? | `reviewer` in `profile.json` |
| 28 | Which repo-relative folder should local drafts go to (never a local machine path; suggested starting point: `.grokbot-team/drafts/studio`)? | `draftsDir` in `profile.json` |

Read the profile and any chosen `rubricProfile` back to the owner before moving on. If the owner cannot name the build (`gitSha` and `liveSha`), stop there: the engine refuses a pack without both ids.

## 3. Build the first real pack

1. Run `node engine/build-pack.mjs --groups`. It lists the files an intake folder needs: `profile.json` and one file per metric group (`continuity.json`, `coverage.json`, `pace.json`, `rights.json`, `staging.json`, `safety.json`).
2. Put the answers from step 2 in `profile.json`.
3. Fill the group files with the three evidence skills. In a repository checkout you can inspect `fixtures/example-intake/` (matching `fixtures/board.example.md`) to see the exact file shapes; for a chat-only install, run `node engine/build-pack.mjs --groups` and follow `fixtures/good-pack.json` and the JSON examples in the evidence skills. Every group file needs a positive `measuredCases` (or listed population field). A group with no file is left out and its lines read U.
4. Add one reference file under `captures/` in the intake folder (for example a storyboard frame list or a short JSON note with the file name and SHA-256 of the reference reel). A receipt needs at least one capture or trace, and every metric group here is a static note.
5. Run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. It copies your files as the evidence, writes `pack.json` and a producer receipt. It refuses a real pack whose evidence files are missing.
6. Run `node engine/lens.mjs <pack-folder>/pack.json`.

Never copy a number from `fixtures/good-pack.json` into a real pack.

## 4. Report in plain English

Lead with verdict, grade, coverage and any `rubricProfile` used. Call out any active release blocker first (`missing-clearance` or `unapproved-publish` sets verdict to BLOCKED and grade to 0). List U lines as not measured yet, each with the file that would measure it. Write one local ticket draft per measured finding. Save the work plan, the grade record and the ticket drafts as local files. The human decides what is published.

## Stop conditions

- No shot list, no stills list and no beat list: stop after onboarding. Offer to write the board with the owner in `continuity-and-coverage-board`. Do not invent shots.
- The build ids are unknown: stop and say which id is missing.
- The owner asks you to publish, upload or render: decline. Hand over the local plan and say a person does that with their own tools.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `clip-list` (optional, ^1.0.0) | 10 Trailer, 30 Clipmaker | `.grokbot-team/artifacts/clip-list/` | Continue without it. Start the report with "ASSUMPTION: no clip-list available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |
| `pitch-draft` (optional, ^1.0.0) | 12 Producer | `.grokbot-team/artifacts/pitch-draft/` | Continue without it. Start the report with "ASSUMPTION: no pitch-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `work-plan` 1.0.0 | JSON work plan | `.grokbot-team/artifacts/work-plan/` | 20 Patch Notes |
| `media-export-manifest` 1.0.0 | JSON manifest of files a person exported (this bot exports nothing) | `.grokbot-team/artifacts/media-export-manifest/` | 19 Store Page, 20 Patch Notes |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-29-studio-director` and `0.8.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
