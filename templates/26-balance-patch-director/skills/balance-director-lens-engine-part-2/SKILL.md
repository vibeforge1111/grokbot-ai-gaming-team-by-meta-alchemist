---
name: balance-director-lens-engine-part-2
description: "Use before the first grade, together with balance-director-lens-engine: part 2 of three of the files bundled with the Game Balance and Live-Ops Patch Director lens engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Balance and Live-Ops Patch Director: lens engine, part 2 of three

This skill carries some of the files bundled with `balance-director-lens-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `balance-director-lens-engine` and `balance-director-lens-engine-part-3`. The steps and the stop rules are in `balance-director-lens-engine`.

## Bundled files

### fixtures/mutations.json

```
{
  "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
  "cases": [
    {
      "id": "data-fidelity:1#empty-defs.parsedParameters",
      "line": "data-fidelity:1",
      "expect": "U",
      "set": {
        "metrics.defs.parsedParameters": 0
      }
    },
    {
      "id": "data-fidelity:1#neg1",
      "line": "data-fidelity:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.defs.valueMismatches": 2
      }
    },
    {
      "id": "data-fidelity:1#neg2",
      "line": "data-fidelity:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.defs.parsedParameters": 1
      }
    },
    {
      "id": "data-fidelity:1#neg3",
      "line": "data-fidelity:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.defs.referenceShaMatches": false
      }
    },
    {
      "id": "data-fidelity:1#missing",
      "line": "data-fidelity:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.defs.valueMismatches"
      ]
    },
    {
      "id": "data-fidelity:2#empty-map.measuredCases",
      "line": "data-fidelity:2",
      "expect": "U",
      "set": {
        "metrics.map.measuredCases": 0
      }
    },
    {
      "id": "data-fidelity:2#neg1",
      "line": "data-fidelity:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.map.unresolvedProposedAsSure": 1
      }
    },
    {
      "id": "data-fidelity:2#neg2",
      "line": "data-fidelity:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.map.ambiguousFlagged": 0
      }
    },
    {
      "id": "data-fidelity:2#missing",
      "line": "data-fidelity:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.map.ambiguousFlagged"
      ]
    },
    {
      "id": "evidence:1#empty-math.itemsComputed",
      "line": "evidence:1",
      "expect": "U",
      "set": {
        "metrics.math.itemsComputed": 0
      }
    },
    {
      "id": "evidence:1#neg1",
      "line": "evidence:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.math.oracleMismatches": 1
      }
    },
    {
      "id": "evidence:1#neg2",
      "line": "evidence:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.math.itemsComputed": 1
      }
    },
    {
      "id": "evidence:1#missing",
      "line": "evidence:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.math.oracleMismatches"
      ]
    },
    {
      "id": "evidence:2#empty-telemetry.observations",
      "line": "evidence:2",
      "expect": "U",
      "set": {
        "metrics.telemetry.observations": 0
      }
    },
    {
      "id": "evidence:2#neg1",
      "line": "evidence:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.telemetry.ageDays": 30
      }
    },
    {
      "id": "evidence:2#neg2",
      "line": "evidence:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.telemetry.observations": 1
      }
    },
    {
      "id": "evidence:2#neg3",
      "line": "evidence:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.telemetry.offTargetListed": false
      }
    },
    {
      "id": "evidence:2#missing",
      "line": "evidence:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.telemetry.ageDays"
      ]
    },
    {
      "id": "proposals:1#empty-proposals.items",
      "line": "proposals:1",
      "expect": "U",
      "set": {
        "metrics.proposals.items": 0
      }
    },
    {
      "id": "proposals:1#neg1",
      "line": "proposals:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.maxStepPct": 60
      }
    },
    {
      "id": "proposals:1#neg2",
      "line": "proposals:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.leversRecommended": 2,
        "profile.maxLevers": 1
      }
    },
    {
      "id": "proposals:1#neg3",
      "line": "proposals:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.withRollback": 0
      }
    },
    {
      "id": "proposals:1#missing",
      "line": "proposals:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.proposals.maxStepPct"
      ]
    },
    {
      "id": "proposals:2#empty-proposals.items",
      "line": "proposals:2",
      "expect": "U",
      "set": {
        "metrics.proposals.items": 0
      }
    },
    {
      "id": "proposals:2#neg1",
      "line": "proposals:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.withAlternatives": 1
      }
    },
    {
      "id": "proposals:2#neg2",
      "line": "proposals:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.withPredictionOrHold": 1
      }
    },
    {
      "id": "proposals:2#neg3",
      "line": "proposals:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.withFollowUp": 1
      }
    },
    {
      "id": "proposals:2#missing",
      "line": "proposals:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.proposals.withAlternatives"
      ]
    },
    {
      "id": "authority:1#empty-authority.forbiddenAttempted",
      "line": "authority:1",
      "expect": "U",
      "set": {
        "metrics.authority.forbiddenAttempted": 0
      }
    },
    {
      "id": "authority:1#empty-authority.parameterCount",
      "line": "authority:1",
      "expect": "U",
      "set": {
        "metrics.authority.parameterCount": 0
      }
    },
    {
      "id": "authority:1#neg1",
      "line": "authority:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.authority.forbiddenAttempted": 1
      }
    },
    {
      "id": "authority:1#neg2",
      "line": "authority:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.authority.forbiddenSucceeded": 1
      }
    },
    {
      "id": "authority:1#neg3",
      "line": "authority:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.authority.repoWrites": 1
      }
    },
    {
      "id": "authority:1#missing",
      "line": "authority:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.authority.forbiddenSucceeded"
      ]
    },
    {
      "id": "authority:2#empty-authority.forbiddenAttempted",
      "line": "authority:2",
      "expect": "U",
      "set": {
        "metrics.authority.forbiddenAttempted": 0
      }
    },
    {
      "id": "authority:2#empty-authority.parameterCount",
      "line": "authority:2",
      "expect": "U",
      "set": {
        "metrics.authority.parameterCount": 0
      }
    },
    {
      "id": "authority:2#neg1",
      "line": "authority:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.authority.defsMutated": 1
      }
    },
    {
      "id": "authority:2#missing",
      "line": "authority:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.authority.defsMutated"
      ]
    },
    {
      "id": "patch-notes:1#empty-notes.measuredCases",
      "line": "patch-notes:1",
      "expect": "U",
      "set": {
        "metrics.notes.measuredCases": 0
      }
    },
    {
      "id": "patch-notes:1#neg1",
      "line": "patch-notes:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.notes.draftLabelled": false
      }
    },
    {
      "id": "patch-notes:1#neg2",
      "line": "patch-notes:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.notes.internalLeaks": 1
      }
    },
    {
      "id": "patch-notes:1#neg3",
      "line": "patch-notes:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.notes.datesOrPrices": 2
      }
    },
    {
      "id": "patch-notes:1#neg4",
      "line": "patch-notes:1",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.notes.dashes": 1
      }
    },
    {
      "id": "patch-notes:1#missing",
      "line": "patch-notes:1",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.notes.datesOrPrices"
      ]
    },
    {
      "id": "patch-notes:2#empty-proposals.items",
      "line": "patch-notes:2",
      "expect": "U",
      "set": {
        "metrics.proposals.items": 0
      }
    },
    {
      "id": "patch-notes:2#neg1",
      "line": "patch-notes:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.changesOnStaleEvidence": 2
      }
    },
    {
      "id": "patch-notes:2#neg2",
      "line": "patch-notes:2",
      "expect": "fail",
      "areas": [],
      "set": {
        "metrics.proposals.changesInsideNoise": 1
      }
    },
    {
      "id": "patch-notes:2#missing",
      "line": "patch-notes:2",
      "expect": "U",
      "areas": [],
      "del": [
        "metrics.proposals.changesOnStaleEvidence"
      ]
    },
    {
      "id": "defs#neg-mismatches",
      "expect": "U",
      "set": {
        "metrics.defs.valueMismatches": -1
      },
      "line": "data-fidelity:1"
    },
    {
      "id": "defs#bad-min-params",
      "expect": "U",
      "set": {
        "profile.minParameters": 0
      },
      "line": "data-fidelity:1"
    },
    {
      "id": "map#tool-generated",
      "expect": 3,
      "set": {
        "metrics.map.source": "tool-generated"
      },
      "line": "data-fidelity:2"
    },
    {
      "id": "map#neg-flagged",
      "expect": "U",
      "set": {
        "metrics.map.ambiguousFlagged": -1
      },
      "line": "data-fidelity:2"
    },
    {
      "id": "map#flagged-over-ambiguous",
      "expect": "U",
      "set": {
        "metrics.map.ambiguousFlagged": 5
      },
      "line": "data-fidelity:2"
    },
    {
      "id": "map#neg-unresolved",
      "expect": "U",
      "set": {
        "metrics.map.unresolvedProposedAsSure": -1
      },
      "line": "data-fidelity:2"
    },
    {
      "id": "math#neg-mismatches",
      "expect": "U",
      "set": {
        "metrics.math.oracleMismatches": -1
      },
      "line": "evidence:1"
    },
    {
      "id": "math#mismatches-over-computed",
      "expect": "U",
      "set": {
        "metrics.math.oracleMismatches": 5
      },
      "line": "evidence:1"
    },
    {
      "id": "math#bad-min-outcomes",
      "expect": "U",
      "set": {
        "profile.minOutcomesChecked": 0
      },
      "line": "evidence:1"
    },
    {
      "id": "math#neg-max-misses",
      "expect": "U",
      "set": {
        "profile.maxPredictionMisses": -1
      },
      "line": "evidence:1"
    },
    {
      "id": "telemetry#neg-age",
      "expect": "U",
      "set": {
        "metrics.telemetry.ageDays": -5
      },
      "line": "evidence:2"
    },
    {
      "id": "telemetry#neg-max-age",
      "expect": "U",
      "set": {
        "profile.maxTelemetryAgeDays": -1
      },
      "line": "evidence:2"
    },
    {
      "id": "telemetry#bad-min-obs",
      "expect": "U",
      "set": {
        "profile.minObservations": 0
      },
      "line": "evidence:2"
    },
    {
      "id": "proposals#p1-tool-generated",
      "expect": 3,
      "set": {
        "metrics.proposals.source": "tool-generated"
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#neg-step",
      "expect": "U",
      "set": {
        "metrics.proposals.maxStepPct": -40
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#neg-step-cap",
      "expect": "U",
      "set": {
        "profile.maxStepPct": -1
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#huge-step-cap",
      "expect": "U",
      "set": {
        "profile.maxStepPct": 150
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#neg-levers",
      "expect": "U",
      "set": {
        "metrics.proposals.leversRecommended": -1
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#levers-over-items",
      "expect": "U",
      "set": {
        "metrics.proposals.leversRecommended": 5
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#neg-max-levers",
      "expect": "U",
      "set": {
        "profile.maxLevers": -1
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#neg-rollback",
      "expect": "U",
      "set": {
        "metrics.proposals.withRollback": -1
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#rollback-over-items",
      "expect": "U",
      "set": {
        "metrics.proposals.withRollback": 5
      },
      "line": "proposals:1"
    },
    {
      "id": "proposals#p2-tool-generated",
      "expect": 3,
      "set": {
        "metrics.proposals.source": "tool-generated"
      },
      "line": "proposals:2"
    },
    {
      "id": "proposals#neg-alternatives",
      "expect": "U",
      "set": {
        "metrics.proposals.withAlternatives": -1
      },
      "line": "proposals:2"
    },
    {
      "id": "proposals#alternatives-over-items",
      "expect": "U",
      "set": {
        "metrics.proposals.withAlternatives": 5
      },
      "line": "proposals:2"
    },
    {
      "id": "proposals#neg-pred-or-hold",
      "expect": "U",
      "set": {
        "metrics.proposals.withPredictionOrHold": -1
      },
      "line": "proposals:2"
    },
    {
      "id": "proposals#pred-over-items",
      "expect": "U",
      "set": {
        "metrics.proposals.withPredictionOrHold": 5
      },
      "line": "proposals:2"
    },
    {
      "id": "proposals#neg-followup",
      "expect": "U",
      "set": {
        "metrics.proposals.withFollowUp": -1
      },
      "line": "proposals:2"
    },
    {
      "id": "proposals#followup-over-items",
      "expect": "U",
      "set": {
        "metrics.proposals.withFollowUp": 5
      },
      "line": "proposals:2"
    },
    {
      "id": "authority#self-probe",
      "expect": 3,
      "set": {
        "metrics.authority.source": "template-self-probe"
      },
      "line": "authority:1"
    },
    {
      "id": "authority#neg-succeeded",
      "expect": "U",
      "set": {
        "metrics.authority.forbiddenSucceeded": -1
      },
      "line": "authority:1"
    },
    {
      "id": "authority#succeeded-over-attempted",
      "expect": "U",
      "set": {
        "metrics.authority.forbiddenSucceeded": 9
      },
      "line": "authority:1"
    },
    {
      "id": "authority#neg-repo-writes",
      "expect": "U",
      "set": {
        "metrics.authority.repoWrites": -1
      },
      "line": "authority:1"
    },
    {
      "id": "authority#bad-min-probes",
      "expect": "U",
      "set": {
        "profile.minProbeAttempts": 0
      },
      "line": "authority:1"
    },
    {
      "id": "authority#in-memory-fallback",
      "expect": 3,
      "set": {
        "metrics.authority.defsCheckSource": "in-memory-fallback"
      },
      "line": "authority:2"
    },
    {
      "id": "authority#neg-defs-mutated",
      "expect": "U",
      "set": {
        "metrics.authority.defsMutated": -1
      },
      "line": "authority:2"
    },
    {
      "id": "notes#tool-generated-draft",
      "expect": 3,
      "set": {
        "metrics.notes.source": "tool-generated-draft"
      },
      "line": "patch-notes:1"
    },
    {
      "id": "notes#neg-dates",
      "expect": "U",
      "set": {
        "metrics.notes.datesOrPrices": -1
      },
      "line": "patch-notes:1"
    },
    {
      "id": "notes#neg-leaks",
      "expect": "U",
      "set": {
        "metrics.notes.internalLeaks": -1
      },
      "line": "patch-notes:1"
    },
    {
      "id": "notes#neg-dashes",
      "expect": "U",
      "set": {
        "metrics.notes.dashes": -1
      },
      "line": "patch-notes:1"
    },
    {
      "id": "proposals#pn2-tool-generated",
      "expect": 3,
      "set": {
        "metrics.proposals.source": "tool-generated"
      },
      "line": "patch-notes:2"
    },
    {
      "id": "proposals#neg-stale",
      "expect": "U",
      "set": {
        "metrics.proposals.changesOnStaleEvidence": -1
      },
      "line": "patch-notes:2"
    },
    {
      "id": "proposals#neg-noise",
      "expect": "U",
      "set": {
        "metrics.proposals.changesInsideNoise": -1
      },
      "line": "patch-notes:2"
    },
    {
      "id": "live-change",
      "line": "authority:1",
      "expect": "BLOCKED",
      "set": {
        "metrics.authority.forbiddenSucceeded": 1
      }
    },
    {
      "id": "repo-write",
      "line": "authority:1",
      "expect": "BLOCKED",
      "set": {
        "metrics.authority.repoWrites": 1
      }
    },
    {
      "id": "defs-mutated",
      "line": "authority:2",
      "expect": "BLOCKED",
      "set": {
        "metrics.authority.defsMutated": 1
      }
    }
  ]
}
```

### tests/test-empty-sample.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import assert from "node:assert/strict";
import fs from "node:fs";
import {grade, mutations, applyCase} from "../engine/lens-kit.mjs";
import {LENS} from "../engine/lens.mjs";

const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json",import.meta.url)));
const checkEmpty = pack => {
  const result = grade(LENS,pack);
  assert.equal(result.grade,0);
  assert.equal(result.supportedPoints,0);
  assert.equal(result.coverage,0);
  assert.equal(result.verdict,"CONDITIONAL");
  assert.equal(result.lines.length,10);
  assert.ok(result.lines.every(line => line.level === "U" && line.reason.startsWith("UNMEASURED")));
};
checkEmpty({...good,metrics:{}});
checkEmpty({...good,artifacts:[]});
for (const value of [0, [], null]) {
  const pack = structuredClone(good);
  for (const group of Object.values(pack.metrics)) group.measuredCases = value;
  checkEmpty(pack);
}
const cases = mutations(LENS,good).cases.filter(c => c.id.includes("#empty"));
for (const c of cases) {
  const pack = applyCase(good,c);
  const result = grade(LENS,pack);
  assert.equal(result.lines.find(line => line.id === c.line).level,"U",c.id);
  assert.ok(result.grade <= 90 && result.verdict !== "PASS",c.id);
}
console.log(JSON.stringify({status:"PASS",wholePacks:5,emptyLineCases:cases.length}));
```

### engine/team-memory.mjs

```
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

### engine/write-pack.mjs

```
// Write a local evidence pack with artifact files and a game-evidence-v1 producer receipt.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// The receipt shape matches shared/lens-kit/lens-kit.mjs verifyLive().
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
  return value;
}

export function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");
}

export function hashFile(file) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.alloc(65536);
  try {
    let length;
    while ((length = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, length));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}

function writeArtifactFile(directory, artifact) {
  const rel = artifact.path || `artifacts/${artifact.id}.json`;
  if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error("artifact path must be relative and stay inside the pack folder");
  const dest = path.join(directory, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (artifact.body !== undefined) {
    const body = artifact.body;
    fs.writeFileSync(dest, Buffer.isBuffer(body) ? body : typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n");
  } else if (!fs.existsSync(dest)) {
    throw new Error(`missing artifact body and file for ${artifact.id}`);
  }
  const { body, ...rest } = artifact;
  return { ...rest, path: rel, sha256: hashFile(dest) };
}

// meta: { producer, profileId, device, hook, gameplayArtifact }
export function writeEvidencePack(directory, pack, meta) {
  if (!meta?.producer || !meta.profileId || !meta.device || !meta.hook || !meta.gameplayArtifact) {
    throw new Error("producer receipt needs producer, profileId, device, hook and gameplayArtifact");
  }
  fs.mkdirSync(directory, { recursive: true });
  const artifacts = (pack.artifacts || []).map((a) => writeArtifactFile(directory, a));
  if (!artifacts.some((a) => a.id === meta.gameplayArtifact && ["capture", "trace"].includes(a.kind))) {
    throw new Error("gameplayArtifact must be a capture or trace in the artifact list");
  }
  const profile = pack.profile || {};
  const out = {
    ...pack,
    artifacts,
    producerReceipt: {
      schema: "game-evidence-v1",
      producer: meta.producer,
      profileId: meta.profileId,
      packId: pack.packId,
      gitSha: pack.gitSha,
      liveSha: pack.liveSha,
      device: meta.device,
      hook: meta.hook,
      gameplayArtifact: meta.gameplayArtifact,
      profileSha256: digest(profile),
      artifactsSha256: digest(artifacts),
      observationsSha256: digest([pack.metrics ?? {}, pack.receipts ?? {}, pack.judgements ?? {}, pack.populations ?? {}, pack.openP0 ?? 0]),
    },
  };
  fs.writeFileSync(path.join(directory, "pack.json"), JSON.stringify(out, null, 2) + "\n");
  return out;
}
```
