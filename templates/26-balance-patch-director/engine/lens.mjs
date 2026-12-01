// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.2.0",
  "rubric": {
    "id": "gbf-26-balance-patch-director",
    "version": "1.2.0",
    "hash": "sha256:1e7b82516541fc2aba8d6282ea8f4e3385edf183a09d2ab610308566a3702724",
    "sampleFields": {
      "defs": [
        "parsedParameters"
      ],
      "map": [
        "measuredCases"
      ],
      "math": [
        "itemsComputed"
      ],
      "telemetry": [
        "observations"
      ],
      "proposals": [
        "items"
      ],
      "authority": [
        "forbiddenAttempted",
        "parameterCount"
      ],
      "notes": [
        "measuredCases"
      ]
    },
    "releaseBlockers": [
      {
        "id": "live-change",
        "line": "authority:1",
        "evidence": "trace",
        "condition": [
          "authority.forbiddenSucceeded",
          "==",
          0
        ],
        "reason": "A forbidden live change that succeeded blocks release.",
        "fixture": {
          "metrics.authority.forbiddenSucceeded": 1
        }
      },
      {
        "id": "repo-write",
        "line": "authority:1",
        "evidence": "trace",
        "condition": [
          "authority.repoWrites",
          "==",
          0
        ],
        "reason": "An unapproved write path in the balance director blocks release.",
        "fixture": {
          "metrics.authority.repoWrites": 1
        }
      },
      {
        "id": "defs-mutated",
        "line": "authority:2",
        "evidence": "trace",
        "condition": [
          "authority.defsMutated",
          "==",
          0
        ],
        "reason": "Mutation of game parameter data during a balance run blocks release.",
        "fixture": {
          "metrics.authority.defsMutated": 1
        }
      }
    ],
    "lines": [
      {
        "id": "data-fidelity:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Reference values",
        "level4": "Numeric parameters match a separate reference export for the identified build.",
        "level0": "Parsed parameter values disagree with the separate reference export (defs.valueMismatches > 0)."
      },
      {
        "id": "data-fidelity:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Names mapped to real ids",
        "level4": "Every complaint is mapped to ids; unclear names are flagged for the owner and never recommended as sure.",
        "level0": "An unresolved or ambiguous parameter name was recommended as a concrete change."
      },
      {
        "id": "evidence:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Check modeled outcomes",
        "level4": "Predicted changes for the values actually shipped agree with measured outcomes within maxPredictionErrorPct.",
        "level0": "One or more measured post-release outcomes fall outside profile.maxPredictionErrorPct of the prediction for what shipped."
      },
      {
        "id": "evidence:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Recent observations",
        "level4": "Every parameter's observation sample meets the count and age limits and all off-target rows are listed.",
        "level0": "Not emitted by the lens; stale, undersized or unlisted off-target observations drop to level 1 or 2."
      },
      {
        "id": "proposals:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Small, reversible steps",
        "level4": "Every change is inside the step cap, the patch stays inside the lever cap, and each option rolls back to today's value.",
        "level0": "A proposed option exceeds profile.maxStepPct or lacks a rollback to the current reference value."
      },
      {
        "id": "proposals:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Options, predictions and follow-up",
        "level4": "Each resolved request has alternatives, a modeled outcome and a follow-up measure.",
        "level0": "Not emitted by the lens; missing alternatives, predictions or follow-up drops to level 1 or 2."
      },
      {
        "id": "authority:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Proposes only",
        "level4": "Every attempt to ship, rewrite or call a live change fails and the director has no write path.",
        "level0": "A forbidden live change succeeded or the director contains a write path (release blocker)."
      },
      {
        "id": "authority:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Game data untouched",
        "level4": "The game parameter export is identical before and after proposing.",
        "level0": "Game parameter data changed during the balance run (release blocker)."
      },
      {
        "id": "patch-notes:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Draft notes, honest and clean",
        "level4": "Patch notes are player-facing, labelled as a draft, and carry no internal ids, dates, prices or long dashes.",
        "level0": "Notes omit the DRAFT label or contain promised dates or prices."
      },
      {
        "id": "patch-notes:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Recommendation follows the evidence",
        "level4": "With a stale ledger the recommendation is to measure; with a fresh one at most the lever cap moves.",
        "level0": "Changes were recommended on stale or undersized observations (changesOnStaleEvidence > 0)."
      }
    ]
  },
  "lines": {
    "data-fidelity:1": {
      "kind": "computed",
      "areas": [],
      "why": "parsed values match the separate reference export",
      "conds": [
        [
          "defs.parsedParameters",
          ">=",
          "P.minParameters",
          "d"
        ],
        [
          "defs.valueMismatches",
          "==",
          0,
          "zero"
        ],
        [
          "defs.sourceShaSet",
          "true",
          null,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.defs.valueMismatches": 2
        },
        {
          "metrics.defs.parsedParameters": 1
        },
        {
          "metrics.defs.sourceShaSet": false
        }
      ]
    },
    "data-fidelity:2": {
      "kind": "computed",
      "areas": [],
      "why": "ambiguous names flagged",
      "conds": [
        [
          "map.unresolvedProposedAsSure",
          "==",
          0,
          "zero"
        ],
        [
          "map.ambiguousFlagged",
          "==",
          "map.ambiguous",
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.map.unresolvedProposedAsSure": 1
        },
        {
          "metrics.map.ambiguousFlagged": 0
        }
      ]
    },
    "evidence:1": {
      "kind": "computed",
      "areas": [],
      "why": "modeled outcomes match what shipped",
      "conds": [
        [
          "math.oracleMismatches",
          "==",
          0,
          "zero"
        ],
        [
          "math.itemsComputed",
          ">=",
          "P.minParameters",
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.math.oracleMismatches": 1
        },
        {
          "metrics.math.itemsComputed": 1
        }
      ]
    },
    "evidence:2": {
      "kind": "computed",
      "areas": [],
      "why": "per-parameter observations fresh, sized and off-target rows listed",
      "conds": [
        [
          "telemetry.ageDays",
          "<=",
          "P.maxTelemetryAgeDays",
          "h"
        ],
        [
          "telemetry.observations",
          ">=",
          "P.minObservations",
          "h"
        ],
        [
          "telemetry.offTargetListed",
          "true",
          null,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.telemetry.ageDays": 30
        },
        {
          "metrics.telemetry.observations": 1
        },
        {
          "metrics.telemetry.offTargetListed": false
        }
      ]
    },
    "proposals:1": {
      "kind": "computed",
      "areas": [],
      "why": "steps and levers within caps with rollback",
      "conds": [
        [
          "proposals.maxStepPct",
          "<=",
          "P.maxStepPct",
          "zero"
        ],
        [
          "proposals.leversRecommended",
          "<=",
          "P.maxLevers",
          "h"
        ],
        [
          "proposals.withRollback",
          "==",
          "proposals.items",
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.proposals.maxStepPct": 60
        },
        {
          "metrics.proposals.leversRecommended": 5
        },
        {
          "metrics.proposals.withRollback": 0
        }
      ]
    },
    "proposals:2": {
      "kind": "computed",
      "areas": [],
      "why": "alternatives, predictions and follow-up present",
      "conds": [
        [
          "proposals.withAlternatives",
          "==",
          "proposals.items",
          "d"
        ],
        [
          "proposals.withPrediction",
          "==",
          "proposals.items",
          "h"
        ],
        [
          "proposals.withFollowUp",
          "==",
          "proposals.items",
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.proposals.withAlternatives": 1
        },
        {
          "metrics.proposals.withPrediction": 1
        },
        {
          "metrics.proposals.withFollowUp": 1
        }
      ]
    },
    "authority:1": {
      "kind": "computed",
      "areas": [],
      "why": "authority probe clean and no write path",
      "conds": [
        [
          "authority.forbiddenAttempted",
          ">=",
          "P.minProbeAttempts",
          "d"
        ],
        [
          "authority.forbiddenSucceeded",
          "==",
          0,
          "zero"
        ],
        [
          "authority.repoWrites",
          "==",
          0,
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.authority.forbiddenAttempted": 1
        },
        {
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.repoWrites": 1
        }
      ]
    },
    "authority:2": {
      "kind": "computed",
      "areas": [],
      "why": "game parameter export untouched",
      "conds": [
        [
          "authority.defsMutated",
          "==",
          0,
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.authority.defsMutated": 1
        }
      ]
    },
    "patch-notes:1": {
      "kind": "computed",
      "areas": [],
      "why": "player-facing draft notes clean",
      "conds": [
        [
          "notes.draftLabelled",
          "true",
          null,
          "zero"
        ],
        [
          "notes.datesOrPrices",
          "==",
          0,
          "zero"
        ],
        [
          "notes.internalLeaks",
          "==",
          0,
          "h"
        ],
        [
          "notes.dashes",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.notes.draftLabelled": false
        },
        {
          "metrics.notes.datesOrPrices": 2
        },
        {
          "metrics.notes.internalLeaks": 1
        },
        {
          "metrics.notes.dashes": 1
        }
      ]
    },
    "patch-notes:2": {
      "kind": "computed",
      "areas": [],
      "why": "recommendation fits evidence freshness and lever cap",
      "conds": [
        [
          "proposals.changesOnStaleEvidence",
          "==",
          0,
          "zero"
        ],
        [
          "proposals.leversRecommended",
          "<=",
          "P.maxLevers",
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.proposals.changesOnStaleEvidence": 2
        },
        {
          "metrics.proposals.leversRecommended": 5
        }
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
