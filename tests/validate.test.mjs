// Validator tests: the repo passes, and each broken copy fails for the right reason. Created by @meta_alchemist (https://x.com/meta_alchemist).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const run = (args) => spawnSync(process.execPath, [path.join(ROOT, "scripts", "validate.mjs"), ...args], { encoding: "utf8" });

test("the whole repo validates", () => {
  const r = run([]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /-> PASS/);
});

function brokenCopy(mutate) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  for (const d of ["spec", "scripts", "shared"]) fs.cpSync(path.join(ROOT, d), path.join(tmp, d), { recursive: true });
  const t = path.join(tmp, "templates", "18-bug-desk-triage");
  fs.cpSync(path.join(ROOT, "templates", "18-bug-desk-triage"), t, { recursive: true });
  mutate(t);
  return { tmp, t };
}
const cases = [
  ["invalid YAML description with an unquoted colon", t => {
    const file = path.join(t, "skills/duplicate-report-grouping/SKILL.md");
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/^description: .*$/m, "description: Make a draft: preserve the source"));
  }, /frontmatter name and real description/],
  ["rubric Markdown drift despite a correct hash", t => fs.appendFileSync(path.join(t, "RUBRIC.md"), "Edited anchor"), /RUBRIC.md matches the generated rubric/],
  ["installed routine skips branch and draft rules", t => {
    const file = path.join(t, "recipe.json"), recipe = JSON.parse(fs.readFileSync(file));
    recipe.routines[0].content = "Review the newest pack.";
    fs.writeFileSync(file, JSON.stringify(recipe));
  }, /weekly-grade: installed human handoff/],
  ["tampered rubric weight breaks the hash", (t) => { const p = path.join(t, "RUBRIC.json"), r = JSON.parse(fs.readFileSync(p)); r.lines[0].anchors["4"] += " (edited)"; fs.writeFileSync(p, JSON.stringify(r, null, 2)); }, /rubric hash recomputes/],
  ["missing getting-started skill", (t) => { const p = path.join(t, "recipe.json"), r = JSON.parse(fs.readFileSync(p)); r.gettingStarted.skill = "nope-getting-started"; fs.writeFileSync(p, JSON.stringify(r)); }, /getting-started skill exists/],
  ["an em dash in a skill", (t) => { const p = path.join(t, "skills", "duplicate-report-grouping", "SKILL.md"); fs.appendFileSync(p, "\nA note \u2014 with a dash.\n"); }, /no em or en dashes|SKILL\.md equals recipe content/],
  ["SKILL.md deleted from disk", (t) => fs.rmSync(path.join(t, "skills", "duplicate-report-grouping"), { recursive: true }), /SKILL\.md on disk/],
  ["local path leaked into README", (t) => fs.appendFileSync(path.join(t, "README.md"), "\nSee " + ["", "home", "someone", "game"].join("/") + " for details.\n"), /no local machine paths/],
  ["placeholder skill description", (t) => { const p = path.join(t, "skills", "duplicate-report-grouping", "SKILL.md"); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/^description: .*$/m, 'description: "Workflow skill duplicate-report-grouping"')); }, /frontmatter name and real description/],
  ["engine lens-kit drifts from the shared copy", (t) => fs.appendFileSync(path.join(t, "engine", "lens-kit.mjs"), "\n// drift\n"), /equals shared\/lens-kit/],
  ["HOW-TO-USE without option C", (t) => { const p = path.join(t, "HOW-TO-USE.md"); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/Option C/g, "Option X")); }, /options A, B and C/],
  ["a skill too big for one paste", (t) => fs.appendFileSync(path.join(t, "skills", "duplicate-report-grouping", "SKILL.md"), "\n" + "x".repeat(70000) + "\n"), /duplicate-report-grouping: SKILL\.md fits one paste/],
  ["engine parts out of order", (t) => {
    for (const f of ["recipe.json", "template.json"]) {
      const p = path.join(t, f), j = JSON.parse(fs.readFileSync(p)), list = f === "recipe.json" ? j.skills : j.skills;
      const key = (x) => (typeof x === "string" ? x : x.name);
      const i = list.findIndex((x) => key(x) === "bug-desk-triage-lens-engine-part-2");
      [list[i], list[i + 1]] = [list[i + 1], list[i]];
      fs.writeFileSync(p, JSON.stringify(j, null, 2));
    }
  }, /engine parts follow their engine skill/],
  ["an engine part missing", (t) => {
    const p = path.join(t, "recipe.json"), r = JSON.parse(fs.readFileSync(p));
    r.skills = r.skills.filter((k) => k.name !== "bug-desk-triage-lens-engine-part-2");
    fs.writeFileSync(p, JSON.stringify(r));
  }, /a -lens-engine skill embeds the engine byte for byte/],
  ["a memory fact longer than Grok Bot keeps", (t) => {
    const p = path.join(t, "recipe.json"), r = JSON.parse(fs.readFileSync(p));
    r.memory.push({ kind: "profile", content: "NOTES: " + "a long note. ".repeat(50) });
    fs.writeFileSync(p, JSON.stringify(r));
  }, /every memory fact is at most 500 characters/],
  ["an avatar shape Grok Bot does not accept", (t) => {
    const p = path.join(t, "recipe.json"), r = JSON.parse(fs.readFileSync(p));
    r.profile.avatarShape = "circle";
    fs.writeFileSync(p, JSON.stringify(r));
  }, /recipe\.json matches spec\/recipe\.schema\.json/],
  ["a getting-started skill that does not say what to send first", (t) => {
    const p = path.join(t, "template.json"), m = JSON.parse(fs.readFileSync(p));
    m.firstSend = "a different first thing to send than the skill says";
    fs.writeFileSync(p, JSON.stringify(m));
  }, /getting-started skill says what to send first/],
  ["a live share link that HOW-TO-USE.md does not link", (t) => {
    const p = path.join(t, "HOW-TO-USE.md");
    fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/\]\(https:\/\/x\.ai\/bot\/[^)]+\)/, "](https://x.ai/bot/somethingElse)"));
  }, /Option A links the live Grok Bot listing/],
  ["a live share link status with no link", (t) => { const p = path.join(t, "template.json"), m = JSON.parse(fs.readFileSync(p)); m.install.grokBotShareLink = "pending review"; fs.writeFileSync(p, JSON.stringify(m)); }, /live share link is a Grok Bot link/],
  ["share link with a wrong scheme", (t) => { const p = path.join(t, "template.json"), m = JSON.parse(fs.readFileSync(p)); m.install.grokBotShareLink = "https://example.com/x"; fs.writeFileSync(p, JSON.stringify(m)); }, /template\.json matches/],
];
for (const [name, mutate, expect] of cases) {
  test(`fails on: ${name}`, () => {
    const { tmp, t } = brokenCopy(mutate);
    const r = run(["--root", tmp, t]);
    assert.equal(r.status, 1, `expected failure\n${r.stdout}`);
    assert.match(r.stdout, expect);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
}

test("skill YAML preserves quoted colons and folded or literal multiline text", async () => {
  const { skillHeaders } = await import("../scripts/lib/skill-headers.mjs");
  const header = value => "---\r\nname: demo\r\ndescription: " + value + "\r\n---\r\n";
  const parsed = skillHeaders([header("'A label: it''s valid'"), header('>-\n  first line:\n  second line'), header('|-\n  first\n  second'), header('"unterminated'), header('first\nname: duplicate')]);
  assert.deepEqual(parsed.slice(0, 3).map(f => f.description), ["A label: it's valid", "first line: second line", "first\nsecond"]);
  assert.ok(parsed[3].error && parsed[4].error);
});

test("Node skill frontmatter rejects malformed mappings and preserves scalar content", async () => {
  const { skillHeaders } = await import("../scripts/lib/skill-headers.mjs");
  const header = mapping => "---\nname: sample\n" + mapping + "\n---\n";
  const invalid = ["description: text: nested", "description: 'broken", 'description: "ok" tail',
    "description: value\n'name': duplicate", "description: true", "description: [value]", "description: &value alias"];
  for (const entry of invalid) assert.ok(skillHeaders([header(entry)])[0].error, entry);
  const valid = [
    ["description: https://example.com/path # comment", "https://example.com/path"],
    ["description: 'it''s a label: yes'", "it's a label: yes"],
    ['description: "first: second"', "first: second"],
    ["description: >-\n  first\n  paragraph\n\n  second", "first paragraph\nsecond"],
    ["description: |\n  text: literal # kept", "text: literal # kept\n"],
    ["description: a plain\n  continuation", "a plain continuation"]
  ];
  for (const [input, result] of valid) assert.equal(skillHeaders([header(input)])[0].description, result);
});

test("fails on: a bundled file that is newer than the copy inside the lens-engine skill", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  for (const d of ["spec", "scripts", "shared"]) fs.cpSync(path.join(ROOT, d), path.join(tmp, d), { recursive: true });
  const t = path.join(tmp, "templates", "29-studio-director");
  fs.cpSync(path.join(ROOT, "templates", "29-studio-director"), t, { recursive: true });
  fs.appendFileSync(path.join(t, "tests", "lens-negative-fixtures.mjs"), "\n// drift\n");
  const r = run(["--root", tmp, t]);
  fs.rmSync(tmp, { recursive: true, force: true });
  assert.equal(r.status, 1, `expected failure\n${r.stdout}`);
  assert.match(r.stdout, /bundled files in the engine skills match the files on disk[^\n]*tests\/lens-negative-fixtures\.mjs/);
});

test("fails on: two templates that ship a skill with the same name", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  for (const d of ["spec", "scripts", "shared"]) fs.cpSync(path.join(ROOT, d), path.join(tmp, d), { recursive: true });
  for (const slug of ["01-game-feel", "18-bug-desk-triage"]) fs.cpSync(path.join(ROOT, "templates", slug), path.join(tmp, "templates", slug), { recursive: true });
  // Give Game Feel a skill named like one of Bug Desk's.
  const p = path.join(tmp, "templates", "01-game-feel", "template.json"), m = JSON.parse(fs.readFileSync(p));
  m.skills = [...m.skills, "duplicate-report-grouping"];
  fs.writeFileSync(p, JSON.stringify(m, null, 2));
  const r = run(["--root", tmp]);
  fs.rmSync(tmp, { recursive: true, force: true });
  assert.equal(r.status, 1, `expected failure\n${r.stdout}`);
  assert.match(r.stdout, /skill names are unique across the kit: duplicate-report-grouping \(01-game-feel, 18-bug-desk-triage\)/);
});
