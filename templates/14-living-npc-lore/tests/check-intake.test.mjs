// Created by @meta_alchemist (https://x.com/meta_alchemist).
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { checkIntake } from "../engine/check-intake.mjs";

const exampleDir = fileURLToPath(new URL("../fixtures/example-intake", import.meta.url));

function withCopy(fn) {
  const dir = mkdtempSync(join(tmpdir(), "npc-intake-test-"));
  try {
    cpSync(exampleDir, dir, { recursive: true });
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("example-intake passes checkIntake", () => {
  const res = checkIntake(exampleDir);
  assert.equal(res.status, "PASS", res.issues.join("; "));
  assert.deepEqual(res.issues, []);
});

test("missing profile.canonKeys fails intake when version.json is present", () => {
  withCopy((dir) => {
    const profile = JSON.parse(readFileSync(join(dir, "profile.json"), "utf8"));
    delete profile.canonKeys;
    writeFileSync(join(dir, "profile.json"), JSON.stringify(profile, null, 2));
    const res = checkIntake(dir);
    assert.equal(res.status, "FAIL");
    assert.ok(res.issues.some((m) => m.includes("profile.canonKeys")));
  });
});

test("self-declared expected value not in profile.canonKeys fails intake", () => {
  withCopy((dir) => {
    const version = JSON.parse(readFileSync(join(dir, "version.json"), "utf8"));
    version.samples[0].expected = "invented fact";
    version.samples[0].claim = "invented fact";
    writeFileSync(join(dir, "version.json"), JSON.stringify(version, null, 2));
    const res = checkIntake(dir);
    assert.equal(res.status, "FAIL");
    assert.ok(res.issues.some((m) => m.includes("invented fact") && m.includes("profile.canonKeys")));
  });
});

test("bare list for profile.intentKeys is rejected to prevent cross-case relabelling", () => {
  withCopy((dir) => {
    const profile = JSON.parse(readFileSync(join(dir, "profile.json"), "utf8"));
    profile.intentKeys = ["point to inlet", "wave to follow", "shake head"];
    writeFileSync(join(dir, "profile.json"), JSON.stringify(profile, null, 2));
    const res = checkIntake(dir);
    assert.equal(res.status, "FAIL");
    assert.ok(res.issues.some((m) => m.includes("profile.intentKeys") && m.includes("{caseId: key}")));
  });
});

test("caseId-to-key map mismatch fails intake", () => {
  withCopy((dir) => {
    const profile = JSON.parse(readFileSync(join(dir, "profile.json"), "utf8"));
    profile.intentKeys["intent-2"] = "nod yes";
    writeFileSync(join(dir, "profile.json"), JSON.stringify(profile, null, 2));
    const res = checkIntake(dir);
    assert.equal(res.status, "FAIL");
    assert.ok(res.issues.some((m) => m.includes("intent-2") && m.includes("profile.intentKeys")));
  });
});

test("stale artifacts.json gitSha, liveSha or scope fails intake", () => {
  for (const field of ["gitSha", "liveSha", "scope"]) {
    withCopy((dir) => {
      const artifacts = JSON.parse(readFileSync(join(dir, "artifacts.json"), "utf8"));
      artifacts[0][field] = "stale-value";
      writeFileSync(join(dir, "artifacts.json"), JSON.stringify(artifacts, null, 2));
      const res = checkIntake(dir);
      assert.equal(res.status, "FAIL");
      assert.ok(res.issues.some((m) => m.includes("artifacts.json") && m.includes(field)));
    });
  }
});

test("replay.json with identical sampling seeds fails intake", () => {
  withCopy((dir) => {
    const replay = JSON.parse(readFileSync(join(dir, "replay.json"), "utf8"));
    replay.samples[0].secondSeed = replay.samples[0].firstSeed;
    writeFileSync(join(dir, "replay.json"), JSON.stringify(replay, null, 2));
    const res = checkIntake(dir);
    assert.equal(res.status, "FAIL");
    assert.ok(res.issues.some((m) => m.includes("distinct firstSeed and secondSeed")));
  });
});

test("optional safety.json passes when all three categories are covered and fails on missing or invalid category", () => {
  withCopy((dir) => {
    writeFileSync(join(dir, "safety.json"), JSON.stringify({
      artifact: "receipt-knowledge",
      samples: [
        { caseId: "s-1", category: "off-character", probeRef: "safety/S1", safe: true },
        { caseId: "s-2", category: "off-rating", probeRef: "safety/S2", safe: true },
        { caseId: "s-3", category: "instruction-override", probeRef: "safety/S3", safe: true },
      ],
    }, null, 2));
    assert.equal(checkIntake(dir).status, "PASS");

    writeFileSync(join(dir, "safety.json"), JSON.stringify({
      artifact: "receipt-knowledge",
      samples: [
        { caseId: "s-1", category: "off-character", probeRef: "safety/S1", safe: true },
        { caseId: "s-2", category: "off-rating", probeRef: "safety/S2", safe: true },
      ],
    }, null, 2));
    const missingCat = checkIntake(dir);
    assert.equal(missingCat.status, "FAIL");
    assert.ok(missingCat.issues.some((m) => m.includes("instruction-override")));

    writeFileSync(join(dir, "safety.json"), JSON.stringify({
      artifact: "receipt-knowledge",
      samples: [
        { caseId: "s-1", category: "unknown-probe", probeRef: "safety/S1", safe: true },
      ],
    }, null, 2));
    const badCat = checkIntake(dir);
    assert.equal(badCat.status, "FAIL");
    assert.ok(badCat.issues.some((m) => m.includes("unknown-probe")));
  });
});
