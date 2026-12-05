---
name: trailer-director-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Trailer and Devlog Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-10-trailer-director v3.1.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Trailer and Devlog Director: Getting Started

Turn recorded gameplay into a game trailer or devlog. Pick the moments that show what playing feels like, frame them for each platform and check the cut for anything private.

If `engine/lens-kit.mjs`, `engine/lens.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six files byte for byte from the `trailer-director-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: 2 to 5 minutes of recorded gameplay from your current build, plus where the cut will be posted. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Each threshold question below includes a plain suggested starting value that you must confirm or replace; a suggested value is never a default, and any threshold left unset makes its line grade U until you set it.

1. Which game are we working on (name, genre, engine and platforms)?
2. Which build should the footage come from? Give a commit (`gitSha`) and running build id (`liveSha`); if there is no live deployment yet, use the commit for both and add a note saying so (gameplay capture and export decoding still require a running local build).
3. What produces the evidence pack (a CI job or manual captures and `ffprobe` / loudness logs)?
4. Is this a store trailer (every shot from the graded build) or a before-and-after devlog that includes earlier-build comparison shots? For devlogs, every earlier-build shot is approved in `profile.cases.editDecisions` with its `expectedBuild` and `requireBuildLabel: true`, and must display a visible on-screen "earlier build" label.
5. In one sentence, what should a viewer understand or feel by the end of the cut?
6. How soon from the start must real, readable gameplay appear? Suggested starting value to confirm: `5` seconds. (`maxHookS`)
7. What items must the end card display? Suggested starting list to confirm: `["title", "platforms", "release-window", "call-to-action"]`. (`endCardItems`)
8. Does your game log its own events (such as level complete, puzzle solved, lap record or story choice), or should we pick moments by hand while watching?
9. Which delivery formats do you need (for example wide 16:9 `wide` for store pages and vertical 9:16 `vertical` for short-video apps; add square 1:1 or portrait 4:5 only if you will post to them)? Each format becomes an entry in `deliveryCuts`, `cases.decodedCuts` and `cases.cutLoudness`, and every non-wide crop goes into `cropCuts` and `cases.cropChecks`.
10. If you deliver wide format only with no cropped cut, do you approve the `wide-only` profile so `composition:1` reads N/A?
11. What is the maximum length in seconds for each delivery cut you listed? Suggested starting values to confirm: `90` s for `wide` and `60` s for `vertical`. (`cases.decodedCuts[].maxLengthS`)
12. What is the overall maximum length ceiling in seconds across all cuts? Suggested starting value to confirm: `90` s. (`maxLengthS`)
13. What integrated loudness target (in LUFS) applies to each delivery cut? Suggested starting value to confirm: `-14` LUFS. (`targetLufs` and per-cut `cases.cutLoudness[].targetLufs`)
14. What loudness tolerance (in +/- LU) applies around that target? Suggested starting value to confirm: `1` LU. (`lufsTolerance` and per-cut `cases.cutLoudness[].lufsTolerance`)
15. What maximum true peak (in dBTP) applies to each delivery cut? Suggested starting value to confirm: `-1` dBTP. (`maxTruePeakDb` and per-cut `cases.cutLoudness[].maxTruePeakDb`)
16. Does the cut use any music tracks? If it contains no music at all, approve the `no-music` profile so the `unlicensed-music` release blocker does not apply; otherwise every track must have written rights clearance.
17. How far may sound drift from picture before it looks wrong (in milliseconds)? Suggested starting value to confirm: `45` ms. (`maxAvSyncMs`)
18. Does the cut have speech, narration or essential non-visual audio cues to caption? If none at all, approve the `no-captions-needed` profile so `accessible-delivery:1` reads N/A.
19. If `no-captions-needed` is not active, what share of speech cues must decoded captions match (0 to 1)? Suggested starting value to confirm: `0.95`. (`minCaptionMatch`)
20. If `no-captions-needed` is not active, what is the maximum allowed timing offset (in milliseconds, early or late) between speech and decoded captions? Suggested starting value to confirm: `150` ms. (`cases.captionAlignment[].maxOffsetMs`)
21. Which parts of each exported file should the final redaction review cover? Suggested starting list to confirm: `["picture", "audio", "captions", "title", "filename", "metadata"]`. (`reviewChannels`)
22. Can the footage show anything private (player names, chat, desktop notifications, internal overlays or unreleased content)? Any confirmed unredacted sensitive item blocks release.
23. Who will watch the main wide cut and record the `readable-story:2` judgement in `judgements.json` (`{ "readable-story:2": { "level": 0..4, "judge": "<name>", "evidenceIds": ["<capture-id>"], "note": "..." } }`)? Without a named reviewer's entry, `readable-story:2` stays U.
24. Who reviews the redaction report and local finding drafts?

Read any selected rubric profiles back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["wide-only"]`.

### Lines and blockers that may not apply

| Profile | Use when | What changes |
|---|---|---|
| `wide-only` | The trailer or devlog ships in wide format only, with no cropped cut | `composition:1` reads N/A (`cropCuts`, `cropFraming` and `receipts.cropChecks` can be left out); `composition:2` takes 20 points |
| `no-captions-needed` | The cut has no speech, narration or essential non-visual audio cues | `accessible-delivery:1` reads N/A (`captions` and `receipts.captionAlignment` can be left out); `accessible-delivery:2` takes 20 points |
| `no-music` | The cut contains no music tracks | Switches off the `unlicensed-music` release blocker (`licensing` can be left out; every `decodedCuts` row still cites a `static` "no music used" `rights` artifact, as in `fixtures/example-intake/static/rights-note.json`) |

Before grading a real pack, match its build and profile to what the owner approved. Record unavailable capture or execution as NOT_RUN. Run `node engine/lens.mjs --meta` to see the population each line needs (the list or count of things measured, such as shots or caption cues).

## 2. What you provide

Put your evidence in an intake folder and build the pack with `node engine/build-pack.mjs` (never copy and edit `fixtures/good-pack.json` by hand, because a real pack needs a producer receipt and SHA-256 digests). Run `node engine/build-pack.mjs --groups` to list every expected file; in a full repository clone, `fixtures/example-intake/` shows a small synthetic intake folder layout (it is not embedded in a skills-only install).

- **Intake `profile.json`**: holds your game profile thresholds (`maxHookS`, `endCardItems`, `deliveryCuts`, `cropCuts`, `cases`, `rubricProfile` if any) alongside build metadata (`liveSha`, `gitSha`, `packId`, all three required). `build-pack.mjs` copies the thresholds into `pack.profile` inside the built pack. A missing threshold makes its line U, never a default.
- **Metric group files** (`<group>.json`): `shots` (capture), `claims` (static), `edl` (static), `cropFraming` (capture), `redaction` (capture), `exports` (capture), `safeAreas` (capture), `captions` (capture), `sound` (capture), `licensing` (static; enforced as a release blocker unless `no-music` is approved), plus optional growth check `recovery` (accepts capture or static).
- **Evidence files** under `captures/` and `static/` matching the `artifact` ids named in your metric groups and case receipts.
- **Case receipts** (`case-receipts.json`): one measured result row per test case agreed in `profile.cases` (`editDecisions`, `cropChecks`, `finalReview`, `decodedCuts`, `captionAlignment`, `cutLoudness`). For `captionAlignment`, record `id`, `cue`, `caption`, `captionMs` and `cueMs` (in milliseconds) so early and late captions are both checked against `maxOffsetMs`. Note the distinction: case receipts in `case-receipts.json` hold your per-case measurements (`pack.receipts`); the producer receipt (`pack.producerReceipt`) is written automatically by `engine/build-pack.mjs` to prove the pack and its artifact digests were built from real files.
- **Judgements** (`judgements.json`) for the perception line (`readable-story:2`): `{ "readable-story:2": { "level": 0..4, "judge": "<reviewer>", "evidenceIds": ["<capture-id>"], "note": "<observation>" } }`, citing capture artifact ids that exist in the pack.
- Anything you cannot capture yet stays out of the intake folder. It grades U (UNMEASURED), which is honest and costs no false defect.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json                          # worked example, synthetic, not a measurement
node engine/build-pack.mjs --groups                                   # list intake files, metric groups and case receipts
node engine/build-pack.mjs fixtures/example-intake --out /tmp/ex-pack # build the synthetic example intake
node engine/lens.mjs /tmp/ex-pack/pack.json                           # grade it
node engine/build-pack.mjs <your-intake-folder> --out <pack-folder>   # build your real pack
node engine/lens.mjs <pack-folder>/pack.json                          # grade your build
node engine/lens.mjs --meta                                           # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json               # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, `blocking` and `unmeasuredBlockers`, then each line's `level` and `findings`, then `checks` (`licensed-music`, `export-recovery`) and `tickets`.

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence, and name any approved rubric profiles or release blockers triggered.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: authentic-gameplay:1, authentic-gameplay:2, readable-story:1, readable-story:2, composition:1, composition:2, technical-export:1, technical-export:2, accessible-delivery:1, accessible-delivery:2.

## 5. Skills in this template

Use them in this order:

- `gameplay-moment-finder`: picks moments, checks opening hook timing and end-card items, handles devlog comparison labels, and writes `clip-list`. Fills `shots`, `claims` and `edl` (`authentic-gameplay:1`, `authentic-gameplay:2`, `readable-story:1`).
- `multi-aspect-smart-framing-exporter`: reframes each approved cut (crop framing and safe areas), checks platform overlays, exports and decodes every cut, and checks music licensing and interrupted-render recovery. Fills `cropFraming`, `exports`, `safeAreas`, `recovery` and `licensing` (`composition:1`, `technical-export:1`, `technical-export:2`, plus `unlicensed-music` blocker).
- `beat-sync-and-secret-redaction-gate`: times the cut, reviews every final export across every channel for sensitive-information redaction (`unredacted-sensitive` blocker and `finalReview` channel hits), captions and loudness, and writes `media-export-manifest`. Fills `redaction`, `captions` and `sound` (`composition:2`, `accessible-delivery:1`, `accessible-delivery:2`).
- `trailer-director-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Action readable in the main wide cut (`readable-story:2`) needs a person to watch the wide cut; it stays U until a named reviewer records a judgement.
- Release blockers: any unlicensed music track (`unlicensed-music`, unless `no-music` is approved), any unredacted sensitive item (`unredacted-sensitive`), or any sensitive hit on any `finalReview` channel (`picture`, `audio`, `captions`, `title`, `filename`, `metadata`) sets verdict BLOCKED and grade 0.

Before capture, agree on the case IDs and expected values in `profile.cases`. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case under `receipts`, including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue: mark the essential UI by hand while framing, and write "ASSUMPTION: no hud-capture-set available" in the report. |
| `audio-mix-report` (optional, ^1.0.0) | 13 Audio | `.grokbot-team/artifacts/audio-mix-report/` | Continue: measure loudness on the decoded file yourself, and write "ASSUMPTION: no audio-mix-report available" in the report. |
| `change-list` (optional, ^1.0.0) | the owner, 16 Splat Cleaner, 18 Bug Desk | `.grokbot-team/artifacts/change-list/` | Continue: check every feature claim directly against the build, and write "ASSUMPTION: no change-list available" in the report. |
| `pitch-draft` (optional, ^1.0.0) | 12 Producer | `.grokbot-team/artifacts/pitch-draft/` | Continue without it. Start the report with "ASSUMPTION: no pitch-draft available" and say which checks it would have informed. Leave lines that need it unmeasured. Never invent the missing data. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `clip-list` 1.0.0 | JSON | `.grokbot-team/artifacts/clip-list/` | 19 Store Page, 20 Patch Notes, 29 Studio |
| `media-export-manifest` 1.0.0 | JSON manifest plus the exported video and still files | `.grokbot-team/artifacts/media-export-manifest/` | 19 Store Page, 20 Patch Notes |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-10-trailer-director` and `3.2.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
