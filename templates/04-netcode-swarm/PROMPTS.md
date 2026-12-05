# Multiplayer Netcode and Bot-Swarm Director: recommended prompts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

## 1. Setup (first run)

```
Run the netcode-swarm-getting-started skill. Ask me one question at a time. My game is <name or code name, genre, engine, platforms, netcode model>. The build to grade is <commit and build id>. Evidence comes from <session traces, a soak log, a bot swarm I already have, or a manual capture>.
```

Decisions the bot will ask you about, one question at a time:

- Your netcode model and any not-applicable rubric profiles (`lockstep`, `rollback`, `peer-to-peer`, `no-bot-swarm`).
- The prediction correction distance (or rollback depth) budget, correction rate limit, network conditions to sample, interpolation overshoot limit, and buffer-underrun rate limit.
- Which event types the server must own (`serverOwnedEvents`).
- Soak length and the acceptable desync rate.
- Server tick budget under bot-swarm load, minimum peak bot connections, and how many scripted bot scenarios must complete.
- Where local drafts go (repo-relative path) and which role reviews them.

## 2. Routine prompts

**Multiplayer Netcode and Bot-Swarm Director: weekly grade** (weekly by default. Create it as a routine at the time the owner picks, for example "Monday at 09:00" or "after each playtest"):

```
Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner-approved pack built with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` for the intended build and profile. If capture or execution is unavailable, record NOT_RUN locally. Run `node engine/lens.mjs <pack-folder>/pack.json`. Draft a local report with verdict, grade, supported points, coverage, interval and U lines. Record both build IDs and rubric hashes. Compare levels only for matching rubric hashes and profiles, and explain the cause of each change. Draft one local ticket candidate per measured finding with its pack and artifact IDs for human review. Only the human files or sends drafts. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default. Created by @meta_alchemist (https://x.com/meta_alchemist).
```

## 3. Audit prompts

```
Build a pack from <intake-folder> with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. Lead with verdict, grade and coverage. List any active release blockers first, then U lines with the capture that would measure them.
```
