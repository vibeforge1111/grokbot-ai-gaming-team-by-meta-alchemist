#!/usr/bin/env node
// Local intake pre-check for Gaussian Splat Cleaner for Game Worlds. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Called automatically by engine/build-pack.mjs before building a pack: verifies that
// lineage.json cites a readable config/ lineage header and matches its sourceDigests,
// and that cleanup.perViewDrops matches preCleanupFidelity[i] - heldOutFidelity[i].
// Usage: node engine/check-intake.mjs <intake-dir> [--write]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SHA256_RE = /^[a-f0-9]{64}$/;
const EPS = 1e-4;

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

function findConfigFile(intakeDir, artifactId) {
  const cfgDir = path.join(intakeDir, "config");
  if (!fs.existsSync(cfgDir) || !fs.statSync(cfgDir).isDirectory()) return null;
  for (const name of fs.readdirSync(cfgDir).sort()) {
    const full = path.join(cfgDir, name);
    if (!fs.statSync(full).isFile() || name.startsWith(".")) continue;
    if (name.replace(/\.[^.]+$/, "") === artifactId) return full;
  }
  return null;
}

export function checkIntake(intakeDir, { write = false } = {}) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  readJson(profilePath);
  const issues = [];

  const lineagePath = path.join(intakeDir, "lineage.json");
  if (fs.existsSync(lineagePath)) {
    const lineage = readJson(lineagePath);
    const lineageId = lineage.artifact;
    if (typeof lineageId !== "string" || !lineageId.trim()) {
      issues.push("lineage.json must cite a cleaned-asset lineage header file under config/ via \"artifact\" (for example \"cleaned-lineage\").");
    } else {
      const headerFile = findConfigFile(intakeDir, lineageId);
      if (!headerFile) {
        issues.push(`lineage.json cites config artifact "${lineageId}", but no matching file exists under config/.`);
      } else {
        const header = readJson(headerFile);
        if (header.sourceDigests !== undefined) {
          const hdrDigests = header.sourceDigests;
          if (!Array.isArray(hdrDigests) || !hdrDigests.length || !hdrDigests.every((d) => typeof d === "string" && SHA256_RE.test(d))) {
            issues.push(`${path.relative(intakeDir, headerFile)} must contain a non-empty sourceDigests list of 64-character lowercase SHA-256 hashes.`);
          } else if (write) {
            lineage.sourceDigests = hdrDigests;
            fs.writeFileSync(lineagePath, JSON.stringify(lineage, null, 2) + "\n");
          } else if (JSON.stringify(lineage.sourceDigests) !== JSON.stringify(hdrDigests)) {
            issues.push(`lineage.json sourceDigests (${JSON.stringify(lineage.sourceDigests)}) does not match sourceDigests in ${path.relative(intakeDir, headerFile)} (${JSON.stringify(hdrDigests)}).`);
          }
        }
      }
    }
  }

  const cleanPath = path.join(intakeDir, "cleanup.json");
  if (fs.existsSync(cleanPath)) {
    const clean = readJson(cleanPath);
    const pre = clean.preCleanupFidelity;
    const post = clean.heldOutFidelity;
    const drops = clean.perViewDrops;
    if (Array.isArray(pre) && Array.isArray(post) && pre.length > 0 && pre.length === post.length && pre.every(Number.isFinite) && post.every(Number.isFinite)) {
      const expected = pre.map((v, i) => +(v - post[i]).toFixed(4));
      if (write) {
        clean.perViewDrops = expected;
        fs.writeFileSync(cleanPath, JSON.stringify(clean, null, 2) + "\n");
      } else if (!Array.isArray(drops) || drops.length !== expected.length || drops.some((d, i) => !Number.isFinite(d) || Math.abs(d - expected[i]) > EPS)) {
        issues.push(`cleanup.json perViewDrops does not match preCleanupFidelity[i] - heldOutFidelity[i] (expected ${JSON.stringify(expected)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const dir = args.find((a) => !a.startsWith("-"));
  if (!dir) {
    console.error("usage: node engine/check-intake.mjs <intake-dir> [--write]");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir, { write });
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
