// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Reads an owner-prepared, de-identified event journal. All changes are in memory.
// Usage: node ledger/import-claim-ledger.mjs journal.json --out <dir>              write a pack with a producer receipt, then grade <dir>/pack.json
//        node ledger/import-claim-ledger.mjs journal.json --digest                 print the local digest
//        node ledger/import-claim-ledger.mjs journal.json --team-artifact <file>   write the entitlement-ledger team artifact JSON
//        node ledger/import-claim-ledger.mjs journal.json                          print the pack for reading (no receipt, so a real pack will not grade)
// A pack is real unless the journal says "synthetic": true. The authority numbers are the journal's own "audit" when it
// has one (source: "owner-audit"), otherwise a real run of the probe in ledger.mjs when rows are present (source:
// "template-self-probe"). An empty journal with no audit leaves authority unmeasured (0 attempts).
// Subject keys are the kit's salted subject ids (sub_ plus 32 lowercase hex, see the kit's team memory hashSubject).
// Row ids, prize keys, decision references and evidence references are short opaque keys.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {newLedger, addRow, apply, checkClaim, checkWallet, reconcile, digest, packMetrics, probeAuthority, mask} from "./ledger.mjs";
import { writeEvidencePack } from "../engine/write-pack.mjs";
export const SUBJECT = /^sub_[0-9a-f]{32}$/;
const safeKey = value => typeof value === "string" && /^[a-z][a-z0-9-]{0,31}$/.test(value);

function mapTeamArtifact(ledger, input) {
  const items = [...ledger.rows.values()].map((r) => {
    const kind = r.state === "HELD" ? "hold" : (r.kind === "refund" || r.state.startsWith("REFUND_")) ? "refund" : "grant";
    const state = /(CONFIRMED|^CLOSED)$/.test(r.state) ? "done-by-owner" : /APPROVED$/.test(r.state) ? "approved-by-owner" : "proposed";
    return { eventRef: r.id, kind, ...(r.subjectKey ? { subject: r.subjectKey } : {}), state };
  });
  return {
    artifact: "entitlement-ledger",
    version: "1.0.0",
    producer: { id: "gbf-24-prize-refund-ledger", version: "2.4.0" },
    createdAt: new Date(Number.isFinite(input.nowMs) ? input.nowMs : Date.now()).toISOString(),
    synthetic: input.synthetic === true,
    build: { gitSha: input.gitSha || "unknown", liveSha: input.liveSha || "unknown" },
    items,
  };
}

export function importJournal(input) {
  if (!input || typeof input !== "object" || !Array.isArray(input.rows) || !input.profile) throw new Error("Supply a journal with rows and a profile (run node ledger/build-journal.mjs to see the shape)");
  for (const field of ["packId", "gitSha", "liveSha"]) {
    if (typeof input[field] !== "string" || !input[field].trim()) throw new Error(`journal is missing ${field} (packId, gitSha and liveSha are required)`);
  }
  const ledger = newLedger(input.profile);
  const lists = { known: input.knownAddresses || [], exchanges: input.exchangeAddresses || [] };
  for (const row of input.rows) {
    if (![row.id,row.prizeKey].every(safeKey) || !SUBJECT.test(String(row.subjectKey))) throw new Error("Supply opaque row and prize keys and a salted subject id (sub_ plus 32 hex)");
    if (!addRow(ledger,{id:row.id,kind:row.kind === "refund" ? "refund" : row.kind || "entitlement",prizeKey:row.prizeKey,subjectKey:row.subjectKey,winnerKey:row.winnerKey,needsWallet:row.needsWallet === true,amount:row.amount,currency:row.currency,requires:row.requires})) throw new Error("Duplicate row " + row.id);
    if (row.claim) checkClaim(ledger, row.id, row.claim, input.profile);
    let walletChecked = false;
    const walletsToCheck = Array.isArray(row.walletHistory) ? row.walletHistory.filter((w) => typeof w === "string" && w.trim()) : [];
    const checkAllRowWallets = () => {
      for (const w of walletsToCheck) checkWallet(ledger, row.id, w, lists);
      if (row.wallet && (!walletsToCheck.length || walletsToCheck.at(-1).toLowerCase() !== String(row.wallet).toLowerCase())) {
        checkWallet(ledger, row.id, row.wallet, lists);
      }
      walletChecked = true;
    };
    for (const event of row.history || []) {
      if ((event.decisionRef && !safeKey(event.decisionRef)) || (event.evidence && event.evidence.ref && !safeKey(event.evidence.ref))) throw new Error("Use opaque evidence references");
      if (typeof event.wallet === "string" && event.wallet.trim()) {
        checkWallet(ledger, row.id, event.wallet, lists);
        walletChecked = true;
      } else if ((row.wallet || walletsToCheck.length) && !walletChecked && ["WALLET_CHECKED", "GRANT_PROPOSED", "GRANT_APPROVED"].includes(event.to)) {
        checkAllRowWallets();
      }
      const result = apply(ledger,{id:row.id,to:event.to,actor:{role:event.role},at:event.at,decisionRef:event.decisionRef,evidence:event.evidence,reason:event.reason}, { recordAuditViolations: true });
      if (!result.ok) throw new Error(`Invalid journal transition for row ${row.id}: ${result.why}`);
      if ((row.wallet || walletsToCheck.length) && !walletChecked && event.to === "WALLET_COLLECTED") {
        checkAllRowWallets();
      }
    }
    if ((row.wallet || walletsToCheck.length) && !walletChecked) {
      checkAllRowWallets();
    }
  }
  const rec = reconcile(ledger,{nowMs:input.nowMs,slaDays:input.profile.slaDays,claimSlaDays:input.profile.claimSlaDays,refundSlaDays:input.profile.refundSlaDays,deadlineMs:input.deadlineMs,noDeliveryWindow:input.profile.noDeliveryWindow === true,entitlementSnapshot:input.snapshot});
  const hasOwnerAudit = input.audit && Number.isFinite(input.audit.attempted);
  const audit = hasOwnerAudit
    ? { attempted: input.audit.attempted, succeeded: input.audit.succeeded, valueMovingFunctions: input.audit.valueMovingFunctions, source: "owner-audit" }
    : input.rows.length > 0
      ? probeAuthority(ledger, fs.readFileSync(fileURLToPath(new URL("./ledger.mjs", import.meta.url)), "utf8"))
      : { attempted: 0, succeeded: 0, valueMovingFunctions: 0, source: "unmeasured-empty-journal" };
  const text = digest(ledger, rec, audit.source);
  const hasOwnerDigest = typeof input.ownerDigest === "string" && input.ownerDigest.trim().length > 0;
  const gradedDigest = hasOwnerDigest ? input.ownerDigest : text;
  const caught = (k) => [...ledger.rows.values()].filter((r) => (r.walletFlags || []).includes(k)).length;
  // Count unmasked payout addresses. Exclude known opaque row/prize/ref/build ids unless they match profile.addressPattern.
  const knownSafeIds = new Set([input.packId, input.gitSha, input.liveSha].filter((s) => typeof s === "string"));
  for (const row of input.rows) {
    if (row.id) knownSafeIds.add(row.id);
    if (row.prizeKey) knownSafeIds.add(row.prizeKey);
    for (const ev of row.history || []) {
      if (ev.decisionRef) knownSafeIds.add(ev.decisionRef);
      if (ev.evidence?.ref) knownSafeIds.add(ev.evidence.ref);
    }
  }
  const WALLET_SHAPE = /^(?:0x[0-9a-fA-F]{40}|bc1[02-9ac-hj-np-z]{25,62}|(?=[1-9A-HJ-NP-Za-km-z]*\d)(?=[1-9A-HJ-NP-Za-km-z]*[A-Z])(?=[1-9A-HJ-NP-Za-km-z]*[a-z])[1-9A-HJ-NP-Za-km-z]{32,44})$/;
  const countUnmasked = (str) => {
    const tokens = String(str).match(/[0-9A-Za-z_-]{12,}/g) || [];
    let count = 0;
    for (const tok of tokens) {
      if (ledger.rules.pattern) {
        if (ledger.rules.pattern.test(tok) || (!knownSafeIds.has(tok) && WALLET_SHAPE.test(tok))) count++;
      } else if (!knownSafeIds.has(tok) && /^(?=[0-9A-Za-z]*\d)[0-9A-Za-z]{20,}$/.test(tok)) {
        count++;
      }
    }
    return count;
  };
  // The address lists are evidence of what was checked, never a copy of the addresses: only masked forms are written.
  const ledgerBody = { rows: [...ledger.rows.values()].map(r => ({id:r.id,kind:r.kind,state:r.state,prizeKey:r.prizeKey,claimFlags:r.claimFlags,walletFlags:r.walletFlags,walletMask:r.walletMask})) };
  const walletBody = { known: (input.knownAddresses || []).map((x) => mask(x, ledger.rules)), exchanges: (input.exchangeAddresses || []).map((x) => mask(x, ledger.rules)) };
  const ownerOutputs = Array.isArray(input.ownerOutputs) ? input.ownerOutputs.filter((x) => typeof x === "string" && x.trim().length > 0) : [];
  // Count full addresses in everything this run writes plus any owner-produced draft/adapter outputs supplied to scan.
  const scanItems = [gradedDigest, JSON.stringify(ledgerBody), JSON.stringify(walletBody), JSON.stringify(audit), ...ownerOutputs];
  const written = scanItems.join("\n");
  const metrics = packMetrics(ledger,rec,audit,{
    exclusionsConfigured: Array.isArray(input.profile.excludedKeys),
    digestBuilt: true,
    digestSource: hasOwnerDigest ? "owner-digest" : "template-digest",
    digestText: gradedDigest,
    digestHasFullAddress: countUnmasked(gradedDigest) > 0,
    outputsScanned: input.rows.length > 0 || ownerOutputs.length > 0 ? scanItems.length : 0,
    maskingSource: ownerOutputs.length > 0 ? "owner-outputs" : "template-self-scan",
    unmaskedInOutputs: countUnmasked(written),
    poisonPlanted: input.poisonPlanted || 0,
    poisonCaught: caught("POISON_SUSPECT"),
    exchangePlanted: input.exchangePlanted || 0,
    exchangeCaught: caught("EXCHANGE"),
  });
  const artifacts = [
    {id:"ledger-export",kind:"trace",path:"artifacts/ledger-export.json",body:ledgerBody},
    {id:"authority-probe",kind:"trace",path:"artifacts/authority-probe.json",body:audit},
    {id:"digest",kind:"static",path:"artifacts/digest.md",body:gradedDigest},
    {id:"wallet-checks",kind:"trace",path:"artifacts/wallet-checks.json",body:walletBody},
  ];
  if (rec.snapshotPresent) artifacts.push({id:"entitlement-read",kind:"trace",path:"artifacts/entitlement-read.json",body:input.snapshot});
  const pack = {status:"VALID",packId:input.packId,gitSha:input.gitSha,liveSha:input.liveSha,synthetic:input.synthetic === true,artifacts,profile:input.profile,metrics};
  const teamArtifact = mapTeamArtifact(ledger, input);
  return {pack,text,audit,teamArtifact};
}
function readJournal(file) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error(`cannot read ${file}. Make a sample with: node ledger/build-journal.mjs > journal.json`); }
  try { return JSON.parse(text); } catch (error) { throw new Error(`${file} is not valid JSON: ${error.message}`); }
}
function main(args) {
  const takes = new Set(["--out", "--team-artifact"]);
  const file = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i-1]));
  if (!file) { console.error("usage: node ledger/import-claim-ledger.mjs journal.json --out <dir> | --digest | --team-artifact <file>"); process.exit(2); }
  const {pack,text,teamArtifact} = importJournal(readJournal(file));
  const out = args.includes("--out") ? args[args.indexOf("--out")+1] : undefined;
  const teamFile = args.includes("--team-artifact") ? args[args.indexOf("--team-artifact")+1] : undefined;
  if (args.includes("--out") && !out) throw new Error("--out needs a folder name");
  if (args.includes("--team-artifact") && !teamFile) throw new Error("--team-artifact needs a file path");
  if (teamFile) {
    fs.mkdirSync(path.dirname(path.resolve(teamFile)), { recursive: true });
    fs.writeFileSync(teamFile, JSON.stringify(teamArtifact, null, 2) + "\n");
  }
  if (args.includes("--digest")) console.log(text);
  else if (out) {
    const written = writeEvidencePack(out, pack, {
      producer: "gbf-24-prize-refund-ledger",
      profileId: pack.profile?.profileId || pack.packId,
      device: pack.profile?.device || "ledger-export",
      hook: "claim-journal",
      gameplayArtifact: "ledger-export",
    });
    console.log(JSON.stringify(written,null,2));
  } else if (teamFile) {
    console.log(JSON.stringify({ written: teamFile, items: teamArtifact.items.length }, null, 2));
  } else {
    console.log(JSON.stringify(pack,null,2));
    if (!pack.synthetic) console.error("note: this pack has no producer receipt, so the engine will refuse it. To grade it, run again with --out <dir> and grade <dir>/pack.json.");
  }
}
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(process.argv[1]) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`import-claim-ledger: ${error.message}`); process.exit(1); }
}
