---
name: cross-editor-scene-parity
description: "The Scene Parity half of this template, for games with a server and level geometry: after a scene moves between editors (Blender, Unity, Godot, Unreal) or is edited by an agent over MCP, prove the server's collision geometry, rotation and spawn data match what players see."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-15-mcp-anticheat-director v2.1.0). `node engine/lens.mjs <pack-folder>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Cross-editor scene parity

This is the "Scene Parity" half of the template. It applies to a game with a server that uses level geometry: walls, colliders, spawn points or line-of-sight blockers. It checks one thing: the level the server uses to judge collisions and visibility is exactly the level players see.

Why it matters: authoring tools disagree on axes and units. A wall that looks right on screen can sit somewhere else in the server's collision set, and that gap is where players walk through walls, see through cover or get hit by shots the screen says were blocked.

MCP (Model Context Protocol) is a common way to connect an AI agent to an editor such as Blender, Unity, Godot or Unreal so the agent can place and change objects. If an agent edits your levels through an MCP connection, or you move scenes between editors, treat the result as untrusted until this parity check passes. This skill never connects to an editor itself; it compares exported files.

## Inputs

- Independent client and server scene export files for the build being graded (`gitSha` and `liveSha`).
- Coordinate conventions (up axis, forward axis, handedness, unit) for each editor in `profile.json` (`editors`, `coordinates`).
- Optional team input: newest `.grokbot-team/artifacts/layout-brief/` from Environment Design (11) or World and Biome (08) naming the scenes to check. If absent, note `ASSUMPTION: no layout-brief available` and use the scene list from the owner.

## Method

1. Write down each source editor's convention once, in your game profile (`coordinates`): up axis, forward axis, handedness, unit. Common ones: Blender is Z up, right handed, in metres; Unreal is Z up, left handed, centimetres; Unity is Y up, left handed, metres; Godot and Three.js are Y up, right handed, metres. A 2D engine usually has Y down in pixels.
2. Choose one target coordinate system and convert position, orientation (normalized with a canonical quaternion sign), scale and units with a tested transform for each editor. Agree an owner epsilon tolerance for floating-point conversion noise (for example `1e-4` metres for position and scale, and `1e-3` degrees for rotation); never rely on fixed-precision rounding alone, because a converted value sitting on a rounding boundary can flip a hash even when two scenes match.
3. Build the server collision set from the same exported file the client loads, never from a hand-kept copy.
4. Run a two-stage comparison across both independently loaded collision sets, sorted by object ID (covering position, canonicalized rotation, scale, collider shape and geometry, spawn transforms and tags):
   - **Fast pre-check:** compute the three 64-hex SHA-256 digests (`[geometry, rotation, spawn]`). If client and server exports are byte-identical after conversion, the digests match immediately.
   - **Authoritative per-object epsilon check (when digests differ):** compare each matching object ID field by field. Object IDs, collider shapes, and tags must match exactly; positions, scales and spawn coordinates must stay within the owner's position epsilon; and quaternion angular error must stay within the rotation epsilon. If every object passes within epsilon, snap both sides onto the shared canonical reference values for the digest record and note the measured max drift and epsilon used; if any object exceeds epsilon or is missing, keep the differing digests so `scene-parity` fails and list the offending object IDs in `fairness-findings`.
5. Put both export files under `traces/` in the intake folder and write two group files: `sceneClient.json` (with `"artifact"` set to the client export file id, `scene`, `coordinates`, `digests`: `[geometrySha256, rotationSha256, spawnSha256]`, and `measuredCases`) and `sceneServer.json` (with `"artifact"` set to the separate server export file id, `scene`, `coordinates`, `digests`, and `measuredCases`). The `scene-parity` growth check verifies that both export artifacts exist in `pack.artifacts` with distinct ids (`sceneClient.artifact != sceneServer.artifact`), that all six digests are valid 64-hex SHA-256 values, and that `sceneClient.digests` matches `sceneServer.digests`.
6. Confirm that server visibility filtering (interest management) uses the same scene geometry and record `hiddenInfo.hiddenStateSent` and `hiddenInfo.relyOnDistanceOnly` for `exposure-and-abuse:1`.

## Short examples (synthetic, for illustration only)

- 2D platformer with online races: the tile map's solid tiles and checkpoints, exported from a level editor, must give the same digest on client and server.
- Racing game: track walls, shortcuts the rules forbid and checkpoint gates; a gate rotated only in the client copy lets the server miss a skipped corner.
- Turn-based strategy game: line-of-sight blockers for fog of war; the server must not send units hidden behind a cliff.
- 3D arena game: cover props and spawn points exported from Blender through an MCP-driven agent and loaded by an authoritative server.

A game with no level geometry (for example an online card game) skips this skill and leaves `sceneClient.json` and `sceneServer.json` out of the intake folder. Its `exposure-and-abuse:1` line still grades `hiddenInfo` cleanly without needing scene digests.

## What you hand back

- `sceneClient.json` and `sceneServer.json` (plus the two raw export files under `traces/`) for the intake folder (feeds the `scene-parity` growth check).
- One item in `.grokbot-team/artifacts/fairness-findings/<UTC date>-fairness.json` for any geometry, rotation or spawn mismatch (`rule`, `authority`, `finding`, `severity`, `packId`), plus a local ticket draft for human review.

## Negative fixture

Rotate one exported prop by 90 degrees in the client copy only and confirm the hash comparison fails (`scene-parity` fails).

## Pitfalls

- Converting position but not rotation or scale.
- Hashing unsorted lists, so the same scene gives different hashes.
- Reusing one file as both `sceneClient.artifact` and `sceneServer.artifact` (the check requires two distinct artifact files present in `pack.artifacts`).
- Editor plugins (MCP bridges) that write straight into the scene: treat their output as untrusted until the parity hash passes.

## When to stop

- The owner has not provided separate client and server exports for the build being graded: record `NOT_RUN` and leave `sceneClient.json` and `sceneServer.json` out.
- The source editor's coordinate conventions (up axis, handedness, unit) are unknown: ask the owner before hashing.
- A live production server is the only target: stop; never read from or write to live servers.

Gather evidence for `node engine/build-pack.mjs <intake-folder> --out <pack-folder>` and `node engine/lens.mjs <pack-folder>/pack.json` (see `mcp-anticheat-lens-engine`).
