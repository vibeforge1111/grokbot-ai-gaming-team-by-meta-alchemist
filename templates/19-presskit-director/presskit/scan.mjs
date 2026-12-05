#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Read-only presskit archive and folder leak scanner. Zero dependencies, Node 18+.
// Lists archive members, inspects text, PNG, JPEG, GIF, WebP, PDF, OOXML (DOCX/PPTX/XLSX),
// ODF (ODT/ODS/ODP), MP4/MOV and nested ZIP metadata, and flags private paths, keys, tokens,
// internal hostnames, GPS, emails and author/owner tags without repeating secret values.
// Unrecognized binary formats are reported in uninspected and excluded from scanned.
// Usage: node presskit/scan.mjs <folder-or-zip> [--reviewer <label>] [--expect-digest <sha256>]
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

const SENSITIVE_META_RULES = [
  ...CONTENT_RULES,
  ["email-address", /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/],
  ["gps-location", /\bGPS(?:Latitude|Longitude|Position|Altitude|Info|MapDatum)\b/i],
  ["author-or-owner", /(?:^|[\0\r\n<:/])(Author|Artist|Owner|CameraOwnerName|BodySerialNumber|Username|Computer|Host|Machine|dc:creator|cp:lastModifiedBy|meta:initial-creator|meta:creator)\b/i],
];

const XML_AUTHOR_TAG = /<(?:dc:creator|cp:lastModifiedBy|meta:initial-creator|meta:creator|Manager|Company|Author)\b[^>]*>\s*([^<\s][^<]*)\s*<\//i;
const EMPTY_XML_TAG = /<([A-Za-z0-9:_-]+)\b[^>]*\/>|<([A-Za-z0-9:_-]+)\b[^>]*>\s*<\/\2>/g;

const SYSTEM_MEMBER = /(^|\/)(\.DS_Store|Thumbs\.db|__MACOSX|\.git|\.env(\.|$))/i;
const TEXT_EXT = /\.(txt|md|json|html|htm|svg|xml|csv|yml|yaml|css|js|mjs|rtf|vtt|srt)$/i;
const OOXML_EXT = /\.(docx|pptx|xlsx)$/i;
const ODF_EXT = /\.(odt|ods|odp)$/i;

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

function classifyMetadataPayload(prefix, text, { xml = false } = {}) {
  const leaks = [];
  const cleaned = xml ? text.replace(EMPTY_XML_TAG, "") : text;
  if (xml && XML_AUTHOR_TAG.test(cleaned)) leaks.push(`${prefix}-author-or-owner`);
  for (const [rule, re] of SENSITIVE_META_RULES) {
    if (xml && rule === "author-or-owner") continue;
    if (re.test(cleaned)) leaks.push(`${prefix}-${rule}`);
  }
  return leaks.length ? { kind: "metadata", rules: [...new Set(leaks)] } : { kind: "note", rules: [prefix] };
}

function isZipBuffer(buf) {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05) && (buf[3] === 0x04 || buf[3] === 0x06);
}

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

function isPng(buf) {
  return buf.length >= 8 && buf.readUInt32BE(0) === 0x89504e47 && buf.readUInt32BE(4) === 0x0d0a1a0a;
}
function scanPngMetadata(buf) {
  const items = [];
  let pos = 8;
  while (pos + 12 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    if (pos + 12 + len > buf.length) break;
    if (["tEXt", "iTXt", "zTXt", "eXIf"].includes(type)) {
      const payload = buf.subarray(pos + 8, pos + 8 + len);
      let decoded = payload.toString("latin1");
      if (type === "zTXt") {
        const sep = payload.indexOf(0);
        if (sep >= 0 && sep + 2 <= payload.length) {
          try {
            const key = payload.subarray(0, sep).toString("latin1");
            const val = zlib.inflateSync(payload.subarray(sep + 2)).toString("latin1");
            decoded = `${key}\0${val}`;
          } catch { /* inspect raw latin1 fallback */ }
        }
      }
      const res = classifyMetadataPayload(`png-${type.toLowerCase()}`, decoded);
      for (const rule of res.rules) items.push({ kind: res.kind, rule });
    }
    pos += 12 + len;
    if (type === "IEND") break;
  }
  return items;
}

function isJpeg(buf) {
  return buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8;
}
function scanJpegMetadata(buf) {
  const items = [];
  let pos = 2;
  while (pos + 4 <= buf.length && buf[pos] === 0xff) {
    const marker = buf[pos + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const len = buf.readUInt16BE(pos + 2);
    if (len < 2 || pos + 2 + len > buf.length) break;
    const payload = buf.subarray(pos + 4, pos + 2 + len).toString("latin1");
    if (marker === 0xe1 || marker === 0xed || marker === 0xfe) {
      const prefix = marker === 0xe1 ? "jpeg-app1" : marker === 0xed ? "jpeg-iptc" : "jpeg-comment";
      const res = classifyMetadataPayload(prefix, payload);
      for (const rule of res.rules) items.push({ kind: res.kind, rule });
    }
    pos += 2 + len;
  }
  return items;
}

function isGif(buf) {
  if (buf.length < 6) return false;
  const sig = buf.subarray(0, 6).toString("ascii");
  return sig === "GIF87a" || sig === "GIF89a";
}
function scanGifMetadata(buf) {
  const items = [];
  // Scan GIF Comment (0x21 0xFE) and Application (0x21 0xFF) extension blocks.
  for (let i = 13; i + 2 < buf.length; i++) {
    if (buf[i] !== 0x21 || (buf[i + 1] !== 0xfe && buf[i + 1] !== 0xff)) continue;
    const label = buf[i + 1];
    let p = i + 2;
    const chunks = [];
    while (p < buf.length && buf[p] > 0) {
      const sz = buf[p];
      if (p + 1 + sz > buf.length) break;
      chunks.push(buf.subarray(p + 1, p + 1 + sz));
      p += 1 + sz;
    }
    if (chunks.length) {
      const payload = Buffer.concat(chunks).toString("latin1");
      if (label === 0xfe || /XMP|Adobe|Comment/i.test(payload)) {
        const res = classifyMetadataPayload(label === 0xfe ? "gif-comment" : "gif-app", payload);
        for (const rule of res.rules) items.push({ kind: res.kind, rule });
      }
      i = p;
    }
  }
  return items;
}

function isWebp(buf) {
  return buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
}
function scanWebpMetadata(buf) {
  const items = [];
  let pos = 12;
  while (pos + 8 <= buf.length) {
    const fourcc = buf.subarray(pos, pos + 4).toString("ascii");
    const len = buf.readUInt32LE(pos + 4);
    if (pos + 8 + len > buf.length) break;
    if (fourcc === "EXIF" || fourcc === "XMP ") {
      const payload = buf.subarray(pos + 8, pos + 8 + len).toString("latin1");
      const prefix = fourcc === "EXIF" ? "webp-exif" : "webp-xmp";
      const res = classifyMetadataPayload(prefix, payload, { xml: fourcc === "XMP " });
      for (const rule of res.rules) items.push({ kind: res.kind, rule });
    }
    pos += 8 + len + (len % 2);
  }
  return items;
}

function isPdf(buf) {
  return buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
}
function scanPdfMetadata(buf) {
  const items = [];
  const text = buf.toString("latin1");
  const infoMatches = [...text.matchAll(/\/(Author|Creator|Producer)\s*\(([^)]{1,200})\)/g)];
  for (const m of infoMatches) {
    const res = classifyMetadataPayload("pdf-info", `/${m[1]} (${m[2]})`);
    for (const rule of res.rules) items.push({ kind: res.kind, rule });
  }
  const xmp = text.match(/<x:xmpmeta\b[\s\S]*?<\/x:xmpmeta>/i);
  if (xmp) {
    const res = classifyMetadataPayload("pdf-xmp", xmp[0], { xml: true });
    for (const rule of res.rules) items.push({ kind: res.kind, rule });
  }
  return items;
}

const BMFF_TOP_TYPES = new Set(["ftyp", "moov", "mdat", "free", "wide", "skip", "uuid", "meta"]);
const BMFF_CONTAINERS = new Set(["moov", "trak", "mdia", "minf", "edts", "udta", "meta", "ilst"]);
const BMFF_GPS_ATOMS = new Set(["\u00a9xyz", "loci"]);
const BMFF_AUTHOR_ATOMS = new Set(["\u00a9ART", "\u00a9aut", "\u00a9wrt", "aART", "\u00a9own", "\u00a9mak"]);

function isMp4OrMov(buf) {
  if (buf.length < 12) return false;
  const size = buf.readUInt32BE(0);
  const type = buf.subarray(4, 8).toString("latin1");
  return (size === 0 || size === 1 || (size >= 8 && size <= buf.length)) && BMFF_TOP_TYPES.has(type);
}

function scanBmffBoxes(buf, start, end, inMeta, items, depth = 0) {
  if (depth > 8) return;
  let pos = start;
  while (pos + 8 <= end) {
    let size = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("latin1");
    let headerLen = 8;
    if (size === 1) {
      if (pos + 16 > end) break;
      const big = Number(buf.readBigUInt64BE(pos + 8));
      if (!Number.isSafeInteger(big) || big < 16) break;
      size = big;
      headerLen = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < headerLen || pos + size > end) break;
    const bodyStart = pos + headerLen;
    const bodyEnd = pos + size;
    const metaScope = inMeta || type === "udta" || type === "meta" || type === "ilst";

    if (BMFF_GPS_ATOMS.has(type)) {
      const payload = buf.subarray(bodyStart, bodyEnd).toString("latin1");
      if (/[+\-\d.]/.test(payload)) items.push({ kind: "metadata", rule: "mp4-gps-location" });
    } else if (BMFF_AUTHOR_ATOMS.has(type)) {
      const payload = buf.subarray(bodyStart, bodyEnd).toString("latin1").replace(/[^\x20-\x7e]/g, "").trim();
      if (payload.length) items.push({ kind: "metadata", rule: "mp4-author-or-owner" });
    }

    if (type === "meta") {
      // ISO BMFF meta is a fullbox (4-byte version+flags) before child boxes; QuickTime meta omits them.
      const looksFullBox = bodyStart + 12 <= bodyEnd && buf.readUInt32BE(bodyStart) === 0;
      scanBmffBoxes(buf, bodyStart + (looksFullBox ? 4 : 0), bodyEnd, true, items, depth + 1);
    } else if (BMFF_CONTAINERS.has(type)) {
      scanBmffBoxes(buf, bodyStart, bodyEnd, metaScope, items, depth + 1);
    } else if (metaScope || type === "XMP_" || type === "uuid") {
      const payload = buf.subarray(bodyStart, bodyEnd).toString("latin1");
      if (type === "XMP_" || (type === "uuid" && /<x:xmpmeta/i.test(payload))) {
        const res = classifyMetadataPayload("mp4-xmp", payload, { xml: true });
        for (const rule of res.rules) items.push({ kind: res.kind, rule });
      } else if (metaScope && payload.length) {
        const res = classifyMetadataPayload("mp4-meta", payload);
        for (const rule of res.rules) items.push({ kind: res.kind, rule });
      }
    }
    pos = bodyEnd;
  }
}

function scanMp4Metadata(buf) {
  const items = [];
  scanBmffBoxes(buf, 0, buf.length, false, items, 0);
  return items;
}

function scanOfficeArchive(name, data, depth) {
  const findings = [];
  const uninspected = [];
  let inner;
  try { inner = readZipMembers(data); }
  catch { return { inspected: false, findings, uninspected: [name] }; }

  for (const part of inner) {
    const pName = `${name}!${part.name}`;
    const lower = part.name.toLowerCase();
    if (/^docprops\/(core|app|custom)\.xml$/i.test(lower) || lower === "meta.xml") {
      const xml = part.data.toString("utf8");
      const prefix = lower === "meta.xml" ? "odf-meta" : `ooxml-${path.basename(lower, ".xml")}`;
      const res = classifyMetadataPayload(prefix, xml, { xml: true });
      for (const rule of res.rules) findings.push({ member: pName, kind: res.kind, rule });
    } else if (/\.(xml|rels|txt)$/i.test(lower)) {
      const text = part.data.toString("utf8");
      for (const [rule, re] of CONTENT_RULES) {
        if (re.test(text)) findings.push({ member: pName, kind: "content", rule });
      }
    } else if (/^(word|ppt|xl)\/media\/|^pictures\//i.test(lower)) {
      const nested = scanMember(pName, part.data, depth + 1);
      findings.push(...nested.findings);
      uninspected.push(...nested.uninspected);
    }
  }
  return { inspected: uninspected.length === 0, findings, uninspected };
}

function scanMember(name, data, depth = 0) {
  const findings = [];
  const uninspected = [];
  if (SYSTEM_MEMBER.test(name)) findings.push({ member: name, kind: "metadata", rule: "hidden-or-system-file" });

  let inspected = false;
  if (isPng(data)) {
    inspected = true;
    for (const hit of scanPngMetadata(data)) findings.push({ member: name, kind: hit.kind, rule: hit.rule });
  } else if (isJpeg(data)) {
    inspected = true;
    for (const hit of scanJpegMetadata(data)) findings.push({ member: name, kind: hit.kind, rule: hit.rule });
  } else if (isGif(data)) {
    inspected = true;
    for (const hit of scanGifMetadata(data)) findings.push({ member: name, kind: hit.kind, rule: hit.rule });
  } else if (isWebp(data)) {
    inspected = true;
    for (const hit of scanWebpMetadata(data)) findings.push({ member: name, kind: hit.kind, rule: hit.rule });
  } else if (isPdf(data)) {
    inspected = true;
    for (const hit of scanPdfMetadata(data)) findings.push({ member: name, kind: hit.kind, rule: hit.rule });
    const text = data.toString("utf8");
    for (const [rule, re] of CONTENT_RULES) {
      if (re.test(text)) findings.push({ member: name, kind: "content", rule });
    }
  } else if (isMp4OrMov(data)) {
    inspected = true;
    for (const hit of scanMp4Metadata(data)) findings.push({ member: name, kind: hit.kind, rule: hit.rule });
  } else if (depth < 3 && (OOXML_EXT.test(name) || ODF_EXT.test(name) || (isZipBuffer(data) && /\.zip$/i.test(name)))) {
    if (OOXML_EXT.test(name) || ODF_EXT.test(name)) {
      return scanOfficeArchive(name, data, depth);
    }
    try {
      const inner = readZipMembers(data);
      let allInnerOk = true;
      for (const child of inner) {
        const res = scanMember(`${name}!${child.name}`, child.data, depth + 1);
        findings.push(...res.findings);
        uninspected.push(...res.uninspected);
        if (!res.inspected) allInnerOk = false;
      }
      inspected = allInnerOk;
      return { inspected, findings, uninspected };
    } catch {
      return { inspected: false, findings, uninspected: [name] };
    }
  } else if (!data.includes(0) || TEXT_EXT.test(name)) {
    inspected = true;
    const text = data.toString("utf8");
    if (/\.(svg|html?|xml)$/i.test(name)) {
      const comments = text.match(/<!--[\s\S]*?-->/g) || [];
      for (const comment of comments) {
        const res = classifyMetadataPayload("markup-comment", comment);
        for (const rule of res.rules) findings.push({ member: name, kind: res.kind, rule });
      }
    }
    for (const [rule, re] of CONTENT_RULES) {
      if (re.test(text)) findings.push({ member: name, kind: "content", rule });
    }
  } else {
    uninspected.push(name);
  }
  return { inspected, findings, uninspected };
}

export function scanPresskit(targetPath, options = {}) {
  if (!targetPath || !fs.existsSync(targetPath)) {
    throw new Error(`${path.basename(String(targetPath || "<path>"))} does not exist. Pass a presskit folder or .zip archive.`);
  }
  if (options.expectDigest !== undefined && !/^[a-f0-9]{64}$/i.test(String(options.expectDigest))) {
    throw new Error("--expect-digest must be a 64-character hexadecimal SHA-256 digest.");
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
    throw new Error(`${path.basename(targetPath)} must be a folder or a .zip archive.`);
  }
  if (!members.length) throw new Error(`${path.basename(targetPath)} has zero files to scan.`);
  const allFindings = [];
  const uninspected = [];
  let scanned = 0;
  for (const m of members) {
    const res = scanMember(m.name, m.data, 0);
    allFindings.push(...res.findings);
    uninspected.push(...res.uninspected);
    if (res.inspected) scanned++;
  }
  const findings = allFindings.filter((f) => f.kind !== "note");
  const notes = allFindings.filter((f) => f.kind === "note");
  const metadataHits = findings.filter((f) => f.kind === "metadata").length;
  const contentHits = findings.filter((f) => f.kind === "content").length;
  const scannedDigest = options.expectDigest ? String(options.expectDigest).toLowerCase() : finalDigest;
  return {
    target: path.basename(path.resolve(targetPath)),
    mode,
    finalDigest,
    scannedDigest,
    digestMatches: finalDigest === scannedDigest,
    members: members.length,
    scanned,
    uninspected,
    allMembersInspected: uninspected.length === 0,
    metadataHits,
    contentHits,
    metadataNotes: notes.length,
    archiveScanClean: metadataHits === 0 && contentHits === 0,
    reviewer: options.reviewer || "presskit-scan",
    memberList: members.map((m) => m.name),
    findings,
    ...(notes.length ? { notes } : {}),
  };
}

function main(args) {
  const takes = new Set(["--reviewer", "--expect-digest"]);
  const target = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (!target) {
    console.error("usage: node presskit/scan.mjs <folder-or-zip> [--reviewer <label>] [--expect-digest <sha256>]");
    process.exit(2);
  }
  const reviewer = args.includes("--reviewer") ? args[args.indexOf("--reviewer") + 1] : undefined;
  const expectDigest = args.includes("--expect-digest") ? args[args.indexOf("--expect-digest") + 1] : undefined;
  const report = scanPresskit(target, { reviewer, expectDigest });
  console.log(JSON.stringify(report, null, 2));
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`scan: ${error.message}`); process.exit(1); }
}
