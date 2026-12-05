---
name: sprite-hitbox-packer-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first 2D Game Sprite Atlas & Hitbox Packer grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-17-sprite-hitbox-packer v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# 2D Game Sprite Atlas & Hitbox Packer: Getting Started

Pack your game's sprites into atlases with your own tools, then check icon readability, item silhouettes, hitboxes, palettes and download size on your target devices.

An atlas (or sprite sheet) is one large image that holds many small images, so the game loads and draws them together. A hitbox (or hit shape) is the invisible shape the game uses to decide what touches what: an attack, a platform under the player's feet, a pickup or the area a click or tap lands on. The template works for pixel art and for smooth high-resolution art, in 2D games and for the 2D icons and interface art of 3D games. Every example below is one case among several.

If `engine/lens.mjs`, `engine/lens-kit.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs`, `engine/check-intake.mjs` or `fixtures/good-pack.json` are not on disk yet, write all seven byte for byte from the `sprite-hitbox-packer-lens-engine` skill and its parts first (Node 18+, no dependencies).

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: a folder or zip of your sprites (or one sprite sheet), plus your target screen size. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Give no setup steps until questions 4 and 5 are answered.

1. Which game are we reviewing? Its name, genre, engine and platforms are enough.
2. Which build should I review first (a build ID, commit or version)? If there is no live deployment yet, use the commit id for both `gitSha` and `liveSha` and say so in a note.
3. Where will the evidence come from (a CI job, an export script or manual captures)?
4. What kind of 2D art does the game use: pixel art scaled up with sharp pixels (nearest filtering), smooth high-resolution art (linear filtering, often with mipmaps, the smaller pre-shrunk copies of a texture), or both? This decides `atlasFilters`, `atlasMips` and how much padding the atlas needs.
5. Which engine or packing tool makes the atlases (for example Unity Sprite Atlas, Godot's atlas import, TexturePacker, an Aseprite export or a custom script)? Use only that route from now on, and do not install tools on your own.
6. Do sprites take part in gameplay collision: hits, the ground under the player in a platformer, pickups, or the area a click or tap lands on? If none do, we use the `no-hit-shapes` profile: both `hit-shape` lines read N/A and their 20 points are shared over the other eight lines. Skip question 7.
7. Does the game have a height or depth layer that changes what touches what? For example jumping over a hazard in a top-down game, a bridge over a road, lanes in a side-scrolling brawler, or two clickable objects stacked on screen. If not, we use the `no-height-layer` profile.
8. Does the game ship install icons (a web app manifest, mobile app icons or a desktop shortcut icon)? If not, we use the `no-install-icons` profile.
9. Does the game show item, collectible or medal art (loot, cards, crops, stickers or unlocks)? If not, we use the `no-item-art` profile (both `reward-art` lines read N/A); skip question 10.
10. Are those items told apart by colour tiers or rarity levels (for example common and rare loot, bronze, silver and gold medals, or crop quality stars)? If not, we use the `no-item-tiers` profile (`reward-art:2` reads N/A).
11. Which values go in your game profile (`pack.profile`)? Start from the suggested starting values below (illustrative suggestions the owner confirms; never a silent default) and go through the keys one at a time. Confirm or replace each value; never keep a sample number without the owner saying so.
12. Which shipped `(device, sizePx, filter, mip)` combinations belong in `profile.cases.atlasMatrix` for `icons:2`? List only the combinations you actually ship (for example `nearest` at `mip: 0` for pixel art and `linear` at `mip: 0` and `1` for smooth UI); every value must belong to your approved `devices`, `atlasSizes`, `atlasFilters` and `atlasMips` lists.
13. (Skip if `no-hit-shapes` applies.) Which frames, gameplay callers, collider ids and expected box geometries belong in `profile.cases.frameColliders` for `hit-shape:1`?
14. (Skip if `no-item-tiers` or `no-item-art` applies.) Which distinct tier pairs and approved reference hex colours (`first`, `second`) belong in `profile.cases.tierSeparation` for `reward-art:2`?
15. Who reviews the local finding drafts?
16. (Skip if `no-item-art` applies.) Who judges `reward-art:1` (the art lead or game owner reviewing the real device captures and recording `{ "reward-art:1": { "level": 0..4, "judge": "<role>", "evidenceIds": ["<capture-id>"], "note": "..." } }` in `judgements.json`)?

| Profile key | Suggested starting value (confirm with owner) | What it means |
|---|---|---|
| `devices` | `["desktop", "phone"]` | Only the devices or screen classes you will actually capture; omitting a listed device caps `icons:1` at level 2. |
| `minIconPx`, `minIconContrast` | `16`, `3.0` | Smallest on-screen size, in pixels, and lowest foreground-to-background WCAG contrast ratio at which icons are checked for readability and bleed (a coloured seam taken from a neighbouring image in the atlas). |
| `atlasSizes`, `atlasFilters`, `atlasMips` | `[16, 32, 64]`, `["nearest"]` or `["linear"]`, `[0, 1]` | Allowed display sizes, filter modes (`nearest` for pixel art, `linear` for smooth art) and mip levels. List only the combinations you actually ship in `profile.cases.atlasMatrix`. |
| `minPaddingPx`, `minPackingOccupancy` | `2`, `0.75` | Empty border around each frame in the atlas, and how much of the atlas area frames should fill. These feed the `atlas-packing` growth check. |
| `maxAtlasSidePx`, `maxDecodedBytesPerScene` | `2048`, `64000000` | Maximum atlas texture side length (in pixels, for example 2048 on older phones) and decoded GPU memory budget per scene (in bytes). These feed the `atlas-limits` growth check. |
| `requiredIconSizes` | `[48, 72, 96, 144, 192, 512]` | Install icon sizes, in pixels, that your platforms require. |
| `maxTextureBytesPerScene`, `hardMaxTextureBytesPerScene` | `24000000`, `36000000` | Soft download texture budget per scene (overruns land at level 2) and hard ceiling (overruns land at level 0), in bytes. |
| `minItemArtPx` | `32` | Smallest displayed size for reward, item or collectible art (reference for judged captures on `reward-art:1`). |
| `maxTierPaletteDeltaE`, `minTierDeltaE`, `minTierCvdDeltaE` | `6`, `12`, `12` | Largest colour drift allowed between a tier's reference colour and what is drawn, smallest normal colour difference between two tiers, and smallest colour difference under simulated colour-vision deficiency (`cvdMinDeltaE`). |
| `minHeightReproCases` | `2` | Minimum number of height or depth layer repro cases required for `hit-shape:2`. |

Read the profiles you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-item-tiers", "no-install-icons"]` in `pack.profile`. A selected line reads N/A (not U, not a defect), its points move to the lines that still apply, and the verdict can reach PASS.

Before grading a real pack, check that its build and profile match what the owner chose. Record a capture or run that could not happen as NOT_RUN. Each line needs a sample population (the list of measured cases it reads); `node engine/lens.mjs --meta` lists them.

## 2. What you provide

- Build real packs from an intake folder with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. A hand-made real pack without a producer receipt grades INVALID. If you have the repository folder, `fixtures/example-intake/` shows a complete synthetic intake folder (try `node engine/build-pack.mjs fixtures/example-intake --out /tmp/pack && node engine/lens.mjs /tmp/pack/pack.json`); in a chat-only install, run `node engine/build-pack.mjs --groups` to list every metric group, field, population, threshold, receipt and judged line to create.
- Put `profile.json` (with `gitSha`, `liveSha` and confirmed thresholds), one `<group>.json` per metric group, `case-receipts.json` (for `atlasMatrix`, `tierSeparation`, `frameColliders`), `judgements.json` (for `reward-art:1`), and your evidence files under `captures/`, `traces/`, `static/` or `config/` in the intake folder. Each capture or trace group file names its real evidence file id in `"artifact"`.
- Metric groups this engine reads: `icons` (capture), `atlas` (capture), `install` (trace), `iconSet` (static), `tierPalette` (capture), `weight` (trace), `decode` (trace), `hitShape` (trace), `heightLayer` (capture), `packing` (static), `atlasDims` (static). `reward-art:1` is a judged line reading `pack.judgements["reward-art:1"]` with a named judge and capture `evidenceIds`.
- Profile thresholds in `pack.profile`. A missing threshold makes its line U, never a default.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect. A line your game does not need reads N/A once its profile is approved; without a profile it stays U.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json               # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out pack-dir  # build your real pack and producer receipt
node engine/lens.mjs pack-dir/pack.json                    # grade your build
node engine/lens.mjs --meta                                # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json    # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: icons:1, icons:2, install-icons:1, install-icons:2, reward-art:1, reward-art:2, texture-weight:1, texture-weight:2, hit-shape:1, hit-shape:2.

## 5. Skills in this template

- `sprite-atlas-packer`: Pack sprites, icons or interface art into atlases with padding and extruded edges so filtering never bleeds, for pixel art or smooth art, and prove they render clean on every device.
- `sprite-hit-shape-checker`: Check the shapes the game uses to decide what touches what (attack hitboxes, platform collision, pickups, click or tap areas) against the code that really uses them, frame by frame.
- `sprite-palette-and-readability-checker`: Check that reward, item or collectible art reads at its displayed size and that colour tiers and palette swaps stay distinct and match the palette rules.
- `sprite-hitbox-packer-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Icon readability needs device captures; the worked example is synthetic.

After capture, `case-receipts.json` holds one measured row per approved case from questions 12 to 14 with the case id, the `liveSha` of the build that ran, the artifact id and the measured values (including `drawnFirst` and `drawnSecond` sampled from the capture for `tierSeparation`). Run `node engine/lens.mjs --meta` for the required row fields and comparisons. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `feel-findings` (optional, ^1.0.0) | 01 Game Feel | `.grokbot-team/artifacts/feel-findings/` | Continue: work from the animation list, and write "ASSUMPTION: no feel-findings available" in the report. |
| `fairness-findings` (optional, ^1.0.0) | 15 Server Fairness | `.grokbot-team/artifacts/fairness-findings/` | Continue: trace client or local gameplay hit shapes without server fairness cross-checks, and write "ASSUMPTION: no fairness-findings available" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `atlas-manifest` 1.0.0 | JSON frame manifest read from your packer's export (no images) | `.grokbot-team/artifacts/atlas-manifest/` | 01 Game Feel, 09 HUD, 19 Store Page |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-17-sprite-hitbox-packer` and `1.6.4`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
