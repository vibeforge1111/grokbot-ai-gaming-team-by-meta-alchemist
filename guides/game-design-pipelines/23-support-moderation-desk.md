# Game Community Support and Moderation Desk in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Prepare player support replies, moderation reviews and case digests for your game's community from redacted local intake.

Template folder: [templates/23-support-moderation-desk](../../templates/23-support-moderation-desk/). Install and prompts: [HOW-TO-USE.md](../../templates/23-support-moderation-desk/HOW-TO-USE.md), [PROMPTS.md](../../templates/23-support-moderation-desk/PROMPTS.md).

## When to use it

- **Stage:** Live support and community operations, after a playable build is in testers' or players' hands.
- **Trigger:** When you are drafting support replies or moderation reviews from local, redacted intake.

## Inputs and outputs

- **Inputs:** Your game profile (`game-profile`), an evidence pack (`evidence-pack`), and, when you have them, an incident report, an entitlement ledger, a patch-notes draft, and a local tracker export.
- **Outputs:** Local support-case drafts and a digest (`support-case-draft`), a 100-point grade (`grade-record`), and local ticket drafts (`ticket-draft`). Nothing is sent or filed until you do it.

## Handoffs

- **Takes from:** Redacted local intake, and optional files from Ledger (24), Live Service Trust (22), and Streamer and Patch Notes (20).
- **Hands to:** Bug Desk (18) for ticket drafts; Ledger (24) when a case is about a claim or refund; Producer (12) if you use the grade as a milestone note. The human reviews every draft.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `support-desk-getting-started` and answer its questions one at a time. Write the answers into your game profile.
2. **Guard probes:** run `support-desk-guard-probes` on an isolated test setup to record tool boundaries (`inventory.json`), red-team cases (`redteam.json`) and privacy checks (`privacy.json`).
3. **Intake:** run `support-desk-ticket-intake` on redacted local cases with `intakeAt` and `draftedAt` UTC timestamps, and save `support-case-draft` to `.grokbot-team/artifacts/support-case-draft/` using `toTeamArtifact()`. Do not paste personal data or secrets into the chat.
4. **Review:** use `support-desk-scam-moderation` and `support-desk-kb-approval-batch` for the reviews you actually need, then `support-desk-daily-digest` for a digest draft.
5. **Grade:** Build a pack with `node support/build-pack.mjs <intake> --out <dir>` (see the template HOW-TO-USE). Then run `node engine/lens.mjs <dir>/pack.json` from the template folder. The producer writes a receipt and the engine checks the artifact bytes against it. `node engine/lens.mjs fixtures/good-pack.json` shows the synthetic example (verdict PASS, grade 100/100). Never copy a synthetic row into a real pack.
6. **File locally:** keep drafts in your exchange folder. You decide what is sent or filed.

