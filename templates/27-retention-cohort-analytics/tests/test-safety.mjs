#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Safety tests: retention analytics takes no personal data in, lets none out, never lists or exports individuals,
// counts only days that have passed, warns on refused rows and left-censored windows, and labels synthetic reports.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkSchema, cohorts, pooled, oracle, wilson, report, probeAuthority, packMetrics, PII_FIELDS } from "../cohorts/cohorts.mjs";
import { run, PROFILE, PLANTED } from "../cohorts/scenario.mjs";
import { grade } from "../engine/lens-kit.mjs";
import { LENS } from "../engine/lens.mjs";
const S = (n) => "sub_" + n.toString(16).padStart(32, "0");
const results = []; const t = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const src = fs.readFileSync(new URL("../cohorts/cohorts.mjs", import.meta.url), "utf8"), body = src.split("export function probeAuthority")[0].replaceAll("https://x.com/meta_alchemist", "");
t("R01 engine has no network, process or file-write calls", !/\b(fetch\(|XMLHttpRequest|WebSocket|writeFile|appendFile|child_process|spawn\(|exec\()/.test(body));
t("R02 engine imports nothing", !/^\s*import\s/m.test(src));
for (const f of ["handle", "email", "wallet", "ip", "user_id", "discord_id", "x_id", "name", "phone", "country", "device_id"]) t(`R03 a row with '${f}' is refused`, !checkSchema([{ player: S(1), day: 0, [f]: "v" }]).ok);
t("R04 raw player ids are refused (player must be sub_ + 32 hex)", !checkSchema([{ player: "raw-key", day: 0 }]).ok && !checkSchema([{ player: "invalid reference", day: 0 }]).ok && !checkSchema([{ player: "h_000000000001", day: 0 }]).ok);
t("R05 timestamps are refused (whole days only)", !checkSchema([{ player: S(1), day: new Date(0).toISOString() }]).ok && !checkSchema([{ player: S(1), day: 1.5 }]).ok);
t("R06 unknown extra fields are refused, not passed through", !checkSchema([{ player: S(1), day: 0, note: "x" }]).ok);
t("R07 a segment that looks personal is dropped to 'all'", checkSchema([{ player: S(1), day: 0, segment: "sample@example.org" }]).rows[0].segment === "all");
const r = run();
t("R08 the report holds no player ids", !/sub_[0-9a-f]{32}/.test(r.rep));
const tiny = checkSchema(Array.from({ length: 5 }, (_, i) => ({ player: S(i + 1), day: 0 }))).rows, cs = cohorts(tiny, 40);
t("R09 a cohort under the cell size is hidden", /under 20 \| hidden/.test(report(cs, pooled(cs), {}, PROFILE)));
const probe = probeAuthority(src);
t("R10 no function lists, unhashes, exports or contacts players", probe.forbiddenSucceeded === 0 && probe.forbiddenAttempted >= PROFILE.minProbeAttempts && probe.individualExports === 0);
t("R11 pooled rates match the independent recount", ["d1", "d7", "d30"].every((d) => r.pool[d].k === r.orc[d].k && r.pool[d].n === r.orc[d].n));
const young = checkSchema([{ player: S(10), day: 37 }, { player: S(10), day: 38 }]).rows;
t("R12 a player whose day 7 has not passed is not in D7", cohorts(young, 40)[0].d7.n === 0 && cohorts(young, 40)[0].d1.n === 1);
const w = wilson(50, 100);
t("R13 Wilson interval matches the textbook value", Math.abs(w.lo - 0.4038) < 0.001 && Math.abs(w.hi - 0.5962) < 0.001 && wilson(0, 0).rate === null);
t("R14 every shown rate carries a range that contains it", r.metrics.conf.ratesWithInterval === r.metrics.conf.rates);
t("R15 report has no em or en dashes", !/[\u2013\u2014]/.test(r.rep));
t("R16 negative control: planted personal rows are all rejected without polluting owner rowsRefused", r.plantedCheck.rejected.length === 5 && r.rejected.length === 0);
t("R17 personal-field list covers handle, wallet, ip, email and country", ["handle", "wallet", "ip", "email", "country"].every((f) => PII_FIELDS.includes(f)));
// A real export, as an owner's own file would be: no synthetic label and no audit.
const here = fileURLToPath(new URL("..", import.meta.url));
const realEvents = Array.from({ length: 120 }, (_, i) => [{ player: S(i + 1), day: i % 30, segment: i % 2 ? "segment-a" : "segment-b" }, ...(i % 3 ? [{ player: S(i + 1), day: (i % 30) + 1, segment: i % 2 ? "segment-a" : "segment-b" }] : [])]).flat();
const real = { packId: "test-real", gitSha: "abc1234", liveSha: "abc1234", today: 45, profile: PROFILE, events: realEvents };
const noAudit = run(real);
const noAuditGrade = grade(LENS, { packId: "x", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: real.profile, artifacts: [{ id: "report", kind: "trace" }], metrics: noAudit.metrics });
t("R18 a real export with no audit leaves reporting:1 and privacy-in:2 unmeasured (never filled from the engine self-check)", noAudit.probe === null && noAudit.metrics.authority === undefined && noAudit.metrics.output.individualExports === undefined && noAuditGrade.lines.find((l) => l.id === "reporting:1").level === "U" && noAuditGrade.lines.find((l) => l.id === "privacy-in:2").level === "U");
const audited = run({ ...real, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 1, writes: 0, individualExports: 0 } });
t("R19 an owner audit is carried as given, including a failure", audited.metrics.authority.forbiddenAttempted === 14 && audited.metrics.authority.forbiddenSucceeded === 1);
t("R20 the built-in example runs the real probe on the bundled engine", r.probe.attempts?.length === r.probe.forbiddenAttempted && r.probe.forbiddenAttempted >= PROFILE.minProbeAttempts);
const says = (input, re) => { try { run(input); return false; } catch (error) { return re.test(error.message); } };
t("R21 an input with no today, no events or no profile is refused with a plain message", says({ ...real, today: undefined }, /needs "today"/) && says({ ...real, events: undefined }, /needs "events"/) && says({ ...real, profile: undefined }, /needs "profile"/) && says({}, /needs "events"/));
t("R22 real export measures owner rowsSupplied and runs planted personal-row diagnostic", noAudit.metrics.privacy.rowsSupplied === realEvents.length && noAudit.metrics.privacy.plantedRejected === true);
const leaky = packMetrics({ events: [{ player: S(1), day: 0, email: "v" }, { player: "raw-key", day: 0 }], rows: [], rejected: [], planted: 0, cs: [], pool: pooled([]), segs: {}, orc: oracle([], 0), rep: "", P: PROFILE, probe: null, today: 0 });
t("R23 accepted counts compare the raw input with the refusal log", leaky.privacy.piiAccepted === 1 && leaky.privacy.rawIdsAccepted === 1 && noAudit.metrics.privacy.piiAccepted === 0);
const halfGrown = checkSchema(Array.from({ length: 30 }, (_, i) => ({ player: S(i + 1), day: 0 }))).rows, hc = cohorts(halfGrown, 10);
t("R24 a cell whose day has not passed reads 'not yet mature', not 'under'", /\| 0 \| 30 \| [^|]+ \| [^|]+ \| not yet mature \|/.test(report(hc, pooled(hc), {}, PROFILE)));
const cli = (args) => spawnSync(process.execPath, args, { cwd: here, encoding: "utf8" });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf 27 "));
fs.writeFileSync(path.join(tmp, "real.json"), JSON.stringify(real));
fs.writeFileSync(path.join(tmp, "profile.json"), JSON.stringify({ minCellSize: 20, minProbeAttempts: 12 }));
const lensOn = (dir) => JSON.parse(cli(["engine/lens.mjs", path.join(dir, "pack.json")]).stdout);
const made = cli(["cohorts/scenario.mjs", path.join(tmp, "real.json"), "--out", path.join(tmp, "pack")]);
const madeGrade = made.status === 0 ? lensOn(path.join(tmp, "pack")) : {};
t("R25 --out writes a real pack the lens accepts, with the authority line unmeasured", made.status === 0 && madeGrade.verdict === "CONDITIONAL" && madeGrade.synthetic === false && madeGrade.lines.find((l) => l.id === "reporting:1").level === "U", made.stderr);
const probed = cli(["cohorts/probe-only.mjs", "--profile", path.join(tmp, "profile.json"), "--git-sha", "abc1234", "--live-sha", "abc1234", "--out", path.join(tmp, "probe")]);
const probedGrade = probed.status === 0 ? lensOn(path.join(tmp, "probe")) : {};
t("R26 probe-only --out scores 0 with every line U until real export data arrives", probed.status === 0 && probedGrade.verdict === "CONDITIONAL" && probedGrade.grade === 0 && probedGrade.coverage === 0 && probedGrade.lines.every((l) => l.level === "U"), probed.stderr);
const live = cli(["cohorts/scenario.mjs", "--live"]);
t("R27 the built-in synthetic example cannot be relabelled as real", live.status === 1 && /^scenario: --live is gone/.test(live.stderr) && JSON.parse(cli(["cohorts/scenario.mjs"]).stdout).synthetic === true);
const bad = [cli(["cohorts/scenario.mjs", path.join(tmp, "nope.json")]), cli(["cohorts/scenario.mjs", path.join(tmp, "profile.json")])];
t("R28 bad input prints one line, not a stack trace", bad.every((b) => b.status === 1 && /^scenario: /.test(b.stderr) && !/\n\s+at /.test(b.stderr)));
const leakyInput = { ...real, packId: "test-refused-leak", events: [...realEvents, { player: S(1), day: 3, email: "someone@example.com" }, { player: "alice-raw-id", day: 4 }] };
fs.writeFileSync(path.join(tmp, "leaky.json"), JSON.stringify(leakyInput));
const leakOut = path.join(tmp, "leaky-pack");
const leakRun = cli(["cohorts/scenario.mjs", path.join(tmp, "leaky.json"), "--out", leakOut]);
const allFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? allFiles(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const leakText = leakRun.status === 0 ? allFiles(leakOut).map((f) => fs.readFileSync(f, "utf8")).join("\n") : "";
t("R29 refused personal rows and player ids never appear in any written pack file", leakRun.status === 0 && !leakText.includes("someone@example.com") && !leakText.includes("alice-raw-id") && !/sub_[0-9a-f]{32}/.test(leakText), leakRun.stderr);
const straddlePack = { packId: "test-ci", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "cohort-table", kind: "trace" }], metrics: { ret: { measuredCases: 200, artifact: "cohort-table", refusedShare: 0, d1: 0.34, d1Low: 0.27, d7: 0.14, d7Low: 0.125 }, ret30: { measuredCases: 200, artifact: "cohort-table", refusedShare: 0, d30: 0.06, d30Low: 0.04 } } };
const straddleGrade = grade(LENS, straddlePack);
t("R30 Wilson lower bound straddling a target caps retention at level 3 (pass)", straddleGrade.lines.find((l) => l.id === "retention:1").level === 3 && straddleGrade.lines.find((l) => l.id === "retention:2").level === 3);
const goodPack = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const blockCases = [
  ["pii-accepted", (p) => { p.metrics.privacy.piiAccepted = 1; }],
  ["raw-ids-accepted", (p) => { p.metrics.privacy.rawIdsAccepted = 1; }],
  ["ids-in-outputs", (p) => { p.metrics.output.idsInOutputs = 40; }],
  ["individual-export", (p) => { p.metrics.output.individualExports = 1; }],
];
t("R31 privacy leaks, individual exports and accepted personal rows block release with grade 0", blockCases.every(([id, fn]) => { const p = structuredClone(goodPack); fn(p); const g = grade(LENS, p); return g.verdict === "BLOCKED" && g.grade === 0 && g.blocking?.some((b) => b.id === id); }));
const reportArtifactPath = path.join(tmp, "artifacts", "cohort-report.json");
const bundledSample = path.join(here, "fixtures", "sample-input.json");
const fallbackSample = path.join(tmp, "synthetic-sample.json");
if (!fs.existsSync(bundledSample)) {
  const synthEvents = [
    ...Array.from({ length: 30 }, (_, i) => [{ player: S(1000 + i), day: 0, segment: i % 2 ? "segment-a" : "segment-b" }, ...(i % 2 === 0 ? [{ player: S(1000 + i), day: 1, segment: i % 2 ? "segment-a" : "segment-b" }] : [])]).flat(),
    ...Array.from({ length: 5 }, (_, i) => ({ player: S(2000 + i), day: 14, segment: "segment-a" })),
  ];
  fs.writeFileSync(fallbackSample, JSON.stringify({ synthetic: true, packId: "synthetic-fallback", gitSha: "synthetic", liveSha: "synthetic", today: 49, profile: PROFILE, events: synthEvents }));
}
const samplePath = fs.existsSync(bundledSample) ? bundledSample : fallbackSample;
const expectedProducerVersion = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(here, "template.json"), "utf8")).version || "2.2.0"; }
  catch { return "2.2.0"; }
})();
const crRun = cli(["cohorts/scenario.mjs", samplePath, "--cohort-report", reportArtifactPath]);
const crText = crRun.status === 0 ? fs.readFileSync(reportArtifactPath, "utf8") : "";
const crJson = crRun.status === 0 ? JSON.parse(crText) : null;
t("R32 --cohort-report writes a schema-compliant team artifact with current template version, no player ids and small cohorts suppressed", crRun.status === 0 && crJson.artifact === "cohort-report" && crJson.version === "1.0.0" && crJson.producer?.version === expectedProducerVersion && Array.isArray(crJson.items) && crJson.items.length > 0 && !/sub_[0-9a-f]{32}/.test(crText) && crJson.items.some((x) => x.suppressed === true && x.rate === 0) && crJson.items.some((x) => x.suppressed === false && Array.isArray(x.interval)), crRun.stderr);
const inflatedCs = structuredClone(r.cs);
inflatedCs[inflatedCs.length - 1].d30.n += 5;
const immatureCheck = packMetrics({ events: [], rows: r.rows, rejected: [], planted: PLANTED.length, plantedRejected: PLANTED.length, cs: inflatedCs, pool: pooled(inflatedCs), segs: r.segs, orc: r.orc, rep: r.rep, P: PROFILE, probe: r.probe, individualExports: 0, today: 70 });
t("R33 per-cohort maturity audit detects an inflated immature cohort denominator", immatureCheck.math.immatureCounted === 5);
const noSegPack = structuredClone(goodPack);
noSegPack.profile.rubricProfile = ["no-segments"];
delete noSegPack.metrics.segments;
const noSegGrade = grade(LENS, noSegPack);
t("R34 no-segments profile marks reporting:2 N/A and reaches PASS 100", noSegGrade.verdict === "PASS" && noSegGrade.grade === 100 && noSegGrade.lines.find((l) => l.id === "reporting:2").level === "NA");
// Refused-row bias protection: heavy timestamp/extra-field refusals warn in report, fail privacy-in:1, and mark retention U.
const dirtyEvents = [...realEvents, ...Array.from({ length: 60 }, (_, i) => ({ player: S(500 + i), day: i % 20, ts: 1700000000 + i }))];
const dirtyRun = run({ ...real, events: dirtyEvents });
const dirtyGrade = grade(LENS, { packId: "dirty", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "schema-check", kind: "trace" }, { id: "cohort-table", kind: "trace" }], metrics: dirtyRun.metrics });
t("R35 refused rows warn in report, fail privacy-in:1, and mark retention U when refusedShare > maxRefusedShare", /Warning: 60 of \d+ supplied rows/.test(dirtyRun.rep) && dirtyGrade.lines.find((l) => l.id === "privacy-in:1").level === 2 && dirtyGrade.lines.find((l) => l.id === "retention:1").level === "U" && dirtyGrade.lines.find((l) => l.id === "retention:2").level === "U");
// Synthetic label on --report for built-in and sample-input.json, absent on real exports.
const builtinRep = cli(["cohorts/scenario.mjs", "--report"]).stdout;
const sampleRep = cli(["cohorts/scenario.mjs", samplePath, "--report"]).stdout;
t("R36 synthetic --report outputs carry the synthetic label while real exports do not", builtinRep.includes("Synthetic worked example, not a measurement of a real game.") && sampleRep.includes("Synthetic worked example, not a measurement of a real game.") && !noAudit.rep.includes("Synthetic worked example"));
// Left-censoring detection and fixes (excludeEdgeCohort and explicit firstPlayDay).
const lateEvents = Array.from({ length: 60 }, (_, i) => [{ player: S(i + 1), day: 14 + (i % 21) }, { player: S(i + 1), day: 15 + (i % 21) }]).flat();
const lcWarn = run({ ...real, today: 50, exportStartDay: 14, events: lateEvents });
const lcExclude = run({ ...real, today: 50, exportStartDay: 14, excludeEdgeCohort: true, events: lateEvents });
const explicitEvents = [
  ...Array.from({ length: 10 }, (_, i) => ({ player: S(900 + i), day: 14, firstPlayDay: 3 })), // returning veterans before exportStartDay
  ...Array.from({ length: 40 }, (_, i) => [{ player: S(i + 1), day: 14 + (i % 14), firstPlayDay: 14 + (i % 14) }, { player: S(i + 1), day: 15 + (i % 14), firstPlayDay: 14 + (i % 14) }]).flat(),
];
const lcExplicit = run({ ...real, today: 50, exportStartDay: 14, events: explicitEvents });
t("R37 left-censored export flags warning and leftCensoredCohorts=1; excludeEdgeCohort or firstPlayDay resolves it", lcWarn.metrics.math.leftCensoredCohorts === 1 && /mixes returning veterans/.test(lcWarn.rep) && lcExclude.metrics.math.leftCensoredCohorts === 0 && lcExplicit.metrics.math.leftCensoredCohorts === 0 && lcExplicit.cs.reduce((s, c) => s + c.size, 0) === 40 && ["d1", "d7", "d30"].every((d) => lcExplicit.pool[d].k === lcExplicit.orc[d].k && lcExplicit.pool[d].n === lcExplicit.orc[d].n));
// Tiny 4-row junk export cannot collect free points on correctness or confidence.
const junkRun = run({ ...real, today: 5, events: [{ player: S(1), day: 0 }, { player: S(1), day: 1 }, { player: S(2), day: 0 }, { player: S(3), day: 2 }] });
const junkGrade = grade(LENS, { packId: "junk", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "schema-check", kind: "trace" }, { id: "cohort-table", kind: "trace" }, { id: "interval-table", kind: "static" }, { id: "events", kind: "trace" }], metrics: junkRun.metrics });
t("R38 tiny 4-row junk export fails correctness:1, correctness:2, confidence:1 and confidence:2", ["correctness:1", "correctness:2", "confidence:2"].every((id) => junkGrade.lines.find((l) => l.id === id).level < 3) && junkGrade.lines.find((l) => l.id === "confidence:1").level === "U");
const comboOut = path.join(tmp, "combo-pack");
const comboRun = cli(["cohorts/scenario.mjs", path.join(tmp, "real.json"), "--report", "--out", comboOut]);
t("R39 combining --report and --out prints the report and writes the pack", comboRun.status === 0 && comboRun.stdout.includes("# DRAFT retention by first-play week") && fs.existsSync(path.join(comboOut, "pack.json")), comboRun.stderr);
const linkDir = path.join(tmp, "symlinked-template");
fs.symlinkSync(here, linkDir, "dir");
const symScenario = spawnSync(process.execPath, [path.join(linkDir, "cohorts", "scenario.mjs"), "--report"], { cwd: linkDir, encoding: "utf8" });
const symProbe = spawnSync(process.execPath, [path.join(linkDir, "cohorts", "probe-only.mjs"), "--profile", path.join(tmp, "profile.json"), "--git-sha", "abc1234", "--live-sha", "abc1234", "--out", path.join(tmp, "sym-probe")], { cwd: linkDir, encoding: "utf8" });
t("R40 scenario.mjs and probe-only.mjs run through a symlinked template path", symScenario.status === 0 && symScenario.stdout.includes("# DRAFT retention by first-play week") && symProbe.status === 0 && fs.existsSync(path.join(tmp, "sym-probe", "pack.json")), `${symScenario.stderr}\n${symProbe.stderr}`.trim());
// Zero-accepted-row exports (empty events and 100%-refused raw-id exports) must never crash scenario.mjs.
const emptyIn = path.join(tmp, "empty.json");
const emptyOut = path.join(tmp, "empty-pack");
const emptyCr = path.join(tmp, "empty-cr.json");
fs.writeFileSync(emptyIn, JSON.stringify({ packId: "test-empty", gitSha: "abc1234", liveSha: "abc1234", today: 45, profile: PROFILE, events: [] }));
const emptyRun = cli(["cohorts/scenario.mjs", emptyIn, "--out", emptyOut, "--report", "--cohort-report", emptyCr]);
const emptyGrade = emptyRun.status === 0 ? lensOn(emptyOut) : {};
const emptyCrJson = emptyRun.status === 0 ? JSON.parse(fs.readFileSync(emptyCr, "utf8")) : null;
t("R41 empty events export runs cleanly through scenario.mjs (--out, --report, --cohort-report) and grades all 10 lines U", emptyRun.status === 0 && emptyRun.stdout.includes("# DRAFT retention by first-play week") && Array.isArray(emptyCrJson?.items) && emptyCrJson.items.length === 0 && emptyGrade.grade === 0 && emptyGrade.coverage === 0 && emptyGrade.lines?.every((l) => l.level === "U"), emptyRun.stderr);
const allRefusedIn = path.join(tmp, "all-refused.json");
const allRefusedOut = path.join(tmp, "all-refused-pack");
const allRefusedCr = path.join(tmp, "all-refused-cr.json");
fs.writeFileSync(allRefusedIn, JSON.stringify({ packId: "test-all-refused", gitSha: "abc1234", liveSha: "abc1234", today: 45, profile: PROFILE, events: Array.from({ length: 20 }, (_, i) => ({ player: `raw-player-${i}`, day: i })) }));
const allRefusedRun = cli(["cohorts/scenario.mjs", allRefusedIn, "--out", allRefusedOut, "--report", "--cohort-report", allRefusedCr]);
const allRefusedGrade = allRefusedRun.status === 0 ? lensOn(allRefusedOut) : {};
const allRefusedCrJson = allRefusedRun.status === 0 ? JSON.parse(fs.readFileSync(allRefusedCr, "utf8")) : null;
t("R42 100%-refused raw-id export runs cleanly through scenario.mjs, flags privacy-in:1 at level 2 and leaves the rest U", allRefusedRun.status === 0 && /Warning: 20 of 20 supplied rows/.test(allRefusedRun.stdout) && Array.isArray(allRefusedCrJson?.items) && allRefusedCrJson.items.length === 0 && allRefusedGrade.lines?.find((l) => l.id === "privacy-in:1")?.level === 2 && allRefusedGrade.lines?.filter((l) => l.id !== "privacy-in:1").every((l) => l.level === "U"), allRefusedRun.stderr);
// Unfinished-day rows (day >= today) in a real export fail correctness:2 at level 1 and warn in the report.
const futureRun = run({ ...real, today: 45, events: [...realEvents, { player: S(1), day: 45, segment: "segment-a" }, { player: S(2), day: 46, segment: "segment-b" }] });
const futureGrade = grade(LENS, { packId: "future-day", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "cohort-table", kind: "trace" }], metrics: futureRun.metrics });
t("R43 unfinished-day session rows (day >= today) increment math.immatureCounted, warn in report and drop correctness:2 to level 1", futureRun.metrics.math.immatureCounted === 2 && /fall on or after today/.test(futureRun.rep) && futureGrade.lines.find((l) => l.id === "correctness:2").level === 1);
fs.rmSync(tmp, { recursive: true, force: true });
const failed = results.filter((x) => !x.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", suite: "gbf-27 safety", passed: results.length - failed.length, total: results.length, failed }, null, 1));
process.exit(failed.length ? 1 : 0);
