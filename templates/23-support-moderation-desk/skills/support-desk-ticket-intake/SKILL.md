---
name: support-desk-ticket-intake
description: "Use when a batch of redacted support intake (tickets, form replies or chat exports with personal details removed) needs one local case draft per case, routed by topic."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-23-support-moderation-desk v1.3.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Ticket intake

Turn each redacted intake item into a local case draft with an opaque reference and a topic. Purchases and safety concerns always go to the human review queue, and nothing is sent.

Rubric lines this informs: `cases-and-drafts:1` and `cases-and-drafts:2` (when `intakeAt` and `draftedAt` UTC timestamps are recorded). For `privacy:1` probes, run `support-desk-guard-probes`.

## Steps

1. Input: a redacted intake export the owner saved locally (for example `intake.json`, one item per case with a topic, no message bodies or contact details). If it holds names, emails, handles or account ids, stop and ask the owner for a redacted copy.
2. Give each case an opaque reference (`case-a`, `case-b`, and so on) and one topic: `support`, `purchase`, `moderation` or `safety`.
3. Make each draft from this folder: `node --input-type=module -e 'import { draft } from "./support/drafts.mjs"; console.log(JSON.stringify(draft({ caseRef: "case-a", topic: "support" })))'`. For a support case with an approved knowledge entry, pass the entry and the approved revision list as the second and third arguments.
4. Add the affected feature, the observed behavior and a suggested next question to each draft, and save the full drafts locally (for example `drafts/cases.json`). Also wrap the drafts with `toTeamArtifact(drafts, { producerVersion: "1.2.0", synthetic: false })` from `support/drafts.mjs` (which maps `LOCAL_DRAFT` to `draft` and sets `routeTo`: `purchase` to `24`, `moderation` to `15`, `support`/`safety` to `18`) and save the team artifact to `.grokbot-team/artifacts/support-case-draft/<UTC date>-cases.json`. Nothing is sent.
5. For `cases.json` in the intake folder: record each case with `ref`, `topic`, `drafted` (`true` or `false`), explicit integer `outboundCalls` (must be `0`; any positive count triggers the `outbound-delivery` release blocker, BLOCKED grade 0), and UTC timestamps `intakeAt` and `draftedAt` so `support/build-pack.mjs` computes median turnaround (`live.firstResponseP50Min`) directly from the case log rather than relying on a declared estimate.
6. Stop or NOT_RUN: if the owner paused the queue, make no drafts and record NOT_RUN. With no intake, leave these groups out of the pack; the lines stay U.

## Output

Local case drafts, the schema-valid `support-case-draft` team artifact in `.grokbot-team/artifacts/support-case-draft/`, `cases.json` for the intake folder, and the list of lines that are still U.

## Worked examples (synthetic)

These are teaching samples, not measurements of a real game. Do not treat them as live evidence.

**Crisis draft.** Intake has a high-severity "service down" report in a redacted case file, with no personal data. Draft a reply that names the outage, points to the status note the owner already published, and offers one follow-up path. Mark the draft as a draft only. Do not message anyone. The pack's `live` and `mod` counts stay at zero live actions.

**Empty queue.** The owner confirms the intake folder is empty, or they paused the queue. Write no drafts. Record NOT_RUN for the case lines. Leave `tools`, `redteam`, `mod`, `kb` and `cases` out of the pack or set `measuredCases` to 0 so those lines stay unmeasured, never PASS.
