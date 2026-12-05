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
import { draftRule, branchRule } from "./lib/installed-rules.mjs";
import { packParts, partName, partOf, engineOrder, listOf, countWord, SKILL_MAX_LABEL } from "./lib/skill-parts.mjs";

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
fs.writeFileSync(path.join(dir, "MEMORY.md"), [`# ${man.name}: memory facts`, "", "Created by @meta_alchemist (https://x.com/meta_alchemist).", "", "Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.", "", ...recipe.memory.map((m) => `- (${m.kind}) ${m.content}\n`)].join("\n"));

// Engine skills over the paste limit are split into <name>-part-2, <name>-part-3 (scripts/lib/skill-parts.mjs).
// Parts are generated: drop them here and write them again from their engine skill.
const CREDIT = "Created by @meta_alchemist (https://x.com/meta_alchemist).";
const authored = recipe.skills.filter((k) => !(partOf(k.name) && recipe.skills.some((b) => b.name === partOf(k.name))));
const hasDomainSkill = authored.some((k) => k.name.endsWith("-domain-engine"));
const tick = (n) => `\`${n}\``;
const descriptionOf = (text) => JSON.parse(text.split(/\r?\n/).find((l) => l.startsWith("description: ")).slice("description: ".length));
const skills = [];
for (const skill of authored) {
  const file = path.join(dir, "skills", skill.name, "SKILL.md");
  const text = fs.readFileSync(file, "utf8").split(MARKER)[0].trimEnd() + "\n";
  const paths = skill.name.endsWith("-lens-engine") ? [...new Set([...engine.embed, ...(hasDomainSkill ? [] : engine.domain || []), ...engine.contract])]
    : skill.name.endsWith("-domain-engine") ? engine.domain : [];
  const kind = skill.name.endsWith("-domain-engine") ? "domain engine" : "lens engine";
  const sections = engineOrder(paths).map((rel) => ({ path: rel, text: `\n### ${rel}\n\n\`\`\`\n${read(rel).replace(/\n+$/, "")}\n\`\`\`\n` }));
  const partDescription = (n, count) => `Use before the first grade, together with ${skill.name}: part ${n} of ${countWord(count)} of the files bundled with the ${man.name} ${kind}, to write to disk byte for byte if they are not there yet.`;
  const parts = !paths.length ? [{ name: skill.name, content: text }] : packParts({
    base: skill.name,
    sections,
    first: (all) => text + MARKER + (all.length > 1 ? `\nThese files come in ${countWord(all.length)} skills, so each paste stays under ${SKILL_MAX_LABEL}: this one, ${listOf(all.slice(1).map(tick))}. Save all ${countWord(all.length)}. Each file starts with a heading that gives its path.\n` : ""),
    rest: (n, all) => `---\nname: ${partName(skill.name, n)}\ndescription: ${JSON.stringify(partDescription(n, all.length))}\n---\n\n> ${CREDIT}\n> ${draftRule} ${branchRule}\n\n# ${man.name}: ${kind}, part ${n} of ${countWord(all.length)}\n\nThis skill carries some of the files bundled with ${tick(skill.name)}. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are ${listOf(all.filter((x) => x !== partName(skill.name, n)).map(tick))}. The steps and the stop rules are in ${tick(skill.name)}.\n` + MARKER,
  });
  for (const old of fs.readdirSync(path.join(dir, "skills")).filter((n) => partOf(n) === skill.name && !parts.some((p) => p.name === n))) {
    fs.rmSync(path.join(dir, "skills", old), { recursive: true });
  }
  parts.forEach((part, i) => {
    fs.mkdirSync(path.join(dir, "skills", part.name), { recursive: true });
    fs.writeFileSync(path.join(dir, "skills", part.name, "SKILL.md"), part.content);
    skills.push(i === 0 ? { ...skill, description: descriptionOf(part.content), content: part.content } : { name: part.name, description: partDescription(i + 1, parts.length), content: part.content });
  });
}
recipe.skills = skills;
if (JSON.stringify(man.skills) !== JSON.stringify(skills.map((k) => k.name))) {
  man.skills = skills.map((k) => k.name);
  fs.writeFileSync(path.join(dir, "template.json"), JSON.stringify(man, null, 2) + "\n");
}
fs.writeFileSync(path.join(dir, "recipe.json"), JSON.stringify(recipe, null, 2) + "\n");
console.log(`built preview ${path.basename(dir)}: ${recipe.skills.length} skills`);
