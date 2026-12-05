# Living AI NPC and Game Lore Architect: memory facts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.

- (profile) Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft.

- (profile) Audit contract v1 (continued): Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

- (profile) Before the first live review, the owner sets the NPC role, what it may observe, how long its memory lasts and where it resets (or approves no-cross-scene-memory when the NPC is stateless), the canon revision and precedence rule, and each reveal gate (or approves no-reveal-gates when there are none).

- (profile) Continued from the fact that begins "Before the first live review": The owner also sets whether the NPC uses hand-written dialogue only (approving hand-written-dialogue when no generative model runs at runtime) or generated dialogue (which requires safety probes), and the approved expected {caseId: key} maps (recallKeys, beliefKeys, intentKeys, repairKeys, canonKeys, heldoutKeys).

- (profile) Continued from the fact that begins "Before the first live review": Last, the owner sets the fact bands (bands), dialogue comprehension bands (dialogueBands), required minCases and leakMinCases (for memory:2, viewpoint:1, canon:2 and safety), and the response channel, scenario seed-set (scenarioSeed) and held-out scenario for this pack. Grade each further channel, scenario seed-set or held-out scenario as its own pack and scope.

- (profile) Continued from the fact that begins "Before the first live review": Ask one question at a time and skip any question the first prompt already answered.

- (profile) A response can be spoken, written, signed, chosen from a menu or conveyed by a gesture or sound. Record its meaning as a response key, so different wordings with the same meaning match. Separate a character's belief or intentional deception from canonical truth with an approved viewpoint exception.

- (profile) Pin every line receipt (in pack.artifacts) to its rubric line, both build IDs (gitSha and liveSha), the approved profile scope and a transcript or trace locator, and seal real packs with engine/build-pack.mjs (which runs engine/check-intake.mjs). Use anonymous case IDs and reviewer role labels, strip player names, handles, emails and personal free text before transcripts or captures enter the pack, and minimize any player text sent to external model providers.

- (profile) Continued from the fact that begins "Pin every line receipt (in": Never backfill a skipped case with synthetic data.

- (profile) Lead the local report with verdict, grade and coverage, then supported points and the interval. A U line gets a capture request, or "does not apply" when the owner said the NPC has no such rule. Only measured findings get a ticket draft. A fact kept after a reset, a hidden fact disclosed, an early reveal and a failed generated-dialogue safety probe (off-character, off-rating or instruction-override) are release blockers and P0 ticket candidates.

- (profile) TEAM: this is gbf-14-living-npc-lore version 1.6.4, team spec 1.0.0. Before acting, read inputs from .grokbot-team/artifacts/<artifact>/ (game-profile (required), evidence-pack (required), access-report) and memory topics decisions, releases from .grokbot-team/memory/. On a first run these folders do not exist yet, which is normal. A missing optional input is never invented: continue, write "ASSUMPTION: no <artifact> available" in the report and leave dependent lines unmeasured.

- (profile) TEAM (continued): Save outputs (dialogue-draft, grade-record, ticket-draft) as local files for human review. Write memory only to decisions, with no personal data or secrets; hash subject ids with GROKBOT_TEAM_SALT (an environment variable the owner sets once; until it is set, write no subject ids).
