// Intake checks for Sound Effects and Adaptive Music Director (gbf-13-audio-director). Created by @meta_alchemist (https://x.com/meta_alchemist).
// Runs automatically from engine/build-pack.mjs before sealing a pack. Refuses invalid test setups
// (non-stress voice runs, single-cue mixedPeak bursts, mismatched transition/caption metadata) so test errors never masquerade as audio defects.
import fs from "node:fs";
import path from "node:path";

function readOptionalJson(file) {
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

export function checkIntake(dir) {
  const issues = [];
  const profile = readOptionalJson(path.join(dir, "profile.json"));
  const receipts = readOptionalJson(path.join(dir, "case-receipts.json"));
  if (!profile || !receipts) return { status: "PASS", issues };

  if (Array.isArray(receipts.voiceStress)) {
    for (const row of receipts.voiceStress) {
      if (profile.voiceCap !== undefined && row?.cap !== undefined && row.cap !== profile.voiceCap) {
        issues.push(`voiceStress/${row.id}: cap (${row.cap}) does not match profile.voiceCap (${profile.voiceCap}).`);
      }
      if (Number.isFinite(row?.attempted) && Number.isFinite(row?.cap) && row.attempted <= row.cap) {
        issues.push(`voiceStress/${row.id}: attempted (${row.attempted}) did not exceed cap (${row.cap}), so the test did not exercise voice stealing.`);
      }
      if (Number.isFinite(row?.attempted) && Number.isFinite(row?.cap) && row.attempted > row.cap &&
          Number.isFinite(row?.peak) && row.peak <= row.cap && row.stolen === 0) {
        issues.push(`voiceStress/${row.id}: stolen is 0 despite attempted (${row.attempted}) > cap (${row.cap}); confirm overlapping cues actually triggered stealing.`);
      }
    }
  }

  if (Array.isArray(receipts.mixedPeak)) {
    for (const row of receipts.mixedPeak) {
      if (Number.isFinite(row?.simultaneous) && row.simultaneous <= 1) {
        issues.push(`mixedPeak/${row.id}: simultaneous (${row.simultaneous}) must be greater than 1 to test an overlapping burst.`);
      }
    }
  }

  if (Array.isArray(receipts.transitions) && Array.isArray(profile.cases?.transitions)) {
    const cases = new Map(profile.cases.transitions.map((c) => [c?.id, c]));
    for (const row of receipts.transitions) {
      const target = cases.get(row?.id);
      if (!target) continue;
      if (row.expectedGainChangeDb !== undefined && target.expectedGainChangeDb !== undefined && row.expectedGainChangeDb !== target.expectedGainChangeDb) {
        issues.push(`transitions/${row.id}: expectedGainChangeDb (${row.expectedGainChangeDb}) does not match profile.cases.transitions (${target.expectedGainChangeDb}).`);
      }
    }
  }

  if (Array.isArray(receipts.captionEvents) && Array.isArray(profile.cases?.captionEvents)) {
    const cases = new Map(profile.cases.captionEvents.map((c) => [c?.id, c]));
    for (const row of receipts.captionEvents) {
      const target = cases.get(row?.id);
      if (!target) continue;
      if (row.cue !== undefined && target.cue !== undefined && row.cue !== target.cue) {
        issues.push(`captionEvents/${row.id}: cue (${JSON.stringify(row.cue)}) does not match profile.cases.captionEvents (${JSON.stringify(target.cue)}).`);
      }
    }
  }

  return { status: issues.length ? "FAIL" : "PASS", issues };
}
