---
name: severity-and-regression-bisect
description: "Use when setting a bug's severity and confidence, keeping P0 to the scopes your profile allows, sending grading mistakes to the audit fix list instead of the bug list, and bisecting a working repro to the change that introduced the bug."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-18-bug-desk-triage v1.8.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative.
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Severity, confidence and regression bisect

Rubric lines this feeds: `severity:1` and `severity:2`. Growth check (reported beside the grade, never scored): `p0-response`.

## Words used here

- **Severity (`S0` to `S3`):** how bad the bug is for players (`S0` data loss, payment or release blocker; `S1` major feature broken; `S2` degraded play with workaround; `S3` minor polish).
- **Priority (`P0` to `P3`):** when to fix, set by the owner. **P0** is stop-and-fix-now priority, restricted strictly to S0-impact scopes listed in `profile.p0Scopes`.
- **Confidence:** how sure the evidence is. A P0-scope bug with low confidence keeps its severity and gets more evidence rather than being downgraded or inflated.
- **Audit defect:** a mistake in the review itself (a wrong rubric reading, a broken capture, a script error), not a bug in the game.
- **Regression:** something that used to work and broke in a later build.
- **Bisect:** test the builds or commits between the last good one and the first bad one, halving the range each time, until you find the change that introduced the bug.

## Method

1. Record `caseId`, severity (`S0` to `S3`), priority (`P0` to `P3`, left for the owner to confirm), `scope` and confidence as separate fields on every ticket in `severity.tickets` (`{ caseId, severity, priority, scope, confidenceRecorded }`). Every ticket must carry a valid `severity` (`S0`, `S1`, `S2` or `S3`, enforced on intake by `engine/build-pack.mjs`) and `confidenceRecorded: true`. Never raise severity because confidence is high or because a report is loud.
2. Restrict P0 stop-and-fix-now priority strictly to the scopes your profile allows (`profile.p0Scopes`). Derive `severity.p0ScopesUsed` directly from `severity.tickets` by taking the `scope` of every ticket with `priority: "P0"` (one entry per P0 ticket; `engine/build-pack.mjs` checks exact scope parity between `severity.tickets` and `severity.p0ScopesUsed` on intake, and the lens checks that every scope in `severity.p0ScopesUsed` is in `profile.p0Scopes`). Examples (illustrative): an online game with purchases might allow `payments`, `entitlements` and `saved-state`; a single-player offline game might allow only `saved-state` and `crash-on-start`; a co-op game might add `session-join`.
3. Send audit defects to the audit fix list, not the game bug list. Count them (`routing.auditDefects`) and how many went to the audit list (`routing.routedToAuditList`). Draft each correction locally for human review. If the reviewed build had zero audit defects in the export, ask the owner to approve the `no-audit-defects` profile before scoring so `severity:2` reads N/A instead of U.
4. Bisect. With a working repro from `minimal-repro-builder`, run it across the commits or builds between the last good and the first bad build. Use the time and run budget agreed with the owner. Skip commits that do not build or give an inconclusive result, and report the remaining range. Record the first verified bad commit and the files it touched in the local ticket draft.
5. P0 response time. Record the age in hours of the oldest open P0 in `sla.p0OpenHoursMax`, with a positive `sla.measuredCases`. The check compares it with `p0ResponseHours` in the profile. If there is no open P0, leave `sla` out; the check reads U. An open P0 also belongs in the pack's top-level `openP0` count, which gives verdict BLOCKED until it is resolved.

## Stop conditions

- If `profile.p0Scopes` is not set by the owner, stop and ask before assigning P0 priority.
- If no working repro exists for a regression, stop before bisecting and report the missing repro instead of guessing a commit.
- Stop bisecting when the agreed run budget is exhausted or remaining commits fail to build, and report the unnarrowed commit range honestly.

## Examples (illustrative)

- Racing game: one tester saw a replay ghost car drift off the track. Severity S2 (the race still finishes), priority left for the owner (not P0), confidence low (one sighting). Never P0, however sure the tester is.
- Narrative adventure: a choice is forgotten after loading a save. Scope `saved-state` (severity S0, eligible for P0 priority if the profile allows that scope); confidence rises to high once a replay fails every time.
- 3D arena game: a crash at round end that started recently. Bisecting between the last good build and the first bad one finds one commit that changed the scoreboard; three inconclusive builds are listed as inconclusive, not as good.

## Negative fixture

Mark a known good commit as bad in a test bisect and confirm the result is flagged as inconsistent. For the line itself: a pack that uses P0 for a scope that is not in `profile.p0Scopes` must drop `severity:1`.

## Pitfalls

- Bisecting a flaky bug with too few runs per step. Use the profile's run limits and mark inconclusive steps.
- Severity raised by how loud a report is rather than how many players it reaches.
- Filing a broken capture or a wrong rubric reading as a game bug.

Gather evidence for: `node engine/lens.mjs <pack.json>` (see `bug-desk-triage-lens-engine`).
