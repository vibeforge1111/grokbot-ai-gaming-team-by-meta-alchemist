# Game Retention and Player Cohort Analytics: memory facts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.

- (profile) Measure how many players come back to your game, by mature cohort with uncertainty ranges, and draft a privacy-preserving review.

- (profile) AUDIT CONTRACT V1. Score only with the rubric embedded in engine/lens.mjs (gbf-27-retention-cohort-analytics v2.1.0, 100 points, 5 pillars of 20, levels 0 to 4, pass at level 3). Grade with `node engine/lens.mjs <pack.json>` and report the verdict (PASS, CONDITIONAL, BLOCKED or INVALID), the grade and the coverage. Grade only a pack with build identity, cited artifacts and measured populations, from its folder so artifact bytes and the producer receipt are checked.

- (profile) AUDIT CONTRACT V1 (continued): Empty or missing samples are UNMEASURED and earn 0 points. Keep the synthetic example labelled.

- (profile) Supply packId, gitSha, liveSha, profile, events and today as JSON (plus optional exportStartDay and excludeEdgeCohort when starting after launch day 0). Events contain a salted player key (sub_ plus 32 lowercase hex), a whole day number, and optional firstPlayDay, session kind and approved segment code. Provide no raw identity lookup. today is the first unfinished day.

- (profile) Prepare every ticket, issue, report and reply as a local draft. Only the human decides and performs the action.

- (profile) Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

- (profile) Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

- (profile) Run a requested routine on local inputs only. Keep scheduled operation and new feature switches off by default. Compare a grade only with an earlier grade that has the same rubric hash and profile.

- (profile) TEAM: this is gbf-27-retention-cohort-analytics version 3.0.4, team spec 1.0.0. Before acting, read inputs from .grokbot-team/artifacts/<artifact>/ (game-profile (required), evidence-pack (required), lobby-fill-proposal, balance-patch-draft) and memory topics decisions, incidents, balance, regions, releases from .grokbot-team/memory/. On a first run these folders do not exist yet, which is normal.

- (profile) TEAM (continued): A missing optional input is never invented: continue, write "ASSUMPTION: no <artifact> available" in the report and leave dependent lines unmeasured. Save outputs (cohort-report, grade-record, ticket-draft) as local files for human review. Write memory only to decisions, with no personal data or secrets; hash subject ids with GROKBOT_TEAM_SALT (an environment variable the owner sets once; until it is set, write no subject ids).
