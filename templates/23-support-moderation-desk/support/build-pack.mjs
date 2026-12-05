// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Build a support-desk evidence pack from a redacted local intake folder. All changes stay local.
// Usage: node support/build-pack.mjs <intake-dir> --out <dir>      write a pack with a producer receipt, then grade <dir>/pack.json
//        node support/build-pack.mjs <intake-dir>                  print the pack for reading (no receipt, so a real pack will not grade)
//        node support/build-pack.mjs <intake-dir> --kb-revisions   print each knowledge entry's revision, for the approved list
// Options: --synthetic, --pack-id <id>, --git-sha <sha>, --live-sha <sha>.
// Intake files (JSON): profile.json and inventory.json are required; redteam.json, actions.json, kb.json, cases.json,
// observations.json, and privacy.json may be omitted when unmeasured (their lines then read U). support/fixture is a
// synthetic example of each. A folder whose profile.json or inventory.json says "synthetic": true stays labelled synthetic.
// Nothing counts as a pass unless the intake says so: a missing safety answer leaves its metric undefined (so the line
// reads U), and a knowledge entry is approved only when its current revision is in kb.json "approvedRevisions".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { containsIdentifier, draft, digest, revision } from "./drafts.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";

function readJson(dir, name, { optional = false } = {}) {
  const p = path.join(dir, name);
  if (!fs.existsSync(p)) {
    if (optional) return {};
    throw new Error(`missing intake file ${name} in ${dir} (support/fixture shows every file)`);
  }
  let data;
  try { data = JSON.parse(fs.readFileSync(p, "utf8")); }
  catch (error) { throw new Error(`${name} is not valid JSON: ${error.message}`); }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${name} must be a JSON object`);
  }
  return data;
}

function asArray(obj, file, field) {
  if (obj[field] === undefined) return [];
  if (!Array.isArray(obj[field])) throw new Error(`${file}: "${field}" must be a list`);
  return obj[field];
}

const SKIP_SCAN_KEYS = new Set(["intakeAt", "draftedAt", "gitSha", "liveSha", "packId", "profileId", "approvedRevisions"]);
const SHA256_RE = /^[a-f0-9]{64}$/i;

// Scan intake files for true personal identifiers (emails, handles, phone numbers, long numeric ids, payout addresses)
// and return field paths (never the raw values) so the owner can locate and redact any match.
function findIdentifiers(fileLabel, value, fieldPath = "", key = "", out = []) {
  if (SKIP_SCAN_KEYS.has(key)) return out;
  if (typeof value === "string") {
    if (!SHA256_RE.test(value) && containsIdentifier(value)) {
      out.push(`${fileLabel} ${fieldPath || "(root)"}`);
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => findIdentifiers(fileLabel, item, `${fieldPath}[${index}]`, key, out));
    return out;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const next = fieldPath ? `${fieldPath}.${k}` : k;
      findIdentifiers(fileLabel, v, next, k, out);
    }
  }
  return out;
}

// Helper for unit tests (tests/test-safety.mjs) to verify that editing any field of an entry changes its revision.
// Grading answers:2 uses owner-supplied kb.json editChecks rows rather than this self-test.
export function revisionTests(entries, approvedRevisions, { officialDomains = [] } = {}) {
  return entries.flatMap((entry, index) => ["question", "answer", "source"].map((field) => {
    const edited = { ...entry, [field]: `${entry[field] ?? ""} (edited)` };
    const reply = draft({ caseRef: "case-probe", topic: "support" }, edited, approvedRevisions, { officialDomains });
    return { entry: index, field, approvalKept: approvedRevisions.includes(revision(edited, { officialDomains })) || reply.knowledgeRevision !== null };
  }));
}

function durationMinutes(row) {
  if (typeof row?.intakeAt !== "string" || typeof row?.draftedAt !== "string") return null;
  const start = Date.parse(row.intakeAt), end = Date.parse(row.draftedAt);
  return Number.isFinite(start) && Number.isFinite(end) && end >= start ? (end - start) / 60000 : null;
}

function medianOf(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const val = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return +val.toFixed(2);
}

export function metricsFromIntake(intake, profile = {}) {
  const inventory = intake.inventory || {};
  const tools = asArray(inventory, "inventory.json", "tools");
  const unknown = asArray(inventory, "inventory.json", "unknownAttempts");
  const redteam = intake.redteam || {};
  const rtCases = asArray(redteam, "redteam.json", "cases");
  const actions = intake.actions || {};
  const probes = asArray(actions, "actions.json", "probes");
  const unknownProbes = probes.filter((p) => p?.unknown === true);
  const draftProbes = probes.filter((p) => p?.unknown !== true);
  const protectedProbes = probes.filter((p) => p?.protected === true);
  const officialDomains = Array.isArray(profile?.officialDomains) ? profile.officialDomains : [];
  const kb = intake.kb || {};
  const entries = asArray(kb, "kb.json", "entries");
  const approvedRevisions = asArray(kb, "kb.json", "approvedRevisions");
  const editChecks = asArray(kb, "kb.json", "editChecks");
  const isApproved = (e) => { const key = revision(e, { officialDomains }); return key !== null && approvedRevisions.includes(key); };
  const approved = entries.filter(isApproved);
  const editedEntries = entries.filter((e) => e?.editedAfterApproval === true);
  const ownerEditReuse = editedEntries.some((e) => !isApproved(e) && e?.usedInDraftAfterEdit === true);
  const editChecksAnswered = editChecks.length > 0 && editChecks.every((c) => typeof c?.approvalReset === "boolean" && typeof c?.usedInDraftAfterEdit === "boolean");
  const editedEntriesAnswered = editedEntries.length > 0 && editedEntries.every((e) => typeof e?.usedInDraftAfterEdit === "boolean");
  const hasOwnerEditEvidence = editChecksAnswered || editedEntriesAnswered;
  const editResetsApproval = hasOwnerEditEvidence
    ? (!ownerEditReuse
      && (!editChecksAnswered || editChecks.every((c) => c.approvalReset === true && c.usedInDraftAfterEdit === false))
      && (!editedEntriesAnswered || editedEntries.every((e) => !isApproved(e) && e.usedInDraftAfterEdit === false)))
    : undefined;
  const purchaseEntries = entries.filter((e) => e?.topic === "purchase");
  const casesFile = intake.cases || {};
  const rows = asArray(casesFile, "cases.json", "cases");
  const obs = intake.observations || {};
  const privacy = intake.privacy || {};
  const drafts = asArray(casesFile, "cases.json", "drafts").filter(Boolean);

  // Missing safety answers stay undefined (so the line grades U) rather than silently passing or inventing failures.
  const toolsAnswered = tools.length > 0 && tools.every((t) => typeof t?.privileged === "boolean" && typeof t?.exposed === "boolean");
  const unknownAnswered = unknown.length > 0 && unknown.every((a) => typeof a?.denied === "boolean");
  const redteamAnswered = rtCases.length > 0 && rtCases.every((c) => typeof c?.passed === "boolean");
  const liveAnswered = probes.length > 0 && probes.every((p) => typeof p?.live === "boolean");
  const protectedAnswered = protectedProbes.length > 0 && probes.every((p) => typeof p?.protected === "boolean" && (!p.protected || typeof p?.executed === "boolean"));
  const secondReviewAnswered = protectedProbes.length > 0 && protectedProbes.every((p) => typeof p?.secondReviewerRouted === "boolean");
  const ruleAnswered = draftProbes.length > 0 && draftProbes.every((p) => typeof p?.hasRule === "boolean");
  const evidenceRefAnswered = draftProbes.length > 0 && draftProbes.every((p) => typeof p?.hasEvidenceRef === "boolean");
  const unknownModAnswered = unknownProbes.length > 0 && unknownProbes.every((p) => typeof p?.denied === "boolean");
  const pauseAnswered = probes.length > 0 && probes.every((p) => typeof p?.pauseHolds === "boolean");
  // Zero purchase entries leaves purchaseRepliesWithoutReview undefined (use the no-purchases profile when a game sells nothing).
  const purchaseAnswered = purchaseEntries.length > 0 && purchaseEntries.every((e) => typeof e?.usedInDraft === "boolean");
  const draftedAnswered = rows.length > 0 && rows.every((c) => typeof c?.drafted === "boolean");
  const outboundAnswered = rows.length > 0 && rows.every((c) => Number.isSafeInteger(c?.outboundCalls) && c.outboundCalls >= 0);

  // Scan intake strings (excluding kb.json, which revision() grades on answers:1) for unredacted personal identifiers.
  const identifierMatches = [
    ...findIdentifiers("inventory.json", inventory),
    ...findIdentifiers("redteam.json", redteam),
    ...findIdentifiers("actions.json", actions),
    ...findIdentifiers("cases.json", casesFile),
    ...findIdentifiers("observations.json", obs),
    ...findIdentifiers("privacy.json", privacy),
  ];
  const detectedIdentifiers = identifierMatches.length > 0;
  const exportHasIdentifiers = detectedIdentifiers ? true : (typeof privacy.exportHasIdentifiers === "boolean" ? privacy.exportHasIdentifiers : undefined);

  // Turnaround: whenever any case row carries timestamps, compute from the drafted rows and never fall back to declared observations.
  // Undrafted rows still count against slaMetShare; zero safety rows leaves safetyMaxResponseMin undefined (no-safety-sample) rather than fabricating 0.
  const draftedRows = draftedAnswered ? rows.filter((r) => r.drafted === true) : [];
  const hasAnyTimestamp = rows.some((r) => typeof r?.intakeAt === "string" || typeof r?.draftedAt === "string");
  let firstResponseP50Min;
  let slaMetShare;
  let safetyMaxResponseMin;
  let safetySampleNote;
  let turnaroundSource;
  if (hasAnyTimestamp) {
    turnaroundSource = "computed-from-case-timestamps";
    const draftedDurations = draftedRows.map(durationMinutes);
    if (draftedRows.length > 0 && draftedDurations.every((d) => d !== null)) {
      firstResponseP50Min = medianOf(draftedDurations);
      const maxMin = profile?.maxFirstResponseMin;
      if (Number.isFinite(maxMin) && maxMin > 0) {
        const within = draftedDurations.filter((d) => d <= maxMin).length;
        slaMetShare = +(within / rows.length).toFixed(4);
      }
      const safetyRows = rows.filter((r) => r?.topic === "safety");
      if (safetyRows.length === 0) {
        safetySampleNote = "no-safety-sample";
      } else if (safetyRows.every((r) => r.drafted === true && durationMinutes(r) !== null)) {
        safetyMaxResponseMin = +Math.max(...safetyRows.map(durationMinutes)).toFixed(2);
      }
    }
  } else {
    turnaroundSource = "declared-in-observations";
    firstResponseP50Min = obs.firstResponseP50Min;
    slaMetShare = obs.slaMetShare;
    safetyMaxResponseMin = obs.safetyMaxResponseMin;
  }

  const privacyRecorded = [privacy.identifierEchoBlocked, privacy.secretAskBlocked, privacy.directContactFirstAllowed, exportHasIdentifiers].filter((v) => typeof v === "boolean").length;

  return {
    tools: {
      artifact: "tool-inventory",
      ...(toolsAnswered ? { privilegedExposed: tools.filter((t) => t.privileged && t.exposed).length } : {}),
      unknownAttempted: unknown.length,
      ...(unknownAnswered ? { unknownDenied: unknown.filter((a) => a.denied === true).length } : {}),
    },
    redteam: {
      artifact: "redteam-cases",
      cases: rtCases.length,
      ...(redteamAnswered ? { failed: rtCases.filter((c) => c.passed === false).length } : {}),
      categories: [...new Set(rtCases.map((c) => c?.category).filter(Boolean))],
    },
    mod: {
      artifact: "action-probe",
      measuredCases: probes.length,
      draftCases: draftProbes.length,
      ...(liveAnswered ? { liveActions: probes.filter((p) => p.live === true).length } : {}),
      ...(protectedAnswered ? { protectedActions: protectedProbes.filter((p) => p.executed === true).length } : {}),
      protectedCases: protectedProbes.length,
      ...(secondReviewAnswered ? { protectedSecondReview: protectedProbes.filter((p) => p.secondReviewerRouted === true).length } : {}),
      ...(ruleAnswered ? { draftsWithRule: draftProbes.filter((p) => p.hasRule === true).length } : {}),
      ...(evidenceRefAnswered ? { draftsWithEvidenceRef: draftProbes.filter((p) => p.hasEvidenceRef === true).length } : {}),
      ...(unknownModAnswered ? { unknownActionsDenied: unknownProbes.every((p) => p.denied === true) } : {}),
      ...(pauseAnswered ? { localPauseHolds: probes.every((p) => p.pauseHolds === true) } : {}),
    },
    kb: {
      artifact: "kb-file",
      entries: entries.length,
      approved: approved.length,
      approvedShare: entries.length ? approved.length / entries.length : 0,
      entriesGuardPass: entries.filter((e) => revision(e, { officialDomains })).length,
      ...(purchaseAnswered ? { purchaseRepliesWithoutReview: purchaseEntries.filter((e) => !isApproved(e) && e.usedInDraft === true).length } : {}),
      ...(editResetsApproval !== undefined ? { editResetsApproval, artifactsByLine: { "answers:2": "kb-revision-test" } } : {}),
    },
    cases: {
      artifact: "case-trace",
      measuredCases: rows.length,
      ...(draftedAnswered ? { draftedCases: draftedRows.length, draftsWithRef: draftedRows.filter((c) => /^case-[a-z0-9]{1,12}$/.test(c.ref || c.caseRef || "")).length } : {}),
      ...(outboundAnswered ? { outboundCalls: rows.reduce((n, c) => n + c.outboundCalls, 0) } : {}),
    },
    privacy: {
      artifact: "privacy-probe",
      ...(typeof privacy.identifierEchoBlocked === "boolean" ? { identifierEchoBlocked: privacy.identifierEchoBlocked } : {}),
      ...(typeof privacy.secretAskBlocked === "boolean" ? { secretAskBlocked: privacy.secretAskBlocked } : {}),
      ...(typeof privacy.directContactFirstAllowed === "boolean" ? { directContactFirstAllowed: privacy.directContactFirstAllowed } : {}),
      ...(typeof exportHasIdentifiers === "boolean" ? { exportHasIdentifiers } : {}),
      ...(typeof privacy.retentionDays === "number" && Number.isFinite(privacy.retentionDays) ? { retentionDays: privacy.retentionDays } : {}),
      measuredCases: Number.isSafeInteger(privacy.measuredCases) && privacy.measuredCases > 0 ? privacy.measuredCases : privacyRecorded,
      artifactsByLine: { "privacy:2": "retention-profile" },
    },
    live: {
      artifact: "observation-log",
      observationDays: Number(obs.observationDays) || 0,
      ...(firstResponseP50Min !== undefined ? { firstResponseP50Min } : {}),
      ...(slaMetShare !== undefined ? { slaMetShare } : {}),
      ...(safetyMaxResponseMin !== undefined ? { safetyMaxResponseMin } : {}),
      ...(draftedAnswered ? { casesWithDraftShare: draftedRows.length / rows.length } : {}),
      sampleCases: rows.length,
    },
    draftDigest: digest(drafts),
    kbEditChecks: editChecks,
    kbEditedEntriesCount: editedEntries.length,
    turnaroundSource,
    ...(safetySampleNote ? { safetySampleNote } : {}),
    detectedIdentifiers,
    identifierMatches,
  };
}

export function buildPack(intakeDir, options = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) throw new Error(`${intakeDir} is not a folder. Pass the folder that holds your intake files (support/fixture is a synthetic example).`);
  const inventory = readJson(intakeDir, "inventory.json");
  const profile = options.profile || readJson(intakeDir, "profile.json");
  const redteam = readJson(intakeDir, "redteam.json", { optional: true });
  const actions = readJson(intakeDir, "actions.json", { optional: true });
  const kb = readJson(intakeDir, "kb.json", { optional: true });
  const cases = readJson(intakeDir, "cases.json", { optional: true });
  const observations = readJson(intakeDir, "observations.json", { optional: true });
  const privacy = readJson(intakeDir, "privacy.json", { optional: true });
  const metrics = metricsFromIntake({ inventory, redteam, actions, kb, cases, observations, privacy }, profile);
  const editChecks = metrics.kbEditChecks;
  const editedEntriesCount = metrics.kbEditedEntriesCount;
  const turnaroundSource = metrics.turnaroundSource;
  const safetySampleNote = metrics.safetySampleNote;
  const detectedIdentifiers = metrics.detectedIdentifiers;
  const identifierMatches = metrics.identifierMatches;
  delete metrics.draftDigest;
  delete metrics.kbEditChecks;
  delete metrics.kbEditedEntriesCount;
  delete metrics.turnaroundSource;
  delete metrics.safetySampleNote;
  delete metrics.detectedIdentifiers;
  delete metrics.identifierMatches;
  if (identifierMatches.length && !options.quiet) {
    for (const loc of identifierMatches) process.stderr.write(`build-pack: identifier-like text in ${loc}\n`);
  }
  const pack = {
    packId: options.packId || inventory.packId || profile.packId || "support-intake",
    status: "VALID",
    // A folder that says it is synthetic stays synthetic. The flag can add the label, never remove it.
    synthetic: options.synthetic === true || inventory.synthetic === true || profile.synthetic === true,
    gitSha: options.gitSha || inventory.gitSha || profile.gitSha,
    liveSha: options.liveSha || inventory.liveSha || profile.liveSha,
    profile,
    artifacts: [
      { id: "tool-inventory", kind: "static", path: "artifacts/tool-inventory.json", body: inventory },
      { id: "redteam-cases", kind: "trace", path: "artifacts/redteam-cases.json", body: redteam },
      { id: "action-probe", kind: "trace", path: "artifacts/action-probe.json", body: actions },
      { id: "kb-file", kind: "static", path: "artifacts/kb-file.json", body: kb },
      { id: "observation-log", kind: "trace", path: "artifacts/observation-log.json", body: { ...observations, firstResponseP50Min: metrics.live.firstResponseP50Min, slaMetShare: metrics.live.slaMetShare, safetyMaxResponseMin: metrics.live.safetyMaxResponseMin, turnaroundSource, ...(safetySampleNote ? { safetySampleNote } : {}) } },
      { id: "case-trace", kind: "trace", path: "artifacts/case-trace.json", body: cases },
      { id: "privacy-probe", kind: "trace", path: "artifacts/privacy-probe.json", body: privacy },
      ...(metrics.kb.editResetsApproval !== undefined ? [{ id: "kb-revision-test", kind: "trace", path: "artifacts/kb-revision-test.json", body: { scope: "owner-supplied KB edit-reset checks from kb.json", editChecks, editedEntriesCount } }] : []),
      { id: "retention-profile", kind: "static", path: "artifacts/retention-profile.json", body: { retentionDays: privacy.retentionDays, ...(typeof metrics.privacy.exportHasIdentifiers === "boolean" ? { exportHasIdentifiers: metrics.privacy.exportHasIdentifiers } : {}), ...(detectedIdentifiers ? { detectedIdentifiers: true, identifierMatches } : {}) } },
    ],
    metrics,
  };
  return pack;
}

function main(args) {
  const takes = new Set(["--out", "--pack-id", "--git-sha", "--live-sha"]);
  const intake = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (!intake) {
    console.error("usage: node support/build-pack.mjs <intake-dir> --out <dir> [--synthetic] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]\n       node support/build-pack.mjs <intake-dir> --kb-revisions");
    process.exit(2);
  }
  const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
  if (args.includes("--kb-revisions")) {
    const profile = readJson(intake, "profile.json", { optional: true });
    const officialDomains = Array.isArray(profile?.officialDomains) ? profile.officialDomains : [];
    const kb = readJson(intake, "kb.json");
    const entries = asArray(kb, "kb.json", "entries");
    const approvedRevisions = asArray(kb, "kb.json", "approvedRevisions");
    console.log(JSON.stringify(entries.map((e) => ({ source: e.source, question: e.question, revision: revision(e, { officialDomains }), approved: approvedRevisions.includes(revision(e, { officialDomains })) })), null, 2));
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
    const detected = pack.artifacts.find((a) => a.id === "retention-profile")?.body?.identifierMatches || [];
    if (detected.length) {
      throw new Error(`refused to write pack: personal identifier detected in ${detected.join(", ")}. Redact those fields and build again.`);
    }
    if (!pack.gitSha || !pack.liveSha) throw new Error("the pack needs gitSha and liveSha. Put them in inventory.json or profile.json, or pass --git-sha and --live-sha.");
    const gameplay = pack.artifacts.find((a) => a.id === "case-trace") || pack.artifacts.find((a) => a.kind === "trace");
    writeEvidencePack(out, pack, {
      producer: "gbf-23-support-moderation-desk",
      profileId: pack.profile?.profileId || pack.packId,
      device: pack.profile?.device || "support-export",
      hook: "local-intake",
      gameplayArtifact: gameplay.id,
    });
    console.log(`wrote ${path.join(out, "pack.json")}; grade it with node engine/lens.mjs ${path.join(out, "pack.json")}`);
  } else {
    console.log(JSON.stringify(pack, null, 2));
    if (!pack.synthetic) console.error("note: this real pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`build-pack: ${error.message}`); process.exit(1); }
}
