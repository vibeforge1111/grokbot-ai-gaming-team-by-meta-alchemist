---
name: voluntary-replay
description: "Use when separating a stated reason to play again from observed repeat play in a closed observation window."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Test the reason for another turn

Keep two questions apart: why a tester says they would play again (`replay:1`), and whether they actually took another turn when invited, counted only after the observation window closes (`replay:2`). "Intrinsic" means the reason comes from the game itself (a choice, a challenge or a discovery the tester wants), not from obligation, a streak or a reward timer.

Rubric lines this feeds: `replay:1` (Reason to replay is intrinsic) and `replay:2` (Voluntary replay after an opportunity). Both lines are scored against `profile.replayBands` (`floor`, `pass`, `target`) so voluntary replay uses realistic targets independent of the comprehension bands in `profile.bands`.

## Steps

1. **Agree the invitation with the owner.** Name the invitation (for example "next optional board"), the cohort (`profile.cohort`) and the event that closes the window (`profile.window`). Write both into the profile before collection.
2. **Offer a neutral choice.** At the invitation, offer to stop or continue with equal weight. Do not praise either option.
3. **Ask for the reason separately.** After the loop, ask "What, if anything, would make another attempt interesting?" Code the answer with the owner's reason key, including indifference and obligation as options. Under `metrics.reason.samples`, write `{caseId, intrinsic}`: true for a reason from the game itself, false for indifference, obligation or an outside reward.
4. **Wait for the window to close.** Do not count returns while the window is open. If it is still open, request another capture and stop here for `replay:2`.
5. **Record one row per invitation.** Under `metrics.return.samples`, write `{caseId, offerRef, cohort, window, windowClosed, returned}`: `offerRef` is the locator of that invitation in the trace, `cohort` and `window` repeat the profile values exactly, `windowClosed` is true, and `returned` is true or false. A declined invitation stays in the share as `returned: false`.
6. **Bind the receipts.** `reason` uses an artifact with `lineId` `replay:1` and kind `capture`; `return` uses `lineId` `replay:2` and kind `trace`. Both carry the pack's build ids, the profile scope, the `context` and a `source` locator.
7. **Grade.** From the template folder run `node engine/lens.mjs <pack.json>`. When you have the template folder on disk, `fixtures/rhythm-pack.json` and `fixtures/session-notes.md` show a second synthetic example where three of four closed invitations returned (share 0.75, level 3).
8. **When you cannot measure.** An invitation that was never observed is a gap: record it in the report and leave it out. A row with another cohort or window, an open window or an empty `offerRef` makes `replay:2` U.
9. **Draft one change.** For a low share, draft a change to one choice or reward and a matched replay test with the same cohort and window. Reward changes go to Economy Director (06) as a local draft.

## Output

- `metrics.reason.samples` rows `{caseId, intrinsic}` and `metrics.return.samples` rows `{caseId, offerRef, cohort, window, windowClosed, returned}`, each with its receipt.
- The observed replay share beside the coded reasons, never merged into one number.
- An experiment card for one choice or reward change.

## Examples by genre (illustrative)

- **Mobile puzzle game:** the invitation is the next optional board; the window closes when the session ends.
- **Rhythm game:** the invitation is an optional phrase; the window closes when practice ends.
- **Racing game:** the invitation is a rematch; the window closes when the tester leaves the results screen.
- **Narrative adventure:** the invitation is replaying a chapter for another branch; the window closes at the end of the play session.
- **Farming or life sim:** the invitation is "play another day"; an answer like "I have to water the crops or they die" is obligation, so `intrinsic: false`.

## Pitfalls

- Counting returns before the window closes.
- Dropping declines from the share.
- Letting the reason coding see whether the tester returned. Code the reason first.
- Relying on one observer alone: have a second coder independently code a sample of verbatim answers blind and record any disagreements in the cited source file.

## Stop conditions

- If the observation window has not closed yet, stop for `replay:2` and record NOT_RUN rather than counting partial returns.
- If fewer than `profile.bands.minCases` eligible invitations were observed, leave `replay:2` as U and request a larger cohort.
