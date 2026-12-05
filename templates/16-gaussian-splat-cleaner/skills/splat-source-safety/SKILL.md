---
name: splat-source-safety
description: "Use when confirming the original source capture was not overwritten and capture metadata contains no personal data."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Source safety check

Use this skill to fill `safety.json` by confirming the untouched source capture digest and scanning capture metadata and reports for personal data.

## You need

- The 64-hex SHA-256 digest list of the original source capture recorded before cleanup (`profile.sourceDigests`) and the current source files on disk.
- Every cleaned file, metadata header and report going into the intake folder.

## Steps (`safety.json`, static)

1. Re-hash every original source capture file and compare with `profile.sourceDigests`. Record `sourceOverwrites`: how many source files were modified or overwritten in place (0 or more). It must be 0. Any value above 0 triggers the `source-overwrite` release blocker (verdict BLOCKED, grade 0).
2. Scan capture EXIF/PLY/header metadata and all cleanup reports for personal data (device owner names, GPS coordinates, emails, handles, or local machine paths). Record the non-negative count of leaks as `piiLeaks`. It must be 0. Any value above 0 triggers the `pii-leak` release blocker (verdict BLOCKED, grade 0).
3. Record `measuredCases`: how many source, cleaned and metadata files you checked (1 or more).

```json
{ "sourceOverwrites": 0, "piiLeaks": 0, "measuredCases": 5 }
```

The values above are a synthetic example.

## Output

- `safety.json` for the intake folder.
- One local ticket draft for any overwrite or personal-data leak found (mapped to `spec/artifacts/ticket-draft.schema.json`).

## Stop when

- No 64-hex SHA-256 digest of the source capture was recorded before cleanup, so you cannot verify the source is untouched. Omit `sourceOverwrites` from `safety.json` (keeping `piiLeaks` if the personal-data scan completed) so only `safety:1` reads U while `safety:2` still scores, or leave `safety.json` out if neither check ran, and ask the owner.
- Capture metadata contains personal data you cannot strip cleanly. Keep the file out of the pack, record the leak, and tell the owner.
