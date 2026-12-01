---
name: seeded-world-repeatability-check
description: "Use when checking that the same seed reproduces the same world, and that a held-out seed was also run."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Seeded repeatability check

Use this skill to fill `seed.json` from owner-supplied exports. It works with any engine or generator.

## You need

- `knownSeedsMin` and `heldOutSeedsMin` in the profile. Stop and ask the owner if one is missing.
- World exports for each seed, from the build being graded.

## Seeds (`seed.json`, static)

1. Record `knownRun`: how many known seeds were exported on this build.
2. Record `heldOutRun`: how many held-out seeds were run.
3. Generate one known seed a second time on the same build and the same platform. Hash each chunk (or each tile set) of both exports and count the chunks whose hashes differ. Record the count as `mismatches`. It must be 0. Say in the report which seed you repeated.
4. Record `measuredCases`: how many seeds you exported.

```json
{ "knownRun": 3, "heldOutRun": 1, "mismatches": 0, "measuredCases": 3 }
```

The values above are a synthetic example.

## Output

One file for the intake folder, plus a local ticket draft for any mismatch, naming the seed and the chunks.

## Stop when

- There is no export from the build being graded. Leave the file out so the lines read U.
- A result would have to be guessed. Never invent a seed result.

This check covers one build on one platform. It does not prove that two platforms generate the same world. This preview has no bundled generator.
