---
name: studio-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first Studio Director grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Studio Director: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate. It has no editor and no renderer. It grades the shot plan, the continuity notes and the rights notes you and the owner write down. Trailer Director (10) still covers trailer cuts.

## 1. Before the first question

1. If the engine files are not on disk, write them from the `studio-director-lens-engine` skill, byte for byte.
2. Run `node engine/lens.mjs fixtures/good-pack.json`. Expect verdict PASS and grade 100/100. The example is synthetic. It is not a measurement of any game.
3. Tell the owner one rule that never changes. This bot never publishes, uploads or exports anything. It writes local plans and drafts for a person to act on.

## 2. Onboard one question at a time

Ask one question, wait for the answer, write it down, then ask the next. Never stack two questions in one message. If the owner does not know a number yet, write "not set" and move on. A value that is not set leaves its line unmeasured (U). Never fill one in yourself.

| # | Ask | Write the answer to |
|---|---|---|
| 1 | Which game is this, and what do you call this cinematic, stills sequence or shoot? A code name is fine. | the report heading |
| 2 | Which commit is the build you will film made from? | `gitSha` in `profile.json` |
| 3 | What is the id of the build that will be on screen? | `liveSha` in `profile.json` |
| 4 | Where is the shot or stills list, if one exists? | the board's source |
| 5 | Which story beats must appear? List them, one per line. | the beat list in the work plan |
| 6 | You listed N beats. Should the plan be refused if it names fewer than N? If the floor is lower, say the number. | `requiredBeatsMin` |
| 7 | How many required beats may the plan leave without a shot? Most owners say 0. | `missingBeatsMax` |
| 8 | What is the shortest runtime you would accept, in seconds? | `runtimeSMin` |
| 9 | What is the longest runtime you would accept, in seconds? | `runtimeSMax` |
| 10 | Which characters, locations and props must stay the same from shot to shot? | the continuity checklist |
| 11 | How many continuity breaks may the plan carry? Most owners say 0. | `continuityBreaksMax` |
| 12 | Where are the rights and clearance notes kept (music, voices, fonts, logos, other people's footage or art)? | the rights notes |
| 13 | How many items may lack a clearance note? Most owners say 0. | `rightsMissingMax` |
| 14 | Who reviews the local drafts, and which folder should they go to? | the report heading |

Do not ask about `publishes`. Write `"publishes": 0` in the profile. This bot never publishes, so any other value is wrong.

If the owner cannot name the build (questions 2 and 3), stop there. The engine refuses a pack without both ids, so there is no grade yet. Say which id is missing.

## 3. Build the first real pack

1. Run `node engine/build-pack.mjs --groups`. It lists the files an intake folder needs: `profile.json` and one file per metric group (`continuity.json`, `coverage.json`, `pace.json`, `rights.json`, `safety.json`, `identity.json`).
2. Put the answers from step 2 in `profile.json`.
3. Fill the group files with the three evidence skills. Every group file needs a positive `measuredCases`: the number of shots, beats or items you actually checked for that group. A group with no file is left out and its lines read U.
4. Add one reference file under `captures/` in the intake folder. A receipt needs at least one capture or trace, and every metric group here is a plain note. Use something the plan was made from: the storyboard frame list, or a short JSON note with the file name and SHA-256 of the animatic or reference reel.
5. Run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. It copies your files as the evidence, writes `pack.json` and a producer receipt. It refuses a real pack whose evidence files are missing.
6. Run `node engine/lens.mjs <pack-folder>/pack.json`.

Never copy a number from `fixtures/good-pack.json` into a real pack.

## 4. Report in plain English

Lead with verdict, grade and coverage. List U lines as not measured yet, each with the file that would measure it. Write one local ticket draft per measured finding. Save the work plan, the grade record and the ticket drafts as local files. The human decides what is published.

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
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-29-studio-director` and `0.2.0`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT`. Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
