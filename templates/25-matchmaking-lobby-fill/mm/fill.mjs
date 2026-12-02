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
