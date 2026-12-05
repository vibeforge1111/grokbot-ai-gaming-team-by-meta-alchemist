---
name: sprite-palette-and-readability-checker
description: "Use when item, collectible or medal art changes and you need to judge displayed readability or check tier colour drift, tier separation and colour-vision safety."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-17-sprite-hitbox-packer v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Item art, colour tiers and palette check

Use this when the game shows reward, item or collectible art (loot, cards, medals, crops, stickers, unlocks), when items are told apart by colour tiers, or when sprites are recoloured by palette swaps. It feeds `reward-art:1` (judged from real device captures) and `reward-art:2`. If items have no colour tiers, the owner approves the `no-item-tiers` profile and `reward-art:2` reads N/A. If the game has no item or collectible art at all, the owner approves the `no-item-art` profile and both lines read N/A. N/A and U are never defects.

## 0. Ask first

Ask which of these the game has, then check only those. Examples (synthetic, for illustration only):

- Action RPG or looter: common, rare and epic item frames.
- Card game: card rarity gems on the card border.
- Sports or racing game: bronze, silver and gold medals or trophies.
- Farming sim: crop quality stars in three colours.
- Mobile puzzle game: booster icons in a shop strip.
- Pixel-art game with palette swaps: one enemy sprite recoloured for each region.

## Method

1. Readability (`reward-art:1`, judged): capture each item icon at the size the interface actually shows it on each device (at or above `profile.minItemArtPx`) with the real filter and mipmap setting. Record a `pack.judgements["reward-art:1"]` entry with `level` (0 to 4), a named `judge`, the `evidenceIds` of the device captures in `pack.artifacts`, and a short `note`. Icons that look fine in an atlas preview often blur after mipmapping.
2. Colour drift: pair each approved reference colour with the colour actually drawn for that tier (`tierPalette.pairs`) and compare the largest difference with `maxTierPaletteDeltaE`.
3. Tier separation and colour-vision safety: list every pair of distinct tiers with their approved reference hex colours (`first`, `second`) in `profile.cases.tierSeparation`. For each pair, sample the rendered hex colours (`drawnFirst`, `drawnSecond`) from the build capture into `receipts.tierSeparation`; the lens verifies each drawn colour stays within `profile.maxTierPaletteDeltaE` of its approved reference and derives separation between `drawnFirst` and `drawnSecond` against `profile.minTierDeltaE` (and zero collapse). List all distinct tier reference hex colours in `tierPalette.references` so the lens checks simulated colour-vision separation (`cvdMinDeltaE(tierPalette.references) >= profile.minTierCvdDeltaE`). A tier must also read from shape, icon or label, not colour alone.
4. Palette swaps: if you recolour sprites with a lookup table (a LUT, a small image that maps each source colour to a new one), check the swapped output against the palette rules, not the source art.
5. Lit sprites: if sprites use normal maps for lighting, check that the apparent light direction does not flip between frames.

## Negative fixture

Change one drawn colour far from its reference and confirm the drift check fails. For the tier check, bring two distinct tiers close together and verify the separation check fails while their shape or label still tells them apart. For `reward-art:1`, supply a judgement citing an evidence id not in `pack.artifacts` and confirm the engine grades it U.

## Pitfalls

- Thresholds (`maxTierPaletteDeltaE`, `minTierDeltaE`, `minTierCvdDeltaE`, `minItemArtPx`) come from your profile, not from this skill.
- Checking tiers on a desktop monitor only; phone screens shift colours.

## When to stop

- Stop if there is no approved reference palette for the colour tiers: ask the owner to approve reference hex values before scoring `reward-art:2`, or approve `no-item-tiers` when items have no colour tiers.
- Stop if no real device captures exist at displayed size for `reward-art:1`: record NOT_RUN and leave `pack.judgements["reward-art:1"]` empty so the line reads U.
- Stop if the game has no item or collectible art at all: ask the owner to approve the `no-item-art` profile before scoring.

## What you hand back

- `pack.judgements["reward-art:1"]` (named judge, level, capture `evidenceIds`, note), pack group `tierPalette`, `receipts.tierSeparation`, and the capture artifacts they cite.
- Local finding drafts for any unreadable item capture, colour drift above `maxTierPaletteDeltaE`, tier pair below `minTierDeltaE`, or simulated colour-vision separation below `minTierCvdDeltaE`.

Gather evidence for `node engine/lens.mjs <pack.json>` (see `sprite-hitbox-packer-lens-engine`).
