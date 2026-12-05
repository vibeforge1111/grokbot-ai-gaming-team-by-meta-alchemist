# Multiplayer Matchmaking and Lobby Fill: adapter brief

Created by @meta_alchemist (https://x.com/meta_alchemist).

What this file is for: hand it to a coding agent that will write a local adapter, a small script that turns your own exports into input for this template. It states the target and the rules only; the input format is in HOW-TO-USE.md (Local input and review output) and the field list comes from `node engine/lens.mjs --meta`.

- Target: the input file for `node mm/scenario.mjs input.json --out <dir>`, or count snapshots for `node mm/import-counts.mjs ... --out <dir>`.
- Make seat keys with the kit's hashSubject (an HMAC with the GROKBOT_TEAM_SALT salt), never raw player ids.
- Set `profile.windowStartHour` and `profile.windowEndHour` to the first and last hour of the window. The engine counts hours inside it with no seats as zero.
- Use your own input or device codes and name them in `profile.primaryInput` and `profile.comparisonInput`.
- Record build identity (packId, gitSha, liveSha), source references and observed populations. Print only redacted evidence or review drafts.
- Verify the adapter with a measured fixture, a failing fixture and an empty capture. The empty capture must grade U, never a pass.
- Packs are written with `engine/write-pack.mjs` (lens-kit receipts). Grade a pack from its folder so artifact bytes and the producer receipt are checked.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
