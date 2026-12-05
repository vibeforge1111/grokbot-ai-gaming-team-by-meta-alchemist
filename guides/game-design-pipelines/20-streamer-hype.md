# Streamer Scout, Patch Notes & Update Hype Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Match streamers and creators to your game's audience and turn verified build changes into patch notes and update posts for players. Spectator, streamer-mode and season features apply only if your game has them.

Template folder: [templates/20-streamer-hype](../../templates/20-streamer-hype/). Install and prompts: [HOW-TO-USE.md](../../templates/20-streamer-hype/HOW-TO-USE.md), [PROMPTS.md](../../templates/20-streamer-hype/PROMPTS.md).

## When to use it

- **Stage:** Ship, Live
- **Trigger:** Every patch, and when planning creator outreach.

## Inputs and outputs

- **Inputs:** A change list, intended audience and update schedule.
- **Outputs:** Patch notes drafts, a creator shortlist with outreach drafts, and a review of your stream, replay and (if your game has one) spectator features.

## Handoffs

- **Takes from:** a verified change list (owner, Splat Cleaner 16, Bug Desk 18), Economy Director (06), Game Balance and Live-Ops Patch Director (26), Game Trailer and Devlog Director (10), Clipmaker (30), Game Cinematics Studio Director (29), Game Store Page & Presskit Director (19), Server Fairness (15) and Producer (12).
- **Hands to:** The owner (every post, DM and `creator-shortlist` stays a local draft), Support Desk (23, reads `patch-notes-draft`), Producer (12, reads `grade-record` and `ticket-draft`), and Bug Desk (18, reads `ticket-draft`).
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) prepares the draft.

## Recommended process

1. **Set up once:** run `streamer-hype-getting-started`; answer its questions one at a time (how you update, which stream features your game has, the capture budget); write the values into your game profile. It also asks which rubric profiles apply (`no-built-in-recording`, `no-spectator-mode`, `no-share-links`, `no-streamer-mode`, `no-outreach`); you approve them before scoring and they go in `rubricProfile`.
2. **Get a pack:** Use your CI run or a manual capture for this build. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time. It is not required.
3. **git-diff-patch-notes-hype-compiler:** write patch notes where every line maps to a commit and every claim matches the shipped build. A single-player game writes a short note per version; a game with seasons writes a headline note per season.
4. **stream-and-replay-features-review:** check recording, capture cost, streamer mode, share links and fairness, plus the spectator view and stream delay only if your game has a spectator or streaming mode.
5. **creator-shortlist-scout:** shortlist creators who already play games like yours (story games for a narrative game, relaxed long sessions for a farming sim, campaign series for a strategy game) and draft outreach for the owner to send.
6. **Grade:** `node engine/lens.mjs <pack.json>`. Lead with verdict, grade and coverage, and name the rubric profiles used.
7. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, and keep passing lines at level 3 or above.

## Rubric pillars

- **Capture reliability** (20): Recording replays and exports; Capture performance budget
- **Spectator comprehension** (20): Spectator view shows only allowed information; Spectator view readable at stream resolutions
- **Creator controls** (20): Streamer mode and redaction; Share links
- **Truthful claims** (20): Patch notes checked against commits; Technical claims match the code
- **Player safety and creator outreach** (20): Creator and viewer features cannot change results; Creator shortlist grounded in opened sources, safety review and local drafts

The recording, spectator, streamer-mode, share-link and outreach lines apply only when needed. Approving `no-built-in-recording`, `no-spectator-mode`, `no-share-links`, `no-streamer-mode` or `no-outreach` before scoring marks the absent lines N/A, shares their points over the remaining lines, switches off inapplicable blockers, and lets the verdict reach PASS. Automated creator outreach without human delivery blocks release whenever outreach is active.

See [README.md](README.md) for end to end pipelines that combine templates.
