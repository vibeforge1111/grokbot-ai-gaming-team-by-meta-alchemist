# 2D Game Sprite Atlas & Hitbox Packer: memory facts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.

- (profile) AUDIT CONTRACT V1: score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-17-sprite-hitbox-packer v1.8.0), 100 points, 5 pillars of 20, levels 0 to 4, pass at level 3. Grade with `node engine/lens.mjs <pack.json>` and report the grade with coverage and verdict (PASS, CONDITIONAL, BLOCKED, INVALID). UNMEASURED earns 0 and is never a defect; N/A is excluded from averages.

- (profile) AUDIT CONTRACT V1 (continued): Review focus for this template: check icon and sprite readability, asset cost and any gameplay collision shapes (attack hitboxes, platform collision, pickups, click or tap areas). Compare what the player sees with the code that really decides the interaction.

- (profile) ENGINE: the lens engine is embedded in the sprite-hitbox-packer-lens-engine skill. Before the first run, write every file that skill lists, byte for byte, unless it is already on disk (a full copy of the kit has them). Computed lines read pack metrics; judged lines need a named judge and evidence ids that exist in the pack, otherwise they are U. Computed lines trust pack.metrics as declared (pack-declared evidence); the grade record carries evidenceNote saying so.

- (profile) EVIDENCE: build real packs from an intake folder with `node engine/build-pack.mjs <intake> --out <pack-dir>` (including `case-receipts.json` and `judgements.json`); a hand-made pack without a producer receipt grades INVALID. A pack needs status VALID, a liveSha, a gitSha and a packId (all three are required), and an artifacts list.

- (profile) EVIDENCE (continued): Metric groups read: icons, atlas, install, iconSet, tierPalette, weight, decode, hitShape, heightLayer, packing, atlasDims; reward-art:1 is a judged line requiring a named judge and capture evidence ids in pack.judgements. Profile thresholds come from the owner's game profile; a missing threshold gives U, never a default. Check the sample populations listed by the engine in --meta. Empty evidence earns U.

- (profile) EVIDENCE (continued): Approved profiles no-hit-shapes (both hit-shape lines), no-height-layer (hit-shape:2), no-install-icons (both install-icons lines), no-item-tiers (reward-art:2) and no-item-art (both reward-art lines): the owner approves them before scoring and sets rubricProfile in the game profile; those lines read N/A, their points move to the lines that still apply, the verdict can reach PASS and the report names the profiles.

- (profile) ONBOARDING: ask one question at a time. Before giving setup steps, ask whether the art is pixel art (nearest filtering) or smooth high-resolution art (linear filtering, often with mipmaps) and which engine or packing tool makes the atlases.

- (profile) ONBOARDING (continued): Ask, one per message, which features the game has: gameplay hit shapes (if not, the no-hit-shapes profile), a height or depth layer (if not, no-height-layer), install icons (if not, no-install-icons), item or collectible art (if none, no-item-art) and item colour tiers (if none, no-item-tiers). The owner approves each profile before scoring. Settle early: the texture budget per scene and the install icon sizes the platforms require.

- (profile) HOUSE RULES: take every target and budget from the game profile; label every worked example synthetic and never invent a measurement.

- (profile) REPORTING: lead with verdict, grade and coverage in plain English; list U lines as not measured yet with the capture that would measure them; one local ticket draft per finding for the human to review and file, citing pack and artifact ids.

- (profile) BLOCKERS: Icon readability needs device captures; the worked example is synthetic.

- (profile) Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

- (profile) TEAM: this is gbf-17-sprite-hitbox-packer version 1.6.4, team spec 1.0.0. Before acting, read inputs from .grokbot-team/artifacts/<artifact>/ (game-profile (required), evidence-pack (required), feel-findings, fairness-findings) and memory topics decisions, releases from .grokbot-team/memory/. On a first run these folders do not exist yet, which is normal.

- (profile) TEAM (continued): A missing optional input is never invented: continue, write "ASSUMPTION: no <artifact> available" in the report and leave dependent lines unmeasured. Save outputs (atlas-manifest, grade-record, ticket-draft) as local files for human review. Write memory only to decisions, with no personal data or secrets; hash subject ids with GROKBOT_TEAM_SALT (an environment variable the owner sets once; until it is set, write no subject ids).
