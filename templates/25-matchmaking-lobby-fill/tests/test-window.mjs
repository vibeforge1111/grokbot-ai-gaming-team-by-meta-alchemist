#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Silent hours inside a declared window count as zero, not as missing, so averages are not inflated
// and oracleThin agrees with the padded summary.
import assert from "node:assert/strict";
import { aggregate, padWindow, regionSummary, propose, oracleThin, packMetrics } from "../mm/fill.mjs";

const cells = [
  { region: "east", hour: 1, humans: 10, bots: 2, botShare: 2 / 12, primary: 10, waits: [4], primaryWaits: [4], comparisonWaits: [] },
  { region: "east", hour: 3, humans: 10, bots: 2, botShare: 2 / 12, primary: 10, waits: [4], primaryWaits: [4], comparisonWaits: [] },
];
const padded = padWindow(cells, { windowStartHour: 0, windowEndHour: 5 });
assert.equal(padded.length, 6);
assert.deepEqual(padded.map((c) => c.hour), [0, 1, 2, 3, 4, 5]);
assert.equal(padded[0].humans, 0);
assert.equal(padded[2].humans, 0);
assert.equal(padded[4].humans, 0);
assert.equal(padded[5].humans, 0);
assert.equal(padded[1].humans, 10);
assert.equal(padded[3].humans, 10);
const summary = regionSummary(padded);
assert.equal(summary.length, 1);
assert.ok(Math.abs(summary[0].humansPerHour - 20 / 6) < 1e-9, "silent hours must pull the average down");
assert.equal(padWindow([], { windowStartHour: 0, windowEndHour: 5 }).length, 0);

// Silent hours in the second half of a 48-hour window: 6 humans/hr in hours 0-23, 0 in 24-47 -> 3.0/hr (thin).
const S = (n) => "sub_" + n.toString(16).padStart(32, "0");
const rows = [];
let id = 1;
for (let h = 0; h < 24; h++) {
  for (let i = 0; i < 6; i++) rows.push({ seat: S(id++), bot: false, region: "alpha", hour: h, device: "input-a", waitS: 12 });
}
for (let h = 0; h < 48; h++) {
  for (let i = 0; i < 8; i++) rows.push({ seat: S(id++), bot: false, region: "beta", hour: h, device: "input-b", waitS: 10 });
}
const P = { minHumansPerHour: 4, pingCapMs: 120, maxBotShare: 0.6, inputQueueMinShare: 0.6, windowStartHour: 0, windowEndHour: 47 };
const sum2 = regionSummary(padWindow(aggregate(rows, P), P));
const plan2 = propose(sum2, { alpha: { beta: 40 }, beta: { alpha: 40 } }, P);
assert.deepEqual(plan2.thin, ["alpha"]);
assert.deepEqual(oracleThin(rows, P), ["alpha"], "oracleThin must count silent hours inside windowStartHour..windowEndHour as zero");
const m2 = packMetrics({ rows, rejected: [], plan: plan2, summary: sum2, rtt: { alpha: { beta: 40 } }, P, outputs: [], probe: null, planted: 0 });
assert.equal(m2.fill.thinMismatch, 0, "silent hours must not cause thinMismatch");

console.log(JSON.stringify({ status: "PASS", paddedHours: padded.length, humansPerHour: summary[0].humansPerHour, silentWindowThinMismatch: m2.fill.thinMismatch }));
