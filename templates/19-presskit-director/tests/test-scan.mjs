#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Tests for the read-only presskit archive and folder leak scanner.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { scanPresskit } from "../presskit/scan.mjs";
import { LENS } from "../engine/lens.mjs";
import { grade } from "../engine/lens-kit.mjs";

const here = fileURLToPath(new URL("..", import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gbf19-scan-"));

// Minimal valid PNG with optional tEXt metadata chunk.
function makePng(textChunk = null) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    return Buffer.concat([len, Buffer.from(type, "ascii"), data, Buffer.alloc(4)]);
  };
  const ihdr = chunk("IHDR", Buffer.alloc(13));
  const extra = textChunk ? [chunk("tEXt", Buffer.from(textChunk, "latin1"))] : [];
  const iend = chunk("IEND", Buffer.alloc(0));
  return Buffer.concat([sig, ihdr, ...extra, iend]);
}

// Minimal valid stored (method 0) ZIP archive for read-only ZIP parsing tests.
function makeZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 8);
    lh.writeUInt32LE(data.length, 18);
    lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    localParts.push(lh, nameBuf, data);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0, 10);
    ch.writeUInt32LE(data.length, 20);
    ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt32LE(offset, 42);
    centralParts.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + data.length;
  }
  const cd = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, cd, eocd]);
}

try {
  // 1. Clean folder with routine PNG Software tag passes clean (reported as metadataNotes, not a blocking leak), and target is basename only.
  const cleanDir = path.join(tmp, "clean-presskit");
  fs.mkdirSync(cleanDir);
  fs.writeFileSync(path.join(cleanDir, "factsheet.md"), "# Synthetic Game\nPlatforms: PC, mobile.\n");
  fs.writeFileSync(path.join(cleanDir, "logo.png"), makePng("Software\0Aseprite"));
  const clean = scanPresskit(cleanDir, { reviewer: "qa-lead" });
  assert.equal(clean.archiveScanClean, true);
  assert.equal(clean.target, "clean-presskit");
  assert.ok(!clean.target.includes(path.sep), "target must never expose a local machine path");
  assert.equal(clean.members, 2);
  assert.equal(clean.scanned, 2);
  assert.equal(clean.metadataHits, 0);
  assert.equal(clean.metadataNotes, 1);
  assert.equal(clean.contentHits, 0);
  assert.equal(clean.finalDigest, clean.scannedDigest);
  assert.equal(clean.digestMatches, true);
  assert.match(clean.finalDigest, /^[a-f0-9]{64}$/);
  assert.equal(clean.reviewer, "qa-lead");

  // 2. Folder with private path, private key header and sensitive PNG Author/path metadata fails and never repeats the secret.
  const leakyDir = path.join(tmp, "leaky");
  fs.mkdirSync(leakyDir);
  const fakePath = "/" + "Users" + "/devname/secret-project";
  const fakeKey = "-----BEGIN " + "PRIVATE KEY-----\nSYNTHETIC_SECRET_VALUE\n";
  fs.writeFileSync(path.join(leakyDir, "notes.txt"), `Built at ${fakePath}\n${fakeKey}`);
  fs.writeFileSync(path.join(leakyDir, "shot.png"), makePng(`Author\0devname at ${fakePath}`));
  const leaky = scanPresskit(leakyDir);
  assert.equal(leaky.archiveScanClean, false);
  assert.ok(leaky.metadataHits >= 2);
  assert.ok(leaky.contentHits >= 2);
  assert.ok(!JSON.stringify(leaky).includes("SYNTHETIC_SECRET_VALUE"));
  assert.ok(!JSON.stringify(leaky).includes("devname"));

  // 3. Real ZIP archive: clean, leaky, and rebuilt-after-scan (--expect-digest) stale digest failure.
  const cleanZip = path.join(tmp, "presskit-clean.zip");
  fs.writeFileSync(cleanZip, makeZip([
    { name: "factsheet.txt", data: Buffer.from("Synthetic presskit factsheet\n") },
    { name: "shot.png", data: makePng() },
  ]));
  const zipClean = scanPresskit(cleanZip);
  assert.equal(zipClean.mode, "zip");
  assert.equal(zipClean.target, "presskit-clean.zip");
  assert.equal(zipClean.archiveScanClean, true);
  assert.equal(zipClean.members, 2);

  // Rebuild archive after scan and check --expect-digest catches the stale digest and grades level 1.
  const rebuiltZip = path.join(tmp, "presskit-rebuilt.zip");
  fs.writeFileSync(rebuiltZip, makeZip([
    { name: "factsheet.txt", data: Buffer.from("Synthetic presskit factsheet v2\n") },
    { name: "shot.png", data: makePng() },
  ]));
  const staleRes = spawnSync(process.execPath, ["presskit/scan.mjs", rebuiltZip, "--expect-digest", zipClean.finalDigest], { cwd: here, encoding: "utf8" });
  assert.equal(staleRes.status, 0, staleRes.stderr);
  const staleScan = JSON.parse(staleRes.stdout);
  assert.equal(staleScan.digestMatches, false);
  assert.equal(staleScan.scannedDigest, zipClean.finalDigest);
  assert.notEqual(staleScan.finalDigest, staleScan.scannedDigest);
  const good = JSON.parse(fs.readFileSync(path.join(here, "fixtures", "good-pack.json"), "utf8"));
  good.receipts.archiveReview[0].finalDigest = staleScan.finalDigest;
  good.receipts.archiveReview[0].scannedDigest = staleScan.scannedDigest;
  const staleGrade = grade(LENS, good);
  assert.equal(staleGrade.lines.find((l) => l.id === "presskit-and-obligations:1")?.level, 1);

  const leakyZip = path.join(tmp, "presskit-leaky.zip");
  fs.writeFileSync(leakyZip, makeZip([
    { name: "factsheet.txt", data: Buffer.from(`Internal host: ${"build-box." + "internal"}\n`) },
    { name: ".DS_Store", data: Buffer.from("junk") },
  ]));
  const zipLeaky = scanPresskit(leakyZip);
  assert.equal(zipLeaky.archiveScanClean, false);
  assert.equal(zipLeaky.metadataHits, 1);
  assert.equal(zipLeaky.contentHits, 1);

  // 4. CLI on bad or missing input prints one line with no stack trace.
  const missing = spawnSync(process.execPath, ["presskit/scan.mjs", path.join(tmp, "does-not-exist")], { cwd: here, encoding: "utf8" });
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /^scan: /);
  assert.ok(!/\n\s+at /.test(missing.stderr));

  const badZip = path.join(tmp, "corrupt.zip");
  fs.writeFileSync(badZip, "not a zip archive");
  const badRes = spawnSync(process.execPath, ["presskit/scan.mjs", badZip], { cwd: here, encoding: "utf8" });
  assert.equal(badRes.status, 1);
  assert.match(badRes.stderr, /^scan: not a valid ZIP archive/);

  // 5. presskit/scan.mjs is embedded byte for byte inside presskit-zip-zero-leak-compiler/SKILL.md and recipe.json.
  const scanSrc = fs.readFileSync(path.join(here, "presskit", "scan.mjs"), "utf8").trim();
  const skillMd = fs.readFileSync(path.join(here, "skills", "presskit-zip-zero-leak-compiler", "SKILL.md"), "utf8");
  const recipeSkill = JSON.parse(fs.readFileSync(path.join(here, "recipe.json"), "utf8")).skills.find((s) => s.name === "presskit-zip-zero-leak-compiler");
  assert.ok(skillMd.includes(scanSrc), "presskit-zip-zero-leak-compiler SKILL.md must embed presskit/scan.mjs byte for byte");
  assert.ok(recipeSkill.content.includes(scanSrc), "recipe.json must embed presskit/scan.mjs byte for byte");

  console.log(JSON.stringify({ status: "PASS", suite: "gbf-19 presskit scan", checks: 5 }));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
