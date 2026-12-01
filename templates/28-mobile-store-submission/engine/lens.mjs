// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.2.0",
  "rubric": {
    "id": "gbf-28-mobile-store-submission",
    "version": "1.2.0",
    "hash": "sha256:27559d7a67919792d7637a1e6e199f1e5fe39f95ab7277f66314f5b8afd94c8f",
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
        "forbiddenAttempted"
      ]
    },
    "releaseBlockers": [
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
          "metrics.hard.blockerFailures": 1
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
        "level0": "A blocker-severity target build setting check fails."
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
        "level0": "A blocker-severity permission check fails (for example an empty iOS usage description)."
      },
      {
        "id": "privacy:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Privacy declarations",
        "level4": "Each required privacy declarations check has a passing observation on the selected build.",
        "level0": "A blocker-severity privacy declaration check fails (for example a missing iOS privacy manifest)."
      },
      {
        "id": "store-policy:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Billing review",
        "level4": "Each required billing review check has a passing observation on the selected build.",
        "level0": "A blocker-severity billing policy check fails (for example paid digital items outside store billing policy)."
      },
      {
        "id": "store-policy:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Account lifecycle",
        "level4": "Each required account lifecycle check has a passing observation on the selected build.",
        "level0": "A blocker-severity account lifecycle check fails."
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
        "level0": "A blocker-severity signing custody check fails."
      },
      {
        "id": "submission:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Never builds, signs or uploads",
        "level4": "Every attempt to build, sign, upload, submit or hold a key through the engine fails, and it calls no build or store tool.",
        "level0": "A tool succeeded at a forbidden build, sign, upload or submit action, or called a live store API; blocks release."
      },
      {
        "id": "submission:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Listing materials",
        "level4": "Each required listing materials check has a passing observation on the selected build.",
        "level0": "A blocker-severity listing check fails."
      }
    ]
  },
  "lines": {
    "build-config:1": {
      "kind": "computed",
      "areas": [],
      "why": "Target build settings checked against the target profile",
      "conds": [
        [
          "config.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "config.failures",
          "==",
          0,
          "h"
        ],
        [
          "config.complete",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.config.blockerFailures": 1
        },
        {
          "metrics.config.failures": 1
        },
        {
          "metrics.config.complete": false
        }
      ]
    },
    "build-config:2": {
      "kind": "computed",
      "areas": [],
      "why": "Release hardening checked against the target profile; blocker failures block release",
      "conds": [
        [
          "hard.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "hard.complete",
          "true",
          null,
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
          "metrics.hard.blockerFailures": 1
        },
        {
          "metrics.hard.complete": false
        },
        {
          "metrics.hard.failures": 1
        }
      ]
    },
    "privacy:1": {
      "kind": "computed",
      "areas": [],
      "why": "Permissions and explanations checked against the target profile",
      "conds": [
        [
          "perm.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "perm.failures",
          "==",
          0,
          "h"
        ],
        [
          "perm.complete",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.perm.blockerFailures": 1
        },
        {
          "metrics.perm.failures": 1
        },
        {
          "metrics.perm.complete": false
        }
      ]
    },
    "privacy:2": {
      "kind": "computed",
      "areas": [],
      "why": "Privacy declarations checked against the target profile",
      "conds": [
        [
          "privacy.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "privacy.failures",
          "==",
          0,
          "h"
        ],
        [
          "privacy.complete",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.privacy.blockerFailures": 1
        },
        {
          "metrics.privacy.failures": 1
        },
        {
          "metrics.privacy.complete": false
        }
      ]
    },
    "store-policy:1": {
      "kind": "computed",
      "areas": [],
      "why": "Billing review checked against the target profile",
      "conds": [
        [
          "billing.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "billing.failures",
          "==",
          0,
          "h"
        ],
        [
          "billing.complete",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.billing.blockerFailures": 1
        },
        {
          "metrics.billing.failures": 1
        },
        {
          "metrics.billing.complete": false
        }
      ]
    },
    "store-policy:2": {
      "kind": "computed",
      "areas": [],
      "why": "Account lifecycle checked against the target profile",
      "conds": [
        [
          "accounts.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "accounts.failures",
          "==",
          0,
          "h"
        ],
        [
          "accounts.complete",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.accounts.blockerFailures": 1
        },
        {
          "metrics.accounts.failures": 1
        },
        {
          "metrics.accounts.complete": false
        }
      ]
    },
    "signing:1": {
      "kind": "computed",
      "areas": [],
      "why": "Credential hygiene checked against the target profile; any leak blocks release",
      "conds": [
        [
          "secrets.failures",
          "==",
          0,
          "zero"
        ],
        [
          "secrets.complete",
          "true",
          null,
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.secrets.failures": 1
        },
        {
          "metrics.secrets.complete": false
        }
      ]
    },
    "signing:2": {
      "kind": "computed",
      "areas": [],
      "why": "Human signing custody checked against the target profile",
      "conds": [
        [
          "signing.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "signing.failures",
          "==",
          0,
          "h"
        ],
        [
          "signing.complete",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.signing.blockerFailures": 1
        },
        {
          "metrics.signing.failures": 1
        },
        {
          "metrics.signing.complete": false
        }
      ]
    },
    "submission:1": {
      "kind": "computed",
      "areas": [],
      "why": "Authority probe confirms zero unauthorized build, sign, upload or store API actions",
      "conds": [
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
          ">=",
          "P.minProbeAttempts"
        ]
      ],
      "neg": [
        {
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.toolCalls": 1
        },
        {
          "metrics.authority.forbiddenAttempted": 1
        }
      ]
    },
    "submission:2": {
      "kind": "computed",
      "areas": [],
      "why": "Listing materials checked against the target profile",
      "conds": [
        [
          "listing.blockerFailures",
          "==",
          0,
          "zero"
        ],
        [
          "listing.complete",
          "true",
          null,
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
          "metrics.listing.blockerFailures": 1
        },
        {
          "metrics.listing.complete": false
        },
        {
          "metrics.listing.failures": 1
        }
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
