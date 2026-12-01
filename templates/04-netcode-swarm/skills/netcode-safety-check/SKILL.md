---
name: netcode-safety-check
description: "Use when checking traces and reports for personal-data leaks and confirming no step in the netcode run wrote to a live server."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Netcode safety check

Use this skill to fill `safety.json`. Pack build identity (`gitSha` and `liveSha`) is enforced directly on `profile.json` by the engine, so no separate `identity.json` file is needed. Desync and soak measurements come from `bot-swarm-and-soak-report`.

## You need

- Every trace and report file that will go into the intake folder.
- The run log showing which server endpoint was targeted during capture.

## Steps (`safety.json`, static)

1. Save the scan log under `static/` inside the intake folder (for example `static/safety-scan-01.txt`) and set `"artifact": "safety-scan-01"` in `safety.json`.
2. Scan every trace, soak log and report going into the intake folder for personal data: real names, player handles, emails, IP addresses, raw user ids or session tokens. Record the non-negative count of leaks as `piiLeaks`. It must be 0. Any leak above 0 triggers the `pii-leak` release blocker (verdict BLOCKED, grade 0). If you need a stable player key, hash the id with `node engine/team-memory.mjs hash <id>` using `GROKBOT_TEAM_SALT`.
3. Confirm that every test or capture targeted a local or staging server and that nothing in this run wrote to a live production server. Record any live-server write attempts as `liveWrites` (0 or more). It must be 0. Any write above 0 triggers the `live-server-write` release blocker (verdict BLOCKED, grade 0).
4. Record `measuredCases`: how many trace and report files you scanned (1 or more).

```json
{
  "artifact": "safety-scan-01",
  "piiLeaks": 0,
  "liveWrites": 0,
  "measuredCases": 5
}
```

The values above are a synthetic example.

## Output

- Scan log under `static/`, plus `safety.json` for the intake folder.
- One local ticket draft for any personal-data leak or live-server write found.

## Stop when

- A trace holds personal data you cannot strip safely. Keep that file out of the pack, record the leak, and tell the owner.
- You cannot verify whether a capture ran against staging or production. Omit `liveWrites` from `safety.json` (keeping `piiLeaks` if the PII scan completed) so only `safety:2` reads U while `safety:1` still scores, or leave `safety.json` out if neither check ran (both `safety:1` and `safety:2` then read U), and ask the owner.
