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
