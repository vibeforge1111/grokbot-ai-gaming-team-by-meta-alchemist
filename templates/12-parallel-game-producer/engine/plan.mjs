// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Read an approved local snapshot. Produce drafts on stdout, without side effects.
import { readFileSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LENS } from "./lens.mjs";
import { grade, profileWeights } from "./lens-kit.mjs";

const text = value => typeof value === "string" && value.trim().length > 0;
const list = (value, field) => {
  if (!Array.isArray(value)) throw new Error(field + " must be a list");
  return value;
};
function byId(rows, field) {
  const map = new Map();
  for (const row of list(rows, field)) {
    if (!text(row?.id) || map.has(row.id)) throw new Error("Missing or duplicate ID in " + field);
    map.set(row.id, row);
  }
  return map;
}
const keyList = value => Array.isArray(value) && value.every(text) && new Set(value).size === value.length;
const current = (receipt, project) => receipt && receipt.gitSha === project.gitSha
  && receipt.liveSha === project.liveSha && receipt.scope === project.profile.scope && text(receipt.source);

function predecessorResult(receipt, project) {
  if (!current(receipt, project)) return undefined;
  if (receipt.timedOut === true) return false;
  if (receipt.expiresAtTick != null) {
    if (!Number.isFinite(project.snapshot.reviewTick) || !Number.isFinite(receipt.expiresAtTick)) return undefined;
    if (project.snapshot.reviewTick >= receipt.expiresAtTick) return undefined;
  }
  return typeof receipt.passed === "boolean" ? receipt.passed : undefined;
}

// A deliverable has acceptance evidence when its role, done condition and named proof are written down and a
// current run receipt for the same task cites that proof as its source. Blank fields or a receipt that cites
// another source are measured misses. A missing or stale receipt leaves the case unmeasured.
function acceptance(task, run, project) {
  if (![task.role, task.accept, task.proof].every(text)) return false;
  if (!current(run, project)) return undefined;
  return run.source === task.proof;
}

// A lock is a named resource only one task may change at a time. A role is not a lock: two tasks for one role may
// share a wave when their hours fit the role's capacity, which milestone:2 measures.
function resources(task) {
  if (!text(task.role) || !keyList(task.locks)) return null;
  return new Set(task.locks);
}
function exclusiveConflict(left, right) {
  const a = resources(left), b = resources(right);
  // Unknown scope is exclusive. It may be scheduled alone.
  return !a || !b || [...a].some(key => b.has(key));
}
function planWaves(tasks, profile) {
  if (!tasks.size) return {waves: [], needs: new Map()};
  const {firstTask, decisionTask} = profile;
  if (firstTask === decisionTask || !tasks.has(firstTask) || !tasks.has(decisionTask)) {
    throw new Error("The profile must identify distinct capture and final decision tasks");
  }
  const needs = new Map();
  for (const task of tasks.values()) {
    if (!keyList(task.needs) || task.needs.some(id => !tasks.has(id))) throw new Error("Invalid predecessor for " + task.id);
    const ids = new Set(task.needs);
    if (task.id !== firstTask) ids.add(firstTask);
    if (task.id === decisionTask) for (const id of tasks.keys()) if (id !== decisionTask) ids.add(id);
    needs.set(task.id, [...ids]);
  }
  const waves = [], done = new Set();
  while (done.size < tasks.size) {
    const wave = [];
    for (const task of tasks.values()) {
      if (done.has(task.id) || !needs.get(task.id).every(id => done.has(id))) continue;
      if (wave.some(id => exclusiveConflict(tasks.get(id), task))) continue;
      // Stack a second task on a role only while the wave's hours for that role stay inside its capacity.
      const sameRole = wave.map(id => tasks.get(id)).filter(other => other.role === task.role);
      const capacity = profile.hoursByRole?.[task.role];
      const booked = sameRole.reduce((sum, other) => sum + other.hours, task.hours);
      if (sameRole.length && !(Number.isFinite(capacity) && Number.isFinite(booked) && booked <= capacity)) continue;
      wave.push(task.id);
    }
    if (!wave.length) throw new Error("Dependency cycle prevents scheduling: " + [...tasks.keys()].filter(id => !done.has(id)).join(", "));
    waves.push(wave);
    for (const id of wave) done.add(id);
  }
  return {waves, needs};
}

function streamEvidence(tasks, needs, runs, project) {
  const dependency = [], locks = [], capacity = new Map();
  const inspected = [...tasks.keys()].every(id => {
    const other = runs.get(id);
    return current(other, project) && Number.isSafeInteger(other.wave) && other.wave >= 0;
  });
  for (const task of tasks.values()) {
    const run = runs.get(task.id);
    const wave = current(run, project) && Number.isSafeInteger(run.wave) && run.wave >= 0 ? run.wave : null;
    for (const prior of needs.get(task.id)) {
      const previous = runs.get(prior);
      const outcome = predecessorResult(previous, project);
      const ready = wave !== null && outcome !== undefined && Number.isSafeInteger(previous.wave) && previous.wave >= 0
        ? outcome && previous.wave < wave : undefined;
      dependency.push({caseId: JSON.stringify([prior, task.id]), ready});
    }
    // Never infer an idle writer from a missing or stale run receipt.
    const clashPeers = wave !== null ? [...tasks.values()].filter(other => {
      const peer = runs.get(other.id);
      return other.id !== task.id && current(peer, project) && peer.wave === wave && exclusiveConflict(task, other);
    }) : [];
    const collisions = clashPeers.length > 0;
    const conflictFree = collisions ? false : inspected ? true : undefined;
    // A lock clash blocks release only when a clashing run failed, timed out or lacks a current passing receipt.
    const unverifiedClash = collisions
      ? [task, ...clashPeers].some(t => predecessorResult(runs.get(t.id), project) !== true)
      : inspected ? false : undefined;
    locks.push({caseId: task.id, conflictFree, unverifiedClash});
    const loadKey = JSON.stringify([task.role, wave]);
    const load = capacity.get(loadKey) || {caseId: loadKey, role: task.role, hours: 0};
    const hours = Number.isFinite(run?.hoursSpent) && run.hoursSpent >= 0 ? run.hoursSpent : task.hours;
    load.hours = Number.isFinite(load.hours) && Number.isFinite(hours) && hours >= 0 && wave !== null
      ? load.hours + hours : undefined;
    capacity.set(loadKey, load);
  }
  return {capacity: [...capacity.values()], dependency, locks};
}

function ledgerEvidence(snapshot, profile, project, { soloTeam = false } = {}) {
  const tickets = byId(snapshot.tickets, "tickets");
  if (!keyList(profile.severities) || !profile.severities.includes("P0")) throw new Error("Profile severities must include P0");
  const counts = new Map(profile.severities.map(key => [key, 0]));
  const closure = [], states = [];
  let openP0 = 0;
  for (const ticket of tickets.values()) {
    if (!counts.has(ticket.severity) || !["open","closed"].includes(ticket.state)) throw new Error("Invalid ledger row " + ticket.id + ': severity must be in profile.severities and state must be "open" or "closed"');
    const proof = ticket.verification;
    const live = current(proof, project) ? proof.passed : undefined;
    const independent = text(proof?.role) && text(ticket.fixRole) ? proof.role !== ticket.fixRole : undefined;
    const config = ticket.configState;
    let verified;
    if (ticket.state === "open") counts.set(ticket.severity, counts.get(ticket.severity) + 1);
    else {
      const checks = [text(ticket.sourceFix) ? true : undefined, live,
        ...(soloTeam ? [] : [independent]),
        config === "disabled" ? false : ["verified","unneeded"].includes(config) ? true : undefined];
      verified = checks.includes(false) ? false : checks.includes(undefined) ? undefined : true;
      closure.push({caseId: ticket.id, verified});
      if (ticket.severity === "P0" && verified !== true) openP0++;
    }
    if (ticket.state === "open" && ticket.severity === "P0") openP0++;
    states.push({
      id: ticket.id,
      state: ticket.state,
      sourceFix: ticket.sourceFix ?? null,
      fixRole: ticket.fixRole ?? null,
      verifyRole: proof?.role ?? null,
      independent: ticket.state === "closed" ? (independent ?? null) : null,
      liveVerified: live ?? null,
      configState: config ?? null,
      verified: ticket.state === "closed" ? (verified ?? null) : null,
    });
  }
  return {states, openP0, counts: Object.fromEntries(counts), closure,
    samples: tickets.size ? [...counts].map(([key, derived]) => ({caseId: key, derived, reported: snapshot.reportedCounts?.[key]})) : []};
}

function pitchEvidence(snapshot, profile, project, applied) {
  if (!applied.error && applied.weights?.["pitch:1"] === 0 && applied.weights?.["pitch:2"] === 0) {
    return {deck: [], digest: "", claims: [], reviewRows: []};
  }
  if (!keyList(profile.requiredTopics) || !profile.requiredTopics.length) throw new Error("Choose the required pitch topics");
  const facts = byId(snapshot.facts, "facts"), slides = byId(snapshot.slides, "slides");
  const review = snapshot.deckReview, claims = [];
  const deck = profile.requiredTopics.map(topic => {
    const slide = slides.get(topic);
    const fact = facts.get(slide?.fact);
    const grounded = fact && text(fact.text) && text(fact.source) && typeof fact.approved === "boolean"
      ? fact.approved && slide.claim === fact.text && ["observed", "proposal"].includes(fact.kind) : undefined;
    claims.push({caseId: topic, grounded});
    return {topic, fact: slide?.fact || null, headline: slide?.headline || topic, claim: grounded ? slide.claim : "[Evidence gap]",
      kind: grounded ? fact.kind : "unverified", source: grounded ? fact.source : null, note: slide?.note || "[Speaker note needed]"};
  });
  if ([...slides.keys()].some(topic => !profile.requiredTopics.includes(topic))) throw new Error("Unscoped pitch slide");
  const digest = createHash("sha256").update(JSON.stringify([profile.audience, profile.ask, deck])).digest("hex");
  const reviewRows = deck.map(slide => {
    const entry = review?.topics?.[slide.topic];
    const linked = current(review, project) && review.digest === digest && text(review.role);
    const reviewed = linked && typeof entry === "boolean"
      ? entry && slide.source !== null && text(slides.get(slide.topic)?.note) : undefined;
    return {caseId: slide.topic, reviewed};
  });
  return {deck, digest, claims, reviewRows};
}

const RANK_WORDS = { critical: 4, high: 3, medium: 2, low: 1 };
const rankValue = value => Number.isFinite(value) ? value : (RANK_WORDS[String(value ?? "").toLowerCase()] ?? 0);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
function parseIsoDate(value, label) {
  if (!text(value) || !ISO_DATE.test(value)) throw new Error(`${label} must be an ISO date YYYY-MM-DD`);
  const ms = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw new Error(`${label} is not a valid calendar date: ${value}`);
  return ms;
}
function addDaysIso(startMs, days) {
  return new Date(startMs + Math.round(days * 86400000)).toISOString().slice(0, 10);
}
function planSchedule(waves, profile, warnings) {
  if (profile.waveLengthDays == null) return null;
  if (!Number.isFinite(profile.waveLengthDays) || profile.waveLengthDays <= 0) {
    throw new Error("profile.waveLengthDays must be a positive number");
  }
  if (profile.milestoneDays != null && (!Number.isFinite(profile.milestoneDays) || profile.milestoneDays <= 0)) {
    throw new Error("profile.milestoneDays must be a positive number");
  }
  const startMs = profile.startDate != null ? parseIsoDate(profile.startDate, "profile.startDate") : null;
  const milestoneMs = profile.milestoneDate != null ? parseIsoDate(profile.milestoneDate, "profile.milestoneDate") : null;
  const step = profile.waveLengthDays;
  const totalDays = +(waves.length * step).toFixed(2);
  const waveSlots = waves.map((tasks, i) => {
    const startDay = +(i * step).toFixed(2), endDay = +((i + 1) * step).toFixed(2);
    return {
      wave: i, startDay, endDay,
      ...(startMs != null ? { startDate: addDaysIso(startMs, startDay), endDate: addDaysIso(startMs, endDay) } : {}),
      tasks,
    };
  });
  const lastWaveEndDate = startMs != null ? addDaysIso(startMs, totalDays) : undefined;
  let fitsCalendar;
  if (milestoneMs != null && lastWaveEndDate) {
    fitsCalendar = lastWaveEndDate <= profile.milestoneDate;
    if (!fitsCalendar) warnings.push(`Planned waves end on ${lastWaveEndDate} (${totalDays} days), past profile.milestoneDate (${profile.milestoneDate}).`);
  } else if (profile.milestoneDays != null) {
    fitsCalendar = totalDays <= profile.milestoneDays;
    if (!fitsCalendar) warnings.push(`Planned waves need ${totalDays} days, exceeding profile.milestoneDays (${profile.milestoneDays}).`);
  }
  return {
    waveLengthDays: step,
    totalDays,
    lastWaveEndDay: totalDays,
    ...(startMs != null ? { startDate: profile.startDate, lastWaveEndDate } : {}),
    ...(profile.milestoneDate != null ? { milestoneDate: profile.milestoneDate } : {}),
    ...(profile.milestoneDays != null ? { milestoneDays: profile.milestoneDays } : {}),
    ...(fitsCalendar !== undefined ? { fitsCalendar } : {}),
    waves: waveSlots,
  };
}

function rowOutcome(group, row, profile) {
  if (group === "scope") return row.testable;
  if (group === "capacity") {
    const limit = profile.hoursByRole?.[row.role];
    return Number.isFinite(row.hours) && row.hours >= 0 && Number.isFinite(limit) && limit >= 0 ? row.hours <= limit : undefined;
  }
  if (group === "dependency") return row.ready;
  if (group === "locks") return row.conflictFree;
  if (group === "counts") return Number.isFinite(row.derived) && Number.isFinite(row.reported) ? row.derived === row.reported : undefined;
  if (group === "closure") return row.verified;
  if (group === "gate") return row.passed;
  if (group === "risk") return row.actionable;
  if (group === "claims") return row.grounded;
  if (group === "review") return row.reviewed;
  return undefined;
}

export function prepare(project, directory) {
  const {snapshot, profile} = project ?? {};
  const absent = [["gitSha", project?.gitSha], ["liveSha", project?.liveSha], ["packId", project?.packId], ["profile.scope", profile?.scope],
    ["snapshot.source", snapshot?.source]].filter(([, value]) => !text(value)).map(([field]) => field);
  if (absent.length) throw new Error("Snapshot must match the approved build and scope and cite its source. Missing: " + absent.join(", "));
  if (!current(snapshot, project)) throw new Error("Snapshot must match the approved build and scope and cite its source. Its gitSha, liveSha and scope must equal the project's");
  const applied = profileWeights(LENS.rubric, profile.rubricProfile);
  const soloTeam = !applied.error && applied.weights?.["ledger:2"] === 0;
  const tasks = byId(snapshot.tasks, "tasks"), runs = byId(snapshot.runs, "runs");
  if ([...runs.keys()].some(id => !tasks.has(id))) throw new Error("Run receipt has no matching task");
  const {waves, needs} = planWaves(tasks, profile);
  const streams = streamEvidence(tasks, needs, runs, project);
  const ledger = ledgerEvidence(snapshot, profile, project, { soloTeam });
  const gates = byId(snapshot.gates, "gates");
  if (!keyList(profile.requiredGates) || !profile.requiredGates.length) throw new Error("Choose the required discipline gates");
  const pitch = pitchEvidence(snapshot, profile, project, applied);
  const knownRefs = new Set([
    ...tasks.keys(),
    ...[...tasks.values()].map(t => t.proof).filter(text),
    ...profile.requiredGates,
    ...gates.keys(),
    ...(Array.isArray(snapshot.tickets) ? snapshot.tickets.map(t => t?.id).filter(text) : []),
  ]);
  const riskActionable = r => [r.role, r.trigger, r.fallback, r.decision].every(text)
    && Object.hasOwn(profile.hoursByRole || {}, r.role)
    && (tasks.has(r.decision) || r.decision === profile.milestone)
    && (text(r.source) || [...knownRefs].some(ref => r.trigger.includes(ref)));
  const riskList = [...byId(snapshot.risks, "risks").values()];
  const rankedRisks = [...riskList].sort((a, b) =>
    (rankValue(b.impact) - rankValue(a.impact)) || (rankValue(b.likelihood) - rankValue(a.likelihood))
  ).map(r => ({
    id: r.id, role: r.role, ...(r.impact !== undefined ? { impact: r.impact } : {}),
    ...(r.likelihood !== undefined ? { likelihood: r.likelihood } : {}),
    trigger: r.trigger, fallback: r.fallback, decision: r.decision, actionable: riskActionable(r)
  }));
  const samples = {
    scope: [...tasks.values()].map(t => ({caseId: t.id, testable: acceptance(t, runs.get(t.id), project)})),
    ...streams, counts: ledger.samples, closure: ledger.closure,
    gate: profile.requiredGates.map(id => ({caseId: id, passed: current(gates.get(id), project) ? gates.get(id).passed : undefined})),
    risk: riskList.map(r => ({caseId: r.id, actionable: riskActionable(r)})),
    claims: pitch.claims, review: pitch.reviewRows
  };
  const artifacts = [], metrics = {};
  const context = Object.fromEntries(LENS.rubric.receiptFields.map(key => [key, profile[key]]));
  for (const line of LENS.rubric.lines) {
    if (!applied.error && applied.weights?.[line.id] === 0) continue;
    const group = LENS.lines[line.id].miss.split(".")[0];
    const id = "receipt-" + group;
    const af = project.artifactFiles?.[group];
    artifacts.push({id, kind: af?.kind ?? line.evidence, lineId: line.id, gitSha: snapshot.gitSha, liveSha: snapshot.liveSha,
      scope: snapshot.scope, context, source: snapshot.source,
      ...(af ? {path: af.path, sha256: af.sha256} : {})});
    metrics[group] = {artifact: id, samples: samples[group]};
  }
  const pack = {status: "VALID", packId: project.packId, synthetic: project.synthetic === true, gitSha: project.gitSha,
    liveSha: project.liveSha, openP0: ledger.openP0, profile, artifacts, metrics,
    ...(project.producerReceipt ? {producerReceipt: project.producerReceipt} : {})};
  const warnings = [];
  const schedule = planSchedule(waves, profile, warnings);
  if (Number.isSafeInteger(profile.bands?.minCases) && profile.bands.minCases > 1) {
    const census = [
      ["profile.requiredGates", profile.requiredGates.length],
      ["profile.severities", profile.severities.length],
      ...(!soloTeam ? [["closure", ledger.closure.length]] : []),
      ["risk", riskList.length],
    ];
    for (const [label, count] of census) {
      if (count > 0 && count < profile.bands.minCases) {
        warnings.push(`profile.bands.minCases (${profile.bands.minCases}) exceeds ${label} (${count}), so its line will read U; lower minCases to ${count} or omit it for smaller census lists.`);
      }
    }
  }
  for (const line of LENS.rubric.lines) {
    if (!applied.error && applied.weights?.[line.id] === 0) continue;
    const group = LENS.lines[line.id].miss.split(".")[0];
    const rows = samples[group] || [];
    const failed = rows.filter(r => rowOutcome(group, r, profile) === false).map(r => r.caseId);
    const undecided = rows.filter(r => rowOutcome(group, r, profile) === undefined).map(r => r.caseId);
    if (failed.length && undecided.length) {
      warnings.push(`${line.id} (${group}): measured failure on ${failed.join(", ")} alongside undecided ${undecided.join(", ")}; the lens reports U until every row is decided, so fix the failed row(s) too.`);
    }
  }
  const unstamped = !pack.synthetic && !pack.producerReceipt;
  const record = unstamped ? null : grade(LENS, pack, undefined, directory);
  const decision = unstamped
    ? {status: "UNSTAMPED", packId: pack.packId, openP0: ledger.openP0,
      ...(warnings.length ? {warnings} : {}),
      note: "Stamp with node engine/build-pack.mjs <pack.json> --out pack-dir, then grade pack-dir/pack.json for the authoritative verdict, grade and go/hold decision."}
    : {verdict: record.verdict, grade: record.grade, coverage: record.coverage, packId: pack.packId,
      ...(record.reason ? {reason: record.reason} : {}), blockers: record.blocking, openP0: ledger.openP0,
      ...(warnings.length ? {warnings} : {}),
      nextCaptures: record.lines.filter(row => row.level === "U").map(row => row.id)};
  return {waves, ...(schedule ? {schedule} : {}), ledger: {counts: ledger.counts, states: ledger.states}, risks: rankedRisks, deck: pitch.deck, deckDigest: pitch.digest, decision, pack};
}

export function deckMarkdown(result) {
  const {profile, synthetic} = result.pack;
  const lines = ["# Local pitch deck draft", "", "Created by @meta_alchemist (https://x.com/meta_alchemist).", "",
    synthetic ? "Synthetic worked example." : "Local draft for human review.", "", "Audience: " + profile.audience, "Decision requested: " + profile.ask];
  if (!result.deck.length) lines.push("", "No pitch slides (no-pitch rubric profile).");
  for (const slide of result.deck) lines.push("", "## " + slide.headline, "", slide.claim, "",
    "Status: " + slide.kind, "Source: " + (slide.source || "capture needed"), "Speaker note: " + slide.note);
  return lines.join("\n") + "\n";
}

const realPath = p => { try { return realpathSync(p); } catch { return resolve(p); } };
if (process.argv[1] && realPath(resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try {
    const [file, format = "--plan", ...extra] = process.argv.slice(2);
    if (!file || extra.length || !["--plan","--deck","--pack"].includes(format)) throw new Error("Usage: node engine/plan.mjs project.json [--plan | --deck | --pack]");
    let parsed;
    try { parsed = JSON.parse(readFileSync(file, "utf8")); }
    catch (error) { throw new Error(`${file} is not readable JSON: ${error.message}`); }
    const result = prepare(parsed, dirname(resolve(file)));
    process.stdout.write(format === "--deck" ? deckMarkdown(result) : JSON.stringify(format === "--pack" ? result.pack : result, null, 2) + "\n");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
