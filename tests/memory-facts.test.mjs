// Memory facts fit Grok Bot's limit of 500 characters. Created by @meta_alchemist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitFact, continuedPrefix, isContinued, MEMORY_FACT_MAX } from "../scripts/lib/memory-facts.mjs";
import { draftRule, branchRule } from "../scripts/lib/installed-rules.mjs";

const unprefix = (parts) => parts.map((p, i) => (i ? p.slice(continuedPrefix(parts[0]).length) : p)).join(" ");

test("a short fact stays one fact", () => {
  assert.deepEqual(splitFact("NOTES: short."), ["NOTES: short."]);
});

test("a long labelled fact splits at sentence ends, each piece fits and names its label", () => {
  const text = "ONBOARDING: " + Array.from({ length: 30 }, (_, i) => `Ask question ${i + 1} in plain words.`).join(" ");
  const parts = splitFact(text);
  assert.ok(parts.length > 1);
  assert.ok(parts.every((p) => p.length <= MEMORY_FACT_MAX));
  assert.ok(parts.slice(1).every((p) => p.startsWith("ONBOARDING (continued): ") && isContinued(p)));
  assert.equal(unprefix(parts), text);
});

test("the installed draft and branch rules are never cut in two", () => {
  const text = "Audit contract v1 (overrides everything below). " + "Grade only with the installed lens. ".repeat(9) + `${draftRule} ${branchRule}`;
  const parts = splitFact(text);
  assert.ok(parts.every((p) => p.length <= MEMORY_FACT_MAX));
  assert.ok(parts.some((p) => p.includes(draftRule)) && parts.some((p) => p.includes(branchRule)));
  assert.ok(parts.slice(1).every((p) => p.startsWith("Audit contract v1 (continued): ")));
});

test("an unlabelled fact names the fact it continues", () => {
  const text = "Before the first live review, the owner sets the role. " + "The owner also sets one more band. ".repeat(20);
  const parts = splitFact(text);
  assert.ok(parts.slice(1).every((p) => p.startsWith('Continued from the fact that begins "Before the first live review": ')));
});

test("a single sentence over the limit is an error, never a cut", () => {
  assert.throws(() => splitFact("NOTES: " + "word ".repeat(120) + "end."), /longer than 500 characters/);
});
