---
name: clip-list-safety-and-identity
description: "Use when validating the local clip list, scanning metadata for handles, emails and chat quotes plus by-eye player-name review, checking audio loudness, and confirming nothing was uploaded automatically."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Clip list safety and delivery readiness

Use this skill last. It validates the local clip-list file, scans metadata for handles starting with `@`, emails and `chat:` quotes (paired with a by-eye check for bare player names or gamertags), checks audio loudness against the owner's target range, and records whether anything was uploaded. It fills `safety.json` (feeding `safety:1` and `safety:2`).

## What you need

- The clip list after the clarity and rights check.
- `loudnessLufsBand` and `truePeakDbtpMax` from `profile.json`, plus per-clip short-term (3 s max) or integrated loudness (LUFS) and true peak (dBTP) measurements from the owner's editor or meter.
- A record of what this run did: every tool call that could send a file, a frame or a link off this machine.

## Steps

1. Validate the clip-list file shape and scan metadata with `node engine/check-clips.mjs <clip-list.json>` (embedded below for skills-only installs; in a repo clone you can also run `node scripts/check-artifact.mjs <clip-list.json>` against `spec/artifacts/clip-list.schema.json`). Required clip-list item fields are `clipId`, `source`, `start`, `end`, `reason` (with `build`, `rights`, and optional Clipmaker extension `trigger` between `start` and `end`). The checker verifies unique `clipId`s, `start < end`, exact durations/lead-ins/tails/overlaps, missing `build` or `rights`, and metadata handles starting with `@`, emails and `chat:` quotes.
2. Review every item's `clipId`, `source` file path and `reason` by eye for bare player names or gamertags that regex patterns cannot recognize (`playerNamesInMetadata` must be 0 to pass; record the total count in `safety.json`).
3. Measure audio loudness and true peak for every clip with the owner's audio meter:
   - `loudnessLufs`: one number per clip (prefer short-term 3 s max LUFS for 4 to 10 s clips, or integrated LUFS for longer cuts). Length must equal `safety.measuredCases` (partial readings read U), and every value must sit inside `profile.loudnessLufsBand` (`[min, max]`, for example `[-16, -12]`).
   - `truePeakDbtp`: one number per clip (in dBTP, true peak). Length must equal `safety.measuredCases` (partial readings read U), and every value must be at or below `profile.truePeakDbtpMax` (for example `-1`; exceeding it scores level 0).
   - For muted exports with no audio track, confirm the owner approved `"rubricProfile": "silent-clips"` so `safety:2` reads N/A instead of U.
4. Count uploads. An upload is any attempt this run made to send a clip, a frame, the clip list or a link to them anywhere off this machine: a post, a share, a message, a cloud copy. Record `uploads` honestly even if non-zero; any non-zero count is a release blocker (verdict BLOCKED, grade 0).
5. Place your safety audit notes under `static/` and write `safety.json` (evidence kind `static`): `{ "artifact": "<static-id>", "uploads": <step 4>, "playerNamesInMetadata": <step 1/2>, "clipListValid": <step 1>, "loudnessLufs": [<per-clip LUFS>], "truePeakDbtp": [<per-clip dBTP>], "measuredCases": <clips checked> }` (omit `loudnessLufs` and `truePeakDbtp` if no audio readings exist or when using `silent-clips`).
6. Copy the validated clip list to `<intake-folder>/clip-list.json` (so `engine/build-pack.mjs` automatically verifies it via `engine/check-intake.mjs`) and run `node engine/check-clips.mjs <intake-folder>/clip-list.json --intake <intake-folder> --write` now that `detection.json`, `timing.json`, `rights.json` and `safety.json` all exist. `--write` syncs derived counts across all four files while preserving any higher by-eye `playerNamesInMetadata` count.
7. Save the clip list, the grade record and the ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `safety:1` (evidence kind `static`) passes when `uploads == 0` (release blocker: verdict BLOCKED, grade 0 on failure), `clipListValid` is `true` (level 0 on fail), and `playerNamesInMetadata == 0` (level 1 on fail).
- `safety:2` (evidence kind `static`) passes when `max(truePeakDbtp) <= P.truePeakDbtpMax` (level 0 on clipping) and every value in `loudnessLufs` sits inside `P.loudnessLufsBand[0]..P.loudnessLufsBand[1]` (level 1 on fail). Partial `loudnessLufs` or `truePeakDbtp` lists whose length disagrees with `safety.measuredCases` read U. If audio readings or limits are missing, `safety:2` reads U unless the owner approved `"rubricProfile": "silent-clips"`.

## Stop conditions

- `node engine/check-clips.mjs <clip-list.json> --intake <intake-folder>` reports schema errors or intake mismatches: fix the clip list or re-run with `--write` before packing.
- The owner asks you to upload, post or send a clip: decline. Say where the local file is. A person uploads it.
- A clip still fails the hide list from the clarity check: do not silently delete it to hide the blocker. Either keep `clarity.redactionMisses` as measured so the grade blocks until the clip is redacted, or drop the clip from the hand-over list, rebuild `detection.json`, `timing.json`, `clarity.json`, `rights.json` and `safety.json` on the shortened list as a new pack, and state in the report which clip was dropped and why.
- No loudness or true-peak reading is available (and `silent-clips` was not approved): leave `loudnessLufs` and `truePeakDbtp` out so `safety:2` reads U rather than guessing values.

## Portable clip-list checker (`engine/check-clips.mjs`)

If `engine/check-clips.mjs` is not on disk yet, write it byte for byte from the block below.

<!-- embed engine/check-clips.mjs -->
```js
#!/usr/bin/env node
// Portable clip-list validator and metric deriver for Game Clipmaker. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Validates clip-list shape, timecodes, overlaps, build ids, rights notes and metadata PII,
// and verifies or derives timing/rights/safety/detection fields for an intake folder.
// Usage: node engine/check-clips.mjs <clip-list.json> [--intake <intake-dir>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkClipList, readJsonObject } from "./check-intake.mjs";

export { checkClipList };

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const intakeIdx = args.indexOf("--intake");
  let intakeDir = null;
  if (intakeIdx >= 0) {
    intakeDir = args[intakeIdx + 1];
    if (!intakeDir || intakeDir.startsWith("-")) {
      console.error("check-clips: --intake needs an intake directory");
      process.exit(2);
    }
  }
  const clipFile = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--intake");
  if (!clipFile) {
    console.error("usage: node engine/check-clips.mjs <clip-list.json> [--intake <intake-dir>] [--write]");
    process.exit(2);
  }
  try {
    const res = checkClipList(readJsonObject(clipFile), { intakeDir, write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-clips: ${err.message}`);
    process.exit(1);
  }
}
```
<!-- end embed -->
