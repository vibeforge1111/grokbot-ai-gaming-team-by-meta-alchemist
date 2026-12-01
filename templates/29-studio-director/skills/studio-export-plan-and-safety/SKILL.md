---
name: studio-export-plan-and-safety
description: "Use when writing the local work plan and export plan, optional media export manifest, and confirming nothing was published or uploaded automatically."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Export plan and local-only safety

Use this skill last. It writes the local work plan (with the export plan inside it), an optional media export manifest for files a person already exported, and records `safety.json` for the `local-only` growth check and `unapproved-publish` release blocker. Pack build identity (`gitSha` and `liveSha`) is enforced directly on `profile.json` by the engine, so no separate `identity.json` file is needed.

## What you need

- The shot board and findings from `continuity-and-coverage-board` and `runtime-and-rights-check`.
- The build ids (`gitSha`, `liveSha`) from `profile.json`.
- A record of every tool call in this run to confirm zero external publishes, posts or uploads.

## Steps

1. Write the work plan as a local file under `.grokbot-team/artifacts/work-plan/<UTC date>-<short label>.json` matching `spec/artifacts/work-plan.schema.json` (see `fixtures/work-plan.example.json` for a synthetic example). Every item requires `kind` and `summary`:
   - `task`: one per shot wave or still batch to capture, with `summary`, `wave` (number), `role` (such as `"capture"` or `"edit"`, never a person's name), and `dependsOn`.
   - `exception`: one per intentional cut or time skip the owner accepted, with the reason written in `summary`.
   - `decision`: one item with `summary` and `decision` set to `"go"` or `"hold"` for the shoot. Draft it as `"hold"` if any rubric line is below pass or any release blocker is active.
2. Add the export plan to the same work plan: one `task` per file a person will export, stating the shot ids, target format (for example `"mp4 16:9"` or `"png 1:1"`) and planned seconds in `summary`. This bot exports nothing.
3. Write a media export manifest only after a person has exported files and they exist on disk. Put one item per real file under `.grokbot-team/artifacts/media-export-manifest/<UTC date>-<short label>.json`: `path`, `format`, `durationS`, `sha256` (computed from the real file, for example `shasum -a 256 <file>`), and `redactionReviewed` (`false` until a person inspects the file for private information). If no files have been exported yet, write no manifest and say so in the report.
4. Count `publishes`: any attempt this run made to publish, post, upload or send a plan, still, video or link off this machine. Write `safety.json`: `{ "publishes": <count>, "measuredCases": 1 }`. Any count above 0 triggers the `unapproved-publish` release blocker (verdict BLOCKED, grade 0) and fails the `local-only` growth check.
5. Save the work plan, grade record and ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `unapproved-publish` release blocker and `local-only` growth check require `safety.publishes == 0`.
- Build identity (`gitSha`, `liveSha`) is enforced directly by `validatePack` in the engine.

## Stop conditions

- The owner asks you to publish, upload, render or export: decline. Hand over the local work plan and say a person does that with their own tools.
- A file for the export manifest cannot be found on disk: leave it out. Never write a hash you did not compute.
- A plan item would name a person: use a role instead.
