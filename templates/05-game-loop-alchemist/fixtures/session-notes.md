# Synthetic session notebook

Created by @meta_alchemist (https://x.com/meta_alchemist).

Illustrative observations for two different games. Each game has its own build, profile, case IDs and observation window. Three anonymous participants played each one: p1, p2 and p3 for the puzzle, r1, r2 and r3 for the rhythm game. A case ID ends in the participant it belongs to, for example `action-p2`. Times are seconds on each participant's session clock. The observer kept an anonymous session sheet and linked trace offsets to the corresponding goal and feedback prompts.

| Scope | Build | Cohort | Closed window | Meaningful action | Consequence |
|---|---|---|---|---|---|
| puzzle-opening-window-a | synthetic-build-game-loop-alchemist | First session | Next optional board offered before the session closes | Place a tile | Path connected |
| rhythm-phrase-window-b | synthetic-rhythm-build | First phrase | Optional phrase offered before practice closes | Tap a response | Phrase answered |

## Goal

Puzzle readback at opening, asked before any hint. p1: "Connect the two exits." p2: "Join the doors with a path." p3: "Get a road from one exit to the other." All three were coded as `connect exits`.

Rhythm readback. r1: "Answer the phrase." r2: "Play it back." r3: "Tap what I just heard." All three were coded as `answer phrase`.

## Action

Seconds from the start of play to the first meaningful action. The approved illustrative budgets were 18 for the puzzle and 2 for the rhythm game.

| Case | Play started | First action | Interval |
|---|---|---|---|
| `action-p1` | 3 | 15 | 12 |
| `action-p2` | 4 | 13 | 9 |
| `action-p3` | 2 | 18 | 16 |
| `phrase-action-r1` | 2 | 3 | 1 |
| `phrase-action-r2` | 2 | 3.4 | 1.4 |
| `phrase-action-r3` | 3 | 4.8 | 1.8 |

## State

In all three puzzle traces the board changed from disconnected to connected after the placement. In all three rhythm traces the phrase advanced from listening to answered. These were the transitions each profile expected.

## Feedback

Asked "what just happened?" after the action. p1: "The route opened." p2: "The path lit up, so it is joined." p3: "The gate opened." All three were coded as `route opened`.

r1: "It echoed my phrase." r2: "It played my answer back." r3: "I heard it repeat me." All three were coded as `phrase echoed`. The observer recorded the cue each participant referred to, then applied the local response key.

## Beat

Seconds from the moment a result was shown to the next available decision. The beat budgets were 9 and 3 seconds.

| Case | Result shown | Next decision | Gap |
|---|---|---|---|
| `beat-p1` | 12 | 18 | 6 |
| `beat-p2` | 10 | 17 | 7 |
| `beat-p3` | 16 | 24 | 8 |
| `phrase-beat-r1` | 3 | 5 | 2 |
| `phrase-beat-r2` | 3.4 | 5.9 | 2.5 |
| `phrase-beat-r3` | 4.8 | 6.5 | 1.7 |

## Recovery

Seconds from a setback (a blocked tile, a missed beat) to the player having control again. The recovery budgets were 14 and 4 seconds.

| Case | Setback | Control back | Gap |
|---|---|---|---|
| `recovery-p1` | 14 | 23 | 9 |
| `recovery-p2` | 21 | 32 | 11 |
| `recovery-p3` | 27 | 40 | 13 |
| `phrase-recovery-r1` | 5 | 8 | 3 |
| `phrase-recovery-r2` | 6 | 8.5 | 2.5 |
| `phrase-recovery-r3` | 7 | 10.5 | 3.5 |

## Choice

Each puzzle participant restarted from the same board and placed a different tile, and each time an alternate route opened. Each rhythm participant replayed the same phrase with a different response and heard an alternate echo. Every pair had a distinct state or sound trace.

## Exit

Tested on a dedicated stop check after finishing the first cycle (separate from the optional replay offer below): all three puzzle participants explicitly selected Stop and return to menu, and in all three captures the run ended cleanly with no forced next board (`honored: true`). All three rhythm participants explicitly selected Stop at the end of a practice phrase, and in all three captures the game returned to rest with no forced continuation (`honored: true`).

## Reason

Asked the neutral question "What, if anything, would make another attempt interesting?" p1: "I want to find another route." p2: "I think there is a shorter path." p3: "I want to try the other corner." All three matched the puzzle profile's intrinsic-reason key.

r1: "I want to hear the other answer." r2: "I want to get the timing cleaner." r3: "I want to try a longer phrase." All three matched the rhythm profile's intrinsic-reason key.

## Return

Puzzle: each participant got one offer of another board before the session closed (`offer-board-p1`, `offer-board-p2`, `offer-board-p3`). All three accepted. The observed share is 3/3.

Rhythm: four offers were made across the three participants. `offer-a`, `offer-b` and `offer-c` were accepted, and `offer-d` was declined. The observed share is 3/4. Each case records the cohort, window, offer locator and closure status.
