// Every count a reader sees must agree with the manifests. Created by @meta_alchemist (https://x.com/meta_alchemist).
// The one source is scripts/lib/counts.mjs (each template.json "status"). This test reads every public doc, finds each
// number that sits next to "templates", "bots", "shipping" or "previews", decides which count it means from the words
// around it, and fails when the number is wrong or when it cannot tell which count is meant.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kitCounts, templateManifests } from "../scripts/lib/counts.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORDS = { four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30 };
const NUM = `(\\d+|${Object.keys(WORDS).join("|")})`;
const value = (s) => /^\d+$/.test(s) ? Number(s) : WORDS[s.toLowerCase()];

// Public docs: the root pages, docs, guides, package.json and each template's human-facing pages.
// Changelogs count only their [Unreleased] part; released entries are history and keep the numbers of their day.
function publicDocs() {
  const out = [];
  const add = (rel) => { if (fs.existsSync(path.join(ROOT, rel))) out.push(rel); };
  for (const f of fs.readdirSync(ROOT)) if (f.endsWith(".md")) add(f);
  add("package.json");
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
      const p = path.posix.join(rel, e.name);
      if (e.isDirectory()) walk(p); else if (e.name.endsWith(".md")) add(p);
    }
  };
  walk("docs"); walk("guides");
  for (const base of ["templates", "starter"]) {
    for (const t of fs.readdirSync(path.join(ROOT, base))) {
      for (const f of ["README.md", "HOW-TO-USE.md", "PROMPTS.md"]) add(path.posix.join(base, t, f));
    }
  }
  return out;
}

function current(rel) {
  const text = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (!/CHANGELOG\.md$/.test(rel)) return text;
  const released = text.search(/^## \[\d/m);
  return released < 0 ? text : text.slice(0, released);
}

// Which count a mention means, from the words right before and right after the number. First match wins.
// A rule with want null marks words that are not a count (a list of template numbers).
const c = kitCounts(ROOT);
const RULES = [
  [/\d\d, (?:and )?$/, /^ are previews/, null, "template numbers, not a count"],
  [/next $/i, /^ starter bots/i, c.starter - 1, "starter bots after the first"],
  [/$/, /^ of the (?:shipping|preview)/i, null, "a part of a group, not a count"],
  [/team is now $/i, /^ bots\b/i, c.starter, "starter team"],
  [/Start with (?:the )?$/i, /^(?: bots| templates)?,? in this order/i, c.starter, "starter team"],
  [/$/, /^ (?:shipping starter |starter )bots|^ bot starter team|^ shipping bots, in order|^ bots in \[Get started/i, c.starter, "starter team"],
  [/other $/i, /^ shipping/i, c.otherShipping, "shipping bots outside the starter team"],
  [/$/, /^ (?:shipping|ready)\b/i, c.shipping, "shipping"],
  [/$/, /^ (?:previews?\b|preview templates|bots are in this release as previews)/i, c.preview, "previews"],
  [/$/, /^ (?:AI game-dev |game-dev )?(?:templates|bots)\b/i, c.total, "all templates"],
];
const place = (before, after) => RULES.find(([b, a]) => b.test(before) && a.test(after));

// Numbers that sit after their noun, in the count tables and headings.
const FIXED = [
  [/\| Ready \(shipping\) \| (\d+) \|/, c.shipping], [/\| Preview \| (\d+) \|/, c.preview], [/\| Total \| (\d+) \|/, c.total],
  [/## Shipping templates \((\d+)\)/, c.shipping], [/## Preview templates \((\d+),/, c.preview], [/need all (\d+)\b/, c.total],
];

const FIND = new RegExp(`(?<![.\\d])\\b${NUM}\\s+(?:[A-Za-z-]+\\s+){0,2}?(?:templates|bots|previews?|shipping|helpers?)\\b`, "gi");

test("every count in the public docs matches the template manifests", () => {
  assert.equal(c.total, c.shipping + c.preview, "every template is shipping or preview");
  const wrong = [], unknown = [];
  let seen = 0;
  for (const rel of publicDocs()) {
    const text = current(rel);
    for (const m of text.matchAll(FIND)) {
      const end = m.index + m[1].length;
      const before = text.slice(Math.max(0, m.index - 40), m.index).replace(/\s+/g, " ");
      const after = text.slice(end, end + 60).replace(/\s+/g, " ");
      const rule = place(before, after);
      const line = text.slice(0, m.index).split("\n").length;
      if (!rule) { unknown.push(`${rel}:${line}: "${m[0]}"`); continue; }
      if (rule[2] === null) continue;
      seen++;
      if (value(m[1]) !== rule[2]) wrong.push(`${rel}:${line}: "${m[0]}" says ${value(m[1])}, ${rule[3]} is ${rule[2]}`);
    }
    for (const [re, want] of FIXED) {
      for (const m of text.matchAll(new RegExp(re.source, "g"))) {
        seen++;
        if (Number(m[1]) !== want) wrong.push(`${rel}: "${m[0]}" should say ${want}`);
      }
    }
  }
  assert.deepEqual(unknown, [], "a count this test cannot place: reword it or add a rule to tests/counts.test.mjs");
  assert.deepEqual(wrong, []);
  assert.ok(seen >= 15, `expected the counts in many places, found ${seen}`);
});

// A "(preview)" label next to a template number, and the sentence that lists the previews, follow the manifests.
test("preview labels and preview lists in the docs match each template's status", () => {
  const status = Object.fromEntries(templateManifests(ROOT).map((m) => [m.slug.slice(0, 2), m.status]));
  const previews = Object.keys(status).filter((n) => status[n] === "preview").sort();
  const wrong = [];
  for (const rel of publicDocs()) {
    const text = current(rel);
    for (const m of text.matchAll(/\b(\d{2})\b(?:(?!\b\d{2}\b)[^\n|"])*?\(preview\)/g)) {
      if (status[m[1]] !== "preview") wrong.push(`${rel}: ${m[1]} is labelled preview but is ${status[m[1]]}`);
    }
    for (const m of text.matchAll(/Templates ((?:\d{2}, )+and \d{2}) are previews/g)) {
      const listed = m[1].match(/\d{2}/g).sort();
      if (JSON.stringify(listed) !== JSON.stringify(previews)) wrong.push(`${rel}: lists ${listed.join(" ")} as previews, the manifests say ${previews.join(" ")}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test("retired counts and names are gone from the public docs", () => {
  const retired = [/four helpers/i, /\bfour bots\b/i, /\b15 templates\b/i, /\b17 shipping\b/i, /\b6 previews\b/i, /plus 8 previews/i, /\b26 templates\b/i];
  const hits = [];
  for (const rel of publicDocs()) {
    const text = current(rel);
    for (const re of retired) if (re.test(text)) hits.push(`${rel}: ${re}`);
  }
  assert.deepEqual(hits, []);
});

test("the count checker places each kind of count and refuses one it cannot place", () => {
  const kind = (before, after) => place(before, after)?.[2];
  assert.equal(kind("The kit has ", " shipping templates"), c.shipping);
  assert.equal(kind("and ", " previews."), c.preview);
  assert.equal(kind("add the next ", " starter bots"), c.starter - 1);
  assert.equal(kind("The other ", " shipping bots."), c.otherShipping);
  assert.equal(kind("A team of ", " AI game-dev bots."), c.total);
  assert.equal(kind("02, 04, 16, 29, and ", " are previews."), null);
  assert.equal(kind("we keep ", " lovely helpers"), undefined);
});
