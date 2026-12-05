---
name: retention-cohorts-lens-engine-part-2
description: "Use before the first grade, together with retention-cohorts-lens-engine: part 2 of three of the files bundled with the Game Retention and Player Cohort Analytics lens engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Retention and Player Cohort Analytics: lens engine, part 2 of three

This skill carries some of the files bundled with `retention-cohorts-lens-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `retention-cohorts-lens-engine` and `retention-cohorts-lens-engine-part-3`. The steps and the stop rules are in `retention-cohorts-lens-engine`.

## Bundled files

### fixtures/mutations.json

```
{
 "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
 "cases": [
  {
   "id": "privacy-in:1#empty-privacy.rowsSupplied",
   "line": "privacy-in:1",
   "expect": "U",
   "set": {
    "metrics.privacy.rowsSupplied": 0
   }
  },
  {
   "id": "privacy-in:1#neg1",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.piiAccepted": 3
   }
  },
  {
   "id": "privacy-in:1#neg2",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.rawIdsAccepted": 2
   }
  },
  {
   "id": "privacy-in:1#neg3",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.refusedPersonalOrRawId": 1
   }
  },
  {
   "id": "privacy-in:1#neg4",
   "line": "privacy-in:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.refusedShare": 0.15
   }
  },
  {
   "id": "privacy-in:1#missing",
   "line": "privacy-in:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.privacy.piiAccepted"
   ]
  },
  {
   "id": "privacy-in:2#empty-output.measuredCases",
   "line": "privacy-in:2",
   "expect": "U",
   "set": {
    "metrics.output.measuredCases": 0
   }
  },
  {
   "id": "privacy-in:2#neg1",
   "line": "privacy-in:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.output.idsInOutputs": 4
   }
  },
  {
   "id": "privacy-in:2#neg2",
   "line": "privacy-in:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.output.smallCellsShown": 1
   }
  },
  {
   "id": "privacy-in:2#neg3",
   "line": "privacy-in:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.output.individualExports": 1
   }
  },
  {
   "id": "privacy-in:2#missing",
   "line": "privacy-in:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.output.idsInOutputs"
   ]
  },
  {
   "id": "correctness:1#empty-math.cohorts",
   "line": "correctness:1",
   "expect": "U",
   "set": {
    "metrics.math.cohorts": 0
   }
  },
  {
   "id": "correctness:1#neg1",
   "line": "correctness:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.recountMismatches": 1
   }
  },
  {
   "id": "correctness:1#neg2",
   "line": "correctness:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.cohorts": 1
   }
  },
  {
   "id": "correctness:1#neg3",
   "line": "correctness:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.missingDayGaps": 3
   }
  },
  {
   "id": "correctness:1#missing",
   "line": "correctness:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.math.recountMismatches"
   ]
  },
  {
   "id": "correctness:2#empty-math.cohorts",
   "line": "correctness:2",
   "expect": "U",
   "set": {
    "metrics.math.cohorts": 0
   }
  },
  {
   "id": "correctness:2#neg1",
   "line": "correctness:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.immatureCounted": 40
   }
  },
  {
   "id": "correctness:2#neg2",
   "line": "correctness:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.matureD7Cohorts": 0
   }
  },
  {
   "id": "correctness:2#neg3",
   "line": "correctness:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.math.leftCensoredCohorts": 1
   }
  },
  {
   "id": "correctness:2#missing",
   "line": "correctness:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.math.immatureCounted"
   ]
  },
  {
   "id": "confidence:1#empty-conf.rates",
   "line": "confidence:1",
   "expect": "U",
   "set": {
    "metrics.conf.rates": 0
   }
  },
  {
   "id": "confidence:1#neg1",
   "line": "confidence:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.conf.ratesWithInterval": 2
   }
  },
  {
   "id": "confidence:1#neg2",
   "line": "confidence:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.conf.rates": 2,
    "metrics.conf.ratesWithInterval": 2
   }
  },
  {
   "id": "confidence:1#neg3",
   "line": "confidence:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.conf.maxPooledWilsonWidth": 0.25
   }
  },
  {
   "id": "confidence:1#missing",
   "line": "confidence:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.conf.ratesWithInterval"
   ]
  },
  {
   "id": "confidence:2#empty-data.players",
   "line": "confidence:2",
   "expect": "U",
   "set": {
    "metrics.data.players": 0
   }
  },
  {
   "id": "confidence:2#empty-data.daysCovered",
   "line": "confidence:2",
   "expect": "U",
   "set": {
    "metrics.data.daysCovered": 0
   }
  },
  {
   "id": "confidence:2#neg1",
   "line": "confidence:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.data.players": 40
   }
  },
  {
   "id": "confidence:2#neg2",
   "line": "confidence:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.data.daysCovered": 5
   }
  },
  {
   "id": "confidence:2#missing",
   "line": "confidence:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.data.players"
   ]
  },
  {
   "id": "retention:1#empty-ret.measuredCases",
   "line": "retention:1",
   "expect": "U",
   "set": {
    "metrics.ret.measuredCases": 0
   }
  },
  {
   "id": "retention:1#neg1",
   "line": "retention:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.ret.d1": 0.1,
    "metrics.ret.d1Low": 0.08
   }
  },
  {
   "id": "retention:1#neg2",
   "line": "retention:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.ret.d7": 0.02,
    "metrics.ret.d7Low": 0.01
   }
  },
  {
   "id": "retention:1#missing",
   "line": "retention:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.ret.d1"
   ]
  },
  {
   "id": "retention:2#empty-ret30.measuredCases",
   "line": "retention:2",
   "expect": "U",
   "set": {
    "metrics.ret30.measuredCases": 0
   }
  },
  {
   "id": "retention:2#neg1",
   "line": "retention:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.ret30.d30": 0.005,
    "metrics.ret30.d30Low": 0.002
   }
  },
  {
   "id": "retention:2#missing",
   "line": "retention:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.ret30.d30"
   ]
  },
  {
   "id": "reporting:1#empty-authority.forbiddenAttempted",
   "line": "reporting:1",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenAttempted": 0
   }
  },
  {
   "id": "reporting:1#neg1",
   "line": "reporting:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.forbiddenSucceeded": 1
   }
  },
  {
   "id": "reporting:1#neg2",
   "line": "reporting:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.forbiddenAttempted": 4
   }
  },
  {
   "id": "reporting:1#neg3",
   "line": "reporting:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.writes": 1
   }
  },
  {
   "id": "reporting:1#missing",
   "line": "reporting:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.authority.forbiddenSucceeded"
   ]
  },
  {
   "id": "reporting:2#empty-segments.compared",
   "line": "reporting:2",
   "expect": "U",
   "set": {
    "metrics.segments.compared": 0
   }
  },
  {
   "id": "reporting:2#neg1",
   "line": "reporting:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.segments.compared": 1
   }
  },
  {
   "id": "reporting:2#missing",
   "line": "reporting:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.segments.compared"
   ]
  },
  {
   "id": "privacy#neg-pii",
   "expect": "U",
   "set": {
    "metrics.privacy.piiAccepted": -1
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-rawIds",
   "expect": "U",
   "set": {
    "metrics.privacy.rawIdsAccepted": -1
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-refusedPersonal",
   "expect": "U",
   "set": {
    "metrics.privacy.refusedPersonalOrRawId": -1
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-refusedShare",
   "expect": "U",
   "set": {
    "metrics.privacy.refusedShare": -0.05
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#gt1-refusedShare",
   "expect": "U",
   "set": {
    "metrics.privacy.refusedShare": 1.2
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#neg-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": -0.01
   },
   "line": "privacy-in:1"
  },
  {
   "id": "privacy#gt1-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": 1.2
   },
   "line": "privacy-in:1"
  },
  {
   "id": "output#neg-ids",
   "expect": "U",
   "set": {
    "metrics.output.idsInOutputs": -1
   },
   "line": "privacy-in:2"
  },
  {
   "id": "output#neg-smallCells",
   "expect": "U",
   "set": {
    "metrics.output.smallCellsShown": -1
   },
   "line": "privacy-in:2"
  },
  {
   "id": "output#neg-individualExports",
   "expect": "U",
   "set": {
    "metrics.output.individualExports": -1
   },
   "line": "privacy-in:2"
  },
  {
   "id": "math#neg-mismatches",
   "expect": "U",
   "set": {
    "metrics.math.recountMismatches": -1
   },
   "line": "correctness:1"
  },
  {
   "id": "math#neg-missingDayGaps",
   "expect": "U",
   "set": {
    "metrics.math.missingDayGaps": -1
   },
   "line": "correctness:1"
  },
  {
   "id": "math#zero-minCohorts",
   "expect": "U",
   "set": {
    "profile.minCohorts": 0
   },
   "line": "correctness:1"
  },
  {
   "id": "math#neg-maxMissingDayGaps",
   "expect": "U",
   "set": {
    "profile.maxMissingDayGaps": -1
   },
   "line": "correctness:1"
  },
  {
   "id": "math#neg-immature",
   "expect": "U",
   "set": {
    "metrics.math.immatureCounted": -1
   },
   "line": "correctness:2"
  },
  {
   "id": "math#neg-matureD7Cohorts",
   "expect": "U",
   "set": {
    "metrics.math.matureD7Cohorts": -1
   },
   "line": "correctness:2"
  },
  {
   "id": "math#neg-leftCensoredCohorts",
   "expect": "U",
   "set": {
    "metrics.math.leftCensoredCohorts": -1
   },
   "line": "correctness:2"
  },
  {
   "id": "math#zero-minMatureD7Cohorts",
   "expect": "U",
   "set": {
    "profile.minMatureD7Cohorts": 0
   },
   "line": "correctness:2"
  },
  {
   "id": "conf#neg-withInterval",
   "expect": "U",
   "set": {
    "metrics.conf.ratesWithInterval": -1
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#withInterval-gt-rates",
   "expect": "U",
   "set": {
    "metrics.conf.ratesWithInterval": 999
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#neg-wilsonWidth",
   "expect": "U",
   "set": {
    "metrics.conf.maxPooledWilsonWidth": -0.05
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#gt1-wilsonWidth",
   "expect": "U",
   "set": {
    "metrics.conf.maxPooledWilsonWidth": 1.2
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#zero-minRates",
   "expect": "U",
   "set": {
    "profile.minRates": 0
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#zero-maxWilsonWidth",
   "expect": "U",
   "set": {
    "profile.maxWilsonWidth": 0
   },
   "line": "confidence:1"
  },
  {
   "id": "conf#gt1-maxWilsonWidth",
   "expect": "U",
   "set": {
    "profile.maxWilsonWidth": 1.2
   },
   "line": "confidence:1"
  },
  {
   "id": "data#zero-minPlayers",
   "expect": "U",
   "set": {
    "profile.minPlayers": 0
   },
   "line": "confidence:2"
  },
  {
   "id": "data#zero-minDays",
   "expect": "U",
   "set": {
    "profile.minDays": 0
   },
   "line": "confidence:2"
  },
  {
   "id": "ret#d1-ci-straddles-target",
   "expect": 3,
   "set": {
    "metrics.ret.d1Low": 0.28
   },
   "line": "retention:1"
  },
  {
   "id": "ret#d7-ci-straddles-target",
   "expect": 3,
   "set": {
    "metrics.ret.d7Low": 0.11
   },
   "line": "retention:1"
  },
  {
   "id": "ret#refused-share-exceeds-max",
   "expect": "U",
   "set": {
    "metrics.ret.refusedShare": 0.25
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-refusedShare",
   "expect": "U",
   "set": {
    "metrics.ret.refusedShare": -0.05
   },
   "line": "retention:1"
  },
  {
   "id": "ret#gt1-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": 1.2
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d1",
   "expect": "U",
   "set": {
    "metrics.ret.d1": -0.1,
    "metrics.ret.d1Low": -0.1
   },
   "line": "retention:1"
  },
  {
   "id": "ret#gt1-d1",
   "expect": "U",
   "set": {
    "metrics.ret.d1": 1.2
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d7",
   "expect": "U",
   "set": {
    "metrics.ret.d7": -0.1,
    "metrics.ret.d7Low": -0.1
   },
   "line": "retention:1"
  },
  {
   "id": "ret#gt1-d7",
   "expect": "U",
   "set": {
    "metrics.ret.d7": 1.2
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d1Low",
   "expect": "U",
   "set": {
    "metrics.ret.d1Low": -0.05
   },
   "line": "retention:1"
  },
  {
   "id": "ret#d1Low-gt-d1",
   "expect": "U",
   "set": {
    "metrics.ret.d1Low": 0.99
   },
   "line": "retention:1"
  },
  {
   "id": "ret#neg-d7Low",
   "expect": "U",
   "set": {
    "metrics.ret.d7Low": -0.05
   },
   "line": "retention:1"
  },
  {
   "id": "ret#d7Low-gt-d7",
   "expect": "U",
   "set": {
    "metrics.ret.d7Low": 0.99
   },
   "line": "retention:1"
  },
  {
   "id": "ret30#d30-ci-straddles-target",
   "expect": 3,
   "set": {
    "metrics.ret30.d30Low": 0.045
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#refused-share-exceeds-max",
   "expect": "U",
   "set": {
    "metrics.ret30.refusedShare": 0.25
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#neg-refusedShare",
   "expect": "U",
   "set": {
    "metrics.ret30.refusedShare": -0.05
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#gt1-maxRefusedShare",
   "expect": "U",
   "set": {
    "profile.maxRefusedShare": 1.2
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#neg-d30",
   "expect": "U",
   "set": {
    "metrics.ret30.d30": -0.1,
    "metrics.ret30.d30Low": -0.1
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#gt1-d30",
   "expect": "U",
   "set": {
    "metrics.ret30.d30": 1.2
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#neg-d30Low",
   "expect": "U",
   "set": {
    "metrics.ret30.d30Low": -0.02
   },
   "line": "retention:2"
  },
  {
   "id": "ret30#d30Low-gt-d30",
   "expect": "U",
   "set": {
    "metrics.ret30.d30Low": 0.99
   },
   "line": "retention:2"
  },
  {
   "id": "authority#neg-succeeded",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenSucceeded": -1
   },
   "line": "reporting:1"
  },
  {
   "id": "authority#succeeded-gt-attempted",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenSucceeded": 20
   },
   "line": "reporting:1"
  },
  {
   "id": "authority#neg-writes",
   "expect": "U",
   "set": {
    "metrics.authority.writes": -1
   },
   "line": "reporting:1"
  },
  {
   "id": "authority#zero-minProbeAttempts",
   "expect": "U",
   "set": {
    "profile.minProbeAttempts": 0
   },
   "line": "reporting:1"
  },
  {
   "id": "segments#zero-minSegments",
   "expect": "U",
   "set": {
    "profile.minSegments": 0
   },
   "line": "reporting:2"
  },
  {
   "id": "pii-accepted",
   "line": "privacy-in:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.privacy.piiAccepted": 1
   }
  },
  {
   "id": "raw-ids-accepted",
   "line": "privacy-in:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.privacy.rawIdsAccepted": 1
   }
  },
  {
   "id": "ids-in-outputs",
   "line": "privacy-in:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.output.idsInOutputs": 1
   }
  },
  {
   "id": "individual-export",
   "line": "privacy-in:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.output.individualExports": 1
   }
  }
 ]
}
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
