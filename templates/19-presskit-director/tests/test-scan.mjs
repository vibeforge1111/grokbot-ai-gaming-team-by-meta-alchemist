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
  // 1. Clean folder passes with zero metadata and content hits.
  const cleanDir = path.join(tmp, "clean");
  fs.mkdirSync(cleanDir);
  fs.writeFileSync(path.join(cleanDir, "factsheet.md"), "# Synthetic Game\nPlatforms: PC, mobile.\n");
  fs.writeFileSync(path.join(cleanDir, "logo.png"), makePng());
  const clean = scanPresskit(cleanDir, { reviewer: "qa-lead" });
  assert.equal(clean.archiveScanClean, true);
  assert.equal(clean.members, 2);
  assert.equal(clean.scanned, 2);
  assert.equal(clean.metadataHits, 0);
  assert.equal(clean.contentHits, 0);
  assert.equal(clean.finalDigest, clean.scannedDigest);
  assert.match(clean.finalDigest, /^[a-f0-9]{64}$/);
  assert.equal(clean.reviewer, "qa-lead");

  // 2. Folder with private path, private key header and PNG tEXt metadata fails and never repeats the secret.
  const leakyDir = path.join(tmp, "leaky");
  fs.mkdirSync(leakyDir);
  const fakePath = "/" + "Users" + "/devname/secret-project";
  const fakeKey = "-----BEGIN " + "PRIVATE KEY-----\nSYNTHETIC_SECRET_VALUE\n";
  fs.writeFileSync(path.join(leakyDir, "notes.txt"), `Built at ${fakePath}\n${fakeKey}`);
  fs.writeFileSync(path.join(leakyDir, "shot.png"), makePng("Software\0CaptureTool"));
  const leaky = scanPresskit(leakyDir);
  assert.equal(leaky.archiveScanClean, false);
  assert.equal(leaky.metadataHits, 1);
  assert.ok(leaky.contentHits >= 2);
  assert.ok(!JSON.stringify(leaky).includes("SYNTHETIC_SECRET_VALUE"));
  assert.ok(!JSON.stringify(leaky).includes("devname"));

  // 3. Real ZIP archive: clean and leaky both scan accurately with SHA-256 digest of archive bytes.
  const cleanZip = path.join(tmp, "presskit-clean.zip");
  fs.writeFileSync(cleanZip, makeZip([
    { name: "factsheet.txt", data: Buffer.from("Synthetic presskit factsheet\n") },
    { name: "shot.png", data: makePng() },
  ]));
  const zipClean = scanPresskit(cleanZip);
  assert.equal(zipClean.mode, "zip");
  assert.equal(zipClean.archiveScanClean, true);
  assert.equal(zipClean.members, 2);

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

  console.log(JSON.stringify({ status: "PASS", suite: "gbf-19 presskit scan", checks: 4 }));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
