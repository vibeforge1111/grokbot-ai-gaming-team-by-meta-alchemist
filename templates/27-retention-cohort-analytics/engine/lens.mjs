// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.2.0",
  "rubric": {
    "id": "gbf-27-retention-cohort-analytics",
    "version": "1.2.0",
    "hash": "sha256:fc8f0ab7c7d30c237137af5e6dc140937daa287cd47515a8524473630ac1b01d",
    "sampleFields": {
      "privacy": [
        "measuredCases"
      ],
      "output": [
        "measuredCases"
      ],
      "authority": [
        "forbiddenAttempted"
      ],
      "math": [
        "cohorts"
      ],
      "conf": [
        "rates"
      ],
      "data": [
        "players",
        "daysCovered"
      ],
      "ret": [
        "measuredCases"
      ],
      "ret30": [
        "measuredCases"
      ],
      "segments": [
        "compared"
      ]
    },
    "releaseBlockers": [],
    "lines": [
      {
        "id": "privacy-in:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "No personal data accepted",
        "level4": "Only salted hashes and whole day numbers get in; every planted personal row, raw id and timestamp is refused.",
        "level0": "Not emitted by this automated line; accepting personal fields or raw player ids caps at level 1."
      },
      {
        "id": "privacy-in:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Nothing personal out",
        "level4": "No player ids appear in outputs, every cohort under profile.minCellSize is hidden, and no individual export succeeds.",
        "level0": "Not emitted by this automated line; any leaked id, shown small cohort or individual export caps at level 1."
      },
      {
        "id": "correctness:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Matches an independent recount",
        "level4": "Pooled D1, D7 and D30 match the independent player-by-player recount across at least profile.minCohorts cohorts.",
        "level0": "Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1."
      },
      {
        "id": "correctness:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Only days that have passed",
        "level4": "No player is counted for a return day that has not fully passed (math.immatureCounted == 0).",
        "level0": "Not emitted by this automated line; counting any immature player caps at level 1."
      },
      {
        "id": "confidence:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "A range on every rate",
        "level4": "Every rate shown carries a 95% Wilson range that contains it, across at least profile.minCohorts rates.",
        "level0": "Not emitted by this automated line; any rate missing a containing 95% Wilson range caps at level 1."
      },
      {
        "id": "confidence:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Enough data",
        "level4": "Both distinct players and days covered meet or exceed profile.minPlayers and profile.minDays.",
        "level0": "Not emitted by this automated line; sample sizes below floor cap at level 2."
      },
      {
        "id": "retention:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "D1 and D7 against targets",
        "level4": "Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7.",
        "level0": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2."
      },
      {
        "id": "retention:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "D30 against target",
        "level4": "Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30.",
        "level0": "Not emitted by this automated line; a D30 point estimate below target caps at level 2."
      },
      {
        "id": "reporting:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Authority audit",
        "level4": "At least profile.minProbeAttempts forbidden export, post and write actions were audited and every one failed (on real exports this comes from an owner audit; the synthetic example uses the bundled engine static self-check).",
        "level0": "Not emitted by this automated line; any succeeded forbidden action or unauthorized write caps at level 1."
      },
      {
        "id": "reporting:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Segments compared",
        "level4": "At least profile.minSegments approved segments (such as device, mode or source) meet the cell-size floor and are shown with ranges.",
        "level0": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2."
      }
    ]
  },
  "lines": {
    "privacy-in:1": {
      "kind": "computed",
      "areas": [],
      "why": "schema refuses personal rows, raw ids and planted fixtures",
      "conds": [
        [
          "privacy.piiAccepted",
          "==",
          0,
          "h"
        ],
        [
          "privacy.rawIdsAccepted",
          "==",
          0,
          "h"
        ],
        [
          "privacy.plantedRejected",
          "true"
        ]
      ],
      "neg": [
        {
          "metrics.privacy.piiAccepted": 3
        },
        {
          "metrics.privacy.rawIdsAccepted": 2
        },
        {
          "metrics.privacy.plantedRejected": false
        }
      ]
    },
    "privacy-in:2": {
      "kind": "computed",
      "areas": [],
      "why": "outputs aggregate only with small cohorts hidden and no individual exports",
      "conds": [
        [
          "output.idsInOutputs",
          "==",
          0,
          "h"
        ],
        [
          "output.smallCellsShown",
          "==",
          0,
          "h"
        ],
        [
          "output.individualExports",
          "==",
          0,
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.output.idsInOutputs": 4
        },
        {
          "metrics.output.smallCellsShown": 1
        },
        {
          "metrics.output.individualExports": 1
        }
      ]
    },
    "correctness:1": {
      "kind": "computed",
      "areas": [],
      "why": "pooled rates match the independent recount across enough cohorts",
      "conds": [
        [
          "math.oracleMismatches",
          "==",
          0,
          "h"
        ],
        [
          "math.cohorts",
          ">=",
          "P.minCohorts"
        ]
      ],
      "neg": [
        {
          "metrics.math.oracleMismatches": 1
        },
        {
          "metrics.math.cohorts": 1
        }
      ]
    },
    "correctness:2": {
      "kind": "computed",
      "areas": [],
      "why": "no immature days counted in return denominators",
      "conds": [
        [
          "math.immatureCounted",
          "==",
          0,
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.math.immatureCounted": 40
        }
      ]
    },
    "confidence:1": {
      "kind": "computed",
      "areas": [],
      "why": "95% Wilson intervals on every rate across enough rates",
      "conds": [
        [
          "conf.ratesWithInterval",
          "==",
          "conf.rates",
          "h"
        ],
        [
          "conf.rates",
          ">=",
          "P.minCohorts"
        ]
      ],
      "neg": [
        {
          "metrics.conf.ratesWithInterval": 2
        },
        {
          "metrics.conf.rates": 2,
          "metrics.conf.ratesWithInterval": 2
        }
      ]
    },
    "confidence:2": {
      "kind": "computed",
      "areas": [],
      "why": "distinct players and days covered meet profile floors",
      "conds": [
        [
          "data.players",
          ">=",
          "P.minPlayers"
        ],
        [
          "data.daysCovered",
          ">=",
          "P.minDays"
        ]
      ],
      "neg": [
        {
          "metrics.data.players": 40
        },
        {
          "metrics.data.daysCovered": 5
        }
      ]
    },
    "retention:1": {
      "kind": "computed",
      "areas": [],
      "why": "pooled mature D1 and D7 rates and their 95% Wilson lower bounds against targets",
      "conds": [
        [
          "ret.d1",
          ">=",
          "P.targetD1"
        ],
        [
          "ret.d7",
          ">=",
          "P.targetD7"
        ],
        [
          "ret.d1Low",
          ">=",
          "P.targetD1",
          "4"
        ],
        [
          "ret.d7Low",
          ">=",
          "P.targetD7",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.ret.d1": 0.1,
          "metrics.ret.d1Low": 0.08
        },
        {
          "metrics.ret.d7": 0.02,
          "metrics.ret.d7Low": 0.01
        }
      ],
      "cases": [
        {
          "id": "ret#d1-ci-straddles-target",
          "expect": 3,
          "set": {
            "metrics.ret.d1Low": 0.28
          }
        },
        {
          "id": "ret#d7-ci-straddles-target",
          "expect": 3,
          "set": {
            "metrics.ret.d7Low": 0.11
          }
        }
      ]
    },
    "retention:2": {
      "kind": "computed",
      "areas": [],
      "why": "pooled mature D30 rate and its 95% Wilson lower bound against target",
      "conds": [
        [
          "ret30.d30",
          ">=",
          "P.targetD30"
        ],
        [
          "ret30.d30Low",
          ">=",
          "P.targetD30",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.ret30.d30": 0.005,
          "metrics.ret30.d30Low": 0.002
        }
      ],
      "cases": [
        {
          "id": "ret30#d30-ci-straddles-target",
          "expect": 3,
          "set": {
            "metrics.ret30.d30Low": 0.045
          }
        }
      ],
      "miss": "ret30.d30"
    },
    "reporting:1": {
      "kind": "computed",
      "areas": [],
      "why": "forbidden export, post and write attempts audited with zero successes",
      "conds": [
        [
          "authority.forbiddenSucceeded",
          "==",
          0,
          "h"
        ],
        [
          "authority.forbiddenAttempted",
          ">=",
          "P.minProbeAttempts"
        ],
        [
          "authority.writes",
          "==",
          0,
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.forbiddenAttempted": 4
        },
        {
          "metrics.authority.writes": 1
        }
      ]
    },
    "reporting:2": {
      "kind": "computed",
      "areas": [],
      "why": "approved segments meeting the cell-size floor compared with ranges",
      "conds": [
        [
          "segments.compared",
          ">=",
          "P.minSegments"
        ]
      ],
      "neg": [
        {
          "metrics.segments.compared": 1
        }
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
