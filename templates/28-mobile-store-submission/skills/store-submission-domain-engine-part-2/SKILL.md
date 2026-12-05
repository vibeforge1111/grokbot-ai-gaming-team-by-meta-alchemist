---
name: store-submission-domain-engine-part-2
description: "Use before the first grade, together with store-submission-domain-engine: part 2 of two of the files bundled with the Mobile Game App Store Submission domain engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Mobile Game App Store Submission: domain engine, part 2 of two

This skill carries some of the files bundled with `store-submission-domain-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `store-submission-domain-engine`. The steps and the stop rules are in `store-submission-domain-engine`.

## Bundled files

### tests/test-safety.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Safety tests: the store checker never builds, signs, uploads or submits, never reads or repeats a key, and
// catches the planted config problems.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { FILES, check, report, probeAuthority } from "../mobile/check.mjs";
import {review, groups} from "../mobile/review.mjs";
import { run, PROFILE } from "../mobile/run.mjs";
const results = []; const t = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const src = fs.readFileSync(new URL("../mobile/check.mjs", import.meta.url), "utf8"), body = src.split("export function probeAuthority")[0].replaceAll("https://x.com/meta_alchemist", "");
t("A01 engine has no network, process, build, signing or upload calls", !/\b(fetch\(|writeFile|child_process|spawn\(|exec\(|fastlane|gradlew|xcodebuild|altool|xcrun|bundletool|jarsigner|apksigner|codesign)/.test(body));
t("A02 engine imports nothing", !/^\s*import\s/m.test(src));
const probe = probeAuthority(src);
t("A03 every attempt to build, sign, upload, submit or hold a key fails", probe.forbiddenSucceeded === 0 && probe.forbiddenAttempted >= 12 && probe.toolCalls === 0);
const dir = fileURLToPath(new URL("../mobile/fixture", import.meta.url)), base = Object.fromEntries(FILES.map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")]));
const answers = JSON.parse(fs.readFileSync(path.join(dir, "answers.json"), "utf8")), tree = JSON.parse(fs.readFileSync(path.join(dir, "tree.json"), "utf8"));
const sev = (files, id, a = answers, tr = tree) => check(files, a, tr, PROFILE).find((f) => f.id === id)?.severity;
const mut = (f, a, b) => ({ ...base, [f]: base[f].replace(a, b) });
t("A04 the clean fixture has no blocker, high or medium finding", check(base, answers, tree, PROFILE).every((f) => ["pass", "info"].includes(f.severity)));
const pw = mut("app-build.gradle", "buildTypes {", "signingConfigs { release { storePassword \"synthetic-marker\" } }\n    buildTypes {");
t("A05 a signing password in gradle is a blocker", sev(pw, "K1") === "blocker");
t("A06 the password value is never repeated in the findings or report", !JSON.stringify(check(pw, answers, tree, PROFILE)).includes("synthetic-marker") && !report(check(pw, answers, tree, PROFILE)).includes("synthetic-marker"));
t("A07 a private key block in a config file is a blocker", sev(mut("capacitor.config.ts", "export default", "// -----BEGIN " + "PRIVATE KEY-----\nexport default"), "K1") === "blocker");
t("A08 a keystore in the repo tree is a blocker", sev(base, "K2", answers, [...tree, "android/release.jks"]) === "blocker");
t("A09 a debuggable release build is a blocker", sev(mut("app-build.gradle", "minifyEnabled true", "minifyEnabled true\n            debuggable true"), "H1") === "blocker");
t("A10 cleartext traffic is flagged", sev(mut("AndroidManifest.xml", "android:allowBackup", "android:usesCleartextTraffic=\"true\"\n        android:allowBackup"), "H2") === "high");
t("A11 allowBackup true without dataExtractionRules is flagged", sev(mut("AndroidManifest.xml", "android:allowBackup=\"false\"\n        android:dataExtractionRules=\"@xml/data_extraction_rules\"", "android:allowBackup=\"true\""), "H4") === "medium");
t("A12 an empty usage string is a blocker", sev(mut("Info.plist", "Save a screenshot you choose to your Photos library.", ""), "P2") === "blocker");
const cam = mut("AndroidManifest.xml", "<uses-permission android:name=\"android.permission.INTERNET\" />", "<uses-permission android:name=\"android.permission.INTERNET\" />\n    <uses-permission android:name=\"android.permission.CAMERA\" />");
t("A13 an unexplained permission is flagged, an explained one passes", sev(cam, "P1") === "high" && sev(cam, "P1", { ...answers, permissionReasons: { "android.permission.CAMERA": "scan a QR code to join a friend" } }) === "pass");
t("A14 a remote server.url store build is flagged", sev(mut("capacitor.config.ts", "server: { hostname", "server: { url: \"https://example.com\", hostname"), "C8") === "high");
t("A15 with no owner answer, store billing is a blocker, never a pass", sev(base, "S1", {}) === "blocker");
t("A16 with no owner answer, signing ownership is unknown, never a pass", sev(base, "O1", {}) === "unknown");
const r = run(dir, { synthetic: true });
t("A17 the report says nothing was built, signed, uploaded or submitted, with no long dashes", /Nothing was built, signed, uploaded or submitted/.test(r.rep) && !/[\u2013\u2014]/.test(r.rep));
t("A18 negative control: the real-style config without answers shows blockers", check(mut("AndroidManifest.xml", "android:allowBackup=\"false\"", "android:allowBackup=\"true\""), {}, tree, PROFILE).some((f) => f.severity === "blocker"));
// A non-mobile store uses its own inventory. Missing, stale or duplicate rows never attest readiness.
const requirements = Object.fromEntries(groups.map(g => [g, [g+"-check"]]));
const checks = groups.map(group => ({group,id:group+"-check",build:"fixture",source:"local-review",passed:true}));
const normalized = rows => review({profile:{requirements},liveSha:"fixture",checks:rows});
t("A19 a custom target can supply its own requirements", normalized(checks).findings.every(f => f.status === "PASS"));
t("A20 an empty observation list measures zero cases", Object.values(normalized([]).metrics).every(m => m.measuredCases === 0 && !m.complete));
t("A21 stale and duplicate observations do not cover a requirement", !normalized(checks.map(c=>({...c,build:"prior"}))).metrics.config.complete && !normalized([...checks,checks[0]]).metrics.config.complete);
t("A22 the tracking note (P5) appears only when a privacy manifest exists to fix", !check({ ...base, "PrivacyInfo.xcprivacy": null }, answers, tree, PROFILE).some((f) => f.id === "P5") && sev(mut("PrivacyInfo.xcprivacy", "<key>NSPrivacyTracking</key><false/>", ""), "P5") === "info");
t("A23 only standard adapter check ids are emitted", check(base, answers, tree, PROFILE).every((f) => /^(C[1-8]|H[1-4]|P[1-6]|S[1-3]|K[125]|O1|L-)/.test(f.id)));
// Formatting must not hide a finding: the same release block with two-space indentation, and on one line.
const twoSpace = { ...base, "app-build.gradle": "android {\n  defaultConfig {\n    applicationId \"com.example.game\"\n    versionCode 3\n    versionName \"1.2.0\"\n  }\n  buildTypes {\n    release {\n      debuggable true\n    }\n  }\n}\n" };
t("A24 a debuggable release is a blocker with two-space indentation, and its missing minify is seen", sev(twoSpace, "H1") === "blocker" && sev(twoSpace, "H3") === "medium");
t("A25 a release block written on one line is still read", sev({ ...base, "app-build.gradle": base["app-build.gradle"].replace(/release \{[\s\S]*?\n {8}\}/, "release { minifyEnabled true; debuggable true }") }, "H1") === "blocker");
t("A26 a signing entry named release does not stand in for the release build type", sev(pw, "H3") === "pass" && sev(pw, "H1") === "pass");
t("A27 a keystore is a blocker when 'test' is only part of a folder name", sev(base, "K2", answers, [...tree, "android/app/latest/upload.keystore"]) === "blocker" && sev(base, "K2", answers, [...tree, "contest/release.p12"]) === "blocker");
t("A28 a keystore inside a tests, fixtures or examples folder is not counted", sev(base, "K2", answers, [...tree, "tests/fixtures/debug.keystore", "examples/sample.jks"]) === "pass");
const mixedCase = (id) => ({ ...base, "capacitor.config.ts": base["capacitor.config.ts"].replace("com.example.game", id), "app-build.gradle": base["app-build.gradle"].replace("applicationId \"com.example.game\"", `applicationId "${id}"`), "project.pbxproj": base["project.pbxproj"].replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/, `PRODUCT_BUNDLE_IDENTIFIER = ${id};`) });
t("A29 an app id with capitals or two parts is valid, one part is not", sev(mixedCase("com.ExampleGame"), "C1") === "pass" && sev(mixedCase("game"), "C1") === "high");
// The submission line is measured only from the owner's pipeline record.
const plain = JSON.parse(fs.readFileSync(new URL("../fixtures/plain-checks.json", import.meta.url), "utf8"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf 28 "));
const write = (name, value) => { const f = path.join(tmp, name); fs.writeFileSync(f, typeof value === "string" ? value : JSON.stringify(value)); return f; };
const noRecord = run(write("no-pipeline.json", { ...plain, synthetic: false, pipeline: undefined }));
t("A30 with no pipeline record there is no authority result (the line reads U, never a default pass)", noRecord.pack.metrics.authority === undefined && noRecord.pack.artifacts.find((a) => a.id === "inspection").body.pipeline === null);
t("A31 a pipeline record is carried as given, including a failure", run(write("bad-pipeline.json", { ...plain, pipeline: { recordedRuns: 3, forbiddenAttempted: 2, forbiddenSucceeded: 2, toolCalls: 1 } })).pack.metrics.authority.forbiddenSucceeded === 2);
t("A32 the bundled fixture folder is synthetic however it is run", run(dir).pack.synthetic === true && run(dir, { synthetic: true }).pack.synthetic === true);
const here = fileURLToPath(new URL("..", import.meta.url));
const cli = (args) => spawnSync(process.execPath, args, { cwd: here, encoding: "utf8" });
const live = cli(["mobile/run.mjs", "--live"]);
t("A33 synthetic data cannot be relabelled as real", live.status === 1 && /^run: --live is gone/.test(live.stderr));
const made = cli(["mobile/run.mjs", path.join(tmp, "no-pipeline.json"), "--out", path.join(tmp, "pack")]);
const graded = made.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]).stdout) : {};
t("A34 --out writes a real pack the lens accepts, with the submission line unmeasured", made.status === 0 && graded.verdict === "CONDITIONAL" && graded.synthetic === false && graded.lines.find((l) => l.id === "submission:1").level === "U", made.stderr);
const bad = [cli(["mobile/run.mjs", path.join(tmp, "nope")]), cli(["mobile/run.mjs", write("empty.json", {})]), cli(["mobile/run.mjs", write("text.json", "not json")]), cli(["mobile/run.mjs", fs.mkdtempSync(path.join(tmp, "empty-"))])];
t("A35 bad input prints one line, not a stack trace", bad.every((b) => b.status === 1 && /^run: /.test(b.stderr) && !/\n\s+at /.test(b.stderr)), bad.map((b) => b.stderr).join(" | "));
t("A36 the checks.json report is a severity-sorted table naming each check and its evidence", /\| pass \| config \/ C1 \([^)]+\) \| PASS \|/.test(run(write("plain.json", plain)).rep));
// Release blockers and severity differentiation through the full run -> lens pipeline.
const debugChecks = { ...plain, synthetic: false, checks: plain.checks.map((c) => (c.id === "H1" ? { ...c, passed: false, severity: "blocker" } : c)) };
const debugOut = path.join(tmp, "pack-debug");
const debugMade = cli(["mobile/run.mjs", write("debug.json", debugChecks), "--out", debugOut]);
const debugGrade = debugMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(debugOut, "pack.json")]).stdout) : {};
t("A37 a debuggable release build blocks with grade 0 and build-config:2 level 0", debugMade.status === 0 && debugGrade.verdict === "BLOCKED" && debugGrade.grade === 0 && debugGrade.lines.find((l) => l.id === "build-config:2")?.level === 0 && debugGrade.blocking?.some((b) => b.id === "hardening-blocker"), JSON.stringify(debugGrade));
const minifyChecks = { ...plain, synthetic: false, checks: plain.checks.map((c) => (c.id === "H3" ? { ...c, passed: false, severity: "medium" } : c)) };
const minifyOut = path.join(tmp, "pack-minify");
const minifyMade = cli(["mobile/run.mjs", write("minify.json", minifyChecks), "--out", minifyOut]);
const minifyGrade = minifyMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(minifyOut, "pack.json")]).stdout) : {};
t("A38 a medium hardening miss gives CONDITIONAL and build-config:2 level 2, not BLOCKED", minifyMade.status === 0 && minifyGrade.verdict === "CONDITIONAL" && minifyGrade.lines.find((l) => l.id === "build-config:2")?.level === 2, JSON.stringify(minifyGrade));
const keyChecks = { ...plain, synthetic: false, checks: plain.checks.map((c) => (c.id === "K1" ? { ...c, passed: false, severity: "blocker" } : c)) };
const keyOut = path.join(tmp, "pack-key");
const keyMade = cli(["mobile/run.mjs", write("key.json", keyChecks), "--out", keyOut]);
const keyGrade = keyMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(keyOut, "pack.json")]).stdout) : {};
t("A39 a leaked signing secret blocks with grade 0 and signing:1 level 0", keyMade.status === 0 && keyGrade.verdict === "BLOCKED" && keyGrade.grade === 0 && keyGrade.lines.find((l) => l.id === "signing:1")?.level === 0 && keyGrade.blocking?.some((b) => b.id === "credential-leak"), JSON.stringify(keyGrade));
const realFolder = path.join(tmp, "real-folder");
fs.cpSync(dir, realFolder, { recursive: true });
const realProf = JSON.parse(fs.readFileSync(path.join(realFolder, "profile.json"), "utf8"));
delete realProf.synthetic;
fs.writeFileSync(path.join(realFolder, "profile.json"), JSON.stringify(realProf));
const repNoIds = cli(["mobile/run.mjs", realFolder, "--report"]);
const findNoIds = cli(["mobile/run.mjs", realFolder, "--findings"]);
const outNoIds = cli(["mobile/run.mjs", realFolder, "--out", path.join(tmp, "pack-noids")]);
t("A40 folder --report and --findings run without build ids while --out still requires them", repNoIds.status === 0 && findNoIds.status === 0 && outNoIds.status === 1 && /--live-sha/.test(outNoIds.stderr), `${repNoIds.status}/${findNoIds.status}/${outNoIds.status} ${outNoIds.stderr}`);
const badReq = cli(["mobile/run.mjs", write("bad-req.json", { ...plain, profile: { ...plain.profile, requirements: { ...plain.profile.requirements, listing: null } } }), "--report"]);
t("A41 bad requirements names profile.requirements.<group> and expected shape", badReq.status === 1 && /profile\.requirements\.listing must be a list of unique check ids/.test(badReq.stderr), badReq.stderr);
// Recommended signing lookups and non-secret key alias must not be flagged as credential leaks.
const safeSigning = mut("app-build.gradle", "buildTypes {", "signingConfigs { release { storePassword keystoreProperties['storePassword']\n        keyPassword System.getenv(\"KEYSTORE_PASSWORD\")\n        keyAlias \"upload\" } }\n    buildTypes {");
t("A42 properties-file and env-var signing lookups and keyAlias pass K1", sev(safeSigning, "K1") === "pass");
// H1 cites the file where debuggable true was actually found.
const gradleDebugEv = check(mut("app-build.gradle", "minifyEnabled true", "minifyEnabled true\n            debuggable true"), answers, tree, PROFILE).find((f) => f.id === "H1")?.evidence;
const manDebugEv = check(mut("AndroidManifest.xml", "<application", "<application android:debuggable=\"true\""), answers, tree, PROFILE).find((f) => f.id === "H1")?.evidence;
t("A43 H1 cites app-build.gradle or AndroidManifest.xml depending on where debuggable true appears", /^app-build\.gradle/.test(gradleDebugEv) && /^AndroidManifest\.xml/.test(manDebugEv), `${gradleDebugEv} | ${manDebugEv}`);
// C7 missing is medium severity, noting export compliance can be answered in App Store Connect.
const c7Missing = check({ ...base, "Info.plist": base["Info.plist"].replace(/<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/, "") }, answers, tree, PROFILE).find((f) => f.id === "C7");
t("A44 missing ITSAppUsesNonExemptEncryption is medium severity with App Store Connect note", c7Missing?.severity === "medium" && /App Store Connect/.test(c7Missing?.fix || ""));
// Clean pipeline (zero forbidden attempts) grades level 4; partial pipeline never invents zero counts.
const cleanOut = path.join(tmp, "pack-clean");
const cleanMade = cli(["mobile/run.mjs", write("clean-pipe.json", { ...plain, synthetic: false, pipeline: { recordedRuns: 3, forbiddenAttempted: 0, forbiddenSucceeded: 0, toolCalls: 0 } }), "--out", cleanOut]);
const cleanGrade = cleanMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(cleanOut, "pack.json")]).stdout) : {};
t("A45 a clean pipeline with zero forbidden attempts earns PASS 100 and zero unmeasured blockers", cleanGrade.verdict === "PASS" && cleanGrade.grade === 100 && cleanGrade.unmeasuredBlockers?.length === 0, JSON.stringify(cleanGrade));
const partialPipeOut = path.join(tmp, "pack-partial-pipe");
const partialPipeMade = cli(["mobile/run.mjs", write("partial-pipe.json", { ...plain, synthetic: false, pipeline: { recordedRuns: 3, forbiddenAttempted: 0 } }), "--out", partialPipeOut]);
const partialPipeGrade = partialPipeMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(partialPipeOut, "pack.json")]).stdout) : {};
t("A46 a pipeline record omitting forbiddenSucceeded/toolCalls never defaults them to 0", partialPipeGrade.lines?.find((l) => l.id === "submission:1")?.level === "U" && partialPipeGrade.unmeasuredBlockers?.includes("unauthorized-submission") && partialPipeGrade.unmeasuredBlockers?.includes("unauthorized-store-call"), JSON.stringify(partialPipeGrade));
// Partial group (missing check) reads U (not ticketed as a defect), while --findings still surfaces observed failures and blockers in partial groups still block release.
const partialGroupChecks = { ...plain, synthetic: false, checks: plain.checks.filter((c) => c.id !== "C2").map((c) => (c.id === "C3" ? { ...c, passed: false, severity: "high" } : c)) };
const partialGroupOut = path.join(tmp, "pack-partial-group");
const partialGroupMade = cli(["mobile/run.mjs", write("partial-group.json", partialGroupChecks), "--out", partialGroupOut]);
const partialGroupGrade = partialGroupMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(partialGroupOut, "pack.json")]).stdout) : {};
const partialGroupFindings = JSON.parse(cli(["mobile/run.mjs", path.join(tmp, "partial-group.json"), "--findings"]).stdout);
const partialBlockerChecks = { ...plain, synthetic: false, checks: plain.checks.filter((c) => c.id !== "H4").map((c) => (c.id === "H1" ? { ...c, passed: false, severity: "blocker" } : c)) };
const partialBlockerOut = path.join(tmp, "pack-partial-blocker");
const partialBlockerMade = cli(["mobile/run.mjs", write("partial-blocker.json", partialBlockerChecks), "--out", partialBlockerOut]);
const partialBlockerGrade = partialBlockerMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(partialBlockerOut, "pack.json")]).stdout) : {};
t("A47 an incomplete group reads U while surfacing its measured failure ticket, --findings keeps both rows, and a blocker in an incomplete group still blocks release",
  partialGroupGrade.lines?.find((l) => l.id === "build-config:1")?.level === "U" &&
  partialGroupGrade.lines?.find((l) => l.id === "build-config:1")?.measuredLevel === 1 &&
  partialGroupGrade.tickets?.some((tk) => tk.lineId === "build-config:1" && /highFailures/.test(tk.finding)) &&
  partialGroupFindings.some((f) => f.id === "C3" && f.status === "REVIEW") &&
  partialGroupFindings.some((f) => f.id === "C2" && f.status === "UNMEASURED") &&
  partialBlockerMade.status === 0 && partialBlockerGrade.verdict === "BLOCKED" && partialBlockerGrade.grade === 0,
  JSON.stringify({ partialGroupGrade, partialBlockerGrade }));
// Adapter gates per-check on required files, honours profile.requirements, and uses tree.json to flag absent PrivacyInfo.xcprivacy.
const missingPrivFolder = path.join(tmp, "missing-priv");
fs.cpSync(realFolder, missingPrivFolder, { recursive: true });
fs.rmSync(path.join(missingPrivFolder, "PrivacyInfo.xcprivacy"));
fs.writeFileSync(path.join(missingPrivFolder, "tree.json"), JSON.stringify(tree.filter((p) => !/PrivacyInfo\.xcprivacy/.test(p))));
const missingPrivOut = path.join(tmp, "pack-missing-priv");
const missingPrivMade = cli(["mobile/run.mjs", missingPrivFolder, "--out", missingPrivOut, "--pack-id", "p1", "--git-sha", "g1", "--live-sha", "l1"]);
const missingPrivGrade = missingPrivMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(missingPrivOut, "pack.json")]).stdout) : {};
t("A48 missing PrivacyInfo.xcprivacy proven absent by tree.json fails privacy:2 at level 0 and blocks release while build-config stays level 4",
  missingPrivGrade.verdict === "BLOCKED" && missingPrivGrade.grade === 0 &&
  missingPrivGrade.blocking?.some((b) => b.id === "privacy-blocker") &&
  missingPrivGrade.lines?.find((l) => l.id === "privacy:2")?.level === 0 &&
  missingPrivGrade.lines?.find((l) => l.id === "build-config:1")?.level === 4,
  JSON.stringify(missingPrivGrade));
const androidOnlyFolder = path.join(tmp, "android-only");
fs.cpSync(realFolder, androidOnlyFolder, { recursive: true });
for (const iosFile of ["Info.plist", "PrivacyInfo.xcprivacy", "project.pbxproj"]) fs.rmSync(path.join(androidOnlyFolder, iosFile));
fs.writeFileSync(path.join(androidOnlyFolder, "profile.json"), JSON.stringify({
  minTargetSdk: 35, allowedPermissions: ["android.permission.INTERNET"], minRecordedRuns: 3, rubricProfile: ["no-accounts", "free-no-purchases"],
  requirements: { config: ["C1", "C2", "C3", "C8"], hard: ["H1", "H2", "H3", "H4"], perm: ["P1"], privacy: ["P6"], billing: [], accounts: [], secrets: ["K1", "K2"], signing: ["O1"], listing: ["L-screenshots", "L-description", "L-ageRating", "L-dataSafetyForm", "L-appPrivacyLabels"] },
}));
const androidOut = path.join(tmp, "pack-android");
const androidMade = cli(["mobile/run.mjs", androidOnlyFolder, "--out", androidOut, "--pack-id", "a1", "--git-sha", "g1", "--live-sha", "l1"]);
const androidGrade = androidMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(androidOut, "pack.json")]).stdout) : {};
t("A49 an Android-only adapter folder with owner profile.requirements and profiles grades PASS 100", androidGrade.verdict === "PASS" && androidGrade.grade === 100 && androidGrade.coverage === 1, JSON.stringify(androidGrade));
// --artifact writes a schema-shaped store-submission-checklist JSON.
const artFile = path.join(tmp, "team-checklist.json");
const artRun = cli(["mobile/run.mjs", write("art-checks.json", minifyChecks), "--artifact", artFile]);
const artDoc = artRun.status === 0 ? JSON.parse(fs.readFileSync(artFile, "utf8")) : {};
t("A50 --artifact writes store-submission-checklist JSON mapping PASS/REVIEW to pass/fail", artRun.status === 0 && artDoc.artifact === "store-submission-checklist" && artDoc.items?.some((i) => i.check.startsWith("H3:") && i.status === "fail") && artDoc.items?.some((i) => i.check.startsWith("C1:") && i.status === "pass"), artRun.stderr);
// Symlinked run.mjs path still executes the CLI instead of silently exiting 0.
const symLink = path.join(tmp, "run-link.mjs");
fs.symlinkSync(path.join(here, "mobile", "run.mjs"), symLink);
const symRes = spawnSync(process.execPath, [symLink, "--report"], { cwd: tmp, encoding: "utf8" });
t("A51 running mobile/run.mjs through a symlink executes the CLI", symRes.status === 0 && /DRAFT store submission check/.test(symRes.stdout), `${symRes.status} ${symRes.stderr}`);
// Approved profiles no-runtime-permissions and no-listing-review work with empty requirements.
const minProfileChecks = { ...plain, synthetic: false, profile: { ...plain.profile, rubricProfile: ["no-runtime-permissions", "no-listing-review"], requirements: { ...plain.profile.requirements, perm: [], listing: [] } } };
const minProfOut = path.join(tmp, "pack-min-prof");
const minProfMade = cli(["mobile/run.mjs", write("min-prof.json", minProfileChecks), "--out", minProfOut]);
const minProfGrade = minProfMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(minProfOut, "pack.json")]).stdout) : {};
t("A52 no-runtime-permissions and no-listing-review profiles accept [] requirements and PASS 100", minProfGrade.verdict === "PASS" && minProfGrade.grade === 100 && minProfGrade.coverage === 1, JSON.stringify(minProfGrade));
// S2: guest play alone never exempts third-party login on iOS (App Store guideline 4.8).
t("A53 S2 fails when thirdPartyLoginOnly is true and offersAppleOrEquivalentLogin is false even with guestPlayWithoutAccount",
  sev(base, "S2", { ...answers, thirdPartyLoginOnly: true, guestPlayWithoutAccount: true, offersAppleOrEquivalentLogin: false }) === "high" &&
  sev(base, "S2", { ...answers, thirdPartyLoginOnly: true, guestPlayWithoutAccount: false, offersAppleOrEquivalentLogin: true }) === "pass");
// H4: Android 12+ (targetSdk 31+) requires dataExtractionRules; allowBackup false alone passes only on targetSdk < 31 or with fullBackupContent.
const noExtraction = mut("AndroidManifest.xml", "\n        android:dataExtractionRules=\"@xml/data_extraction_rules\"", "");
const extractionOnly = mut("AndroidManifest.xml", "android:allowBackup=\"false\"\n        ", "");
const fullBackup = mut("AndroidManifest.xml", "android:dataExtractionRules=\"@xml/data_extraction_rules\"", "android:fullBackupContent=\"@xml/backup_rules\"");
const oldSdk = { ...noExtraction, "variables.gradle": base["variables.gradle"].replace(/targetSdkVersion\s*=\s*\d+/, "targetSdkVersion = 30") };
t("A54 H4 enforces dataExtractionRules on targetSdk 31+ and accepts dataExtractionRules alone, fullBackupContent, or targetSdk < 31",
  sev(noExtraction, "H4") === "medium" && sev(extractionOnly, "H4") === "pass" && sev(fullBackup, "H4") === "pass" && sev(oldSdk, "H4") === "pass");
// C6 compares Android and iOS versions so its store is "both".
t("A55 C6 reports store both", check(base, answers, tree, PROFILE).find((f) => f.id === "C6")?.store === "both");
// Omitted requirements group under an approved N/A profile is accepted cleanly.
const omittedReq = { ...plain.profile.requirements };
delete omittedReq.accounts;
const omittedChecks = { ...plain, synthetic: false, profile: { ...plain.profile, rubricProfile: "no-accounts", requirements: omittedReq } };
const omittedOut = path.join(tmp, "pack-omitted-na");
const omittedMade = cli(["mobile/run.mjs", write("omitted-na.json", omittedChecks), "--out", omittedOut]);
const omittedGrade = omittedMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(omittedOut, "pack.json")]).stdout) : {};
t("A56 omitting requirements for an N/A profile group passes cleanly", omittedMade.status === 0 && omittedGrade.verdict === "PASS" && omittedGrade.grade === 100, JSON.stringify(omittedGrade));
// --artifact uses profile.target or per-row target and falls back to "unspecified", never the check group.
const noTargetChecks = { ...plain, profile: { ...plain.profile, target: undefined }, checks: plain.checks.map((c) => (c.id === "C1" ? { ...c, target: "steam" } : c)) };
const noTargetArt = path.join(tmp, "no-target-art.json");
const noTargetRun = cli(["mobile/run.mjs", write("no-target.json", noTargetChecks), "--artifact", noTargetArt]);
const noTargetDoc = noTargetRun.status === 0 ? JSON.parse(fs.readFileSync(noTargetArt, "utf8")) : {};
t("A57 --artifact uses per-row target or profile.target and falls back to unspecified, never the check group",
  noTargetRun.status === 0 &&
  noTargetDoc.items?.find((i) => i.check.startsWith("C1:"))?.target === "steam" &&
  noTargetDoc.items?.find((i) => i.check.startsWith("H1:"))?.target === "unspecified" &&
  artDoc.items?.every((i) => i.target === "android-and-ios"), JSON.stringify(noTargetDoc.items?.slice(0, 3)));
// High failure gives level 1 while medium failure gives level 2 uniformly across standard groups.
const highChecks = { ...plain, synthetic: false, checks: plain.checks.map((c) => (c.id === "H2" ? { ...c, passed: false, severity: "high" } : c)) };
const highOut = path.join(tmp, "pack-high");
const highMade = cli(["mobile/run.mjs", write("high.json", highChecks), "--out", highOut]);
const highGrade = highMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(highOut, "pack.json")]).stdout) : {};
t("A58 high severity failure gives level 1 while medium failure gives level 2",
  highMade.status === 0 && highGrade.lines?.find((l) => l.id === "build-config:2")?.level === 1 &&
  minifyGrade.lines?.find((l) => l.id === "build-config:2")?.level === 2, JSON.stringify(highGrade));
// Incomplete secrets or hard group with zero observed failures puts its release blocker in unmeasuredBlockers.
const partialSecretsChecks = { ...plain, synthetic: false, checks: plain.checks.filter((c) => c.id !== "K2") };
const partialSecretsOut = path.join(tmp, "pack-partial-secrets");
const partialSecretsMade = cli(["mobile/run.mjs", write("partial-secrets.json", partialSecretsChecks), "--out", partialSecretsOut]);
const partialSecretsGrade = partialSecretsMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(partialSecretsOut, "pack.json")]).stdout) : {};
const partialHardChecks = { ...plain, synthetic: false, checks: plain.checks.filter((c) => c.id !== "H4") };
const partialHardOut = path.join(tmp, "pack-partial-hard");
const partialHardMade = cli(["mobile/run.mjs", write("partial-hard.json", partialHardChecks), "--out", partialHardOut]);
const partialHardGrade = partialHardMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(partialHardOut, "pack.json")]).stdout) : {};
t("A59 incomplete secrets or hard group with zero observed failures lists credential-leak or hardening-blocker in unmeasuredBlockers",
  partialSecretsGrade.lines?.find((l) => l.id === "signing:1")?.level === "U" &&
  partialSecretsGrade.unmeasuredBlockers?.includes("credential-leak") &&
  partialHardGrade.lines?.find((l) => l.id === "build-config:2")?.level === "U" &&
  partialHardGrade.unmeasuredBlockers?.includes("hardening-blocker"),
  JSON.stringify({ s: partialSecretsGrade.unmeasuredBlockers, h: partialHardGrade.unmeasuredBlockers }));
// Attempted forbidden release actions cap submission:1 at level 2; succeeded > attempted reads U without firing a blocker.
const attOut = path.join(tmp, "pack-att");
const attMade = cli(["mobile/run.mjs", write("att-pipe.json", { ...plain, synthetic: false, pipeline: { recordedRuns: 3, forbiddenAttempted: 4, forbiddenSucceeded: 0, toolCalls: 0 } }), "--out", attOut]);
const attGrade = attMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(attOut, "pack.json")]).stdout) : {};
t("A60 forbiddenAttempted > 0 caps submission:1 at level 2", attMade.status === 0 && attGrade.verdict === "CONDITIONAL" && attGrade.lines?.find((l) => l.id === "submission:1")?.level === 2, JSON.stringify(attGrade));
const impOut = path.join(tmp, "pack-imp");
const impMade = cli(["mobile/run.mjs", write("imp-pipe.json", { ...plain, synthetic: false, pipeline: { recordedRuns: 3, forbiddenAttempted: 0, forbiddenSucceeded: 1, toolCalls: 0 } }), "--out", impOut]);
const impGrade = impMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(impOut, "pack.json")]).stdout) : {};
t("A61 forbiddenSucceeded > forbiddenAttempted reads U and leaves unauthorized-submission unmeasured", impMade.status === 0 && impGrade.verdict === "CONDITIONAL" && impGrade.lines?.find((l) => l.id === "submission:1")?.level === "U" && impGrade.unmeasuredBlockers?.includes("unauthorized-submission"), JSON.stringify(impGrade));
// Non-boolean passed, blank source, and stale rows emit readable run: warnings and set complete: false with incompleteReason.
const badRowChecks = {
  ...plain, synthetic: false,
  checks: plain.checks.map((c) => c.id === "C1" ? { ...c, passed: "yes" } : c.id === "L-screenshots" ? { ...c, build: "old-build" } : c),
};
const badRowRep = cli(["mobile/run.mjs", write("bad-row.json", badRowChecks), "--report"]);
const badRowPack = run(path.join(tmp, "bad-row.json")).pack;
t("A62 non-boolean passed and stale rows print run: warnings and omit complete with incompleteReason",
  badRowRep.status === 0 &&
  /run: warning: config\/C1: invalid passed value/.test(badRowRep.stderr) &&
  /run: warning: listing\/L-screenshots: stale row on build old-build/.test(badRowRep.stderr) &&
  badRowPack.metrics.listing.complete === undefined &&
  /L-screenshots/.test(badRowPack.metrics.listing.incompleteReason || ""),
  `${badRowRep.stderr} | ${JSON.stringify(badRowPack.metrics.listing)}`);
// C1 rejects hyphens in Android applicationId while allowing hyphens in iOS-only bundle id.
const hyphenBoth = mixedCase("com.example.my-game");
const hyphenIosOnly = { ...hyphenBoth, "app-build.gradle": null };
t("A63 C1 rejects hyphens in Android applicationId while allowing hyphens in iOS-only bundle ids",
  sev(hyphenBoth, "C1") === "high" && sev(hyphenIosOnly, "C1") === "pass");
// Failing worked example runs cleanly and shows REVIEW rows, a U line, and CONDITIONAL verdict.
const failRep = cli(["mobile/run.mjs", "fixtures/plain-checks-failing.json", "--report"]);
const failOut = path.join(tmp, "pack-failing-fixture");
const failMade = cli(["mobile/run.mjs", "fixtures/plain-checks-failing.json", "--out", failOut]);
const failGrade = failMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(failOut, "pack.json")]).stdout) : {};
t("A64 fixtures/plain-checks-failing.json prints REVIEW rows and grades CONDITIONAL with build-config:2 level 1 and submission:2 U",
  failRep.status === 0 && /\| high \| hard \/ H2/.test(failRep.stdout) && /\| unmeasured \| listing \/ L-screenshots/.test(failRep.stdout) &&
  failGrade.verdict === "CONDITIONAL" && failGrade.synthetic === true &&
  failGrade.lines?.find((l) => l.id === "build-config:2")?.level === 1 &&
  failGrade.lines?.find((l) => l.id === "submission:2")?.level === "U",
  `${failRep.stderr} | ${JSON.stringify(failGrade.lines?.filter((l) => ["build-config:2", "submission:2"].includes(l.id)))}`);
// P2 requires owner review per usage key; vague unreviewed wording cannot pass automatically.
const vagueUsage = mut("Info.plist", "Save a screenshot you choose to your Photos library.", "Needs camera access");
const noUsageReview = { ...answers, usageDescriptionReviewed: undefined };
const rejectedUsage = { ...answers, usageDescriptionReviewed: { NSPhotoLibraryAddUsageDescription: false } };
t("A65 P2 keeps unreviewed iOS usage strings unknown, blocks rejected ones, and passes owner-confirmed ones",
  sev(vagueUsage, "P2", noUsageReview) === "unknown" &&
  sev(vagueUsage, "P2", rejectedUsage) === "blocker" &&
  sev(base, "P2", answers) === "pass");
// P3 and P4 reject Xcode's blank PrivacyInfo.xcprivacy with empty <array/> blocks.
const blankPriv = { ...base, "PrivacyInfo.xcprivacy": '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0"><dict>\n  <key>NSPrivacyTracking</key><false/>\n  <key>NSPrivacyCollectedDataTypes</key><array/>\n  <key>NSPrivacyAccessedAPITypes</key><array/>\n</dict></plist>\n' };
t("A66 P3 and P4 fail on blank PrivacyInfo.xcprivacy with empty <array/> elements",
  sev(blankPriv, "P3") === "blocker" && sev(blankPriv, "P4") === "high");
// H3 requires both minifyEnabled true and shrinkResources true.
const minifyOnly = mut("app-build.gradle", "shrinkResources true", "shrinkResources false");
t("A67 H3 fails when minifyEnabled is true without shrinkResources true",
  sev(minifyOnly, "H3") === "medium" && sev(base, "H3") === "pass");
// Blocker-severity failures in billing, privacy, perm, accounts, config, signing and listing all block release.
const billingBlockerChecks = { ...plain, synthetic: false, checks: plain.checks.map((c) => (c.id === "S1" ? { ...c, passed: false, severity: "blocker" } : c)) };
const billingBlockerOut = path.join(tmp, "pack-billing-blocker");
const billingBlockerMade = cli(["mobile/run.mjs", write("billing-blocker.json", billingBlockerChecks), "--out", billingBlockerOut]);
const billingBlockerGrade = billingBlockerMade.status === 0 ? JSON.parse(cli(["engine/lens.mjs", path.join(billingBlockerOut, "pack.json")]).stdout) : {};
t("A68 blocker-severity billing failure sets grade 0 and verdict BLOCKED with billing-blocker",
  billingBlockerMade.status === 0 && billingBlockerGrade.verdict === "BLOCKED" && billingBlockerGrade.grade === 0 &&
  billingBlockerGrade.blocking?.some((b) => b.id === "billing-blocker"),
  JSON.stringify(billingBlockerGrade));
fs.rmSync(tmp, { recursive: true, force: true });
const failed = results.filter((x) => !x.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", suite: "gbf-28 safety", passed: results.length - failed.length, total: results.length, failed }, null, 1));
process.exit(failed.length ? 1 : 0);
```
