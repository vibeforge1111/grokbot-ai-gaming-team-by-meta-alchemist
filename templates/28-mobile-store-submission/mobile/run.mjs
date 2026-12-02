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
