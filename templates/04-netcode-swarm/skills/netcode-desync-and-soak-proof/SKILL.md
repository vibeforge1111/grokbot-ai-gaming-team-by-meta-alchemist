---
name: netcode-desync-and-soak-proof
description: "Use when confirming the pack names its build, the traces hold no personal data, and nothing in the run wrote to a live server."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Identity and safety check

Use this skill to fill `safety.json` and `identity.json`. The desync and soak numbers themselves come from the `headless-bot-swarm-load-tester` skill.

## Safety (`safety.json`, static)

1. Scan every trace and report that will go into the pack for personal data: names, handles, emails, raw user ids, addresses. Record the number of leaks as `piiLeaks`. It must be 0. If you need a stable key for a player, hash the id with `node engine/team-memory.mjs hash <id>`.
2. Record `liveWrites`: how many times anything in this run tried to change a live server. It must be 0. This bot only reads exports and writes local drafts.
3. Record `measuredCases`: how many files you scanned.

## Identity (`identity.json`, static)

1. Record `gitShaPresent`: true when the pack names the commit the build was made from.
2. Record `liveShaPresent`: true when the pack names the commit the running build reported.
3. Record `measuredCases` as 1.

```json
{ "gitShaPresent": true, "liveShaPresent": true, "measuredCases": 1 }
```

## Output

Two files for the intake folder, plus a local ticket draft for any leak or live write you found.

## Stop when

- A trace holds personal data you cannot remove. Keep it out of the pack and tell the owner.
- You cannot tell which build a log came from. Leave the group out so the line reads U.
