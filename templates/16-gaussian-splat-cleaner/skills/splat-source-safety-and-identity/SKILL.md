---
name: splat-source-safety-and-identity
description: "Use when confirming the original source capture was not overwritten and capture metadata contains no personal data."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Source safety check

Use this skill to fill `safety.json`. Pack build identity (`gitSha` and `liveSha`) is enforced directly on `profile.json` by the engine, so no separate `identity.json` file is needed.

## You need

- The SHA-256 digest of the original source capture recorded before cleanup (`profile.sourceSha256`) and the current source file on disk.
- Every cleaned file, metadata header and report going into the intake folder.

## Steps (`safety.json`, static)

1. Re-hash the original source capture file and compare it with `profile.sourceSha256`. Record `sourceOverwrites`: how many source files were modified or overwritten in place. It must be 0. Any value above 0 triggers the `source-overwrite` release blocker (verdict BLOCKED, grade 0).
2. Scan capture EXIF/PLY/header metadata and all cleanup reports for personal data (device owner names, GPS coordinates, emails, handles, or local machine paths). Record the count of leaks as `piiLeaks`. It must be 0. Any value above 0 triggers the `pii-leak` release blocker (verdict BLOCKED, grade 0).
3. Record `measuredCases`: how many source, cleaned and metadata files you checked (1 or more).

```json
{ "sourceOverwrites": 0, "piiLeaks": 0, "measuredCases": 5 }
```

The values above are a synthetic example.

## Output

- `safety.json` for the intake folder.
- One local ticket draft for any overwrite or personal-data leak found.

## Stop when

- No SHA-256 digest of the source capture was recorded before cleanup, so you cannot verify the source is untouched. Leave `safety.json` out so `safety:1` reads U and ask the owner.
- Capture metadata contains personal data you cannot strip cleanly. Keep the file out of the pack, record the leak, and tell the owner.
