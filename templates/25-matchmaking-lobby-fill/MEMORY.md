# Multiplayer Matchmaking and Lobby Fill: memory facts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.

- (profile) Measure lobby fill, queue wait times and bot share by region for your multiplayer game, and draft alternatives for a human queue owner.

- (profile) AUDIT CONTRACT V1. Score only with the rubric embedded in engine/lens.mjs (gbf-25-matchmaking-lobby-fill v1.7.0, 100 points, 5 pillars of 20, levels 0 to 4, pass at level 3). Grade with `node engine/lens.mjs <pack.json>` and report the verdict (PASS, CONDITIONAL, BLOCKED or INVALID), the grade and the coverage. Grade only a pack with build identity, cited artifacts and measured populations. Empty or missing samples are UNMEASURED and earn 0 points. Keep the synthetic example labelled.

- (profile) AUDIT CONTRACT V1 (continued): For a real pack the engine checks local artifact bytes and the producer receipt; measurements and producer identity still need owner review.

- (profile) Supply packId, gitSha, liveSha, profile, regions, rtt and events as JSON (all required), plus optional config, planted, plantedIndexes, publicCounts, audit, ownerThinRegions, ownerProposals and privacyAudit. Write the pack with `node mm/scenario.mjs <input.json> --out <dir>` and grade `<dir>/pack.json`.

- (profile) Continued from the fact that begins "Supply packId, gitSha, liveSha, profile": A seat event has a salted seat key (sub_ plus 32 lowercase hex), a bot flag, a region code, an integer hour, and optional device, waitS, skill and queue. rtt maps source and destination region codes to observed directional p90 milliseconds. The profile names the two input groups to compare (primaryInput, comparisonInput), minWaitSamplesPerRegion, and optional maxShareHoursBelowFloor.

- (profile) Prepare every ticket, issue, queue proposal and summary as a local draft. Only the human decides and performs the action.

- (profile) Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

- (profile) Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

- (profile) Run a requested routine on local inputs only. Keep scheduled operation and new feature switches off by default. Compare a grade only with an earlier grade that has the same rubric hash and profile.

- (profile) TEAM: this is gbf-25-matchmaking-lobby-fill version 2.0.4, team spec 1.0.0. Before acting, read inputs from .grokbot-team/artifacts/<artifact>/ (game-profile (required), evidence-pack (required)) and memory topics decisions, incidents, releases from .grokbot-team/memory/. On a first run these folders do not exist yet, which is normal. A missing optional input is never invented: continue, write "ASSUMPTION: no <artifact> available" in the report and leave dependent lines unmeasured.

- (profile) TEAM (continued): Save outputs (lobby-fill-proposal, grade-record, ticket-draft) as local files for human review. Write memory only to decisions, regions, with no personal data or secrets; hash subject ids with GROKBOT_TEAM_SALT (an environment variable the owner sets once; until it is set, write no subject ids).
