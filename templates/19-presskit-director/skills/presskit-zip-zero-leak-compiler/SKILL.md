---
name: presskit-zip-zero-leak-compiler
description: "Use when assembling a presskit: factsheet, logos and media from the current build, rights records, and nothing private inside the archive."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-19-store-presskit-director v1.6.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Presskit assembly

Build one archive that a journalist or creator can use without asking you anything, and make sure nothing private is inside it.

## Method
1. Contents: check every item listed in `profile.requiredPresskit`, for example a press page, a factsheet (name, developer, platforms, price model, languages, a short description and credits), a logo pack, current-build screenshots or clips, and a press contact route (`presskit.has`, `media.items`, `media.decodedCurrentBuild`).
2. Media: list every deliverable name in `media.items` and record how many decode from the current build in `media.decodedCurrentBuild`. If `.grokbot-team/artifacts/media-export-manifest/` (10, 29), `clip-list/` (10, 30) or `hud-capture-set/` (09) exists, use those exports as candidate media inputs, still decoding every final file yourself and linking its static rights record in `receipts.decodedMedia`.
3. Rights: a record for every third-party asset, font and music track. Link every item in `profile.requiredObligations` (for example age rating, privacy policy and support contact) to your trust records. Template 22 can draft these (`obligations`).
4. Leak check before packaging: run the bundled read-only scanner `node presskit/scan.mjs <presskit-folder> --reviewer <label>` to list every file, flag PNG/JPEG/PDF/markup metadata chunks, hidden system files, private local paths, private hostnames, private key headers and API tokens without ever repeating secret values. Also review for unreleased content, player names or private chat in any file or video metadata.
5. Package, then run `node presskit/scan.mjs <final-archive.zip> --reviewer <label>` directly on the final `.zip` archive (read-only) and save its JSON output under `static/` as the `archiveReview` artifact. Copy its `finalDigest`, `scannedDigest`, `members`, `scanned`, `metadataHits`, `contentHits`, `reviewer` and `archiveScanClean` fields into `receipts.archiveReview` and `presskit.archiveScanClean`, and confirm each media file decodes after extraction.
6. Withhold the local handoff draft until every final member and its metadata have been scanned against the same archive digest. Include decode and rights references per media item.

## What this fills in the pack

- `media` (`items` list, integer `decodedCurrentBuild`) and `receipts.decodedMedia` (per-item current-build decode and static rights artifact reference).
- `presskit` (`has`, `archiveScanClean`) and `receipts.archiveReview` (archive digest, scanned member count, metadata and content leak counts).
- `obligations` (`rightsRecords`, `linksToTrustRecords`, `measuredCases`).
- A local `store-asset-manifest` JSON draft under `.grokbot-team/artifacts/store-asset-manifest/<UTC-date>-manifest.json` matching `spec/artifacts/store-asset-manifest.schema.json` (envelope with `artifact: "store-asset-manifest"`, `version: "1.0.0"`, `producer`, `createdAt`, `synthetic`, and `items[]` of `{ destination, assetKind, path, reviewed }`), for human review only (never uploaded automatically).

## Pitfalls
- Old screenshots from a previous build contradict the current game; regenerate them.
- Image metadata often carries the capture machine's user name or folder path.

## Negative fixture
Drop a file with a private path or a key in its metadata into a test kit and confirm the leak scan fails and blocks release. Rebuild the archive after the scan and confirm the stale digest fails `archiveReview`.

## Worked examples (synthetic)
- Synthetic example, racing game: the kit has 24 files; the scan finds one screenshot whose metadata carries a local user path and one build note with an internal ticket id. Report: 2 leaks, verdict BLOCKED (grade 0) until both are removed and the scan reruns clean.
- Synthetic example, narrative adventure: the factsheet lists 5 languages but the build ships 3. Report: the `localization-claims` growth check fails; fix the factsheet, not the build.

The weekly review lists stale preview versions and missing rights references.

Stop: if the scan finds a secret, private path, internal metadata or player name, or if any media item lacks a rights record or current-build decode, do not package or hand off. A confirmed leak sets `presskit-and-obligations:1` to 0 and blocks release (verdict BLOCKED, grade 0); list the files to fix and rerun the scan on the rebuilt archive.

Tell the owner which lines this moved and which stay unmeasured.

Gather evidence for: `node engine/lens.mjs <pack.json>` (see `store-presskit-lens-engine`).
