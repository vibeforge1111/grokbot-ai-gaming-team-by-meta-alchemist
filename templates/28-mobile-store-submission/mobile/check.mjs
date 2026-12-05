// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Mobile Game App Store Submission: an optional Capacitor adapter. It runs a static checklist over the store config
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
