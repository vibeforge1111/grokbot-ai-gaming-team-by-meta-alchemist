---
name: splat-source-safety-and-identity
description: "Use when confirming the source capture was not overwritten, the pack names its build, and capture metadata has no personal data."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Source safety and identity

Use this skill to fill `safety.json` and `identity.json`.

## Safety (`safety.json`, static)

1. Compare the hash of the source capture now with the hash recorded before cleanup. Record `sourceOverwrites`: how many source files changed. It must be 0. Cleanup writes a new file.
2. Scan capture metadata for personal data (for example a device owner name or a location). Record the count as `piiLeaks`. It must be 0.
3. Record `measuredCases`: how many files you checked.

```json
{ "sourceOverwrites": 0, "piiLeaks": 0, "measuredCases": 1 }
```

## Identity (`identity.json`, static)

Record `gitShaPresent` and `liveShaPresent` (true when the pack names the commit the cleaned capture is stored under and the commit of the build that loads it), and `measuredCases` as 1.

## Output

Two files for the intake folder, plus a local ticket draft for any overwrite or leak.

## Stop when

- No hash of the source was recorded before cleanup, so you cannot prove it is untouched. Leave the group out so the line reads U.
- A path would have to be guessed. Never invent one.
