---
name: game-clipmaker-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, set the profile values, and run the first Game Clipmaker grade."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Game Clipmaker: Getting Started

This bot is a preview. It works and its tests pass, but it is not held to the release standard. Do not treat the grade as a release gate. It has no detector and no encoder. It grades the moment list and the clip notes you and the owner write down.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: one recorded match or play session (a file or a link), plus where the clips will be posted. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Before the first question

1. If the engine files are not on disk, write them from the `game-clipmaker-lens-engine` skill and its parts, byte for byte, and write `engine/check-clips.mjs` from the `clip-list-safety-and-identity` skill.
2. Run `node engine/lens.mjs fixtures/good-pack.json`. Expect verdict PASS and grade 100/100. The example is synthetic. It is not a measurement of any game.
3. Tell the owner two rules that never change and are enforced as release blockers (verdict BLOCKED, grade 0). This bot never uploads, posts or shares a clip. Other players' names, chat and voice must be hidden by a person before any clip leaves this machine; the grade is blocked while any listed clip still shows or plays them.

## 2. Onboard one question at a time

Ask one question, wait for the answer, write it down, then ask the next. Never stack two questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Write profile answers into the intake folder's `profile.json` (your game profile, separate from the template root's `bot-profile.json` avatar file). Suggested starting values below are only suggestions the owner must confirm or replace; if the owner does not know a number yet, write "not set" and move on. Any threshold that the lens reads and that is not set leaves its line unmeasured (U); never fill one in yourself.

| # | Ask | Write the answer to |
|---|---|---|
| 1 | Which game is this? A code name is fine. | the report heading |
| 2 | Which commit was the recorded build made from? | `gitSha` in the intake `profile.json` |
| 3 | What is the id of the build that was actually played in the recordings? (If there is no live deployment yet, use the commit id for both and add a `note` saying it is a local build.) | `liveSha` in the intake `profile.json` |
| 4 | Are you exporting silent clips (muted loops with no audio)? | skip question 5 if no |
| 5 | If you answered yes to silent clips, do you approve the `silent-clips` rubric profile so `safety:2` reads N/A and `safety:1` takes 20 points? | `"rubricProfile": "silent-clips"` (only if approved) |
| 6 | Where are the recordings, or the moment log, on this machine? | the `source` of each clip |
| 7 | What is the smallest number of peak moments that makes a useful list (suggested starting value: 3)? | `momentsMin` |
| 8 | Within how many opening seconds must a clip land its visual hook (suggested starting value: 2.5)? | `hookWindowS` |
| 9 | How many listed clips must land a clear visual hook within `hookWindowS` seconds (suggested starting value: 3)? | `earlyHookMin` |
| 10 | What is the shortest clip you would share, in seconds (suggested starting value: 4)? | `durationSMin` |
| 11 | What is the longest clip you would share, in seconds (suggested starting value: 30)? | `durationSMax` |
| 12 | How many seconds of lead-in before the trigger must every clip include (suggested starting value: 2)? | `leadInSMin` |
| 13 | How many seconds of tail after the trigger or result must every clip include (suggested starting value: 1)? | `tailSMin` |
| 14 | How many clips must be timed for full marks on duration (suggested starting value: 3)? | `minClipsForFullScore` |
| 15 | May two clips reuse the same seconds of footage (suggested starting value: 0)? | `overlapMax` |
| 16 | How many listed clips may be unwatchable without missing context (suggested starting value: 0)? | `unwatchableMax` |
| 17 | What target aspect ratio are you framing clips for (suggested starting value: `"9:16"`)? | `targetAspect` |
| 18 | What safe-area specification applies to that aspect ratio (suggested starting value: `"9:16 vertical, top 15% and bottom 20% clear"`)? | `safeAreaSpec` |
| 19 | How many clips may miss `safeAreaSpec` before `clarity:1` fails (suggested starting value: 0)? | `safeAreaMissesMax` |
| 20 | How many clips may lack captions for sound-off feeds (suggested starting value: 0)? | `captionMissesMax` |
| 21 | Besides other players' names, chat and voice, what else must be hidden (for example account ids, a debug overlay, a stream key, an email on screen)? | the hide list in the report |
| 22 | Who holds the rights to the recordings and to any music or voices in them? | the rights notes |
| 23 | Where are those rights notes kept? | the rights notes path |
| 24 | How many clips may lack a rights note (suggested starting value: 0)? | `rightsMissingMax` |
| 25 | If audio is in scope (not `silent-clips`), what per-clip short-term (3 s max) or integrated audio loudness range in LUFS do you target (suggested starting value: `[-16, -12]`)? | `loudnessLufsBand` |
| 26 | If audio is in scope (not `silent-clips`), what is the maximum allowed true peak in dBTP (suggested starting value: `-1`)? | `truePeakDbtpMax` |
| 27 | Who reviews the local drafts? | the report heading |
| 28 | Which local folder should the drafts go to? | the output path |

Do not ask for a redaction-miss limit or an upload limit. Both are hard zero release blockers (`clarity.redactionMisses == 0` and `safety.uploads == 0`): any miss or upload sets verdict to BLOCKED and grade to 0.

If the owner cannot name the build (questions 2 and 3), stop there. The engine refuses a pack without both ids, so there is no grade yet. Say which id is missing and how to find it.

## 3. Build the first real pack

1. Run `node engine/build-pack.mjs --groups`. It lists the files an intake folder needs: `profile.json`, evidence files under `traces/`, `captures/` and `static/`, and one JSON file per metric group (`detection.json` and `timing.json` cite a `trace`; `clarity.json` cites a `capture`; `rights.json` and `safety.json` cite a `static` file).
2. Put the confirmed answers from step 2 in the intake folder's `profile.json`. (In a repo clone, see `fixtures/example-intake/` for a labelled synthetic example with sample evidence files you can build right away; a skills-only install builds directly from your own intake folder.)
3. Fill the group files with the three evidence skills, place your clip list at `<intake-folder>/clip-list.json`, and run `node engine/check-clips.mjs <intake-folder>/clip-list.json --intake <intake-folder> --write` (write `engine/check-clips.mjs` from `clip-list-safety-and-identity` if it is not on disk) so durations, lead-ins, tails, overlaps, missing rights/builds, clip-list validity and metadata scans for handles starting with `@`, emails and `chat:` quotes are derived directly from the clip list rather than hand-typed (bare player names still require the by-eye step, and `--write` keeps any higher count you recorded). Every group file needs a positive `measuredCases` (clips in the list). A group with no file is left out and its lines read U.
4. Run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. It automatically runs `engine/check-intake.mjs` against `<intake-folder>/clip-list.json` (refusing schema errors or mismatched group counts), copies your files as the evidence, and writes `pack.json` with a producer receipt. It refuses a real pack whose evidence files are missing.
5. Run `node engine/lens.mjs <pack-folder>/pack.json`.

Never copy a number from `fixtures/good-pack.json` into a real pack.

## 4. Report in plain English

Lead with verdict, grade and coverage. List U lines as not measured yet, each with the file that would measure it. Write one local ticket draft per measured finding. Save the clip list, the grade record and the ticket drafts as local files. The human decides what is shared.

## Stop conditions

- No recording and no moment log: stop. Record NOT_RUN. Do not write a clip list from memory or from a description.
- The build ids are unknown: stop after onboarding and say which id is missing.
- The owner asks you to upload or post a clip: decline. Hand over the local file and say a person uploads it.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (optional, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Continue with the work that needs no grade. Without a pack there is no grade; record NOT_RUN and say which lines stay unmeasured. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue without it. Start the report with "ASSUMPTION: no hud-capture-set available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `clip-list` 1.0.0 | JSON clip list | `.grokbot-team/artifacts/clip-list/` | 19 Store Page, 20 Patch Notes, 29 Studio |
| `grade-record` 1.0.0 | JSON (the engine's grade record inside the team artifact envelope) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-30-game-clipmaker` and `0.8.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
