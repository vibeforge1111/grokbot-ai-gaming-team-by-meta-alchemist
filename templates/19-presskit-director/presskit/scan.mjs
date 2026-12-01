#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Read-only presskit archive and folder leak scanner. Zero dependencies, Node 18+.
// Lists archive members, inspects image and document metadata, and flags private paths,
// keys, tokens and internal hostnames without ever repeating secret values.
// Usage: node presskit/scan.mjs <folder-or-zip> [--reviewer <label>]
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const CONTENT_RULES = [
  ["private-key", new RegExp("-----BEGIN [A-Z ]*" + "PRIVATE KEY-----")],
  ["github-token", new RegExp("\\b(ghp|gho|ghu|ghs|ghr|github_pat)" + "_[A-Za-z0-9_]{20,}")],
  ["api-token", new RegExp("\\b(sk-(?:proj-|ant-)?|xai-|xox[abprs]-|AKIA[0-9A-Z]{12}|AIza)[A-Za-z0-9_-]{4,}")],
  ["jwt", new RegExp("\\beyJ[A-Za-z0-9_-]{10,}\\." + "[A-Za-z0-9_-]{10,}\\.[A-Za-z0-9_-]{10,}")],
  ["local-path", new RegExp("/" + "Users/[A-Za-z][\\w-]*|/" + "home/[a-z_][\\w-]*|/" + "workspace/|[A-Z]:\\\\" + "Users\\\\")],
  ["private-host", new RegExp("\\b[\\w-]+\\.(?:ts\\.net|internal|corp|lan)\\b|\\b[\\w-]+\\.local\\b(?!host)")],
  ["assigned-secret", new RegExp("\\b(api[_-]?key|secret|token|passw(?:or)?d|bearer)\\b[\"']?\\s*[:=]\\s*[\"'][A-Za-z0-9_\\-./+]{16,}[\"']", "i")],
];

const SYSTEM_MEMBER = /(^|\/)(\.DS_Store|Thumbs\.db|__MACOSX|\.git|\.env(\.|$))/i;

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

function readZipMembers(buf) {
  // Locate End of Central Directory record (0x06054b50) from the end of the buffer.
  let eocd = -1;
  const minOffset = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minOffset; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("not a valid ZIP archive (missing end-of-central-directory record)");
  const totalEntries = buf.readUInt16LE(eocd + 10);
  const cdOffset = buf.readUInt32LE(eocd + 16);
  let pos = cdOffset;
  const members = [];
  for (let idx = 0; idx < totalEntries; idx++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error("corrupt ZIP central directory entry");
    }
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString("utf8");
    pos += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    if (localOffset + 30 > buf.length || buf.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`corrupt ZIP local header for ${name}`);
    }
    const lNameLen = buf.readUInt16LE(localOffset + 26);
    const lExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    if (dataStart + compSize > buf.length) throw new Error(`truncated ZIP member ${name}`);
    const raw = buf.subarray(dataStart, dataStart + compSize);
    let data;
    if (method === 0) data = raw;
    else if (method === 8) data = zlib.inflateRawSync(raw);
    else throw new Error(`unsupported ZIP compression method ${method} for ${name}`);
    members.push({ name, data });
  }
  return members;
}

function readDirectoryMembers(rootDir) {
  const members = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        const rel = path.relative(rootDir, full).split(path.sep).join("/");
        members.push({ name: rel, data: fs.readFileSync(full) });
      }
    }
  };
  walk(rootDir);
  return members;
}

function scanPngMetadata(buf) {
  const hits = [];
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) return hits;
  let pos = 8;
  while (pos + 12 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    if (pos + 12 + len > buf.length) break;
    if (["tEXt", "iTXt", "zTXt", "eXIf"].includes(type)) hits.push(`png-${type.toLowerCase()}-metadata`);
    pos += 12 + len;
    if (type === "IEND") break;
  }
  return hits;
}

function scanJpegMetadata(buf) {
  const hits = [];
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return hits;
  let pos = 2;
  while (pos + 4 <= buf.length && buf[pos] === 0xff) {
    const marker = buf[pos + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const len = buf.readUInt16BE(pos + 2);
    if (len < 2 || pos + 2 + len > buf.length) break;
    if (marker === 0xe1) hits.push("jpeg-exif-or-xmp");
    else if (marker === 0xed) hits.push("jpeg-iptc-metadata");
    else if (marker === 0xfe) hits.push("jpeg-comment-metadata");
    pos += 2 + len;
  }
  return hits;
}

function scanPdfMetadata(buf) {
  const hits = [];
  if (buf.length < 5 || buf.subarray(0, 5).toString("ascii") !== "%PDF-") return hits;
  const text = buf.toString("latin1");
  if (/\/(Author|Creator|Producer)\s*\([^)]{1,}\)/.test(text)) hits.push("pdf-info-metadata");
  if (/<x:xmpmeta\b/i.test(text)) hits.push("pdf-xmp-metadata");
  return hits;
}

function scanMember(name, data) {
  const findings = [];
  if (SYSTEM_MEMBER.test(name)) findings.push({ member: name, kind: "metadata", rule: "hidden-or-system-file" });
  for (const rule of [...scanPngMetadata(data), ...scanJpegMetadata(data), ...scanPdfMetadata(data)]) {
    findings.push({ member: name, kind: "metadata", rule });
  }
  // Scan readable text (and embedded ASCII strings in SVG/HTML/JSON/TXT/MD/PDF) for private paths and secrets.
  const isTextLike = !data.includes(0) || /\.(txt|md|json|html|htm|svg|xml|csv|yml|yaml|pdf)$/i.test(name);
  if (isTextLike) {
    const text = data.toString("utf8");
    if (/\.(svg|html?|xml)$/i.test(name) && /<!--[\s\S]*?-->/.test(text)) {
      findings.push({ member: name, kind: "metadata", rule: "markup-comment-metadata" });
    }
    for (const [rule, re] of CONTENT_RULES) {
      if (re.test(text)) findings.push({ member: name, kind: "content", rule });
    }
  }
  return findings;
}

export function scanPresskit(targetPath, options = {}) {
  if (!targetPath || !fs.existsSync(targetPath)) {
    throw new Error(`${targetPath || "<path>"} does not exist. Pass a presskit folder or .zip archive.`);
  }
  const stat = fs.statSync(targetPath);
  let mode, finalDigest, members;
  if (stat.isDirectory()) {
    mode = "directory";
    members = readDirectoryMembers(targetPath);
    const manifest = members.map((m) => [m.name, sha256(m.data)]);
    finalDigest = sha256(Buffer.from(JSON.stringify(manifest), "utf8"));
  } else if (stat.isFile()) {
    mode = "zip";
    const buf = fs.readFileSync(targetPath);
    finalDigest = sha256(buf);
    members = readZipMembers(buf);
  } else {
    throw new Error(`${targetPath} must be a folder or a .zip archive.`);
  }
  if (!members.length) throw new Error(`${targetPath} has zero files to scan.`);
  const findings = [];
  for (const m of members) findings.push(...scanMember(m.name, m.data));
  const metadataHits = findings.filter((f) => f.kind === "metadata").length;
  const contentHits = findings.filter((f) => f.kind === "content").length;
  return {
    target: targetPath,
    mode,
    finalDigest,
    scannedDigest: finalDigest,
    members: members.length,
    scanned: members.length,
    metadataHits,
    contentHits,
    archiveScanClean: metadataHits === 0 && contentHits === 0,
    reviewer: options.reviewer || "presskit-scan",
    memberList: members.map((m) => m.name),
    findings,
  };
}

function main(args) {
  const takes = new Set(["--reviewer"]);
  const target = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (!target) {
    console.error("usage: node presskit/scan.mjs <folder-or-zip> [--reviewer <label>]");
    process.exit(2);
  }
  const reviewer = args.includes("--reviewer") ? args[args.indexOf("--reviewer") + 1] : undefined;
  const report = scanPresskit(target, { reviewer });
  console.log(JSON.stringify(report, null, 2));
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`scan: ${error.message}`); process.exit(1); }
}
