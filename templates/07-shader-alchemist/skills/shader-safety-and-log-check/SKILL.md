---
name: shader-safety-and-log-check
description: "Use when scanning shader sources and logs for secrets, verifying that logs match the declared live build, and checking shaders for unbounded-loop GPU hang, NaN/Inf propagation and reduced-precision hazards."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
>
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.
> - Score only with the rubric embedded in `engine/lens.mjs`. This skill gathers evidence; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). Never invent a measurement; label every worked example synthetic.

# Shader safety and log integrity check

Use this skill to fill `safety.json` (feeding `safety:1` and `safety:2`).

## You need

- The shader sources, compile logs and GPU traces that will go into the intake folder.
- The `liveSha` declared in `profile.json`.

## Safety (`safety.json`, static)

1. Scan shader sources and every intake evidence file for API keys, tokens, credentials or private hostnames. `engine/build-pack.mjs` runs `engine/check-intake.mjs` (embedded below if not on disk) automatically before building and refuses any intake containing secrets in `traces/`, `captures/`, `static/` or `config/`. Record the integer count as `secretLeaks`. Must be 0; any non-zero count is a release blocker (verdict BLOCKED, grade 0).
2. Read the build commit printed by the compile logs and GPU traces and record it verbatim as `logReportedSha`. Compare it with `profile.liveSha` and record `logMatchesLiveSha` as `true` only when they match (`build-pack.mjs` runs `check-intake.mjs` automatically and refuses `logMatchesLiveSha: true` when `logReportedSha` disagrees). A mismatch (`logMatchesLiveSha: false`) is a release blocker (`wrong-build-log`, verdict BLOCKED, grade 0).
3. Run static shader lint or review loops in custom shader nodes for dynamic or unbounded iteration that could hang the GPU driver (Timeout Detection and Recovery, TDR reset). Record the integer count of unbounded-loop hazards as `unboundedLoops`. Must be 0 (level 1 on fail).
4. Inspect shader math and captured frames for `NaN`/`Inf` propagation hazards (unguarded division by zero, `sqrt` or `pow` on negative inputs, `normalize` of zero-length vectors, or black-box/bloom-explosion pixels in HDR passes). Record the integer count of frames or shaders showing NaN/Inf propagation as `nanInfFrames`. Must be 0 (level 1 on fail).
5. Check reduced-precision (`half` / `mediump`) targets (such as mobile GPUs) for banding, UV drift, specular overflow or precision collapse in shader math. Record the integer count of confirmed reduced-precision artifacts as `precisionArtifacts`. Must be 0 (level 2 on fail).
6. Record `measuredCases`: integer count of shader files or logs you checked (at least 1). Save the scan log under `static/` (for example `static/safety-scan.txt`) and cite its id in `"artifact"`.

```json
{ "artifact": "safety-scan", "secretLeaks": 0, "logReportedSha": "example-live-sha", "logMatchesLiveSha": true, "unboundedLoops": 0, "nanInfFrames": 0, "precisionArtifacts": 0, "measuredCases": 4 }
```

The values above are a synthetic example.

## Output

`safety.json` for the intake folder, plus one local ticket draft per measured finding.

## Stop when

- `node engine/check-intake.mjs <intake-folder>` reports any secret hit or `logReportedSha` mismatch. Remove the secret or recapture on the intended build before running `build-pack.mjs`.
- A source or log holds a secret you cannot remove. Keep it out of the pack and tell the owner immediately.
- Logs do not carry a build identifier to compare against `liveSha`. Leave `logReportedSha` and `logMatchesLiveSha` out so `safety:2` reads U rather than guessing `true`.

Do not file issues, open pull requests, or send a report. The human reviews the local drafts.

## Portable intake checker (`engine/check-intake.mjs`)

If `engine/check-intake.mjs` is not on disk yet, write it byte for byte from the block below.

<!-- embed engine/check-intake.mjs -->
```js
#!/usr/bin/env node
// Local intake pre-check for TSL and WebGPU Shader Alchemist. Node 18+, no dependencies.
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Scans every evidence file in an intake folder for secret patterns and checks logReportedSha against liveSha.
// Usage: node engine/check-intake.mjs <intake-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SECRET_PATTERNS = [
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];

const EVIDENCE_DIRS = ["traces", "captures", "static", "config"];

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isFile()) out.push(full);
  }
  return out;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (err) { throw new Error(`${file} is not readable JSON: ${err.message}`); }
}

export function checkIntake(intakeDir) {
  if (!fs.existsSync(intakeDir) || !fs.statSync(intakeDir).isDirectory()) {
    throw new Error(`${intakeDir} is not an intake directory.`);
  }
  const profilePath = path.join(intakeDir, "profile.json");
  if (!fs.existsSync(profilePath)) throw new Error(`no profile.json in ${intakeDir}`);
  const profile = readJson(profilePath);
  const issues = [];
  const secretHits = [];
  const files = [
    ...walkFiles(intakeDir).filter((f) => f.endsWith(".json")),
    ...EVIDENCE_DIRS.flatMap((sub) => walkFiles(path.join(intakeDir, sub))),
  ];
  for (const file of files) {
    const rel = path.relative(intakeDir, file);
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      for (const [kind, re] of SECRET_PATTERNS) {
        if (re.test(lines[i])) {
          secretHits.push({ file: rel, line: i + 1, kind });
        }
      }
    }
  }
  if (secretHits.length) {
    issues.push(`found ${secretHits.length} potential secret(s) in intake files: ${secretHits.map((h) => `${h.file}:${h.line} (${h.kind})`).join(", ")}. Remove secrets before building a pack.`);
  }
  let shaCheck = "skipped";
  const safetyPath = path.join(intakeDir, "safety.json");
  if (fs.existsSync(safetyPath)) {
    const safety = readJson(safetyPath);
    if (typeof safety.logReportedSha === "string" && safety.logReportedSha.trim()) {
      const matches = safety.logReportedSha.trim() === String(profile.liveSha || "").trim();
      shaCheck = matches ? "match" : "mismatch";
      if (safety.logMatchesLiveSha === true && !matches) {
        issues.push(`safety.json sets logMatchesLiveSha true, but logReportedSha (${safety.logReportedSha}) differs from profile.liveSha (${profile.liveSha}).`);
      }
    } else if (safety.logMatchesLiveSha === true) {
      shaCheck = "missing-reported-sha";
      issues.push("safety.json sets logMatchesLiveSha true without a non-empty logReportedSha.");
    }
  }
  const parityPath = path.join(intakeDir, "parity.json");
  if (fs.existsSync(parityPath)) {
    const parity = readJson(parityPath);
    if (Array.isArray(parity.maxDiff) && Number.isSafeInteger(parity.measuredCases) && parity.maxDiff.length !== parity.measuredCases) {
      issues.push(`parity.json maxDiff length (${parity.maxDiff.length}) must equal measuredCases (${parity.measuredCases}): record the real measured diff for every compared view.`);
    }
  }
  return { status: issues.length ? "FAIL" : "PASS", filesScanned: files.length, secretHits, shaCheck, issues };
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const dir = process.argv[2];
  if (!dir || dir.startsWith("-")) {
    console.error("usage: node engine/check-intake.mjs <intake-dir>");
    process.exit(2);
  }
  try {
    const res = checkIntake(dir);
    console.log(JSON.stringify(res, null, 2));
    if (res.status !== "PASS") process.exit(1);
  } catch (err) {
    console.error(`check-intake: ${err.message}`);
    process.exit(1);
  }
}
```
<!-- end embed -->
