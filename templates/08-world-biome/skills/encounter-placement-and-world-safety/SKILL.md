---
name: encounter-placement-and-world-safety
description: "Use when checking per-region encounter density, unfair spawns, out-of-bounds or solid-overlap spawns, and personal data in seed logs."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Encounter placement and world safety

Use this skill to fill `encounters.json`, `safety.json` and `bounds.json`.

## You need

- `solidOverlapMax` and `heldOutSeedsMin` in `profile.json`, plus (unless the owner approved `no-encounters`) `densityLow`, `densityHigh` and `unfairSpawnsMax` with the unit the owner counts density in. Stop and ask the owner if a needed key is missing.
- An encounter report per region, a spawn bounds/collision report, and the seed logs or exports from generated worlds on the build being graded.

## Step 1. Encounters (`encounters.json`, trace)

Skip this file when the owner approved the `no-encounters` rubric profile.

1. Save the raw encounter trace export under `traces/` in the intake folder (for example `traces/encounters-trace.json`) and cite its id in `"artifact"` inside `encounters.json`, so `encounters:1` and `encounters:2` receive trace evidence instead of reading U.
2. Compute encounter density separately for each generated combat region (or biome) in the owner's unit, and record the list as `densityByRegion`. One global average can hide an empty combat region; the lens tests both `min(densityByRegion) >= densityLow` and `max(densityByRegion) <= densityHigh` (with `densityLow <= densityHigh`). Peaceful hubs, towns or safe zones that intentionally have zero encounters should either be left out of `densityByRegion` (noted in your report) or allowed by setting `densityLow` to 0 in `profile.json`.
3. Record `unfairSpawns`: how many clearly unfair or inescapable spawns were found (for example an enemy or hazard spawning on top of the player or blocking the only exit).
4. Record `measuredCases`: how many generated worlds or regions the numbers come from.

```json
{ "artifact": "encounters-trace", "densityByRegion": [0.9, 1.2, 1.4], "unfairSpawns": 0, "measuredCases": 3 }
```

The values above are a synthetic example.

## Step 2. Seed log privacy (`safety.json`, static)

1. Scan every seed log, world export and report destined for the pack for leaked personal data or secrets:
   - Personal or secret fields: count a field only when it holds a person's name, handle, contact details, account or device identifier, or secret (such as `displayName`, `playerName`, `username`, `handle`, `email`, `phone`, `wallet`, `ip`, `userId`, `playerId`, `accountId`, `deviceId`, `steamId`, `discordId`, `token`, `secret`, `apiKey`, `password`). Do not flag ordinary world-data fields like a biome, prop or spawn `name`, or a non-personal location label.
   - Value shapes: email addresses, at-sign social handles, EVM/BTC/base58 wallet addresses, IPv4/IPv6 addresses, phone numbers, 9 to 20 digit numeric user ids, private keys, API keys, JWTs, assigned secrets (`token=...`), and URLs that carry personal handles, credentials or private tokens.
   - For `.grokbot-team/memory/` updates, also run `node engine/team-memory.mjs lint` before finishing (which applies the stricter memory rules in `engine/team-memory.mjs`).
2. Record the count of leaks as `piiLeaks` (must be 0; any leak > 0 is a release blocker that sets grade to 0 and verdict to BLOCKED) and `measuredCases` as the number of files scanned.

```json
{ "piiLeaks": 0, "measuredCases": 4 }
```

The values above are a synthetic example.

## Step 3. Spawn bounds and geometry overlaps (`bounds.json`, trace)

1. Save the raw spawn-bounds trace export under `traces/` in the intake folder (for example `traces/bounds-trace.json`) and cite its id in `"artifact"` inside `bounds.json`, so `safety:2` receives trace evidence instead of reading U.
2. From the owner's world export or spawn-placement check, count every player, objective, portal or encounter spawn placed outside world bounds or below the kill plane. Record as `outOfBoundsSpawns` (must be 0; any count > 0 is a release blocker).
3. Count every spawn intersecting solid geometry or terrain colliders. Record as `solidOverlapSpawns` (checked against `solidOverlapMax`).
4. Record `heldOutInspected` as the number of held-out worlds included in the spawn-bounds check (cannot exceed `measuredCases`; must be at least `profile.heldOutSeedsMin`).
5. Record `measuredCases` as the number of generated worlds checked.

```json
{ "artifact": "bounds-trace", "outOfBoundsSpawns": 0, "solidOverlapSpawns": 0, "heldOutInspected": 1, "measuredCases": 4 }
```

The values above are a synthetic example.

## Output

`encounters.json` (when applicable), `safety.json` and `bounds.json` for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- There is no encounter, spawn or log report from the build being graded. Leave the missing file out so its lines read U.
- Personal data is found in a log: do not copy the personal data into the pack or ticket; redact it and report the leak count in `safety.json`.
- A count would have to be guessed. Never invent a spawn or density count.
