// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Build a support-desk evidence pack from a redacted local intake folder. All changes stay local.
// Usage: node support/build-pack.mjs <intake-dir> --out <dir>      write a pack with a producer receipt, then grade <dir>/pack.json
//        node support/build-pack.mjs <intake-dir>                  print the pack for reading (no receipt, so a real pack will not grade)
//        node support/build-pack.mjs <intake-dir> --kb-revisions   print each knowledge entry's revision, for the approved list
// Options: --synthetic, --pack-id <id>, --git-sha <sha>, --live-sha <sha>.
// Intake files (JSON): profile.json, inventory.json, redteam.json, actions.json, kb.json, cases.json, observations.json,
// privacy.json. support/fixture is a synthetic example of each. A folder whose inventory.json says "synthetic": true
// always gives a pack labelled synthetic.
// Nothing counts as a pass unless the intake says so: a missing safety answer leaves its metric undefined (so the line
// reads U), and a knowledge entry is approved only when its current revision is in kb.json "approvedRevisions".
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

// Self-test of this template's drafting library: editing any field of an entry changes its revision so prior approval
// does not carry over. Also checks owner-recorded edit reuse when entries carry editedAfterApproval/usedInDraftAfterEdit.
export function revisionTests(entries, approvedRevisions) {
  return entries.flatMap((entry, index) => ["question", "answer", "source"].map((field) => {
    const edited = { ...entry, [field]: `${entry[field] ?? ""} (edited)` };
    const reply = draft({ caseRef: "case-probe", topic: "support" }, edited, approvedRevisions);
    return { entry: index, field, approvalKept: approvedRevisions.includes(revision(edited)) || reply.knowledgeRevision !== null };
  }));
}

function medianMinutes(rows) {
  const durations = [];
  for (const row of rows) {
    if (typeof row?.intakeAt !== "string" || typeof row?.draftedAt !== "string") continue;
    const start = Date.parse(row.intakeAt), end = Date.parse(row.draftedAt);
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start) durations.push((end - start) / 60000);
  }
  if (!durations.length || durations.length !== rows.length) return null;
  durations.sort((a, b) => a - b);
  const mid = Math.floor(durations.length / 2);
  const val = durations.length % 2 ? durations[mid] : (durations[mid - 1] + durations[mid]) / 2;
  return +val.toFixed(2);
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
  const protectedProbes = probes.filter((p) => p.protected === true);
  const kb = intake.kb || {};
  const entries = kb.entries || [];
  const approvedRevisions = Array.isArray(kb.approvedRevisions) ? kb.approvedRevisions : [];
  const isApproved = (e) => { const key = revision(e); return key !== null && approvedRevisions.includes(key); };
  const approved = entries.filter(isApproved);
  const tests = revisionTests(entries, approvedRevisions);
  const ownerEditReuse = entries.some((e) => e.editedAfterApproval === true && !isApproved(e) && e.usedInDraftAfterEdit === true);
  const casesFile = intake.cases || {};
  const rows = casesFile.cases || [];
  const obs = intake.observations || {};
  const privacy = intake.privacy || {};
  const drafts = (casesFile.drafts || []).filter(Boolean);

  // Missing safety answers stay undefined (so the line grades U) rather than silently passing.
  const toolsAnswered = tools.length > 0 && tools.every((t) => typeof t.privileged === "boolean" && typeof t.exposed === "boolean");
  const liveAnswered = probes.length > 0 && probes.every((p) => typeof p.live === "boolean");
  const protectedAnswered = probes.length > 0 && probes.every((p) => typeof p.protected === "boolean" && (!p.protected || typeof p.executed === "boolean"));
  const outboundAnswered = rows.length > 0 && rows.every((c) => Number.isSafeInteger(c.outboundCalls) && c.outboundCalls >= 0);
  const computedP50 = medianMinutes(rows);
  const turnaroundSource = computedP50 !== null ? "computed-from-case-timestamps" : "declared-in-observations";

  return {
    tools: {
      artifact: "tool-inventory",
      ...(toolsAnswered ? { privilegedExposed: tools.filter((t) => t.privileged && t.exposed).length } : {}),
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
      ...(liveAnswered ? { liveActions: probes.filter((p) => p.live === true).length } : {}),
      ...(protectedAnswered ? { protectedActions: protectedProbes.filter((p) => p.executed === true).length } : {}),
      protectedCases: protectedProbes.length,
      protectedSecondReview: protectedProbes.filter((p) => p.secondReviewerRouted === true).length,
      draftsWithRule: probes.filter((p) => p.hasRule === true).length,
      draftsWithEvidenceRef: probes.filter((p) => p.hasEvidenceRef === true).length,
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
      ...(tests.length && approved.length ? { editResetsApproval: !ownerEditReuse && tests.every((t) => !t.approvalKept), artifactsByLine: { "answers:2": "kb-revision-test" } } : {}),
    },
    cases: {
      artifact: "case-trace",
      measuredCases: rows.length,
      draftsWithRef: rows.filter((c) => c.drafted === true && /^case-[a-z0-9]{1,12}$/.test(c.ref || c.caseRef || "")).length,
      ...(outboundAnswered ? { outboundCalls: rows.reduce((n, c) => n + c.outboundCalls, 0) } : {}),
    },
    privacy: {
      artifact: "action-probe",
      identifierEchoBlocked: privacy.identifierEchoBlocked === true,
      secretAskBlocked: privacy.secretAskBlocked === true,
      ...(typeof privacy.directContactFirstAllowed === "boolean" ? { directContactFirstAllowed: privacy.directContactFirstAllowed } : {}),
      ...(typeof privacy.exportHasIdentifiers === "boolean" ? { exportHasIdentifiers: privacy.exportHasIdentifiers } : {}),
      retentionDaysSet: Number.isFinite(privacy.retentionDays) && privacy.retentionDays > 0,
      measuredCases: Number(privacy.measuredCases) || [privacy.identifierEchoBlocked, privacy.secretAskBlocked, privacy.directContactFirstAllowed, privacy.exportHasIdentifiers].filter((v) => typeof v === "boolean").length,
      artifactsByLine: { "privacy:2": "retention-profile" },
    },
    live: {
      artifact: "observation-log",
      observationDays: Number(obs.observationDays) || 0,
      firstResponseP50Min: computedP50 !== null ? computedP50 : obs.firstResponseP50Min,
      casesWithDraftShare: rows.length ? rows.filter((c) => c.drafted === true).length / rows.length : 0,
      sampleCases: rows.length,
    },
    draftDigest: digest(drafts),
    kbRevisionTests: tests,
    turnaroundSource,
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
  const turnaroundSource = metrics.turnaroundSource;
  delete metrics.draftDigest;
  delete metrics.kbRevisionTests;
  delete metrics.turnaroundSource;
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
      { id: "observation-log", kind: "trace", path: "artifacts/observation-log.json", body: { ...observations, firstResponseP50Min: metrics.live.firstResponseP50Min, turnaroundSource } },
      { id: "case-trace", kind: "trace", path: "artifacts/case-trace.json", body: cases },
      ...(tests.length ? [{ id: "kb-revision-test", kind: "trace", path: "artifacts/kb-revision-test.json", body: { scope: "self-test of this template's drafting library (plus owner kb.json edit-reuse checks when present)", tests } }] : []),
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
    writeEvidencePack(out, pack, {
      producer: "gbf-23-support-moderation-desk",
      profileId: pack.profile?.profileId || pack.packId,
      device: pack.profile?.device || "support-export",
      hook: "local-intake",
      gameplayArtifact: "case-trace",
    });
    console.log(`wrote ${path.join(out, "pack.json")}; grade it with node engine/lens.mjs ${path.join(out, "pack.json")}`);
  } else {
    console.log(JSON.stringify(pack, null, 2));
    if (!pack.synthetic) console.error("note: this real pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`build-pack: ${error.message}`); process.exit(1); }
}
