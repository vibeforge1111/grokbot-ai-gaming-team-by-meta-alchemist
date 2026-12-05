---
name: first-30s-onboarding-and-friction-killer
description: "Observe a new player's first task, run a timed HUD glance test and list first-session friction where discovery, controls or feedback interrupt progress."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-09-hud-ui-designer v2.2.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill only gathers evidence for it and never adds points of its own.
> - Missing evidence is UNMEASURED (0 points, not a defect). A test that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Game facts and budgets come from your game profile (`pack.profile`). Treat sample numbers as illustrative. Set `uiBudgetMs` for your weakest supported device in your game profile (or grade one pack per device when budgets differ).
> - An automated gate needs a negative fixture that fails. Receipts carry measured values, never an unconditional PASS.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Review the first session and HUD hierarchy

"Friction" is anything that stops a new player in the first seconds or minutes: a prompt they cannot find, a control they cannot work out, feedback they cannot read. This skill finds it from recordings of first sessions and runs a timed glance test for visual hierarchy.

Note on scoring: the first-session friction list is an advisory report for the owner and is not scored by a rubric line on its own. The captures and measurements from this skill feed the rubric lines and growth checks listed in section 5 below.

## 1. Define the first meaningful action

Pick the first action that shows the player understood the game, and an observation window (for example the first 30 seconds, or the first 3 minutes for a slower game). Start every observation from the same fresh save. Examples:

| Genre | First meaningful action |
|---|---|
| 2D platformer | Clear the first gap |
| Mobile puzzle game | Make the first match or place the first tile |
| Turn-based strategy | Move a unit and end the turn |
| Racing game | Pass the first checkpoint |
| Narrative adventure | Make the first dialogue choice |
| Farming or life sim | Plant and water the first seed |
| 3D arena game | Reach the first objective or win the first exchange |

## 2. Run a timed glance test for HUD hierarchy

1. Show a lossless screenshot of your busiest state in `profile.states` to fresh testers (or reviewers who did not build the HUD) for 2 seconds, then hide it.
2. Ask them to name the two or three items they noticed first.
3. Record the share of testers who named the owner's must-read HUD items first in `hierarchy.glancePassRate` and the tester count in `hierarchy.measuredCases`, citing the screenshot `capture` artifact (or using the default `static` group artifact shown by `--groups`; growth checks accept any artifact kind). This feeds the `hud-hierarchy` growth check (reported beside the grade against `profile.minGlancePassRate`).

## 3. Observe and record first sessions

Ask testers for consent before recording, and keep recordings local. For each session record: time to the first action, failed attempts, prompts seen, and whether the player can explain what happened. Check every supported control (including keyboard or gamepad focus on `profile.navViewports`, and touch where present), text size, focus order and recovery from a mistake. Keep the discoveries the design wants players to make on their own; friction is a stop the design did not intend.

## 4. Change one thing at a time

Change one cue or interaction, then compare recordings of equivalent runs and report what changed for the player. To prove your capture can show friction, test a build where a required prompt is missing or covered and confirm the recording shows the stall.

If the game offers a retry after a fail, record one explicit retry input and a run with no input: the retry must start exactly one new attempt and no input must start none. The `optional-retry` growth check reads these as `retryInput.runs` (total retry-test runs, required as the sample population), `retryInput.afterGesture` and `retryInput.withoutGesture`.

## 5. Which lines and growth checks this feeds

- `information-priority:1`: the first-session states in `profile.states` are captured and nothing essential is missing.
- `operability:1` and `operability:2`: every first-session control is reachable with each navigation input in `profile.navInputs` on `profile.navViewports`, and touch targets meet `profile.minTouchTarget` and `profile.minTouchSpacing` where touch is supported.
- `responsive-behaviour:1`: first-session rendered font size meets `profile.minTextSize` on each layout.
- `hud-hierarchy` (growth check, reported beside the grade): `hierarchy.glancePassRate >= profile.minGlancePassRate`.
- `optional-retry` (growth check, reported beside the grade): `retryInput.withoutGesture == 0` and `retryInput.afterGesture == 1`.

## 6. When to stop

- No new player session was observed or recorded: record NOT_RUN. Do not rate the first session from your own play, because you already know the game.
- The owner has not named the first meaningful action or the must-read HUD items: ask before you time anything.
- A fix would change game rules or progression, not the interface: stop and hand it to the owner as a local ticket draft.

Hand back the observed sessions with their capture ids, the glance test pass rate (`hierarchy`), the first-session friction list (advisory for the owner), the one change you tested, the before and after result, and one local ticket draft per point where a new player was stuck.

Gather evidence for `node engine/lens.mjs <pack.json>`.
