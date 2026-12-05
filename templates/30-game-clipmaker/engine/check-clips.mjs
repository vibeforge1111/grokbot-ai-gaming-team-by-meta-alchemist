#!/usr/bin/env node
// Portable clip-list validator and metric deriver for Game Clipmaker. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Validates clip-list shape, timecodes, overlaps, build ids, rights notes and metadata PII,
// and verifies or derives timing/rights/safety/detection fields for an intake folder.
// Usage: node engine/check-clips.mjs <clip-list.json> [--intake <intake-dir>] [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkClipList, readJsonObject } from "./check-intake.mjs";

export { checkClipList };

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const intakeIdx = args.indexOf("--intake");
  let intakeDir = null;
  if (intakeIdx >= 0) {
    intakeDir = args[intakeIdx + 1];
    if (!intakeDir || intakeDir.startsWith("-")) {
      console.error("check-clips: --intake needs an intake directory");
      process.exit(2);
    }
  }
  const clipFile = args.find((a, i) => !a.startsWith("-") && args[i - 1] !== "--intake");
  if (!clipFile) {
    console.error("usage: node engine/check-clips.mjs <clip-list.json> [--intake <intake-dir>] [--write]");
    process.exit(2);
  }
  try {
    const res = checkClipList(readJsonObject(clipFile), { intakeDir, write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-clips: ${err.message}`);
    process.exit(1);
  }
}
