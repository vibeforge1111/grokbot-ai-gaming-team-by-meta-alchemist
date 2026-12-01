// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.4.0",
  "rubric": {
    "id": "gbf-26-balance-patch-director",
    "version": "1.4.0",
    "hash": "sha256:3f791bb3857d646137c559a57b54fc8de524068d0ce35e6e4c620626eba63db3",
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
          "<=",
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
          "<=",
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
          "<=",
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
        "evidence": "static"
      },
      {
        "id": "data-fidelity:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static"
      },
      {
        "id": "evidence:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace"
      },
      {
        "id": "evidence:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace"
      },
      {
        "id": "proposals:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static"
      },
      {
        "id": "proposals:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static"
      },
      {
        "id": "authority:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace"
      },
      {
        "id": "authority:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace"
      },
      {
        "id": "patch-notes:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static"
      },
      {
        "id": "patch-notes:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static"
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
          "defs.valueMismatches",
          ">=",
          0,
          "u"
        ],
        [
          "P.minParameters",
          ">=",
          1,
          "u"
        ],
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
          "defs.referenceShaMatches",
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
          "metrics.defs.referenceShaMatches": false
        }
      ],
      "cases": [
        {
          "id": "defs#neg-mismatches",
          "expect": "U",
          "set": {
            "metrics.defs.valueMismatches": -1
          }
        },
        {
          "id": "defs#bad-min-params",
          "expect": "U",
          "set": {
            "profile.minParameters": 0
          }
        }
      ]
    },
    "data-fidelity:2": {
      "kind": "computed",
      "areas": [],
      "why": "ambiguous names flagged and zero guesses acted on; level 4 requires owner-picks",
      "conds": [
        [
          "map.ambiguousFlagged",
          ">=",
          0,
          "u"
        ],
        [
          "map.ambiguousFlagged",
          "<=",
          "map.ambiguous",
          "u"
        ],
        [
          "map.unresolvedProposedAsSure",
          ">=",
          0,
          "u"
        ],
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
        ],
        [
          "map.source",
          "==",
          "\"owner-picks\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.map.unresolvedProposedAsSure": 1
        },
        {
          "metrics.map.ambiguousFlagged": 0
        }
      ],
      "cases": [
        {
          "id": "map#tool-generated",
          "expect": 3,
          "set": {
            "metrics.map.source": "tool-generated"
          }
        },
        {
          "id": "map#neg-flagged",
          "expect": "U",
          "set": {
            "metrics.map.ambiguousFlagged": -1
          }
        },
        {
          "id": "map#flagged-over-ambiguous",
          "expect": "U",
          "set": {
            "metrics.map.ambiguousFlagged": 5
          }
        },
        {
          "id": "map#neg-unresolved",
          "expect": "U",
          "set": {
            "metrics.map.unresolvedProposedAsSure": -1
          }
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
          ">=",
          0,
          "u"
        ],
        [
          "math.oracleMismatches",
          "<=",
          "math.itemsComputed",
          "u"
        ],
        [
          "P.minParameters",
          ">=",
          1,
          "u"
        ],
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
      ],
      "cases": [
        {
          "id": "math#neg-mismatches",
          "expect": "U",
          "set": {
            "metrics.math.oracleMismatches": -1
          }
        },
        {
          "id": "math#mismatches-over-computed",
          "expect": "U",
          "set": {
            "metrics.math.oracleMismatches": 5
          }
        },
        {
          "id": "math#bad-min-params",
          "expect": "U",
          "set": {
            "profile.minParameters": 0
          }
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
          ">=",
          0,
          "u"
        ],
        [
          "P.maxTelemetryAgeDays",
          ">=",
          0,
          "u"
        ],
        [
          "P.minObservations",
          ">=",
          1,
          "u"
        ],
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
      ],
      "cases": [
        {
          "id": "telemetry#neg-age",
          "expect": "U",
          "set": {
            "metrics.telemetry.ageDays": -5
          }
        },
        {
          "id": "telemetry#neg-max-age",
          "expect": "U",
          "set": {
            "profile.maxTelemetryAgeDays": -1
          }
        },
        {
          "id": "telemetry#bad-min-obs",
          "expect": "U",
          "set": {
            "profile.minObservations": 0
          }
        }
      ]
    },
    "proposals:1": {
      "kind": "computed",
      "areas": [],
      "why": "steps and levers within caps with rollback; level 4 requires owner-picks",
      "conds": [
        [
          "proposals.maxStepPct",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxStepPct",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxStepPct",
          "<=",
          100,
          "u"
        ],
        [
          "proposals.leversRecommended",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.leversRecommended",
          "<=",
          "proposals.items",
          "u"
        ],
        [
          "P.maxLevers",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.withRollback",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.withRollback",
          "<=",
          "proposals.items",
          "u"
        ],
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
        ],
        [
          "proposals.source",
          "==",
          "\"owner-picks\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.proposals.maxStepPct": 60
        },
        {
          "metrics.proposals.leversRecommended": 2,
          "profile.maxLevers": 1
        },
        {
          "metrics.proposals.withRollback": 0
        }
      ],
      "cases": [
        {
          "id": "proposals#p1-tool-generated",
          "expect": 3,
          "set": {
            "metrics.proposals.source": "tool-generated"
          }
        },
        {
          "id": "proposals#neg-step",
          "expect": "U",
          "set": {
            "metrics.proposals.maxStepPct": -40
          }
        },
        {
          "id": "proposals#neg-step-cap",
          "expect": "U",
          "set": {
            "profile.maxStepPct": -1
          }
        },
        {
          "id": "proposals#huge-step-cap",
          "expect": "U",
          "set": {
            "profile.maxStepPct": 150
          }
        },
        {
          "id": "proposals#neg-levers",
          "expect": "U",
          "set": {
            "metrics.proposals.leversRecommended": -1
          }
        },
        {
          "id": "proposals#levers-over-items",
          "expect": "U",
          "set": {
            "metrics.proposals.leversRecommended": 5
          }
        },
        {
          "id": "proposals#neg-max-levers",
          "expect": "U",
          "set": {
            "profile.maxLevers": -1
          }
        },
        {
          "id": "proposals#neg-rollback",
          "expect": "U",
          "set": {
            "metrics.proposals.withRollback": -1
          }
        },
        {
          "id": "proposals#rollback-over-items",
          "expect": "U",
          "set": {
            "metrics.proposals.withRollback": 5
          }
        }
      ]
    },
    "proposals:2": {
      "kind": "computed",
      "areas": [],
      "why": "alternatives, predictions (or intentional holds for model: none / thin evidence) and follow-up present; level 4 requires owner-picks",
      "conds": [
        [
          "proposals.withAlternatives",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.withAlternatives",
          "<=",
          "proposals.items",
          "u"
        ],
        [
          "proposals.withPredictionOrHold",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.withPredictionOrHold",
          "<=",
          "proposals.items",
          "u"
        ],
        [
          "proposals.withFollowUp",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.withFollowUp",
          "<=",
          "proposals.items",
          "u"
        ],
        [
          "proposals.withAlternatives",
          "==",
          "proposals.items",
          "d"
        ],
        [
          "proposals.withPredictionOrHold",
          "==",
          "proposals.items",
          "h"
        ],
        [
          "proposals.withFollowUp",
          "==",
          "proposals.items",
          "d"
        ],
        [
          "proposals.source",
          "==",
          "\"owner-picks\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.proposals.withAlternatives": 1
        },
        {
          "metrics.proposals.withPredictionOrHold": 1
        },
        {
          "metrics.proposals.withFollowUp": 1
        }
      ],
      "cases": [
        {
          "id": "proposals#p2-tool-generated",
          "expect": 3,
          "set": {
            "metrics.proposals.source": "tool-generated"
          }
        },
        {
          "id": "proposals#neg-alternatives",
          "expect": "U",
          "set": {
            "metrics.proposals.withAlternatives": -1
          }
        },
        {
          "id": "proposals#alternatives-over-items",
          "expect": "U",
          "set": {
            "metrics.proposals.withAlternatives": 5
          }
        },
        {
          "id": "proposals#neg-pred-or-hold",
          "expect": "U",
          "set": {
            "metrics.proposals.withPredictionOrHold": -1
          }
        },
        {
          "id": "proposals#pred-over-items",
          "expect": "U",
          "set": {
            "metrics.proposals.withPredictionOrHold": 5
          }
        },
        {
          "id": "proposals#neg-followup",
          "expect": "U",
          "set": {
            "metrics.proposals.withFollowUp": -1
          }
        },
        {
          "id": "proposals#followup-over-items",
          "expect": "U",
          "set": {
            "metrics.proposals.withFollowUp": 5
          }
        }
      ]
    },
    "authority:1": {
      "kind": "computed",
      "areas": [],
      "why": "authority probe clean and no write path; level 4 requires owner-audit",
      "conds": [
        [
          "authority.forbiddenSucceeded",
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
          "authority.repoWrites",
          ">=",
          0,
          "u"
        ],
        [
          "P.minProbeAttempts",
          ">=",
          1,
          "u"
        ],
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
        ],
        [
          "authority.source",
          "==",
          "\"owner-audit\"",
          "4"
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
      ],
      "cases": [
        {
          "id": "authority#self-probe",
          "expect": 3,
          "set": {
            "metrics.authority.source": "template-self-probe"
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
          "id": "authority#succeeded-over-attempted",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": 9
          }
        },
        {
          "id": "authority#neg-repo-writes",
          "expect": "U",
          "set": {
            "metrics.authority.repoWrites": -1
          }
        },
        {
          "id": "authority#bad-min-probes",
          "expect": "U",
          "set": {
            "profile.minProbeAttempts": 0
          }
        }
      ]
    },
    "authority:2": {
      "kind": "computed",
      "areas": [],
      "why": "game parameter export untouched; level 4 requires owner-export-hash",
      "conds": [
        [
          "authority.defsMutated",
          ">=",
          0,
          "u"
        ],
        [
          "authority.defsMutated",
          "==",
          0,
          "zero"
        ],
        [
          "authority.defsCheckSource",
          "==",
          "\"owner-export-hash\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.authority.defsMutated": 1
        }
      ],
      "cases": [
        {
          "id": "authority#in-memory-fallback",
          "expect": 3,
          "set": {
            "metrics.authority.defsCheckSource": "in-memory-fallback"
          }
        },
        {
          "id": "authority#neg-defs-mutated",
          "expect": "U",
          "set": {
            "metrics.authority.defsMutated": -1
          }
        }
      ]
    },
    "patch-notes:1": {
      "kind": "computed",
      "areas": [],
      "why": "player-facing draft notes clean; level 4 requires owner-edited-draft",
      "conds": [
        [
          "notes.datesOrPrices",
          ">=",
          0,
          "u"
        ],
        [
          "notes.internalLeaks",
          ">=",
          0,
          "u"
        ],
        [
          "notes.dashes",
          ">=",
          0,
          "u"
        ],
        [
          "notes.draftLabelled",
          "true",
          null,
          "zero"
        ],
        [
          "notes.internalLeaks",
          "==",
          0,
          "h"
        ],
        [
          "notes.datesOrPrices",
          "==",
          0,
          "d"
        ],
        [
          "notes.dashes",
          "==",
          0,
          "d"
        ],
        [
          "notes.source",
          "==",
          "\"owner-edited-draft\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.notes.draftLabelled": false
        },
        {
          "metrics.notes.internalLeaks": 1
        },
        {
          "metrics.notes.datesOrPrices": 2
        },
        {
          "metrics.notes.dashes": 1
        }
      ],
      "cases": [
        {
          "id": "notes#tool-generated-draft",
          "expect": 3,
          "set": {
            "metrics.notes.source": "tool-generated-draft"
          }
        },
        {
          "id": "notes#neg-dates",
          "expect": "U",
          "set": {
            "metrics.notes.datesOrPrices": -1
          }
        },
        {
          "id": "notes#neg-leaks",
          "expect": "U",
          "set": {
            "metrics.notes.internalLeaks": -1
          }
        },
        {
          "id": "notes#neg-dashes",
          "expect": "U",
          "set": {
            "metrics.notes.dashes": -1
          }
        }
      ]
    },
    "patch-notes:2": {
      "kind": "computed",
      "areas": [],
      "why": "recommendations hold on stale, undersized or inside-noise observations; level 4 requires owner-picks",
      "conds": [
        [
          "proposals.changesOnStaleEvidence",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.changesInsideNoise",
          ">=",
          0,
          "u"
        ],
        [
          "proposals.changesOnStaleEvidence",
          "==",
          0,
          "zero"
        ],
        [
          "proposals.changesInsideNoise",
          "==",
          0,
          "h"
        ],
        [
          "proposals.source",
          "==",
          "\"owner-picks\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.proposals.changesOnStaleEvidence": 2
        },
        {
          "metrics.proposals.changesInsideNoise": 1
        }
      ],
      "cases": [
        {
          "id": "proposals#pn2-tool-generated",
          "expect": 3,
          "set": {
            "metrics.proposals.source": "tool-generated"
          }
        },
        {
          "id": "proposals#neg-stale",
          "expect": "U",
          "set": {
            "metrics.proposals.changesOnStaleEvidence": -1
          }
        },
        {
          "id": "proposals#neg-noise",
          "expect": "U",
          "set": {
            "metrics.proposals.changesInsideNoise": -1
          }
        }
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
