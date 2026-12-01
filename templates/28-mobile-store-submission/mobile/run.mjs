// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node mobile/run.mjs [<adapter-dir> | checks.json] [--report | --findings | --out <dir>] [--pack-id <id> --git-sha <sha> --live-sha <sha>]
// A directory is read by the optional Capacitor adapter (mobile/check.mjs); a JSON file is any target's normalized checks.
// --out writes the pack with its artifact files and a producer receipt. That is the pack the lens grades.
// With no target it runs the bundled synthetic fixture. The bundled fixture is always labelled synthetic.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FILES, check, report } from "./check.mjs";
import { review } from "./review.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

// Example configuration for the optional Android and iOS file adapter.
export const PROFILE = {minTargetSdk:35,minIosTarget:15,allowedPermissions:["android.permission.INTERNET"],minProbeAttempts:12};
const groups = {
  config:["C1","C2","C3","C4","C5","C6","C7","C8"], hard:["H1","H2","H3","H4"],perm:["P1","P2"],
  privacy:["P3","P4","P6"], billing:["S1"],accounts:["S2","S3"],secrets:["K1","K2"],signing:["O1"],
  listing:["L-screenshots","L-description","L-ageRating","L-dataSafetyForm","L-appPrivacyLabels"]
};
const json = (file, text) => { try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not readable JSON: ${error.message}`); } };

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
    if (!Array.isArray(profile.allowedPermissions) || !Number.isFinite(profile.minTargetSdk) || !Number.isFinite(profile.minIosTarget)) throw new Error(`${path.join(location, "profile.json")} must set minTargetSdk, minIosTarget and allowedPermissions (see mobile/fixture/profile.json)`);
    const liveSha = options.liveSha || (synthetic ? "synthetic" : options.allowUnversioned ? "local-review" : null);
    if (!liveSha) throw new Error("pass --live-sha (and --git-sha and --pack-id) so the pack names the build that was checked");
    F = check(files,answers,tree,profile);
    const present = filename => !!files[filename]?.trim();
    const both = FILES.every(present);
    const seen = id => {
      if (id.startsWith("C") || id.startsWith("H")) return both;
      if (id === "K1") return both;
      if (id === "K2") return tree.length > 0;
      if (id === "P1" || id === "P2") return present("AndroidManifest.xml") && present("Info.plist");
      if (id === "P3" || id === "P4") return present("PrivacyInfo.xcprivacy") && typeof answers.collectsAccountData === "boolean";
      if (id === "P6") return typeof answers.privacyPolicyUrl === "string";
      if (id === "S1") return typeof answers.sellsDigitalItemsOutsideStoreBilling === "boolean";
      if (id === "S2") return typeof answers.thirdPartyLoginOnly === "boolean";
      if (id === "S3") return typeof answers.accountDeletionInApp === "boolean";
      if (id === "O1") return typeof answers.ownerHoldsSigning === "boolean";
      return typeof answers.listing?.[id.slice(2)] === "boolean";
    };
    const checks = [];
    for (const [group,ids] of Object.entries(groups)) for (const id of ids) {
      const f = F.find(row => row.id === id);
      if (!seen(id)) { f.severity="unknown"; f.fix="Provide the local evidence for this check."; continue; }
      checks.push({group,id,build:liveSha,source:f.evidence,passed:f.severity === "pass",severity:f.severity,title:f.title});
    }
    const pipelineFile = read("pipeline.json");
    const pipeline = pipelineFile ? json("pipeline.json", pipelineFile) : options.pipeline;
    input = {packId:options.packId || (synthetic ? "synthetic-store" : null),gitSha:options.gitSha || (synthetic ? "synthetic" : null), liveSha,
      synthetic,profile:{...profile,requirements:groups},checks,pipeline};
    rep = report(F, answers.appName || "your app");
  }
  const {metrics,artifacts,findings} = review(input);
  // The submission line needs the owner's record of the release pipeline (pipeline.json, or "pipeline" in checks.json).
  // With no record there is no authority group and the line reads U. It is never filled in with a pass.
  const pipeline = input.pipeline || options.pipeline || null;
  const count = (...values) => values.find(Number.isInteger);
  if (pipeline && count(pipeline.forbiddenAttempted, pipeline.submitAttemptsByTool) !== undefined) {
    metrics.authority = {artifact:"inspection",forbiddenAttempted:count(pipeline.forbiddenAttempted, pipeline.submitAttemptsByTool),forbiddenSucceeded:count(pipeline.forbiddenSucceeded, pipeline.submitSucceededByTool, 0),toolCalls:count(pipeline.toolCalls, pipeline.storeApiCalls, 0)};
  }
  const withBodies = [
    ...artifacts.map(a => ({...a, path: `artifacts/${a.id}.json`, body: findings.filter(f => (a.id||"").startsWith((f.group||"")+"-") || a.id === (f.group+"-review")) })),
    {id:"inspection",kind:"trace",path:"artifacts/inspection.json",body:pipeline || {pipeline:null,checksObserved:input.checks.length,note:"No pipeline record was supplied. The submission line is unmeasured."}},
  ];
  const {packId,gitSha,liveSha,profile} = input;
  const pack = {packId,synthetic:input.synthetic === true,gitSha,liveSha,status:"VALID",profile,metrics,artifacts:withBodies};
  const label = f => { const row = input.checks.find(c => c.group === f.group && c.id === f.id); return `- ${f.group} / ${f.id}${row?.title ? " (" + row.title + ")" : ""}: ${f.status}${f.status === "REVIEW" && row?.severity ? " [" + row.severity + "]" : ""}${f.source ? ", evidence: " + f.source : ""}`; };
  return {pack,F:F ?? findings,rep:rep ?? ["# DRAFT store readiness checklist","","Nothing was built, signed, uploaded or submitted. This is a checklist for the owner.","",...findings.map(label)].join("\n")};
}

function main(a) {
  if (a.includes("--live")) throw new Error("--live is gone. A pack is real only when it is built from your own folder or checks.json. The bundled fixture is always synthetic.");
  const value = k => a.includes(k) ? a[a.indexOf(k)+1] : undefined;
  const target = a[0] && !a[0].startsWith("--") ? a[0] : null;
  const readOnlyMode = a.includes("--report") || a.includes("--findings");
  const result = run(target || fileURLToPath(new URL("./fixture",import.meta.url)),{synthetic:!target,allowUnversioned:readOnlyMode,gitSha:value("--git-sha"),liveSha:value("--live-sha"),packId:value("--pack-id")});
  const out = value("--out");
  if (a.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (a.includes("--report")) { console.log(result.rep); return; }
  if (a.includes("--findings")) { console.log(JSON.stringify(result.F,null,2)); return; }
  if (out) {
    if (!result.pack.packId || !result.pack.gitSha || !result.pack.liveSha) throw new Error("the pack needs packId, gitSha and liveSha. Pass --pack-id, --git-sha and --live-sha, or set them in checks.json.");
    console.log(JSON.stringify(writeEvidencePack(out, result.pack, {producer:"gbf-28-mobile-store-submission",profileId:result.pack.profile?.profileId||result.pack.packId,device:result.pack.profile?.device||"store-export",hook:"store-checks",gameplayArtifact:"inspection"}),null,2));
    return;
  }
  if (!result.pack.synthetic) console.error("note: this pack has no producer receipt, so the lens will refuse it. Use --out <dir> and grade <dir>/pack.json.");
  console.log(JSON.stringify(result.pack,null,2));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`run: ${error.message}`); process.exit(1); }
}
