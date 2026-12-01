#!/usr/bin/env node
// Rebuilds a preview template's recipe.json from its skills and bundled source files.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Preview templates (status "preview") keep their own engine and domain scripts. Each skill whose name ends in
// -lens-engine embeds the files listed under "embed" and "contract" in engine/ENGINE.json; each -domain-engine
// skill embeds the "domain" files. Everything after "## Bundled files" in those skills is regenerated.
// Usage: node scripts/build-preview-recipe.mjs <template-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rubricMarkdown } from "./lib/rubric-markdown.mjs";

const dir = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(dir, "recipe.json")) || !fs.existsSync(path.join(dir, "engine", "ENGINE.json"))) {
  console.error("usage: node scripts/build-preview-recipe.mjs <preview-template-dir>");
  process.exit(2);
}
const read = (p) => fs.readFileSync(path.join(dir, p), "utf8");
// Vendored kit files stay identical to the shared copies: refresh any this template carries before bundling.
const SHARED = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "shared");
for (const [file, from] of [["lens-kit.mjs", "lens-kit/lens-kit.mjs"], ["write-pack.mjs", "lens-kit/write-pack.mjs"], ["build-pack.mjs", "lens-kit/build-pack.mjs"], ["team-memory.mjs", "team-memory/team-memory.mjs"]]) {
  const dest = path.join(dir, "engine", file);
  if (fs.existsSync(dest)) fs.copyFileSync(path.join(SHARED, from), dest);
}
const recipe = JSON.parse(read("recipe.json"));
const engine = JSON.parse(read("engine/ENGINE.json"));
const MARKER = "\n## Bundled files\n";
// memory.json, when present, is the source of the memory facts (build-team writes the TEAM fact there).
// Keep recipe.json and MEMORY.md in step with it, so a version bump never leaves a stale fact behind.
if (fs.existsSync(path.join(dir, "memory.json"))) recipe.memory = JSON.parse(read("memory.json"));
const man = JSON.parse(read("template.json"));
// RUBRIC.md is generated from RUBRIC.json here too, so a change to the shared wording reaches every template.
fs.writeFileSync(path.join(dir, "RUBRIC.md"), rubricMarkdown(man.name, JSON.parse(read("RUBRIC.json"))));
fs.writeFileSync(path.join(dir, "MEMORY.md"), [`# ${man.name}: memory facts`, "", "Created by @meta_alchemist (https://x.com/meta_alchemist).", "", "Each bullet is one memory fact. For manual setup, paste each one and ask the bot to remember it.", "", ...recipe.memory.map((m) => `- (${m.kind}) ${m.content}\n`)].join("\n"));

for (const skill of recipe.skills) {
  const file = path.join(dir, "skills", skill.name, "SKILL.md");
  let text = fs.readFileSync(file, "utf8").split(MARKER)[0].trimEnd() + "\n";
  const hasDomainSkill = recipe.skills.some((k) => k.name.endsWith("-domain-engine"));
  const paths = skill.name.endsWith("-lens-engine") ? [...new Set([...engine.embed, ...(hasDomainSkill ? [] : engine.domain || []), ...engine.contract])]
    : skill.name.endsWith("-domain-engine") ? engine.domain : [];
  if (paths.length) {
    text += MARKER;
    for (const rel of paths) text += `\n### ${rel}\n\n\`\`\`\n${read(rel).replace(/\n+$/, "")}\n\`\`\`\n`;
  }
  fs.writeFileSync(file, text);
  skill.content = text;
  const line = text.split(/\r?\n/).find((l) => l.startsWith("description: "));
  skill.description = JSON.parse(line.slice("description: ".length));
}
fs.writeFileSync(path.join(dir, "recipe.json"), JSON.stringify(recipe, null, 2) + "\n");
console.log(`built preview ${path.basename(dir)}: ${recipe.skills.length} skills`);
