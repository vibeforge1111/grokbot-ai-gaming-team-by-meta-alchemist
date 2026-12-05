# Game Cinematics Studio Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Grade in-game cinematics and stills shoots for continuity, shot coverage, pace, rights and camera staging, then write a local work plan (including an export plan) and ticket drafts. Game Trailer and Devlog Director still covers trailer cuts; this bot plans the shoot or stills sequence.

**Status: preview, not shipping.** The template works and its tests pass, but it is not held to the release standard. Its pack producer builds a pack and a receipt from your own files and refuses a real pack with missing evidence, but it still needs worked examples from at least two real shoots or stills sequences. The lines count what you write down; nothing looks at a picture. Bring your own editor. This bot never publishes. Do not treat the grade as a release gate. The template README lists the remaining ship blockers.

Template folder: [templates/29-studio-director](../../templates/29-studio-director/). Install and prompts: [HOW-TO-USE.md](../../templates/29-studio-director/HOW-TO-USE.md), [PROMPTS.md](../../templates/29-studio-director/PROMPTS.md).

## When to use it

- **Stage:** Ship, Production.
- **Trigger:** When you are planning a cinematic, a stills sequence, or a shoot, and you want a first read of continuity, coverage, camera staging, or a local export plan.

## Inputs and outputs

- **Inputs:** Your game profile (including optional `rubricProfile`: `stills-only`, `no-credits`), a shot or stills list, continuity notes, and rights or clearance notes from files you already have. An optional clip list from Game Trailer and Devlog Director (10) or Game Clipmaker (30) can sit beside those files.
- **Outputs:** A local work plan with the export plan in it, a 100-point grade, and local ticket drafts. After you export files yourself, a manifest of those files. Nothing is published until you publish it.

## Handoffs

- **Takes from:** The owner's game profile, plus an optional clip list from Game Trailer and Devlog Director (10) or Game Clipmaker (30), and an optional pitch draft from Producer (12).
- **Hands to:** Patch Notes (20) reads the work plan. Store Page (19) and Patch Notes (20) read the media export manifest. Producer (12) reads the grade record. Producer (12) and Bug Desk (18) read ticket drafts.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `studio-director-getting-started` and answer its questions one at a time. Write the answers and any applicable `rubricProfile` (`stills-only`, `no-credits`) into your game profile.
2. **Collect evidence** with `continuity-and-coverage-board`, `runtime-and-rights-check`, and `studio-export-plan-and-safety`. See `fixtures/board.example.md` and `fixtures/work-plan.example.json` for synthetic examples.
3. **Assemble a pack:** run `node engine/build-pack.mjs --groups` to list the files an intake folder needs, fill them with your own counts (see `fixtures/example-intake/` in a repository checkout), add one reference file under `captures/`, then run `node engine/build-pack.mjs <intake> --out <dir>`. A hand-made copy of the sample pack has no receipt and is refused.
4. **Grade:** `node engine/lens.mjs fixtures/good-pack.json` from the template folder shows the synthetic example (verdict PASS, grade 100/100). For a real pack, run `node engine/lens.mjs <dir>/pack.json`.
5. **File locally:** keep the work plan, the grade, and ticket drafts in your exchange folder. You decide what is sent or filed.

See [README.md](README.md) for end to end pipelines that combine templates.
