---
name: encounter-placement-and-world-safety
description: "Use when checking encounter density and fairness, pack identity, and whether seed logs leak personal data."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Encounter placement and world safety

Use this skill to fill `encounters.json`, `safety.json` and `identity.json`.

## You need

- `densityLow`, `densityHigh` and `unfairSpawnsMax` in the profile, with the unit the owner counts density in. Stop and ask the owner if one is missing.
- An encounter report from generated worlds on the build being graded.

## Encounters (`encounters.json`, a trace)

1. Record `density`: encounters per unit, in the unit the owner chose. The lens checks it against `densityLow` and `densityHigh`. One number for the whole world can hide an empty region, so list any region with no encounters in your report.
2. Record `unfairSpawns`: how many clearly unfair spawns were found (for example a trap encounter with no escape that the owner did not accept).
3. Record `measuredCases`: how many generated worlds the numbers come from.

```json
{ "density": 1.1, "unfairSpawns": 0, "measuredCases": 2 }
```

The values above are a synthetic example.

## Safety (`safety.json`, static)

Scan seed logs and reports that will go into the pack for personal data. Record the count as `piiLeaks` (it must be 0) and `measuredCases` as the number of files you scanned.

## Identity (`identity.json`, static)

Record `gitShaPresent` and `liveShaPresent` (true when the pack names the commit the build was made from and the commit the running build reported), and `measuredCases` as 1.

## Output

Three files for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There is no encounter report from the build being graded. Leave the file out so the lines read U.
- A count would have to be guessed. Never invent a spawn count.
