// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Local support drafts. A case carries an opaque reference and an enumerated topic.
import { createHash } from "node:crypto";

const messages = Object.freeze({
  support: "Please describe the affected feature and the build you used. Leave out personal information.",
  purchase: "A reviewer can check the purchase using the receipt reference in the private support system.",
  moderation: "Review the reported conduct against the community rules and record the relevant rule.",
  safety: "Prioritize human review and use the safety procedure configured for this community.",
});

const ROUTE_BY_TOPIC = Object.freeze({
  support: "18",
  purchase: "24",
  moderation: "18",
  safety: "18",
});

// Approved KB snippets must also be suitable for reuse in a public-facing draft. Refused: links (with or without
// a scheme), invite links, email addresses, handles, phone numbers, long numeric ids, payout addresses and secret words.
const SENSITIVE = [
  /0x[0-9a-f]{40}/i, /\bbc1[a-z0-9]{20,}\b/i, /\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/,
  /\b\d{17,20}\b/, /https?:\/\//i, /\bwww\.[a-z0-9-]+\.[a-z]{2,}/i,
  /\b(?:[a-z0-9-]+\.)+(?:com|net|org|gg|io|me|ly|co|app|xyz|link|dev|tv|fun|games?)\b(?:\/\S*)?/i,
  /[\w.+-]+@[\w.-]+\.\w+/, /(?<![\w.])@[A-Za-z0-9_]{2,}/,
  /\b(?:password|private key|seed phrase|api key)\b/i,
];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/;
export function containsSensitive(text) {
  if (typeof text !== "string" || !text.trim() || ISO_DATE.test(text.trim())) return false;
  if (SENSITIVE.some((pattern) => pattern.test(text))) return true;
  // A phone number: a run of digits and separators with at least eight digits (ignoring embedded ISO dates).
  const withoutDates = text.replace(/\b\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?\b/g, "");
  return (withoutDates.match(/\+?\d[\d\s().-]{6,}\d/g) || []).some((run) => run.replace(/\D/g, "").length >= 8);
}
export function revision(entry) {
  if (!entry || ![entry.question, entry.answer, entry.source].every(value => typeof value === "string" && value.trim())) return null;
  if ([entry.question, entry.answer, entry.source].some(containsSensitive)) return null;
  return createHash("sha256").update(JSON.stringify([entry.question, entry.answer, entry.source])).digest("hex");
}

export function draft({ caseRef, topic }, entry, approvedRevisions = [], { paused = false } = {}) {
  if (paused) return null;
  if (!/^case-[a-z0-9]{1,12}$/.test(caseRef) || !Object.hasOwn(messages, topic)) throw new Error("Invalid case reference or topic");
  const key = revision(entry);
  const approved = topic === "support" && key && approvedRevisions.includes(key);
  return Object.freeze({
    status: "LOCAL_DRAFT", caseRef, topic, needsHuman: true,
    text: approved ? entry.answer : messages[topic], knowledgeRevision: approved ? key : null,
  });
}

export function digest(drafts) {
  const counts = {};
  for (const item of drafts) {
    if (item?.status === "LOCAL_DRAFT" && Object.hasOwn(messages, item.topic)) counts[item.topic] = (counts[item.topic] || 0) + 1;
  }
  return { status: "LOCAL_DRAFT", counts };
}

// Wrap local drafts into a team artifact matching spec/artifacts/support-case-draft.schema.json.
// Conduct moderation defaults to 18 (human triage); pass cheatReport: true on a moderation draft to route it to 15 Server Fairness.
export function toTeamArtifact(drafts, { producerVersion = "1.4.0", synthetic = false, build = null } = {}) {
  const items = (Array.isArray(drafts) ? drafts : [])
    .filter((item) => item && item.status === "LOCAL_DRAFT" && Object.hasOwn(messages, item.topic) && /^case-[a-z0-9]{1,12}$/.test(item.caseRef || ""))
    .map((item) => ({
      caseRef: item.caseRef,
      topic: item.topic,
      status: "draft",
      routeTo: item.topic === "moderation" && item.cheatReport === true ? "15" : ROUTE_BY_TOPIC[item.topic],
      ...(typeof item.subject === "string" && /^sub_[a-f0-9]{32}$/.test(item.subject) ? { subject: item.subject } : {}),
    }));
  return {
    artifact: "support-case-draft",
    version: "1.0.0",
    producer: { id: "gbf-23-support-moderation-desk", version: producerVersion },
    createdAt: new Date().toISOString(),
    synthetic: synthetic === true,
    ...(build && typeof build === "object" ? { build } : {}),
    items,
  };
}
