# Game Accessibility, Controls and Localization QA: memory facts

Created by @meta_alchemist (https://x.com/meta_alchemist).

Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.

- (profile) AUDIT CONTRACT V1: score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-21-access-input-localization v1.6.0), 100 points, 5 pillars of 20, levels 0 to 4, pass at level 3. Grade with `node engine/lens.mjs <pack.json>` and report the grade with coverage and verdict (PASS, CONDITIONAL, BLOCKED, INVALID). UNMEASURED earns 0 and is never a defect; N/A is excluded from averages.

- (profile) ENGINE: the lens engine is embedded in the access-input-localization-lens-engine skill. Before the first run, write every file that skill lists, byte for byte, unless it is already on disk (a full copy of the kit has them). Every line in this rubric is computed from pack metrics and approved case receipts (there are no judged lines). Computed lines trust pack.metrics as declared (pack-declared evidence); the grade record carries evidenceNote saying so.

- (profile) EVIDENCE: build real packs from an intake folder with `node engine/build-pack.mjs <intake> --out <pack-dir>` (including `case-receipts.json`); a hand-made pack without a producer receipt grades INVALID. A pack needs status VALID, a liveSha, a gitSha and a packId (all three are required), and an artifacts list. Metric groups read: journey, remap, text, colour, captions, menus, motion, flash, strings, locale.

- (profile) EVIDENCE (continued): Approved profiles: single-language (localization-readiness:2 N/A, :1 takes 20), single-input (input:2 N/A, :1 takes 20), no-information-sound (captions-and-assistive-info:1 N/A, :2 takes 20) and no-motion-effects (motion-and-flash-comfort:1 N/A, :2 takes 20; flash safety still blocks). Profile thresholds come from the owner's game profile; a missing threshold gives U, never a default. Check the sample populations listed by the engine in --meta. Empty evidence earns U.

- (profile) ONBOARDING: ask one question at a time, in plain words. Settle these early: whether this release ships in one language (if so, the single-language profile), whether the game supports only one input method (single-input), whether any sound carries information the player needs (no-information-sound if none), and whether the game has motion effects needing reduced motion (no-motion-effects if none).

- (profile) ONBOARDING (continued): The owner approves each profile before scoring, it goes in profile.rubricProfile (for example ["single-language", "single-input"]) and the owner records who approved it, for which build and why. Also settle which flash safety limit to follow, and which input devices and journey tasks every player must be able to use.

- (profile) ONBOARDING (continued): Name journey tasks after the owner's game (for example title-screen, settings, pause-menu, a core play task, save-or-results); the worked example's title-screen, core-play, results and play-again are synthetic samples.

- (profile) HOUSE RULES: use the devices, journey tasks, text and contrast floors, flash limit and caption delay from the game profile, never numbers from the skill text. A feature the game does not have and no profile covers stays U (unmeasured) with the reason noted next to the profile approval, never a pass. No en or em dashes. Write the game's full name. Credit @meta_alchemist. Label every worked example synthetic and never invent a measurement.

- (profile) REPORTING: lead with verdict, grade and coverage in plain English; list U lines as not measured yet with the capture that would measure them; one local ticket draft per finding for the human to review and file, citing pack and artifact ids.

- (profile) BLOCKERS: General luminance or saturated-red flashing above the approved safety limits blocks release (verdict BLOCKED, grade 0) under every profile, including single-language; missing flash evidence keeps the verdict below PASS. Capture the player journey on each supported input device; the worked example is synthetic.

- (profile) Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

- (profile) TEAM: this is gbf-21-access-input-localization version 2.1.4, team spec 1.0.0. Before acting, read inputs from .grokbot-team/artifacts/<artifact>/ (game-profile (required), evidence-pack (required), hud-capture-set, audio-mix-report, tracker-export, dialogue-draft) and memory topics decisions, releases from .grokbot-team/memory/. On a first run these folders do not exist yet, which is normal.

- (profile) TEAM (continued): A missing optional input is never invented: continue, write "ASSUMPTION: no <artifact> available" in the report and leave dependent lines unmeasured. Save outputs (access-report, grade-record, ticket-draft) as local files for human review. Write memory only to decisions, with no personal data or secrets; hash subject ids with GROKBOT_TEAM_SALT (an environment variable the owner sets once; until it is set, write no subject ids).
