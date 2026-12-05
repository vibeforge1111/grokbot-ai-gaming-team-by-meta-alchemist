# Gaussian Splat Cleaner for Game Worlds: recommended prompts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

## 1. Setup (first run)

```
Run the splat-cleaner-getting-started skill. Ask me one question at a time. My scene is <name or code name, capture source, engine or viewer>. The build or capture to grade is <id>. Evidence comes from <a before and after splat, held-out view fidelity scores, a cleanup report, a proxy or nav walk-test report, or a manual review>.
```

Decisions the bot will ask you about, one question at a time:

- The source capture 64-hex SHA-256 digest list (`sourceDigests`).
- Remaining-floater limits, planted-floater recall target (`injectedRecallMin`), held-out ground-truth fidelity metric, range, minimum, maximum mean and worst-view drops, and view count (`fidelityMetric`, `fidelityMin`, `fidelityMax`, `fidelityDropMax`, `fidelityViewDropMax`, `minHeldOutViews`), and seam break limits.
- The splat count, memory (`memoryMbMax`), viewer frame-time (`frameBudgetMs`), severe multiplier (`budgetSevereMultiplier`), and minimum frame count (`minFrameSamples`).
- Whether a walkable proxy is required (or whether `"rubricProfile": "no-proxy"` applies for backdrops), plus `holesMax`, `holesSevereMax`, `walkPassShareMin`, and `walkPassSevereMin`.
- Where local drafts go (repo-relative path) and which role reviews them.

## 2. Routine prompts

**Gaussian Splat Cleaner for Game Worlds: weekly grade** (weekly by default. Create it as a routine at the time the owner picks, for example "Monday at 09:00" or "after each playtest"):

```
Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner-approved pack built with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` for the intended build and profile. If capture or execution is unavailable, record NOT_RUN locally. Run `node engine/lens.mjs <pack-folder>/pack.json`. Draft a local report with verdict, grade, supported points, coverage, interval and U lines. Record both build IDs and rubric hashes. Compare levels only for matching rubric hashes and profiles, and explain the cause of each change. Draft one local ticket candidate per measured finding with its pack and artifact IDs for human review. Only the human files or sends drafts. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default. Created by @meta_alchemist (https://x.com/meta_alchemist).
```

## 3. Audit prompts

```
Build a pack from <intake-folder> with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. Lead with verdict, grade and coverage. List any active release blockers first, then U lines with the capture that would measure them.
```
