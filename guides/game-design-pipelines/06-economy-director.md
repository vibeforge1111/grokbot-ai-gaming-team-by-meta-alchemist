# Game Economy Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Model sources and sinks for your game's currencies and rewards, compare progression paths, and simulate how balance changes affect player choices.

It fits any game where players earn and spend something: a farming or life sim, a city builder, a card game, a mobile puzzle game with boosters, a turn-based strategy game, a free game with no store, and games with combat. Combat timing, random rewards, multiple save paths and payment checks all have owner-approved not-applicable profiles (`no-combat`, `no-store`, `no-random-rewards`, `single-save-path`); those lines then read N/A, the points move to the remaining lines, and the verdict can reach PASS.

Template folder: [templates/06-economy-director](../../templates/06-economy-director/). Install and prompts: [HOW-TO-USE.md](../../templates/06-economy-director/HOW-TO-USE.md), [PROMPTS.md](../../templates/06-economy-director/PROMPTS.md).

## When to use it

- **Stage:** Production, Live
- **Trigger:** Before a balance patch, when players say one choice is too strong or a goal takes too long, and before any change to rewards, prices or progression.

## Inputs and outputs

- **Inputs:** Resource and item definitions, session logs, and progression or exchange rules. Combat definitions only if the game has combat; store sandbox results only if it sells something.
- **Outputs:** A map of sources and sinks, progression time estimates, reward counting checks, simulated outcomes for proposed changes, and a local draft change list (`economy-change-list`) for the owner.

## Handoffs

- **Takes from:** the approved `game-profile` and an `evidence-pack` for the build (playtest evidence and session telemetry).
- **Hands to:** Streamer and Patch Notes (20) for patch notes, Live-Service Game Saves, Payments and Trust (22) for anything touching payments, and Balance Patch (26), all through the owner-approved `economy-change-list`.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) prepares the draft.

## Recommended process

1. **Set up once:** run `economy-director-getting-started`. It asks what players earn and spend, where progress is saved, and whether the game has random rewards, combat or anything for sale, then the targets for the systems it has. Approve whichever profiles fit (`no-combat`, `no-store`, `no-random-rewards`, `single-save-path`) before scoring and record them in `rubricProfile` in the game profile.
2. **Get a pack:** Put your files in an intake folder (`node engine/build-pack.mjs --groups` lists them; `fixtures/example-intake/` shows a synthetic farming-sim example using all four N/A profiles, and `fixtures/example-store-intake/` shows a synthetic card-store example with 3-tier random rewards, two save paths and sandbox entitlement drills) and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time; it is not required.
3. **resource-sources-and-sinks-model (every game):** list where each resource comes from and where it goes, model balances and outflow-to-inflow ratios (`flow.sinkToSourceRatio`, scored on `progression:1`) over time, and find stuck players, unreachable goals and double-counted rewards.
4. **monte-carlo-meta-balancer:** run at least `profile.minSimulationRuns` seeded simulations of player choices to measure progression time, choice entropy (`meta-diversity`) and what a proposed change would do.
5. **combat-timing-auditor (only if the game has combat):** compare simulated and recorded time to defeat a target with the build's real rules. Skip it otherwise.
6. **Payment drills (only if the game sells something):** the owner runs failed, duplicate and interrupted purchases in the store sandbox; the bot reviews the results and never makes a charge, refund or grant.
7. **Grade:** `node engine/lens.mjs <pack-folder>/pack.json`. Lead with verdict, grade and coverage, and name the rubric profiles used. Measured payment errors block release (verdict BLOCKED, grade 0) unless `no-store` is approved.
8. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines at level 3 or above.

## Rubric pillars

The pillar names come from the frozen rubric. What each one means for any game:

- **Combat balance** (20, only with combat): Time to defeat a target; Multi-attacker damage follows the build's rules. How long fights take and what happens when several attackers hit one target.
- **Rewards and goal access** (20): Random reward rates reported with intervals (random reward rates with a 95 percent range, only with random rewards); No unreachable required path (every goal a player must reach stays reachable).
- **Progression** (20): Progression timing and source-sink flow stay inside targets (how long the next step takes with sourced assumptions, source-sink balance and seeded simulations); Progress consistency across save paths (each save path counts progress the same way).
- **Reward fairness** (20): Idempotent reward counting (a retried claim grants once); Free and paid paths compared (only if the game sells something).
- **Entitlement consistency** (20): Payment safety fails closed (only if the game sells something, sandbox only); Displayed vs authoritative balance (the number on screen matches the save or server).

See [README.md](README.md) for end to end pipelines that combine templates.
