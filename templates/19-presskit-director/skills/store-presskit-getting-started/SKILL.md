---
name: store-presskit-getting-started
description: "Use on first run with a new owner: onboard them one question at a time, list what they provide, and run the first Game Store Page & Presskit Director grade with the lens engine."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-19-store-presskit-director v2.0.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Store Page & Presskit Director: Getting Started

Prepare your game's store page copy, screenshots and press kit so they show what players actually do, then check each store's requirements.

This template works for any destination: a PC store such as Steam, itch.io, a console store, a mobile app store or the game's own website. Steam appears in some names here as one example, never as the default.

If `engine/lens.mjs`, `engine/lens-kit.mjs`, `engine/team-memory.mjs`, `engine/write-pack.mjs`, `engine/build-pack.mjs` or `fixtures/good-pack.json` are not on disk yet, write all six byte for byte from the `store-presskit-lens-engine` skill and its parts first (Node 18+, no dependencies). If `presskit/scan.mjs` is not on disk yet, write it byte for byte from the "Bundled scanner: presskit/scan.mjs" section of the `presskit-assembly-and-leak-scan` skill.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: your store page link or draft copy, plus 3 to 5 screenshots. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Ask one question at a time, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. Suggested starting values below are illustrative suggestions the owner confirms; never treat them as silent defaults.

1. Which game are we working on?
2. Which build should the store media come from (`gitSha` and `liveSha`; if there is no live store page yet, use the commit id for both and note that live-page checks stay unmeasured)?
3. What produces the evidence pack (a CI job or a manual capture)?
4. Where will the game be listed? For example a PC store such as Steam, itch.io, a console store, a mobile app store or your own website. Each destination has its own image formats and rules.
5. For each destination, which version or date of its asset guidelines are you working from, and which required formats belong in `profile.cases.destinationFormats`?
6. On which screens should we check the first screen of each store page? Suggested starting value to confirm: `["desktop", "phone"]` (`viewports`, which also sets `profile.cases.hookPreviews`). List only viewports you will actually capture.
7. Does the game have a web page you control, such as its own website or a landing page? If not, we use the `no-own-web-page` profile: both `share-metadata` lines read N/A and their 20 points are shared over the other eight lines (skip questions 8 and 9).
8. (If yes to question 7.) Which meta tags must those pages carry? Suggested starting value to confirm: `["title", "description", "og:title", "og:image", "twitter:card"]` (`requiredMeta`).
9. (If yes to question 7.) How many share destinations should we preview? Suggested starting value to confirm: `2` (`minPreviewDestinations`).
10. Does any destination require separate install or site icon files from you? If none do, we use the `no-store-icons` profile (`icons-and-install:1` reads N/A and Screenshot and GIF readiness at `icons-and-install:2` takes the pillar's 20 points).
11. What minimum text contrast should small store art text or badges meet (`minStoreArtContrastSmall`, suggested starting value to confirm: `4.5`)?
12. What minimum text contrast should large title text meet (`minStoreArtContrastLarge`, suggested starting value to confirm: `3.0`)? Logos and logotypes are exempt from WCAG contrast ratios, so judge logo legibility at the smallest tile size instead.
13. Which features does the store copy promise (`copy.features`)? Each advertised feature becomes one `profile.cases.featureEvidence` case and needs its own current-build capture artifact.
14. Which screenshots and clips belong in `media.items` and `profile.cases.decodedMedia` (each paired with a current-build decode and rights artifact)?
15. Which items belong in your press kit (`requiredPresskit`, suggested starting value to confirm: `["press-page", "factsheet", "logo-pack", "screenshots", "contact"]`), and what case id should represent the final archive scan in `profile.cases.archiveReview`?
16. Who reviews rights (music, fonts, third-party art)?
17. Which obligation links apply (`requiredObligations`, suggested starting value to confirm: `["age", "privacy", "support"]`)?
18. Where are those obligation and trust records kept?
19. Who reviews the local finding drafts?

Read the profiles you picked back to the owner and, once they approve, set them before scoring, for example `"rubricProfile": ["no-own-web-page"]` or `["no-own-web-page", "no-store-icons"]` in `pack.profile`. The verdict can then reach PASS without the lines that do not apply.

Before grading a real pack, match its build and profile to what the owner approved. Record unavailable capture or execution as NOT_RUN. Run `node engine/lens.mjs --meta` to see the population each line needs (the list or count of things measured, such as formats or media items).

## 2. What you provide

- Build real packs from an intake folder with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. A hand-made real pack without a producer receipt grades INVALID. If you have the repository folder, `fixtures/example-intake/` shows a complete synthetic intake folder (try `node engine/build-pack.mjs fixtures/example-intake --out /tmp/pack-19 && node engine/lens.mjs /tmp/pack-19/pack.json`); in a chat-only install, run `node engine/build-pack.mjs --groups` to list every metric group, field, population, threshold and receipt to create.
- Put `profile.json` (with `gitSha`, `liveSha` and confirmed thresholds), one `<group>.json` per metric group, `case-receipts.json` (for `hookPreviews`, `featureEvidence`, `decodedMedia`, `destinationFormats`, `archiveReview`), and your evidence files under `captures/`, `traces/`, `static/` or `config/` in the intake folder. Each capture or trace group file names its real evidence file id in `"artifact"`.
- Metric groups this engine reads: `firstScreen` (capture), `copy` (static), `meta` (trace), `linkPreviews` (capture), `icons` (trace), `storeArt` (capture), `media` (capture), `storeArtFormats` (capture), `presskit` (static), `obligations` (static), `locClaims` (static).
- Profile thresholds in `pack.profile`. A missing threshold makes its line U, never a default.
- Receipts: one result row per test case agreed in `profile.cases`, with the measured values. For example, one `destinationFormats` row per destination and image format with its measured width, height and spec version, and one `featureEvidence` row per advertised feature citing a current-build capture artifact.
- Anything you cannot capture yet stays out of the pack. It grades U (UNMEASURED), which is honest and costs no false defect. Page metadata when you control no web page reads N/A under `no-own-web-page`, and separate store icons read N/A under `no-store-icons` (both can be combined). Any other line that cannot apply to your destinations stays U until measured.

## 3. Run the first grade

```
node engine/lens.mjs fixtures/good-pack.json               # worked example, synthetic, not a measurement
node engine/build-pack.mjs <intake-folder> --out pack-dir  # assemble your real pack and producer receipt
node engine/lens.mjs pack-dir/pack.json                    # grade your build
node engine/lens.mjs --meta                                # rubric lines, weights and what each reads
node engine/lens.mjs --fixtures fixtures/good-pack.json    # negative and missing-input self-test
```

Read the record: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`, then `checks` (growth checks reported beside the grade) and `tickets` (deduplicated candidates).

## 4. Report in plain English

- Lead with the verdict, grade and coverage in one sentence. Say how much of the rubric was measured.
- List U lines as "not measured yet" with the capture that would measure them. Never call them defects.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic pack as synthetic.
- Rubric lines: entrance-and-copy:1, entrance-and-copy:2, share-metadata:1, share-metadata:2, icons-and-install:1, icons-and-install:2, media:1, media:2, presskit-and-obligations:1, presskit-and-obligations:2.

## 5. Skills in this template

- `store-copy-and-metadata-checker`: the hook on the first screen, features backed by the build, page metadata and share previews. Fills `firstScreen`, `copy`, `meta`, `linkPreviews` and `locClaims` (entrance-and-copy:1 and 2, share-metadata:1 and 2).
- `store-art-format-auditor`: every required image for every destination, safe zones, contrast and icons. Fills `storeArtFormats`, `storeArt` and `icons` (icons-and-install:1, media:1 and 2).
- `presskit-assembly-and-leak-scan`: the press page, factsheet, logo pack, current-build media, rights and archive leak scan. Fills `media`, `presskit` and `obligations` (icons-and-install:2, presskit-and-obligations:1 and 2).
- `store-presskit-lens-engine`: the engine source and how to run it.

## Blockers to tell the owner about

- Share card previews need the real destinations; the agent never publishes or shares on its own.

Confirm required formats and viewports for each destination, its spec version and the rights reviewer. Record stale previews and missing rights receipts in the local weekly draft.

Before capture, agree on the case IDs and expected values in `profile.cases`. Run `node engine/lens.mjs --meta` for the required row fields and comparisons. Record one row per approved case under `receipts`, including its id, liveSha and artifact ID. A skipped or stale case leaves its line U. The bundled rows and budgets are synthetic.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `media-export-manifest` (optional, ^1.0.0) | 10 Trailer, 29 Studio | `.grokbot-team/artifacts/media-export-manifest/` | Continue: decode media from the current build yourself; icons-and-install:2 stays unmeasured until you do. Never reuse unreviewed exports. |
| `clip-list` (optional, ^1.0.0) | 10 Trailer, 30 Clipmaker | `.grokbot-team/artifacts/clip-list/` | Continue: select and decode clips from the current build yourself; note "ASSUMPTION: no clip-list available" in the report. |
| `hud-capture-set` (optional, ^1.0.0) | 09 HUD | `.grokbot-team/artifacts/hud-capture-set/` | Continue: capture current-build screenshots yourself; note "ASSUMPTION: no hud-capture-set available" in the report. |
| `access-report` (optional, ^1.0.0) | 21 Access | `.grokbot-team/artifacts/access-report/` | Continue: make no accessibility claim on the store page, and write "ASSUMPTION: no access-report available" in the report. |
| `trust-records` (optional, ^1.0.0) | 22 Live Service | `.grokbot-team/artifacts/trust-records/` | Continue: presskit-and-obligations:2 stays unmeasured; never invent links. |
| `pitch-draft` (optional, ^1.0.0) | 12 Producer | `.grokbot-team/artifacts/pitch-draft/` | Continue: draft store copy from the owner's approved feature list directly; note "ASSUMPTION: no pitch-draft available" in the report. |
| `atlas-manifest` (optional, ^1.0.0) | 17 Sprites | `.grokbot-team/artifacts/atlas-manifest/` | Continue: inspect the destination art and icon files directly; note "ASSUMPTION: no atlas-manifest available" in the report. |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `store-asset-manifest` 1.0.0 | JSON manifest plus the store copy, art and archive files | `.grokbot-team/artifacts/store-asset-manifest/` | 20 Patch Notes, 28 App Store |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | 12 Producer |
| `ticket-draft` 1.0.0 | JSON or Markdown local draft | `.grokbot-team/artifacts/ticket-draft/` | 12 Producer, 18 Bug Desk |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-19-store-presskit-director` and `2.1.3`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
