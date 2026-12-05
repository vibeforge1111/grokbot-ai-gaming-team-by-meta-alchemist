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

  // 5. DOCX/ODT factsheets, MP4 GPS atoms, WebP EXIF/XMP, nested ZIPs, and uninspected binary files.
  const box = (type, payload) => {
    const b = Buffer.alloc(8 + payload.length);
    b.writeUInt32BE(b.length, 0);
    Buffer.from(type, "latin1").copy(b, 4);
    payload.copy(b, 8);
    return b;
  };
  const makeMp4WithGps = () => Buffer.concat([
    box("ftyp", Buffer.from("isom\x00\x00\x02\x00isom", "latin1")),
    box("moov", box("udta", box("\u00a9xyz", Buffer.from("\x00\x12\x15\xc7+37.7749-122.4194/", "latin1")))),
  ]);
  const makeWebpWithExif = (exifStr) => {
    const payload = Buffer.from(exifStr, "latin1");
    const pad = payload.length % 2 ? Buffer.from([0]) : Buffer.alloc(0);
    const hdr = Buffer.alloc(8);
    Buffer.from("EXIF", "ascii").copy(hdr, 0);
    hdr.writeUInt32LE(payload.length, 4);
    const body = Buffer.concat([Buffer.from("WEBP", "ascii"), hdr, payload, pad]);
    const riff = Buffer.alloc(8);
    Buffer.from("RIFF", "ascii").copy(riff, 0);
    riff.writeUInt32LE(body.length, 4);
    return Buffer.concat([riff, body]);
  };
  const leakyDocx = makeZip([
    { name: "docProps/core.xml", data: Buffer.from('<cp:coreProperties><dc:creator>Synthetic Author</dc:creator><cp:lastModifiedBy>dev@example.com</cp:lastModifiedBy></cp:coreProperties>') },
    { name: "word/document.xml", data: Buffer.from("<w:document><w:body><w:p>Factsheet body</w:p></w:body></w:document>") },
  ]);
  const cleanDocx = makeZip([
    { name: "docProps/core.xml", data: Buffer.from("<cp:coreProperties><dc:creator/><cp:lastModifiedBy></cp:lastModifiedBy></cp:coreProperties>") },
    { name: "word/document.xml", data: Buffer.from("<w:document><w:body><w:p>Clean factsheet</w:p></w:body></w:document>") },
  ]);
  const leakyOdt = makeZip([
    { name: "meta.xml", data: Buffer.from("<office:document-meta><office:meta><meta:initial-creator>Studio Dev</meta:initial-creator></office:meta></office:document-meta>") },
  ]);

  const richDir = path.join(tmp, "rich-leaky");
  fs.mkdirSync(richDir);
  fs.writeFileSync(path.join(richDir, "factsheet.docx"), leakyDocx);
  fs.writeFileSync(path.join(richDir, "trailer.mp4"), makeMp4WithGps());
  fs.writeFileSync(path.join(richDir, "hero.webp"), makeWebpWithExif("Author: SyntheticUser"));
  fs.writeFileSync(path.join(richDir, "notes.odt"), leakyOdt);
  const richDirScan = scanPresskit(richDir);
  assert.equal(richDirScan.archiveScanClean, false);
  assert.equal(richDirScan.members, 4);
  assert.equal(richDirScan.scanned, 4);
  assert.equal(richDirScan.uninspected.length, 0);
  assert.ok(richDirScan.findings.some((f) => f.member.startsWith("factsheet.docx!") && /ooxml-core/.test(f.rule)), JSON.stringify(richDirScan.findings));
  assert.ok(richDirScan.findings.some((f) => f.member === "trailer.mp4" && f.rule === "mp4-gps-location"), JSON.stringify(richDirScan.findings));
  assert.ok(richDirScan.findings.some((f) => f.member === "hero.webp" && /webp-exif/.test(f.rule)), JSON.stringify(richDirScan.findings));
  assert.ok(richDirScan.findings.some((f) => f.member.startsWith("notes.odt!") && /odf-meta/.test(f.rule)), JSON.stringify(richDirScan.findings));

  // Same DOCX + MP4 inside a ZIP archive (and a nested ZIP) are also caught.
  const richZip = path.join(tmp, "rich-leaky.zip");
  const nestedZip = makeZip([{ name: "inner.txt", data: Buffer.from(`Path: ${fakePath}\n`) }]);
  fs.writeFileSync(richZip, makeZip([
    { name: "factsheet.docx", data: leakyDocx },
    { name: "trailer.mp4", data: makeMp4WithGps() },
    { name: "extra.zip", data: nestedZip },
  ]));
  const richZipScan = scanPresskit(richZip);
  assert.equal(richZipScan.archiveScanClean, false);
  assert.equal(richZipScan.scanned, 3);
  assert.ok(richZipScan.findings.some((f) => f.member === "extra.zip!inner.txt" && f.rule === "local-path"));

  // Stripped DOCX scans clean.
  const cleanDocxDir = path.join(tmp, "clean-docx");
  fs.mkdirSync(cleanDocxDir);
  fs.writeFileSync(path.join(cleanDocxDir, "factsheet.docx"), cleanDocx);
  const cleanDocxScan = scanPresskit(cleanDocxDir);
  assert.equal(cleanDocxScan.archiveScanClean, true);
  assert.equal(cleanDocxScan.scanned, 1);

  // Unrecognized binary format is excluded from scanned, listed in uninspected, and drops archiveReview to level 1.
  const partialDir = path.join(tmp, "partial-bin");
  fs.mkdirSync(partialDir);
  fs.writeFileSync(path.join(partialDir, "factsheet.md"), "# Clean\n");
  fs.writeFileSync(path.join(partialDir, "logo.png"), makePng());
  fs.writeFileSync(path.join(partialDir, "raw.bin"), Buffer.from([0x00, 0x01, 0x02, 0x03, 0x00, 0xff]));
  const partialScan = scanPresskit(partialDir);
  assert.equal(partialScan.members, 3);
  assert.equal(partialScan.scanned, 2);
  assert.deepEqual(partialScan.uninspected, ["raw.bin"]);
  assert.equal(partialScan.allMembersInspected, false);
  const partialPack = JSON.parse(fs.readFileSync(path.join(here, "fixtures", "good-pack.json"), "utf8"));
  partialPack.receipts.archiveReview[0].finalDigest = partialScan.finalDigest;
  partialPack.receipts.archiveReview[0].scannedDigest = partialScan.scannedDigest;
  partialPack.receipts.archiveReview[0].members = partialScan.members;
  partialPack.receipts.archiveReview[0].scanned = partialScan.scanned;
  const partialGrade = grade(LENS, partialPack);
  assert.equal(partialGrade.lines.find((l) => l.id === "presskit-and-obligations:1")?.level, 1);

  // 6. presskit/scan.mjs is embedded byte for byte inside presskit-assembly-and-leak-scan/SKILL.md and recipe.json.
  const scanSrc = fs.readFileSync(path.join(here, "presskit", "scan.mjs"), "utf8").trim();
  const skillMd = fs.readFileSync(path.join(here, "skills", "presskit-assembly-and-leak-scan", "SKILL.md"), "utf8");
  const recipeSkill = JSON.parse(fs.readFileSync(path.join(here, "recipe.json"), "utf8")).skills.find((s) => s.name === "presskit-assembly-and-leak-scan");
  assert.ok(skillMd.includes(scanSrc), "presskit-assembly-and-leak-scan SKILL.md must embed presskit/scan.mjs byte for byte");
  assert.ok(recipeSkill.content.includes(scanSrc), "recipe.json must embed presskit/scan.mjs byte for byte");

  console.log(JSON.stringify({ status: "PASS", suite: "gbf-19 presskit scan", checks: 6 }));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
