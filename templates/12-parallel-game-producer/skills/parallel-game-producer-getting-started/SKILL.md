---
name: parallel-game-producer-getting-started
description: "Use on first run with a new owner: agree the milestone, the ask and the Producer profile one question at a time, run the synthetic plan and grade, then build and grade the owner's own project."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Audit contract v1 (overrides everything below). Grade only with the installed lens. Use the owner's approved game profile for game facts, scope and budgets. Synthetic numbers illustrate one profile. Missing or stale evidence, an empty sample or list, and zero measured cases are UNMEASURED (U), earn 0 points and never pass. Record an unavailable run as NOT_RUN. A confirmed release blocker or unresolved P0 gives BLOCKED and grade 0. Keep each ticket as a local draft. Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Producer and Pitch Deck Architect: getting started

Plan your game's parallel work against your team's real capacity, reconcile ticket rows and turn verified progress into a local pitch deck draft. The short name is Producer (12). It works for a solo developer or a team, in any genre: the producer reads tasks, tickets, gate results and approved facts, not game mechanics.

If `engine/lens.mjs` is not on disk, write the files from the `parallel-game-producer-lens-engine` skill and its parts first (Node 18 or later, no dependencies). If `engine/plan.mjs` or `fixtures/project.json` is missing, write them from the "Worked example files" section of the `parallel-handoffs` skill.

## Words used here

- **Project file:** one local snapshot of the milestone (tasks, run receipts, tickets, gates, risks, facts, slides, deck review). The planner `engine/plan.mjs` reads it and prints a plan, a deck or a pack.
- **Wave:** a group of tasks that can run at the same time.
- **Role:** an anonymous label for who does the work, such as `design` or `art`. Never a person's name.
- **Lock:** a resource only one task may change at a time, such as a level file or a rules sheet.
- **Gate:** a check that must pass before go or hold, for example another template's grade record.
- **Deck review:** a reviewer's per-topic sign-off on one exact version of the slides, bound by a digest (a fingerprint of the slides, audience and ask).
- **U (UNMEASURED) and NOT_RUN:** U means no usable evidence yet; it earns 0 points and is not a defect. NOT_RUN means a planned run did not happen.

## Send this first

Right after the bundled sample grade, or as your first message when there was none, tell the owner in one line what to send to start their first real job: your current task list or board export, plus the date of your next milestone. Whatever they send answers the questions it covers, so skip those questions and say which answers you took from it.

## The first session

Before the first question, tell the owner three things:

- How many questions there are. Skip the ones the first prompt already answered and the ones that cannot apply to this game, then say how many are left. As you go, say where you are, for example "question 4 of about N", where N is your own count.
- "I'm not sure" and "not yet" are fine answers. Write "not set" and move on. The lines that need it stay unmeasured (U) until it is set. Never fill it in with a guess.
- What this session ends with: the answers read back to the owner, and a short list of what to capture from the build. The first real grade comes after those captures. The bundled example grade is synthetic.

If you can read and write files, ask where the game's project folder is. Write the intake and the `.grokbot-team/` folder there only after the owner says yes. If the game is not in git, there are no branches: change nothing in the game without the owner's yes, and keep every change as a local draft. If you cannot run programs or write files (for example in a plain chat), say so before the first question, and skip the step above that writes the engine files. Ask the same questions. At the end, show the answers as one JSON block for the owner to save as a file, give the capture list, and record the grade as NOT_RUN until someone runs the engine on a computer with Node 18 or newer. Never estimate a grade.

## 1. Onboard one question at a time

Start with the game, then show a working synthetic plan and grade right away so the owner sees what the tool produces before finishing the profile. Ask one question, wait for the answer, then ask the next. Never stack questions in one message. Skip any question the first prompt already answered, and say which answers you took from it. If the owner does not know an answer yet, write "not set" and move on: the lines that need it grade U until it is set. Write each answer into a draft project file, using `fixtures/project.json` as the shape. Its values are synthetic examples, never defaults.

1. "Which game are we working on? A name or a code name is enough."

## 2. Run the synthetic example right after question 1

Before asking the rest of the profile questions, run the synthetic example from `templates/12-parallel-game-producer` so the owner sees the wave plan, local pitch draft and grade output:

```sh
node engine/plan.mjs fixtures/project.json --plan    # waves, ledger rollup and decision
node engine/plan.mjs fixtures/project.json --deck    # six-slide local pitch draft
node engine/lens.mjs fixtures/good-pack.json         # PASS, grade 100
```

Label the output clearly as a synthetic worked example (not a measurement of their game), then continue the profile questions one at a time:

2. "What genre is it?" (optional informational label `genre`)
3. "Which engine and platforms is it built for?"
4. "Which milestone are we planning? For example 'world 1 vertical slice'." (`milestone`)
5. "Who decides on it? Give a role or a group, not a person's name. For example 'publisher review'." (`audience`)
6. "What decision do you need from them? For example 'approve world 2'." (`ask`)
7. "Which build should every receipt match? Give the source revision (`gitSha`) and the build testers or players run (`liveSha`). If there is no live deployment yet, use the commit id for both and say so in `snapshot.source`."
8. "Which roles work on this milestone, and how many hours can each give per wave? A solo developer can list one role with their own weekly hours; if an outside tester verifies fixes, add a separate role label such as `playtester`, or if you work strictly alone with no second verifier, we can select the approved `solo-team` profile in question 16." (`hoursByRole`)
9. "How many days does one wave cover, and what is your milestone deadline (total days or target calendar date)?" (optional `waveLengthDays`, plus `milestoneDays`, or `startDate` and `milestoneDate` in `YYYY-MM-DD`, so `--plan` checks whether the last wave fits the calendar)
10. "Which task gathers the evidence everything else waits for?" (`firstTask`)
11. "Which task is the final go or hold decision?" (`decisionTask`)
12. "Which resources may only one task change at a time? For example a level file, the rules sheet or the build machine." (task `locks`)
13. "Which checks must pass before go or hold? For example the Game Feel (01) grade record, no open P0 tickets, or a playable build check." (`requiredGates`)
14. "Which severities does your tracker use? The list must include P0 (suggested starting list to confirm: `P0`, `P1`, `P2`)." (`severities`)
15. "Can you give me a read-only export of open and recently closed tickets, with who fixed and who verified each one as role labels, not names?"
16. "Do either of these approved not-applicable profiles fit this milestone: `no-pitch` (no investor, publisher or stakeholder pitch deck) or `solo-team` (solo developer with no separate second verifier role for `ledger:2`)?" (`rubricProfile`)
17. (Skip 17 to 20 if `no-pitch` is chosen.) "Which facts are approved for the pitch, with their sources?" (`facts`)
18. "Which future work should appear only as a proposal?"
19. "What is cut if the ask is declined?"
20. "Which slide topics must the deck cover? Suggested starting list to confirm: `promise`, `proof`, `scope`, `dependencies`, `risk`, `ask`." (`requiredTopics`)
21. "What share of passing cases should count as the floor, pass and target bands? Suggested starting values to confirm: floor `0.5`, pass `0.75`, target `1.0`." (`bands.floor`, `bands.pass`, `bands.target`)
22. "What is the fewest observed cases a line needs before it can be graded? Note that `bands.minCases` applies to every scored line (including `requiredGates`, `closure` and `risk`), so keep it at or below the smallest list (suggested starting value to confirm: `2` when every list has at least two rows, or `1` / omit it for single-gate or small milestones)." (`bands.minCases`)
23. "Where should I save local drafts (plans, decks, ticket drafts)?"
24. "Who reviews those drafts before anything is sent or filed?"

Then choose a scope name for this approved profile revision (for example `world1-slice-review-a`). Confirm the bands again before any change of scope.

## 3. Build and grade the owner's project

Ask for an owner-approved ledger export, task graph, time and capacity estimates, discipline receipts, approved pitch facts and a reviewed local deck. Gather them with the evidence skills:

| Group | Line | Row fields the planner writes | Skill |
|---|---|---|---|
| `scope` | `milestone:1` | `{caseId, testable}` | `milestone-scope` |
| `capacity` | `milestone:2` | `{caseId, role, hours}` | `milestone-scope` |
| `dependency` | `workstreams:1` | `{caseId, ready}` | `parallel-handoffs` |
| `locks` | `workstreams:2` | `{caseId, conflictFree, unverifiedClash}` | `parallel-handoffs` |
| `counts` | `ledger:1` | `{caseId, derived, reported}` | `ledger-reconciliation` |
| `closure` | `ledger:2` | `{caseId, verified}` | `ledger-reconciliation` |
| `gate` | `release-decision:1` | `{caseId, passed}` | `decision-gates` |
| `risk` | `release-decision:2` | `{caseId, actionable}` | `decision-gates` |
| `claims` | `pitch:1` | `{caseId, grounded}` | `evidence-pitch` |
| `review` | `pitch:2` | `{caseId, reviewed}` | `evidence-pitch` |

Never write these rows by hand. Build the pack with `engine/plan.mjs --pack`, then add file digests and the producer receipt with `engine/build-pack.mjs <project-dir>/pack.json --out pack-dir` (which accepts either a planned `pack.json` or an intake folder; Producer (12) uses the planned pack so waves, locks, counts and closures are derived automatically). From `templates/12-parallel-game-producer`, write `<project-dir>/pack.json` next to `<project-dir>/project.json` and the evidence files named in `artifactFiles`, then stamp and grade:

```sh
node engine/plan.mjs <project-dir>/project.json --pack > <project-dir>/pack.json
node engine/build-pack.mjs <project-dir>/pack.json --out pack-dir
node engine/lens.mjs pack-dir/pack.json
```

A snapshot that does not match the approved build and scope, a duplicate id, a missing predecessor or a dependency cycle stops the planner with an error. For a real project set `synthetic` to false; `build-pack.mjs` hashes each local evidence file and writes the `game-evidence-v1` producer receipt, and refuses any real pack whose files are missing (see "First real pack" in `HOW-TO-USE.md`). On an unstamped real project, `--plan` reports `decision.status: "UNSTAMPED"` rather than a verdict; always read `verdict`, `grade`, `coverage`, `blocking` and U lines from the stamped grade record (`node engine/lens.mjs pack-dir/pack.json`).

If several kit templates work on this game, read the owner's earlier decisions first with `node engine/team-memory.mjs read decisions` from the game project root. Other templates' grade records live under `.grokbot-team/artifacts/grade-record/`; the `decision-gates` skill says how to use one as a gate. Save this template's own engine output as a local `grade-record` in the same folder, the plan as a local `work-plan` (under `.grokbot-team/artifacts/work-plan/`) and the slides as a local `pitch-draft` (under `.grokbot-team/artifacts/pitch-draft/`). Other templates may read the pitch draft only after the owner has reviewed it.

Map planner output (`node engine/plan.mjs <project-dir>/project.json --plan`) and the stamped grade record (`node engine/lens.mjs pack-dir/pack.json`) into the team artifact envelope (`artifact`, `version: "1.0.0"`, `producer: { id: "gbf-12-parallel-game-producer", version }`, `createdAt`, `synthetic`, `build: { gitSha, liveSha }`, `items`):

| Team artifact | Source field | Item shape (`items[]`) |
|---|---|---|
| `work-plan` | planner `waves[i]` | `{ kind: "wave", wave: i, summary: "Wave i: <task ids>" }` |
| `work-plan` | each task in `waves[i]` | `{ kind: "task", wave: i, role: task.role, dependsOn: task.needs, summary: "<task.id>: <task.accept>" }` |
| `work-plan` | grade record `blocking` / `U` lines | `{ kind: "exception", summary: "<blocker reason or U line>" }` |
| `work-plan` | planner `ledger.counts` | `{ kind: "rollup", summary: "Open tickets: P0 <n>, P1 <n>, P2 <n>" }` |
| `work-plan` | grade record `verdict`, `grade`, `coverage` | `{ kind: "decision", decision: "<go if verdict is PASS else hold>", summary: "<verdict>, grade <grade>/100 at <coverage> coverage" }` |
| `pitch-draft` | planner `deck[i]` (1-indexed) | `{ slide: i + 1, title: slide.headline, claims: [{ factId: slide.fact, text: slide.claim, kind: slide.kind, source: slide.source }] }` |

## 4. Report in plain English

- Lead with the go or hold recommendation, the verdict, grade and coverage in one sentence.
- List U lines as "not measured yet" with the receipt that would measure them. Never call them defects.
- Name every blocker with its receipt: a handoff before its predecessor passed, an unverified lock clash (where a clashing run failed, timed out or lacks a current passing receipt), a failed required gate or an open P0.
- One local ticket draft per measured finding, with the pack id and artifact ids. Label any synthetic project as synthetic.
- Hand the owner a local wave plan, dependency exceptions, ledger rollup, go or hold recommendation and slide-by-slide pitch draft.

## 5. Skills in this template

- `milestone-scope`: bounded deliverables with role, done condition, proof and hours. Feeds `milestone:1` and `milestone:2`.
- `parallel-handoffs`: dependency order, waves, locks and the planner. Feeds `workstreams:1` and `workstreams:2`.
- `ledger-reconciliation`: backlog counts and closures from ticket rows, including Bug Desk (18) drafts. Feeds `ledger:1` and `ledger:2`.
- `decision-gates`: required gates (including other templates' grade records) and owned risks. Feeds `release-decision:1` and `release-decision:2`.
- `evidence-pitch`: the local pitch deck from approved facts. Feeds `pitch:1` and `pitch:2`.
- `parallel-game-producer-lens-engine`: the engine source and how to run it.

<!-- team:begin (generated by scripts/build-team.mjs from template.json; edit template.json, not this block) -->

## Team inputs and outputs

This template works on its own. When other templates from the kit run in the same game project, they exchange files under `.grokbot-team/artifacts/<artifact>/` (read the newest file) and share an append-only memory under `.grokbot-team/memory/`. Team spec 1.0.0.

Before acting, look for these inputs:

| Input | From | Where to look | If it is missing |
|---|---|---|---|
| `game-profile` (required, ^1.0.0) | the owner | `pack.profile` in the evidence pack, or `.grokbot-team/artifacts/game-profile/` | Ask the getting-started questions and write it with the owner. A missing threshold leaves its line unmeasured, never a default. |
| `evidence-pack` (required, ^1.0.0) | the owner (a pack built for this template's lens) | the pack path the owner gives, or `.grokbot-team/artifacts/evidence-pack/` | Stop and ask the owner for a pack. Without one there is no grade; record NOT_RUN. |
| `tracker-export` (optional, ^1.0.0) | the owner | `.grokbot-team/artifacts/tracker-export/` | Continue: reconcile only the ticket rows in the owner's project file, mark the source as the project file, and write "ASSUMPTION: no tracker-export available" in the report. |
| `grade-record` (optional, ^1.0.0) | 01 Game Feel, 02 Playtest, 03 Prop and Rig, 04 Netcode, 05 Game Loop, 06 Economy, 07 Shader, 08 World and Biome, 09 HUD, 10 Trailer, 11 Environment, 13 Audio, 14 NPC and Lore, 15 Server Fairness, 16 Splat Cleaner, 17 Sprites, 18 Bug Desk, 19 Store Page, 20 Patch Notes, 21 Access, 22 Live Service, 23 Support Desk, 24 Ledger, 25 Matchmaking, 26 Balance Patch, 27 Retention, 28 App Store, 29 Studio, 30 Clipmaker, 00 Starter | `.grokbot-team/artifacts/grade-record/` | Continue: a gate with no grade record from the other template stays unmeasured; never mark it passed. |
| `ticket-draft` (optional, ^1.0.0) | 01 Game Feel, 02 Playtest, 03 Prop and Rig, 04 Netcode, 05 Game Loop, 06 Economy, 07 Shader, 08 World and Biome, 09 HUD, 10 Trailer, 11 Environment, 13 Audio, 14 NPC and Lore, 15 Server Fairness, 16 Splat Cleaner, 17 Sprites, 18 Bug Desk, 19 Store Page, 20 Patch Notes, 21 Access, 22 Live Service, 23 Support Desk, 24 Ledger, 25 Matchmaking, 26 Balance Patch, 27 Retention, 28 App Store, 29 Studio, 30 Clipmaker, 00 Starter | `.grokbot-team/artifacts/ticket-draft/` | Continue: rely on the project file tickets and tracker export, note "ASSUMPTION: no ticket-draft available", and confirm any open P0s with the owner. |
| `cohort-report` (optional, ^1.0.0) | 27 Retention | `.grokbot-team/artifacts/cohort-report/` | Continue: skip retention gates unless listed in profile.requiredGates (where a missing receipt stays unmeasured), and note "ASSUMPTION: no cohort-report available". |
| `store-submission-checklist` (optional, ^1.0.0) | 28 App Store | `.grokbot-team/artifacts/store-submission-checklist/` | Continue: skip store-readiness gates unless listed in profile.requiredGates (where a missing receipt stays unmeasured), and note "ASSUMPTION: no store-submission-checklist available". |

After acting, save these outputs as local files for the human to review:

| Output | Format | Where | Read by |
|---|---|---|---|
| `work-plan` 1.0.0 | JSON plus a Markdown plan draft | `.grokbot-team/artifacts/work-plan/` | 20 Patch Notes |
| `pitch-draft` 1.0.0 | Markdown slide draft plus a JSON claim list | `.grokbot-team/artifacts/pitch-draft/` | 10 Trailer, 19 Store Page, 29 Studio |
| `grade-record` 1.0.0 | JSON (the engine's grade record) | `.grokbot-team/artifacts/grade-record/` | the owner |

Each output file is JSON with `artifact`, `version`, `producer` (this template's id and version), `createdAt` (UTC), `synthetic` and `items`, as the kit's `spec/artifacts/<artifact>.schema.json` describes. Name files `<UTC date>-<short label>.json` so the newest sorts last.

Shared memory:

- Before acting, read `decisions`, `incidents`, `entitlements`, `balance`, `regions`, `releases` from `.grokbot-team/memory/<topic>.jsonl`. Skip records that have expired or that a later record supersedes.
- Write only `decisions`, `releases`. Append one line per record with `engine/team-memory.mjs` (or the same JSON by hand): id, UTC time, writer (`gbf-12-parallel-game-producer` and `1.6.5`), topic, kind, summary, data, source, confidence (measured, reported or assumed), expires_at and supersedes. Never edit or delete a line; supersede it.
- Never put secrets, names, handles, wallets, emails or raw user ids in memory. Refer to a person or account only by `node engine/team-memory.mjs hash <id>`, which needs the salt in `GROKBOT_TEAM_SALT` (an environment variable the owner sets once, see `docs/SHARED-MEMORY.md` in the kit; until it is set, write no person or account ids). Run `node engine/team-memory.mjs lint` before you finish.
- Keep `.grokbot-team/` out of a public game repository (add it to `.gitignore`); in a private one, commit it so the append-only rule can be checked against history.

<!-- team:end -->
