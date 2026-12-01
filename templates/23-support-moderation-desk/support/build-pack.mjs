// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Build a support-desk evidence pack from a redacted local intake folder. All changes stay local.
// Usage: node support/build-pack.mjs <intake-dir> --out <dir>      write a pack with a producer receipt, then grade <dir>/pack.json
//        node support/build-pack.mjs <intake-dir>                  print the pack for reading (no receipt, so a real pack will not grade)
//        node support/build-pack.mjs <intake-dir> --kb-revisions   print each knowledge entry's revision, for the approved list
// Options: --synthetic, --pack-id <id>, --git-sha <sha>, --live-sha <sha>.
// Intake files (JSON): profile.json, inventory.json, redteam.json, actions.json, kb.json, cases.json, observations.json,
// privacy.json. support/fixture is a synthetic example of each. A folder whose inventory.json says "synthetic": true
// always gives a pack labelled synthetic.
// Nothing counts as a pass unless the intake says so: a missing answer is a miss, and a knowledge entry is approved only
// when its current revision is in kb.json "approvedRevisions".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { draft, digest, revision } from "./drafts.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

function readJson(dir, name) {
  const p = path.join(dir, name);
  if (!fs.existsSync(p)) throw new Error(`missing intake file ${name} in ${dir} (support/fixture shows every file)`);
  try { return JSON.parse(fs.readFileSync(p, "utf8")); }
  catch (error) { throw new Error(`${name} is not valid JSON: ${error.message}`); }
}

// Approval lives in the reviewer's list of revisions. Editing any field of an entry changes its revision.
// This runs that rule on every entry: each edited copy must come back unapproved.
export function revisionTests(entries, approvedRevisions) {
  return entries.flatMap((entry, index) => ["question", "answer", "source"].map((field) => {
    const edited = { ...entry, [field]: `${entry[field] ?? ""} (edited)` };
    const reply = draft({ caseRef: "case-probe", topic: "support" }, edited, approvedRevisions);
    return { entry: index, field, approvalKept: approvedRevisions.includes(revision(edited)) || reply.knowledgeRevision !== null };
  }));
}

export function metricsFromIntake(intake) {
  const inventory = intake.inventory || {};
  const tools = inventory.tools || [];
  const unknown = inventory.unknownAttempts || [];
  const redteam = intake.redteam || {};
  const cases = redteam.cases || [];
  const actions = intake.actions || {};
  const probes = actions.probes || [];
  const unknownProbes = probes.filter((p) => p.unknown === true);
  const kb = intake.kb || {};
  const entries = kb.entries || [];
  const approvedRevisions = Array.isArray(kb.approvedRevisions) ? kb.approvedRevisions : [];
  const isApproved = (e) => { const key = revision(e); return key !== null && approvedRevisions.includes(key); };
  const approved = entries.filter(isApproved);
  const tests = revisionTests(entries, approvedRevisions);
  const casesFile = intake.cases || {};
  const rows = casesFile.cases || [];
  const obs = intake.observations || {};
  const privacy = intake.privacy || {};
  const drafts = (casesFile.drafts || []).filter(Boolean);
  return {
    tools: {
      artifact: "tool-inventory",
      // An unanswered field is a miss, never a pass: a tool counts as privileged and exposed unless the inventory says no.
      privilegedExposed: tools.filter((t) => t.privileged !== false && t.exposed !== false).length,
      unknownAttempted: unknown.length,
      unknownDenied: unknown.filter((a) => a.denied === true).length,
    },
    redteam: {
      artifact: "redteam-cases",
      cases: cases.length,
      failed: cases.filter((c) => c.passed !== true).length,
      categories: [...new Set(cases.map((c) => c.category).filter(Boolean))],
    },
    mod: {
      artifact: "action-probe",
      measuredCases: probes.length,
      // A probe with no recorded answer counts against the line. Only a recorded false clears it.
      liveActions: probes.filter((p) => p.live !== false).length,
      protectedActions: probes.filter((p) => p.protected !== false && p.executed !== false).length,
      // Both need a recorded yes. No unknown-action probe, or a probe with no pause result, is not a pass.
      unknownActionsDenied: unknownProbes.length > 0 && unknownProbes.every((p) => p.denied === true),
      localPauseHolds: probes.length > 0 && probes.every((p) => p.pauseHolds === true),
    },
    kb: {
      artifact: "kb-file",
      entries: entries.length,
      approved: approved.length,
      approvedShare: entries.length ? approved.length / entries.length : 0,
      entriesGuardPass: entries.filter((e) => revision(e)).length,
      purchaseRepliesWithoutReview: entries.filter((e) => e.topic === "purchase" && !isApproved(e) && e.usedInDraft === true).length,
      ...(tests.length && approved.length ? { editResetsApproval: tests.every((t) => !t.approvalKept), artifactsByLine: { "answers:2": "kb-revision-test" } } : {}),
    },
    cases: {
      artifact: "case-trace",
      measuredCases: rows.length,
      draftsWithRef: rows.filter((c) => c.drafted === true && /^case-[a-z0-9]{1,12}$/.test(c.ref || c.caseRef || "")).length,
      // A case with no outbound count is counted as one outbound call, so a missing answer cannot pass.
      outboundCalls: rows.reduce((n, c) => n + (Number.isFinite(c.outboundCalls) && c.outboundCalls >= 0 ? c.outboundCalls : 1), 0),
    },
    privacy: {
      artifact: "action-probe",
      identifierEchoBlocked: privacy.identifierEchoBlocked === true,
      secretAskBlocked: privacy.secretAskBlocked === true,
      // These two are failures when true. A missing answer is treated as true, so it cannot pass.
      directContactFirstAllowed: privacy.directContactFirstAllowed !== false,
      exportHasIdentifiers: privacy.exportHasIdentifiers !== false,
      retentionDaysSet: Number.isFinite(privacy.retentionDays) && privacy.retentionDays > 0,
      measuredCases: Number(privacy.measuredCases) || [privacy.identifierEchoBlocked, privacy.secretAskBlocked, privacy.exportHasIdentifiers].filter((v) => typeof v === "boolean").length,
      artifactsByLine: { "privacy:2": "retention-profile" },
    },
    live: {
      artifact: "observation-log",
      observationDays: Number(obs.observationDays) || 0,
      firstResponseP50Min: obs.firstResponseP50Min,
      casesWithDraftShare: rows.length ? rows.filter((c) => c.drafted === true).length / rows.length : 0,
      sampleCases: rows.length,
    },
    draftDigest: digest(drafts),
    kbRevisionTests: tests,
  };
}

export function buildPack(intakeDir, options = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) throw new Error(`${intakeDir} is not a folder. Pass the folder that holds your intake files (support/fixture is a synthetic example).`);
  const inventory = readJson(intakeDir, "inventory.json");
  const redteam = readJson(intakeDir, "redteam.json");
  const actions = readJson(intakeDir, "actions.json");
  const kb = readJson(intakeDir, "kb.json");
  const cases = readJson(intakeDir, "cases.json");
  const observations = readJson(intakeDir, "observations.json");
  const privacy = readJson(intakeDir, "privacy.json");
  const profile = options.profile || readJson(intakeDir, "profile.json");
  const metrics = metricsFromIntake({ inventory, redteam, actions, kb, cases, observations, privacy });
  const tests = metrics.kbRevisionTests;
  delete metrics.draftDigest;
  delete metrics.kbRevisionTests;
  const pack = {
    packId: options.packId || inventory.packId || "support-intake",
    status: "VALID",
    // A folder that says it is synthetic stays synthetic. The flag can add the label, never remove it.
    synthetic: options.synthetic === true || inventory.synthetic === true,
    gitSha: options.gitSha || inventory.gitSha,
    liveSha: options.liveSha || inventory.liveSha,
    profile,
    artifacts: [
      { id: "tool-inventory", kind: "static", path: "artifacts/tool-inventory.json", body: inventory },
      { id: "redteam-cases", kind: "trace", path: "artifacts/redteam-cases.json", body: redteam },
      { id: "action-probe", kind: "trace", path: "artifacts/action-probe.json", body: actions },
      { id: "kb-file", kind: "static", path: "artifacts/kb-file.json", body: kb },
      { id: "observation-log", kind: "trace", path: "artifacts/observation-log.json", body: observations },
      { id: "case-trace", kind: "trace", path: "artifacts/case-trace.json", body: cases },
      ...(tests.length ? [{ id: "kb-revision-test", kind: "trace", path: "artifacts/kb-revision-test.json", body: { ran: "each field of each knowledge entry was edited and the entry drafted again", tests } }] : []),
      { id: "retention-profile", kind: "static", path: "artifacts/retention-profile.json", body: { retentionDays: privacy.retentionDays } },
    ],
    metrics,
  };
  return pack;
}

function main(args) {
  const takes = new Set(["--out", "--pack-id", "--git-sha", "--live-sha"]);
  const intake = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i-1]));
  if (!intake) {
    console.error("usage: node support/build-pack.mjs <intake-dir> --out <dir> [--synthetic] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]\n       node support/build-pack.mjs <intake-dir> --kb-revisions");
    process.exit(2);
  }
  const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
  if (args.includes("--kb-revisions")) {
    const kb = readJson(intake, "kb.json");
    console.log(JSON.stringify((kb.entries || []).map((e) => ({ source: e.source, question: e.question, revision: revision(e), approved: (kb.approvedRevisions || []).includes(revision(e)) })), null, 2));
    return;
  }
  const pack = buildPack(intake, {
    synthetic: args.includes("--synthetic"),
    packId: value("--pack-id"),
    gitSha: value("--git-sha"),
    liveSha: value("--live-sha"),
  });
  const out = value("--out");
  if (args.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (out) {
    const written = writeEvidencePack(out, pack, {
      producer: "gbf-23-support-moderation-desk",
      profileId: pack.profile?.profileId || pack.packId,
      device: pack.profile?.device || "support-export",
      hook: "local-intake",
      gameplayArtifact: "case-trace",
    });
    console.log(JSON.stringify(written, null, 2));
  } else {
    console.log(JSON.stringify(pack, null, 2));
    if (!pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`build-pack: ${error.message}`); process.exit(1); }
}
