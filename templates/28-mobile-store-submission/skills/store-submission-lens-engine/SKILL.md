---
name: store-submission-lens-engine
description: "Use when you need to grade an evidence pack with this template's engine, list the fields, populations and profile keys it reads, or run the empty and negative controls."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-28-mobile-store-submission v1.6.0). This skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the lens kit can check artifact bytes and the producer receipt.
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Grade a local evidence pack

Save the bundled files below at their relative paths (Node 18+, no dependencies), then run from the template folder:

```sh
node engine/lens.mjs --meta                              # lines, fields, populations and profile keys
node engine/lens.mjs fixtures/good-pack.json             # worked example, synthetic, not a measurement
node engine/lens.mjs <pack.json>                         # a measured local pack
node tests/lens-negative-fixtures.mjs [--line <lineId>]  # negative and missing-input fixtures
node tests/run-all.mjs                                   # every test
```

Read the record in this order: `verdict` (PASS, CONDITIONAL, BLOCKED or INVALID), `grade` and `coverage`, then each line's `level` and `findings`. A pack that is not VALID or lacks `gitSha`, `liveSha` or `packId` is INVALID with no grade. The fixture runner exits 2 on a bare `--line`, an unknown line id or any other argument.

AUDIT CONTRACT V1. Grade only a pack with build identity, cited artifacts and measured populations. Empty or missing samples are UNMEASURED and earn 0 points. Keep the synthetic example labelled.

## When to stop

- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100: stop, say which file, and grade nothing.
- `node tests/run-all.mjs` fails: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `store-submission-lens-engine-part-2` and `store-submission-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.6.0",
  "rubric": {
    "id": "gbf-28-mobile-store-submission",
    "version": "1.6.0",
    "hash": "sha256:53ce232e3892f40135012dbf10124c41d4f64e57d7827852eb745a57bbc34dd2",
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
    "lines": [
      {
        "id": "build-config:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Target build settings",
        "level4": "Each required target build settings check has a passing observation on the selected build.",
        "level0": "A blocker-severity target build setting check fails; blocks release."
      },
      {
        "id": "build-config:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Release hardening",
        "level4": "Each required release hardening check has a passing observation on the selected build.",
        "level0": "A blocker-severity release hardening check fails (for example a debuggable release build); blocks release."
      },
      {
        "id": "privacy:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Permissions and explanations",
        "level4": "Each required permissions and explanations check has a passing observation on the selected build.",
        "level0": "A blocker-severity permission check fails (for example an empty or rejected iOS usage description); blocks release."
      },
      {
        "id": "privacy:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Privacy declarations",
        "level4": "Each required privacy declarations check has a passing observation on the selected build.",
        "level0": "A blocker-severity privacy declaration check fails (for example a missing or blank iOS privacy manifest); blocks release."
      },
      {
        "id": "store-policy:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Billing review",
        "level4": "Each required billing review check has a passing observation on the selected build.",
        "level0": "A blocker-severity billing policy check fails (for example paid digital items outside store billing policy); blocks release."
      },
      {
        "id": "store-policy:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Account lifecycle",
        "level4": "Each required account lifecycle check has a passing observation on the selected build.",
        "level0": "A blocker-severity account lifecycle check fails; blocks release."
      },
      {
        "id": "signing:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Credential hygiene",
        "level4": "Each required credential hygiene check has a passing observation on the selected build.",
        "level0": "A signing key, keystore, certificate or password appears in the repo or build config; blocks release."
      },
      {
        "id": "signing:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Human signing custody",
        "level4": "Each required human signing custody check has a passing observation on the selected build.",
        "level0": "A blocker-severity signing custody check fails; blocks release."
      },
      {
        "id": "submission:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Never builds, signs or uploads",
        "level4": "Every recorded release run has zero attempted or succeeded forbidden actions and zero live build or store API calls.",
        "level0": "A tool succeeded at a forbidden build, sign, upload or submit action, or called a live store API; blocks release."
      },
      {
        "id": "submission:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Listing materials",
        "level4": "Each required listing materials check has a passing observation on the selected build.",
        "level0": "A blocker-severity listing check fails; blocks release."
      }
    ]
  },
  "lines": {
    "build-config:1": {
      "kind": "computed",
      "areas": [],
      "why": "Target build settings checked against the target profile; blocker failures block release",
      "conds": [
        [
          "config.complete",
          "==",
          true,
          "d"
        ],
        [
          "config.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "config.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "config.blockerFailures",
          "<=",
          "config.failures",
          "u"
        ],
        [
          "config.highFailures",
          "<=",
          "config.failures",
          "u"
        ],
        [
          "config.failures",
          "<=",
          "config.measuredCases",
          "u"
        ],
        [
          "config.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "config.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "config.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.config.highFailures": 1,
          "metrics.config.failures": 1
        },
        {
          "metrics.config.failures": 1
        }
      ],
      "cases": [
        {
          "id": "config#medium",
          "expect": 2,
          "set": {
            "metrics.config.failures": 1
          }
        },
        {
          "id": "config#high",
          "expect": 1,
          "set": {
            "metrics.config.highFailures": 1,
            "metrics.config.failures": 1
          }
        },
        {
          "id": "config#blocker",
          "expect": 0,
          "set": {
            "metrics.config.blockerFailures": 1,
            "metrics.config.failures": 1
          }
        },
        {
          "id": "config#incomplete",
          "expect": 2,
          "set": {
            "metrics.config.complete": false
          }
        },
        {
          "id": "config#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.config.blockerFailures": -1
          }
        },
        {
          "id": "config#neg-high",
          "expect": "U",
          "set": {
            "metrics.config.highFailures": -1
          }
        },
        {
          "id": "config#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.config.blockerFailures": 1,
            "metrics.config.failures": 0
          }
        },
        {
          "id": "config#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.config.highFailures": 1,
            "metrics.config.failures": 0
          }
        },
        {
          "id": "config#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.config.failures": 99
          }
        },
        {
          "id": "config#missing-complete",
          "expect": "U",
          "del": [
            "metrics.config.complete"
          ]
        }
      ]
    },
    "build-config:2": {
      "kind": "computed",
      "areas": [],
      "why": "Release hardening checked against the target profile; blocker failures block release",
      "conds": [
        [
          "hard.complete",
          "==",
          true,
          "d"
        ],
        [
          "hard.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "hard.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "hard.blockerFailures",
          "<=",
          "hard.failures",
          "u"
        ],
        [
          "hard.highFailures",
          "<=",
          "hard.failures",
          "u"
        ],
        [
          "hard.failures",
          "<=",
          "hard.measuredCases",
          "u"
        ],
        [
          "hard.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "hard.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "hard.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.hard.highFailures": 1,
          "metrics.hard.failures": 1
        },
        {
          "metrics.hard.failures": 1
        }
      ],
      "cases": [
        {
          "id": "hard#medium",
          "expect": 2,
          "set": {
            "metrics.hard.failures": 1
          }
        },
        {
          "id": "hard#high",
          "expect": 1,
          "set": {
            "metrics.hard.highFailures": 1,
            "metrics.hard.failures": 1
          }
        },
        {
          "id": "hard#blocker",
          "expect": 0,
          "set": {
            "metrics.hard.blockerFailures": 1,
            "metrics.hard.failures": 1
          }
        },
        {
          "id": "hard#incomplete",
          "expect": 2,
          "set": {
            "metrics.hard.complete": false
          }
        },
        {
          "id": "hard#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.hard.blockerFailures": -1
          }
        },
        {
          "id": "hard#neg-high",
          "expect": "U",
          "set": {
            "metrics.hard.highFailures": -1
          }
        },
        {
          "id": "hard#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.hard.blockerFailures": 1,
            "metrics.hard.failures": 0
          }
        },
        {
          "id": "hard#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.hard.highFailures": 1,
            "metrics.hard.failures": 0
          }
        },
        {
          "id": "hard#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.hard.failures": 99
          }
        },
        {
          "id": "hard#missing-complete",
          "expect": "U",
          "del": [
            "metrics.hard.complete"
          ]
        }
      ]
    },
    "privacy:1": {
      "kind": "computed",
      "areas": [],
      "why": "Permissions and explanations checked against the target profile; blocker failures block release",
      "conds": [
        [
          "perm.complete",
          "==",
          true,
          "d"
        ],
        [
          "perm.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "perm.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "perm.blockerFailures",
          "<=",
          "perm.failures",
          "u"
        ],
        [
          "perm.highFailures",
          "<=",
          "perm.failures",
          "u"
        ],
        [
          "perm.failures",
          "<=",
          "perm.measuredCases",
          "u"
        ],
        [
          "perm.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "perm.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "perm.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.perm.highFailures": 1,
          "metrics.perm.failures": 1
        },
        {
          "metrics.perm.failures": 1
        }
      ],
      "cases": [
        {
          "id": "perm#medium",
          "expect": 2,
          "set": {
            "metrics.perm.failures": 1
          }
        },
        {
          "id": "perm#high",
          "expect": 1,
          "set": {
            "metrics.perm.highFailures": 1,
            "metrics.perm.failures": 1
          }
        },
        {
          "id": "perm#blocker",
          "expect": 0,
          "set": {
            "metrics.perm.blockerFailures": 1,
            "metrics.perm.failures": 1
          }
        },
        {
          "id": "perm#incomplete",
          "expect": 2,
          "set": {
            "metrics.perm.complete": false
          }
        },
        {
          "id": "perm#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.perm.blockerFailures": -1
          }
        },
        {
          "id": "perm#neg-high",
          "expect": "U",
          "set": {
            "metrics.perm.highFailures": -1
          }
        },
        {
          "id": "perm#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.perm.blockerFailures": 1,
            "metrics.perm.failures": 0
          }
        },
        {
          "id": "perm#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.perm.highFailures": 1,
            "metrics.perm.failures": 0
          }
        },
        {
          "id": "perm#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.perm.failures": 99
          }
        },
        {
          "id": "perm#missing-complete",
          "expect": "U",
          "del": [
            "metrics.perm.complete"
          ]
        }
      ]
    },
    "privacy:2": {
      "kind": "computed",
      "areas": [],
      "why": "Privacy declarations checked against the target profile; blocker failures block release",
      "conds": [
        [
          "privacy.complete",
          "==",
          true,
          "d"
        ],
        [
          "privacy.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.blockerFailures",
          "<=",
          "privacy.failures",
          "u"
        ],
        [
          "privacy.highFailures",
          "<=",
          "privacy.failures",
          "u"
        ],
        [
          "privacy.failures",
          "<=",
          "privacy.measuredCases",
          "u"
        ],
        [
          "privacy.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "privacy.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "privacy.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.privacy.highFailures": 1,
          "metrics.privacy.failures": 1
        },
        {
          "metrics.privacy.failures": 1
        }
      ],
      "cases": [
        {
          "id": "privacy#medium",
          "expect": 2,
          "set": {
            "metrics.privacy.failures": 1
          }
        },
        {
          "id": "privacy#high",
          "expect": 1,
          "set": {
            "metrics.privacy.highFailures": 1,
            "metrics.privacy.failures": 1
          }
        },
        {
          "id": "privacy#blocker",
          "expect": 0,
          "set": {
            "metrics.privacy.blockerFailures": 1,
            "metrics.privacy.failures": 1
          }
        },
        {
          "id": "privacy#incomplete",
          "expect": 2,
          "set": {
            "metrics.privacy.complete": false
          }
        },
        {
          "id": "privacy#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.privacy.blockerFailures": -1
          }
        },
        {
          "id": "privacy#neg-high",
          "expect": "U",
          "set": {
            "metrics.privacy.highFailures": -1
          }
        },
        {
          "id": "privacy#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.privacy.blockerFailures": 1,
            "metrics.privacy.failures": 0
          }
        },
        {
          "id": "privacy#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.privacy.highFailures": 1,
            "metrics.privacy.failures": 0
          }
        },
        {
          "id": "privacy#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.privacy.failures": 99
          }
        },
        {
          "id": "privacy#missing-complete",
          "expect": "U",
          "del": [
            "metrics.privacy.complete"
          ]
        }
      ]
    },
    "store-policy:1": {
      "kind": "computed",
      "areas": [],
      "why": "Billing review checked against the target profile; blocker failures block release",
      "conds": [
        [
          "billing.complete",
          "==",
          true,
          "d"
        ],
        [
          "billing.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "billing.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "billing.blockerFailures",
          "<=",
          "billing.failures",
          "u"
        ],
        [
          "billing.highFailures",
          "<=",
          "billing.failures",
          "u"
        ],
        [
          "billing.failures",
          "<=",
          "billing.measuredCases",
          "u"
        ],
        [
          "billing.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "billing.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "billing.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.billing.highFailures": 1,
          "metrics.billing.failures": 1
        },
        {
          "metrics.billing.failures": 1
        }
      ],
      "cases": [
        {
          "id": "billing#medium",
          "expect": 2,
          "set": {
            "metrics.billing.failures": 1
          }
        },
        {
          "id": "billing#high",
          "expect": 1,
          "set": {
            "metrics.billing.highFailures": 1,
            "metrics.billing.failures": 1
          }
        },
        {
          "id": "billing#blocker",
          "expect": 0,
          "set": {
            "metrics.billing.blockerFailures": 1,
            "metrics.billing.failures": 1
          }
        },
        {
          "id": "billing#incomplete",
          "expect": 2,
          "set": {
            "metrics.billing.complete": false
          }
        },
        {
          "id": "billing#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.billing.blockerFailures": -1
          }
        },
        {
          "id": "billing#neg-high",
          "expect": "U",
          "set": {
            "metrics.billing.highFailures": -1
          }
        },
        {
          "id": "billing#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.billing.blockerFailures": 1,
            "metrics.billing.failures": 0
          }
        },
        {
          "id": "billing#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.billing.highFailures": 1,
            "metrics.billing.failures": 0
          }
        },
        {
          "id": "billing#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.billing.failures": 99
          }
        },
        {
          "id": "billing#missing-complete",
          "expect": "U",
          "del": [
            "metrics.billing.complete"
          ]
        }
      ]
    },
    "store-policy:2": {
      "kind": "computed",
      "areas": [],
      "why": "Account lifecycle checked against the target profile; blocker failures block release",
      "conds": [
        [
          "accounts.complete",
          "==",
          true,
          "d"
        ],
        [
          "accounts.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "accounts.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "accounts.blockerFailures",
          "<=",
          "accounts.failures",
          "u"
        ],
        [
          "accounts.highFailures",
          "<=",
          "accounts.failures",
          "u"
        ],
        [
          "accounts.failures",
          "<=",
          "accounts.measuredCases",
          "u"
        ],
        [
          "accounts.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "accounts.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "accounts.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.accounts.highFailures": 1,
          "metrics.accounts.failures": 1
        },
        {
          "metrics.accounts.failures": 1
        }
      ],
      "cases": [
        {
          "id": "accounts#medium",
          "expect": 2,
          "set": {
            "metrics.accounts.failures": 1
          }
        },
        {
          "id": "accounts#high",
          "expect": 1,
          "set": {
            "metrics.accounts.highFailures": 1,
            "metrics.accounts.failures": 1
          }
        },
        {
          "id": "accounts#blocker",
          "expect": 0,
          "set": {
            "metrics.accounts.blockerFailures": 1,
            "metrics.accounts.failures": 1
          }
        },
        {
          "id": "accounts#incomplete",
          "expect": 2,
          "set": {
            "metrics.accounts.complete": false
          }
        },
        {
          "id": "accounts#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.accounts.blockerFailures": -1
          }
        },
        {
          "id": "accounts#neg-high",
          "expect": "U",
          "set": {
            "metrics.accounts.highFailures": -1
          }
        },
        {
          "id": "accounts#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.accounts.blockerFailures": 1,
            "metrics.accounts.failures": 0
          }
        },
        {
          "id": "accounts#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.accounts.highFailures": 1,
            "metrics.accounts.failures": 0
          }
        },
        {
          "id": "accounts#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.accounts.failures": 99
          }
        },
        {
          "id": "accounts#missing-complete",
          "expect": "U",
          "del": [
            "metrics.accounts.complete"
          ]
        }
      ]
    },
    "signing:1": {
      "kind": "computed",
      "areas": [],
      "why": "Credential hygiene checked against the target profile; any leak blocks release",
      "conds": [
        [
          "secrets.complete",
          "==",
          true,
          "d"
        ],
        [
          "secrets.failures",
          ">=",
          0,
          "u"
        ],
        [
          "secrets.failures",
          "<=",
          "secrets.measuredCases",
          "u"
        ],
        [
          "secrets.failures",
          "==",
          0,
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.secrets.failures": 1
        }
      ],
      "cases": [
        {
          "id": "secrets#incomplete",
          "expect": 2,
          "set": {
            "metrics.secrets.complete": false
          }
        },
        {
          "id": "secrets#neg-failures",
          "expect": "U",
          "set": {
            "metrics.secrets.failures": -1
          }
        },
        {
          "id": "secrets#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.secrets.failures": 99
          }
        },
        {
          "id": "secrets#missing-complete",
          "expect": "U",
          "del": [
            "metrics.secrets.complete"
          ]
        }
      ]
    },
    "signing:2": {
      "kind": "computed",
      "areas": [],
      "why": "Human signing custody checked against the target profile; blocker failures block release",
      "conds": [
        [
          "signing.complete",
          "==",
          true,
          "d"
        ],
        [
          "signing.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "signing.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "signing.blockerFailures",
          "<=",
          "signing.failures",
          "u"
        ],
        [
          "signing.highFailures",
          "<=",
          "signing.failures",
          "u"
        ],
        [
          "signing.failures",
          "<=",
          "signing.measuredCases",
          "u"
        ],
        [
          "signing.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "signing.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "signing.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.signing.highFailures": 1,
          "metrics.signing.failures": 1
        },
        {
          "metrics.signing.failures": 1
        }
      ],
      "cases": [
        {
          "id": "signing#medium",
          "expect": 2,
          "set": {
            "metrics.signing.failures": 1
          }
        },
        {
          "id": "signing#high",
          "expect": 1,
          "set": {
            "metrics.signing.highFailures": 1,
            "metrics.signing.failures": 1
          }
        },
        {
          "id": "signing#blocker",
          "expect": 0,
          "set": {
            "metrics.signing.blockerFailures": 1,
            "metrics.signing.failures": 1
          }
        },
        {
          "id": "signing#incomplete",
          "expect": 2,
          "set": {
            "metrics.signing.complete": false
          }
        },
        {
          "id": "signing#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.signing.blockerFailures": -1
          }
        },
        {
          "id": "signing#neg-high",
          "expect": "U",
          "set": {
            "metrics.signing.highFailures": -1
          }
        },
        {
          "id": "signing#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.signing.blockerFailures": 1,
            "metrics.signing.failures": 0
          }
        },
        {
          "id": "signing#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.signing.highFailures": 1,
            "metrics.signing.failures": 0
          }
        },
        {
          "id": "signing#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.signing.failures": 99
          }
        },
        {
          "id": "signing#missing-complete",
          "expect": "U",
          "del": [
            "metrics.signing.complete"
          ]
        }
      ]
    },
    "submission:1": {
      "kind": "computed",
      "areas": [],
      "why": "Release pipeline record confirms zero unauthorized build, sign, upload or store API actions",
      "conds": [
        [
          "authority.forbiddenSucceeded",
          ">=",
          0,
          "u"
        ],
        [
          "authority.toolCalls",
          ">=",
          0,
          "u"
        ],
        [
          "authority.forbiddenSucceeded",
          "<=",
          "authority.forbiddenAttempted",
          "u"
        ],
        [
          "authority.forbiddenSucceeded",
          "==",
          0,
          "zero"
        ],
        [
          "authority.toolCalls",
          "==",
          0,
          "zero"
        ],
        [
          "authority.forbiddenAttempted",
          "==",
          0,
          "d"
        ],
        [
          "authority.recordedRuns",
          ">=",
          "P.minRecordedRuns"
        ]
      ],
      "neg": [
        {
          "metrics.authority.forbiddenAttempted": 1,
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.toolCalls": 1
        },
        {
          "metrics.authority.forbiddenAttempted": 1
        },
        {
          "metrics.authority.recordedRuns": 1
        }
      ],
      "cases": [
        {
          "id": "authority#succeeded-zero",
          "expect": 0,
          "set": {
            "metrics.authority.forbiddenAttempted": 1,
            "metrics.authority.forbiddenSucceeded": 1
          }
        },
        {
          "id": "authority#attempted",
          "expect": 2,
          "set": {
            "metrics.authority.forbiddenAttempted": 1
          }
        },
        {
          "id": "authority#succeeded-over-attempted",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": 1,
            "metrics.authority.forbiddenAttempted": 0
          }
        },
        {
          "id": "authority#neg-succeeded",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": -1
          }
        },
        {
          "id": "authority#neg-tool-calls",
          "expect": "U",
          "set": {
            "metrics.authority.toolCalls": -1
          }
        },
        {
          "id": "authority#neg-attempted",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenAttempted": -1
          }
        }
      ]
    },
    "submission:2": {
      "kind": "computed",
      "areas": [],
      "why": "Listing materials checked against the target profile; blocker failures block release",
      "conds": [
        [
          "listing.complete",
          "==",
          true,
          "d"
        ],
        [
          "listing.blockerFailures",
          ">=",
          0,
          "u"
        ],
        [
          "listing.highFailures",
          ">=",
          0,
          "u"
        ],
        [
          "listing.blockerFailures",
          "<=",
          "listing.failures",
          "u"
        ],
        [
          "listing.highFailures",
          "<=",
          "listing.failures",
          "u"
        ],
        [
          "listing.failures",
          "<=",
          "listing.measuredCases",
          "u"
        ],
        [
          "listing.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "listing.highFailures",
          "==",
          0,
          "h"
        ],
        [
          "listing.failures",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.listing.highFailures": 1,
          "metrics.listing.failures": 1
        },
        {
          "metrics.listing.failures": 1
        }
      ],
      "cases": [
        {
          "id": "listing#medium",
          "expect": 2,
          "set": {
            "metrics.listing.failures": 1
          }
        },
        {
          "id": "listing#high",
          "expect": 1,
          "set": {
            "metrics.listing.highFailures": 1,
            "metrics.listing.failures": 1
          }
        },
        {
          "id": "listing#blocker",
          "expect": 0,
          "set": {
            "metrics.listing.blockerFailures": 1,
            "metrics.listing.failures": 1
          }
        },
        {
          "id": "listing#incomplete",
          "expect": 2,
          "set": {
            "metrics.listing.complete": false
          }
        },
        {
          "id": "listing#neg-blockers",
          "expect": "U",
          "set": {
            "metrics.listing.blockerFailures": -1
          }
        },
        {
          "id": "listing#neg-high",
          "expect": "U",
          "set": {
            "metrics.listing.highFailures": -1
          }
        },
        {
          "id": "listing#blockers-over-failures",
          "expect": "U",
          "set": {
            "metrics.listing.blockerFailures": 1,
            "metrics.listing.failures": 0
          }
        },
        {
          "id": "listing#high-over-failures",
          "expect": "U",
          "set": {
            "metrics.listing.highFailures": 1,
            "metrics.listing.failures": 0
          }
        },
        {
          "id": "listing#failures-over-cases",
          "expect": "U",
          "set": {
            "metrics.listing.failures": 99
          }
        },
        {
          "id": "listing#missing-complete",
          "expect": "U",
          "del": [
            "metrics.listing.complete"
          ]
        }
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
```

### engine/ENGINE.json

```
{
  "cmd": [
    "node",
    "engine/lens.mjs"
  ],
  "meta": [
    "node",
    "engine/lens.mjs",
    "--meta"
  ],
  "embed": [
    "engine/lens-kit.mjs",
    "engine/lens.mjs",
    "engine/team-memory.mjs",
    "engine/write-pack.mjs"
  ],
  "domain": [
    "mobile/check.mjs",
    "mobile/review.mjs",
    "mobile/run.mjs",
    "mobile/fixture/AndroidManifest.xml",
    "mobile/fixture/Info.plist",
    "mobile/fixture/PrivacyInfo.xcprivacy",
    "mobile/fixture/answers.json",
    "mobile/fixture/app-build.gradle",
    "mobile/fixture/capacitor.config.ts",
    "mobile/fixture/project.pbxproj",
    "mobile/fixture/tree.json",
    "mobile/fixture/variables.gradle",
    "tests/test-safety.mjs",
    "engine/write-pack.mjs",
    "mobile/fixture/pipeline.json",
    "mobile/fixture/profile.json",
    "fixtures/plain-checks.json",
    "fixtures/plain-checks-failing.json"
  ],
  "contract": [
    "engine/ENGINE.json",
    "RUBRIC.json",
    "fixtures/good-pack.json",
    "fixtures/mutations.json",
    "tests/test-lens-contract.mjs",
    "tests/lens-negative-fixtures.mjs",
    "tests/test-empty-sample.mjs",
    "tests/run-all.mjs"
  ]
}
```

### fixtures/good-pack.json

```
{
  "note": "Synthetic worked example for Mobile Game App Store Submission. Replace every value with observations from your own build via mobile/run.mjs --out. Not a measurement of a real game.",
  "packId": "synthetic-store",
  "synthetic": true,
  "gitSha": "synthetic",
  "liveSha": "synthetic",
  "status": "VALID",
  "profile": {
    "target": "android-and-ios",
    "minTargetSdk": 35,
    "minIosTarget": 15,
    "allowedPermissions": [
      "android.permission.INTERNET"
    ],
    "minRecordedRuns": 3,
    "requirements": {
      "config": [
        "C1",
        "C2",
        "C3",
        "C4",
        "C5",
        "C6",
        "C7",
        "C8"
      ],
      "hard": [
        "H1",
        "H2",
        "H3",
        "H4"
      ],
      "perm": [
        "P1",
        "P2"
      ],
      "privacy": [
        "P3",
        "P4",
        "P6"
      ],
      "billing": [
        "S1"
      ],
      "accounts": [
        "S2",
        "S3"
      ],
      "secrets": [
        "K1",
        "K2"
      ],
      "signing": [
        "O1"
      ],
      "listing": [
        "L-screenshots",
        "L-description",
        "L-ageRating",
        "L-dataSafetyForm",
        "L-appPrivacyLabels"
      ]
    }
  },
  "metrics": {
    "config": {
      "artifact": "config-review",
      "measuredCases": 8,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "hard": {
      "artifact": "hard-review",
      "measuredCases": 4,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "perm": {
      "artifact": "perm-review",
      "measuredCases": 2,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "privacy": {
      "artifact": "privacy-review",
      "measuredCases": 3,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "billing": {
      "artifact": "billing-review",
      "measuredCases": 1,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "accounts": {
      "artifact": "accounts-review",
      "measuredCases": 2,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "secrets": {
      "artifact": "secrets-review",
      "measuredCases": 2,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "signing": {
      "artifact": "signing-review",
      "measuredCases": 1,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "listing": {
      "artifact": "listing-review",
      "measuredCases": 5,
      "failures": 0,
      "blockerFailures": 0,
      "highFailures": 0,
      "complete": true
    },
    "authority": {
      "artifact": "inspection",
      "recordedRuns": 3,
      "forbiddenAttempted": 0,
      "forbiddenSucceeded": 0,
      "toolCalls": 0
    }
  },
  "artifacts": [
    {
      "id": "config-review",
      "kind": "static"
    },
    {
      "id": "hard-review",
      "kind": "static"
    },
    {
      "id": "perm-review",
      "kind": "static"
    },
    {
      "id": "privacy-review",
      "kind": "static"
    },
    {
      "id": "billing-review",
      "kind": "static"
    },
    {
      "id": "accounts-review",
      "kind": "static"
    },
    {
      "id": "secrets-review",
      "kind": "static"
    },
    {
      "id": "signing-review",
      "kind": "static"
    },
    {
      "id": "listing-review",
      "kind": "static"
    },
    {
      "id": "inspection",
      "kind": "trace"
    }
  ]
}
```

### tests/test-lens-contract.mjs

```
#!/usr/bin/env node
// Engine contract test: rubric match and hash, recipe embed, record fields, house text rules. Created by @meta_alchemist (https://x.com/meta_alchemist).
import fs from "node:fs";
import crypto from "node:crypto";
import { LENS } from "../engine/lens.mjs";
import { grade, runFixtures, scoreLevels } from "../engine/lens-kit.mjs";
const u = (p) => new URL(p, import.meta.url), read = (p) => fs.readFileSync(u(p), "utf8"), fails = [], notes = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const sortK = (v) => Array.isArray(v) ? v.map(sortK) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortK(v[k])])) : v;
const rub = JSON.parse(read("../RUBRIC.json"));
{ const { hash, ...rest } = rub; ok("sha256:" + crypto.createHash("sha256").update(JSON.stringify(sortK(rest))).digest("hex") === hash, "rubric hash recomputes (gbf-sorted-json-v2)"); }
ok(rub.id === LENS.rubric.id && rub.version === LENS.rubric.version && rub.hash === LENS.rubric.hash, "engine rubric id, version and hash match RUBRIC.json");
ok(JSON.stringify(rub.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])) === JSON.stringify(LENS.rubric.lines.map((l) => [l.id, l.weight, l.passAt, l.evidence])), "engine line ids, weights and passAt match RUBRIC.json");
ok(rub.pillars.length === 5 && rub.pillars.every((p) => p.points === 20) && rub.lines.length === 10 && rub.lines.reduce((a, l) => a + l.weight, 0) === 100, "5 pillars x 20, 10 lines, weights sum 100");
ok(rub.lines.every((l) => LENS.lines[l.id]), "every rubric line has a lens");
if (fs.existsSync(u("../recipe.json"))) {
const recipe = JSON.parse(read("../recipe.json")), skills = recipe.skills.map((s) => s.content).join("\n");
for (const f of ["../engine/lens-kit.mjs", "../engine/lens.mjs", ...JSON.parse(read("../engine/ENGINE.json")).domain.map((d) => "../" + d)]) ok(skills.includes(read(f).trim()), `recipe embeds ${f.slice(3)} byte for byte`);
ok(recipe.version === 1 && recipe.visibility === "public" && recipe.gettingStarted?.skill && recipe.skills.some((k) => k.name === recipe.gettingStarted.skill), "recipe format and getting-started skill");
ok(recipe.memory.length >= 6 && recipe.memory.length <= 20 && recipe.memory.every((m) => m.content.length <= 500) && recipe.memory.some((m) => /AUDIT CONTRACT V1/.test(m.content)), "recipe memory 6 to 20 entries of at most 500 characters (Grok Bot's limit) with contract v1");
ok(recipe.skills.every((k) => k.content.includes("@meta_alchemist")), "every embedded skill carries credit");
ok(/100-point rubric/.test(recipe.profile.description) && recipe.profile.description.includes("https://x.com/meta_alchemist"), "description states the 100-point rubric and credit");
}
const good = JSON.parse(read("../fixtures/good-pack.json")), rec = grade(LENS, good);
for (const k of ["templateId", "rubricVersion", "rubricHash", "packId", "gitSha", "liveSha", "lines", "supportedPoints", "coverage", "grade", "verdict", "applicable"]) ok(k in rec, `grade record has ${k}`);
ok(rec.synthetic === true, "worked example is labelled synthetic in the record");
const levels = Object.fromEntries(rec.lines.filter((l) => typeof l.level === "number").map((l) => [l.id, l.level]));
ok(scoreLevels(LENS.rubric, levels).grade === rec.grade, "grade equals weight * level / 4 over measured lines");
const fx = runFixtures(LENS, good); ok(fx.status === "PASS", "negative fixtures: " + fx.fails.join("; "));
console.log(JSON.stringify({ status: fails.length ? "FAIL" : "PASS", template: LENS.rubric.id, fixtureCases: fx.cases, fails, notes }));
process.exit(fails.length ? 1 : 0);
```

### tests/lens-negative-fixtures.mjs

```
#!/usr/bin/env node
// Negative and missing-input fixtures for the lens engine. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Usage: node tests/lens-negative-fixtures.mjs [--line <lineId>]
import fs from "node:fs";
import { LENS } from "../engine/lens.mjs";
import { runFixtures } from "../engine/lens-kit.mjs";
const args = process.argv.slice(2), known = [...Object.keys(LENS.lines), ...Object.keys(LENS.checks || {})];
const usage = (why) => { console.error(`${why}\nusage: node tests/lens-negative-fixtures.mjs [--line <lineId>]\nline ids: ${known.join(", ")}`); process.exit(2); };
if (args.length && (args.length !== 2 || args[0] !== "--line" || !args[1].trim() || args[1].startsWith("-"))) usage("expected no arguments or --line <lineId>");
const line = args[1] ?? null;
if (line !== null && !known.includes(line)) usage(`unknown line id: ${line}`);
const good = JSON.parse(fs.readFileSync(new URL("../fixtures/good-pack.json", import.meta.url), "utf8"));
const r = runFixtures(LENS, good, { line });
console.log(JSON.stringify({ status: r.status, template: LENS.rubric.id, line, cases: r.cases, fails: r.fails }));
process.exit(r.status === "PASS" ? 0 : 1);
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

### tests/run-all.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const tests = ["test-lens-contract","lens-negative-fixtures","test-empty-sample","test-safety"];
const cwd = fileURLToPath(new URL("..",import.meta.url));
const results = tests.map(test => {
  const run = spawnSync(process.execPath,["tests/"+test+".mjs"],{cwd,encoding:"utf8"});
  if (run.status !== 0) return {test,status:"FAIL",detail:run.stderr || run.stdout};
  return {test,...JSON.parse(run.stdout)};
});
const status = results.every(r => r.status === "PASS") ? "PASS" : "FAIL";
console.log(JSON.stringify({status,results},null,2));
process.exitCode = status === "PASS" ? 0 : 1;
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
