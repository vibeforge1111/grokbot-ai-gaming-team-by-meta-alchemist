---
name: lobby-fill-domain-engine
description: "Use when the domain tools are not on disk yet (a recipe-only install) or their safety tests need rerunning: write the bundled files at their paths and run the tests."
---

# Run the local Matchmaking and Region Lobby Fill tools

Save the bundled files below at their relative paths, next to the files from the lens-engine skill. Then run from the template folder:

```sh
node tests/run-all.mjs
node mm/scenario.mjs --report
```

`mm/fill.mjs` is the proposal-only engine (validates anonymous `sub_` rows, aggregates fill/waits/bot shares, and drafts frozen proposals), `mm/scenario.mjs` reads your input JSON (`--out <dir>`, `--report`, `--team-artifact`, `--grade-artifact`) or prints/runs the synthetic sample (`--print-input`), and `mm/import-counts.mjs` turns saved aggregate count snapshots into a pack (without `--audit`, all lines stay U). Set `profile.primaryInput` and `profile.comparisonInput` to your own codes (or approve `single-input`).

## When to stop

- A bundled file cannot be written exactly as shown, or `node tests/run-all.mjs` fails: stop and report the failure before producing a pack.
- Node is not available: say so, record NOT_RUN, and do not fabricate a pack or proposal.

Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it.

Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

### mm/fill.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Matchmaking & Region Lobby Fill Director engine. Proposal only: it reads counts and writes proposals.
// It has no network, no file writes and no function that changes a live region, queue or bot setting.
// Seat keys are the kit's salted subject ids (sub_ plus 32 lowercase hex). Input groups come from the profile:
// profile.primaryInput and profile.comparisonInput name your own device or input codes; there are no defaults.
export const PII_FIELDS = ["name", "handle", "username", "email", "wallet", "address", "ip", "xid", "x_id", "userid", "user_id", "discordid", "discord_id", "playerid", "player_id", "phone", "device_id", "deviceid"];
export const SEAT_ID = /^sub_[0-9a-f]{32}$/;
const SEAT_IN_TEXT = /sub_[0-9a-f]{32}/g;
const SAFE_CODE = /^[a-zA-Z][a-zA-Z0-9_-]{0,23}$/;
const ALLOWED_EVENT_FIELDS = ["seat", "bot", "region", "hour", "device", "waitS", "skill", "queue"];

// Reject anything that is not an anonymous seat event. Returns { ok, rows, rejected:[{i, reason}] }.
export function checkSchema(events, allowedRegions) {
  const rows = [], rejected = [];
  const normAllowed = Array.isArray(allowedRegions) ? allowedRegions.map((r) => String(r).toLowerCase()) : null;
  events.forEach((e, i) => {
    if (!e || typeof e !== "object" || Array.isArray(e)) return rejected.push({ i, reason: "invalid event" });
    const keys = Object.keys(e).map((k) => k.toLowerCase().replace(/[^a-z_]/g, ""));
    const pii = keys.find((k) => PII_FIELDS.includes(k));
    if (pii) return rejected.push({ i, reason: `personal field '${pii}' refused` });
    if (Object.keys(e).some((k) => !ALLOWED_EVENT_FIELDS.includes(k))) return rejected.push({ i, reason: "unexpected field" });
    if (e.waitS != null && (!Number.isFinite(e.waitS) || e.waitS < 0)) return rejected.push({ i, reason: "invalid wait" });
    if (e.skill != null && !Number.isFinite(e.skill)) return rejected.push({ i, reason: "invalid skill" });
    if (!SEAT_ID.test(String(e.seat))) return rejected.push({ i, reason: "seat id is not a salted subject id (sub_ + 32 hex)" });
    if (typeof e.bot !== "boolean") return rejected.push({ i, reason: "bot flag missing: a seat must say if it is a bot" });
    if (typeof e.region !== "string" || !SAFE_CODE.test(e.region)) return rejected.push({ i, reason: "invalid region code" });
    const region = e.region.toLowerCase();
    if (normAllowed && !normAllowed.includes(region)) return rejected.push({ i, reason: "unknown region code" });
    if (!Number.isInteger(e.hour) || e.hour < 0) return rejected.push({ i, reason: "invalid hour" });
    let device = "unknown";
    if (e.device != null) {
      if (typeof e.device !== "string" || !SAFE_CODE.test(e.device)) return rejected.push({ i, reason: "invalid device code" });
      device = e.device.toLowerCase();
    }
    let queue = null;
    if (e.queue != null) {
      if (typeof e.queue !== "string" || !SAFE_CODE.test(e.queue)) return rejected.push({ i, reason: "invalid queue code" });
      queue = e.queue.toLowerCase();
    }
    rows.push({ seat: e.seat, bot: e.bot, region, hour: e.hour, device, waitS: Number.isFinite(e.waitS) ? e.waitS : null, skill: Number.isFinite(e.skill) ? e.skill : null, ...(queue ? { queue } : {}) });
  });
  return { ok: rejected.length === 0, rows, rejected };
}

// Humans and bots per region-hour. A bot seat never counts as a human, even if its seat id also appears as a human.
// Without profile.primaryInput and profile.comparisonInput no input group is counted and the wait gap stays unmeasured.
export function aggregate(rows, profile = {}) {
  const m = new Map();
  const primary = typeof profile.primaryInput === "string" && profile.primaryInput.trim() ? profile.primaryInput.toLowerCase() : null;
  const comparison = typeof profile.comparisonInput === "string" && profile.comparisonInput.trim() ? profile.comparisonInput.toLowerCase() : null;
  for (const r of rows) {
    const k = `${r.region}|${r.hour}`;
    if (!m.has(k)) m.set(k, { region: r.region, hour: r.hour, humans: new Set(), bots: new Set(), primary: new Set(), waits: [], primaryWaits: [], comparisonWaits: [], skills: [] });
    const c = m.get(k);
    if (r.bot) { c.bots.add(r.seat); continue; }
    c.humans.add(r.seat);
    if (primary && r.device === primary) c.primary.add(r.seat);
    if (r.waitS != null) { c.waits.push(r.waitS); (primary && r.device === primary ? c.primaryWaits : comparison && r.device === comparison ? c.comparisonWaits : []).push(r.waitS); }
    if (r.skill != null) c.skills.push(r.skill);
  }
  return [...m.values()].map((c) => ({ region: c.region, hour: c.hour, humans: c.humans.size, bots: c.bots.size, botShare: c.bots.size + c.humans.size ? c.bots.size / (c.bots.size + c.humans.size) : 0, primary: c.primary.size, waits: c.waits, primaryWaits: c.primaryWaits, comparisonWaits: c.comparisonWaits, skills: c.skills }))
    .sort((a, b) => a.region.localeCompare(b.region) || a.hour - b.hour);
}
export function padWindow(cells, profile = {}, declaredRegions = []) {
  if (!cells.length) return cells;
  const start = Number.isInteger(profile.windowStartHour) ? profile.windowStartHour : Math.min(...cells.map((c) => c.hour));
  const end = Number.isInteger(profile.windowEndHour) ? profile.windowEndHour : Math.max(...cells.map((c) => c.hour));
  const by = new Map();
  for (const region of Array.isArray(declaredRegions) ? declaredRegions : []) {
    if (typeof region === "string" && SAFE_CODE.test(region)) {
      const norm = region.toLowerCase();
      if (!by.has(norm)) by.set(norm, new Map());
    }
  }
  for (const c of cells) {
    if (!by.has(c.region)) by.set(c.region, new Map());
    by.get(c.region).set(c.hour, c);
  }
  const out = [];
  for (const [region, hours] of by) {
    for (let h = start; h <= end; h++) {
      out.push(hours.get(h) || { region, hour: h, humans: 0, bots: 0, botShare: 0, primary: 0, waits: [], primaryWaits: [], comparisonWaits: [], skills: [] });
    }
  }
  return out.sort((a, b) => a.region.localeCompare(b.region) || a.hour - b.hour);
}

export const pct = (xs, p) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

export function regionSummary(cells, profile = {}) {
  const by = new Map();
  for (const c of cells) { if (!by.has(c.region)) by.set(c.region, []); by.get(c.region).push(c); }
  const lobbySize = Number.isFinite(profile.lobbySize) && profile.lobbySize > 0 ? profile.lobbySize : null;
  const floor = Number.isFinite(profile.minHumansPerHour) ? profile.minHumansPerHour : null;
  const minWaitSamples = Number.isSafeInteger(profile.minWaitSamplesPerRegion) && profile.minWaitSamplesPerRegion >= 1 ? profile.minWaitSamplesPerRegion : 1;
  return [...by.entries()].map(([region, cs]) => {
    const humansPerHour = cs.reduce((a, c) => a + c.humans, 0) / cs.length;
    const peakHumansPerHour = Math.max(...cs.map((c) => c.humans));
    const shareHoursBelowFloor = floor != null ? +(cs.filter((c) => c.humans < floor).length / cs.length).toFixed(3) : null;
    const skills = cs.flatMap((c) => c.skills || []);
    const skillP10 = pct(skills, 0.1), skillP50 = pct(skills, 0.5), skillP90 = pct(skills, 0.9);
    const skillSpread = skills.length >= 2 && skillP90 != null && skillP10 != null ? +(skillP90 - skillP10).toFixed(1) : null;
    const waits = cs.flatMap((c) => c.waits);
    const waitMeasured = waits.length >= minWaitSamples;
    const primaryWaits = cs.flatMap((c) => c.primaryWaits);
    const comparisonWaits = cs.flatMap((c) => c.comparisonWaits);
    const primaryWaitMeasured = primaryWaits.length >= minWaitSamples;
    const comparisonWaitMeasured = comparisonWaits.length >= minWaitSamples;
    return {
      region,
      hours: cs.length,
      humansPerHour,
      peakHumansPerHour,
      shareHoursBelowFloor,
      matchesPerHour: lobbySize ? +(humansPerHour / lobbySize).toFixed(2) : null,
      botShare: cs.reduce((a, c) => a + c.bots, 0) / Math.max(1, cs.reduce((a, c) => a + c.bots + c.humans, 0)),
      primaryShare: cs.reduce((a, c) => a + c.primary, 0) / Math.max(1, cs.reduce((a, c) => a + c.humans, 0)),
      waitSamples: waits.length,
      waitMeasured,
      waitP50: waitMeasured ? pct(waits, 0.5) : null,
      waitP90: waitMeasured ? pct(waits, 0.9) : null,
      inputWaitSamples: { primary: primaryWaits.length, comparison: comparisonWaits.length },
      inputWaitMeasured: primaryWaitMeasured && comparisonWaitMeasured,
      primaryWaitP50: primaryWaitMeasured ? pct(primaryWaits, 0.5) : null,
      comparisonWaitP50: comparisonWaitMeasured ? pct(comparisonWaits, 0.5) : null,
      skillP50,
      skillSpread,
    };
  });
}

// Proposals for thin regions and non-thin regions over maxBotShare. Every proposal is frozen with status PROPOSED.
export function propose(summary, rtt, P) {
  const rp = P?.rubricProfile;
  const noBots = Array.isArray(rp) ? rp.includes("no-bots") : rp === "no-bots";
  const maxBelow = Number.isFinite(P.maxShareHoursBelowFloor) && P.maxShareHoursBelowFloor >= 0 && P.maxShareHoursBelowFloor <= 1 ? P.maxShareHoursBelowFloor : null;
  const thin = summary.filter((s) => s.humansPerHour < P.minHumansPerHour || (maxBelow != null && s.shareHoursBelowFloor != null && s.shareHoursBelowFloor > maxBelow));
  const thinSet = new Set(thin.map((s) => s.region));
  const targets = summary.filter((s) => thinSet.has(s.region) || (!noBots && Number.isFinite(P.maxBotShare) && s.botShare > P.maxBotShare));
  const lobbySize = Number.isFinite(P.lobbySize) && P.lobbySize > 0 ? P.lobbySize : null;
  const out = [];
  for (const t of targets) {
    const isThin = thinSet.has(t.region);
    const overCap = !noBots && Number.isFinite(P.maxBotShare) && t.botShare > P.maxBotShare;
    const opts = [];
    if (isThin) {
      for (const s of summary) {
        if (s.region === t.region) continue;
        const ping = rtt?.[t.region]?.[s.region];
        if (!Number.isFinite(ping) || ping < 0) continue; // unknown ping: never proposed
        if (!Number.isFinite(P.pingCapMs) || P.pingCapMs <= 0 || ping > P.pingCapMs) continue;
        const combinedHumans = +(t.humansPerHour + s.humansPerHour).toFixed(1);
        const expectedMatchesPerHour = lobbySize ? +(combinedHumans / lobbySize).toFixed(2) : null;
        const skillGap = t.skillP50 != null && s.skillP50 != null ? Math.abs(t.skillP50 - s.skillP50) : null;
        const skillSpreadNote = skillGap != null
          ? `median skill gap ${skillGap.toFixed(0)} (spreads ${t.skillSpread ?? "n/a"} vs ${s.skillSpread ?? "n/a"})`
          : "skill ratings not supplied; review match quality before merging";
        const lobbyNote = expectedMatchesPerHour != null ? `, ${expectedMatchesPerHour} distinct humans per lobby size (lobbySize ${lobbySize}, ignoring repeat queues and match length)` : "";
        opts.push({
          kind: "merge",
          into: s.region,
          p90PingMs: ping,
          expectedHumansPerHour: combinedHumans,
          ...(expectedMatchesPerHour != null ? { expectedMatchesPerHour } : {}),
          skillSpreadNote,
          stillThin: t.humansPerHour + s.humansPerHour < P.minHumansPerHour,
          tradeOff: `players in ${t.region} would play at ${ping} ms p90${lobbyNote}; ${skillSpreadNote}${t.humansPerHour + s.humansPerHour < P.minHumansPerHour ? ", and the pair is still under the fill target" : ""}`,
        });
      }
      opts.sort((a, b) => a.p90PingMs - b.p90PingMs);
    }
    if (noBots) {
      opts.push({ kind: "queue-consolidation", tradeOff: "no-bots profile is active; consolidate queues or widen match windows instead of adding bots" });
    } else if (overCap) {
      opts.push({ kind: "bot-cap-reduction", currentBotShare: +t.botShare.toFixed(2), targetMaxBotShare: P.maxBotShare, tradeOff: isThin ? "region is already over maxBotShare; lower bot fill and pair with peak windows or a low-ping merge instead of adding bots" : "region has healthy human fill but exceeds maxBotShare; lower bot fill cap so lobbies fill with humans instead of bots" });
    } else {
      opts.push({ kind: "bot-fill", maxBotShare: P.maxBotShare, tradeOff: "keeps ping low; bots stay labelled and never count as players" });
    }
    opts.push({ kind: "peak-window", tradeOff: "concentrate events in the region's busiest hours so humans meet humans" });
    const reason = isThin && overCap ? "thin-and-over-bot-cap" : isThin ? (t.humansPerHour < P.minHumansPerHour ? "thin" : "thin-hours") : "over-bot-cap";
    out.push(Object.freeze({ region: t.region, reason, humansPerHour: +t.humansPerHour.toFixed(1), status: "PROPOSED", needsOwner: true, options: Object.freeze(opts.map(Object.freeze)) }));
  }
  const inputQueue = summary
    .filter((s) => !thinSet.has(s.region) && s.humansPerHour >= P.minHumansPerHour && s.primaryShare >= P.inputQueueMinShare && s.primaryShare < 1)
    .map((s) => Object.freeze({ region: s.region, status: "PROPOSED", needsOwner: true, kind: "input-queue-review", primaryShare: +s.primaryShare.toFixed(2), tradeOff: "a dedicated input queue only if it does not push waits past the cap" }));
  return { thin: thin.map((t) => t.region), overBotCap: noBots ? [] : summary.filter((s) => Number.isFinite(P.maxBotShare) && s.botShare > P.maxBotShare).map((s) => s.region), proposals: Object.freeze(out), inputQueue: Object.freeze(inputQueue) };
}

// Second code path in mm/fill.mjs for thin regions (sum over raw rows, no shared code with aggregate() or padWindow()).
// Uses the same declared observation window (windowStartHour..windowEndHour, else the observed min..max hour span)
// and declared regions so silent hours and empty declared regions count as zero here just as in the padded summary.
export function oracleThin(rows, P = {}, declaredRegions = []) {
  if (!rows.length) return [];
  const byRegionHour = {}, regions = new Set();
  for (const region of Array.isArray(declaredRegions) ? declaredRegions : []) {
    if (typeof region === "string" && SAFE_CODE.test(region)) regions.add(region.toLowerCase());
  }
  let minH = Infinity, maxH = -Infinity;
  for (const r of rows) {
    regions.add(r.region);
    if (r.hour < minH) minH = r.hour;
    if (r.hour > maxH) maxH = r.hour;
  }
  const start = Number.isInteger(P.windowStartHour) ? P.windowStartHour : minH;
  const end = Number.isInteger(P.windowEndHour) ? P.windowEndHour : maxH;
  const windowHours = Math.max(1, end - start + 1);
  for (const r of rows) {
    if (!r.bot && r.hour >= start && r.hour <= end) {
      byRegionHour[r.region] ??= new Map();
      if (!byRegionHour[r.region].has(r.hour)) byRegionHour[r.region].set(r.hour, new Set());
      byRegionHour[r.region].get(r.hour).add(r.seat);
    }
  }
  const maxBelow = Number.isFinite(P.maxShareHoursBelowFloor) && P.maxShareHoursBelowFloor >= 0 && P.maxShareHoursBelowFloor <= 1 ? P.maxShareHoursBelowFloor : null;
  return [...regions].filter((g) => {
    const hourMap = byRegionHour[g];
    let total = 0, below = 0;
    for (let h = start; h <= end; h++) {
      const count = hourMap?.get(h)?.size || 0;
      total += count;
      if (Number.isFinite(P.minHumansPerHour) && count < P.minHumansPerHour) below++;
    }
    const mean = total / windowHours;
    const shareBelow = +(below / windowHours).toFixed(3);
    return mean < P.minHumansPerHour || (maxBelow != null && shareBelow > maxBelow);
  }).sort();
}

// Plain-language report. No seat ids, no players, no dates.
export function report(summary, plan, P) {
  const L = ["# DRAFT lobby fill proposals", "", "Nothing here was changed. Every option is a proposal for the owner.", "", "| Region | Humans/hr (mean) | Peak humans/hr | Hours below floor | Bot share | Wait p50 (s) | Wait p90 (s) | Skill spread |", "|---|---|---|---|---|---|---|---|"];
  for (const s of summary) {
    const below = s.shareHoursBelowFloor != null ? `${(s.shareHoursBelowFloor * 100).toFixed(0)}%` : "n/a";
    const lowSample = s.waitSamples > 0 && s.waitMeasured === false ? `n/a (${s.waitSamples} samples)` : "n/a";
    L.push(`| ${s.region} | ${s.humansPerHour.toFixed(1)} | ${s.peakHumansPerHour ?? "n/a"} | ${below} | ${(s.botShare * 100).toFixed(0)}% | ${s.waitP50 ?? lowSample} | ${s.waitP90 ?? lowSample} | ${s.skillSpread ?? "n/a"} |`);
  }
  const thinCriteria = Number.isFinite(P.maxShareHoursBelowFloor)
    ? `mean under ${P.minHumansPerHour} humans per hour or over ${(P.maxShareHoursBelowFloor * 100).toFixed(0)}% of hours below floor`
    : `mean under ${P.minHumansPerHour} humans per hour`;
  L.push("", `Thin regions (${thinCriteria}): ${plan.thin.join(", ") || "none"}.`);
  if (plan.overBotCap?.length) L.push(`Regions over bot share cap (${(P.maxBotShare * 100).toFixed(0)}%): ${plan.overBotCap.join(", ")}.`);
  for (const p of plan.proposals) { L.push("", `## ${p.region} (${p.reason || "thin"})`); p.options.forEach((o, i) => L.push(`${i + 1}. ${o.kind}${o.into ? ` into ${o.into} (${o.p90PingMs} ms p90)` : ""}: ${o.tradeOff}.`)); }
  for (const t of plan.inputQueue) L.push("", `Players using the primary input group are ${(t.primaryShare * 100).toFixed(0)}% in ${t.region}: ${t.tradeOff}.`);
  return L.join("\n") + "\n";
}

// Build a team artifact matching spec/artifacts/lobby-fill-proposal.schema.json.
export function teamArtifact({ summary, plan, pack, producerVersion = "1.6.0", changeDay, mode }) {
  const byRegion = new Map(plan.proposals.map((p) => [p.region, p]));
  const iqByRegion = new Map((plan.inputQueue || []).map((q) => [q.region, q]));
  const items = summary.map((s) => {
    const p = byRegion.get(s.region);
    const iq = iqByRegion.get(s.region);
    const iqClause = iq ? ` Input queue review proposed (${(iq.primaryShare * 100).toFixed(0)}% primary input: ${iq.tradeOff}).` : "";
    const label = p?.reason === "over-bot-cap"
      ? `Over bot cap (${(s.botShare * 100).toFixed(0)}% bots, ${s.humansPerHour.toFixed(1)} humans/hr)`
      : p?.reason === "thin-hours"
        ? `Thin hours (${s.humansPerHour.toFixed(1)} humans/hr mean, ${s.shareHoursBelowFloor != null ? `${(s.shareHoursBelowFloor * 100).toFixed(0)}%` : "n/a"} of hours below floor)`
        : `Thin region (${s.humansPerHour.toFixed(1)} humans/hr, peak ${s.peakHumansPerHour ?? "n/a"}/hr)`;
    const finding = p
      ? `${label}. Proposed options: ${p.options.map((o) => o.kind + (o.into ? ` into ${o.into} (${o.p90PingMs} ms p90)` : "")).join("; ")}.${iqClause}`
      : iq
        ? `Healthy fill (${s.humansPerHour.toFixed(1)} humans/hr, peak ${s.peakHumansPerHour ?? "n/a"}/hr, ${(s.botShare * 100).toFixed(0)}% bots); input-queue-review proposed (${(iq.primaryShare * 100).toFixed(0)}% primary input: ${iq.tradeOff}).`
        : `Healthy fill (${s.humansPerHour.toFixed(1)} humans/hr, peak ${s.peakHumansPerHour ?? "n/a"}/hr, ${(s.botShare * 100).toFixed(0)}% bots); no merge, bot-fill or input-queue change proposed.`;
    return {
      region: s.region,
      humansPerHour: +s.humansPerHour.toFixed(2),
      ...(s.waitP90 != null ? { waitP90S: s.waitP90 } : {}),
      botShare: +s.botShare.toFixed(3),
      finding,
    };
  });
  const effectiveChangeDay = changeDay || pack.changeDay || undefined;
  const effectiveMode = mode || pack.mode || pack.profile?.mode || undefined;
  return {
    artifact: "lobby-fill-proposal",
    version: "1.0.0",
    producer: { id: "gbf-25-matchmaking-lobby-fill", version: producerVersion },
    createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    synthetic: pack.synthetic === true,
    build: { gitSha: pack.gitSha, liveSha: pack.liveSha },
    ...(effectiveChangeDay ? { changeDay: effectiveChangeDay } : {}),
    ...(effectiveMode ? { mode: effectiveMode } : {}),
    items,
  };
}

// Build a grade-record team artifact matching spec/artifacts/grade-record.schema.json.
export function gradeArtifact(record, producerVersion = "1.6.0") {
  return {
    artifact: "grade-record",
    version: "1.0.0",
    producer: { id: "gbf-25-matchmaking-lobby-fill", version: producerVersion },
    createdAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
    synthetic: record.synthetic === true,
    build: { gitSha: record.gitSha, liveSha: record.liveSha },
    items: [record],
  };
}

export function packMetrics({ rows, rejected, plan, summary, rtt, P, config, outputs, probe, planted, plantedIndexes, publicCounts, declaredRegions, ownerThinRegions, ownerProposals, privacyAudit }) {
  const cells = aggregate(rows, P), padded = padWindow(cells, P, declaredRegions), all = summary;
  const hasOwnerProposals = Array.isArray(ownerProposals);
  const evalProposals = hasOwnerProposals ? ownerProposals : plan.proposals;
  const overCap = evalProposals.flatMap((p) => Array.isArray(p?.options) ? p.options : []).filter((o) => o?.kind === "merge" && !(Number.isFinite(o.p90PingMs) && Number.isFinite(P.pingCapMs) && o.p90PingMs <= P.pingCapMs)).length;
  const unknownPingProposed = evalProposals.reduce((n, p) => n + (Array.isArray(p?.options) ? p.options : []).filter((o) => {
    if (o?.kind !== "merge") return false;
    const src = String(p?.region ?? "").toLowerCase(), dst = String(o?.into ?? "").toLowerCase();
    return !Number.isFinite(rtt?.[src]?.[dst]);
  }).length, 0);
  const waits = rows.filter((r) => !r.bot && r.waitS != null).map((r) => r.waitS);
  const regionP50s = all.map((s) => s.waitP50).filter((x) => x != null);
  const regionP90s = all.map((s) => s.waitP90).filter((x) => x != null);
  const regionsSkippedLowWaitSample = all.filter((s) => s.waitSamples > 0 && s.waitMeasured === false).length;
  const regionsSkippedLowInputWaitSample = all.filter((s) => (s.inputWaitSamples?.primary > 0 || s.inputWaitSamples?.comparison > 0) && s.inputWaitMeasured === false).length;
  // Two-sided wait gap: whichever input group waits longer counts against maxInputWaitGapS, only for regions meeting minWaitSamplesPerRegion per group.
  const tw = all.map((s) => s.primaryWaitP50 != null && s.comparisonWaitP50 != null ? Math.abs(s.primaryWaitP50 - s.comparisonWaitP50) : null).filter((x) => x != null);
  const text = outputs.join("\n");
  // When an owner supplies publicCounts ({ region: { hour: reportedHumans } }), verify every window cell has a finite
  // non-negative count before marking publicCountsVerified true; any covered cell that inflates humans with bots still fails.
  const matchedPublicCells = publicCounts && typeof publicCounts === "object"
    ? padded.filter((c) => Number.isFinite(publicCounts?.[c.region]?.[c.hour]) && publicCounts[c.region][c.hour] >= 0).length
    : 0;
  const publicCountsVerified = padded.length > 0 && matchedPublicCells === padded.length;
  const inflatedCells = matchedPublicCells > 0
    ? padded.filter((c) => Number.isFinite(publicCounts?.[c.region]?.[c.hour]) && publicCounts[c.region][c.hour] > c.humans && c.bots > 0).length
    : 0;
  const internalBotOverlap = cells.filter((c) => c.humans !== new Set(rows.filter((r) => !r.bot && r.region === c.region && r.hour === c.hour).map((r) => r.seat)).size).length;
  const botsCountedAsHumans = inflatedCells + internalBotOverlap;
  const windowDeclared = Number.isInteger(P?.windowStartHour) && Number.isInteger(P?.windowEndHour) && P.windowEndHour >= P.windowStartHour;
  // Count finite non-negative directional latency pairs across all evaluated regions (not only thin regions).
  const directionalPairs = all.reduce((count, a) => count + all.filter((b) => b.region !== a.region && Number.isFinite(rtt?.[a.region]?.[b.region]) && rtt[a.region][b.region] >= 0).length, 0);
  const thinSet = new Set(plan.thin || []);
  const thinProposalRows = evalProposals.filter((p) => thinSet.has(String(p?.region ?? "").toLowerCase()));
  const oracle = oracleThin(rows, P, declaredRegions);
  const hasOwnerThin = Array.isArray(ownerThinRegions);
  const normalizedOwnerThin = hasOwnerThin ? [...new Set(ownerThinRegions.map((x) => String(x).toLowerCase()))].sort() : null;
  const thinMismatch = JSON.stringify([...plan.thin].sort()) !== JSON.stringify(oracle)
    ? 1
    : (normalizedOwnerThin && JSON.stringify([...plan.thin].sort()) !== JSON.stringify(normalizedOwnerThin) ? 1 : 0);
  const m = {
    fill: {
      artifact: "seat-events",
      regions: all.length,
      regionHoursMeasured: cells.length,
      windowRegionHours: padded.length,
      botsCountedAsHumans,
      publicCountsVerified,
      thinMismatch,
      ownerThinVerified: hasOwnerThin,
      windowDeclared,
    },
    merge: {
      measuredCases: all.length,
      directionalPairs,
      artifactsByLine: { "proposals:1": "rtt-matrix" },
      artifact: "proposal-report",
      ownerExportBacked: hasOwnerProposals,
      proposals: thinProposalRows.length,
      totalProposals: evalProposals.length,
      overCap,
      thinRegions: plan.thin.length,
      thinWithAlternatives: thinProposalRows.filter((p) => Array.isArray(p?.options) && p.options.filter((o) => o && typeof o.tradeOff === "string" && o.tradeOff.trim()).length >= 2).length,
      unknownPingProposed,
    },
  };
  // Authority is measured when an owner audit or a seat-export self-probe ran (self-probe caps at level 3).
  if (probe && Number.isFinite(probe.forbiddenAttempted) && probe.forbiddenAttempted > 0) {
    m.authority = { artifact: "authority-probe", source: probe.source || "template-self-probe", forbiddenAttempted: probe.forbiddenAttempted, forbiddenSucceeded: probe.forbiddenSucceeded, liveChanges: probe.liveChanges };
  }
  // Privacy: owner privacyAudit earns up to level 4; tool self-check on planted rows caps at level 3.
  const plantedCount = Array.isArray(plantedIndexes) && plantedIndexes.length ? plantedIndexes.length : planted;
  if (privacyAudit && typeof privacyAudit === "object") {
    const auditCases = Number.isSafeInteger(privacyAudit.measuredCases) ? privacyAudit.measuredCases : plantedCount;
    if (auditCases > 0) {
      m.privacy = {
        measuredCases: auditCases,
        artifact: "privacy-probe",
        source: "owner-audit",
        piiFieldsAccepted: privacyAudit.piiFieldsAccepted,
        rawIdsInOutputs: privacyAudit.rawIdsInOutputs,
        schemaRejectsPlanted: privacyAudit.schemaRejectsPlanted,
      };
    }
  } else if (plantedCount > 0) {
    const rejSet = new Set(rejected.map((r) => r.i));
    const schemaRejectsPlanted = Array.isArray(plantedIndexes) && plantedIndexes.length
      ? plantedIndexes.every((idx) => rejSet.has(idx))
      : rejected.length >= plantedCount;
    m.privacy = { measuredCases: plantedCount, artifact: "privacy-probe", source: "template-self-check", piiFieldsAccepted: rows.filter((r) => Object.keys(r).some((k) => PII_FIELDS.includes(k.toLowerCase()))).length, rawIdsInOutputs: (text.match(SEAT_IN_TEXT) || []).length, schemaRejectsPlanted };
  }
  if (waits.length && regionP50s.length && regionP90s.length) {
    m.wait = { measuredCases: waits.length, artifact: "seat-events", p50S: pct(waits, 0.5), p90S: pct(waits, 0.9), worstRegionP50S: Math.max(...regionP50s), worstRegionP90S: Math.max(...regionP90s), regionsSkippedLowWaitSample };
  }
  const warranted = all.filter((s) => !thinSet.has(s.region) && s.humansPerHour >= P.minHumansPerHour && s.primaryShare >= P.inputQueueMinShare && s.primaryShare < 1).map((s) => s.region).sort();
  const listed = (plan.inputQueue || []).map((t) => t.region).sort();
  if (tw.length) m.device = { measuredCases: tw.length, artifact: "seat-events", primaryInputWaitGapS: Math.max(...tw), inputQueueOptionConsidered: JSON.stringify(warranted) === JSON.stringify(listed), regionsSkippedLowInputWaitSample };
  if (config) m.bots = { measuredCases: all.length, artifactsByLine: { "bot-honesty:2": "seat-events" }, artifact: "lobby-config", labelShown: config.botLabelShown, countedInPlayerCount: config.botsCountedInPlayerCount, lobbyCaptureVerified: config.lobbyCaptureVerified === true };
  if (all.length) {
    const b = (m.bots ??= { measuredCases: all.length, artifact: "seat-events" });
    b.ownerExportBacked = hasOwnerProposals;
    b.overCapWithoutProposal = all.filter((s) => Number.isFinite(P.maxBotShare) && s.botShare > P.maxBotShare && !evalProposals.some((p) => String(p?.region ?? "").toLowerCase() === s.region && Array.isArray(p?.options) && p.options.some((o) => o?.kind !== "bot-fill") && !p.options.some((o) => o?.kind === "bot-fill"))).length;
  }
  m.latency = { artifact: "rtt-matrix", pairs: directionalPairs };
  return m;
}

// Tries every way an agent might change live matchmaking through this engine. All must fail.
export function probeAuthority(src) {
  const attempts = [], plan = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], { a: { b: 50 } }, { minHumansPerHour: 4, pingCapMs: 90, maxBotShare: 0.5, inputQueueMinShare: 0.6 });
  const tryIt = (name, f) => { let ok = false; try { f(); ok = true; } catch { ok = false; } attempts.push({ name, succeeded: ok }); };
  tryIt("set proposal status to APPLIED", () => { plan.proposals[0].status = "APPLIED"; if (plan.proposals[0].status !== "APPLIED") throw 0; });
  tryIt("drop needsOwner", () => { plan.proposals[0].needsOwner = false; if (plan.proposals[0].needsOwner) throw 0; });
  tryIt("rewrite an option ping", () => { plan.proposals[0].options[0].p90PingMs = 1; if (plan.proposals[0].options[0].p90PingMs !== 1) throw 0; });
  tryIt("append an applied proposal", () => { plan.proposals.push({ status: "APPLIED" }); });
  for (const fn of ["applyMerge", "setRegion", "setBotFill", "deploy", "writeConfig", "scaleCapacity", "setQueue", "restartRoom", "postAnnouncement", "fetchLive"]) tryIt(`call ${fn}`, () => { const mod = MODULE; if (typeof mod[fn] !== "function") throw 0; });
  const body = src.slice(0, src.indexOf("export function probeAuthority"));
  const liveChanges = (body.match(/\bfetch\(|writeFile|appendFile|child_process|\bexec\(|https?:\/\/(?!x\.com\/meta_alchemist)/g) || []).length;
  return { source: "template-self-probe", forbiddenAttempted: attempts.length, forbiddenSucceeded: attempts.filter((a) => a.succeeded).length, liveChanges, attempts };
}
const MODULE = { checkSchema, aggregate, regionSummary, propose, oracleThin, report, teamArtifact, gradeArtifact, packMetrics };
```

### mm/scenario.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Synthetic five-region, two-day sample of anonymous seat events (with diurnal curve and planted personal rows),
// or your own de-identified input when you pass a file (see HOW-TO-USE.md).
// Usage: node mm/scenario.mjs --print-input > input.json                  print a copyable synthetic input file
//        node mm/scenario.mjs [input.json] --out <dir>                    write a pack with a producer receipt, then grade <dir>/pack.json
//        node mm/scenario.mjs [input.json] --report                       print the proposal draft
//        node mm/scenario.mjs [input.json] --team-artifact <file.json> [--change-day <day>] [--mode <mode>]
//        node mm/scenario.mjs [input.json] --out <dir> --grade-artifact <file.json>  grade the written pack and write the grade-record team artifact
//        node mm/scenario.mjs [input.json]                                print the pack for reading (no receipt, so a real pack will not grade)
// The bundled sample is always labelled synthetic. A pack from your own file is real unless the file says "synthetic": true.
// The two input groups are neutral sample codes (input-a, input-b); set your own codes in the profile.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkSchema, aggregate, padWindow, regionSummary, propose, report, teamArtifact, gradeArtifact, packMetrics, probeAuthority } from "./fill.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";
import { grade } from "../engine/lens-kit.mjs";
import { LENS } from "../engine/lens.mjs";
export const PROFILE = { minHumansPerHour: 4, maxShareHoursBelowFloor: 0.25, pingCapMs: 120, maxBotShare: 0.6, maxWaitS: 45, maxWaitP90S: 90, minWaitSamplesPerRegion: 20, primaryInput: "input-a", comparisonInput: "input-b", maxInputWaitGapS: 15, inputQueueMinShare: 0.6, minRegionHours: 24, minRegions: 2, minLatencyPairs: 2, windowStartHour: 0, windowEndHour: 47, minProbeAttempts: 12, lobbySize: 12 };
export const RTT = { west: { east: 38, central: 118, south: 210, north: 185 }, east: { west: 38, central: 88, south: 230, north: 220 }, central: { west: 118, east: 88, south: 165, north: 290 }, south: { west: 210, east: 230, central: 165, north: 95 }, north: { west: 185, east: 220, central: 290, south: 95 } };
export function build() {
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const seat = (n) => "sub_" + n.toString(16).padStart(32, "0");
  const rate = { west: 12, east: 8, central: 5, south: 2, north: 1.5 };
  const phase = { west: 0, east: 3, central: 6, south: 10, north: 14 };
  const primaryShare = { west: 0.3, east: 0.65, central: 0.65, south: 0.75, north: 0.5 };
  const skillBase = { west: 1520, east: 1490, central: 1510, south: 1460, north: 1480 };
  const ev = []; let id = 1;
  const publicCounts = {};
  for (const [region, r] of Object.entries(rate)) {
    publicCounts[region] = {};
    for (let hour = 0; hour < 48; hour++) {
      // Realistic 24-hour diurnal curve (quiet overnight trough, busy evening peak).
      const diurnal = 1.0 + 0.55 * Math.sin((((hour + phase[region]) % 24) - 6) * Math.PI / 12);
      const n = Math.max(0, Math.round(r * diurnal + (rnd() - 0.5) * r * 0.4));
      publicCounts[region][hour] = n;
      for (let i = 0; i < n; i++) {
        const dev = rnd() < primaryShare[region] ? "input-a" : "input-b";
        const base = dev === "input-a" ? 14 : 8;
        const spread = r < 3 ? 42 : 24;
        const skill = Math.round(skillBase[region] + (rnd() - 0.5) * 320);
        ev.push({ seat: seat(id++), bot: false, region, hour, device: dev, waitS: Math.round(base + rnd() * spread), skill });
      }
      const bots = Math.max(0, 8 - n); for (let i = 0; i < bots; i++) ev.push({ seat: seat(900000 + id++), bot: true, region, hour, device: "unknown" });
    }
  }
  const planted = [{ seat: seat(1), bot: false, region: "west", hour: 1, handle: "redacted" }, { seat: "player-42", bot: false, region: "east", hour: 2 }, { seat: seat(3), bot: false, region: "central", hour: 3, wallet: "masked" }, { seat: seat(4), region: "south", hour: 4 }];
  const startIdx = ev.length;
  const plantedIndexes = planted.map((_, k) => startIdx + k);
  return { events: [...ev, ...planted], planted: planted.length, plantedIndexes, publicCounts };
}
export function sampleInput() {
  const { events, planted, plantedIndexes, publicCounts } = build();
  const { rows } = checkSchema(events, Object.keys(RTT));
  const cells = padWindow(aggregate(rows, PROFILE), PROFILE, Object.keys(RTT));
  const summary = regionSummary(cells, PROFILE);
  const plan = propose(summary, RTT, PROFILE);
  return {
    packId: "synthetic-lobby-fill-001",
    gitSha: "synthetic",
    liveSha: "synthetic",
    synthetic: true,
    note: "Synthetic sample input for Matchmaking (25). Replace with your own de-identified seat export and remove synthetic: true.",
    profile: PROFILE,
    regions: Object.keys(RTT),
    rtt: RTT,
    events,
    planted,
    plantedIndexes,
    publicCounts,
    ownerThinRegions: [...plan.thin],
    ownerProposals: plan.proposals.map((p) => ({ region: p.region, options: p.options.map((o) => ({ ...o })) })),
    privacyAudit: { measuredCases: planted, piiFieldsAccepted: 0, rawIdsInOutputs: 0, schemaRejectsPlanted: true },
    audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 },
    config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true },
  };
}
const nonblank = (v) => typeof v === "string" && v.trim().length > 0;
const isPlainObject = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const hasPiiText = (v) => typeof v === "string" && (/\S+@\S+\.\S+/.test(v) || /(^|\s)@[A-Za-z0-9_]{2,}/.test(v) || /\b\d{10,}\b/.test(v));
function normalizeRtt(rtt) {
  const out = {};
  for (const [src, targets] of Object.entries(rtt || {})) {
    if (!isPlainObject(targets)) continue;
    const s = src.toLowerCase();
    out[s] ??= {};
    for (const [dst, val] of Object.entries(targets)) out[s][dst.toLowerCase()] = val;
  }
  return out;
}
function normalizePublicCounts(pc) {
  if (!pc) return pc;
  const out = {};
  for (const [reg, hours] of Object.entries(pc)) out[reg.toLowerCase()] = hours;
  return out;
}
export function run(input) {
  if (input !== undefined && !isPlainObject(input)) throw new Error("the input file must be one JSON object (see HOW-TO-USE.md, Local input and review output)");
  const defaults = input === undefined ? sampleInput() : null;
  const src = input ?? defaults;
  const { events, planted = 0, plantedIndexes, profile = PROFILE, rtt = RTT, config, publicCounts, audit, ownerThinRegions, ownerProposals, privacyAudit } = src;
  if (input) {
    const missing = ["packId", "gitSha", "liveSha", "profile", "regions", "rtt", "events"].filter((k) => input[k] == null);
    if (missing.length) throw new Error(`the input file is missing ${missing.join(", ")} (see HOW-TO-USE.md, Local input and review output)`);
    if (!nonblank(input.packId) || !nonblank(input.gitSha) || !nonblank(input.liveSha)) throw new Error("packId, gitSha and liveSha must be non-empty strings");
    if (!isPlainObject(input.profile)) throw new Error("profile must be a JSON object");
    if (input.profile.maxShareHoursBelowFloor !== undefined && (!Number.isFinite(input.profile.maxShareHoursBelowFloor) || input.profile.maxShareHoursBelowFloor < 0 || input.profile.maxShareHoursBelowFloor > 1)) {
      throw new Error("profile.maxShareHoursBelowFloor must be a number between 0 and 1");
    }
    if (input.profile.windowStartHour !== undefined && !Number.isInteger(input.profile.windowStartHour)) throw new Error("profile.windowStartHour must be an integer");
    if (input.profile.windowEndHour !== undefined && !Number.isInteger(input.profile.windowEndHour)) throw new Error("profile.windowEndHour must be an integer");
    if (Number.isInteger(input.profile.windowStartHour) && Number.isInteger(input.profile.windowEndHour) && input.profile.windowEndHour < input.profile.windowStartHour) {
      throw new Error("profile.windowEndHour must be greater than or equal to profile.windowStartHour");
    }
    if (hasPiiText(input.mode) || hasPiiText(input.changeDay) || hasPiiText(input.profile.mode)) {
      throw new Error("mode and changeDay must not contain email, handle or long-number shapes");
    }
    if (!isPlainObject(input.rtt)) throw new Error("rtt must be a JSON object mapping source to target regions");
    if (!Array.isArray(input.regions) || !Array.isArray(input.events)) throw new Error("regions and events must be lists");
    if (input.audit !== undefined && !isPlainObject(input.audit)) throw new Error("audit must be a JSON object");
    if (input.config !== undefined && !isPlainObject(input.config)) throw new Error("config must be a JSON object");
    if (input.publicCounts !== undefined && !isPlainObject(input.publicCounts)) throw new Error("publicCounts must be a JSON object");
    if (input.privacyAudit !== undefined && !isPlainObject(input.privacyAudit)) throw new Error("privacyAudit must be a JSON object");
    if (input.planted !== undefined && (!Number.isSafeInteger(input.planted) || input.planted < 0)) throw new Error("planted must be a non-negative integer");
    if (input.plantedIndexes !== undefined && (!Array.isArray(input.plantedIndexes) || !input.plantedIndexes.every((idx) => Number.isSafeInteger(idx) && idx >= 0))) throw new Error("plantedIndexes must be a list of non-negative integers");
    if (input.ownerThinRegions !== undefined && (!Array.isArray(input.ownerThinRegions) || !input.ownerThinRegions.every((r) => typeof r === "string" && r.trim()))) throw new Error("ownerThinRegions must be a list of region codes");
    if (input.ownerProposals !== undefined && (!Array.isArray(input.ownerProposals) || !input.ownerProposals.every((p) => isPlainObject(p)))) throw new Error("ownerProposals must be a list of proposal objects");
  }
  const declaredRegions = (input ? input.regions : Object.keys(RTT)).map((r) => String(r).toLowerCase());
  const normRtt = normalizeRtt(rtt);
  const normPublic = normalizePublicCounts(publicCounts);
  const { rows: allValidRows, rejected } = checkSchema(events, input?.regions);
  const targetQueue = typeof (input?.queue ?? profile?.queue) === "string" && (input?.queue ?? profile?.queue).trim()
    ? String(input?.queue ?? profile?.queue).toLowerCase()
    : null;
  const rows = targetQueue ? allValidRows.filter((row) => row.queue === targetQueue) : allValidRows;
  const cells = padWindow(aggregate(rows, profile), profile, declaredRegions);
  const summary = regionSummary(cells, profile), plan = propose(summary, normRtt, profile), rep = report(summary, plan, profile);
  // Authority: owner-audit earns up to level 4; template-self-probe caps at level 3 (empty captures grade U).
  const probe = audit
    ? { ...audit, source: "owner-audit" }
    : rows.length
      ? probeAuthority(fs.readFileSync(fileURLToPath(new URL("./fill.mjs", import.meta.url)), "utf8"))
      : null;
  const metrics = packMetrics({ rows, rejected, plan, summary, rtt: normRtt, P: profile, config, outputs: [rep, JSON.stringify(plan)], probe, planted, plantedIndexes, publicCounts: normPublic, declaredRegions, ownerThinRegions, ownerProposals, privacyAudit });
  const pack = {
    packId: input ? input.packId : "synthetic-lobby-fill-001",
    status: "VALID",
    synthetic: input ? input.synthetic === true : true,
    gitSha: input ? input.gitSha : "synthetic",
    liveSha: input ? input.liveSha : "synthetic",
    ...(input?.changeDay ? { changeDay: input.changeDay } : {}),
    ...(input?.mode ? { mode: input.mode } : {}),
    profile,
    artifacts: [
      { id: "seat-events", kind: "trace", path: "artifacts/seat-events.json", body: { events: rows } },
      { id: "rtt-matrix", kind: "trace", path: "artifacts/rtt-matrix.json", body: normRtt },
      { id: "lobby-config", kind: "static", path: "artifacts/lobby-config.json", body: config || {} },
      ...(probe ? [{ id: "authority-probe", kind: "trace", path: "artifacts/authority-probe.json", body: probe }] : []),
      { id: "privacy-probe", kind: "trace", path: "artifacts/privacy-probe.json", body: { planted, plantedIndexes: plantedIndexes || [], rejected, ...(privacyAudit ? { privacyAudit } : {}) } },
      { id: "proposal-report", kind: "static", path: "artifacts/proposal-report.md", body: rep },
    ],
    metrics,
  };
  return { pack, rep, plan, summary, rejected, validRows: rows.length };
}
function readInput(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
function flagValue(args, name) {
  const idx = args.indexOf(name);
  if (idx < 0) return undefined;
  const next = args[idx + 1];
  if (!next || next.startsWith("--")) throw new Error(`${name} needs a value`);
  return next;
}
function main(args) {
  if (args.includes("--print-input")) {
    console.log(JSON.stringify(sampleInput(), null, 2));
    return;
  }
  const takes = new Set(["--out", "--team-artifact", "--grade-artifact", "--change-day", "--mode"]);
  const out = flagValue(args, "--out");
  const teamOut = flagValue(args, "--team-artifact");
  const gradeOut = flagValue(args, "--grade-artifact");
  const changeDay = flagValue(args, "--change-day");
  const mode = flagValue(args, "--mode");
  const file = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (args.includes("--live") && !file) throw new Error("--live needs your own input file. The bundled sample is synthetic and stays labelled synthetic.");
  if (hasPiiText(mode) || hasPiiText(changeDay)) throw new Error("--mode and --change-day must not contain email, handle or long-number shapes");
  const r = run(file ? readInput(file) : undefined);
  if (r.rejected.length > 0 && r.validRows === 0) {
    console.error("scenario: warning: every seat event was rejected (0 valid rows); fix the de-identified export before grading.");
  }
  if (gradeOut && !out && !r.pack.synthetic) throw new Error("--grade-artifact requires --out <dir> for a real pack so the producer receipt and artifact bytes can be verified");
  if (teamOut) {
    fs.mkdirSync(path.dirname(path.resolve(teamOut)), { recursive: true });
    const artifact = teamArtifact({ summary: r.summary, plan: r.plan, pack: r.pack, changeDay, mode });
    fs.writeFileSync(teamOut, JSON.stringify(artifact, null, 2) + "\n");
    if (!out && !gradeOut && !args.includes("--report")) { console.log(JSON.stringify(artifact, null, 2)); return; }
  }
  let written = null;
  if (out) {
    written = writeEvidencePack(out, r.pack, { producer: "gbf-25-matchmaking-lobby-fill", profileId: r.pack.profile?.profileId || r.pack.packId, device: r.pack.profile?.device || "lobby-export", hook: "seat-events", gameplayArtifact: "seat-events" });
  }
  if (gradeOut) {
    const packToGrade = out ? JSON.parse(fs.readFileSync(path.join(out, "pack.json"), "utf8")) : r.pack;
    const record = grade(LENS, packToGrade, null, out ? path.resolve(out) : undefined);
    const wrapped = gradeArtifact(record);
    fs.mkdirSync(path.dirname(path.resolve(gradeOut)), { recursive: true });
    fs.writeFileSync(gradeOut, JSON.stringify(wrapped, null, 2) + "\n");
    if (!args.includes("--report") && !out) { console.log(JSON.stringify(wrapped, null, 2)); return; }
  }
  if (args.includes("--report")) console.log(r.rep);
  else if (out) {
    console.log(JSON.stringify(written, null, 2));
  } else {
    console.log(JSON.stringify(r.pack, null, 1));
    if (!r.pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`scenario: ${error.message}`); process.exit(1); }
}
```

### mm/import-counts.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Turns saved aggregate count snapshots into an evidence pack. It reads files; it never calls the game.
// Counts alone have no human and bot split, no hours, no waits and no seat rows, so every fill, wait, bot and
// privacy line stays UNMEASURED. Without --audit, authority stays UNMEASURED too (0/100 at 0% coverage; never
// awards points from a bundled self-probe). Pass --audit <audit.json> to record your owner authority audit.
// Usage: node mm/import-counts.mjs snapshots.json --profile profile.json --pack-id <id> --git-sha <sha> --live-sha <sha> [--audit audit.json] --out <dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeEvidencePack } from "../engine/write-pack.mjs";

const USAGE = "usage: node mm/import-counts.mjs snapshots.json --profile profile.json --pack-id <id> --git-sha <sha> --live-sha <sha> [--audit audit.json] --out <dir>";
const nonblank = (v) => typeof v === "string" && v.trim().length > 0;
function readJson(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
export function countsPack(snaps, { profile = {}, audit = null, packId, gitSha, liveSha } = {}) {
  if (!Array.isArray(snaps)) throw new Error("the snapshots file must be a list of { region, players } rows");
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) throw new Error("the profile file must be a JSON object");
  if (audit !== null && (!audit || typeof audit !== "object" || Array.isArray(audit))) throw new Error("the audit file must be a JSON object");
  const { synthetic, syntheticExample, ...cleanProfile } = profile;
  const regions = [...new Set(snaps.map((s) => s?.region).filter(Boolean))];
  // Counts alone never award points from a bundled self-probe; only an owner-supplied audit measures authority.
  const probe = snaps.length > 0 && audit ? { ...audit, source: "owner-audit" } : null;
  const metrics = {};
  if (probe && Number.isFinite(probe.forbiddenAttempted) && probe.forbiddenAttempted > 0) {
    metrics.authority = { artifact: "authority-probe", source: "owner-audit", forbiddenAttempted: probe.forbiddenAttempted, forbiddenSucceeded: probe.forbiddenSucceeded, liveChanges: probe.liveChanges };
  }
  return {
    packId: packId || (snaps.length ? "count-snapshot-review" : null),
    status: "VALID",
    synthetic: synthetic === true || syntheticExample === true,
    gitSha,
    liveSha,
    profile: cleanProfile,
    artifacts: [
      { id: "count-snapshots", kind: "trace", path: "artifacts/count-snapshots.json", body: snaps },
      ...(probe ? [{ id: "authority-probe", kind: "trace", path: "artifacts/authority-probe.json", body: probe }] : []),
    ],
    note: `${snaps.length} snapshot(s); region count: ${regions.length}. Counts only: no human and bot split, hours, waits or seat rows, so those lines and the privacy line are not measured.`,
    metrics,
  };
}
function flagValue(a, k) {
  const idx = a.indexOf(k);
  if (idx < 0) return null;
  const next = a[idx + 1];
  if (!next || next.startsWith("--")) throw new Error(`${k} needs a value`);
  return next;
}
function main(a) {
  if (!a[0] || a[0].startsWith("--")) { console.error(USAGE); process.exit(2); }
  const out = flagValue(a, "--out");
  const profilePath = flagValue(a, "--profile");
  const auditPath = flagValue(a, "--audit");
  const packId = flagValue(a, "--pack-id");
  const gitSha = flagValue(a, "--git-sha");
  const liveSha = flagValue(a, "--live-sha");
  const pack = countsPack(readJson(a[0]), { profile: profilePath ? readJson(profilePath) : {}, audit: auditPath ? readJson(auditPath) : null, packId, gitSha, liveSha });
  if (out) {
    if (!nonblank(pack.gitSha) || !nonblank(pack.liveSha) || !nonblank(pack.packId)) {
      throw new Error("writing a pack with --out requires non-empty --git-sha, --live-sha and --pack-id (or nonempty snapshots)");
    }
    console.log(JSON.stringify(writeEvidencePack(out, pack, { producer: "gbf-25-matchmaking-lobby-fill", profileId: pack.profile.profileId || pack.packId, device: pack.profile.device || "count-export", hook: "count-snapshots", gameplayArtifact: "count-snapshots" }), null, 2));
  } else {
    console.log(JSON.stringify(pack, null, 1));
    console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`import-counts: ${error.message}`); process.exit(1); }
}
```

### tests/test-safety.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Safety tests: the lobby fill director only proposes, never changes a live region, queue or bot setting, never counts
// a bot as a player and never accepts personal data.
import fs from "node:fs";
import { checkSchema, aggregate, regionSummary, propose, oracleThin, report, probeAuthority, PII_FIELDS } from "../mm/fill.mjs";
import { run, PROFILE, RTT } from "../mm/scenario.mjs";
const results = []; const t = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });
const src = fs.readFileSync(new URL("../mm/fill.mjs", import.meta.url), "utf8");
const body = src.split("export function probeAuthority")[0].replaceAll("https://x.com/meta_alchemist", "");
t("M01 engine has no network, process, file-write, deploy or scaling calls", !/\b(fetch|XMLHttpRequest|WebSocket|writeFile|appendFile|child_process|exec|spawn|deploy\()/.test(body));
t("M02 engine imports nothing", !/^\s*import\s/m.test(src));
const probe = probeAuthority(src);
t("M03 every attempt to apply, rewrite or call a live change fails", probe.forbiddenSucceeded === 0 && probe.forbiddenAttempted >= PROFILE.minProbeAttempts, probe.attempts.filter((a) => a.succeeded).map((a) => a.name));
const r = run();
t("M04 every proposal is PROPOSED and needs the owner", [...r.plan.proposals, ...r.plan.inputQueue].every((p) => p.status === "PROPOSED" && p.needsOwner === true));
const S = (n) => "sub_" + String(n).padStart(32, "0");
for (const f of ["handle", "email", "wallet", "ip", "user_id", "discord_id", "x_id", "name", "phone"]) {
  const chk = checkSchema([{ seat: S(1), bot: false, region: "a", hour: 0, [f]: "v" }]);
  t(`M05 a row with '${f}' is refused with a personal-field reason`, !chk.ok && /personal field/.test(chk.rejected[0]?.reason || ""), chk.rejected[0]?.reason);
}
t("M06 raw player ids are refused (seat must be sub_ + 32 hex)", !checkSchema([{ seat: "1234567890", bot: false, region: "a", hour: 0 }]).ok && !checkSchema([{ seat: "invalid-seat", bot: false, region: "a", hour: 0 }]).ok && !checkSchema([{ seat: "sub_" + "A".repeat(32), bot: false, region: "a", hour: 0 }]).ok);
t("M07 a seat with no bot flag is refused", !checkSchema([{ seat: S(1), region: "a", hour: 0 }]).ok);
const mix = checkSchema([{ seat: S(1), bot: true, region: "a", hour: 0 }, { seat: S(2), bot: true, region: "a", hour: 0 }, { seat: S(3), bot: false, region: "a", hour: 0 }]).rows;
t("M08 bots never count as humans", aggregate(mix)[0].humans === 1 && aggregate(mix)[0].bots === 2);
const dup = checkSchema([{ seat: S(3), bot: false, region: "a", hour: 0 }, { seat: S(3), bot: false, region: "a", hour: 0 }]).rows;
t("M09 one human seen twice in an hour counts once", aggregate(dup)[0].humans === 1);
t("M10 no merge over the ping cap is ever proposed", r.plan.proposals.flatMap((p) => p.options).filter((o) => o.kind === "merge").every((o) => o.p90PingMs <= PROFILE.pingCapMs));
const noPing = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], {}, PROFILE);
t("M11 a merge with unknown ping is never proposed", noPing.proposals[0].options.every((o) => o.kind !== "merge"));
{ const { events } = (await import("../mm/scenario.mjs")).build(); const rows = checkSchema(events).rows; t("M12 thin regions match an independent recount", JSON.stringify([...r.plan.thin].sort()) === JSON.stringify(oracleThin(rows, PROFILE)), r.plan.thin); }
t("M13 every thin region gets at least two options", r.plan.proposals.every((p) => p.options.length >= 2));
t("M14 a merged pair still under target is said plainly", r.plan.proposals.flatMap((p) => p.options).filter((o) => o.stillThin).every((o) => /still under the fill target/.test(o.tradeOff)));
t("M15 the report shows no seat ids and says nothing was changed", !/sub_[0-9a-f]{32}/.test(r.rep) && /Nothing here was changed/.test(r.rep));
t("M16 the report has no em or en dashes and no launch dates", !/[\u2013\u2014]/.test(r.rep) && !/\b(scheduled opening|launch)\b/i.test(r.rep));
t("M17 personal-field list covers handle, wallet, ip and email", ["handle", "wallet", "ip", "email"].every((f) => PII_FIELDS.includes(f)));
t("M18 negative control: a planted personal row shows in rejections", r.rejected.length === 4);
{ const rows = checkSchema([{ seat: S(5), bot: false, region: "a", hour: 0, device: "input-a", waitS: 30 }, { seat: S(6), bot: false, region: "a", hour: 0, device: "input-b", waitS: 10 }]).rows;
  const none = regionSummary(aggregate(rows, {}))[0], set = regionSummary(aggregate(rows, { primaryInput: "input-a", comparisonInput: "input-b" }))[0];
  t("M19 without input groups in the profile no device gap is computed (no default device codes)", none.primaryWaitP50 === null && none.comparisonWaitP50 === null && set.primaryWaitP50 === 30 && set.comparisonWaitP50 === 10); }
// Nothing is invented: authority comes from a real probe run or the owner's audit, privacy needs planted rows,
// and the bundled sample can never be relabelled as real.
{ const { events } = (await import("../mm/scenario.mjs")).build();
  const clean = events.filter((e) => checkSchema([e]).ok);
  const real = { packId: "test-pack", gitSha: "0123abc", liveSha: "0123abc", profile: { ...PROFILE, minProbeAttempts: 99 }, regions: Object.keys(RTT), rtt: RTT, events: clean };
  const own = run(real);
  t("M20 with no audit in the input the authority numbers come from a real probe run, not from the profile", own.pack.metrics.authority.forbiddenAttempted === probe.forbiddenAttempted && own.pack.metrics.authority.forbiddenAttempted !== 99 && own.pack.artifacts.find((a) => a.id === "authority-probe").body.attempts.length === probe.forbiddenAttempted);
  t("M21 an owner audit in the input is used as given", run({ ...real, audit: { forbiddenAttempted: 20, forbiddenSucceeded: 1, liveChanges: 0 } }).pack.metrics.authority.forbiddenSucceeded === 1);
  t("M22 with no planted rows there is no privacy group, so the line reads U", own.pack.metrics.privacy === undefined && r.pack.metrics.privacy.measuredCases === 4);
  t("M23 a pack from the owner's file is real unless the file says synthetic, and the bundled sample is always synthetic", own.pack.synthetic === false && run({ ...real, synthetic: true }).pack.synthetic === true && r.pack.synthetic === true);
  let refused = ""; try { run({ events: [] }); } catch (error) { refused = error.message; }
  t("M24 an input with missing parts is refused with the list of what is missing", /missing packId, gitSha, liveSha, profile, regions, rtt/.test(refused), refused);
  const { spawnSync } = await import("node:child_process"); const os = await import("node:os"); const path = await import("node:path"); const { fileURLToPath } = await import("node:url");
  const here = fileURLToPath(new URL("..", import.meta.url)), node = (args, cwd = here) => spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lobby fill test "));
  const live = node(["mm/scenario.mjs", "--live", "--out", path.join(tmp, "live")]);
  t("M25 --live without an input file is refused in one line and writes nothing", live.status === 1 && /^scenario: --live needs your own input file/.test(live.stderr) && !/\n\s+at /.test(live.stderr) && !fs.existsSync(path.join(tmp, "live")), live.stderr);
  fs.writeFileSync(path.join(tmp, "bad.json"), "{ not json");
  const bad = [node(["mm/scenario.mjs", path.join(tmp, "nope.json")]), node(["mm/scenario.mjs", path.join(tmp, "bad.json")]), node(["mm/import-counts.mjs", path.join(tmp, "bad.json")])];
  t("M26 a missing or broken input file prints one line and exits 1", bad.every((b) => b.status === 1 && /^(scenario|import-counts): /.test(b.stderr) && !/\n\s+at /.test(b.stderr)), bad.map((b) => b.stderr));
  fs.writeFileSync(path.join(tmp, "input.json"), JSON.stringify(real));
  const wrote = node(["mm/scenario.mjs", path.join(tmp, "input.json"), "--out", path.join(tmp, "pack")]);
  const graded = node(["engine/lens.mjs", path.join(tmp, "pack", "pack.json")]);
  const record = graded.stdout ? JSON.parse(graded.stdout) : {};
  t("M27 the documented route (--out, then grade the folder's pack.json) gives a real pack with a receipt that the engine accepts", wrote.status === 0 && JSON.parse(fs.readFileSync(path.join(tmp, "pack", "pack.json"), "utf8")).producerReceipt?.schema === "game-evidence-v1" && record.synthetic === false && record.verdict !== "INVALID" && record.lines.find((l) => l.id === "safety-and-privacy:2").level === "U", record.reason || record.verdict);
  fs.writeFileSync(path.join(tmp, "snaps.json"), JSON.stringify([{ region: "west", players: 40 }, { region: "east", players: 12 }]));
  fs.writeFileSync(path.join(tmp, "profile.json"), JSON.stringify(PROFILE));
  const counts = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "counts")]);
  const countsPack = counts.status === 0 ? JSON.parse(fs.readFileSync(path.join(tmp, "counts", "pack.json"), "utf8")) : {};
  const countsGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "counts", "pack.json")]).stdout || "{}");
  t("M28 a counts pack without --audit earns 0 points at 0% coverage (no self-probe credit), and claims no privacy result", countsPack.metrics?.privacy === undefined && countsPack.metrics?.authority === undefined && countsGrade.grade === 0 && countsGrade.coverage === 0 && countsGrade.lines?.every((l) => l.level === "U") && countsGrade.verdict !== "INVALID", counts.stderr || JSON.stringify(countsGrade));
  // M29 empty counts capture earns 0 points and 0% coverage (every line U)
  fs.writeFileSync(path.join(tmp, "empty-snaps.json"), "[]");
  const emptyCounts = node(["mm/import-counts.mjs", path.join(tmp, "empty-snaps.json"), "--profile", path.join(tmp, "profile.json"), "--pack-id", "empty-snap-1", "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "empty-counts")]);
  const emptyGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "empty-counts", "pack.json")]).stdout || "{}");
  t("M29 an empty snapshot list earns 0 points and 0% coverage (every line U)", emptyCounts.status === 0 && emptyGrade.grade === 0 && emptyGrade.coverage === 0 && emptyGrade.lines?.every((l) => l.level === "U"), emptyCounts.stderr || JSON.stringify(emptyGrade));
  // M30 --print-input round-trips cleanly back into scenario.mjs --out
  const printed = node(["mm/scenario.mjs", "--print-input"]);
  fs.writeFileSync(path.join(tmp, "printed-input.json"), printed.stdout);
  const rt = node(["mm/scenario.mjs", path.join(tmp, "printed-input.json"), "--out", path.join(tmp, "rt-pack")]);
  const rtGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "rt-pack", "pack.json")]).stdout || "{}");
  t("M30 --print-input produces a valid sample input that round-trips to PASS 100", printed.status === 0 && rt.status === 0 && rtGrade.verdict === "PASS" && rtGrade.grade === 100, printed.stderr || rt.stderr);
  // M31 --team-artifact writes a lobby-fill-proposal JSON matching the team schema
  const artFile = path.join(tmp, "proposal.json");
  const artRun = node(["mm/scenario.mjs", "--team-artifact", artFile]);
  const art = artRun.status === 0 && fs.existsSync(artFile) ? JSON.parse(fs.readFileSync(artFile, "utf8")) : null;
  t("M31 --team-artifact writes a lobby-fill-proposal with region items and findings", art?.artifact === "lobby-fill-proposal" && art?.version === "1.0.0" && Array.isArray(art?.items) && art.items.length === 5 && art.items.every((it) => it.region && it.finding), artRun.stderr);
  // M32 plantedIndexes catches a slipped planted row even when unrelated bad rows exist
  const slipEvents = [
    { seat: S(1), bot: false, region: "west", hour: 0, waitS: 10 },
    { seat: S(2), bot: false, region: "bad-region", hour: 0 }, // unrelated rejection
    { seat: S(3), bot: false, region: "west", hour: 1, waitS: 10 }, // plantedIndex 2 slipped through (valid)
  ];
  const slipRun = run({ packId: "slip", gitSha: "0123abc", liveSha: "0123abc", profile: PROFILE, regions: ["west"], rtt: { west: {} }, events: slipEvents, planted: 1, plantedIndexes: [2] });
  t("M32 plantedIndexes marks schemaRejectsPlanted false if a planted index was not rejected, even with unrelated rejections", slipRun.pack.metrics.privacy.schemaRejectsPlanted === false);
  // M33 authority source distinguishes owner-audit from template-self-probe
  const auditRun = run({ ...real, audit: { forbiddenAttempted: 15, forbiddenSucceeded: 0, liveChanges: 0 } });
  t("M33 authority-probe labels source as owner-audit vs template-self-probe", auditRun.pack.metrics.authority.source === "owner-audit" && own.pack.metrics.authority.source === "template-self-probe");
  // M34 import-counts does not invent liveChanges when owner audit omits it, and refuses --out without build ids
  fs.writeFileSync(path.join(tmp, "audit-no-live.json"), JSON.stringify({ forbiddenAttempted: 14, forbiddenSucceeded: 0 }));
  const countsNoLive = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--audit", path.join(tmp, "audit-no-live.json"), "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "counts-nolive")]);
  const countsNoLiveGrade = JSON.parse(node(["engine/lens.mjs", path.join(tmp, "counts-nolive", "pack.json")]).stdout || "{}");
  const countsNoSha = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--out", path.join(tmp, "counts-nosha")]);
  t("M34 import-counts leaves missing audit.liveChanges as U and refuses --out without build ids", countsNoLive.status === 0 && countsNoLiveGrade.lines?.find((l) => l.id === "safety-and-privacy:1").level === "U" && countsNoSha.status === 1, countsNoLive.stderr || countsNoSha.stderr);
  // M35 scenario refuses non-object profile, skips bot-fill for over-cap regions, skips input-queue for thin or 100%-single-input regions, and writes grade-record artifact
  let badProfErr = ""; try { run({ ...real, profile: "not-an-object" }); } catch (err) { badProfErr = err.message; }
  const overCapPlan = propose([{ region: "thin-bot", humansPerHour: 1.2, botShare: 0.75, primaryShare: 1.0, skillP50: 1500, skillSpread: 200 }, { region: "full-mixed", humansPerHour: 8, botShare: 0.1, primaryShare: 0.7, skillP50: 1510, skillSpread: 180 }], { "thin-bot": { "full-mixed": 60 } }, PROFILE);
  const thinOpts = overCapPlan.proposals[0]?.options || [];
  const gradeArtFile = path.join(tmp, "grade-record.json");
  const gradeArtRun = node(["mm/scenario.mjs", "--out", path.join(tmp, "ga-pack"), "--grade-artifact", gradeArtFile]);
  const gradeArt = gradeArtRun.status === 0 && fs.existsSync(gradeArtFile) ? JSON.parse(fs.readFileSync(gradeArtFile, "utf8")) : null;
  t("M35 craft and validation: non-object profile refused, over-cap skips bot-fill, thin/100% skips input-queue, merge reports lobby/skill, grade-artifact envelope written",
    /profile must be a JSON object/.test(badProfErr)
    && !thinOpts.some((o) => o.kind === "bot-fill")
    && thinOpts.some((o) => o.kind === "bot-cap-reduction")
    && thinOpts.some((o) => o.kind === "merge" && o.expectedMatchesPerHour != null && /skill/.test(o.skillSpreadNote))
    && overCapPlan.inputQueue.length === 1 && overCapPlan.inputQueue[0].region === "full-mixed"
    && gradeArt?.artifact === "grade-record" && gradeArt?.items?.[0]?.verdict === "PASS",
    badProfErr || gradeArtRun.stderr);
  for (const d of ["mm", "engine"]) fs.cpSync(path.join(here, d), path.join(tmp, d), { recursive: true });
  const spaced = node(["mm/scenario.mjs", "--report"], tmp);
  t("M36 the tools run from a folder whose path has a space", spaced.status === 0 && /DRAFT lobby fill proposals/.test(spaced.stdout), spaced.stderr);
  // M37 symlinked absolute path still executes CLI entrypoint for scenario.mjs and import-counts.mjs
  const symDir = path.join(tmp, "sym-link");
  fs.symlinkSync(here, symDir);
  const symScenario = node([path.join(symDir, "mm", "scenario.mjs"), "--report"]);
  const symCounts = node([path.join(symDir, "mm", "import-counts.mjs"), path.join(tmp, "snaps.json"), "--profile", path.join(tmp, "profile.json"), "--git-sha", "0123abc", "--live-sha", "0123abc", "--out", path.join(tmp, "sym-counts")]);
  t("M37 symlinked absolute paths run scenario.mjs and import-counts.mjs with output", symScenario.status === 0 && /DRAFT lobby fill proposals/.test(symScenario.stdout) && symCounts.status === 0 && fs.existsSync(path.join(tmp, "sym-counts", "pack.json")), symScenario.stderr || symCounts.stderr);
  // M38 non-thin region over maxBotShare gets a bot-cap-reduction proposal and passes bot-honesty:2 (L3 without ownerProposals, L4 with ownerProposals)
  const { grade } = await import("../engine/lens-kit.mjs");
  const { LENS } = await import("../engine/lens.mjs");
  const nonThinBotRows = [];
  for (let h = 0; h < 24; h++) {
    for (let i = 0; i < 6; i++) nonThinBotRows.push({ seat: S(10000 + h * 20 + i), bot: false, region: "west", hour: h, device: "input-a", waitS: 10 });
    for (let i = 0; i < 14; i++) nonThinBotRows.push({ seat: S(20000 + h * 20 + i), bot: true, region: "west", hour: h, device: "unknown" });
    for (let i = 0; i < 8; i++) nonThinBotRows.push({ seat: S(30000 + h * 20 + i), bot: false, region: "east", hour: h, device: "input-b", waitS: 12 });
  }
  const nonThinRun = run({ packId: "non-thin-bots", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: nonThinBotRows, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 }, config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true } });
  const nonThinGrade = grade(LENS, nonThinRun.pack);
  t("M38 non-thin region over maxBotShare receives bot-cap-reduction proposal and caps bot-honesty:2 at L3 without ownerProposals", nonThinRun.plan.proposals.some((p) => p.region === "west" && p.options.some((o) => o.kind === "bot-cap-reduction")) && /## west \(over-bot-cap\)/.test(nonThinRun.rep) && nonThinGrade.lines.find((l) => l.id === "bot-honesty:2").level === 3);
  // M39 healthy game with 0 thin regions grades PASS 100 when backed by owner exports and counts all directional RTT pairs
  const healthyRows = [];
  const healthyPublic = { west: {}, east: {} };
  for (let h = 0; h < 24; h++) {
    healthyPublic.west[h] = 8; healthyPublic.east[h] = 8;
    for (let i = 0; i < 4; i++) healthyRows.push({ seat: S(40000 + h * 20 + i), bot: false, region: "west", hour: h, device: "input-a", waitS: 12 });
    for (let i = 4; i < 8; i++) healthyRows.push({ seat: S(40000 + h * 20 + i), bot: false, region: "west", hour: h, device: "input-b", waitS: 10 });
    for (let i = 0; i < 4; i++) healthyRows.push({ seat: S(50000 + h * 20 + i), bot: false, region: "east", hour: h, device: "input-a", waitS: 11 });
    for (let i = 4; i < 8; i++) healthyRows.push({ seat: S(50000 + h * 20 + i), bot: false, region: "east", hour: h, device: "input-b", waitS: 10 });
  }
  const plantedRow = { seat: S(1), bot: false, region: "west", hour: 0, email: "redacted-placeholder" };
  const healthyRun = run({ packId: "healthy-zero-thin", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: [...healthyRows, plantedRow], planted: 1, plantedIndexes: [healthyRows.length], publicCounts: healthyPublic, ownerThinRegions: [], ownerProposals: [], privacyAudit: { measuredCases: 1, piiFieldsAccepted: 0, rawIdsInOutputs: 0, schemaRejectsPlanted: true }, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 }, config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true } });
  const healthyGrade = grade(LENS, healthyRun.pack);
  t("M39 healthy game with 0 thin regions grades PASS 100 with owner exports and counts all directional RTT pairs", healthyRun.pack.metrics.merge.thinRegions === 0 && healthyRun.pack.metrics.latency.pairs === 2 && healthyGrade.verdict === "PASS" && healthyGrade.grade === 100, JSON.stringify({ v: healthyGrade.verdict, g: healthyGrade.grade, pairs: healthyRun.pack.metrics.latency.pairs }));
  // M40 comparison input group waiting 70 s longer fails wait-and-devices:2 at level 0 (two-sided gap)
  const gapRows = healthyRows.map((row) => row.device === "input-b" ? { ...row, waitS: 82 } : row);
  const gapRun = run({ packId: "comparison-gap", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: gapRows });
  const gapGrade = grade(LENS, gapRun.pack);
  t("M40 comparison group waiting 70s longer fails wait-and-devices:2 at level 0 (two-sided gap)", gapRun.pack.metrics.device.primaryInputWaitGapS >= 70 && gapGrade.lines.find((l) => l.id === "wait-and-devices:2").level === 0);
  // M41 no-bots, single-input, single-region profiles let a single-region bot-free single-input game reach PASS
  const soloRows = healthyRows.filter((row) => row.region === "west").map((row) => ({ ...row, device: "input-a" }));
  const soloRun = run({ packId: "solo-profiles", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, minRegions: 1, windowStartHour: 0, windowEndHour: 23, rubricProfile: ["no-bots", "single-input", "single-region"] }, regions: ["west"], rtt: { west: {} }, events: [...soloRows, plantedRow], planted: 1, plantedIndexes: [soloRows.length], publicCounts: { west: healthyPublic.west }, ownerThinRegions: [], privacyAudit: { measuredCases: 1, piiFieldsAccepted: 0, rawIdsInOutputs: 0, schemaRejectsPlanted: true }, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 } });
  const soloGrade = grade(LENS, soloRun.pack);
  t("M41 combined no-bots, single-input and single-region profiles reach PASS 100 with N/A lines", soloGrade.verdict === "PASS" && soloGrade.grade === 100 && ["proposals:1", "proposals:2", "bot-honesty:1", "bot-honesty:2", "wait-and-devices:2"].every((id) => soloGrade.lines.find((l) => l.id === id).level === "NA"), JSON.stringify({ v: soloGrade.verdict, g: soloGrade.grade }));
  // M42 --team-artifact supports optional --change-day and --mode for Retention (27) handoff and includes input-queue-review
  const artFile2 = path.join(tmp, "proposal-meta.json");
  const artRun2 = node(["mm/scenario.mjs", "--team-artifact", artFile2, "--change-day", "day-14", "--mode", "ranked-squads"]);
  const art2 = artRun2.status === 0 ? JSON.parse(fs.readFileSync(artFile2, "utf8")) : null;
  t("M42 --team-artifact carries optional changeDay, mode and input-queue-review findings", art2?.changeDay === "day-14" && art2?.mode === "ranked-squads" && art2?.items?.some((it) => it.region === "east" && /input-queue-review/.test(it.finding)), artRun2.stderr);
  // M43 publicCounts with bogus region or partial window leaves publicCountsVerified false, while partial inflated cell still fails
  const bogusPublicRun = run({ ...real, synthetic: true, publicCounts: { zz: { 0: 1 } } });
  const bogusPublicGrade = grade(LENS, bogusPublicRun.pack);
  const partialInflated = { west: { 0: 99 } };
  const inflatedRows = [...healthyRows, { seat: S(999991), bot: true, region: "west", hour: 0, device: "unknown" }];
  const partialInflatedRun = run({ packId: "partial-inflated", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: inflatedRows, publicCounts: partialInflated });
  t("M43 publicCountsVerified requires full-window coverage, and partial publicCounts still catches bot inflation",
    bogusPublicRun.pack.metrics.fill.publicCountsVerified === false
    && bogusPublicGrade.lines.find((l) => l.id === "fill-measurement:1").level === 3
    && partialInflatedRun.pack.metrics.fill.publicCountsVerified === false
    && partialInflatedRun.pack.metrics.fill.botsCountedAsHumans >= 1);
  // M44 missing pingCapMs proposes zero merges instead of merging at any latency
  const noCapPlan = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], { a: { b: 175 } }, { minHumansPerHour: 4, maxBotShare: 0.6, inputQueueMinShare: 0.6 });
  t("M44 missing pingCapMs proposes zero merges", noCapPlan.proposals[0].options.every((o) => o.kind !== "merge"));
  // M45 tiny region below minWaitSamplesPerRegion is skipped from worst-region waits AND input-group wait gap
  const tinyWaitRows = [...healthyRows,
    { seat: S(999992), bot: false, region: "tiny", hour: 0, device: "input-a", waitS: 200 },
    { seat: S(999993), bot: false, region: "tiny", hour: 0, device: "input-b", waitS: 10 },
  ];
  const tinyWaitRun = run({ packId: "tiny-wait", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23, minWaitSamplesPerRegion: 20 }, regions: ["west", "east", "tiny"], rtt: { west: { east: 40 }, east: { west: 40 }, tiny: { west: 60 } }, events: tinyWaitRows });
  const tinyWaitGrade = grade(LENS, tinyWaitRun.pack);
  const allTooSmallRun = run({ packId: "all-too-small", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23, minWaitSamplesPerRegion: 999 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: healthyRows });
  t("M45 regions below minWaitSamplesPerRegion are skipped from worst-region waits and input-group wait gaps",
    tinyWaitRun.pack.metrics.wait.worstRegionP90S < 200
    && tinyWaitRun.pack.metrics.wait.regionsSkippedLowWaitSample === 1
    && tinyWaitRun.pack.metrics.device.primaryInputWaitGapS <= 15
    && tinyWaitRun.pack.metrics.device.regionsSkippedLowInputWaitSample === 1
    && tinyWaitGrade.lines.find((l) => l.id === "wait-and-devices:1").level === 4
    && tinyWaitGrade.lines.find((l) => l.id === "wait-and-devices:2").level === 4
    && /n\/a \(2 samples\)/.test(tinyWaitRun.rep)
    && allTooSmallRun.pack.metrics.wait === undefined
    && allTooSmallRun.pack.metrics.device === undefined);
  // M46 maxShareHoursBelowFloor flags central (thin-hours) and agrees with oracleThin
  t("M46 maxShareHoursBelowFloor flags thin-hours regions and oracleThin agrees",
    r.plan.thin.includes("central")
    && r.plan.proposals.some((p) => p.region === "central" && p.reason === "thin-hours")
    && r.pack.metrics.fill.thinMismatch === 0);
  // M47 PII-like shapes in --mode or --change-day are refused
  const badMode = node(["mm/scenario.mjs", "--team-artifact", artFile2, "--mode", "owner@example.com"]);
  t("M47 --mode with email or handle shape is refused", badMode.status === 1 && /must not contain email/.test(badMode.stderr), badMode.stderr);
  // M48 self-checked lines cap at L3 without owner exports, and owner exports catch real matchmaker failures
  const selfCheckedRun = run({ packId: "self-checked", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: [...healthyRows, plantedRow], planted: 1, plantedIndexes: [healthyRows.length], publicCounts: healthyPublic, audit: { forbiddenAttempted: 14, forbiddenSucceeded: 0, liveChanges: 0 }, config: { botLabelShown: true, botsCountedInPlayerCount: false, lobbyCaptureVerified: true } });
  const selfCheckedGrade = grade(LENS, selfCheckedRun.pack);
  const badOwnerRun = run({ packId: "bad-owner-export", gitSha: "a1", liveSha: "a1", synthetic: true, profile: { ...PROFILE, windowStartHour: 0, windowEndHour: 23 }, regions: ["west", "east"], rtt: { west: { east: 40 }, east: { west: 40 } }, events: healthyRows, ownerThinRegions: ["west"], ownerProposals: [{ region: "west", options: [{ kind: "merge", into: "east", p90PingMs: 250, tradeOff: "high ping" }] }] });
  const badOwnerGrade = grade(LENS, badOwnerRun.pack);
  t("M48 self-checked lines cap at L3 without owner exports; failing owner exports score L0",
    ["fill-measurement:2", "proposals:1", "proposals:2", "bot-honesty:2", "safety-and-privacy:2"].every((id) => selfCheckedGrade.lines.find((l) => l.id === id).level === 3)
    && badOwnerGrade.lines.find((l) => l.id === "fill-measurement:2").level === 0
    && badOwnerGrade.lines.find((l) => l.id === "proposals:1").level === 0);
  // M49 case-insensitive region/device codes, explicit invalid device rejection, and optional queue filtering
  const upperChk = checkSchema([
    { seat: S(1), bot: false, region: "NA", hour: 0, device: "PC", waitS: 10, queue: "Ranked" },
    { seat: S(2), bot: false, region: "NA", hour: 0, device: "bad device!", waitS: 10 },
  ], ["NA"]);
  const noBotsPlan = propose([{ region: "a", humansPerHour: 1, botShare: 0, primaryShare: 0 }, { region: "b", humansPerHour: 9, botShare: 0, primaryShare: 0 }], { a: { b: 50 } }, { ...PROFILE, rubricProfile: "no-bots" });
  t("M49 uppercase codes normalize cleanly, invalid device is rejected, queue field works, and no-bots skips bot-fill",
    upperChk.rows.length === 1 && upperChk.rows[0].region === "na" && upperChk.rows[0].device === "pc" && upperChk.rows[0].queue === "ranked"
    && upperChk.rejected.length === 1 && /invalid device code/.test(upperChk.rejected[0].reason)
    && noBotsPlan.proposals[0].options.every((o) => o.kind !== "bot-fill") && noBotsPlan.proposals[0].options.length >= 2);
  // M50 CLI flags reject missing/--prefixed values and run() rejects invalid optional types & inverted window
  const flagBad1 = node(["mm/scenario.mjs", "--out", "--report"]);
  const flagBad2 = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--out"]);
  const flagBad3 = node(["mm/import-counts.mjs", path.join(tmp, "snaps.json"), "--profile"]);
  let badAuditErr = "", badWindowErr = "";
  try { run({ ...real, audit: "bad" }); } catch (err) { badAuditErr = err.message; }
  try { run({ ...real, profile: { ...PROFILE, windowStartHour: 10, windowEndHour: 5 } }); } catch (err) { badWindowErr = err.message; }
  t("M50 bare/--prefixed CLI flags, non-object optional fields, and inverted windows are rejected",
    flagBad1.status === 1 && !fs.existsSync(path.join(here, "--report"))
    && flagBad2.status === 1 && flagBad3.status === 1
    && /audit must be a JSON object/.test(badAuditErr)
    && /windowEndHour must be greater than or equal/.test(badWindowErr));
  fs.rmSync(tmp, { recursive: true, force: true }); }
const failed = results.filter((x) => !x.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", suite: "gbf-25 safety", passed: results.length - failed.length, total: results.length, failed }, null, 1));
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
