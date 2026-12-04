// The one source of truth for the kit's public counts. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Counts come from each template's own template.json "status". Docs never set a count by hand without a test:
// tests/counts.test.mjs reads every public doc and fails when a number there disagrees with these.
import fs from "node:fs";
import path from "node:path";

// The starter team, in the order newcomers add them.
export const STARTER_FIVE = ["01-game-feel", "05-game-loop-alchemist", "09-hud-designer", "18-bug-desk-triage", "12-parallel-game-producer"];

export function templateManifests(root) {
  const dir = path.join(root, "templates");
  return fs.readdirSync(dir)
    .filter((d) => fs.existsSync(path.join(dir, d, "template.json")))
    .sort()
    .map((d) => JSON.parse(fs.readFileSync(path.join(dir, d, "template.json"), "utf8")));
}

export function kitCounts(root) {
  const mans = templateManifests(root);
  const shipping = mans.filter((m) => m.status === "shipping").length;
  const preview = mans.filter((m) => m.status === "preview").length;
  const starter = STARTER_FIVE.length;
  return { total: mans.length, shipping, preview, starter, otherShipping: shipping - starter };
}
