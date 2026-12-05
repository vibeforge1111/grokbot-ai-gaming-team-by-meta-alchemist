#!/usr/bin/env node
// Local intake helper for Game Playtest and Performance Director. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Derives and verifies primaryFrameMs, frameDeltaMs, extra-device sampleCount/p95Ms from raw present-interval
// or timestamp CSV traces, and verifies identity.traceReportedSha against profile.liveSha before packing.
// Usage: node engine/prepare-intake.mjs <intake-dir> [--trace <csv-file>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pct, parsePresentCsv, verifyIntake } from "./check-intake.mjs";

export { pct, parsePresentCsv };

export function prepareIntake(intakeDir, options = {}) {
  return verifyIntake(intakeDir, options);
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const traceIdx = args.indexOf("--trace");
  let traceFile = null;
  if (traceIdx >= 0) {
    traceFile = args[traceIdx + 1];
    if (!traceFile || traceFile.startsWith("-")) {
      console.error("prepare-intake: --trace needs a CSV file path");
      process.exit(2);
    }
  }
  const dir = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--trace");
  if (!dir) {
    console.error("usage: node engine/prepare-intake.mjs <intake-dir> [--trace <csv-file>] [--write]");
    process.exit(2);
  }
  try {
    const res = prepareIntake(dir, { traceFile, write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`prepare-intake: ${err.message}`);
    process.exit(1);
  }
}
