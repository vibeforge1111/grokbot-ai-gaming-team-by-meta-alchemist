# Game Cinematics Studio Director: recommended prompts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

## 1. Setup (first run)

```
Run the studio-director-getting-started skill. Ask me one question at a time. My game or cinematic is <name or code name, genre, engine, delivery format>. The build or shoot to grade is <id>. Evidence comes from <a shot list, continuity notes, rights notes, or a clip list I already have>.
```

Decisions the bot will ask you about, one question at a time:

- Whether `stills-only` or `no-credits` applies in `rubricProfile`.
- The build you will film (the commit id and the id of the build on screen).
- The required story beats (`requiredBeats`), and how many may go uncovered (`missingBeatsMax`, `missingBeatsSevereMax`).
- The shortest and longest runtime in seconds, longest shot length (`maxShotS`), and the unplanned hold limits (`unplannedHoldsMax`, `unplannedHoldsSevereMax`).
- The characters, locations and props on the continuity checklist (`checklist`), plus continuity (`continuityBreaksMax`, `continuityBreaksSevereMax`), screen-direction/eyeline (`axisBreaksMax`, `axisBreaksSevereMax`), single-shot-size beat limits (`singleSizeBeatsMax`, `singleSizeBeatsSevereMax`), and share cutoffs (`checklistSevereShare`, `unsourcedSevereShare`, `runtimeSevereShare`).
- Where rights notes are kept (every item must carry a clearance note; items still under review are tracked in `rights.needsReview`).
- Which role reviews local drafts, and which repo-relative folder they go to.

## 2. Routine prompts

**Game Cinematics Studio Director: weekly grade** (say "Create a weekly routine with this prompt:" and paste it. If weekly does not fit, say the cadence you want instead, for example "after each change to the shot list"):

```
Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner-approved pack built with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` for the intended build and profile. If capture or execution is unavailable, record NOT_RUN locally. Run `node engine/lens.mjs <pack-folder>/pack.json`. Draft a local report with verdict, grade, supported points, coverage, interval and U lines. Record both build IDs and rubric hashes. Compare levels only for matching rubric hashes and profiles, and explain the cause of each change. Draft one local ticket candidate per measured finding with its pack and artifact IDs for human review. Only the human files or sends drafts. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default. Created by @meta_alchemist (https://x.com/meta_alchemist).
```

## 3. Audit prompts

```
Build a pack with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. Lead with verdict, grade and coverage. List any active release blockers first, then U lines with the capture that would measure them.
```
