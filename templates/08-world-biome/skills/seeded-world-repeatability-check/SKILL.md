---
name: seeded-world-repeatability-check
description: "Use when checking that known and held-out seeds ran on this build and that repeating known seeds reproduces the same world."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Seeded repeatability check

Use this skill to fill `seed.json` from owner-supplied exports. It works with any engine or generator.

## You need

- `knownSeedsMin`, `heldOutSeedsMin`, `minDistinctLayouts` and `maxLayoutSimilarity` in `profile.json`, plus the owner's chosen layout similarity metric (for example Jaccard similarity over region graphs or biome/tile histograms). Stop and ask the owner if any of these is missing.
- World exports for each known seed and held-out seed, from the build being graded.

## Steps (`seed.json`, static)

1. Record `knownRun`: how many known seeds were exported on this build.
2. Record `heldOutRun`: how many held-out seeds (never tuned against) were exported on this build.
3. Re-generate every known seed a second time on the same build and the same platform. Hash each chunk (or each tile set) of both exports for every repeated seed and sum the chunks whose hashes differ across all repeated seeds. Record the total chunk mismatches as `mismatches` (it must be 0) and how many known seeds were repeated as `repeatedCount` (cannot exceed `knownRun`). Repeating at least one known seed with zero mismatches passes at level 3; repeating at least `knownSeedsMin` known seeds with zero mismatches earns level 4.
4. Hash the full layout of every distinct exported seed (`knownRun + heldOutRun`) and count how many unique layout hashes appear. Record that count as `distinctLayouts` (cannot exceed `measuredCases`). Comparing against `minDistinctLayouts` catches generators where different seeds produce byte-identical worlds.
5. Compute a pairwise layout similarity score in `[0, 1]` for every unordered pair of exported seeds using the owner's chosen similarity metric (for example Jaccard similarity over region adjacency graphs or biome/tile histograms), and record the full list as `pairSimilarities`. For `n` exported seeds (`measuredCases`), there are `n * (n - 1) / 2` pairs (for example 6 scores for 4 seeds); a shorter list scores level 0 on `seed:2` so incomplete coverage never scores above no evidence or hides determinism mismatches. The lens checks `max(pairSimilarities) <= maxLayoutSimilarity` to catch near-duplicate collapse where two seeds differ by only a few tiles.
6. Record `measuredCases`: total seeds exported (must be at least `knownRun + heldOutRun`, or `seed:1` and `seed:2` read U).
7. If the owner targets multiple platforms (for example desktop and console), note whether determinism was checked on one platform only or compared across platforms.

```json
{ "knownRun": 3, "heldOutRun": 1, "repeatedCount": 3, "distinctLayouts": 4, "pairSimilarities": [0.18, 0.24, 0.31, 0.22, 0.27, 0.19], "mismatches": 0, "measuredCases": 4 }
```

The values above are a synthetic example.

## Output

One `seed.json` file for the intake folder, plus one local ticket draft for any mismatch, naming the seed, platform and chunk ids.

## Stop when

- There is no export from the build being graded. Leave `seed.json` out so `seed:1` and `seed:2` read U.
- A result would have to be guessed. Never invent a seed result.

A single-platform repeat proves repeatability on that platform only. It does not prove cross-platform determinism unless you compare hashes exported from each target platform. This preview has no bundled generator.
