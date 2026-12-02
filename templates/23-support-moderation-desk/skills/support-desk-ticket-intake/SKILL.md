---
name: support-desk-ticket-intake
description: "Use when a batch of redacted support intake (tickets, form replies or chat exports with personal details removed) needs one local case draft per case, routed by topic."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-23-support-moderation-desk v2.1.0). `node engine/lens.mjs <pack-dir>/pack.json` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Ticket intake

Turn each redacted intake item into a local case draft with an opaque reference and a topic. Purchases and safety concerns always go to the human review queue, and nothing is sent.

Rubric lines this informs: `cases-and-drafts:1` and `cases-and-drafts:2` (when `intakeAt` and `draftedAt` UTC timestamps are recorded). For `privacy:1` probes, run `support-desk-guard-probes`.

## Steps

1. Input: a redacted intake export the owner saved locally (for example `intake.json`, one item per case with a topic, no message bodies or contact details). If it holds names, emails, handles or account ids, stop and ask the owner for a redacted copy. Also check optional team files under `.grokbot-team/artifacts/` when present (continue with an `ASSUMPTION:` note if absent):
   - `incident-report` (from 22 Live Service): cite the confirmed outage status and follow-up path in crisis drafts rather than guessing.
   - `entitlement-ledger` (from 24 Ledger): check known entitlement discrepancies before routing `purchase` cases to 24, keeping the reply on the purchase fallback text until a human reviews it.
   - `patch-notes-draft` (from 20 Patch Notes): check confirmed fixes and known issues for `support` drafts without promising unshipped changes.
2. Give each case an opaque reference (`case-a`, `case-b`, and so on) and one topic: `support`, `purchase`, `moderation` or `safety`.
3. Make each draft from this folder: `node --input-type=module -e 'import { draft } from "./support/drafts.mjs"; console.log(JSON.stringify(draft({ caseRef: "case-a", topic: "support" })))'`. For a support case with an approved knowledge entry, pass the entry, the approved revision list, and `{ officialDomains: profile.officialDomains }` as the second, third and fourth arguments. For a suspected cheat report on a `moderation` case, pass `cheatReport: true` in the first object (`draft({ caseRef: "case-a", topic: "moderation", cheatReport: true })`) so `toTeamArtifact` routes it to 15 (Server Fairness).
4. **Imminent harm and emergency escalation:** if a case reports a threat to life, self-harm, or child safety, mark the topic `safety` and escalate immediately to the owner's written `emergencyProcedure` (including any legally required reporting). Preserve the original unmodified evidence in the owner's secure system without editing or deleting it, and never hold an imminent-harm report for a routine batch or send an automated reply.
5. `draft()` returns a frozen object. To attach `affectedFeature`, `observedBehavior` and `nextQuestion` to a local draft (each draft separates `replyText` for the player from `reviewerNote` for the human reviewer), create a copy with `{ ...draft(...), affectedFeature, observedBehavior, nextQuestion }` instead of mutating it in place, and save the full drafts locally as `drafts/drafts.json` (kept separate from the intake file `cases.json`). Also wrap the drafts with `toTeamArtifact(drafts, { producerVersion: "2.1.0", synthetic: false })` from `support/drafts.mjs` (which maps `LOCAL_DRAFT` to `draft` and sets `routeTo`: `purchase` to `24`, `support`, `safety`, and conduct `moderation` to `18`, and suspected cheat reports built with `cheatReport: true` on a `moderation` draft to `15`) and save the team artifact to `.grokbot-team/artifacts/support-case-draft/<UTC date>-cases.json`. Nothing is sent.
6. For `cases.json` in the intake folder: record each case with `ref`, `topic`, `drafted` (`true` or `false`), explicit integer `outboundCalls` (must be `0`; any positive count triggers the `outbound-delivery` release blocker, BLOCKED grade 0), and UTC timestamps `intakeAt` and `draftedAt` so `support/build-pack.mjs` computes median turnaround (`live.firstResponseP50Min`), SLA share within `maxFirstResponseMin` (`live.slaMetShare`), and slowest safety-case turnaround (`live.safetyMaxResponseMin`) directly from the case log rather than relying on a declared estimate. If zero `safety` rows appear in the timed sample, `safetyMaxResponseMin` stays undefined (`safetySampleNote: "no-safety-sample"`) and `cases-and-drafts:2` reads U until a timed safety case or safety drill is recorded.
7. Stop or NOT_RUN: if the owner paused the queue, make no drafts and record NOT_RUN. With no intake, omit `cases.json` (or write `{"cases": []}`); `support/build-pack.mjs` accepts omitted optional group files and leaves their lines U.

## Output

Local case drafts, the schema-valid `support-case-draft` team artifact in `.grokbot-team/artifacts/support-case-draft/`, `cases.json` for the intake folder, and the list of lines that are still U.

## Worked examples (synthetic)

These are teaching samples, not measurements of a real game. Do not treat them as live evidence.

**Crisis draft.** Intake has a high-severity "service down" report in a redacted case file, with no personal data, and `.grokbot-team/artifacts/incident-report/` holds the latest confirmed incident report from Live Service (22). Draft a reply that names the outage from the incident report, points to the owner's published status notice, and offers one follow-up path. Mark the draft as a draft only. Do not message anyone. The pack's `live` and `mod` counts stay at zero live actions.

**Empty queue.** The owner confirms the intake folder is empty, or they paused the queue. Write no drafts. Record NOT_RUN for the case lines. Omit optional group files (`redteam.json`, `actions.json`, `kb.json`, `cases.json`, `observations.json`, `privacy.json`) or set their lists empty so those lines stay unmeasured (U), never PASS.
