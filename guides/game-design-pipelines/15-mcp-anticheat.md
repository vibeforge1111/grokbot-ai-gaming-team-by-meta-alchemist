# Server Fairness & Anti-Cheat Guard in your pipeline

Created by @meta_alchemist (https://x.com/meta_alchemist).

For games with a server, compare scene data across engines and review whether the server enforces your game's rules fairly.

The template has two parts. The Scene Parity part (`cross-editor-scene-parity`) proves the server's collision geometry, rotation and spawn data match what players see after a level moves between editors or an agent edits it over MCP (Model Context Protocol, a way to connect an AI agent to an editor), reported via the `scene-parity` growth check (visibility filtering is checked separately on `exposure-and-abuse:1`). The Anti-Cheat Guard part (`server-authority-fairness-audit`) reviews that your own server rejects impossible actions, bounds inputs and timing, hides what players should not see and survives abuse.

It is defensive only: it reviews your own server on a local or staging copy with your written go-ahead, never targets players, live servers or other games, never writes cheats and never bans anyone. A fully offline game has nothing to review here; skip it.

Template folder: [templates/15-mcp-anticheat](../../templates/15-mcp-anticheat/). Install and prompts: [HOW-TO-USE.md](../../templates/15-mcp-anticheat/HOW-TO-USE.md), [PROMPTS.md](../../templates/15-mcp-anticheat/PROMPTS.md).

## When to use it

- **Stage:** Production, Live
- **Fits:** any game with a server or host that decides outcomes: online arena or racing games, co-op sims, online card or turn-based strategy games, server-checked leaderboards.
- **Trigger:** Before ranked play, tournaments or prize events, after a level moves between editors, and after cheating reports.

## Inputs and outputs

- **Inputs:** Server decision logs from a local or staging server you authorize, the rules the server enforces (its authority model), and scene exports from each editor (when the game has level geometry).
- **Outputs:** Findings on server authority and fairness (`fairness-findings`), a draft enforcement policy (`enforcement-policy-draft`), local ticket drafts, and a human review queue draft of suspected multi-account groups (never automatic bans).

## Handoffs

- **Takes from:** your own server tests and player reports (an `evidence-pack`), the approved `game-profile`, plus optional `layout-brief` (08, 11), `tracker-export`, `incident-report` (22), and `support-case-draft` (23).
- **Hands to:** Bug Desk (18) for local ticket drafts, Producer (12) for grade records and ticket drafts, Netcode (04), Sprites (17), Patch Notes (20) and Live Service (22) for `fairness-findings`, and Live Service (22) and Ledger (24) for `enforcement-policy-draft`.
- **Findings:** one local ticket draft per finding for the human to review and file. Bug Desk (18) prepares the draft.

## Recommended process

1. **Set up once:** run `mcp-anticheat-getting-started`. It first asks whether the game has a server that decides outcomes, then which test server you authorize, which features the game has, and the targets for those features. Approve any applicable `rubricProfile` names before scoring (`turn-based`, `no-input-assist`, `no-bots`, `no-hidden-info`, `no-sessions`, `no-detector`). Each N/A line is reweighted by the kit's rule so the verdict can reach PASS.
2. **Get a pack:** Use your CI run or a manual capture from your test server for this build, and assemble it with `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`. Playtest and Performance (template 02) is a preview if you want a first pass on journeys and frame time; it is not required.
3. **cross-editor-scene-parity (games with level geometry):** after a scene moves between editors or is edited by an agent over MCP, convert axes and units, hash the server collision set and prove client and server agree (`scene-parity` growth check). Games without level geometry skip this without affecting `exposure-and-abuse:1`.
4. **server-authority-fairness-audit (every server game):** review the server's decisions for actions, input bounds, timing, per-device input assist targets, hidden information, floods, duplicate joins and any automatic detector (point rates and 95% Wilson upper bounds).
5. **Grade:** `node engine/lens.mjs <pack-folder>/pack.json`. Lead with verdict, grade and coverage, and name the rubric profiles used.
6. **Review queue and artifacts:** save local `fairness-findings`, `enforcement-policy-draft`, `grade-record` and `ticket-draft` files under `.grokbot-team/artifacts/`. Enforcement is always a human decision.
7. **Polish loop:** fix the two lowest measured lines with before and after proof, regrade, keep passing lines at level 3 or above.

## Rubric pillars

The plain meaning of each line applies to any server game.

- **Server authority** (20): Server decides every action and reward (with `unauthorized-test` release blocker); Input validation and clamping (every malformed or out-of-range input is bounded).
- **Cadence and timing** (20): Action rate and cooldown enforcement (with per-case `cadenceCases` receipts); Lag compensation window integrity (`turn-based` if N/A).
- **Parity** (20): Same action rules for humans, bots and scripted input (`no-bots` if N/A); Input assist matches declared design per device (`no-input-assist` if N/A).
- **Exposure and abuse** (20): Hidden information stays hidden (`no-hidden-info` if N/A); Flooding, malformed packets, connection abuse.
- **Recovery and detection** (20): Reconnect and duplicate-join handling (`no-sessions` if N/A); Automatic detection meets its error budgets at both point and 95% Wilson upper-bound rates (`no-detector` if N/A).

See [README.md](README.md) for end to end pipelines that combine templates.
