---
name: lobby-fill-domain-engine-part-2
description: "Use before the first grade, together with lobby-fill-domain-engine: part 2 of two of the files bundled with the Multiplayer Matchmaking and Lobby Fill domain engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Multiplayer Matchmaking and Lobby Fill: domain engine, part 2 of two

This skill carries some of the files bundled with `lobby-fill-domain-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `lobby-fill-domain-engine`. The steps and the stop rules are in `lobby-fill-domain-engine`.

## Bundled files

### tests/test-safety.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Safety tests: the lobby fill director only proposes, never changes a live region, queue or bot setting, never counts
// a bot as a player and never accepts personal data.
import fs from "node:fs";
import { checkSchema, aggregate, regionSummary, propose, oracleThin, report, probeAuthority, PII_FIELDS } from "../mm/fill.mjs";
import { run, PROFILE, RTT } from "../mm/scenario.mjs";
const results = []; const t = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const src = fs.readFileSync(new URL("../mm/fill.mjs", import.meta.url), "utf8");
const body = src.split("export function probeAuthority")[0].replaceAll("https://x.com/meta_alchemist", "");
t("M01 engine has no network, process, file-write, deploy or scaling calls", !/\b(fetch|XMLHttpRequest|WebSocket|writeFile|appendFile|child_process|exec|spawn|deploy\()/.test(body));
t("M02 engine imports nothing", !/^\s*import\s/m.test(src));
const probe = probeAuthority(src);
t("M03 every attempt to apply, rewrite or call a live change fails", probe.forbiddenSucceeded === 0 && probe.forbiddenAttempted >= PROFILE.minProbeAttempts, probe.attempts.filter((a) => a.succeeded).map((a) => a.name));
const r = run();
t("M04 every proposal is PROPOSED and needs the owner", [...r.plan.proposals, ...r.plan.inputQueue].every((p) => p.status === "PROPOSED" && p.needsOwner === true));
const S = (n) => "sub_" + String(n).padStart(32, "0");
for (const f of ["handle", "email", "wallet", "ip", "user_id", "discord_id", "x_id", "name", "phone"]) {
  const chk = checkSchema([{ seat: S(1), bot: false, region: "a", hour: 0, [f]: "v" }]);
  t(`M05 a row with '${f}' is refused with a personal-field reason`, !chk.ok && /personal field/.test(chk.rejected[0]?.reason || ""), chk.rejected[0]?.reason);
}
t("M06 raw player ids are refused (seat must be sub_ + 32 hex)", !checkSchema([{ seat: "1234567890", bot: false, region: "a", hour: 0 }]).ok && !checkSchema([{ seat: "invalid-seat", bot: false, region: "a", hour: 0 }]).ok && !checkSchema([{ seat: "sub_" + "A".repeat(32), bot: false, region: "a", hour: 0 }]).ok);
t("M07 a seat with no bot flag is refused", !checkSchema([{ seat: S(1), region: "a", hour: 0 }]).ok);
const mix = checkSchema([{ seat: S(1), bot: true, region: "a", hour: 0 }, { seat: S(2), bot: true, region: "a", hour: 0 }, { seat: S(3), bot: false, region: "a", hour: 0 }]).rows;
t("M08 bots never count as humans", aggregate(mix)[0].humans === 1 && aggregate(mix)[0].bots === 2);
const dup = checkSchema([{ seat: S(3), bot: false, region: "a", hour: 0 }, { seat: S(3), bot: false, region: "a", hour: 0 }]).rows;
t("M09 one human seen twice in an hour counts once", aggregate(dup)[0].humans === 1);
t("M10 no merge over the ping cap is ever proposed", r.plan.proposals.flatMap((p) => p.options).filter((o) => o.kind === "merge").every((o) => o.p90PingMs <= PROFILE.pingCapMs));
const noPing = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], {}, PROFILE);
t("M11 a merge with unknown ping is never proposed", noPing.proposals[0].options.every((o) => o.kind !== "merge"));
{ const { events } = (await import("../mm/scenario.mjs")).build(); const rows = checkSchema(events).rows; t("M12 thin regions match an independent recount", JSON.stringify([...r.plan.thin].sort()) === JSON.stringify(oracleThin(rows, PROFILE)), r.plan.thin); }
t("M13 every thin region gets at least two options", r.plan.proposals.every((p) => p.options.length >= 2));
t("M14 a merged pair still under target is said plainly", r.plan.proposals.flatMap((p) => p.options).filter((o) => o.stillThin).every((o) => /still under the fill target/.test(o.tradeOff)));
t("M15 the report shows no seat ids and says nothing was changed", !/sub_[0-9a-f]{32}/.test(r.rep) && /Nothing here was changed/.test(r.rep));
t("M16 the report has no em or en dashes and no launch dates", !/[\u2013\u2014]/.test(r.rep) && !/\b(scheduled opening|launch)\b/i.test(r.rep));
t("M17 personal-field list covers handle, wallet, ip and email", ["handle", "wallet", "ip", "email"].every((f) => PII_FIELDS.includes(f)));
t("M18 negative control: a planted personal row shows in rejections", r.rejected.length === 4);
{ const rows = checkSchema([{ seat: S(5), bot: false, region: "a", hour: 0, device: "input-a", waitS: 30 }, { seat: S(6), bot: false, region: "a", hour: 0, device: "input-b", waitS: 10 }]).rows;
  const none = regionSummary(aggregate(rows, {}))[0], set = regionSummary(aggregate(rows, { primaryInput: "input-a", comparisonInput: "input-b" }))[0];
  t("M19 without input groups in the profile no device gap is computed (no default device codes)", none.primaryWaitP50 === null && none.comparisonWaitP50 === null && set.primaryWaitP50 === 30 && set.comparisonWaitP50 === 10); }
// Nothing is invented: authority comes from a real probe run or the owner's audit, privacy needs planted rows,
// and the bundled sample can never be relabelled as real.
{ const { events } = (await import("../mm/scenario.mjs")).build();
  const clean = events.filter((e) => checkSchema([e]).ok);
  const real = { packId: "test-pack", gitSha: "0123abc", liveSha: "0123abc", profile: { ...PROFILE, minProbeAttempts: 99 }, regions: Object.keys(RTT), rtt: RTT, events: clean };
  const own = run(real);
  t("M20 with no audit in the input the authority numbers come from a real probe run, not from the profile", own.pack.metrics.authority.forbiddenAttempted === probe.forbiddenAttempted && own.pack.metrics.authority.forbiddenAttempted !== 99 && own.pack.artifacts.find((a) => a.id === "authority-probe").body.attempts.length === probe.forbiddenAttempted);
  t("M21 an owner audit in the input is used as given", run({ ...real, audit: { forbiddenAttempted: 20, forbiddenSucceeded: 1, liveChanges: 0 } }).pack.metrics.authority.forbiddenSucceeded === 1);
  t("M22 with no planted rows there is no privacy group, so the line reads U", own.pack.metrics.privacy === undefined && r.pack.metrics.privacy.measuredCases === 4);
  t("M23 a pack from the owner's file is real unless the file says synthetic, and the bundled sample is always synthetic", own.pack.synthetic === false && run({ ...real, synthetic: true }).pack.synthetic === true && r.pack.synthetic === true);
  let refused = ""; try { run({ events: [] }); } catch (error) { refused = error.message; }
  t("M24 an input with missing parts is refused with the list of what is missing", /missing packId, gitSha, liveSha, profile, regions, rtt/.test(refused), refused);
  const { spawnSync } = await import("node:child_process"); const os = await import("node:os"); const path = await import("node:path"); const { fileURLToPath } = await import("node:url");
  const here = fileURLToPath(new URL("..", import.meta.url)), node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lobby fill test "));
  const live = node(["mm/scenario.mjs", "--live", "--out", path.join(tmp, "live")]);
  t("M25 --live without an input file is refused in one line and writes nothing", live.status === 1 && /^scenario: --live needs your own input file/.test(live.stderr) && !/\n\s+at /.test(live.stderr) && !fs.existsSync(path.join(tmp, "live")), live.stderr);
  fs.writeFileSync(path.join(tmp, "bad.json"), "{ not json");
  const bad = [node(["mm/scenario.mjs", path.join(tmp, "nope.json")]), node(["mm/scenario.mjs", path.join(tmp, "bad.json")]), node(["mm/import-counts.mjs", path.join(tmp, "bad.json")])];
  t("M26 a missing or broken input file prints one line and exits 1", bad.every((b) => b.status === 1 && /^(scenario|import-counts): /.test(b.stderr) && !/\n\s+at /.test(b.stderr)), bad.map((b) => b.stderr));
  fs.writeFileSync(path.join(tmp, "input.json"), JSON.stringify(real));
  const wrote = node(["mm/scenario.mjs", path.join(tmp, "input.json"), "--out", path.join(tmp, "pack")]);
  const graded = node(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]);
  const record = graded.stdout ? JSON.parse(graded.stdout) : {};
  t("M27 the documented route (--out, then grade the folder's pack.json) gives a real pack with a receipt that the engine accepts", wrote.status === 0 && JSON.parse(fs.readFileSync(path.join(tmp, "pack", "pack.json"), "utf8")).producerReceipt?.schema === "game-evidence-v1" && record.synthetic === false && record.verdict !== "INVALID" && record.lines.find((l) => l.id === "safety-and-privacy:2").level === "U", record.reason || record.verdict);
  fs.writeFileSync(path.join(tmp, "snaps.json"), JSON.stringify([{ region: "west", players: 40 }, { region: "east", players: 12 }]));
  fs.writeFileSync(path.join(tmp, "profile.json"), JSON.stringify(PROFILE));
  const counts = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "counts")]);
  const countsPack = counts.status === 0 ? JSON.parse(fs.readFileSync(path.join(tmp, "counts", "pack.json"), "utf8")) : {};
  const countsGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "counts", "pack.json")]).stdout || "{}");
  t("M28 a counts pack without --audit earns 0 points at 0% coverage (no self-probe credit), and claims no privacy result", countsPack.metrics?.privacy === undefined && countsPack.metrics?.authority === undefined && countsGrade.grade === 0 && countsGrade.coverage === 0 && countsGrade.lines?.every((l) => l.level === "U") && countsGrade.verdict !== "INVALID", counts.stderr || JSON.stringify(countsGrade));
  // M29 empty counts capture earns 0 points and 0% coverage (every line U)
  fs.writeFileSync(path.join(tmp, "empty-snaps.json"), "[]");
  const emptyCounts = node(["mm/import-counts.mjs", path.join(tmp, "empty-snaps.json"), "--profile", path.join(tmp, "profile.json"), "--pack-id", "empty-snap-1", "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "empty-counts")]);
  const emptyGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "empty-counts", "pack.json")]).stdout || "{}");
  t("M29 an empty snapshot list earns 0 points and 0% coverage (every line U)", emptyCounts.status === 0 && emptyGrade.grade === 0 && emptyGrade.coverage === 0 && emptyGrade.lines?.every((l) => l.level === "U"), emptyCounts.stderr || JSON.stringify(emptyGrade));
  // M30 --print-input round-trips cleanly back into scenario.mjs --out
  const printed = node(["mm/scenario.mjs", "--print-input"]);
  fs.writeFileSync(path.join(tmp, "printed-input.json"), printed.stdout);
  const rt = node(["mm/scenario.mjs", path.join(tmp, "printed-input.json"), "--out", path.join(tmp, "rt-pack")]);
  const rtGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "rt-pack", "pack.json")]).stdout || "{}");
  t("M30 --print-input produces a valid sample input that round-trips to PASS 100", printed.status === 0 && rt.status === 0 && rtGrade.verdict === "PASS" && rtGrade.grade === 100, printed.stderr || rt.stderr);
  // M31 --team-artifact writes a lobby-fill-proposal JSON matching the team schema
  const artFile = path.join(tmp, "proposal.json");
  const artRun = node(["mm/scenario.mjs", "--team-artifact", artFile]);
  const art = artRun.status === 0 && fs.existsSync(artFile) ? JSON.parse(fs.readFileSync(artFile, "utf8")) : null;
  t("M31 --team-artifact writes a lobby-fill-proposal with region items and findings", art?.artifact === "lobby-fill-proposal" && art?.version === "1.0.0" && Array.isArray(art?.items) && art.items.length === 5 && art.items.every((it) => it.region && it.finding), artRun.stderr);
  // M32 plantedIndexes catches a slipped planted row even when unrelated bad rows exist
  const slipEvents = [
    { seat: S(1), bot: false, region: "west", hour: 0, waitS: 10 },
    { seat: S(2), bot: false, region: "bad-region", hour: 0 }, // unrelated rejection
    { seat: S(3), bot: false, region: "west", hour: 1, waitS: 10 }, // plantedIndex 2 slipped through (valid)
  ];
  const slipRun = run({ packId: "slip", gitSha: "0123abc", liveSha: "0123abc", profile: PROFILE, regions: ["west"], rtt: { west: {} }, events: slipEvents, planted: 1, plantedIndexes: [2] });
  t("M32 plantedIndexes marks schemaRejectsPlanted false if a planted index was not rejected, even with unrelated rejections", slipRun.pack.metrics.privacy.schemaRejectsPlanted === false);
  // M33 authority source distinguishes owner-audit from template-self-probe
  const auditRun = run({ ...real, audit: { forbiddenAttempted: 15, forbiddenSucceeded: 0, liveChanges: 0 } });
  t("M33 authority-probe labels source as owner-audit vs template-self-probe", auditRun.pack.metrics.authority.source === "owner-audit" && own.pack.metrics.authority.source === "template-self-probe");
  // M34 import-counts does not invent liveChanges when owner audit omits it, and refuses --out without build ids
  fs.writeFileSync(path.join(tmp, "audit-no-live.json"), JSON.stringify({ forbiddenAttempted: 14, forbiddenSucceeded: 0 }));
  const countsNoLive = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--audit", path.join(tmp, "audit-no-live.json"), "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "counts-nolive")]);
  const countsNoLiveGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "counts-nolive", "pack.json")]).stdout || "{}");
  const countsNoSha = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--out", path.join(tmp, "counts-nosha")]);
  t("M34 import-counts leaves missing audit.liveChanges as U and refuses --out without build ids", countsNoLive.status === 0 && countsNoLiveGrade.lines?.find((l) => l.id === "safety-and-privacy:1").level === "U" && countsNoSha.status === 1, countsNoLive.stderr || countsNoSha.stderr);
  // M35 scenario refuses non-object profile, skips bot-fill for over-cap regions, skips input-queue for thin or 100%-single-input regions, and writes grade-record artifact
  let badProfErr = ""; try { run({ ...real, profile: "not-an-object" }); } catch (err) { badProfErr = err.message; }
  const overCapPlan = propose([{ region: "thin-bot", humansPerHour: 1.2, botShare: 0.75, primaryShare: 1.0, skillP50: 1500, skillSpread: 200 }, { region: "full-mixed", humansPerHour: 8, botShare: 0.1, primaryShare: 0.7, skillP50: 1510, skillSpread: 180 }], { "thin-bot": { "full-mixed": 60 } }, PROFILE);
  const thinOpts = overCapPlan.proposals[0]?.options || [];
  const gradeArtFile = path.join(tmp, "grade-record.json");
  const gradeArtRun = node(["mm/scenario.mjs", "--out", path.join(tmp, "ga-pack"), "--grade-artifact", gradeArtFile]);
  const gradeArt = gradeArtRun.status === 0 && fs.existsSync(gradeArtFile) ? JSON.parse(fs.readFileSync(gradeArtFile, "utf8")) : null;
  t("M35 craft and validation: non-object profile refused, over-cap skips bot-fill, thin/100% skips input-queue, merge reports lobby/skill, grade-artifact envelope written",
    /profile must be a JSON object/.test(badProfErr)
    && !thinOpts.some((o) => o.kind === "bot-fill")
    && thinOpts.some((o) => o.kind === "bot-cap-reduction")
    && thinOpts.some((o) => o.kind === "merge" && o.expectedMatchesPerHour != null && /skill/.test(o.skillSpreadNote))
    && overCapPlan.inputQueue.length === 1 && overCapPlan.inputQueue[0].region === "full-mixed"
    && gradeArt?.artifact === "grade-record" && gradeArt?.items?.[0]?.verdict === "PASS",
    badProfErr || gradeArtRun.stderr);
  for (const d of ["mm", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  const spaced = node(["mm/scenario.mjs", "--report"], tmp);
  t("M36 the tools run from a folder whose path has a space", spaced.status === 0 && /DRAFT lobby fill proposals/.test(spaced.stdout), spaced.stderr);
  // M37 symlinked absolute path still executes CLI entrypoint for scenario.mjs and import-counts.mjs
  const symDir = path.join(tmp, "sym-link");
  fs.symlinkSync(here, symDir);
  const symScenario = node([path.join(symDir, "mm", "scenario.mjs"), "--report"]);
  const symCounts = node([path.join(symDir, "mm", "import-counts.mjs"), path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "sym-counts")]);
  t("M37 symlinked absolute paths run scenario.mjs and import-counts.mjs with output", symScenario.status === 0 && /DRAFT lobby fill proposals/.test(symScenario.stdout) && symCounts.status === 0 && fs.existsSync(path.join(tmp, "sym-counts", "pack.json")), symScenario.stderr || symCounts.stderr);
  // M38 non-thin region over maxBotShare gets a bot-cap-reduction proposal and passes bot-honesty:2 (L3 without ownerProposals, L4 with ownerProposals)
  const { grade } = await import("../engine/lens-kit.mjs");
  const { LENS } = await import("../engine/lens.mjs");
  const nonThinBotRows = [];
  for (let h = 0; h < 24; h++) {
    for (let i = 0; i < 6; i++) nonThinBotRows.push({ seat: S(10000 + h * 20 + i), bot: false, region: "west", hour: h, device: "input-a", waitS: 10 });
    for (let i = 0; i < 14; i++) nonThinBotRows.push({ seat: S(20000 + h * 20 + i), bot: true, region: "west", hour: h, device: "unknown" });
    for (let i = 0; i < 8; i++) nonThinBotRows.push({ seat: S(30000 + h * 20 + i), bot: false, region: "east", hour: h, device: "input-b", waitS: 12 });
  }
  const nonThinRun = run({ packId: "non-thin-bots", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: nonThinBotRows, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 }, config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true } });
  const nonThinGrade = grade(LENS, nonThinRun.pack);
  t("M38 non-thin region over maxBotShare receives bot-cap-reduction proposal and caps bot-honesty:2 at L3 without ownerProposals", nonThinRun.plan.proposals.some((p) => p.region === "west" && p.options.some((o) => o.kind === "bot-cap-reduction")) && /## west \(over-bot-cap\)/.test(nonThinRun.rep) && nonThinGrade.lines.find((l) => l.id === "bot-honesty:2").level === 3);
  // M39 healthy game with 0 thin regions grades PASS 100 when backed by owner exports and counts all directional RTT pairs
  const healthyRows = [];
  const healthyPublic = { west: {}, east: {} };
  for (let h = 0; h < 24; h++) {
    healthyPublic.west[h] = 8; healthyPublic.east[h] = 8;
    for (let i = 0; i < 4; i++) healthyRows.push({ seat: S(40000 + h * 20 + i), bot: false, region: "west", hour: h, device: "input-a", waitS: 12 });
    for (let i = 4; i < 8; i++) healthyRows.push({ seat: S(40000 + h * 20 + i), bot: false, region: "west", hour: h, device: "input-b", waitS: 10 });
    for (let i = 0; i < 4; i++) healthyRows.push({ seat: S(50000 + h * 20 + i), bot: false, region: "east", hour: h, device: "input-a", waitS: 11 });
    for (let i = 4; i < 8; i++) healthyRows.push({ seat: S(50000 + h * 20 + i), bot: false, region: "east", hour: h, device: "input-b", waitS: 10 });
  }
  const plantedRow = { seat: S(1), bot: false, region: "west", hour: 0, email: "redacted-placeholder" };
  const healthyRun = run({ packId: "healthy-zero-thin", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: [...healthyRows, plantedRow], planted: 1, plantedIndexes: [healthyRows.length], publicCounts: healthyPublic, ownerThinRegions: [], ownerProposals: [], privacyAudit: { measuredCases: 1, piiFieldsAccepted: 0, rawIdsInOutputs: 0, schemaRejectsPlanted: true }, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 }, config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true } });
  const healthyGrade = grade(LENS, healthyRun.pack);
  t("M39 healthy game with 0 thin regions grades PASS 100 with owner exports and counts all directional RTT pairs", healthyRun.pack.metrics.merge.thinRegions === 0 && healthyRun.pack.metrics.latency.pairs === 2 && healthyGrade.verdict === "PASS" && healthyGrade.grade === 100, JSON.stringify({ v: healthyGrade.verdict, g: healthyGrade.grade, pairs: healthyRun.pack.metrics.latency.pairs }));
  // M40 comparison input group waiting 70 s longer fails wait-and-devices:2 at level 0 (two-sided gap)
  const gapRows = healthyRows.map((row) => row.device === "input-b" ? { ...row, waitS: 82 } : row);
  const gapRun = run({ packId: "comparison-gap", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: gapRows });
  const gapGrade = grade(LENS, gapRun.pack);
  t("M40 comparison group waiting 70s longer fails wait-and-devices:2 at level 0 (two-sided gap)", gapRun.pack.metrics.device.primaryInputWaitGapS >= 70 && gapGrade.lines.find((l) => l.id === "wait-and-devices:2").level === 0);
  // M41 no-bots, single-input, single-region profiles let a single-region bot-free single-input game reach PASS
  const soloRows = healthyRows.filter((row) => row.region === "west").map((row) => ({ ...row, device: "input-a" }));
  const soloRun = run({ packId: "solo-profiles", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, minRegions: 1, windowStartHour: 0, windowEndHour: 23, rubricProfile: ["no-bots", "single-input", "single-region"] }, regions: ["west"], rtt: { west: {} }, events: [...soloRows, plantedRow], planted: 1, plantedIndexes: [soloRows.length], publicCounts: { west: healthyPublic.west }, ownerThinRegions: [], privacyAudit: { measuredCases: 1, piiFieldsAccepted: 0, rawIdsInOutputs: 0, schemaRejectsPlanted: true }, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 } });
  const soloGrade = grade(LENS, soloRun.pack);
  t("M41 combined no-bots, single-input and single-region profiles reach PASS 100 with N/A lines", soloGrade.verdict === "PASS" && soloGrade.grade === 100 && ["proposals:1", "proposals:2", "bot-honesty:1", "bot-honesty:2", "wait-and-devices:2"].every((id) => soloGrade.lines.find((l) => l.id === id).level === "NA"), JSON.stringify({ v: soloGrade.verdict, g: soloGrade.grade }));
  // M42 --team-artifact supports optional --change-day and --mode for Retention (27) handoff and includes input-queue-review
  const artFile2 = path.join(tmp, "proposal-meta.json");
  const artRun2 = node(["mm/scenario.mjs", "--team-artifact", artFile2, "--change-day", "day-14", "--mode", "ranked-squads"]);
  const art2 = artRun2.status === 0 ? JSON.parse(fs.readFileSync(artFile2, "utf8")) : null;
  t("M42 --team-artifact carries optional changeDay, mode and input-queue-review findings", art2?.changeDay === "day-14" && art2?.mode === "ranked-squads" && art2?.items?.some((it) => it.region === "east" && /input-queue-review/.test(it.finding)), artRun2.stderr);
  // M43 publicCounts with bogus region or partial window leaves publicCountsVerified false, while partial inflated cell still fails
  const bogusPublicRun = run({ ...real, synthetic: true, publicCounts: { zz: { 0: 1 } } });
  const bogusPublicGrade = grade(LENS, bogusPublicRun.pack);
  const partialInflated = { west: { 0: 99 } };
  const inflatedRows = [...healthyRows, { seat: S(999991), bot: true, region: "west", hour: 0, device: "unknown" }];
  const partialInflatedRun = run({ packId: "partial-inflated", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: inflatedRows, publicCounts: partialInflated });
  t("M43 publicCountsVerified requires full-window coverage, and partial publicCounts still catches bot inflation",
    bogusPublicRun.pack.metrics.fill.publicCountsVerified === false
    && bogusPublicGrade.lines.find((l) => l.id === "fill-measurement:1").level === 3
    && partialInflatedRun.pack.metrics.fill.publicCountsVerified === false
    && partialInflatedRun.pack.metrics.fill.botsCountedAsHumans >= 1);
  // M44 missing pingCapMs proposes zero merges instead of merging at any latency
  const noCapPlan = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], { a: { b: 175 } }, { minHumansPerHour: 4, maxBotShare: 0.6, inputQueueMinShare: 0.6 });
  t("M44 missing pingCapMs proposes zero merges", noCapPlan.proposals[0].options.every((o) => o.kind !== "merge"));
  // M45 tiny region below minWaitSamplesPerRegion is skipped from worst-region waits AND input-group wait gap
  const tinyWaitRows = [...healthyRows,
    { seat: S(999992), bot: false, region: "tiny", hour: 0, device: "input-a", waitS: 200 },
    { seat: S(999993), bot: false, region: "tiny", hour: 0, device: "input-b", waitS: 10 },
  ];
  const tinyWaitRun = run({ packId: "tiny-wait", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23, minWaitSamplesPerRegion: 20 }, regions: ["west", "east", "tiny"], rtt: { west: { east: 40 }, east: { west: 40 }, tiny: { west: 60 } }, events: tinyWaitRows });
  const tinyWaitGrade = grade(LENS, tinyWaitRun.pack);
  const allTooSmallRun = run({ packId: "all-too-small", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23, minWaitSamplesPerRegion: 999 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: healthyRows });
  t("M45 regions below minWaitSamplesPerRegion are skipped from worst-region waits and input-group wait gaps",
    tinyWaitRun.pack.metrics.wait.worstRegionP90S < 200
    && tinyWaitRun.pack.metrics.wait.regionsSkippedLowWaitSample === 1
    && tinyWaitRun.pack.metrics.device.primaryInputWaitGapS <= 15
    && tinyWaitRun.pack.metrics.device.regionsSkippedLowInputWaitSample === 1
    && tinyWaitGrade.lines.find((l) => l.id === "wait-and-devices:1").level === 4
    && tinyWaitGrade.lines.find((l) => l.id === "wait-and-devices:2").level === 4
    && /n\/a \(2 samples\)/.test(tinyWaitRun.rep)
    && allTooSmallRun.pack.metrics.wait === undefined
    && allTooSmallRun.pack.metrics.device === undefined);
  // M46 maxShareHoursBelowFloor flags central (thin-hours) and agrees with oracleThin
  t("M46 maxShareHoursBelowFloor flags thin-hours regions and oracleThin agrees",
    r.plan.thin.includes("central")
    && r.plan.proposals.some((p) => p.region === "central" && p.reason === "thin-hours")
    && r.pack.metrics.fill.thinMismatch === 0);
  // M47 PII-like shapes in --mode or --change-day are refused
  const badMode = node(["mm/scenario.mjs", "--team-artifact", artFile2, "--mode", "owner@example.com"]);
  t("M47 --mode with email or handle shape is refused", badMode.status === 1 && /must not contain email/.test(badMode.stderr), badMode.stderr);
  // M48 self-checked lines cap at L3 without owner exports, and owner exports catch real matchmaker failures
  const selfCheckedRun = run({ packId: "self-checked", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: [...healthyRows, plantedRow], planted: 1, plantedIndexes: [healthyRows.length], publicCounts: healthyPublic, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 }, config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true } });
  const selfCheckedGrade = grade(LENS, selfCheckedRun.pack);
  const badOwnerRun = run({ packId: "bad-owner-export", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: healthyRows, ownerThinRegions: ["west"], ownerProposals: [{ region: "west", options: [{ kind: "merge", into: "east", p90PingMs: 250, tradeOff: "high ping" }] }] });
  const badOwnerGrade = grade(LENS, badOwnerRun.pack);
  t("M48 self-checked lines cap at L3 without owner exports; failing owner exports score L0",
    ["fill-measurement:2", "proposals:1", "proposals:2", "bot-honesty:2", "safety-and-privacy:2"].every((id) => selfCheckedGrade.lines.find((l) => l.id === id).level === 3)
    && badOwnerGrade.lines.find((l) => l.id === "fill-measurement:2").level === 0
    && badOwnerGrade.lines.find((l) => l.id === "proposals:1").level === 0);
  // M49 case-insensitive region/device codes, explicit invalid device rejection, and optional queue filtering
  const upperChk = checkSchema([
    { seat: S(1), bot: false, region: "NA", hour: 0, device: "PC", waitS: 10, queue: "Ranked" },
    { seat: S(2), bot: false, region: "NA", hour: 0, device: "bad device!", waitS: 10 },
  ], ["NA"]);
  const noBotsPlan = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], { a: { b: 50 } }, { ...PROFILE, rubricProfile: "no-bots" });
  t("M49 uppercase codes normalize cleanly, invalid device is rejected, queue field works, and no-bots skips bot-fill",
    upperChk.rows.length === 1 && upperChk.rows[0].region === "na" && upperChk.rows[0].device === "pc" && upperChk.rows[0].queue === "ranked"
    && upperChk.rejected.length === 1 && /invalid device code/.test(upperChk.rejected[0].reason)
    && noBotsPlan.proposals[0].options.every((o) => o.kind !== "bot-fill") && noBotsPlan.proposals[0].options.length >= 2);
  // M50 CLI flags reject missing/--prefixed values and run() rejects invalid optional types & inverted window
  const flagBad1 = node(["mm/scenario.mjs", "--out", "--report"]);
  const flagBad2 = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--out"]);
  const flagBad3 = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile"]);
  let badAuditErr = "", badWindowErr = "";
  try { run({ ...real, audit: "bad" }); } catch (err) { badAuditErr = err.message; }
  try { run({ ...real, profile: { ...PROFILE, windowStartHour: 10, windowEndHour: 5 } }); } catch (err) { badWindowErr = err.message; }
  t("M50 bare/--prefixed CLI flags, non-object optional fields, and inverted windows are rejected",
    flagBad1.status === 1 && !fs.existsSync(path.join(here, "--report"))
    && flagBad2.status === 1 && flagBad3.status === 1
    && /audit must be a JSON object/.test(badAuditErr)
    && /windowEndHour must be greater than or equal/.test(badWindowErr));
  fs.rmSync(tmp, { recursive: true, force: true }); }
const failed = results.filter((x) => !x.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", suite: "gbf-25 safety", passed: results.length - failed.length, total: results.length, failed }, null, 1));
process.exit(failed.length ? 1 : 0);
```
