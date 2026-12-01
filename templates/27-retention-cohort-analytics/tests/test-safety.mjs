#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Safety tests: retention analytics takes no personal data in, lets none out, never lists or exports individuals,
// and counts only days that have passed.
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
t("R16 negative control: planted personal rows are all rejected", r.rejected.length === 5);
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
t("R22 planted personal rows are checked on a real export too", noAudit.metrics.privacy.measuredCases === PLANTED.length && noAudit.metrics.privacy.plantedRejected === true);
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
t("R26 probe-only --out measures only privacy-in:1 and leaves reporting:1 and every other line U", probed.status === 0 && probedGrade.verdict === "CONDITIONAL" && probedGrade.grade === 10 && probedGrade.lines.find((l) => l.id === "privacy-in:1").level === 4 && probedGrade.lines.filter((l) => l.id !== "privacy-in:1").every((l) => l.level === "U"), probed.stderr);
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
t("R29 refused personal rows never appear in any written pack file", leakRun.status === 0 && !leakText.includes("someone@example.com") && !leakText.includes("alice-raw-id"), leakRun.stderr);
const straddlePack = { packId: "test-ci", status: "VALID", synthetic: true, gitSha: "a", liveSha: "a", profile: PROFILE, artifacts: [{ id: "cohort-table", kind: "trace" }], metrics: { ret: { measuredCases: 200, artifact: "cohort-table", d1: 0.34, d1Low: 0.27, d7: 0.14, d7Low: 0.125 }, ret30: { measuredCases: 200, artifact: "cohort-table", d30: 0.06, d30Low: 0.04 } } };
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
const samplePath = path.join(here, "fixtures", "sample-input.json");
const crRun = cli(["cohorts/scenario.mjs", samplePath, "--cohort-report", reportArtifactPath]);
const crText = crRun.status === 0 ? fs.readFileSync(reportArtifactPath, "utf8") : "";
const crJson = crRun.status === 0 ? JSON.parse(crText) : null;
t("R32 --cohort-report writes a schema-compliant team artifact with no player ids and small cohorts suppressed", crRun.status === 0 && crJson.artifact === "cohort-report" && crJson.version === "1.0.0" && Array.isArray(crJson.items) && crJson.items.length > 0 && !/sub_[0-9a-f]{32}/.test(crText) && crJson.items.some((x) => x.suppressed === true && x.rate === 0) && crJson.items.some((x) => x.suppressed === false && Array.isArray(x.interval)), crRun.stderr);
const inflatedCs = structuredClone(r.cs);
inflatedCs[inflatedCs.length - 1].d30.n += 5;
const immatureCheck = packMetrics({ events: [], rows: r.rows, rejected: [], planted: PLANTED.length, plantedRejected: PLANTED.length, cs: inflatedCs, pool: pooled(inflatedCs), segs: r.segs, orc: r.orc, rep: r.rep, P: PROFILE, probe: r.probe, individualExports: 0, today: 70 });
t("R33 per-cohort maturity audit detects an inflated immature cohort denominator", immatureCheck.math.immatureCounted === 5);
const noSegPack = structuredClone(goodPack);
noSegPack.profile.rubricProfile = ["no-segments"];
delete noSegPack.metrics.segments;
const noSegGrade = grade(LENS, noSegPack);
t("R34 no-segments profile marks reporting:2 N/A and reaches PASS 100", noSegGrade.verdict === "PASS" && noSegGrade.grade === 100 && noSegGrade.lines.find((l) => l.id === "reporting:2").level === "NA");
fs.rmSync(tmp, { recursive: true, force: true });
const failed = results.filter((x) => !x.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", suite: "gbf-27 safety", passed: results.length - failed.length, total: results.length, failed }, null, 1));
process.exit(failed.length ? 1 : 0);
