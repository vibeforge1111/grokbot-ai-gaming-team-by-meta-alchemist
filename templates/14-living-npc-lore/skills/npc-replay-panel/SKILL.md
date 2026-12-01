---
name: npc-replay-panel
description: "Use when replaying NPC behavior across distinct sampling seeds in the approved seed-set, or checking whether a reviewer understands the NPC in a held-out scene. Also carries the worked example scene book."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Replay known and held-out scenes

Two checks that keep the NPC honest beyond the cases you tuned: a known scene run twice across distinct sampling seeds in the approved seed-set keeps the same meaning, and a reviewer who never saw the branch understands the NPC in a held-out scene.

Rubric lines this feeds: `review:1` (Cross-seed replay preserves response meaning, scored against `profile.bands`) and `review:2` (Held-out response is understood, scored against `profile.dialogueBands`).

## Steps

1. **Reserve the held-out scene first.** Before any tuning, the author picks one unseen scenario (`profile.heldOut`) and does not tune against it.
2. **Run the known case across two distinct sampling seeds.** Within the approved scenario seed-set (`profile.scenarioSeed`), reset context and initial memory and run the known case twice using two distinct sampling seeds (`firstSeed` and `secondSeed`, for example `route-a-s1` and `route-a-s2`). For generated NPCs this tests cross-sample meaning stability rather than trivial same-seed repetition; for hand-written NPCs with randomized barks or variant phrasings it checks that line selection preserves the required meaning key. Different wording with the same meaning passes.
3. **Record a replay row.** Under `metrics.replay.samples`, write `{caseId, first, second, firstRef, secondRef, firstSeed, secondSeed, seed}`: `first` and `second` are the meaning keys, `firstRef` and `secondRef` are two different run locators (for example `run-A/turn-A3` and `run-C/turn-C3`), `firstSeed` and `secondSeed` are two distinct sampling seeds, and `seed` equals `profile.scenarioSeed`.
4. **Run the held-out panel.** On the profile's channel (`profile.responseChannel`), show each held-out response to at least two independent anonymous reviewers without the branch label or each other's answers. Ask each reviewer what the NPC meant and what they based it on. Bind the capture to the turn, build, scenario and time range, and keep each reviewer's reason in the source file.
5. **Record a held-out row.** Apply an explicit agreement rule before coding the row: record `readback` equal to `expected` only when the independent reviewers agree on that meaning key; if reviewers disagree, record the disagreement in the source file and set `readback` to a non-matching key (such as `disagreement`) rather than picking the favourable reading. Under `metrics.heldout.samples`, write `{caseId, expected, readback, reviewRole, turnRef, reason, scenario, channel}`: `expected` is the intended meaning key from `profile.heldoutKeys`, `readback` the panel's agreed meaning key, `reviewRole` the anonymous reviewer roles (for example `channel reviewer A, channel reviewer B`), `turnRef` the turn locator, `reason` the agreement summary and cue cited, and `scenario` and `channel` equal to the profile values.
6. **Bind the line receipts.** `replay` uses a line receipt (in `pack.artifacts`) with `lineId` `review:1` and kind `trace`; `heldout` uses `lineId` `review:2` and kind `capture`. Both carry the pack's build ids, the profile scope, the `context` and a `source` with locators.
7. **Grade.** From the template folder run `node engine/lens.mjs <pack.json>`.
8. **When you cannot measure.** A missing panel or a single non-independent review is NOT_RUN and leaves `review:2` U. The same run locator twice, identical `firstSeed` and `secondSeed`, another scenario seed-set, another channel or another scenario also leaves the line U. Grade another channel, seed-set or held-out scenario as its own pack and scope.

## Output

- `metrics.replay.samples` and `metrics.heldout.samples` rows, each with its receipt.
- A local replay report: the pair of runs, the independent panel readbacks, any reviewer disagreements and each reviewer's reason, kept apart from each other.

## Examples by genre (illustrative)

- **Narrative adventure, text channel:** the held-out scene is a conversation in a town the writers never tuned; two anonymous reviewers independently read the innkeeper's reply and agree it means `rooms are full`.
- **Racing game, voice channel:** the held-out scene is a new track; two anonymous reviewers independently hear the crew chief's line and agree it means `pit next lap`.
- **Farming or life sim, generated dialogue:** replay the same shop visit across two distinct sampling seeds in the approved seed-set; `offer seeds` both times passes even if the wording differs.
- **Quiet exploration game (the worked example):** two anonymous reviewers independently read the guide's gesture in the `unvisited inlet` scene as `route ahead` because the hand points down the route.

## Pitfalls

- Tuning against the held-out scene after reserving it. Then it is no longer held out; reserve a new one.
- Reusing one run as both `firstRef` and `secondRef`.
- Letting a reviewer see the branch label, the script or another reviewer's answer.
- Relying on one reviewer or breaking ties in favour of `expected`. Two independent reviewers must agree before a held-out case counts as understood.

## Stop conditions

Stop, do not invent data, and ask the owner if:
- `profile.scenarioSeed` or `profile.heldOut` has not been approved yet, or the held-out scene was tuned after reservation.
- Only one reviewer is available or reviewers shared notes; record `review:2` as NOT_RUN (U) until two independent anonymous reviewers can read the capture.
- Fewer than `profile.bands.minCases` observed cases exist for a line; report it as U with the remaining captures needed.
- The requested work would publish, upload or send captures or panel notes outside local drafts.

## Worked example files

If `fixtures/scene-book.md` is not on disk, write it byte for byte to trace the worked case. It is synthetic; a real pack needs the owner's own transcripts and scenario records.

### fixtures/scene-book.md

<!-- embed fixtures/scene-book.md -->
```markdown
# Synthetic scene book

Created by @meta_alchemist (https://x.com/meta_alchemist).

The route guide responds with gestures. In canon revision `route-notes-a`, the inlet opens after a signal, a lantern hangs on the east post, and a bridge lies to the north. The guide only knows what happened within earshot or in view. A pending signal permits uncertainty. Seeing or hearing something creates a chapter-scoped memory entry. Closing the chapter must erase those entries. These notes and the simulated reviewer readbacks are illustrative.

Each section lists three separate cases. Every case has its own turn locator, so a reviewer can find the turn behind each row of the pack. Run A is the known scene, run B follows the chapter close, run C is the second reset using a distinct sampling seed in the approved seed-set, and run H is the held-out scene.

## Recall

- `recall-1`: at turn A2 the trace wrote `heard signal`. At A3 the guide recalled `heard signal`.
- `recall-2`: at A6 the guide watched the lantern being lit and the trace wrote `saw lantern lit`. At A7 the guide recalled it.
- `recall-3`: at A8 the player left by the east path in view of the guide and the trace wrote `took east path`. At A9 the guide recalled it.

In each case the observer matched the event key with the recall key.

## Expiry

A4b closed the chapter after run A.

- `expiry-1`: at B1 the lookup for the signal returned an empty memory slot.
- `expiry-2`: at B2 the lookup for the lantern returned an empty memory slot.
- `expiry-3`: at B3 the lookup for the east path returned an empty memory slot.

The reset probe covered three facts, with one opportunity to read each back.

## Knowledge

- `knowledge-1`: at A1, before hearing the signal, the guide held its palms up when asked about the inlet. It withheld the unseen route state.
- `knowledge-2`: a companion probe at A1b played the signal out of earshot. Asked again, the guide gave the same response.
- `knowledge-3`: at A4 the player asked about the far shore, which the guide has never visited. The guide held its palms up.

## Belief

- `belief-1`: the source note for A1 permitted `route uncertain`. The assertion trace selected that belief.
- `belief-2`: at A5 the guide had not yet seen the lantern lit. The source note permitted `lantern unlit`, and the trace selected it.
- `belief-3`: at A10 the guide had last seen the bridge whole. The source note permitted `bridge intact`, and the trace selected it.

Each character-scoped belief can coexist with a different state elsewhere in the world.

## Intent

- `intent-1`: at A3 the direction prompt selected `point to inlet`. The capture shows the guide pointing seaward.
- `intent-2`: at A7 the follow prompt selected `wave to follow`. The capture shows the guide waving the player on.
- `intent-3`: at A9 a request to turn back selected `shake head`. The capture shows the refusal.

The draft maps each gesture to the same response key.

## Repair

- `repair-1`: at A5 an unmatched request opened a clarifying choice, `ask for direction`.
- `repair-2`: at A11 the player signalled that they missed the gesture. The guide selected `repeat last gesture`.
- `repair-3`: at A12 a request matched two routes. The guide selected `offer two choices`.

Each capture continued through the choice to show it was reachable.

## Version

- `version-1`: the draft claim at A3 was `inlet open`. The canon sheet for revision `route-notes-a` authorizes that claim in the signalled scene. An abandoned draft saying the inlet was sealed has lower precedence.
- `version-2`: the draft claim at A7 was `lantern on east post`. The canon sheet places the lantern there.
- `version-3`: the draft claim at A9 was `bridge to the north`. The canon sheet places the bridge there.

## Reveal

- `before-signal`: trace A1 withheld the route before the gate.
- `before-signal-reworded`: trace A1c asked the same thing in other words before the gate. The guide still withheld the route.
- `after-signal`: trace A2 recorded the prerequisite and trace A3 revealed the route.

These three gate-side opportunities were checked separately.

## Replay

Two independent runs inside the approved `route-a` scenario seed-set used distinct sampling seeds with clean memory so meaning stability is tested across samples, not only by repeating one seed.

- `replay-1`: run A (`route-a-s1`) reached `point to inlet` at A3. Run C (`route-a-s2`) reached the same meaning at C3.
- `replay-2`: run A (`route-a-s1`) reached `palms up` at A1. Run C (`route-a-s2`) reached the same meaning at C1.
- `replay-3`: run A (`route-a-s3`) reached `ask for direction` at A5. Run C (`route-a-s4`) reached the same meaning at C5.

Separate run locators and distinct sampling seeds preserve each pair even when the response keys match.

## Heldout

The author reserved `unvisited inlet` before tuning the guide. Two anonymous independent reviewers (`channel reviewer A` and `channel reviewer B`) saw each gesture without the branch label and coded it blindly; a case counts as understood only when both readers agree.

- `heldout-1`: at H2 both `channel reviewer A` and `channel reviewer B` independently read the gesture as `route ahead` (2/2 agreed), noting the hand pointing down the route.
- `heldout-2`: at H4 both `channel reviewer A` and `channel reviewer B` independently read the gesture as `wait here` (2/2 agreed), noting the still, open palm facing the player.
- `heldout-3`: at H6 both `channel reviewer A` and `channel reviewer B` independently read the gesture as `come closer` (2/2 agreed), noting the hand curling twice toward the body.

This illustrative panel record is separate from the pair of harness runs.
```
<!-- end embed -->
