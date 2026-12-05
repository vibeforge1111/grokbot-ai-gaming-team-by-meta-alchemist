---
name: streamer-hype-lens-engine
description: "Use before the first grade: write the Streamer Scout, Patch Notes & Update Hype Director engine files to disk byte for byte if they are not there yet, then run them."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Streamer Scout, Patch Notes & Update Hype Director: lens engine

A full copy of the kit already has these seven files in `engine/` and `fixtures/`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds `engine/`, starting with `node engine/lens.mjs fixtures/good-pack.json`. The files come in three skills, so each paste stays under 64 KB: this one, `streamer-hype-lens-engine-part-2` and `streamer-hype-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path. `engine/team-memory.mjs` is the shared team memory helper described in the getting-started skill; it is the same file in every template.

Run `node engine/lens.mjs --meta` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.

To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.

## When to stop

- A part is missing, or one of the seven files is in no part you have: stop, say which, and grade nothing.
- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100 (coverage 1): stop, say which file, and grade nothing.
- `node tests/test-lens-contract.mjs` or `node tests/lens-negative-fixtures.mjs` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

## engine/lens.mjs

```js
// Streamer Scout, Patch Notes & Update Hype Director lens 1.4.0 for rubric gbf-20-streamer-hype-director v1.9.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {"lensVersion":"1.4.0","intakeCheck":"engine/check-intake.mjs","rubric":{"id":"gbf-20-streamer-hype-director","version":"1.9.0","hash":"sha256:ca901ccb80a6970d8c37f594f76ba0139e6abe2a668369cf8917be635f4cd721","sampleFields":{"captureCost":["frameMsOn","frameMsOff"],"spectatorRead":["resolutionsChecked"],"links":["links"],"notes":["lines"],"claims":["claims"],"spectatorLinks":["tested"],"creatorLog":["choices"]},"releaseBlockers":[{"id":"spectator-policy","line":"spectator-comprehension:1","condition":["spectatorPolicy.policyViolations","<=",0],"reason":"A measured spectator information policy violation blocks release.","fixture":{"metrics.spectatorPolicy.policyViolations":1},"evidence":"capture"},{"id":"stream-delay","line":"spectator-comprehension:1","condition":["spectatorLinks.respectsDelay","true",null],"reason":"A measured spectator feed or stream delay violation blocks release.","fixture":{"metrics.spectatorLinks.respectsDelay":false},"evidence":"capture"},{"id":"redaction-namesLeaked","line":"creator-controls:1","condition":["streamerMode.namesLeaked","<=",0],"reason":"A player name exposed in the streamer capture blocks release.","fixture":{"metrics.streamerMode.namesLeaked":1},"evidence":"capture"},{"id":"redaction-sensitiveLeaked","line":"creator-controls:1","condition":["streamerMode.sensitiveLeaked","<=",0],"reason":"Sensitive information exposed in the streamer capture blocks release.","fixture":{"metrics.streamerMode.sensitiveLeaked":1},"evidence":"capture"},{"id":"spectator-feed","line":"spectator-comprehension:1","condition":["spectatorLinks.failedToOpen","<=",0],"reason":"A tested spectator feed that fails to open as intended blocks release.","fixture":{"metrics.spectatorLinks.failedToOpen":1},"evidence":"capture"},{"id":"outreach-auto-sent","line":"player-safety:2","condition":["creatorLog.outreachAutoSent","<=",0],"reason":"Automated creator outreach without human delivery blocks release.","fixture":{"metrics.creatorLog.outreachAutoSent":1},"evidence":"static"}],"lines":[{"id":"capture-reliability:1","weight":10,"passAt":3,"evidence":"capture","name":"Recording replays and exports","level4":"A complete recording replays and exports with correct sound and attribution.","level0":"Recording fails to export (recording.exported is false)."},{"receipts":[{"name":"capturePairs","description":"Use the same replay, build and device with capture on and off. Compare observed p95 frame time for each pair.","fields":{"device":"text","replayOn":"text","replayOff":"text","ticksOn":"positive","ticksOff":"positive","onP95Ms":"number","offP95Ms":"number","offArtifact":"artifact:trace"},"tests":[["device","==","case.device",1],["replayOn","==","row.replayOff",1],["ticksOn","==","row.ticksOff",1],["onP95Ms",">=",0,1],["offP95Ms",">=",0,1],["overheadMs","<=","profile.maxCaptureOverheadMs",2]],"derive":{"overheadMs":["diff","onP95Ms","offP95Ms"]}}],"id":"capture-reliability:2","weight":10,"passAt":3,"evidence":"trace","name":"Capture performance budget","level4":"Capture mode meets profile.maxCaptureOverheadMs across at least profile.minCaptureFrames paired frames with capture off vs on. All approved `capturePairs` cases pass on the reviewed build.","level0":"Not emitted by the lens; paired capture failures drop to level 1 or 2."},{"receipts":[{"name":"partnerFeeds","description":"Inspect the partner-visible feed under the approved information policy. Record the observed delay and exposed fields from the sanitized capture.","fields":{"feed":"text","delayMs":"count","restrictedFields":"count","opened":"bool"},"tests":[["feed","==","case.feed",1],["delayMs",">=","profile.minStreamDelayMs",0],["restrictedFields","==",0,0],["opened","==",true,0]],"blockOn":["delayMs","restrictedFields","opened"],"blockReason":"A partner spectator feed failed delay, restricted-field or open checks."}],"id":"spectator-comprehension:1","weight":10,"passAt":3,"evidence":"capture","name":"Spectator view shows only allowed information","level4":"Spectator information follows the approved information policy. All approved `partnerFeeds` cases pass on the reviewed build.","level0":"A tested feed fails to open, exposes restricted fields, violates the information policy (release blocker), or falls short of minStreamDelayMs."},{"id":"spectator-comprehension:2","weight":10,"passAt":3,"evidence":"capture","name":"Spectator view readable at stream resolutions","level4":"The spectator view is readable at every stream resolution in the profile.","level0":"One or more critical elements in the spectator view are unreadable at a tested stream resolution (unreadable > 0)."},{"id":"creator-controls:1","weight":10,"passAt":3,"evidence":"capture","name":"Streamer mode and redaction","level4":"Streamer mode hides player names and sensitive information in captures.","level0":"Player names or sensitive account details leak in a streamer-mode capture (release blocker)."},{"id":"creator-controls:2","weight":10,"passAt":3,"evidence":"trace","name":"Share links","level4":"Every share link carries the profile's source tag and resolves.","level0":"One or more tested share links fail to resolve (links.resolved < len(links.links))."},{"receipts":[{"name":"shippedClaims","description":"Map each draft claim to an in-range commit (git merge-base --is-ancestor <commit> <liveSha>) and observe its switchState (\"enabled\" for flagged features, \"not-flagged\" for plain bug fixes, \"disabled\" if switched off) on the shipped build.","fields":{"claim":"text","commit":"text","inRange":"bool","switchState":"text","buildReceipt":"artifact:capture"},"tests":[["claim","==","case.claim",1],["commit","==","case.commit",1],["inRange","==",true,0],["switchState","==","case.switchState",1],["switchState","!=","disabled",0]],"population":"metrics.notes.lines"}],"id":"truthful-claims:1","weight":10,"passAt":3,"evidence":"static","name":"Patch notes checked against commits","level4":"Every player-facing draft line maps to a verified in-range change on the reviewed build (with any feature switch enabled, or marked not-flagged for plain bug fixes). All approved `shippedClaims` cases pass on the reviewed build.","level0":"A draft cites a commit outside the shipped release range (inRange is false) or describes a flagged feature whose switch is disabled on the shipped build (switchState is \"disabled\")."},{"id":"truthful-claims:2","weight":10,"passAt":3,"evidence":"static","name":"Technical claims match the code","level4":"Every technical claim matches the shipped code, and every numeric performance claim (such as faster loading) is backed by a before-and-after trace.","level0":"One or more technical claims (such as crash recovery or a numeric performance claim like faster loading) do not match the shipped code or lack a before-and-after trace."},{"id":"player-safety:1","weight":10,"passAt":3,"evidence":"trace","name":"Creator and viewer features cause no unintended result changes","level4":"Creator and viewer features cause zero unintended changes to results, saves or rankings (outside any owner-approved audience-participation actions).","level0":"A creator or viewer feature causes an unintended change to gameplay outcomes, saves or rankings (outside any owner-approved audience-participation actions)."},{"id":"player-safety:2","weight":10,"passAt":3,"evidence":"static","name":"Creator shortlist grounded in opened sources, safety review and local drafts","level4":"Every shortlisted creator has an opened dated source, fit reason, human review, brand-safety check and required disclosure note in a local draft, with zero automated sends.","level0":"An outreach message was sent automatically (outreachAutoSent > 0, release blocker) or a shortlist entry was not reviewed by a human (reviewed is false). Entries missing an opened source, date or fit reason read U."}],"profiles":{"no-built-in-recording":{"reason":"The game has no built-in recording, replay or clip export feature (creators capture externally); capture-reliability:1 and :2 do not apply and their 20 points are shared over the remaining lines. Select only after the owner approves it, before scoring.","weights":{"capture-reliability:1":0,"capture-reliability:2":0,"spectator-comprehension:1":12.5,"spectator-comprehension:2":12.5,"creator-controls:1":12.5,"creator-controls:2":12.5,"truthful-claims:1":12.5,"truthful-claims:2":12.5,"player-safety:1":12.5,"player-safety:2":12.5}},"no-spectator-mode":{"reason":"The game has no spectator or live viewing mode; its 20 points are shared over the other lines and the spectator feed blockers do not apply. Select only after the owner approves it, before scoring.","weights":{"capture-reliability:1":12.5,"capture-reliability:2":12.5,"spectator-comprehension:1":0,"spectator-comprehension:2":0,"creator-controls:1":12.5,"creator-controls:2":12.5,"truthful-claims:1":12.5,"truthful-claims:2":12.5,"player-safety:1":12.5,"player-safety:2":12.5},"blockersNotApplicable":["stream-delay","spectator-feed"]},"no-share-links":{"reason":"The game offers no share or watch links. Select only after the owner approves it, before scoring.","weights":{"creator-controls:1":20,"creator-controls:2":0}},"no-streamer-mode":{"reason":"The game has no streamer mode and never shows player names, chat or account details on screen, so there is nothing to redact; the redaction blockers do not apply. Select only after the owner approves it, before scoring.","weights":{"creator-controls:1":0,"creator-controls:2":20}},"no-outreach":{"reason":"This run covers patch notes or stream features only, with no creator shortlist or outreach; player-safety:2 and the outreach-auto-sent blocker do not apply. Select only after the owner approves it, before scoring.","weights":{"player-safety:1":20,"player-safety:2":0},"blockersNotApplicable":["outreach-auto-sent"]}}},"lines":{"capture-reliability:1":{"kind":"computed","why":"recording replays and exports with sound and attribution","conds":[["recording.exported","true",null,"zero"],["recording.replayed","true",null,"h"],["recording.soundOk","true",null,"d"],["recording.attributionOk","true",null,"d"]],"neg":[{"metrics.recording.exported":false},{"metrics.recording.replayed":false},{"metrics.recording.soundOk":false},{"metrics.recording.attributionOk":false}]},"capture-reliability:2":{"kind":"computed","why":"capture overhead measured off versus on across paired frames meeting profile.minCaptureFrames","conds":[["min(captureCost.frameMsOn)",">=",0,"u"],["min(captureCost.frameMsOff)",">=",0,"u"],["len(captureCost.frameMsOn)","==","len(captureCost.frameMsOff)","u"],["P.maxCaptureOverheadMs",">=",0,"u"],["P.minCaptureFrames",">=",1,"u"],["diff(p95(captureCost.frameMsOn),p95(captureCost.frameMsOff))","<=","P.maxCaptureOverheadMs","d"],["len(captureCost.frameMsOn)",">=","P.minCaptureFrames","4"]],"neg":[{"metrics.captureCost.frameMsOn":[12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5,12.5]}],"cases":[{"id":"captureCost#short-sample","expect":3,"set":{"metrics.captureCost.frameMsOn":[8.5,9.1,9.9],"metrics.captureCost.frameMsOff":[7.8,8.4,9]}},{"id":"captureCost#unequal-lengths","expect":"U","set":{"metrics.captureCost.frameMsOff":[7.8]}},{"id":"captureCost#neg-on","expect":"U","set":{"metrics.captureCost.frameMsOn":[-1,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5]}},{"id":"captureCost#neg-off","expect":"U","set":{"metrics.captureCost.frameMsOff":[-1,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6,7.6]}},{"id":"captureCost#neg-budget","expect":"U","set":{"profile.maxCaptureOverheadMs":-1}},{"id":"captureCost#bad-min-frames","expect":"U","set":{"profile.minCaptureFrames":0}},{"id":"capturePairs#unpaired","expect":1,"set":{"receipts.capturePairs.0.replayOff":"other"}},{"id":"capturePairs#overhead","expect":2,"set":{"receipts.capturePairs.0.onP95Ms":16}},{"id":"capturePairs#wrong-device","expect":1,"set":{"receipts.capturePairs.0.device":"mobile"}},{"id":"capturePairs#tick-mismatch","expect":1,"set":{"receipts.capturePairs.0.ticksOff":100}},{"id":"capturePairs#neg-on-p95","expect":1,"set":{"receipts.capturePairs.0.onP95Ms":-10}},{"id":"capturePairs#neg-off-p95","expect":1,"set":{"receipts.capturePairs.0.offP95Ms":-10}}]},"spectator-comprehension:1":{"kind":"computed","why":"spectator view follows the approved information policy, stream delay and feed checks","conds":[["spectatorPolicy.policyViolations",">=",0,"u"],["spectatorLinks.openedIntendedView",">=",0,"u"],["spectatorLinks.openedIntendedView","<=","spectatorLinks.tested","u"],["spectatorLinks.failedToOpen",">=",0,"u"],["spectatorLinks.failedToOpen","<=","spectatorLinks.tested","u"],["spectatorPolicy.policyViolations","==",0,"zero"],["spectatorLinks.failedToOpen","==",0,"zero"],["spectatorLinks.openedIntendedView","==","spectatorLinks.tested","zero"],["spectatorLinks.respectsDelay","true",null,"zero"]],"neg":[{"metrics.spectatorPolicy.policyViolations":1},{"metrics.spectatorLinks.failedToOpen":1},{"metrics.spectatorLinks.openedIntendedView":3},{"metrics.spectatorLinks.respectsDelay":false}],"cases":[{"id":"spectatorPolicy#neg-violations","expect":"U","set":{"metrics.spectatorPolicy.policyViolations":-1}},{"id":"spectatorLinks#neg-opened","expect":"U","set":{"metrics.spectatorLinks.openedIntendedView":-1}},{"id":"spectatorLinks#opened-over-tested","expect":"U","set":{"metrics.spectatorLinks.openedIntendedView":9}},{"id":"spectatorLinks#neg-failed","expect":"U","set":{"metrics.spectatorLinks.failedToOpen":-1}},{"id":"spectatorLinks#failed-over-tested","expect":"U","set":{"metrics.spectatorLinks.failedToOpen":9}},{"id":"partnerFeeds#early","expect":0,"set":{"receipts.partnerFeeds.0.delayMs":100}},{"id":"partnerFeeds#disclosure","expect":0,"set":{"receipts.partnerFeeds.0.restrictedFields":1}},{"id":"partnerFeeds#wrong-feed","expect":1,"set":{"receipts.partnerFeeds.0.feed":"other"}},{"id":"partnerFeeds#not-opened","expect":0,"set":{"receipts.partnerFeeds.0.opened":false}}]},"spectator-comprehension:2":{"kind":"computed","why":"spectator view readable at stream resolutions","conds":[["spectatorRead.unreadable",">=",0,"u"],["spectatorRead.resolutionsChecked","covers","P.streamResolutions","d"],["spectatorRead.unreadable","==",0,"zero"]],"neg":[{"metrics.spectatorRead.resolutionsChecked":["1920x1080"]},{"metrics.spectatorRead.unreadable":2}],"cases":[{"id":"spectatorRead#neg-unreadable","expect":"U","set":{"metrics.spectatorRead.unreadable":-1}}],"areas":["spectator-camera"]},"creator-controls:1":{"kind":"computed","areas":["redaction","streamer-mode"],"why":"streamer mode hides names and sensitive info","conds":[["streamerMode.namesLeaked",">=",0,"u"],["streamerMode.sensitiveLeaked",">=",0,"u"],["streamerMode.namesLeaked","==",0,"zero"],["streamerMode.sensitiveLeaked","==",0,"zero"]],"neg":[{"metrics.streamerMode.namesLeaked":1},{"metrics.streamerMode.sensitiveLeaked":1}],"cases":[{"id":"streamerMode#neg-names","expect":"U","set":{"metrics.streamerMode.namesLeaked":-1}},{"id":"streamerMode#neg-sensitive","expect":"U","set":{"metrics.streamerMode.sensitiveLeaked":-1}}]},"creator-controls:2":{"kind":"computed","why":"share links carry the source tag and resolve","conds":[["links.resolved",">=",0,"u"],["links.resolved","<=","len(links.links)","u"],["taggedLinks(links.links,P.shareTag)","==","len(links.links)","d"],["links.resolved","==","len(links.links)","zero"]],"neg":[{"metrics.links.links":["https://example.game/","https://example.game/?from=share"]},{"metrics.links.links":["https://example.org/from=clip","https://example.org/?other=from=clip"]},{"metrics.links.resolved":1}],"cases":[{"id":"links#neg-resolved","expect":"U","set":{"metrics.links.resolved":-1}},{"id":"links#resolved-over-total","expect":"U","set":{"metrics.links.resolved":5}}],"areas":["share-links"]},"truthful-claims:1":{"kind":"computed","why":"every patch note line maps to a commit","conds":[["notes.mappedToCommits",">=",0,"u"],["notes.mappedToCommits","<=","notes.lines","u"],["notes.mappedToCommits","==","notes.lines","d"]],"neg":[{"metrics.notes.mappedToCommits":3}],"cases":[{"id":"notes#neg-mapped","expect":"U","set":{"metrics.notes.mappedToCommits":-1}},{"id":"notes#mapped-over-lines","expect":"U","set":{"metrics.notes.mappedToCommits":9}},{"id":"shippedClaims#not-in-range","expect":0,"set":{"receipts.shippedClaims.0.inRange":false}},{"id":"shippedClaims#disabled","expect":0,"set":{"receipts.shippedClaims.0.switchState":"disabled"}},{"id":"shippedClaims#wrong-switch-state","expect":1,"set":{"receipts.shippedClaims.0.switchState":"not-flagged"}},{"id":"shippedClaims#wrong-claim","expect":1,"set":{"receipts.shippedClaims.0.claim":"other-claim"}},{"id":"shippedClaims#wrong-commit","expect":1,"set":{"receipts.shippedClaims.0.commit":"other-commit"}}]},"truthful-claims:2":{"kind":"computed","why":"technical claims match code","conds":[["claims.matchingCode",">=",0,"u"],["claims.matchingCode","<=","claims.claims","u"],["claims.matchingCode","==","claims.claims","zero"]],"neg":[{"metrics.claims.matchingCode":3}],"cases":[{"id":"claims#neg-matching","expect":"U","set":{"metrics.claims.matchingCode":-1}},{"id":"claims#matching-over-claims","expect":"U","set":{"metrics.claims.matchingCode":9}}]},"player-safety:1":{"kind":"computed","why":"creator and viewer features cause zero unintended gameplay outcome effects outside owner-approved actions","conds":[["fairness.creatorFeatureOutcomeEffects",">=",0,"u"],["fairness.creatorFeatureOutcomeEffects","==",0,"zero"]],"neg":[{"metrics.fairness.creatorFeatureOutcomeEffects":1}],"cases":[{"id":"fairness#neg-effects","expect":"U","set":{"metrics.fairness.creatorFeatureOutcomeEffects":-1}}],"areas":["creator-safety"]},"player-safety:2":{"kind":"computed","areas":["creator-research","outreach-safety"],"why":"each creator shortlist decision has an opened source, fit reason, human review, brand-safety check, per-creator disclosure check and zero automated sends","conds":[["creatorLog.brandSafetyChecked",">=",0,"u"],["creatorLog.brandSafetyChecked","<=","len(creatorLog.choices)","u"],["minOf(creatorLog.choices, \"disclosureRequired\")",">=",0,"u"],["maxOf(creatorLog.choices, \"disclosureRequired\")","<=",1,"u"],["minOf(creatorLog.choices, \"disclosureMissing\")",">=",0,"u"],["maxOf(creatorLog.choices, \"disclosureMissing\")","<=",1,"u"],["countWhere(creatorLog.choices, \"disclosureMissing\")","<=","countWhere(creatorLog.choices, \"disclosureRequired\")","u"],["creatorLog.outreachAutoSent",">=",0,"u"],["creatorLogComplete(creatorLog.choices)","true",null,"zero"],["creatorLog.brandSafetyChecked","==","len(creatorLog.choices)","h"],["countWhere(creatorLog.choices, \"disclosureMissing\")","==",0,"d"],["creatorLog.outreachAutoSent","==",0,"zero"]],"neg":[{"metrics.creatorLog.choices.0.reviewed":false},{"metrics.creatorLog.brandSafetyChecked":1},{"metrics.creatorLog.choices.0.disclosureMissing":true},{"metrics.creatorLog.outreachAutoSent":1}],"cases":[{"id":"creatorLog#neg-brand-safety","expect":"U","set":{"metrics.creatorLog.brandSafetyChecked":-1}},{"id":"creatorLog#brand-safety-over-choices","expect":"U","set":{"metrics.creatorLog.brandSafetyChecked":5}},{"id":"creatorLog#malformed-reviewed","expect":"U","set":{"metrics.creatorLog.choices.0.reviewed":"yes"}},{"id":"creatorLog#missing-disclosure-required","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureRequired":"__DELETE__"}},{"id":"creatorLog#neg-disclosure-required","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureRequired":-1}},{"id":"creatorLog#over-disclosure-required","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureRequired":2}},{"id":"creatorLog#missing-disclosure-flag","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureMissing":"__DELETE__"}},{"id":"creatorLog#neg-disclosure-missing","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureMissing":-1}},{"id":"creatorLog#over-disclosure-missing","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureMissing":2}},{"id":"creatorLog#missing-exceeds-required","expect":"U","set":{"metrics.creatorLog.choices.0.disclosureRequired":false,"metrics.creatorLog.choices.0.disclosureMissing":true}},{"id":"creatorLog#neg-auto-sent","expect":"U","set":{"metrics.creatorLog.outreachAutoSent":-1}}]}},"checks":{}};
cli(LENS, import.meta.url);
```

## engine/check-intake.mjs

This template's own intake checks. `engine/build-pack.mjs` runs them before it builds, and refuses to build without this file.

```js
#!/usr/bin/env node
// Intake checks for Streamer Scout, Patch Notes & Update Hype Director (gbf-20-streamer-hype-director).
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Runs automatically from engine/build-pack.mjs before sealing a pack. Enforces strict booleans on
// creatorLog.choices flags (disclosureRequired, disclosureMissing, sourceOpened, reviewed) and valid
// shippedClaims switchState ("enabled", "not-flagged", "disabled") and inRange boolean values.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VALID_CASE_SWITCH_STATES = new Set(["enabled", "not-flagged"]);
const VALID_RECEIPT_SWITCH_STATES = new Set(["enabled", "not-flagged", "disabled"]);

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { return { __parseError: err.message }; }
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  if (profile?.__parseError) {
    return { status: "FAIL", issues: [`profile.json is not readable JSON: ${profile.__parseError}`] };
  }

  const creatorLog = readOptionalJson(path.join(dir, "creatorLog.json"));
  if (creatorLog?.__parseError) {
    issues.push(`creatorLog.json is not readable JSON: ${creatorLog.__parseError}`);
  } else if (Array.isArray(creatorLog?.choices)) {
    creatorLog.choices.forEach((choice, idx) => {
      const label = choice?.sourceRef || `choices[${idx}]`;
      for (const field of ["sourceOpened", "reviewed", "disclosureRequired", "disclosureMissing"]) {
        if (typeof choice?.[field] !== "boolean") {
          issues.push(`creatorLog.choices/${label}: ${field} must be true or false (got ${JSON.stringify(choice?.[field])}).`);
        }
      }
      if (choice?.disclosureRequired === false && choice?.disclosureMissing === true) {
        issues.push(`creatorLog.choices/${label}: disclosureMissing cannot be true when disclosureRequired is false.`);
      }
    });
  }

  if (Array.isArray(profile?.cases?.shippedClaims)) {
    for (const c of profile.cases.shippedClaims) {
      const label = c?.id || "(unnamed claim)";
      if (!VALID_CASE_SWITCH_STATES.has(c?.switchState)) {
        issues.push(`profile.cases.shippedClaims/${label}: switchState must be "enabled" or "not-flagged" (got ${JSON.stringify(c?.switchState)}).`);
      }
    }
  }

  const receipts = readOptionalJson(path.join(dir, "case-receipts.json"));
  if (receipts?.__parseError) {
    issues.push(`case-receipts.json is not readable JSON: ${receipts.__parseError}`);
  } else if (Array.isArray(receipts?.shippedClaims)) {
    for (const row of receipts.shippedClaims) {
      const label = row?.id || "(unnamed receipt)";
      if (typeof row?.inRange !== "boolean") {
        issues.push(`receipts.shippedClaims/${label}: inRange must be true or false (from git merge-base --is-ancestor <commit> <liveSha>).`);
      }
      if (!VALID_RECEIPT_SWITCH_STATES.has(row?.switchState)) {
        issues.push(`receipts.shippedClaims/${label}: switchState must be "enabled", "not-flagged", or "disabled" (got ${JSON.stringify(row?.switchState)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-dir>");
    process.exit(2);
  }
  const res = checkIntake(dir);
  console.log(JSON.stringify(res, null, 2));
  if (res.status !== "PASS") process.exit(1);
}
```

## fixtures/good-pack.json (synthetic)

```json
{
 "packId": "example-20-pack",
 "status": "VALID",
 "gitSha": "example-git-sha",
 "liveSha": "example-live-sha",
 "synthetic": true,
 "note": "Synthetic worked example for engine tests and onboarding. Not a measurement of any game; replace every value with data from your own evidence pack.",
 "profile": {
  "maxCaptureOverheadMs": 1.5,
  "minCaptureFrames": 60,
  "streamResolutions": [
   "1920x1080",
   "1280x720"
  ],
  "shareTag": "from=",
  "minStreamDelayMs": 120000,
  "cases": {
   "partnerFeeds": [
    {
     "id": "public",
     "feed": "public"
    },
    {
     "id": "partner",
     "feed": "partner"
    }
   ],
   "capturePairs": [
    {
     "id": "desktop",
     "device": "desktop"
    }
   ],
   "shippedClaims": [
    {
     "id": "replay",
     "claim": "replay",
     "commit": "sample-change-replay",
     "switchState": "enabled"
    },
    {
     "id": "overlay",
     "claim": "overlay",
     "commit": "sample-change-overlay",
     "switchState": "enabled"
    },
    {
     "id": "audio-mix",
     "claim": "audio-mix",
     "commit": "sample-change-audio",
     "switchState": "not-flagged"
    },
    {
     "id": "save-fix",
     "claim": "save-fix",
     "commit": "sample-change-save",
     "switchState": "not-flagged"
    }
   ]
  }
 },
 "artifacts": [
  {
   "id": "art-recording",
   "kind": "capture",
   "path": "captures/recording.json",
   "sha256": null
  },
  {
   "id": "art-captureCost",
   "kind": "trace",
   "path": "traces/captureCost.json",
   "sha256": null
  },
  {
   "id": "art-spectatorPolicy",
   "kind": "capture",
   "path": "captures/spectatorPolicy.json",
   "sha256": null
  },
  {
   "id": "art-spectatorRead",
   "kind": "capture",
   "path": "captures/spectatorRead.json",
   "sha256": null
  },
  {
   "id": "art-streamerMode",
   "kind": "capture",
   "path": "captures/streamerMode.json",
   "sha256": null
  },
  {
   "id": "art-links",
   "kind": "trace",
   "path": "traces/links.json",
   "sha256": null
  },
  {
   "id": "art-notes",
   "kind": "static",
   "path": "static/notes.json",
   "sha256": null
  },
  {
   "id": "art-creatorLog",
   "kind": "static",
   "path": "static/creatorLog.json",
   "sha256": null
  },
  {
   "id": "art-claims",
   "kind": "static",
   "path": "static/claims.json",
   "sha256": null
  },
  {
   "id": "art-fairness",
   "kind": "trace",
   "path": "traces/fairness.json",
   "sha256": null
  },
  {
   "id": "art-spectatorLinks",
   "kind": "capture",
   "path": "captures/spectatorLinks.json",
   "sha256": null
  },
  {
   "id": "sample-partnerFeeds-public",
   "kind": "capture",
   "path": "receipts/partnerFeeds/public.json",
   "sha256": null
  },
  {
   "id": "sample-partnerFeeds-partner",
   "kind": "capture",
   "path": "receipts/partnerFeeds/partner.json",
   "sha256": null
  },
  {
   "id": "sample-capturePairs-desktop",
   "kind": "trace",
   "path": "receipts/capturePairs/desktop.json",
   "sha256": null
  },
  {
   "id": "sample-shippedClaims-replay",
   "kind": "static",
   "path": "receipts/shippedClaims/replay.json",
   "sha256": null
  },
  {
   "id": "sample-shippedClaims-overlay",
   "kind": "static",
   "path": "receipts/shippedClaims/overlay.json",
   "sha256": null
  },
  {
   "id": "sample-shippedClaims-audio-mix",
   "kind": "static",
   "path": "receipts/shippedClaims/audio-mix.json",
   "sha256": null
  },
  {
   "id": "sample-shippedClaims-save-fix",
   "kind": "static",
   "path": "receipts/shippedClaims/save-fix.json",
   "sha256": null
  },
  {
   "id": "claim-capture-replay",
   "kind": "capture",
   "path": "captures/claim-replay.json",
   "sha256": null
  },
  {
   "id": "claim-capture-overlay",
   "kind": "capture",
   "path": "captures/claim-overlay.json",
   "sha256": null
  },
  {
   "id": "claim-capture-audio-mix",
   "kind": "capture",
   "path": "captures/claim-audio-mix.json",
   "sha256": null
  },
  {
   "id": "claim-capture-save-fix",
   "kind": "capture",
   "path": "captures/claim-save-fix.json",
   "sha256": null
  }
 ],
 "metrics": {
  "recording": {
   "artifact": "art-recording",
   "replayed": true,
   "exported": true,
   "soundOk": true,
   "attributionOk": true,
   "measuredCases": 1
  },
  "captureCost": {
   "artifact": "art-captureCost",
   "note": "Synthetic 60-frame paired replay slice for compact fixture readability. Real captures should set profile.minCaptureFrames to 30 to 60 seconds of the same replay (for example 1800 to 3600 frames at 60 Hz), capture off vs on.",
   "frameMsOff": [
    7.6,
    7.6,
    7.6,
    7.6,
    7.7,
    7.7,
    7.7,
    7.7,
    7.8,
    7.8,
    7.8,
    7.8,
    7.9,
    7.9,
    7.9,
    7.9,
    8,
    8,
    8,
    8,
    8.1,
    8.1,
    8.1,
    8.1,
    8.2,
    8.2,
    8.2,
    8.2,
    8.3,
    8.3,
    8.3,
    8.3,
    8.4,
    8.4,
    8.4,
    8.4,
    8.5,
    8.5,
    8.5,
    8.5,
    8.6,
    8.6,
    8.6,
    8.6,
    8.7,
    8.7,
    8.7,
    8.7,
    8.8,
    8.8,
    8.8,
    8.8,
    8.9,
    8.9,
    8.9,
    8.9,
    9,
    9.1,
    9.2,
    9.3
   ],
   "frameMsOn": [
    8.5,
    8.5,
    8.5,
    8.5,
    8.6,
    8.6,
    8.6,
    8.6,
    8.7,
    8.7,
    8.7,
    8.7,
    8.8,
    8.8,
    8.8,
    8.8,
    8.9,
    8.9,
    8.9,
    8.9,
    9,
    9,
    9,
    9,
    9.1,
    9.1,
    9.1,
    9.1,
    9.2,
    9.2,
    9.2,
    9.2,
    9.3,
    9.3,
    9.3,
    9.3,
    9.4,
    9.4,
    9.4,
    9.4,
    9.5,
    9.5,
    9.5,
    9.5,
    9.6,
    9.6,
    9.6,
    9.6,
    9.7,
    9.7,
    9.7,
    9.7,
    9.8,
    9.8,
    9.8,
    9.8,
    9.9,
    10,
    10.1,
    10.2
   ]
  },
  "spectatorPolicy": {
   "artifact": "art-spectatorPolicy",
   "policyViolations": 0,
   "measuredCases": 1
  },
  "spectatorRead": {
   "artifact": "art-spectatorRead",
   "resolutionsChecked": [
    "1920x1080",
    "1280x720"
   ],
   "unreadable": 0
  },
  "streamerMode": {
   "artifact": "art-streamerMode",
   "namesLeaked": 0,
   "sensitiveLeaked": 0,
   "measuredCases": 1
  },
  "links": {
   "artifact": "art-links",
   "links": [
    "https://example.game/?from=clip",
    "https://example.game/?from=share"
   ],
   "resolved": 2
  },
  "notes": {
   "artifact": "art-notes",
   "lines": 4,
   "mappedToCommits": 4
  },
  "claims": {
   "artifact": "art-claims",
   "claims": 4,
   "matchingCode": 4
  },
  "fairness": {
   "artifact": "art-fairness",
   "creatorFeatureOutcomeEffects": 0,
   "measuredCases": 1
  },
  "spectatorLinks": {
   "artifact": "art-spectatorLinks",
   "tested": 5,
   "openedIntendedView": 5,
   "failedToOpen": 0,
   "respectsDelay": true
  },
  "creatorLog": {
   "artifact": "art-creatorLog",
   "choices": [
    {
     "observedOn": "synthetic-observation-1",
     "sourceRef": "local-source-note-1",
     "reason": "recent genre coverage matching core loop (free key offer)",
     "sourceOpened": true,
     "reviewed": true,
     "disclosureRequired": true,
     "disclosureMissing": false
    },
    {
     "observedOn": "synthetic-observation-2",
     "sourceRef": "local-source-note-2",
     "reason": "long-form strategy campaign audience (press kit only, no key or payment)",
     "sourceOpened": true,
     "reviewed": true,
     "disclosureRequired": false,
     "disclosureMissing": false
    }
   ],
   "brandSafetyChecked": 2,
   "outreachAutoSent": 0
  }
 },
 "receipts": {
  "partnerFeeds": [
   {
    "id": "public",
    "liveSha": "example-live-sha",
    "artifact": "sample-partnerFeeds-public",
    "feed": "public",
    "delayMs": 150000,
    "restrictedFields": 0,
    "opened": true
   },
   {
    "id": "partner",
    "liveSha": "example-live-sha",
    "artifact": "sample-partnerFeeds-partner",
    "feed": "partner",
    "delayMs": 180000,
    "restrictedFields": 0,
    "opened": true
   }
  ],
  "capturePairs": [
   {
    "id": "desktop",
    "liveSha": "example-live-sha",
    "artifact": "sample-capturePairs-desktop",
    "device": "desktop",
    "replayOn": "route",
    "replayOff": "route",
    "ticksOn": 120,
    "ticksOff": 120,
    "onP95Ms": 9.9,
    "offP95Ms": 9,
    "offArtifact": "art-captureCost"
   }
  ],
  "shippedClaims": [
   {
    "id": "replay",
    "liveSha": "example-live-sha",
    "artifact": "sample-shippedClaims-replay",
    "claim": "replay",
    "commit": "sample-change-replay",
    "inRange": true,
    "switchState": "enabled",
    "buildReceipt": "claim-capture-replay"
   },
   {
    "id": "overlay",
    "liveSha": "example-live-sha",
    "artifact": "sample-shippedClaims-overlay",
    "claim": "overlay",
    "commit": "sample-change-overlay",
    "inRange": true,
    "switchState": "enabled",
    "buildReceipt": "claim-capture-overlay"
   },
   {
    "id": "audio-mix",
    "liveSha": "example-live-sha",
    "artifact": "sample-shippedClaims-audio-mix",
    "claim": "audio-mix",
    "commit": "sample-change-audio",
    "inRange": true,
    "switchState": "not-flagged",
    "buildReceipt": "claim-capture-audio-mix"
   },
   {
    "id": "save-fix",
    "liveSha": "example-live-sha",
    "artifact": "sample-shippedClaims-save-fix",
    "claim": "save-fix",
    "commit": "sample-change-save",
    "inRange": true,
    "switchState": "not-flagged",
    "buildReceipt": "claim-capture-save-fix"
   }
  ]
 }
}
```

## engine/team-memory.mjs

```js
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

## engine/write-pack.mjs

```js
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```
