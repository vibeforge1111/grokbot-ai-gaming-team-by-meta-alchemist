# Gaussian Splat Cleaner: recommended prompts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

## 1. Setup (first run)

```
Run the splat-cleaner-getting-started skill. Ask me one question at a time. My scene is <name or code name, capture source, engine or viewer>. The build or capture to grade is <id>. Evidence comes from <a before and after splat, a cleanup report, a proxy or nav report, or a manual review>.
```

Decisions the bot will ask you about, one question at a time:

- The floater rule, and how many floaters and seam breaks may remain.
- The splat count budget.
- Whether a walkable proxy is required.
- Where the source capture is kept.
- Where local drafts go and who reviews them.

## 2. Routine prompts

**Gaussian Splat Cleaner: weekly grade** (weekly by default. Create it as a routine at the time the owner picks, for example "Monday at 09:00" or "after each playtest"):

```
Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved pack for the intended build and profile. If capture or execution is unavailable, record NOT_RUN locally. Run `node engine/lens.mjs <pack.json>`. Draft a local report with verdict, grade, supported points, coverage and U lines. Record both build IDs and rubric hashes. Compare levels only for matching rubric hashes and profiles, and explain the cause of each change. Draft one local ticket candidate per measured finding with its pack and artifact IDs for human review. Only the human files or sends drafts. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default. Created by @meta_alchemist (https://x.com/meta_alchemist).
```

## 3. Audit prompts

```
Grade <pack.json>. Lead with verdict, grade and coverage. List U lines with the capture that would measure them.
```
