---
name: lobby-fill-domain-engine
description: "Use when the domain tools are not on disk yet (a recipe-only install) or their safety tests need rerunning: write the bundled files at their paths and run the tests."
---

# Run the local Multiplayer Matchmaking and Lobby Fill tools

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

These files come in two skills, so each paste stays under 64 KB: this one, `lobby-fill-domain-engine-part-2`. Save all two. Each file starts with a heading that gives its path.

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
