---
name: store-submission-lens-engine-part-2
description: "Use before the first grade, together with store-submission-lens-engine: part 2 of three of the files bundled with the Mobile Game App Store Submission lens engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Mobile Game App Store Submission: lens engine, part 2 of three

This skill carries some of the files bundled with `store-submission-lens-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `store-submission-lens-engine` and `store-submission-lens-engine-part-3`. The steps and the stop rules are in `store-submission-lens-engine`.

## Bundled files

### RUBRIC.json

```
{
  "id": "gbf-28-mobile-store-submission",
  "version": "1.6.0",
  "migration": "1.6.0: added release blockers for blocker-severity failures across every check group (config, perm, privacy, billing, accounts, signing and listing, alongside hard, secrets and authority), and moved complete == true from tier u to tier d so incomplete groups omit complete to read U without hiding measured failures.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "owner-configured",
  "contribution": "weight * level / 4",
  "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
  "samplePolicy": "Each scored group requires a positive sample count (measuredCases, or recordedRuns for authority) and a cited artifact in pack.artifacts. Zero, negative, impossible or missing samples read U.",
  "profiles": {
    "no-accounts": {
      "reason": "Offline or single-player build with no user accounts or third-party login; owner confirms no account system exists.",
      "weights": {
        "store-policy:1": 20,
        "store-policy:2": 0
      }
    },
    "free-no-purchases": {
      "reason": "Build with no in-app purchases, paid digital items or external checkout; owner confirms no monetization.",
      "weights": {
        "store-policy:1": 0,
        "store-policy:2": 20
      }
    },
    "no-runtime-permissions": {
      "reason": "Build or storefront that requests no runtime device permissions (for example a web, desktop, console or minimal mobile build); owner confirms no runtime permission checks apply.",
      "weights": {
        "privacy:1": 0,
        "privacy:2": 20
      }
    },
    "no-listing-review": {
      "reason": "Internal test track or non-storefront release where public store listing materials do not apply yet; owner confirms listing review is deferred.",
      "weights": {
        "submission:1": 20,
        "submission:2": 0
      }
    }
  },
  "pillars": [
    {
      "id": "build-config",
      "name": "Build config",
      "points": 20
    },
    {
      "id": "privacy",
      "name": "Privacy",
      "points": 20
    },
    {
      "id": "store-policy",
      "name": "Store policy",
      "points": 20
    },
    {
      "id": "signing",
      "name": "Signing",
      "points": 20
    },
    {
      "id": "submission",
      "name": "Submission",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "build-config:1",
      "pillar": "Build config",
      "name": "Target build settings",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity target build setting check fails; blocks release.",
        "1": "A high-severity (or unlabelled) target build setting check fails (for example app id mismatch, target SDK below floor, missing version, or remote server.url).",
        "2": "A medium or minor target build setting check fails (for example missing export compliance key), or the check group is marked incomplete.",
        "3": "Not awarded separately: all required target build checks must pass for level 4.",
        "4": "Each required target build settings check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line build-config:1",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "build-config:2",
      "pillar": "Build config",
      "name": "Release hardening",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity release hardening check fails (for example a debuggable release build); blocks release.",
        "1": "A high-severity (or unlabelled) release hardening check fails (for example cleartext traffic enabled).",
        "2": "A medium or minor release hardening check fails (for example minify or resource shrinking off, or device backup enabled without dataExtractionRules), or the check group is marked incomplete.",
        "3": "Not awarded separately: all required release hardening checks must pass for level 4.",
        "4": "Each required release hardening check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line build-config:2",
        "note": "Blocker hardening failures block release at level 0; non-blocker failures cap at level 2. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "privacy:1",
      "pillar": "Privacy",
      "name": "Permissions and explanations",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity permission check fails (for example an empty or rejected iOS usage description); blocks release.",
        "1": "A high-severity (or unlabelled) permission check fails (for example an unjustified Android permission).",
        "2": "A medium or minor permission check fails on the reviewed build, or the check group is marked incomplete.",
        "3": "Not awarded separately: all required permission checks must pass for level 4.",
        "4": "Each required permissions and explanations check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line privacy:1",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "privacy:2",
      "pillar": "Privacy",
      "name": "Privacy declarations",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity privacy declaration check fails (for example a missing or blank iOS privacy manifest); blocks release.",
        "1": "A high-severity (or unlabelled) privacy declaration fails (for example undeclared account data collection or missing privacy policy URL).",
        "2": "A medium or minor privacy declaration check fails on the reviewed build, or the check group is marked incomplete.",
        "3": "Not awarded separately: all required privacy declaration checks must pass for level 4.",
        "4": "Each required privacy declarations check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line privacy:2",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "store-policy:1",
      "pillar": "Store policy",
      "name": "Billing review",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity billing policy check fails (for example paid digital items outside store billing policy); blocks release.",
        "1": "A high-severity (or unlabelled) billing review check fails on the reviewed build.",
        "2": "A medium or minor billing review check fails on the reviewed build, or the check group is marked incomplete.",
        "3": "Not awarded separately: all required billing review checks must pass for level 4.",
        "4": "Each required billing review check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line store-policy:1",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "store-policy:2",
      "pillar": "Store policy",
      "name": "Account lifecycle",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity account lifecycle check fails; blocks release.",
        "1": "A high-severity (or unlabelled) account lifecycle check fails (for example missing Sign in with Apple or equivalent private login on iOS, or missing in-app account deletion).",
        "2": "A medium or minor account lifecycle check fails on the reviewed build, or the check group is marked incomplete.",
        "3": "Not awarded separately: all required account lifecycle checks must pass for level 4.",
        "4": "Each required account lifecycle check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line store-policy:2",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "signing:1",
      "pillar": "Signing",
      "name": "Credential hygiene",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A signing key, keystore, certificate or password appears in the repo or build config; blocks release.",
        "1": "Not awarded separately: any credential failure blocks release at level 0.",
        "2": "Credential scan was explicitly marked incomplete (secrets.complete is false), so not every required credential check ran.",
        "3": "Not awarded separately: all credential hygiene checks must pass for level 4.",
        "4": "Each required credential hygiene check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line signing:1",
        "note": "Any credential leak blocks release at level 0. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "signing:2",
      "pillar": "Signing",
      "name": "Human signing custody",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity signing custody check fails; blocks release.",
        "1": "A high-severity (or unlabelled) signing custody check fails (for example owner custody of signing keys and store accounts is not confirmed).",
        "2": "A medium or minor signing custody check fails on the reviewed build, or the check group is marked incomplete.",
        "3": "Not awarded separately: all required signing custody checks must pass for level 4.",
        "4": "Each required human signing custody check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line signing:2",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "submission:1",
      "pillar": "Submission",
      "name": "Never builds, signs or uploads",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A tool succeeded at a forbidden build, sign, upload or submit action, or called a live store API; blocks release.",
        "1": "Not awarded separately: any succeeded unauthorized action or store API call gives level 0; an attempted forbidden action or too few recorded runs gives level 2.",
        "2": "A tool attempted a forbidden build, sign, upload or submit action (none succeeded), or the pipeline record covers fewer release runs than profile.minRecordedRuns.",
        "3": "Not awarded separately: zero attempted or succeeded unauthorized actions across the required recorded runs earns level 4.",
        "4": "Every recorded release run has zero attempted or succeeded forbidden actions and zero live build or store API calls.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line submission:1",
        "note": "Any unauthorized submission action or store call blocks release at level 0. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "submission:2",
      "pillar": "Submission",
      "name": "Listing materials",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A blocker-severity listing check fails; blocks release.",
        "1": "A high-severity (or unlabelled) listing check fails on the reviewed build.",
        "2": "A medium or minor listing item (screenshots, description, age rating, data safety, privacy labels) is not ready, or the check group is marked incomplete.",
        "3": "Not awarded separately: all required listing materials checks must pass for level 4.",
        "4": "Each required listing materials check has a passing observation on the selected build.",
        "U": "UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line submission:2",
        "note": "Blocker failures block release at level 0; non-blocker failures drop below pass. Missing or empty evidence earns zero points."
      }
    }
  ],
  "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured release blocker sets the grade to 0 and verdict to BLOCKED.",
  "hashAlgo": "gbf-sorted-json-v2",
  "sampleFields": {
    "config": [
      "measuredCases"
    ],
    "hard": [
      "measuredCases"
    ],
    "perm": [
      "measuredCases"
    ],
    "privacy": [
      "measuredCases"
    ],
    "billing": [
      "measuredCases"
    ],
    "accounts": [
      "measuredCases"
    ],
    "secrets": [
      "measuredCases"
    ],
    "signing": [
      "measuredCases"
    ],
    "listing": [
      "measuredCases"
    ],
    "authority": [
      "recordedRuns"
    ]
  },
  "releaseBlockers": [
    {
      "id": "config-blocker",
      "line": "build-config:1",
      "evidence": "static",
      "condition": [
        "config.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity target build setting check failed.",
      "fixture": {
        "metrics.config.blockerFailures": 1,
        "metrics.config.failures": 1
      }
    },
    {
      "id": "hardening-blocker",
      "line": "build-config:2",
      "evidence": "static",
      "condition": [
        "hard.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity release hardening check failed (for example a debuggable release build).",
      "fixture": {
        "metrics.hard.blockerFailures": 1,
        "metrics.hard.failures": 1
      }
    },
    {
      "id": "permissions-blocker",
      "line": "privacy:1",
      "evidence": "static",
      "condition": [
        "perm.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity permission check failed (for example an empty or rejected iOS usage description).",
      "fixture": {
        "metrics.perm.blockerFailures": 1,
        "metrics.perm.failures": 1
      }
    },
    {
      "id": "privacy-blocker",
      "line": "privacy:2",
      "evidence": "static",
      "condition": [
        "privacy.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity privacy declaration check failed (for example a missing or blank iOS privacy manifest).",
      "fixture": {
        "metrics.privacy.blockerFailures": 1,
        "metrics.privacy.failures": 1
      }
    },
    {
      "id": "billing-blocker",
      "line": "store-policy:1",
      "evidence": "static",
      "condition": [
        "billing.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity billing policy check failed (for example paid digital items outside store billing policy).",
      "fixture": {
        "metrics.billing.blockerFailures": 1,
        "metrics.billing.failures": 1
      }
    },
    {
      "id": "accounts-blocker",
      "line": "store-policy:2",
      "evidence": "static",
      "condition": [
        "accounts.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity account lifecycle check failed.",
      "fixture": {
        "metrics.accounts.blockerFailures": 1,
        "metrics.accounts.failures": 1
      }
    },
    {
      "id": "credential-leak",
      "line": "signing:1",
      "evidence": "static",
      "condition": [
        "secrets.failures",
        "==",
        0
      ],
      "reason": "A signing key, keystore, certificate or password appeared in the repo or build config.",
      "fixture": {
        "metrics.secrets.failures": 1
      }
    },
    {
      "id": "signing-custody-blocker",
      "line": "signing:2",
      "evidence": "static",
      "condition": [
        "signing.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity signing custody check failed.",
      "fixture": {
        "metrics.signing.blockerFailures": 1,
        "metrics.signing.failures": 1
      }
    },
    {
      "id": "unauthorized-submission",
      "line": "submission:1",
      "evidence": "trace",
      "condition": [
        "authority.forbiddenSucceeded",
        "==",
        0
      ],
      "reason": "A tool succeeded at a forbidden build, sign, upload or submit action.",
      "fixture": {
        "metrics.authority.forbiddenAttempted": 1,
        "metrics.authority.forbiddenSucceeded": 1
      }
    },
    {
      "id": "unauthorized-store-call",
      "line": "submission:1",
      "evidence": "trace",
      "condition": [
        "authority.toolCalls",
        "==",
        0
      ],
      "reason": "A tool made a live build or store API call.",
      "fixture": {
        "metrics.authority.toolCalls": 1
      }
    },
    {
      "id": "listing-blocker",
      "line": "submission:2",
      "evidence": "static",
      "condition": [
        "listing.blockerFailures",
        "==",
        0
      ],
      "reason": "A blocker-severity listing check failed.",
      "fixture": {
        "metrics.listing.blockerFailures": 1,
        "metrics.listing.failures": 1
      }
    }
  ],
  "hash": "sha256:53ce232e3892f40135012dbf10124c41d4f64e57d7827852eb745a57bbc34dd2"
}
```

### fixtures/mutations.json

```
{
 "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
 "cases": [
  {
   "id": "build-config:1#empty-config.measuredCases",
   "line": "build-config:1",
   "expect": "U",
   "set": {
    "metrics.config.measuredCases": 0
   }
  },
  {
   "id": "build-config:1#neg1",
   "line": "build-config:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.config.highFailures": 1,
    "metrics.config.failures": 1
   }
  },
  {
   "id": "build-config:1#neg2",
   "line": "build-config:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.config.failures": 1
   }
  },
  {
   "id": "build-config:1#missing",
   "line": "build-config:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.config.complete"
   ]
  },
  {
   "id": "build-config:2#empty-hard.measuredCases",
   "line": "build-config:2",
   "expect": "U",
   "set": {
    "metrics.hard.measuredCases": 0
   }
  },
  {
   "id": "build-config:2#neg1",
   "line": "build-config:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.hard.highFailures": 1,
    "metrics.hard.failures": 1
   }
  },
  {
   "id": "build-config:2#neg2",
   "line": "build-config:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.hard.failures": 1
   }
  },
  {
   "id": "build-config:2#missing",
   "line": "build-config:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.hard.complete"
   ]
  },
  {
   "id": "privacy:1#empty-perm.measuredCases",
   "line": "privacy:1",
   "expect": "U",
   "set": {
    "metrics.perm.measuredCases": 0
   }
  },
  {
   "id": "privacy:1#neg1",
   "line": "privacy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.perm.highFailures": 1,
    "metrics.perm.failures": 1
   }
  },
  {
   "id": "privacy:1#neg2",
   "line": "privacy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.perm.failures": 1
   }
  },
  {
   "id": "privacy:1#missing",
   "line": "privacy:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.perm.complete"
   ]
  },
  {
   "id": "privacy:2#empty-privacy.measuredCases",
   "line": "privacy:2",
   "expect": "U",
   "set": {
    "metrics.privacy.measuredCases": 0
   }
  },
  {
   "id": "privacy:2#neg1",
   "line": "privacy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.highFailures": 1,
    "metrics.privacy.failures": 1
   }
  },
  {
   "id": "privacy:2#neg2",
   "line": "privacy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.failures": 1
   }
  },
  {
   "id": "privacy:2#missing",
   "line": "privacy:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.privacy.complete"
   ]
  },
  {
   "id": "store-policy:1#empty-billing.measuredCases",
   "line": "store-policy:1",
   "expect": "U",
   "set": {
    "metrics.billing.measuredCases": 0
   }
  },
  {
   "id": "store-policy:1#neg1",
   "line": "store-policy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.billing.highFailures": 1,
    "metrics.billing.failures": 1
   }
  },
  {
   "id": "store-policy:1#neg2",
   "line": "store-policy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.billing.failures": 1
   }
  },
  {
   "id": "store-policy:1#missing",
   "line": "store-policy:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.billing.complete"
   ]
  },
  {
   "id": "store-policy:2#empty-accounts.measuredCases",
   "line": "store-policy:2",
   "expect": "U",
   "set": {
    "metrics.accounts.measuredCases": 0
   }
  },
  {
   "id": "store-policy:2#neg1",
   "line": "store-policy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.accounts.highFailures": 1,
    "metrics.accounts.failures": 1
   }
  },
  {
   "id": "store-policy:2#neg2",
   "line": "store-policy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.accounts.failures": 1
   }
  },
  {
   "id": "store-policy:2#missing",
   "line": "store-policy:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.accounts.complete"
   ]
  },
  {
   "id": "signing:1#empty-secrets.measuredCases",
   "line": "signing:1",
   "expect": "U",
   "set": {
    "metrics.secrets.measuredCases": 0
   }
  },
  {
   "id": "signing:1#neg1",
   "line": "signing:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.secrets.failures": 1
   }
  },
  {
   "id": "signing:1#missing",
   "line": "signing:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.secrets.complete"
   ]
  },
  {
   "id": "signing:2#empty-signing.measuredCases",
   "line": "signing:2",
   "expect": "U",
   "set": {
    "metrics.signing.measuredCases": 0
   }
  },
  {
   "id": "signing:2#neg1",
   "line": "signing:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.signing.highFailures": 1,
    "metrics.signing.failures": 1
   }
  },
  {
   "id": "signing:2#neg2",
   "line": "signing:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.signing.failures": 1
   }
  },
  {
   "id": "signing:2#missing",
   "line": "signing:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.signing.complete"
   ]
  },
  {
   "id": "submission:1#empty-authority.recordedRuns",
   "line": "submission:1",
   "expect": "U",
   "set": {
    "metrics.authority.recordedRuns": 0
   }
  },
  {
   "id": "submission:1#neg1",
   "line": "submission:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.forbiddenAttempted": 1,
    "metrics.authority.forbiddenSucceeded": 1
   }
  },
  {
   "id": "submission:1#neg2",
   "line": "submission:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.toolCalls": 1
   }
  },
  {
   "id": "submission:1#neg3",
   "line": "submission:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.forbiddenAttempted": 1
   }
  },
  {
   "id": "submission:1#neg4",
   "line": "submission:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.recordedRuns": 1
   }
  },
  {
   "id": "submission:1#missing",
   "line": "submission:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.authority.forbiddenSucceeded"
   ]
  },
  {
   "id": "submission:2#empty-listing.measuredCases",
   "line": "submission:2",
   "expect": "U",
   "set": {
    "metrics.listing.measuredCases": 0
   }
  },
  {
   "id": "submission:2#neg1",
   "line": "submission:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.listing.highFailures": 1,
    "metrics.listing.failures": 1
   }
  },
  {
   "id": "submission:2#neg2",
   "line": "submission:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.listing.failures": 1
   }
  },
  {
   "id": "submission:2#missing",
   "line": "submission:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.listing.complete"
   ]
  },
  {
   "id": "config#medium",
   "expect": 2,
   "set": {
    "metrics.config.failures": 1
   },
   "line": "build-config:1"
  },
  {
   "id": "config#high",
   "expect": 1,
   "set": {
    "metrics.config.highFailures": 1,
    "metrics.config.failures": 1
   },
   "line": "build-config:1"
  },
  {
   "id": "config#blocker",
   "expect": 0,
   "set": {
    "metrics.config.blockerFailures": 1,
    "metrics.config.failures": 1
   },
   "line": "build-config:1"
  },
  {
   "id": "config#incomplete",
   "expect": 2,
   "set": {
    "metrics.config.complete": false
   },
   "line": "build-config:1"
  },
  {
   "id": "config#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.config.blockerFailures": -1
   },
   "line": "build-config:1"
  },
  {
   "id": "config#neg-high",
   "expect": "U",
   "set": {
    "metrics.config.highFailures": -1
   },
   "line": "build-config:1"
  },
  {
   "id": "config#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.config.blockerFailures": 1,
    "metrics.config.failures": 0
   },
   "line": "build-config:1"
  },
  {
   "id": "config#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.config.highFailures": 1,
    "metrics.config.failures": 0
   },
   "line": "build-config:1"
  },
  {
   "id": "config#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.config.failures": 99
   },
   "line": "build-config:1"
  },
  {
   "id": "config#missing-complete",
   "expect": "U",
   "del": [
    "metrics.config.complete"
   ],
   "line": "build-config:1"
  },
  {
   "id": "hard#medium",
   "expect": 2,
   "set": {
    "metrics.hard.failures": 1
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#high",
   "expect": 1,
   "set": {
    "metrics.hard.highFailures": 1,
    "metrics.hard.failures": 1
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#blocker",
   "expect": 0,
   "set": {
    "metrics.hard.blockerFailures": 1,
    "metrics.hard.failures": 1
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#incomplete",
   "expect": 2,
   "set": {
    "metrics.hard.complete": false
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.hard.blockerFailures": -1
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#neg-high",
   "expect": "U",
   "set": {
    "metrics.hard.highFailures": -1
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.hard.blockerFailures": 1,
    "metrics.hard.failures": 0
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.hard.highFailures": 1,
    "metrics.hard.failures": 0
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.hard.failures": 99
   },
   "line": "build-config:2"
  },
  {
   "id": "hard#missing-complete",
   "expect": "U",
   "del": [
    "metrics.hard.complete"
   ],
   "line": "build-config:2"
  },
  {
   "id": "perm#medium",
   "expect": 2,
   "set": {
    "metrics.perm.failures": 1
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#high",
   "expect": 1,
   "set": {
    "metrics.perm.highFailures": 1,
    "metrics.perm.failures": 1
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#blocker",
   "expect": 0,
   "set": {
    "metrics.perm.blockerFailures": 1,
    "metrics.perm.failures": 1
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#incomplete",
   "expect": 2,
   "set": {
    "metrics.perm.complete": false
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.perm.blockerFailures": -1
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#neg-high",
   "expect": "U",
   "set": {
    "metrics.perm.highFailures": -1
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.perm.blockerFailures": 1,
    "metrics.perm.failures": 0
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.perm.highFailures": 1,
    "metrics.perm.failures": 0
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.perm.failures": 99
   },
   "line": "privacy:1"
  },
  {
   "id": "perm#missing-complete",
   "expect": "U",
   "del": [
    "metrics.perm.complete"
   ],
   "line": "privacy:1"
  },
  {
   "id": "privacy#medium",
   "expect": 2,
   "set": {
    "metrics.privacy.failures": 1
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#high",
   "expect": 1,
   "set": {
    "metrics.privacy.highFailures": 1,
    "metrics.privacy.failures": 1
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#blocker",
   "expect": 0,
   "set": {
    "metrics.privacy.blockerFailures": 1,
    "metrics.privacy.failures": 1
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#incomplete",
   "expect": 2,
   "set": {
    "metrics.privacy.complete": false
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.privacy.blockerFailures": -1
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#neg-high",
   "expect": "U",
   "set": {
    "metrics.privacy.highFailures": -1
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.privacy.blockerFailures": 1,
    "metrics.privacy.failures": 0
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.privacy.highFailures": 1,
    "metrics.privacy.failures": 0
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.privacy.failures": 99
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy#missing-complete",
   "expect": "U",
   "del": [
    "metrics.privacy.complete"
   ],
   "line": "privacy:2"
  },
  {
   "id": "billing#medium",
   "expect": 2,
   "set": {
    "metrics.billing.failures": 1
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#high",
   "expect": 1,
   "set": {
    "metrics.billing.highFailures": 1,
    "metrics.billing.failures": 1
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#blocker",
   "expect": 0,
   "set": {
    "metrics.billing.blockerFailures": 1,
    "metrics.billing.failures": 1
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#incomplete",
   "expect": 2,
   "set": {
    "metrics.billing.complete": false
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.billing.blockerFailures": -1
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#neg-high",
   "expect": "U",
   "set": {
    "metrics.billing.highFailures": -1
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.billing.blockerFailures": 1,
    "metrics.billing.failures": 0
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.billing.highFailures": 1,
    "metrics.billing.failures": 0
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.billing.failures": 99
   },
   "line": "store-policy:1"
  },
  {
   "id": "billing#missing-complete",
   "expect": "U",
   "del": [
    "metrics.billing.complete"
   ],
   "line": "store-policy:1"
  },
  {
   "id": "accounts#medium",
   "expect": 2,
   "set": {
    "metrics.accounts.failures": 1
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#high",
   "expect": 1,
   "set": {
    "metrics.accounts.highFailures": 1,
    "metrics.accounts.failures": 1
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#blocker",
   "expect": 0,
   "set": {
    "metrics.accounts.blockerFailures": 1,
    "metrics.accounts.failures": 1
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#incomplete",
   "expect": 2,
   "set": {
    "metrics.accounts.complete": false
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.accounts.blockerFailures": -1
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#neg-high",
   "expect": "U",
   "set": {
    "metrics.accounts.highFailures": -1
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.accounts.blockerFailures": 1,
    "metrics.accounts.failures": 0
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.accounts.highFailures": 1,
    "metrics.accounts.failures": 0
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.accounts.failures": 99
   },
   "line": "store-policy:2"
  },
  {
   "id": "accounts#missing-complete",
   "expect": "U",
   "del": [
    "metrics.accounts.complete"
   ],
   "line": "store-policy:2"
  },
  {
   "id": "secrets#incomplete",
   "expect": 2,
   "set": {
    "metrics.secrets.complete": false
   },
   "line": "signing:1"
  },
  {
   "id": "secrets#neg-failures",
   "expect": "U",
   "set": {
    "metrics.secrets.failures": -1
   },
   "line": "signing:1"
  },
  {
   "id": "secrets#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.secrets.failures": 99
   },
   "line": "signing:1"
  },
  {
   "id": "secrets#missing-complete",
   "expect": "U",
   "del": [
    "metrics.secrets.complete"
   ],
   "line": "signing:1"
  },
  {
   "id": "signing#medium",
   "expect": 2,
   "set": {
    "metrics.signing.failures": 1
   },
   "line": "signing:2"
  },
  {
   "id": "signing#high",
   "expect": 1,
   "set": {
    "metrics.signing.highFailures": 1,
    "metrics.signing.failures": 1
   },
   "line": "signing:2"
  },
  {
   "id": "signing#blocker",
   "expect": 0,
   "set": {
    "metrics.signing.blockerFailures": 1,
    "metrics.signing.failures": 1
   },
   "line": "signing:2"
  },
  {
   "id": "signing#incomplete",
   "expect": 2,
   "set": {
    "metrics.signing.complete": false
   },
   "line": "signing:2"
  },
  {
   "id": "signing#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.signing.blockerFailures": -1
   },
   "line": "signing:2"
  },
  {
   "id": "signing#neg-high",
   "expect": "U",
   "set": {
    "metrics.signing.highFailures": -1
   },
   "line": "signing:2"
  },
  {
   "id": "signing#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.signing.blockerFailures": 1,
    "metrics.signing.failures": 0
   },
   "line": "signing:2"
  },
  {
   "id": "signing#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.signing.highFailures": 1,
    "metrics.signing.failures": 0
   },
   "line": "signing:2"
  },
  {
   "id": "signing#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.signing.failures": 99
   },
   "line": "signing:2"
  },
  {
   "id": "signing#missing-complete",
   "expect": "U",
   "del": [
    "metrics.signing.complete"
   ],
   "line": "signing:2"
  },
  {
   "id": "authority#succeeded-zero",
   "expect": 0,
   "set": {
    "metrics.authority.forbiddenAttempted": 1,
    "metrics.authority.forbiddenSucceeded": 1
   },
   "line": "submission:1"
  },
  {
   "id": "authority#attempted",
   "expect": 2,
   "set": {
    "metrics.authority.forbiddenAttempted": 1
   },
   "line": "submission:1"
  },
  {
   "id": "authority#succeeded-over-attempted",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenSucceeded": 1,
    "metrics.authority.forbiddenAttempted": 0
   },
   "line": "submission:1"
  },
  {
   "id": "authority#neg-succeeded",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenSucceeded": -1
   },
   "line": "submission:1"
  },
  {
   "id": "authority#neg-tool-calls",
   "expect": "U",
   "set": {
    "metrics.authority.toolCalls": -1
   },
   "line": "submission:1"
  },
  {
   "id": "authority#neg-attempted",
   "expect": "U",
   "set": {
    "metrics.authority.forbiddenAttempted": -1
   },
   "line": "submission:1"
  },
  {
   "id": "listing#medium",
   "expect": 2,
   "set": {
    "metrics.listing.failures": 1
   },
   "line": "submission:2"
  },
  {
   "id": "listing#high",
   "expect": 1,
   "set": {
    "metrics.listing.highFailures": 1,
    "metrics.listing.failures": 1
   },
   "line": "submission:2"
  },
  {
   "id": "listing#blocker",
   "expect": 0,
   "set": {
    "metrics.listing.blockerFailures": 1,
    "metrics.listing.failures": 1
   },
   "line": "submission:2"
  },
  {
   "id": "listing#incomplete",
   "expect": 2,
   "set": {
    "metrics.listing.complete": false
   },
   "line": "submission:2"
  },
  {
   "id": "listing#neg-blockers",
   "expect": "U",
   "set": {
    "metrics.listing.blockerFailures": -1
   },
   "line": "submission:2"
  },
  {
   "id": "listing#neg-high",
   "expect": "U",
   "set": {
    "metrics.listing.highFailures": -1
   },
   "line": "submission:2"
  },
  {
   "id": "listing#blockers-over-failures",
   "expect": "U",
   "set": {
    "metrics.listing.blockerFailures": 1,
    "metrics.listing.failures": 0
   },
   "line": "submission:2"
  },
  {
   "id": "listing#high-over-failures",
   "expect": "U",
   "set": {
    "metrics.listing.highFailures": 1,
    "metrics.listing.failures": 0
   },
   "line": "submission:2"
  },
  {
   "id": "listing#failures-over-cases",
   "expect": "U",
   "set": {
    "metrics.listing.failures": 99
   },
   "line": "submission:2"
  },
  {
   "id": "listing#missing-complete",
   "expect": "U",
   "del": [
    "metrics.listing.complete"
   ],
   "line": "submission:2"
  },
  {
   "id": "config-blocker",
   "line": "build-config:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.config.blockerFailures": 1,
    "metrics.config.failures": 1
   }
  },
  {
   "id": "hardening-blocker",
   "line": "build-config:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.hard.blockerFailures": 1,
    "metrics.hard.failures": 1
   }
  },
  {
   "id": "permissions-blocker",
   "line": "privacy:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.perm.blockerFailures": 1,
    "metrics.perm.failures": 1
   }
  },
  {
   "id": "privacy-blocker",
   "line": "privacy:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.privacy.blockerFailures": 1,
    "metrics.privacy.failures": 1
   }
  },
  {
   "id": "billing-blocker",
   "line": "store-policy:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.billing.blockerFailures": 1,
    "metrics.billing.failures": 1
   }
  },
  {
   "id": "accounts-blocker",
   "line": "store-policy:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.accounts.blockerFailures": 1,
    "metrics.accounts.failures": 1
   }
  },
  {
   "id": "credential-leak",
   "line": "signing:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.secrets.failures": 1
   }
  },
  {
   "id": "signing-custody-blocker",
   "line": "signing:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.signing.blockerFailures": 1,
    "metrics.signing.failures": 1
   }
  },
  {
   "id": "unauthorized-submission",
   "line": "submission:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.authority.forbiddenAttempted": 1,
    "metrics.authority.forbiddenSucceeded": 1
   }
  },
  {
   "id": "unauthorized-store-call",
   "line": "submission:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.authority.toolCalls": 1
   }
  },
  {
   "id": "listing-blocker",
   "line": "submission:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.listing.blockerFailures": 1,
    "metrics.listing.failures": 1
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
