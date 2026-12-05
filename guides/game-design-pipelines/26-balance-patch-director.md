# Game Balance and Live-Ops Patch Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Compare your game's tunable numbers with what actually happens in play and draft bounded, reversible balance patches.

Template folder: [templates/26-balance-patch-director](../../templates/26-balance-patch-director/). Install and prompts: [HOW-TO-USE.md](../../templates/26-balance-patch-director/HOW-TO-USE.md), [PROMPTS.md](../../templates/26-balance-patch-director/PROMPTS.md).

## When to use it

- **Stage:** Live, or late production when numeric balance is already in a playable build.
- **Trigger:** When you are comparing numeric balance values with observed outcomes.

## Inputs and outputs

- **Inputs:** Your game profile (`game-profile`), an evidence pack (`evidence-pack`), and, when you have them, a support-case draft, a cohort report, and an economy-change list.
- **Outputs:** A local balance-patch draft and patch-notes draft (`balance-patch-draft`), a 100-point grade (`grade-record`), and local ticket drafts (`ticket-draft`).

## Handoffs

- **Takes from:** Observed outcomes you supply, and optional files from Economy (06), Support Desk (23), and Retention (27).
- **Hands to:** Streamer and Patch Notes (20) for a notes draft after you approve the change; Bug Desk (18) for ticket drafts; Producer (12) for the go or hold call. The human reviews every draft.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `balance-director-getting-started` and answer its questions one at a time.
2. **Propose:** run `balance-director-weekly-proposal` against the observed outcomes you have. Keep every change bounded and reversible, choose `"model": "proportional"`, `"inverse"`, or `"none"` per parameter, add confirmed `picks` once you choose what ships, and export the `balance-patch-draft` team artifact with `--team-artifact`.
3. **Notes and follow-up:** use `balance-director-patch-notes-draft` to write player-facing draft notes and grade your edited draft with `--notes-file <draft.md>`. After the next build ships, run `balance-director-post-release-read` with `outcomes` (`[{ id, shipped, observed }]`) on a copy of the previous input and grade the new build's freshness in a separate pack.
4. **Grade:** `node engine/lens.mjs fixtures/good-pack.json` shows the synthetic example (verdict PASS, grade 100/100). For a real pack, write it with `node balance/run.mjs <input.json> --out <dir>` and run `node engine/lens.mjs <dir>/pack.json`.
5. **File locally:** you decide what is sent or shipped.

