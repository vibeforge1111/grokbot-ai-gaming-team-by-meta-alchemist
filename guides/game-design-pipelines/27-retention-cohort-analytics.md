# Game Retention and Player Cohort Analytics in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Measure how many players come back to your game, by mature cohort with uncertainty ranges, and draft a privacy-preserving review.

Template folder: [templates/27-retention-cohort-analytics](../../templates/27-retention-cohort-analytics/). Install and prompts: [HOW-TO-USE.md](../../templates/27-retention-cohort-analytics/HOW-TO-USE.md), [PROMPTS.md](../../templates/27-retention-cohort-analytics/PROMPTS.md).

## When to use it

- **Stage:** Live, once you have mature return data you can review without personal data.
- **Trigger:** When you want a privacy-preserving read of who returns, by cohort.

## Inputs and outputs

- **Inputs:** Your game profile (`game-profile`), an evidence pack (`evidence-pack`), and, when you have them, a lobby-fill proposal and a balance-patch draft.
- **Outputs:** A local cohort report (`cohort-report`), a 100-point grade (`grade-record`), and local ticket drafts (`ticket-draft`).

## Handoffs

- **Takes from:** de-identified session exports you supply, plus optional lobby-fill proposals from Matchmaking (25) and balance-patch drafts from Balance Patch (26) to pick before-and-after comparison windows.
- **Hands to:** Game Loop (05), Economy (06) and Balance Patch (26) as context for a change; Game Producer and Pitch Deck Architect (12) for a milestone note; Bug Desk (18) for ticket drafts. The human reviews every draft.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `retention-cohorts-getting-started` and answer its questions one at a time. Agree how a segment is assigned (or set `"rubricProfile": ["no-segments"]` inside `profile` for a single-segment game), when a reporting day ends, whether the export begins at launch day 0 (or carries `firstPlayDay` / `exportStartDay` + `excludeEdgeCohort`), and what targets, `minRates`, `maxWilsonWidth`, `maxMissingDayGaps`, `maxRefusedShare` and minimum cell size apply.
2. **Export check:** run `retention-cohorts-export-check` on your local export before you grade it. Strip and salt personal data before export. Any accepted personal data, raw id, id in output or individual export is a release blocker (`BLOCKED`), any refused personal or raw-id row fails `privacy-in:1` at level 2, and whenever `refusedShare > maxRefusedShare`, `privacy-in:1` fails at level 2 and `retention:1` and `retention:2` read unmeasured (`U`).
3. **Report:** run `retention-cohorts-weekly-report` (`node cohorts/scenario.mjs input.json --report`, `--cohort-report <file>` for `.grokbot-team/artifacts/cohort-report/`, and `--out pack-dir`), or `retention-cohorts-release-compare` when you have two mature windows to compare (using the newest `balance-patch-draft` or `lobby-fill-proposal` if present to pick the windows; the side-by-side comparison is manual).
4. **Grade:** `node engine/lens.mjs fixtures/good-pack.json` shows the synthetic example (verdict PASS, grade 100/100). For a real pack, run `node engine/lens.mjs pack-dir/pack.json`. Without an owner `audit` block in the input, both `reporting:1` and `privacy-in:2` stay U.
5. **File locally:** you decide what is sent or filed.

