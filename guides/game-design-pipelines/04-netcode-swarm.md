# Multiplayer Netcode and Bot-Swarm Director in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

Grade prediction, server authority, desync and bot-swarm load for your multiplayer game, then write a local evidence pack and ticket drafts.

**Status: preview, not shipping.** The template works and its tests pass, but it is not held to the release standard. It has a pack producer that can write a receipt, but it still needs worked examples from at least two real multiplayer games and a live session grade. Bring your own swarm or netcode tools. Do not treat the grade as a release gate. The template README lists the remaining ship blockers.

Template folder: [templates/04-netcode-swarm](../../templates/04-netcode-swarm/). Install and prompts: [HOW-TO-USE.md](../../templates/04-netcode-swarm/HOW-TO-USE.md), [PROMPTS.md](../../templates/04-netcode-swarm/PROMPTS.md).

## When to use it

- **Stage:** Production, Playtest.
- **Trigger:** When a multiplayer build can be joined, and you want a first read of prediction, authority, desync, or bot-swarm load.

## Inputs and outputs

- **Inputs:** Your game profile (including any not-applicable `rubricProfile` such as `lockstep`, `rollback`, `peer-to-peer`, or `no-bot-swarm`), session traces with predicted versus confirmed state, a desync log, and a bot-swarm load or soak report from tools you already have.
- **Outputs:** A local evidence pack, a 100-point grade, and local ticket drafts. Nothing is filed until you file it.

## Handoffs

- **Takes from:** The owner's game profile, plus an optional `fairness-findings` file from Server Fairness (15) when that bot has already run.
- **Hands to:** Bug Desk (18) for ticket drafts; Producer (12) for grade records and ticket drafts.
- **Exchange folder:** `.grokbot-team/artifacts/<artifact-id>/` in your game project. Nothing is sent anywhere.

## Recommended process

1. **Set up once:** run `netcode-swarm-getting-started` and answer its questions one at a time. Write the answers and any applicable `rubricProfile` names into your game profile.
2. **Collect evidence** with `authoritative-prediction-and-interpolation-audit`, `bot-swarm-and-soak-report`, and `netcode-safety-check`, or with the owner's own tools.
3. **Assemble a pack:** put `profile.json` and one file per metric group in an intake folder (`node engine/build-pack.mjs --groups` lists them, and in a repository checkout `fixtures/example-intake/` shows a labelled synthetic intake folder), then run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. It writes `pack.json` with a producer receipt and refuses a real pack whose evidence files are missing. A real pack with no receipt grades INVALID.
4. **Grade:** `node engine/lens.mjs fixtures/good-pack.json` from the template folder shows the synthetic example (verdict PASS, grade 100/100). For a real pack, run `node engine/lens.mjs <pack-folder>/pack.json`.
5. **File locally:** keep the pack, the grade, and ticket drafts in your exchange folder. You decide what is sent or filed.

See [README.md](README.md) for end to end pipelines that combine templates.
