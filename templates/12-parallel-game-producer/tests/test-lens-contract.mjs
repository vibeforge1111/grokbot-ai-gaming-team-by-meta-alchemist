// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { grade, runFixtures } from "../engine/lens-kit.mjs";

const read = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const rubric = JSON.parse(read("RUBRIC.json"));
const recipe = JSON.parse(read("recipe.json"));
const pack = JSON.parse(read("fixtures/good-pack.json"));
// The engine skill comes in parts (<name>-part-2 ...) so each paste stays small; read them together.
const lensBase = recipe.skills.find(skill => skill.name.endsWith("-lens-engine")).name;
const lensSkill = { name: lensBase, content: recipe.skills.filter(skill => skill.name === lensBase || skill.name.startsWith(lensBase + "-part-")).map(skill => skill.content).join("\n") };
for (const file of ["engine/lens-kit.mjs", "engine/lens.mjs", "fixtures/good-pack.json"]) {
  assert.ok(lensSkill.content.includes(read(file)), file);
}
const contract = recipe.memory.find(fact => fact.content.startsWith("Audit contract v1")).content;
for (const installed of [read("MEMORY.md"), read("PROMPTS.md"), ...recipe.routines.map(r => r.content)]) {
  assert.ok(installed.includes(contract));
}
for (const skill of recipe.skills) {
  assert.equal(skill.content, read("skills/" + skill.name + "/SKILL.md"));
  assert.ok(skill.content.includes(contract));
  assert.ok(skill.content.includes("@meta_alchemist"), `credit missing in ${skill.name}`);
  assert.ok(!/[\u2013\u2014]/.test(skill.content), `em/en dash in ${skill.name}`);
  assert.ok(!/\/home\/[a-z]|\/Users\/[A-Za-z]|\/workspace\//.test(skill.content), `local path in ${skill.name}`);
}
for (const doc of ["README.md", "HOW-TO-USE.md", "PROMPTS.md", "MEMORY.md", "RUBRIC.md"]) {
  const txt = read(doc);
  assert.ok(txt.includes("@meta_alchemist"), `credit missing in ${doc}`);
  assert.ok(!/[\u2013\u2014]/.test(txt), `em/en dash in ${doc}`);
  assert.ok(!/\/home\/[a-z]|\/Users\/[A-Za-z]|\/workspace\//.test(txt), `local path in ${doc}`);
}
assert.equal(rubric.hash, LENS.rubric.hash);
assert.deepEqual(rubric.releaseBlockers, LENS.rubric.releaseBlockers);
assert.equal(rubric.receiptPolicy, LENS.rubric.receiptPolicy);
for (const line of rubric.lines) assert.deepEqual(line.conditions, LENS.lines[line.id].conds);
const result = grade(LENS, pack);
assert.equal(result.verdict, "PASS");
assert.equal(result.synthetic, true);
assert.equal(result.grade, 100);
assert.equal(result.coverage, 1);
assert.equal(result.lines.length, 10);
const suite = runFixtures(LENS, pack);
assert.deepEqual(suite.fails, []);
assert.ok(suite.cases >= 30);
console.log(JSON.stringify({status: "PASS", fixtureCases: suite.cases, template: rubric.id}));
