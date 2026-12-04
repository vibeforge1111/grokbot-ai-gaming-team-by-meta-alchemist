// Engine skills carry files byte for byte, so a chat-only install can write the grader to disk. Each SKILL.md must
// also fit one paste into a chat, so an engine skill over SKILL_MAX_BYTES is split into parts: the first keeps the
// skill's name, the others are <name>-part-2, <name>-part-3 and so on. A file is never cut in two.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.

export const SKILL_MAX_BYTES = 64000;
export const SKILL_MAX_LABEL = "64 KB";

// Files every template shares, word for word. They go last so each skill's first part carries its own files.
export const SHARED_ENGINE_FILES = ["engine/lens-kit.mjs", "engine/team-memory.mjs", "engine/write-pack.mjs", "engine/build-pack.mjs"];

export const partName = (base, n) => (n === 1 ? base : `${base}-part-${n}`);
export const partNumber = (base, name) => (name === base ? 1 : Number((new RegExp(`^${base}-part-(\\d+)$`).exec(name) || [])[1]) || 0);
// The engine skill a part belongs to, or null when the name is not a part.
export const partOf = (name) => (/^(.+)-part-\d+$/.exec(name) || [])[1] || null;
export const bytes = (s) => Buffer.byteLength(s, "utf8");

// Template files first, shared kit files after, each group in its given order.
export function engineOrder(paths) {
  return [...paths.filter((p) => !SHARED_ENGINE_FILES.includes(p)), ...paths.filter((p) => SHARED_ENGINE_FILES.includes(p))];
}

// 3 -> "three", for counts in prose.
export const countWord = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] ?? String(n);

// "a", "a and b", "a, b and c"
export function listOf(items) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// sections: [{ path, text }], one markdown block per file, in the order to pack them.
// first(names): the first skill's text before its files. rest(n, names): part n's text before its files.
// Both receive every part's name, so the first part can list them all.
// Returns [{ name, content, paths }] with every content at most max bytes. Throws when one file cannot fit.
export function packParts({ base, sections, first, rest, max = SKILL_MAX_BYTES }) {
  const margin = 512;
  let count = 1;
  for (let round = 0; round < 12; round++) {
    const names = Array.from({ length: count }, (_, i) => partName(base, i + 1));
    const head = (i) => (i === 0 ? first(names) : rest(i + 1, names));
    const parts = [];
    for (const section of sections) {
      const size = bytes(section.text);
      let target = parts.find((p) => p.size + size <= max - margin);
      if (!target) {
        const h = head(parts.length);
        if (bytes(h) + size > max - margin) throw new Error(`${base}: ${section.path} (${size} bytes) cannot fit in one skill of at most ${max} bytes`);
        target = { head: h, size: bytes(h), sections: [] };
        parts.push(target);
      }
      target.sections.push(section);
      target.size += size;
    }
    if (!parts.length) parts.push({ head: head(0), size: bytes(head(0)), sections: [] });
    if (parts.length !== count) { count = parts.length; continue; }
    const out = parts.map((p, i) => {
      const text = head(i) + p.sections.map((s) => s.text).join("");
      return { name: names[i], content: text.trimEnd() + "\n", paths: p.sections.map((s) => s.path) };
    });
    const over = out.find((p) => bytes(p.content) > max);
    if (over) throw new Error(`${over.name}: ${bytes(over.content)} bytes is over ${max}`);
    return out;
  }
  throw new Error(`${base}: the parts did not settle`);
}
