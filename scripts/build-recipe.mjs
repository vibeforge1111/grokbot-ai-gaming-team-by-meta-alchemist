#!/usr/bin/env node
// Builds a template from its source files. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Reads:  RUBRIC.json, engine/lens.spec.json, profile.json, memory.json, routines.json, skills/*/SKILL.md, fixtures/good-pack.json
// Writes: RUBRIC.json (hash), RUBRIC.md, engine/lens.mjs, engine/lens-kit.mjs, engine/team-memory.mjs, engine/ENGINE.json, the -lens-engine skill,
//         recipe.json, template.json (rubric, skills, routines), and MEMORY.md.
// Usage:  node scripts/build-recipe.mjs <template-dir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { skillHeaders } from "./lib/skill-headers.mjs";
import { rubricMarkdown } from "./lib/rubric-markdown.mjs";
import { draftRule, branchRule } from "./lib/installed-rules.mjs";
import { mutations, grade as gradePack } from "../shared/lens-kit/lens-kit.mjs";
import { rubricHash } from "./lib/hash.mjs";
import { packParts, partName, partOf, engineOrder, listOf, countWord, SKILL_MAX_LABEL } from "./lib/skill-parts.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(dir, "template.json"))) {
  console.error("usage: node scripts/build-recipe.mjs <template-dir>");
  process.exit(2);
}
const CREDIT = "Created by @meta_alchemist (https://x.com/meta_alchemist).";
const rd = (p) => fs.readFileSync(path.join(dir, p), "utf8");
const rj = (p) => JSON.parse(rd(p));
const wr = (p, s) => { fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true }); fs.writeFileSync(path.join(dir, p), s.endsWith("\n") ? s : s + "\n"); };

const man = rj("template.json");
const scaffold = fs.existsSync(path.join(dir, "engine/lens.spec.json"));
const sources = scaffold ? { profile: rj("profile.json"), memory: rj("memory.json"), routines: rj("routines.json") } : rj("recipe.json");
// memory.json, when present, is the source of the memory facts (npm run team writes the TEAM fact there), so a
// version bump never leaves a stale fact in recipe.json or MEMORY.md.
const { profile, routines } = sources;
const memory = fs.existsSync(path.join(dir, "memory.json")) ? rj("memory.json") : sources.memory;
const spec = scaffold ? rj("engine/lens.spec.json") : (await import(pathToFileURL(path.join(dir, "engine/lens.mjs")))).LENS;
const rubric = rj("RUBRIC.json");
const lensSkill = man.gettingStarted.replace(/-getting-started$/, "-lens-engine");
const lensDescription = `Use before the first grade: write the ${man.name} engine files to disk byte for byte if they are not there yet, then run them.`;
const names = fs.readdirSync(path.join(dir, "skills")).filter(n => n !== lensSkill && partOf(n) !== lensSkill && fs.existsSync(path.join(dir, "skills", n, "SKILL.md")));
// Both installs ship the same entry-scene method. Keep the local contract and routing header.
const bodies = names.map(name => {
  const file = `skills/${name}/SKILL.md`;
  // Optional portable tools in an authored skill use marked blocks. Refresh them from files in this template.
  let content = rd(file).replace(/<!-- embed ((?:engine|fixtures)\/[a-z0-9-]+\.(?:mjs|json|md)) -->[\s\S]*?<!-- end embed -->/g, (_, source) => {
    const fence = source.endsWith(".mjs") ? "```js" : source.endsWith(".json") ? "```json" : "```markdown";
    return [`<!-- embed ${source} -->`, fence, rd(source).trimEnd(), "```", "<!-- end embed -->"].join("\n");
  });
  if (content !== rd(file)) wr(file, content);
  if (name === "environment-design-entry-scene-optional-interactions" && man.slug === "11-environment-design") {
    const canonical = path.join(ROOT, "templates/03-prop-rig/skills/prop-rig-entry-scene-optional-interactions/SKILL.md");
    if (fs.existsSync(canonical)) {
      const body = fs.readFileSync(canonical, "utf8").match(/^# Make an interactive entry scene[\s\S]*$/m);
      if (!body) throw new Error("shared entry-scene method has no heading");
      content = content.replace(/^# Make an interactive entry scene[\s\S]*$/m, () => body[0]);
      wr(file, content);
    }
  }
  return content;
});
const headers = skillHeaders(bodies);
const authored = new Map(names.map((name, i) => {
  if (headers[i].name !== name) throw new Error(`${name}: ${headers[i].error ?? "frontmatter name mismatch"}`);
  return [name, { name, description: headers[i].description, content: bodies[i] }];
}));
names.push(lensSkill);
if (scaffold) names.sort((a, b) => a === man.gettingStarted ? -1 : b === man.gettingStarted ? 1 : a === lensSkill ? 1 : b === lensSkill ? -1 : a.localeCompare(b));
else names.sort((a, b) => man.skills.indexOf(a) - man.skills.indexOf(b));
rubric.hash = rubricHash(rubric);
wr("RUBRIC.json", JSON.stringify(rubric, null, 2));

wr("RUBRIC.md", rubricMarkdown(man.name, rubric));

// engine/lens.mjs from the spec plus the rubric
// A template's own intake checks (engine/check-intake.mjs) travel in the lens-engine skill, and the lens names them,
// so a skills-only install runs them too and the producer refuses to build without them.
const intakeCheck = fs.existsSync(path.join(dir, "engine", "check-intake.mjs")) ? rd("engine/check-intake.mjs") : null;
const LENS = { lensVersion: spec.lensVersion || "1.0.0", ...(intakeCheck ? { intakeCheck: "engine/check-intake.mjs" } : {}),
  rubric: { id: rubric.id, version: rubric.version, hash: rubric.hash, sampleFields: rubric.sampleFields || {}, releaseBlockers: rubric.releaseBlockers || [], ...(rubric.receiptPolicy ? { receiptPolicy: rubric.receiptPolicy, receiptFields: rubric.receiptFields || [] } : {}), lines: rubric.lines.map((l) => ({ ...(l.receipts ? { receipts: l.receipts } : {}), id: l.id, weight: l.weight, passAt: l.passAt, evidence: l.evidence, name: l.name, level4: l.anchors["4"], level0: l.anchors["0"] })), ...(rubric.profiles ? { profiles: rubric.profiles } : {}) },
  // A rubric line may carry its own conditions and case-row binding; they replace the spec's conditions for that line.
  lines: rubric.lines.some((l) => l.conditions) ? Object.fromEntries(rubric.lines.map((line) => {
    const source = spec.lines[line.id];
    if (!source) throw new Error(`missing lens for ${line.id}`);
    return [line.id, line.conditions ? { ...source, conds: line.conditions, ...(line.rowBinding ? { rowBinding: line.rowBinding } : {}) } : source];
  })) : spec.lines, checks: spec.checks || {}, ...(spec.applicability ? { applicability: spec.applicability } : {}) };
const lens = `// ${man.name} lens ${LENS.lensVersion} for rubric ${rubric.id} v${rubric.version}. ${CREDIT}\n// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)\nimport { cli } from "./lens-kit.mjs";\nexport const LENS = ${JSON.stringify(LENS)};\ncli(LENS, import.meta.url);\n`;
wr("engine/lens.mjs", lens);
const kit = fs.readFileSync(path.join(ROOT, "shared", "lens-kit", "lens-kit.mjs"), "utf8");
wr("engine/lens-kit.mjs", kit);
const teamMemory = fs.readFileSync(path.join(ROOT, "shared", "team-memory", "team-memory.mjs"), "utf8");
wr("engine/team-memory.mjs", teamMemory);
// The kit's pack producer and writer: build a real pack with a producer receipt from an intake folder of owner files.
const writePack = fs.readFileSync(path.join(ROOT, "shared", "lens-kit", "write-pack.mjs"), "utf8");
const buildPack = fs.readFileSync(path.join(ROOT, "shared", "lens-kit", "build-pack.mjs"), "utf8");
wr("engine/write-pack.mjs", writePack);
wr("engine/build-pack.mjs", buildPack);
wr("engine/ENGINE.json", JSON.stringify({ cmd: ["node", "engine/lens.mjs"], meta: ["node", "engine/lens.mjs", "--meta"], build: ["node", "engine/build-pack.mjs"], embed: ["engine/lens-kit.mjs", "engine/lens.mjs", "engine/team-memory.mjs", "engine/write-pack.mjs", "engine/build-pack.mjs", ...(intakeCheck ? ["engine/check-intake.mjs"] : [])] }, null, 1));

const good = rd("fixtures/good-pack.json");
// The sample grade, written into the skill so a skills-only install (no README) can check its engine.
const sample = gradePack(LENS, JSON.parse(good));
wr("fixtures/mutations.json", JSON.stringify(mutations(LENS, JSON.parse(good)), null, 1));
const liveInstructions = "To build a real pack, put your files in an intake folder and run `node engine/build-pack.mjs <intake-folder> --out <pack-folder>`, then grade `<pack-folder>/pack.json`. `node engine/build-pack.mjs --groups` lists the files this template reads. The producer writes the artifact files, their digests and the producer receipt, and it refuses a real pack whose evidence files are missing. If you write a pack by hand instead: set synthetic to false. Store artifact files under the pack directory with relative paths and bare hexadecimal SHA-256 digests. Include producerReceipt with schema game-evidence-v1, producer, profileId, packId, gitSha, liveSha, device, hook and gameplayArtifact (a capture or trace ID). Include artifactsSha256 for the artifact list, profileSha256 for the effective profile and observationsSha256 for the array [metrics, receipts, judgements, populations, openP0], using an empty object for absent collections and zero for an absent openP0. Hash compact UTF-8 JSON with object keys sorted recursively and array order preserved. The human verifies the producer and approves the profile before accepting a real grade.";
// A template whose memory carries its own full audit contract repeats it in every skill, including this one.
// The contract may be split over facts of at most 500 characters; the skill gets it whole.
const contractFact = memory.filter((m) => /^Audit contract v1 \(/.test(m.content)).map((m) => m.content.replace(/^Audit contract v1 \(continued\): /, "")).join(" ") || undefined;
const rules = `> ${CREDIT}\n> ${contractFact ?? `${draftRule} ${branchRule}`}\n\n`;
const fileCount = intakeCheck ? "seven" : "six";
const fence = (lang, text) => `\`\`\`${lang}\n${text.trim()}\n\`\`\`\n\n`;
const sections = engineOrder(["engine/lens-kit.mjs", "engine/lens.mjs", "engine/team-memory.mjs", "engine/write-pack.mjs", "engine/build-pack.mjs", ...(intakeCheck ? ["engine/check-intake.mjs"] : []), "fixtures/good-pack.json"]).map((p) => ({
  path: p,
  text: {
    "engine/lens-kit.mjs": () => `## engine/lens-kit.mjs\n\n${fence("js", kit)}`,
    "engine/lens.mjs": () => `## engine/lens.mjs\n\n${fence("js", lens)}`,
    "engine/team-memory.mjs": () => `## engine/team-memory.mjs\n\n${fence("js", teamMemory)}`,
    "engine/write-pack.mjs": () => `## engine/write-pack.mjs\n\n${fence("js", writePack)}`,
    "engine/build-pack.mjs": () => `## engine/build-pack.mjs\n\n${fence("js", buildPack)}`,
    "engine/check-intake.mjs": () => `## engine/check-intake.mjs\n\nThis template's own intake checks. \`engine/build-pack.mjs\` runs them before it builds, and refuses to build without this file.\n\n${fence("js", intakeCheck)}`,
    "fixtures/good-pack.json": () => `## fixtures/good-pack.json (synthetic)\n\n${fence("json", good)}`,
  }[p](),
}));
const tick = (n) => `\`${n}\``;
const partDescription = (n, count) => `Use before the first grade, together with ${lensSkill}: part ${n} of ${countWord(count)} of the ${man.name} engine files, to write to disk byte for byte if they are not there yet.`;
const first = (all) => `---\nname: ${lensSkill}\ndescription: ${JSON.stringify(lensDescription)}\n---\n\n${rules}# ${man.name}: lens engine\n\nA full copy of the kit already has these ${fileCount} files in \`engine/\` and \`fixtures/\`. Check they are there and do not write them again. If they are not, write them exactly as shown (Node 18+, no dependencies). Run every command from the folder that holds \`engine/\`, starting with \`node engine/lens.mjs fixtures/good-pack.json\`.${all.length > 1 ? ` The files come in ${countWord(all.length)} skills, so each paste stays under ${SKILL_MAX_LABEL}: this one, ${listOf(all.slice(1).map(tick))}. Save all ${countWord(all.length)}. Each file starts with a heading that gives its path.` : ""} \`engine/team-memory.mjs\` is the shared team memory helper described in the getting-started skill; it is the same file in every template.\n\nRun \`node engine/lens.mjs --meta\` for weights, metric fields and required populations. Record skipped captures as NOT_RUN.\n\n${liveInstructions}\n\n## When to stop\n\n${all.length > 1 ? `- A part is missing, or one of the ${fileCount} files is in no part you have: stop, say which, and grade nothing.\n` : ""}- A file cannot be written exactly as shown, or \`node engine/lens.mjs fixtures/good-pack.json\` does not print verdict ${sample.verdict} and grade ${sample.grade} (coverage ${sample.coverage}): stop, say which file, and grade nothing.\n- \`node tests/test-lens-contract.mjs\` or \`node tests/lens-negative-fixtures.mjs\` fails, when you have those files: stop and report the failure. A grade from a broken engine is not a grade.\n- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.\n\n`;
const rest = (n, all) => `---\nname: ${partName(lensSkill, n)}\ndescription: ${JSON.stringify(partDescription(n, all.length))}\n---\n\n${rules}# ${man.name}: lens engine, part ${n} of ${countWord(all.length)}\n\nThis skill carries some of the files for ${tick(lensSkill)}. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are ${listOf(all.filter((x) => x !== partName(lensSkill, n)).map(tick))}. The steps, the stop rules and the first grade are in ${tick(lensSkill)}.\n\n`;
const lensParts = packParts({ base: lensSkill, sections, first, rest });
for (const old of fs.readdirSync(path.join(dir, "skills")).filter((n) => partOf(n) === lensSkill && !lensParts.some((p) => p.name === n))) {
  fs.rmSync(path.join(dir, "skills", old), { recursive: true });
}
for (const part of lensParts) wr(`skills/${part.name}/SKILL.md`, part.content);
const lensPartSkills = lensParts.map((part, i) => ({ name: part.name, description: i === 0 ? lensDescription : partDescription(i + 1, lensParts.length), content: part.content }));
names.splice(names.indexOf(lensSkill) + 1, 0, ...lensPartSkills.slice(1).map((p) => p.name));

// recipe.json from the skills on disk (getting-started first, lens engine last)
const skills = names.map(name => lensPartSkills.find((p) => p.name === name) ?? authored.get(name));
const recipe = { version: 1, visibility: "public", ...(scaffold ? {} : sources), profile, gettingStarted: { skill: man.gettingStarted }, skills, memory, routines, plugins: sources.plugins || [] };
wr("recipe.json", JSON.stringify(recipe, null, 1));

man.skills = skills.map((s) => s.name);
man.routines = routines.map((r) => r.slug);
man.rubric = { path: "RUBRIC.json", id: rubric.id, version: rubric.version, hash: rubric.hash };
wr("template.json", JSON.stringify(man, null, 2));
wr("MEMORY.md", [`# ${man.name}: memory facts`, "", CREDIT, "", "Each bullet is one memory fact. The word in brackets is the kind of fact; you do not need to paste it. In a chat, paste each fact and ask the bot to remember it. A coding tool that is open in the kit's folder can read this file itself.", "", ...memory.map((m) => `- (${m.kind}) ${m.content}\n`)].join("\n"));
console.log(`built ${path.relative(ROOT, dir)}: ${skills.length} skills, rubric ${rubric.id} v${rubric.version} ${rubric.hash.slice(0, 19)}...`);
