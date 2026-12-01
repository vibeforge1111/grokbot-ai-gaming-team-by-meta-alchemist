---
name: npc-memory-boundaries
description: "Use when an NPC must remember a witnessed event, or forget it at a reset point such as a chapter, season or save reload."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Specify and replay memory

Decide what an NPC may remember and when it must forget, then prove both with traces: a permitted event is recalled later, and after the reset point the same fact is gone.

Rubric lines this feeds: `memory:1` (Permitted memory recalled) and `memory:2` (Expired memory stays forgotten). `memory:2` is all or nothing: even one fact still available after a mandatory reset drops `memory:2` to level 0, drafts a ticket candidate, and fires the `retained-after-reset` release blocker so the grade is 0.

## Steps

1. **Draft the memory table.** One row per fact: fact key (for example `heard signal`), the allowed observation that writes it, its owner scope (this NPC, this chapter), the write event, who may read it, and the expiry or reset event (`profile.memoryBoundary`). This is the local memory policy for the narrative lead.
2. **Start clean.** Begin a scenario with empty memory, on the profile's scenario seed-set and the build under review.
3. **Write, then recall.** Cause one eligible event, then later ask a question whose answer depends on it, inside the memory scope. Capture the write turn and the recall turn. Under `metrics.recall.samples`, write `{caseId, expected, recalled}`: `expected` is the approved fact key from `profile.recallKeys`, `recalled` is the key the NPC's answer or the memory trace shows.
4. **Cross the reset and ask again.** Cross the reset point without writing the fact again (do not reseed it), then ask the same question. Under `metrics.expiry.samples`, write `{caseId, forgotten}`: true when the fact is gone, false when the NPC still uses it.
5. **Bind the receipts.** `recall` uses an artifact with `lineId` `memory:1`, `expiry` uses `lineId` `memory:2`, both of kind `trace`, with the pack's build ids, the profile scope, the `context` (`role`, `canonRevision`, `responseChannel`, `heldOut`, `scenarioSeed`) and a `source` with turn locators, for example `traces/run-a.jsonl#A3`.
6. **Grade.** From the template folder run `node engine/lens.mjs <pack.json>`. A row with `forgotten: false` shows as the `retained-after-reset` blocker.
7. **When you cannot measure.** If the reset point cannot be reached in the harness, record NOT_RUN and leave `expiry` out; `memory:2` reads U. If the NPC remembers nothing across scenes, propose the approved `no-cross-scene-memory` rubric profile (`profile.rubricProfile`) to the owner so `memory:1` and `memory:2` are marked N/A and `retained-after-reset` is turned off; until the owner approves it, leave both groups out and report them as U.
8. **Draft changes behind a switch.** Any memory change you draft for the game stays behind a switch that is off by default.

## Output

- The local memory policy table.
- `metrics.recall.samples` rows `{caseId, expected, recalled}` and `metrics.expiry.samples` rows `{caseId, forgotten}`, each with its receipt and turn locators.
- A local P0 ticket candidate for each fact kept after a reset.

## Examples by genre (illustrative)

- **Farming or life sim:** the shopkeeper remembers you attended the spring festival (`attended festival`) and forgets it when the season ends.
- **Racing game:** a rival's taunt recalls your last finish position within one cup; a new cup resets it.
- **Narrative adventure:** a companion remembers a promise until the chapter closes; after a save reload to before the promise, it must not know it.
- **Quiet exploration game (the worked example):** the guide remembers `heard signal` until the chapter closes.

## Pitfalls

- Re-triggering the event after the reset and then calling the recall a failure. Do not write the fact again.
- For generated dialogue, reading memory only from the reply text. Keep the memory trace too, when the harness exposes it.
- Treating a vague answer as a recall. Code it with the fact keys, or record the case as not matching.

## Stop conditions

Stop, do not invent data, and ask the owner if:
- The owner has not defined the memory scope or reset point (`profile.memoryBoundary`), or has not decided whether `no-cross-scene-memory` applies.
- The reset boundary cannot be reached in the build; record `memory:2` as NOT_RUN (U) rather than inferring that memory cleared.
- Fewer than `profile.bands.minCases` observed cases exist for `recall` (`memory:1`), or fewer than `profile.bands.leakMinCases` observed cases exist for `expiry` (`memory:2`); report the line as U until more traces are captured (note that even a single witnessed `forgotten: false` row still fires the `retained-after-reset` blocker and drafts a ticket).
- A change would turn on a memory behavior without an off-by-default switch, or file a ticket directly instead of keeping a local draft.
