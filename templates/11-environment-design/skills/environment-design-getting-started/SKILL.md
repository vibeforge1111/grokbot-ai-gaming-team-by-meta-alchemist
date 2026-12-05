---
name: environment-design-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Level and Environment Design Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-11-environment-design v1.7.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Level and Environment Design Director: Getting Started

Review your levels' layout, sightlines and visual cues so players can spot landmarks and find their way through your game's spaces.

It works for any view: a 2D side-scroller, a top-down or isometric map, a 3D third-person or first-person world, a race track or a puzzle board. Every example below is one case among several; use only what fits the owner's game.

If the engine files are not on disk yet, write the seven files the `environment-design-lens-engine` skill lists, byte for byte, first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a screenshot or a 30 second walk-through of one level, plus where the player starts and where they should go. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Give no setup steps until questions 5 and 6 are answered.

1. Which game are we reviewing?
2. What kind of spaces does it have (levels, rooms, a town, a world map, tracks or a board)?
3. Which build should I review? A build ID, commit or version is enough.
4. Where will the evidence come from: a CI job, an editor script or manual captures?
5. How does the player see the world: a 2D side view, top-down, isometric, a 3D third-person or first-person camera, or a fixed screen? Use only examples that match this view from now on. If the game uses a fixed screen or board with no free camera routes or player movement through spaces, propose the `fixed-board` profile (`camera-occlusion:1` and `traversal-affordance:2` read N/A; their partner lines take each pillar's 20 points).
6. Which engine or level tool builds the scenes (for example Unity, Unreal, Godot, Tiled or LDtk for tile maps, or a custom editor)? Do not install tools or change project settings on your own.
7. Which things must the player always be able to see along a route or board? For example the next ledge, a door, the goal, an enemy, a pickup, the finish line or the next valid move.
8. Which objects are interactive or walkable, as opposed to pure decoration? The rubric line `traversal-affordance:1` checks that players can tell these apart. If the world has no usable, interactive or walkable objects at all, propose the `no-usable-objects` profile (`traversal-affordance:1` reads N/A and `traversal-affordance:2` takes the pillar's 20 points).
9. Does the game show location names or area cards over play (a banner that names an area, a region card or a map pop-up)? If not, propose the `no-location-overlays` profile (`visual-navigation:2` reads N/A and `visual-navigation:1` takes the pillar's 20 points) and skip the next question.
10. In which moments must those overlays stay out of the way? For example a boss fight, a timed jump, a puzzle's final move, a race's last lap or a dialogue choice. These moments become `overlayStates`.
11. Does the game ship on more than one display class (for example desktop and phone)? If it ships on only one display class, propose the `single-display` profile (`environment-consistency:2` reads N/A and `environment-consistency:1` takes the pillar's 20 points).
12. Which values go in your game profile (`pack.profile`)? Go through the keys in the table below one at a time. Each row includes a suggested starting value to help you answer, but suggestions are never automatic defaults: confirm or replace each value, and leave out any key you cannot set yet (a missing threshold reads U).
13. Which test cases go into `profile.cases` before capture (one `sightlines` case per route, camera and seed unless `fixed-board` applies, and one `colourSamples` case per `compareDevices` x `colourMaterials` pair against `baselineDevice` unless `single-display` applies)?
14. Which scene and target device will each measuring skill capture?
15. Who will judge the five visual lines (`scene-composition:1`, `scene-composition:2`, `traversal-affordance:1`, `traversal-affordance:2`, `environment-consistency:1`), for example an art director, a level designer or a small playtest panel? Without a named judge recording `{ level, judge, evidenceIds, note }` in `judgements.json`, those lines read U forever.
16. Who reviews the local finding drafts?

| Profile key | What it means | Suggested starting value (owner confirms or changes) |
|---|---|---|
| `minLandmarkPx` | Smallest on-screen size, in CSS or logical pixels (smaller of visible bounding-box width and height, excluding clipped or occluded parts), at which a landmark must still be recognisable on `landmarkDevice`. | `18` px on a phone viewport (confirm for your display) |
| `minLandmarkRouteVisibility` | Minimum share (0 to 1) of checked route decision points where at least one orienting landmark is visible from the player camera. On a fixed board, the board view is one decision point. | `0.85` (85% of decision points) |
| `landmarkDevice` | The device or screen class where landmark size is checked, usually the smallest one you support. | `"phone"` or your smallest target device |
| `overlayStates` | The game states where location overlays are observed and must not cover anything critical. | Your critical states, for example `["boss-fight", "timed-jump"]` |
| `captureFps` | Frame rate (frames per second) used for occlusion captures and sightline traces so frame budgets mean a consistent duration. | `60` fps (match your capture tool) |
| `maxFailedProbes`, `hardFailedProbes` | Allowed failed sightline probes across tested routes on `camera-occlusion:1`: exceeding `maxFailedProbes` caps the line at level 2; exceeding `hardFailedProbes` drops it to level 0. | `maxFailedProbes: 0`, `hardFailedProbes: 5` |
| `maxOccludedCueFrames`, `hardOccludedCueFrames` | Worst single-route frame count a needed cue may be hidden by scenery at `captureFps`: exceeding `maxOccludedCueFrames` caps the line at level 2; exceeding `hardOccludedCueFrames` drops it to level 0. | `maxOccludedCueFrames: 0`, `hardOccludedCueFrames: 4` |
| `devices`, `baselineDevice`, `compareDevices`, `colourMaterials` | All supported display classes (`devices`), the reference display (`baselineDevice`), the non-baseline displays compared against it (`compareDevices`), and the material ids (`colourMaterials`) sampled on every non-baseline display in `receipts.colourSamples`. | Your displays (for example `devices: ["desktop", "phone", "tablet"]`, `baselineDevice: "desktop"`, `compareDevices: ["phone", "tablet"]`) and 2 to 4 key materials |
| `maxArtDeltaE`, `hardArtDeltaE` | Pass limit (`maxArtDeltaE`, level 2 if exceeded) and severe ceiling (`hardArtDeltaE`, level 0 if exceeded) for CIE Lab colour difference (`deltaE`) between matched material samples across displays; about 2 is barely visible. | `maxArtDeltaE: 8`, `hardArtDeltaE: 20` |
| `allowedMaterials`, `maxGap`, `maxRejectedPlacements` | Rules for the optional `grounding` support-surface check: which surface material tags may hold placed objects, the largest allowed contact gap (in world units) between an object base and its support surface, and how many rejected placements are tolerated. | Your valid ground/floor tags; `maxGap: 0.02` world units; `maxRejectedPlacements: 0` |

Read every selected profile back to the owner (`no-location-overlays`, `fixed-board`, `no-usable-objects`, `single-display`, or any combination) and, once they approve, set `"rubricProfile": [...]` in `pack.profile` before scoring. Name the active profiles next to the grade. Any line not covered by an approved profile stays U when unmeasured and keeps the verdict CONDITIONAL; say so in the report.

Before grading a real pack, check that its build and profile match what the owner chose. Record a capture or run that could not happen as NOT_RUN. Each computed line needs a sample population (the list of measured cases it reads); `node engine/lens.mjs --meta` lists them.

## 2. What you provide

- An evidence pack (JSON) built with `engine/build-pack.mjs` from an intake folder (an intake `profile.json` holding your game profile thresholds plus build IDs, one `<group>.json` per metric group, `case-receipts.json`, `judgements.json`, and real evidence files under `captures/`, `traces/`, `static/` or `config/`). A complete synthetic intake folder (`fixtures/example-intake/`) is included in the repository checkout (not embedded in a skills-only install; run `node engine/build-pack.mjs --groups` in any install to print the required layout). A valid pack needs `status: "VALID"`, a `liveSha` (the build that was running when you captured; if there is no live deployment yet, use the local commit id and note that it was a local run), a `gitSha` (the source commit), a `packId` and an `artifacts` list. Every metric group names the artifact id it came from. Static `grounding` checks can audit scene files offline as a local pre-build check, while sealing a real pack with `engine/build-pack.mjs` requires at least one `capture` or `trace` artifact alongside it; capture and trace lines stay U until captured from a running build.
- Metric groups this engine reads: `landmarks` (capture), `locationOverlays` (trace; the location overlays), `occlusionProbe` (trace), `occlusion` (capture), `consistency` (capture), and the optional `grounding` growth check (static support-surface audit).
- Profile thresholds in `pack.profile` (written from your intake `profile.json`). A missing threshold makes its line U, never a default. Keep intake `profile.json` (your inputs to the producer) distinct from the sealed `pack.profile`, and keep case receipts (`case-receipts.json` / `pack.receipts`) distinct from the producer receipt (`producerReceipt`).
- Judgements for the five visual lines (`scene-composition:1`, `scene-composition:2`, `traversal-affordance:1`, `traversal-affordance:2`, `environment-consistency:1`): `pack.judgements["<line id>"] = { level, judge, evidenceIds, note }`. The judge is a named person or panel, and every evidence id must be a capture in the pack.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect. With approved profiles (`no-location-overlays`, `fixed-board`, `no-usable-objects`, `single-display`), leave their matching groups out; those lines read N/A.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json   # worked example, synthetic, not a measurement
node engine/build-pack.mjs --groups            # intake folder layout for a real pack
node engine/build-pack.mjs <intake> --out <dir> # build a real pack with producer receipt
node engine/lens.mjs <dir>/pack.json           # grade your real pack
node engine/lens.mjs --meta                    # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json  # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: visual-navigation:1, visual-navigation:2, scene-composition:1, scene-composition:2, camera-occlusion:1, camera-occlusion:2, traversal-affordance:1, traversal-affordance:2, environment-consistency:1, environment-consistency:2.

## 5. Skills in this template

- `environment-set-dressing-and-grounding-director`: Place decorative detail so players can recognize landmarks, tell usable objects from decoration and read the intended routes, in 2D or 3D.
- `placement-and-support-surface-auditor`: Check that placed objects rest on the surface they belong on (floor, tile, shelf, terrain) and follow the project's placement rules.
- `sightline-silhouette-and-value-composition-gate`: Check whether important objects and actions stay readable from the cameras and routes players actually use.
- `environment-design-entry-scene-optional-interactions`: If your game has a title, menu or hub scene with decorative objects, design optional reactions for them and check that players can still find and use the main action.
- `environment-design-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Five lines are visual judgements and stay U until a named judge records them with real captures.

For the five judged lines, collect route captures in bright, dark and busy scenes (for example a night level, a crowded market or a screen full of effects). Mark usable surfaces, decorative objects and hidden cues, and note the version of the art reference.

Before capture, agree on the test cases in `profile.cases`: for `camera-occlusion:1`, one `sightlines` case per route and camera with its seed and whether the target should be visible; for `environment-consistency:2`, one `colourSamples` case for every combination of `profile.compareDevices` and `profile.colourMaterials` against `profile.baselineDevice`. After capture, `receipts.sightlines` and `receipts.colourSamples` hold one measured row per case with the case id, the `liveSha` of the build that ran, the evidence artifact id and the measured values. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. A skipped or stale case leaves its line U, and `engine/build-pack.mjs` refuses mismatched case metadata on intake. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `asset-budget-report` (optional, ^1.0.0) | 03 Prop and Rig | `.grokbot-team/artifacts/asset-budget-report/` | Continue: dress scenes without making budget claims, and write "ASSUMPTION: no asset-budget-report available" in the report. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue without it: note "ASSUMPTION: no hud-capture-set available" in the report and review sightlines without HUD overlap masks. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `layout-brief` 1.0.0 | JSON plus a Markdown draft | `.grokbot-team/artifacts/layout-brief/` | 03 Prop and Rig, 08 World and Biome, 15 Server Fairness |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-11-environment-design` and `3.0.3`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
