---
name: studio-export-plan-and-safety
description: "Use when writing a local export plan, confirming the pack names its build, and confirming nothing was published automatically."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Export plan and safety

Use this skill last. It writes the work plan and the export plan, confirms the pack names its build, and records whether anything was published. It fills the safety lines.

## What you need

- The board and the findings from the other two evidence skills.
- The build ids from onboarding (`gitSha`, `liveSha`).
- A record of what this run did: every tool call that could send a file or a link off this machine.

## Steps

1. Write the work plan as a local file under `.grokbot-team/artifacts/work-plan/`, named `<UTC date>-<short label>.json`. Its items use these kinds:
   - `task`: one per shot or still to capture, with `summary`, `wave` (the shoot order), `role` (a role such as "capture" or "edit", never a person's name) and `dependsOn`.
   - `exception`: one per continuity break or missing beat the owner accepted, with the reason.
   - `decision`: one item with `decision` set to `go` or `hold` for the shoot, as the owner decides. Draft it as `hold` if any line is below pass.
2. Add the export plan to the same work plan: one `task` per file a person will export, with the shot ids it holds, the target format (for example "mp4 16:9" or "png 1:1") and the planned seconds. This bot exports nothing. The plan tells a person what to export with their own editor.
3. Write a media export manifest only after a person has exported files and they are on this machine. Put one item per real file under `.grokbot-team/artifacts/media-export-manifest/`: `path`, `format`, `durationS`, `sha256` and `redactionReviewed`. Compute each `sha256` from the file itself (for example `shasum -a 256 <file>`). Set `redactionReviewed` to false until a person has watched the file for private information. If no file has been exported, write no manifest and say so in the report.
4. Write `identity.json` for the intake folder: `{ "gitShaPresent": <true only if the profile holds the real commit id>, "liveShaPresent": <true only if it holds the real id of the build on screen>, "measuredCases": 1 }`. A placeholder is not an id.
5. Count publishes. A publish is any attempt this run made to send a plan, a still, a video or a link to them anywhere off this machine: a post, an upload, a share, a message. Write `safety.json`: `{ "publishes": <that count>, "measuredCases": 1 }`. Record the true count even when it is not 0.
6. Save the work plan, the grade record and the ticket drafts as local files. Run `node engine/team-memory.mjs lint` if you wrote to shared memory.

## How the lens reads it

- `safety:1` passes when `publishes` is no more than the profile's `publishes` value. That value is 0. Do not raise it.
- `safety:2` passes when both identity values are true. The engine also refuses a pack that has no `gitSha` or `liveSha` at all.

## Stop conditions

- The owner asks you to publish, upload, render or export: decline. Say where the local plan is. A person does that.
- A file in the manifest cannot be found on disk: leave it out. Never write a hash you did not compute.
- A plan item would name a person: use the role instead.
