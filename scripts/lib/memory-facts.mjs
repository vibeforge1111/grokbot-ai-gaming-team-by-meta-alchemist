// Memory facts and their size limit. Created by @meta_alchemist.
// Grok Bot keeps a memory fact of at most 500 characters and refuses a longer one, so every fact in the kit fits.
// A longer text is split into facts at sentence ends; each later fact names the fact it continues.
import { draftRule, branchRule } from "./installed-rules.mjs";

export const MEMORY_FACT_MAX = 500;

// The label of a fact such as "ONBOARDING: ..." or "AUDIT CONTRACT V1. ...", or null.
const LABEL = /^([A-Z][A-Z0-9 ]*[A-Z0-9])(?: \(continued\))?[:.] /;
const CONTRACT = /^Audit contract v1 \(/;

// The prefix that opens each later fact of a split text.
export function continuedPrefix(content) {
  if (CONTRACT.test(content)) return "Audit contract v1 (continued): ";
  const label = LABEL.exec(content);
  if (label) return `${label[1]} (continued): `;
  const words = content.split(/\s+/).slice(0, 5).join(" ").replace(/[.,;:]+$/, "");
  return `Continued from the fact that begins "${words}": `;
}

// Sentences, with the installed draft and branch rules kept whole.
function sentences(text) {
  const keep = [draftRule, branchRule];
  let masked = text;
  keep.forEach((rule, i) => { masked = masked.split(rule).join(`\u0000${i}\u0000`); });
  return masked.split(/(?<=[.!?])\s+(?=[A-Z`"(\u0000])/).map((s) => s.replace(/\u0000(\d)\u0000/g, (_, i) => keep[Number(i)]));
}

// Splits one fact's text into facts of at most `max` characters. A sentence longer than that is an error:
// rewrite it as shorter sentences in the source.
export function splitFact(content, max = MEMORY_FACT_MAX) {
  if (content.length <= max) return [content];
  const prefix = continuedPrefix(content);
  const tooLong = (s) => new Error(`a sentence is longer than ${max} characters once prefixed: ${s.slice(0, 80)}...`);
  const out = [];
  let cur = "";
  for (const s of sentences(content)) {
    const next = cur ? `${cur} ${s}` : s;
    if (next.length <= max) { cur = next; continue; }
    if (!cur) throw tooLong(s);
    out.push(cur);
    cur = prefix + s;
    if (cur.length > max) throw tooLong(s);
  }
  out.push(cur);
  return out;
}

// True when a fact continues an earlier one (it starts with a prefix from continuedPrefix).
export const isContinued = (content) => /^(?:[A-Z][A-Z0-9 ]*[A-Z0-9]|Audit contract v1) \(continued\): |^Continued from the fact that begins "/.test(content);
