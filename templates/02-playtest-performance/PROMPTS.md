# Game Playtest and Performance Director: recommended prompts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

## 1. Setup (first run)

```
Run the playtest-performance-getting-started skill. Ask me one question at a time. My game is <name or code name, genre, engine, platforms>. The build to grade is <commit and build id>. The opening journey is <plain description>. The core journey is <plain description>. Evidence comes from <playtest sessions, a CI run, a manual capture, or a browser script I already have>.
```

Decisions the bot will ask you about, one question at a time:

- The opening and core journeys, and the share of attempts that must finish.
- The required viewports.
- The primary device, its display refresh rate, and its present-interval budget. 17.7 ms is a common 60 Hz starting point (16.67 ms refresh plus ~1 ms vsync headroom). Do not assume a frame rate.
- Whether a second device profile is in scope.
- How many observed cases a group needs (`minCases`).
- Where local drafts go and who reviews them.

## 2. Routine prompts

**Game Playtest and Performance Director: weekly grade** (weekly by default. Create it as a routine at the time the owner picks, for example "Monday at 09:00" or "day after each playtest"):

```
Use the owner-approved pack for the intended build and profile. If capture or execution is unavailable, record NOT_RUN locally. Run `node engine/lens.mjs <pack.json>`. Draft a local report with verdict, grade, supported points, coverage, interval and U lines. Record both build IDs and rubric hashes. Compare levels only for matching rubric hashes and profiles, and explain the cause of each change. Draft one local ticket candidate per measured finding with its pack and artifact IDs for human review. Only the human files or sends drafts. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default. Created by @meta_alchemist (https://x.com/meta_alchemist).
```

## 3. Audit prompts

```
Grade <pack.json>. Lead with verdict, grade and coverage. List U lines with the capture that would measure them.
```
