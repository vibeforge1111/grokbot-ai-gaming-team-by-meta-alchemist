# Game Clipmaker in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Find the peak moments in your gameplay recordings and build a local clip list, then write ticket drafts. Game Trailer and Devlog Director still covers trailer-shaped cuts; this bot finds in-match moments.

**Status: preview, not shipping.** The template works and its tests pass, but it is not held to the release standard. Its pack producer builds a pack and a receipt from your own files and refuses a real pack with missing evidence, but it still needs worked examples from at least two real gameplay recordings. The lines count what you list; nothing checks that the list holds the best moments. Bring your own encoder. This bot never uploads. Game Trailer and Devlog Director (10) still covers trailer-shaped cuts. Do not treat the grade as a release gate. The template README lists the remaining ship blockers.

Template folder: [templates/30-game-clipmaker](../../templates/30-game-clipmaker/). Install and prompts: [HOW-TO-USE.md](../../templates/30-game-clipmaker/HOW-TO-USE.md), [PROMPTS.md](../../templates/30-game-clipmaker/PROMPTS.md).

## When to use it

- **Stage:** Ship, Live.
- **Trigger:** When you have gameplay recordings and want a first read of peak moments, timecodes, or a local clip list, rather than a trailer cut.

## Inputs and outputs

- **Inputs:** Your game profile, gameplay recordings or a moment log with timecodes, and rights or source-build notes from files you already have.
- **Outputs:** A local clip list, a 100-point grade, and local ticket drafts. Nothing is uploaded until you upload it. Other players' names, chat and voice must be hidden by a person before any clip leaves your machine; the grade is BLOCKED (grade 0) while any listed clip still shows or plays them.

## Handoffs

- **Takes from:** The owner's game profile. An optional HUD capture set from HUD (09) shows which screen areas carry names or chat.
- **Hands to:** Store Page (19), Patch Notes (20) and Studio (29) read the clip list. Producer (12) reads the grade record. Producer (12) and Bug Desk (18) read ticket drafts.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `game-clipmaker-getting-started` and answer its questions one at a time. Write the answers into your game profile.
2. **Collect evidence** with the evidence skills, or with the owner's own tools.
3. **Assemble a pack:** run `node engine/build-pack.mjs --groups` to list the files an intake folder needs, validate and derive counts from your clip list with `node engine/check-clips.mjs <clip-list.json> --intake <intake> --write`, then run `node engine/build-pack.mjs <intake> --out <dir>`. A hand-made copy of the sample pack has no receipt and is refused.
4. **Grade:** `node engine/lens.mjs fixtures/good-pack.json` from the template folder shows the synthetic example (verdict PASS, grade 100/100). For a real pack, run `node engine/lens.mjs <dir>/pack.json`.
5. **File locally:** keep the pack, the grade, and ticket drafts in your exchange folder. You decide what is sent or filed.

See [README.md](README.md) for end to end pipelines that combine templates.
