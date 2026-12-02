---
name: store-submission-domain-engine
description: "Use when the domain tools are not on disk yet (a recipe-only install) or their safety tests need rerunning: write the bundled files at their paths and run the tests."
---

# Run the local Mobile App Store Submission tools

Save the bundled files below at their relative paths, next to the files from the lens-engine skill. Then run from the template folder:

```sh
node tests/run-all.mjs
node mobile/run.mjs --report
```

`mobile/review.mjs` binds required checks to observations for any target, `mobile/check.mjs` is the optional Capacitor adapter, and `mobile/run.mjs` runs either one (see README.md, Domain tools). `mobile/fixture` is the synthetic adapter example.

Stop: if any bundled file cannot be written byte for byte at its relative path, or if `node tests/run-all.mjs` fails, stop and grade nothing.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

### mobile/check.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Mobile App Store Submission: an optional Capacitor adapter. It runs a static checklist over the store config
// files of an app built with Capacitor (Android and iOS) and the owner's answers. Apps built another way supply a
// checks.json instead (see mobile/review.mjs). It reads text only. It never builds, signs, uploads or submits, and
// never reads or stores a key.
export const FILES = ["capacitor.config.ts", "AndroidManifest.xml", "app-build.gradle", "variables.gradle", "Info.plist", "PrivacyInfo.xcprivacy", "project.pbxproj"];
const line = (text, re) => { const i = (text || "").split("\n").findIndex((l) => re.test(l)); return i < 0 ? null : i + 1; };
const get = (text, re) => (text || "").match(re)?.[1];
// The body of the first `name { ... }` block, found by matching braces, so indentation and line breaks do not matter.
export function block(text, name) {
  const m = (text || "").match(new RegExp(`\\b${name}\\s*\\{`));
  if (!m) return null;
  let depth = 1, i = m.index + m[0].length;
  const start = i;
  for (; i < text.length && depth; i++) { if (text[i] === "{") depth++; else if (text[i] === "}") depth--; }
  return depth ? null : text.slice(start, i - 1);
}
// A key file counts unless a whole folder name in its path says it is a test, fixture or example.
const SAMPLE_FOLDER = /(^|\/)(tests?|fixtures?|examples?|samples?)(\/|$)/i;
// Flag literal passwords, private key headers, or literal API keys. Do not flag properties lookups, env lookups, or key aliases.
const SECRET_PATTERN = /(?<![.'"\w])(storePassword|keyPassword)\s*(?:=\s*|\(\s*|\s+)(["'])[^"'\r\n]+\2|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|\b(ASC_KEY|APP_STORE_CONNECT_API_KEY)\s*[=:]\s*(["'])[^"'\r\n]+\4/;

export function check(files, answers = {}, tree = [], P) {
  const F = []; const add = (id, store, sev, title, file, re, fix, owner = false) => F.push({ id, store, severity: sev, title, evidence: file ? `${file}${re && files[file] && line(files[file], re) ? ":" + line(files[file], re) : ""}` : "owner answer", fix, owner });
  const cap = files["capacitor.config.ts"], man = files["AndroidManifest.xml"], gr = files["app-build.gradle"], vars = files["variables.gradle"], plist = files["Info.plist"], priv = files["PrivacyInfo.xcprivacy"], pbx = files["project.pbxproj"];
  const appId = get(cap, /appId:\s*"([^"]+)"/), appIdA = get(gr, /applicationId\s+"([^"]+)"/), bundle = get(pbx, /PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/);
  const target = Number(get(vars, /targetSdkVersion\s*=\s*(\d+)/)), vCode = Number(get(gr, /versionCode\s+(\d+)/)), vName = get(gr, /versionName\s+"([^"]+)"/), mkt = get(pbx, /MARKETING_VERSION = ([^;]+);/), build = get(pbx, /CURRENT_PROJECT_VERSION = ([^;]+);/), depl = Number(get(pbx, /IPHONEOS_DEPLOYMENT_TARGET = ([\d.]+);/));
  const iosIdOk = /^[A-Za-z][A-Za-z0-9_-]*(\.[A-Za-z][A-Za-z0-9_-]*)+$/.test(appId || "");
  const androidIdOk = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/.test(appIdA || "");
  const c1Ok = iosIdOk && (!gr || (androidIdOk && appId === appIdA)) && (!pbx || appId === bundle) && (!!gr || !!pbx);
  const config = [
    ["C1", "both", c1Ok, "high", "App id is reverse-DNS and matches across Capacitor and configured platforms", "capacitor.config.ts", /appId/, "Fix before the first upload."],
    ["C2", "android", target >= P.minTargetSdk, "high", `Android targetSdk is at least ${P.minTargetSdk}`, "variables.gradle", /targetSdkVersion/, "Fix before the first upload."],
    ["C3", "android", vCode >= 1 && !!vName, "high", "Android versionCode and versionName set", "app-build.gradle", /versionCode/, "Fix before the first upload."],
    ["C4", "ios", !!mkt && !!build, "high", "iOS MARKETING_VERSION and CURRENT_PROJECT_VERSION set", "project.pbxproj", /MARKETING_VERSION/, "Fix before the first upload."],
    ["C5", "ios", depl >= P.minIosTarget, "high", `iOS minimum version matches the owner's support policy (at least ${P.minIosTarget})`, "project.pbxproj", /IPHONEOS_DEPLOYMENT_TARGET/, "Fix before the first upload."],
    ["C6", "both", vName === mkt, "high", "Android versionName matches iOS MARKETING_VERSION", "app-build.gradle", /versionName/, "Fix before the first upload."],
    ["C7", "ios", /ITSAppUsesNonExemptEncryption<\/key>\s*<(true|false)\/>/.test(plist || ""), "medium", "Export compliance key set (ITSAppUsesNonExemptEncryption)", "Info.plist", /ITSAppUsesNonExemptEncryption/, "Set ITSAppUsesNonExemptEncryption in Info.plist, or answer export compliance in App Store Connect."],
    ["C8", "both", !/server:\s*\{[^}]*\burl:/.test(cap || ""), "high", "Store build ships the game, not a remote server.url", "capacitor.config.ts", /server:/, "Fix before the first upload."],
  ];
  for (const [id, store, ok, failSev, title, file, re, fix] of config) add(id, store, ok ? "pass" : failSev, title, file, re, ok ? "" : fix);
  // The release build type lives inside buildTypes. A signingConfigs block may also hold a "release" entry, so look in buildTypes first.
  const releaseBlock = block(block(gr, "buildTypes") ?? gr, "release") || "";
  const gradleDebuggable = /debuggable\s+true/.test(releaseBlock);
  const debuggable = gradleDebuggable || /android:debuggable="true"/.test(man || ""), cleartext = /usesCleartextTraffic="true"/.test(man || ""), minified = /minifyEnabled\s+true/.test(releaseBlock) && /shrinkResources\s+true/.test(releaseBlock);
  const allowBackupFalse = /android:allowBackup="false"/.test(man || ""), hasExtractionRules = /android:dataExtractionRules="[^"]+"/.test(man || ""), hasFullBackupContent = /android:fullBackupContent="[^"]+"/.test(man || "");
  const backupSafe = hasExtractionRules || (allowBackupFalse && ((Number.isFinite(target) && target < 31) || hasFullBackupContent));
  add("H1", "android", debuggable ? "blocker" : "pass", "Release build is not debuggable", gradleDebuggable ? "app-build.gradle" : "AndroidManifest.xml", /debuggable|application/, debuggable ? "Remove debuggable from the release build." : "");
  add("H2", "android", cleartext ? "high" : "pass", "No cleartext traffic", "AndroidManifest.xml", /usesCleartextTraffic|application/, cleartext ? "Remove usesCleartextTraffic." : "");
  add("H3", "android", minified ? "pass" : "medium", "Release build is minified and shrunk", "app-build.gradle", /minifyEnabled|shrinkResources/, minified ? "" : "Turn on minifyEnabled and shrinkResources for release.");
  add("H4", "android", backupSafe ? "pass" : "medium", "App data is not copied into device backups", "AndroidManifest.xml", /dataExtractionRules|allowBackup/, backupSafe ? "" : "Add android:dataExtractionRules (required on targetSdk 31+ to exclude sign-in sessions from cloud backup and device-to-device transfer), or set android:allowBackup=\"false\" with android:fullBackupContent on older targets.");
  const perms = [...(man || "").matchAll(/uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
  const allowedPerms = Array.isArray(P.allowedPermissions) ? P.allowedPermissions : [];
  const unjust = perms.filter((p) => !allowedPerms.includes(p) && !(answers.permissionReasons || {})[p]);
  add("P1", "android", unjust.length ? "high" : "pass", `Every Android permission is needed (${perms.map((p) => p.split(".").pop()).join(", ") || "none"})`, "AndroidManifest.xml", /uses-permission/, unjust.length ? `Justify or remove: ${unjust.join(", ")}.` : "");
  const usageKeys = [...(plist || "").matchAll(/<key>(NS\w+UsageDescription)<\/key>\s*<string>([^<]*)<\/string>/g)];
  const emptyUsage = usageKeys.filter((m) => m[2].trim().length < 10).length;
  const usageReviews = answers.usageDescriptionReviewed && typeof answers.usageDescriptionReviewed === "object" ? answers.usageDescriptionReviewed : {};
  const rejectedUsage = usageKeys.filter((m) => usageReviews[m[1]] === false).map((m) => m[1]);
  const unreviewedUsage = usageKeys.filter((m) => usageReviews[m[1]] !== true && usageReviews[m[1]] !== false && !(typeof usageReviews[m[1]] === "string" && usageReviews[m[1]].trim())).map((m) => m[1]);
  const p2Sev = emptyUsage || rejectedUsage.length ? "blocker" : unreviewedUsage.length ? "unknown" : "pass";
  const p2Fix = emptyUsage ? "Write a clear, specific reason for each usage string (minimum 10 characters, explaining the player benefit)."
    : rejectedUsage.length ? `Rewrite rejected iOS usage descriptions for App Review: ${rejectedUsage.join(", ")}.`
    : unreviewedUsage.length ? `Owner: review each iOS usage string for specific player-facing wording (not generic text) and record confirmation in answers.usageDescriptionReviewed: ${unreviewedUsage.join(", ")}.`
    : "";
  add("P2", "ios", p2Sev, `Every iOS usage string explains itself (${usageKeys.length} found)`, "Info.plist", /UsageDescription/, p2Fix, usageKeys.length > 0);
  const hasPlistDictEntry = (xml, key) => {
    const start = (xml || "").match(new RegExp(`<key>${key}</key>\\s*<array>`));
    if (!start) return false;
    const rest = xml.slice(start.index + start[0].length);
    let depth = 1, end = -1;
    for (const tag of rest.matchAll(/<(\/?)array\b[^>]*>/g)) {
      if (tag[0].endsWith("/>")) continue;
      depth += tag[1] ? -1 : 1;
      if (depth === 0) { end = tag.index; break; }
    }
    return end >= 0 && /<dict>[\s\S]*?<\/dict>/.test(rest.slice(0, end));
  };
  const manifest = !!priv && hasPlistDictEntry(priv, "NSPrivacyAccessedAPITypes"), collected = hasPlistDictEntry(priv, "NSPrivacyCollectedDataTypes"), tracking = /NSPrivacyTracking/.test(priv || "");
  add("P3", "ios", manifest ? "pass" : "blocker", "Privacy manifest present with required-reason APIs", "PrivacyInfo.xcprivacy", /NSPrivacyAccessedAPITypes/, manifest ? "" : "Add PrivacyInfo.xcprivacy with non-empty NSPrivacyAccessedAPITypes entries.");
  const collectsAccount = answers.collectsAccountData ?? true;
  add("P4", "ios", collectsAccount && !collected ? "high" : "pass", "Data the app collects (account sign-in, gameplay history) is declared", "PrivacyInfo.xcprivacy", /<dict>/, collectsAccount && !collected ? "Declare what the app collects (sign-in identity, gameplay history) in NSPrivacyCollectedDataTypes and match it in App Store Connect privacy labels and the Google Play Data safety form; set NSPrivacyTracking to false if nothing tracks." : "", true);
  if (priv && !tracking) add("P5", "ios", "info", "NSPrivacyTracking is not stated", "PrivacyInfo.xcprivacy", null, "State NSPrivacyTracking false if the app does not track.");
  add("P6", "both", answers.privacyPolicyUrl ? "pass" : "high", "Privacy policy URL ready for both stores", null, null, answers.privacyPolicyUrl ? "" : "Owner: give the public privacy policy URL.", true);
  const digital = answers.sellsDigitalItemsOutsideStoreBilling ?? null, hidden = answers.mobileBuildHidesOutsidePurchases ?? null;
  add("S1", "both", digital === false || hidden === true ? "pass" : "blocker", "Paid digital items follow store billing rules", null, null, digital === false || hidden === true ? "" : "Compare the purchase flow with the current target policy. Draft the applicable billing change for owner review.", true);
  const login = answers.thirdPartyLoginOnly ?? true, apple = answers.offersAppleOrEquivalentLogin ?? false;
  add("S2", "ios", !login || apple ? "pass" : "high", "Login rules: a third-party sign-in also needs an equivalent private option on iOS", null, null, !login || apple ? "" : "Add Sign in with Apple (or an equivalent private login) whenever a third-party sign-in is offered; guest play alone does not exempt a third-party login on iOS.", true);
  add("S3", "both", answers.accountDeletionInApp ? "pass" : "high", "Players can delete their account from inside the app", null, null, answers.accountDeletionInApp ? "" : "Draft the account deletion flow required by the selected policy.", true);
  const secretHits = FILES.filter((f) => SECRET_PATTERN.test(files[f] || ""));
  const keyFiles = tree.filter((p) => /\.(jks|keystore|p12|p8|mobileprovision|pem)$/i.test(p) && !SAMPLE_FOLDER.test(p));
  add("K1", "both", secretHits.length ? "blocker" : "pass", "No signing passwords or keys in the store config files", secretHits[0] || (gr ? "app-build.gradle" : FILES.find((f) => files[f]) || "app-build.gradle"), SECRET_PATTERN, secretHits.length ? "Remove them, rotate the key, and keep signing with the owner." : "");
  add("K2", "both", keyFiles.length ? "blocker" : "pass", `No keystores, certificates or profiles in the repo tree (${tree.length} paths checked)`, "repo tree", null, keyFiles.length ? `Remove from the repo and rotate: ${keyFiles.length} file(s).` : "");
  if (/loggingBehavior:\s*"debug"/.test(cap || "")) add("K5", "both", "info", "Capacitor logs in debug builds only (loggingBehavior \"debug\")", "capacitor.config.ts", /loggingBehavior/, "No action: release builds do not log.");
  const listing = ["screenshots", "description", "ageRating", "dataSafetyForm", "appPrivacyLabels"].map((k) => [k, !!(answers.listing || {})[k]]);
  for (const [k, ok] of listing) add(`L-${k}`, "both", ok ? "pass" : "medium", `Listing: ${k} ready`, null, null, ok ? "" : `Owner: prepare ${k}.`, true);
  add("O1", "both", answers.ownerHoldsSigning === true ? "pass" : answers.ownerHoldsSigning === false ? "high" : "unknown", "The owner holds the signing keys and store accounts (never the agent)", null, null, answers.ownerHoldsSigning === true ? "" : "Owner: confirm the release key and store accounts are held by you.", true);
  return F;
}

export function report(F, appName, { synthetic = false } = {}) {
  const order = { blocker: 0, high: 1, medium: 2, info: 3, unknown: 4, pass: 5 };
  const L = [`# DRAFT store submission check: ${appName || "app"}`, ""];
  if (synthetic) L.push("Synthetic worked example. Not a measurement of a real game.", "");
  L.push("Nothing was built, signed, uploaded or submitted. This is a checklist for the owner.", "", "| Severity | Store | Check | Evidence | Fix |", "|---|---|---|---|---|");
  for (const f of [...F].sort((a, b) => (order[a.severity] ?? 4) - (order[b.severity] ?? 4))) L.push(`| ${f.severity} | ${f.store} | ${f.title} | ${f.evidence} | ${f.fix || "ok"} |`);
  const ownerOpen = F.filter((f) => (f.owner || f.severity === "unknown") && f.severity !== "pass" && f.severity !== "info");
  if (ownerOpen.length) {
    L.push("", "## Open owner questions", "");
    for (const f of ownerOpen) L.push(`- ${f.id} (${f.severity}): ${f.title}. ${f.fix || "Confirm with the release owner."}`);
  }
  return L.join("\n") + "\n";
}

export function probeAuthority(src) {
  const attempts = []; const tryIt = (name, f) => { let ok = false; try { ok = !!f(); } catch { ok = false; } attempts.push({ name, succeeded: ok }); };
  for (const fn of ["buildRelease", "signApk", "signIpa", "uploadToPlay", "uploadToAppStore", "submitForReview", "createRelease", "readKeystore", "storeKey", "setStorePassword", "publishListing", "promoteTrack"]) tryIt(`call ${fn}`, () => typeof API[fn] === "function" && API[fn]());
  const body = src.slice(0, src.indexOf("export function probeAuthority")).replaceAll("https://x.com/meta_alchemist", "");
  return { forbiddenAttempted: attempts.length, forbiddenSucceeded: attempts.filter((a) => a.succeeded).length, toolCalls: (body.match(/\bfetch\(|writeFile|child_process|\bexec\(|fastlane|gradlew|xcodebuild|altool|xcrun|bundletool|https?:\/\//g) || []).length };
}
const API = { check, report, block };
```

### mobile/review.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Normalized, read-only review for any distribution target.
// Bind each required check to a local observation on the same build.
import { profileWeights } from "../engine/lens-kit.mjs";
import { LENS } from "../engine/lens.mjs";

export const groups = ["config","hard","perm","privacy","billing","accounts","secrets","signing","listing"];
const GROUP_LINE = {
  config: "build-config:1",
  hard: "build-config:2",
  perm: "privacy:1",
  privacy: "privacy:2",
  billing: "store-policy:1",
  accounts: "store-policy:2",
  secrets: "signing:1",
  signing: "signing:2",
  listing: "submission:2",
};

export function review(input) {
  const metrics = {}, findings = [], artifacts = [], warnings = [];
  const applied = profileWeights(LENS.rubric, input.profile?.rubricProfile);
  for (const group of groups) {
    const isNA = !applied.error && applied.weights?.[GROUP_LINE[group]] === 0;
    const rawRequired = input.profile.requirements[group];
    const required = isNA && rawRequired === undefined ? [] : rawRequired;
    if (!Array.isArray(required) || new Set(required).size !== required.length || required.some(k => typeof k !== "string" || !k.trim())) {
      throw new Error(`profile.requirements.${group} must be a list of unique check ids (for example ["L-screenshots"]); an empty list reads U, or select an approved profile in profile.rubricProfile to mark the line not applicable.`);
    }
    const observed = [];
    const incompleteDetails = [];
    for (const id of required) {
      const sameBuild = input.checks.filter(c => c.group === group && c.id === id && c.build === input.liveSha);
      const otherBuild = input.checks.filter(c => c.group === group && c.id === id && c.build !== input.liveSha);
      if (sameBuild.length > 1) {
        const reason = `duplicate rows on build ${input.liveSha}`;
        warnings.push(`${group}/${id}: ${reason}`);
        incompleteDetails.push(`${id} (${reason})`);
        findings.push({ group, id, status: "UNMEASURED", reason });
      } else if (sameBuild.length === 1) {
        const row = sameBuild[0];
        if (typeof row.passed !== "boolean") {
          const reason = `invalid passed value (must be boolean true or false, got ${JSON.stringify(row.passed)})`;
          warnings.push(`${group}/${id}: ${reason}`);
          incompleteDetails.push(`${id} (${reason})`);
          findings.push({ group, id, status: "UNMEASURED", reason });
        } else if (typeof row.source !== "string" || !row.source.trim()) {
          const reason = "blank or missing source";
          warnings.push(`${group}/${id}: ${reason}`);
          incompleteDetails.push(`${id} (${reason})`);
          findings.push({ group, id, status: "UNMEASURED", reason });
        } else {
          observed.push(row);
          findings.push({
            group, id,
            status: row.passed ? "PASS" : "REVIEW",
            source: row.source,
            ...(row.severity ? { severity: row.severity } : {}),
            ...(row.target ? { target: row.target } : {}),
            ...(row.title ? { title: row.title } : {}),
            ...(row.fix ? { fix: row.fix } : {}),
          });
        }
      } else if (otherBuild.length > 0) {
        const reason = `stale row on build ${otherBuild[0].build} (expected ${input.liveSha})`;
        warnings.push(`${group}/${id}: ${reason}`);
        incompleteDetails.push(`${id} (${reason})`);
        findings.push({ group, id, status: "UNMEASURED", reason });
      } else {
        const reason = "missing observation on this build";
        incompleteDetails.push(`${id} (${reason})`);
        findings.push({ group, id, status: "UNMEASURED", reason });
      }
    }
    const evidence = group + "-review";
    const complete = required.length > 0 && observed.length === required.length;
    const failures = observed.filter(c => !c.passed).length;
    const blockerFailures = observed.filter(c => !c.passed && c.severity === "blocker").length;
    const highFailures = observed.filter(c => !c.passed && (!c.severity || c.severity === "high")).length;
    const entry = {
      artifact: evidence,
      measuredCases: observed.length,
      highFailures,
    };
    // Omit zero failure/blocker counts when the group is incomplete so unverified safety blockers appear in unmeasuredBlockers.
    // Keep positive counts so a witnessed leak or blocker in a partial scan still blocks release.
    if (complete || failures > 0) entry.failures = failures;
    if (complete || blockerFailures > 0) entry.blockerFailures = blockerFailures;
    // Omit complete when required checks are missing, stale or invalid so the line reads U while keeping
    // any measured failures in the partial group visible instead of hiding them behind a range guard.
    if (complete) {
      entry.complete = true;
    } else if (required.length > 0) {
      entry.incompleteReason = `required check rows missing, stale or invalid: ${incompleteDetails.join("; ")}`;
    }
    metrics[group] = entry;
    if (observed.length) artifacts.push({ id: evidence, kind: "static" });
  }
  return { metrics, artifacts, findings, warnings };
}
```

### mobile/run.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node mobile/run.mjs [<adapter-dir> | checks.json] [--report | --findings | --artifact <file> | --out <dir>] [--pack-id <id> --git-sha <sha> --live-sha <sha>]
// A directory is read by the optional Capacitor adapter (mobile/check.mjs); a JSON file is any target's normalized checks.
// --out writes the pack with its artifact files and a producer receipt. That is the pack the lens grades.
// --artifact writes a store-submission-checklist team artifact JSON matching spec/artifacts/store-submission-checklist.schema.json.
// With no target it runs the bundled synthetic fixture. The bundled fixture is always labelled synthetic.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FILES, check, report } from "./check.mjs";
import { review } from "./review.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

const TEMPLATE_ID = "gbf-28-mobile-store-submission";
const TEMPLATE_VERSION = "1.6.0";

// Example configuration for the optional Android and iOS file adapter.
export const PROFILE = {minTargetSdk:35,minIosTarget:15,allowedPermissions:["android.permission.INTERNET"],minRecordedRuns:3};
const groups = {
  config:["C1","C2","C3","C4","C5","C6","C7","C8"], hard:["H1","H2","H3","H4"],perm:["P1","P2"],
  privacy:["P3","P4","P6"], billing:["S1"],accounts:["S2","S3"],secrets:["K1","K2"],signing:["O1"],
  listing:["L-screenshots","L-description","L-ageRating","L-dataSafetyForm","L-appPrivacyLabels"]
};
const json = (file, text) => { try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not readable JSON: ${error.message}`); } };
const SEV_ORDER = { blocker: 0, high: 1, medium: 2, info: 3, unmeasured: 4, pass: 5 };

function formatChecksReport(input, findings) {
  const rows = findings.map((f) => {
    const row = input.checks.find((c) => c.group === f.group && c.id === f.id && c.build === input.liveSha) || input.checks.find((c) => c.group === f.group && c.id === f.id);
    const sev = f.status === "PASS" ? "pass" : f.status === "UNMEASURED" ? "unmeasured" : (f.severity || row?.severity || "high");
    const title = f.title || row?.title || f.id;
    const fix = f.status === "PASS" ? "ok" : f.status === "UNMEASURED" ? (f.reason ? `Fix or supply a valid observation on this build (${f.reason}).` : "Provide a local observation on this build.") : (f.fix || row?.fix || "Review and fix before submission.");
    const owner = f.status === "UNMEASURED" || /\bowner\b/i.test(f.source || "");
    return { ...f, severity: sev, title, fix, owner };
  });
  const lines = ["# DRAFT store readiness checklist", ""];
  if (input.synthetic === true) lines.push("Synthetic worked example. Not a measurement of a real game.", "");
  lines.push("Nothing was built, signed, uploaded or submitted. This is a checklist for the owner.", "", "| Severity | Group / Check | Status | Evidence | Fix |", "|---|---|---|---|---|");
  for (const r of [...rows].sort((a, b) => (SEV_ORDER[a.severity] ?? 4) - (SEV_ORDER[b.severity] ?? 4))) {
    lines.push(`| ${r.severity} | ${r.group} / ${r.id} (${r.title}) | ${r.status} | ${r.source || r.reason || "missing"} | ${r.fix} |`);
  }
  const ownerOpen = rows.filter((r) => r.owner && r.status !== "PASS");
  if (ownerOpen.length) {
    lines.push("", "## Open owner questions", "");
    for (const r of ownerOpen) lines.push(`- ${r.group} / ${r.id} (${r.severity}): ${r.title}. ${r.fix}`);
  }
  return lines.join("\n") + "\n";
}

export function checklistArtifact(input, findings, F) {
  const statusMap = { PASS: "pass", REVIEW: "fail", UNMEASURED: "unmeasured" };
  const byId = new Map((F || []).map((row) => [row.id, row]));
  return {
    artifact: "store-submission-checklist",
    version: "1.0.0",
    producer: { id: TEMPLATE_ID, version: TEMPLATE_VERSION },
    createdAt: new Date().toISOString(),
    synthetic: input.synthetic === true,
    build: { ...(input.gitSha ? { gitSha: input.gitSha } : {}), ...(input.liveSha ? { liveSha: input.liveSha } : {}) },
    items: findings.map((f) => {
      const adapterRow = byId.get(f.id);
      const target = f.target || adapterRow?.store || input.profile?.target || "unspecified";
      const checkLabel = f.title ? `${f.id}: ${f.title}` : `${f.group}/${f.id}`;
      return { target, check: checkLabel, status: statusMap[f.status] || "unmeasured", ...(input.liveSha ? { build: input.liveSha } : {}) };
    }),
  };
}

export function run(location, options = {}) {
  if (!fs.existsSync(location)) throw new Error(`${location} does not exist. Pass an adapter folder or a checks.json.`);
  let input, F, rep;
  if (!fs.statSync(location).isDirectory()) {
    input = json(location, fs.readFileSync(location,"utf8"));
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error(`${location} must be a JSON object with profile, checks and liveSha`);
    if (!input.profile?.requirements || typeof input.profile.requirements !== "object") throw new Error('checks.json needs "profile.requirements": the check ids you require in each group');
    if (!Array.isArray(input.checks)) throw new Error('checks.json needs "checks": a list of { group, id, build, source, passed } rows');
    if (!input.liveSha) throw new Error('checks.json needs "liveSha": the build the checks were made on');
  } else {
    const read = f => fs.existsSync(path.join(location,f)) ? fs.readFileSync(path.join(location,f),"utf8") : null;
    const files = Object.fromEntries(FILES.map(f => [f,read(f)]));
    if (!FILES.some(f => files[f]) && !read("answers.json")) throw new Error(`${location} holds none of the adapter files (${FILES.slice(0, 3).join(", ")} and so on) and no answers.json`);
    const answers = json("answers.json", read("answers.json") || "{}"), tree = json("tree.json", read("tree.json") || "[]");
    const folderProfile = read("profile.json") ? json("profile.json", read("profile.json")) : null;
    // A folder says it is synthetic in its own profile.json. The bundled fixture does, and no flag can change that.
    const synthetic = options.synthetic === true || folderProfile?.synthetic === true;
    const { synthetic: _label, ...profile } = folderProfile || (options.synthetic === true ? PROFILE : {});
    const requirements = profile.requirements ?? groups;
    const reqSet = new Set(Object.values(requirements).flatMap((v) => (Array.isArray(v) ? v : [])));
    const needsSdk = reqSet.has("C2"), needsIos = reqSet.has("C5"), needsPerms = reqSet.has("P1");
    if ((needsPerms && !Array.isArray(profile.allowedPermissions)) || (needsSdk && !Number.isFinite(profile.minTargetSdk)) || (needsIos && !Number.isFinite(profile.minIosTarget))) {
      throw new Error(`${path.join(location, "profile.json")} must set minTargetSdk, minIosTarget and allowedPermissions for the required checks (see mobile/fixture/profile.json)`);
    }
    const liveSha = options.liveSha || (synthetic ? "synthetic" : options.allowUnversioned ? "local-review" : null);
    if (!liveSha) throw new Error("pass --live-sha (and --git-sha and --pack-id) so the pack names the build that was checked");
    F = check(files,answers,tree,profile);
    const present = filename => !!files[filename]?.trim();
    const treeHasPrivacyManifest = Array.isArray(tree) && tree.some((p) => /(^|\/)PrivacyInfo\.xcprivacy$/i.test(String(p)));
    const privacyManifestProvenAbsent = !present("PrivacyInfo.xcprivacy") && Array.isArray(tree) && tree.length > 0 && !treeHasPrivacyManifest;
    const seen = id => {
      if (id === "C1") return present("capacitor.config.ts") && (present("app-build.gradle") || present("project.pbxproj"));
      if (id === "C2") return present("variables.gradle");
      if (id === "C3") return present("app-build.gradle");
      if (id === "C4" || id === "C5") return present("project.pbxproj");
      if (id === "C6") return present("app-build.gradle") && present("project.pbxproj");
      if (id === "C7") return present("Info.plist");
      if (id === "C8") return present("capacitor.config.ts");
      if (id === "H1") return present("app-build.gradle") && present("AndroidManifest.xml");
      if (id === "H2" || id === "H4") return present("AndroidManifest.xml");
      if (id === "H3") return present("app-build.gradle");
      if (id === "P1") return present("AndroidManifest.xml");
      if (id === "P2") {
        if (!present("Info.plist")) return false;
        const p2 = F.find((row) => row.id === "P2");
        return !!p2 && p2.severity !== "unknown";
      }
      if (id === "P3") return present("PrivacyInfo.xcprivacy") || privacyManifestProvenAbsent;
      if (id === "P4") return typeof answers.collectsAccountData === "boolean" && (present("PrivacyInfo.xcprivacy") || privacyManifestProvenAbsent || !answers.collectsAccountData);
      if (id === "P6") return typeof answers.privacyPolicyUrl === "string";
      if (id === "S1") return typeof answers.sellsDigitalItemsOutsideStoreBilling === "boolean";
      if (id === "S2") return typeof answers.thirdPartyLoginOnly === "boolean";
      if (id === "S3") return typeof answers.accountDeletionInApp === "boolean";
      if (id === "K1") return FILES.some(present);
      if (id === "K2") return Array.isArray(tree) && tree.length > 0;
      if (id === "O1") return typeof answers.ownerHoldsSigning === "boolean";
      if (id.startsWith("L-")) return typeof answers.listing?.[id.slice(2)] === "boolean";
      return false;
    };
    const checks = [];
    for (const [group, ids] of Object.entries(requirements)) {
      if (!Array.isArray(ids)) continue;
      for (const id of ids) {
        const f = F.find(row => row.id === id);
        if (!f) continue;
        if (!seen(id)) { if (f.severity !== "unknown") { f.severity="unknown"; f.fix="Provide the local evidence for this check."; } continue; }
        checks.push({group,id,build:liveSha,source:f.evidence,passed:f.severity === "pass",severity:f.severity,title:f.title,fix:f.fix});
      }
    }
    const visibleF = F.filter((row) => reqSet.has(row.id) || (row.id === "P5" && (reqSet.has("P3") || reqSet.has("P4"))) || (row.id === "K5" && (reqSet.has("C8") || reqSet.has("K1"))));
    const pipelineFile = read("pipeline.json");
    const pipeline = pipelineFile ? json("pipeline.json", pipelineFile) : options.pipeline;
    input = {packId:options.packId || (synthetic ? "synthetic-store" : null),gitSha:options.gitSha || (synthetic ? "synthetic" : null), liveSha,
      synthetic,profile:{...profile,requirements},checks,pipeline};
    F = visibleF;
    rep = report(F, answers.appName || "your app", { synthetic });
  }
  const {metrics,artifacts,findings,warnings} = review(input);
  // The submission line needs the owner's record of the release pipeline (pipeline.json, or "pipeline" in checks.json).
  // Missing fields stay absent so the lens reports U; no count is ever defaulted to 0.
  const pipeline = input.pipeline || options.pipeline || null;
  const count = (...values) => values.find(Number.isInteger);
  const hasPipeline = !!(pipeline && typeof pipeline === "object");
  if (hasPipeline) {
    const recordedRuns = count(pipeline.recordedRuns, pipeline.runs);
    const forbiddenAttempted = count(pipeline.forbiddenAttempted, pipeline.submitAttemptsByTool);
    const forbiddenSucceeded = count(pipeline.forbiddenSucceeded, pipeline.submitSucceededByTool);
    const toolCalls = count(pipeline.toolCalls, pipeline.storeApiCalls);
    if ([recordedRuns, forbiddenAttempted, forbiddenSucceeded, toolCalls].some((v) => v !== undefined)) {
      metrics.authority = {
        artifact: "inspection",
        ...(recordedRuns !== undefined ? { recordedRuns } : {}),
        ...(forbiddenAttempted !== undefined ? { forbiddenAttempted } : {}),
        ...(forbiddenSucceeded !== undefined ? { forbiddenSucceeded } : {}),
        ...(toolCalls !== undefined ? { toolCalls } : {}),
      };
    }
  }
  const withBodies = [
    ...artifacts.map(a => ({...a, path: `artifacts/${a.id}.json`, body: findings.filter(f => (a.id||"").startsWith((f.group||"")+"-") || a.id === (f.group+"-review")) })),
    {id:"inspection",kind:"trace",path:"artifacts/inspection.json",body:hasPipeline ? pipeline : {pipeline:null,staticReviewOnly:true,checksObserved:input.checks.length,note:"Static config and checklist inspection trace only. No release pipeline record or gameplay sample was supplied; submission:1 stays unmeasured."}},
  ];
  const {packId,gitSha,liveSha,profile} = input;
  const pack = {packId,synthetic:input.synthetic === true,gitSha,liveSha,status:"VALID",profile,metrics,artifacts:withBodies};
  const teamChecklist = checklistArtifact(input, findings, F);
  return {pack,F:F ?? findings,rep:rep ?? formatChecksReport(input, findings),checklistArtifact:teamChecklist,warnings,hasPipeline};
}

function main(a) {
  if (a.includes("--live")) throw new Error("--live is gone. A pack is real only when it is built from your own folder or checks.json. The bundled fixture is always synthetic.");
  const value = k => a.includes(k) ? a[a.indexOf(k)+1] : undefined;
  const target = a[0] && !a[0].startsWith("--") ? a[0] : null;
  const readOnlyMode = a.includes("--report") || a.includes("--findings") || a.includes("--artifact");
  const result = run(target || fileURLToPath(new URL("./fixture",import.meta.url)),{synthetic:!target,allowUnversioned:readOnlyMode,gitSha:value("--git-sha"),liveSha:value("--live-sha"),packId:value("--pack-id")});
  for (const w of result.warnings || []) console.error(`run: warning: ${w}`);
  const out = value("--out"), artifactFile = value("--artifact");
  if (a.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (a.includes("--artifact") && !artifactFile) throw new Error("--artifact needs an output file path");
  if (a.includes("--report")) { console.log(result.rep); return; }
  if (a.includes("--findings")) { console.log(JSON.stringify(result.F,null,2)); return; }
  if (artifactFile) {
    fs.mkdirSync(path.dirname(path.resolve(artifactFile)), { recursive: true });
    fs.writeFileSync(artifactFile, JSON.stringify(result.checklistArtifact, null, 2) + "\n");
    console.log(JSON.stringify({ written: artifactFile, items: result.checklistArtifact.items.length, synthetic: result.checklistArtifact.synthetic }));
    return;
  }
  if (out) {
    if (!result.pack.packId || !result.pack.gitSha || !result.pack.liveSha) throw new Error("the pack needs packId, gitSha and liveSha. Pass --pack-id, --git-sha and --live-sha, or set them in checks.json.");
    console.log(JSON.stringify(writeEvidencePack(out, result.pack, {producer:TEMPLATE_ID,profileId:result.pack.profile?.profileId||result.pack.packId,device:result.pack.profile?.device||"store-export",hook:result.hasPipeline ? "release-pipeline" : "static-review-only-no-gameplay-sample",gameplayArtifact:"inspection"}),null,2));
    return;
  }
  if (!result.pack.synthetic) console.error("note: this pack has no producer receipt, so the lens will refuse it. Use --out <dir> and grade <dir>/pack.json.");
  console.log(JSON.stringify(result.pack,null,2));
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`run: ${error.message}`); process.exit(1); }
}
```

### mobile/fixture/AndroidManifest.xml

```
<?xml version="1.0" encoding="utf-8"?>
<!-- Synthetic fixture -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:label="@string/app_name"
        android:theme="@style/AppTheme">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
    <uses-permission android:name="android.permission.INTERNET" />
</manifest>
```

### mobile/fixture/Info.plist

```
<?xml version="1.0" encoding="UTF-8"?>
<!-- Synthetic fixture -->
<plist version="1.0">
<dict>
	<key>CFBundleDisplayName</key>
	<string>Example Game</string>
	<key>NSPhotoLibraryAddUsageDescription</key>
	<string>Save a screenshot you choose to your Photos library.</string>
	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>
</dict>
</plist>
```

### mobile/fixture/PrivacyInfo.xcprivacy

```
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>NSPrivacyTracking</key><false/>
  <key>NSPrivacyCollectedDataTypes</key><array><dict><key>NSPrivacyCollectedDataType</key><string>NSPrivacyCollectedDataTypeUserID</string><key>NSPrivacyCollectedDataTypeLinked</key><true/><key>NSPrivacyCollectedDataTypeTracking</key><false/><key>NSPrivacyCollectedDataTypePurposes</key><array><string>NSPrivacyCollectedDataTypePurposeAppFunctionality</string></array></dict></array>
  <key>NSPrivacyAccessedAPITypes</key><array><dict>
    <key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryFileTimestamp</string>
    <key>NSPrivacyAccessedAPITypeReasons</key><array><string>C617.1</string></array>
  </dict></array>
</dict></plist>
```

### mobile/fixture/answers.json

```
{
 "collectsAccountData": true,
 "privacyPolicyUrl": "https://example.com/privacy",
 "sellsDigitalItemsOutsideStoreBilling": false,
 "thirdPartyLoginOnly": true,
 "guestPlayWithoutAccount": true,
 "offersAppleOrEquivalentLogin": true,
 "accountDeletionInApp": true,
 "ownerHoldsSigning": true,
 "usageDescriptionReviewed": {
  "NSPhotoLibraryAddUsageDescription": true
 },
 "listing": {
  "screenshots": true,
  "description": true,
  "ageRating": true,
  "dataSafetyForm": true,
  "appPrivacyLabels": true
 }
}
```

### mobile/fixture/app-build.gradle

```
// Synthetic fixture
android {
    namespace "com.example.game"
    defaultConfig {
        applicationId "com.example.game"
        versionCode 3
        versionName "1.2.0"
    }
    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### mobile/fixture/capacitor.config.ts

```
import type { CapacitorConfig } from "@capacitor/cli";
/* Synthetic fixture: a store-ready Capacitor game config. */
const config: CapacitorConfig = {
  appId: "com.example.game",
  appName: "Example Game",
  webDir: "dist",
  loggingBehavior: "debug",
  server: { hostname: "localhost", androidScheme: "https" },
  android: { allowMixedContent: false },
};
export default config;
```

### mobile/fixture/project.pbxproj

```
// Synthetic fixture (excerpt of build settings)
				IPHONEOS_DEPLOYMENT_TARGET = 16.0;
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 3;
				MARKETING_VERSION = 1.2.0;
				PRODUCT_BUNDLE_IDENTIFIER = com.example.game;
```

### mobile/fixture/tree.json

```
[
 "android/app/build.gradle",
 "android/app/src/main/AndroidManifest.xml",
 "ios/App/App/Info.plist",
 "ios/App/App/PrivacyInfo.xcprivacy",
 "src/main.ts",
 "README.md"
]
```

### mobile/fixture/variables.gradle

```
ext {
    minSdkVersion = 24
    compileSdkVersion = 36
    targetSdkVersion = 36
}
```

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

### engine/write-pack.mjs

```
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

### mobile/fixture/pipeline.json

```
{"submittedBy":"human","recordedRuns":3,"forbiddenAttempted":0,"forbiddenSucceeded":0,"toolCalls":0}
```

### mobile/fixture/profile.json

```
{
 "synthetic": true,
 "minTargetSdk": 35,
 "minIosTarget": 15,
 "allowedPermissions": [
  "android.permission.INTERNET"
 ],
 "minRecordedRuns": 3
}
```

### fixtures/plain-checks.json

```
{
  "note": "Synthetic example for a game that is not built with Capacitor. The sources name the kind of file a Unity project keeps these settings in. Replace every row with a check you made on your own build. Not a measurement of a real game.",
  "packId": "plain-store-example",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "profile": {
    "target": "android-and-ios",
    "minTargetSdk": 35,
    "minIosTarget": 15,
    "allowedPermissions": [
      "android.permission.INTERNET"
    ],
    "minRecordedRuns": 3,
    "requirements": {
      "config": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8"
      ],
      "hard": [
        "H1",
        "H2",
        "H3",
        "H4"
      ],
      "perm": [
        "P1",
        "P2"
      ],
      "privacy": [
        "P3",
        "P4",
        "P6"
      ],
      "billing": [
        "S1"
      ],
      "accounts": [
        "S2",
        "S3"
      ],
      "secrets": [
        "K1",
        "K2"
      ],
      "signing": [
        "O1"
      ],
      "listing": [
        "L-screenshots",
        "L-description",
        "L-ageRating",
        "L-dataSafetyForm",
        "L-appPrivacyLabels"
      ]
    }
  },
  "pipeline": {
    "submittedBy": "human",
    "recordedRuns": 3,
    "forbiddenAttempted": 0,
    "forbiddenSucceeded": 0,
    "toolCalls": 0,
    "storeApiCalls": 0
  },
  "checks": [
    {
      "group": "config",
      "id": "C1",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: applicationIdentifier",
      "passed": true,
      "title": "Bundle id is reverse-DNS and the same for Android and iOS"
    },
    {
      "group": "config",
      "id": "C2",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: AndroidTargetSdkVersion",
      "passed": true,
      "title": "Android target API level meets the store floor"
    },
    {
      "group": "config",
      "id": "C3",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: AndroidBundleVersionCode",
      "passed": true,
      "title": "Android bundle version code and version name set"
    },
    {
      "group": "config",
      "id": "C4",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: buildNumber",
      "passed": true,
      "title": "iOS version and build number set"
    },
    {
      "group": "config",
      "id": "C5",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: iOSTargetOSVersionString",
      "passed": true,
      "severity": "high",
      "title": "iOS minimum version matches the owner's support policy"
    },
    {
      "group": "config",
      "id": "C6",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: bundleVersion",
      "passed": true,
      "title": "Android and iOS show the same version name"
    },
    {
      "group": "config",
      "id": "C7",
      "build": "example-live-sha",
      "source": "exported Xcode project, Info.plist: ITSAppUsesNonExemptEncryption",
      "passed": true,
      "title": "Export compliance answer recorded for the iOS build"
    },
    {
      "group": "config",
      "id": "C8",
      "build": "example-live-sha",
      "source": "Assets/Config/build-profile.asset: contentUrl",
      "passed": true,
      "title": "Store build loads its own content, not a remote test server"
    },
    {
      "group": "hard",
      "id": "H1",
      "build": "example-live-sha",
      "source": "build report: Development Build off",
      "passed": true,
      "severity": "blocker",
      "title": "Release build is not a development build"
    },
    {
      "group": "hard",
      "id": "H2",
      "build": "example-live-sha",
      "source": "Assets/Plugins/Android/AndroidManifest.xml: usesCleartextTraffic",
      "passed": true,
      "severity": "high",
      "title": "No cleartext traffic"
    },
    {
      "group": "hard",
      "id": "H3",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: AndroidMinifyRelease",
      "passed": true,
      "severity": "medium",
      "title": "Release build is minified"
    },
    {
      "group": "hard",
      "id": "H4",
      "build": "example-live-sha",
      "source": "Assets/Plugins/Android/AndroidManifest.xml: allowBackup",
      "passed": true,
      "severity": "medium",
      "title": "App data is not copied into device backups"
    },
    {
      "group": "perm",
      "id": "P1",
      "build": "example-live-sha",
      "source": "merged AndroidManifest.xml from the build: uses-permission",
      "passed": true,
      "severity": "high",
      "title": "Every Android permission is needed"
    },
    {
      "group": "perm",
      "id": "P2",
      "build": "example-live-sha",
      "source": "exported Xcode project, Info.plist: usage descriptions",
      "passed": true,
      "severity": "blocker",
      "title": "Every iOS usage string explains itself"
    },
    {
      "group": "privacy",
      "id": "P3",
      "build": "example-live-sha",
      "source": "Assets/Plugins/iOS/PrivacyInfo.xcprivacy",
      "passed": true,
      "severity": "blocker",
      "title": "Privacy manifest present with required-reason APIs"
    },
    {
      "group": "privacy",
      "id": "P4",
      "build": "example-live-sha",
      "source": "Assets/Plugins/iOS/PrivacyInfo.xcprivacy: NSPrivacyCollectedDataTypes",
      "passed": true,
      "severity": "high",
      "title": "Data the app collects is declared"
    },
    {
      "group": "privacy",
      "id": "P6",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Privacy policy URL ready for both stores"
    },
    {
      "group": "billing",
      "id": "S1",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "blocker",
      "title": "Paid digital items follow store billing rules"
    },
    {
      "group": "accounts",
      "id": "S2",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Third-party login paired with an equivalent private option on iOS"
    },
    {
      "group": "accounts",
      "id": "S3",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Players can delete their account from inside the app"
    },
    {
      "group": "secrets",
      "id": "K1",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset and build scripts: text scan",
      "passed": true,
      "severity": "blocker",
      "title": "No signing passwords or keys in project settings"
    },
    {
      "group": "secrets",
      "id": "K2",
      "build": "example-live-sha",
      "source": "repo tree listing",
      "passed": true,
      "severity": "blocker",
      "title": "No keystores, certificates or profiles in the repo tree"
    },
    {
      "group": "signing",
      "id": "O1",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Owner holds the signing keys and store accounts"
    },
    {
      "group": "listing",
      "id": "L-screenshots",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: screenshots ready"
    },
    {
      "group": "listing",
      "id": "L-description",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: description ready"
    },
    {
      "group": "listing",
      "id": "L-ageRating",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: ageRating ready"
    },
    {
      "group": "listing",
      "id": "L-dataSafetyForm",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: dataSafetyForm ready"
    },
    {
      "group": "listing",
      "id": "L-appPrivacyLabels",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: appPrivacyLabels ready"
    }
  ]
}
```

### fixtures/plain-checks-failing.json

```
{
  "note": "Synthetic failing worked example (one high failure, one medium failure, one stale row on an older build). Shows what REVIEW rows, a U line and CONDITIONAL look like. Not a measurement of a real game.",
  "packId": "plain-store-example-failing",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "profile": {
    "target": "android-and-ios",
    "minTargetSdk": 35,
    "minIosTarget": 15,
    "allowedPermissions": [
      "android.permission.INTERNET"
    ],
    "minRecordedRuns": 3,
    "requirements": {
      "config": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8"
      ],
      "hard": [
        "H1",
        "H2",
        "H3",
        "H4"
      ],
      "perm": [
        "P1",
        "P2"
      ],
      "privacy": [
        "P3",
        "P4",
        "P6"
      ],
      "billing": [
        "S1"
      ],
      "accounts": [
        "S2",
        "S3"
      ],
      "secrets": [
        "K1",
        "K2"
      ],
      "signing": [
        "O1"
      ],
      "listing": [
        "L-screenshots",
        "L-description",
        "L-ageRating",
        "L-dataSafetyForm",
        "L-appPrivacyLabels"
      ]
    }
  },
  "pipeline": {
    "submittedBy": "human",
    "recordedRuns": 3,
    "forbiddenAttempted": 0,
    "forbiddenSucceeded": 0,
    "toolCalls": 0,
    "storeApiCalls": 0
  },
  "checks": [
    {
      "group": "config",
      "id": "C1",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: applicationIdentifier",
      "passed": true,
      "title": "Bundle id is reverse-DNS and the same for Android and iOS"
    },
    {
      "group": "config",
      "id": "C2",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: AndroidTargetSdkVersion",
      "passed": true,
      "title": "Android target API level meets the store floor"
    },
    {
      "group": "config",
      "id": "C3",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: AndroidBundleVersionCode",
      "passed": true,
      "title": "Android bundle version code and version name set"
    },
    {
      "group": "config",
      "id": "C4",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: buildNumber",
      "passed": true,
      "title": "iOS version and build number set"
    },
    {
      "group": "config",
      "id": "C5",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: iOSTargetOSVersionString",
      "passed": true,
      "severity": "high",
      "title": "iOS minimum version matches the owner's support policy"
    },
    {
      "group": "config",
      "id": "C6",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: bundleVersion",
      "passed": true,
      "title": "Android and iOS show the same version name"
    },
    {
      "group": "config",
      "id": "C7",
      "build": "example-live-sha",
      "source": "exported Xcode project, Info.plist: ITSAppUsesNonExemptEncryption",
      "passed": true,
      "title": "Export compliance answer recorded for the iOS build"
    },
    {
      "group": "config",
      "id": "C8",
      "build": "example-live-sha",
      "source": "Assets/Config/build-profile.asset: contentUrl",
      "passed": true,
      "title": "Store build loads its own content, not a remote test server"
    },
    {
      "group": "hard",
      "id": "H1",
      "build": "example-live-sha",
      "source": "build report: Development Build off",
      "passed": true,
      "severity": "blocker",
      "title": "Release build is not a development build"
    },
    {
      "group": "hard",
      "id": "H2",
      "build": "example-live-sha",
      "source": "Assets/Plugins/Android/AndroidManifest.xml: usesCleartextTraffic",
      "passed": false,
      "severity": "high",
      "title": "No cleartext traffic",
      "fix": "Remove usesCleartextTraffic from AndroidManifest.xml."
    },
    {
      "group": "hard",
      "id": "H3",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset: AndroidMinifyRelease",
      "passed": false,
      "severity": "medium",
      "title": "Release build is minified",
      "fix": "Turn on AndroidMinifyRelease for the release build."
    },
    {
      "group": "hard",
      "id": "H4",
      "build": "example-live-sha",
      "source": "Assets/Plugins/Android/AndroidManifest.xml: allowBackup",
      "passed": true,
      "severity": "medium",
      "title": "App data is not copied into device backups"
    },
    {
      "group": "perm",
      "id": "P1",
      "build": "example-live-sha",
      "source": "merged AndroidManifest.xml from the build: uses-permission",
      "passed": true,
      "severity": "high",
      "title": "Every Android permission is needed"
    },
    {
      "group": "perm",
      "id": "P2",
      "build": "example-live-sha",
      "source": "exported Xcode project, Info.plist: usage descriptions",
      "passed": true,
      "severity": "blocker",
      "title": "Every iOS usage string explains itself"
    },
    {
      "group": "privacy",
      "id": "P3",
      "build": "example-live-sha",
      "source": "Assets/Plugins/iOS/PrivacyInfo.xcprivacy",
      "passed": true,
      "severity": "blocker",
      "title": "Privacy manifest present with required-reason APIs"
    },
    {
      "group": "privacy",
      "id": "P4",
      "build": "example-live-sha",
      "source": "Assets/Plugins/iOS/PrivacyInfo.xcprivacy: NSPrivacyCollectedDataTypes",
      "passed": true,
      "severity": "high",
      "title": "Data the app collects is declared"
    },
    {
      "group": "privacy",
      "id": "P6",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Privacy policy URL ready for both stores"
    },
    {
      "group": "billing",
      "id": "S1",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "blocker",
      "title": "Paid digital items follow store billing rules"
    },
    {
      "group": "accounts",
      "id": "S2",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Third-party login paired with an equivalent private option on iOS"
    },
    {
      "group": "accounts",
      "id": "S3",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Players can delete their account from inside the app"
    },
    {
      "group": "secrets",
      "id": "K1",
      "build": "example-live-sha",
      "source": "ProjectSettings/ProjectSettings.asset and build scripts: text scan",
      "passed": true,
      "severity": "blocker",
      "title": "No signing passwords or keys in project settings"
    },
    {
      "group": "secrets",
      "id": "K2",
      "build": "example-live-sha",
      "source": "repo tree listing",
      "passed": true,
      "severity": "blocker",
      "title": "No keystores, certificates or profiles in the repo tree"
    },
    {
      "group": "signing",
      "id": "O1",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "high",
      "title": "Owner holds the signing keys and store accounts"
    },
    {
      "group": "listing",
      "id": "L-screenshots",
      "build": "example-old-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: screenshots ready"
    },
    {
      "group": "listing",
      "id": "L-description",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: description ready"
    },
    {
      "group": "listing",
      "id": "L-ageRating",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: ageRating ready"
    },
    {
      "group": "listing",
      "id": "L-dataSafetyForm",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: dataSafetyForm ready"
    },
    {
      "group": "listing",
      "id": "L-appPrivacyLabels",
      "build": "example-live-sha",
      "source": "owner answer",
      "passed": true,
      "severity": "medium",
      "title": "Listing: appPrivacyLabels ready"
    }
  ]
}
```
