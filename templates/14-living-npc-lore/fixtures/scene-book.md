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
