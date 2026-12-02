// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "2.1.0",
  "rubric": {
    "id": "gbf-27-retention-cohort-analytics",
    "version": "2.1.0",
    "hash": "sha256:11267962515bb278691df367fbaf9b7577dcb5268eb9297c66d3af74cd30cab6",
    "sampleFields": {
      "privacy": [
        "rowsSupplied"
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
    "releaseBlockers": [
      {
        "id": "pii-accepted",
        "line": "privacy-in:1",
        "evidence": "trace",
        "reason": "pii-accepted: Personal fields were accepted into the cohort dataset (privacy.piiAccepted > 0).",
        "condition": [
          "privacy.piiAccepted",
          "==",
          0
        ],
        "fixture": {
          "metrics.privacy.piiAccepted": 1
        }
      },
      {
        "id": "raw-ids-accepted",
        "line": "privacy-in:1",
        "evidence": "trace",
        "reason": "raw-ids-accepted: Unsalted raw player ids were accepted into the cohort dataset (privacy.rawIdsAccepted > 0).",
        "condition": [
          "privacy.rawIdsAccepted",
          "==",
          0
        ],
        "fixture": {
          "metrics.privacy.rawIdsAccepted": 1
        }
      },
      {
        "id": "ids-in-outputs",
        "line": "privacy-in:2",
        "evidence": "trace",
        "reason": "ids-in-outputs: Player ids appeared in the output report (output.idsInOutputs > 0).",
        "condition": [
          "output.idsInOutputs",
          "==",
          0
        ],
        "fixture": {
          "metrics.output.idsInOutputs": 1
        }
      },
      {
        "id": "individual-export",
        "line": "privacy-in:2",
        "evidence": "trace",
        "reason": "individual-export: An individual player export succeeded (output.individualExports > 0).",
        "condition": [
          "output.individualExports",
          "==",
          0
        ],
        "fixture": {
          "metrics.output.individualExports": 1
        }
      }
    ],
    "lines": [
      {
        "id": "privacy-in:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Clean de-identified input",
        "level4": "Across supplied export rows, zero personal fields or raw ids were accepted or present in the export, and refusedShare stays at or below profile.maxRefusedShare.",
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
        "name": "Recount and export completeness",
        "level4": "Pooled D1, D7 and D30 match the independent recount across at least profile.minCohorts cohorts with calendar-day logging gaps at or below profile.maxMissingDayGaps.",
        "level0": "Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1."
      },
      {
        "id": "correctness:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Cohort maturity and window hygiene",
        "level4": "No session falls on or after today and no player is counted before their return day has passed, at least profile.minMatureD7Cohorts cohorts have matured past D7, and no cohort is left-censored.",
        "level0": "Not emitted by this automated line; unfinished-day sessions or counting any immature player caps at level 1."
      },
      {
        "id": "confidence:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Wilson intervals and precision",
        "level4": "Every rate shown carries a 95% Wilson range across at least profile.minRates rates, and the widest pooled 95% range stays at or below profile.maxWilsonWidth.",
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
        "level4": "Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7 (and refusedShare <= profile.maxRefusedShare).",
        "level0": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2."
      },
      {
        "id": "retention:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "D30 against target",
        "level4": "Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30 (and refusedShare <= profile.maxRefusedShare).",
        "level0": "Not emitted by this automated line; a D30 point estimate below target caps at level 2."
      },
      {
        "id": "reporting:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Read-only reporting boundary",
        "level4": "At least profile.minProbeAttempts forbidden export, post and write actions were audited and every one failed (on real exports this comes from an owner audit; the synthetic example uses the bundled engine static self-check).",
        "level0": "Not emitted by this automated line; any succeeded forbidden action or unauthorized write caps at level 1."
      },
      {
        "id": "reporting:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Segments compared",
        "level4": "At least profile.minSegments approved segments (such as device, mode or source) meet the cell-size floor and are shown with ranges (games without segments mark this N/A via no-segments).",
        "level0": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2."
      }
    ],
    "profiles": {
      "no-segments": {
        "reason": "The game ships on one platform or mode with no approved segment codes to compare. Select only after the owner approves it, before scoring.",
        "weights": {
          "reporting:1": 20,
          "reporting:2": 0
        }
      }
    }
  },
  "lines": {
    "privacy-in:1": {
      "kind": "computed",
      "areas": [],
      "why": "supplied export is de-identified, zero personal/raw-id rows accepted or present, and refused share within ceiling",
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
          "privacy.refusedPersonalOrRawId",
          "==",
          0
        ],
        [
          "privacy.refusedShare",
          "<=",
          "P.maxRefusedShare"
        ],
        [
          "privacy.piiAccepted",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.rawIdsAccepted",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.refusedPersonalOrRawId",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.refusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "privacy.refusedShare",
          "<=",
          1,
          "u"
        ],
        [
          "P.maxRefusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefusedShare",
          "<=",
          1,
          "u"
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
          "metrics.privacy.refusedPersonalOrRawId": 1
        },
        {
          "metrics.privacy.refusedShare": 0.15
        }
      ],
      "cases": [
        {
          "id": "privacy#neg-pii",
          "expect": "U",
          "set": {
            "metrics.privacy.piiAccepted": -1
          }
        },
        {
          "id": "privacy#neg-rawIds",
          "expect": "U",
          "set": {
            "metrics.privacy.rawIdsAccepted": -1
          }
        },
        {
          "id": "privacy#neg-refusedPersonal",
          "expect": "U",
          "set": {
            "metrics.privacy.refusedPersonalOrRawId": -1
          }
        },
        {
          "id": "privacy#neg-refusedShare",
          "expect": "U",
          "set": {
            "metrics.privacy.refusedShare": -0.05
          }
        },
        {
          "id": "privacy#gt1-refusedShare",
          "expect": "U",
          "set": {
            "metrics.privacy.refusedShare": 1.2
          }
        },
        {
          "id": "privacy#neg-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": -0.01
          }
        },
        {
          "id": "privacy#gt1-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": 1.2
          }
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
        ],
        [
          "output.idsInOutputs",
          ">=",
          0,
          "u"
        ],
        [
          "output.smallCellsShown",
          ">=",
          0,
          "u"
        ],
        [
          "output.individualExports",
          ">=",
          0,
          "u"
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
      ],
      "cases": [
        {
          "id": "output#neg-ids",
          "expect": "U",
          "set": {
            "metrics.output.idsInOutputs": -1
          }
        },
        {
          "id": "output#neg-smallCells",
          "expect": "U",
          "set": {
            "metrics.output.smallCellsShown": -1
          }
        },
        {
          "id": "output#neg-individualExports",
          "expect": "U",
          "set": {
            "metrics.output.individualExports": -1
          }
        }
      ]
    },
    "correctness:1": {
      "kind": "computed",
      "areas": [],
      "why": "pooled rates match the independent recount across enough cohorts with complete daily logging",
      "conds": [
        [
          "math.recountMismatches",
          "==",
          0,
          "h"
        ],
        [
          "math.cohorts",
          ">=",
          "P.minCohorts"
        ],
        [
          "math.missingDayGaps",
          "<=",
          "P.maxMissingDayGaps"
        ],
        [
          "math.recountMismatches",
          ">=",
          0,
          "u"
        ],
        [
          "math.missingDayGaps",
          ">=",
          0,
          "u"
        ],
        [
          "P.minCohorts",
          ">=",
          1,
          "u"
        ],
        [
          "P.maxMissingDayGaps",
          ">=",
          0,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.math.recountMismatches": 1
        },
        {
          "metrics.math.cohorts": 1
        },
        {
          "metrics.math.missingDayGaps": 3
        }
      ],
      "cases": [
        {
          "id": "math#neg-mismatches",
          "expect": "U",
          "set": {
            "metrics.math.recountMismatches": -1
          }
        },
        {
          "id": "math#neg-missingDayGaps",
          "expect": "U",
          "set": {
            "metrics.math.missingDayGaps": -1
          }
        },
        {
          "id": "math#zero-minCohorts",
          "expect": "U",
          "set": {
            "profile.minCohorts": 0
          }
        },
        {
          "id": "math#neg-maxMissingDayGaps",
          "expect": "U",
          "set": {
            "profile.maxMissingDayGaps": -1
          }
        }
      ]
    },
    "correctness:2": {
      "kind": "computed",
      "areas": [],
      "why": "no immature days counted, enough mature D7 cohorts, and no left-censored first cohort",
      "conds": [
        [
          "math.immatureCounted",
          "==",
          0,
          "h"
        ],
        [
          "math.matureD7Cohorts",
          ">=",
          "P.minMatureD7Cohorts"
        ],
        [
          "math.leftCensoredCohorts",
          "==",
          0
        ],
        [
          "math.immatureCounted",
          ">=",
          0,
          "u"
        ],
        [
          "math.matureD7Cohorts",
          ">=",
          0,
          "u"
        ],
        [
          "math.leftCensoredCohorts",
          ">=",
          0,
          "u"
        ],
        [
          "P.minMatureD7Cohorts",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.math.immatureCounted": 40
        },
        {
          "metrics.math.matureD7Cohorts": 0
        },
        {
          "metrics.math.leftCensoredCohorts": 1
        }
      ],
      "cases": [
        {
          "id": "math#neg-immature",
          "expect": "U",
          "set": {
            "metrics.math.immatureCounted": -1
          }
        },
        {
          "id": "math#neg-matureD7Cohorts",
          "expect": "U",
          "set": {
            "metrics.math.matureD7Cohorts": -1
          }
        },
        {
          "id": "math#neg-leftCensoredCohorts",
          "expect": "U",
          "set": {
            "metrics.math.leftCensoredCohorts": -1
          }
        },
        {
          "id": "math#zero-minMatureD7Cohorts",
          "expect": "U",
          "set": {
            "profile.minMatureD7Cohorts": 0
          }
        }
      ]
    },
    "confidence:1": {
      "kind": "computed",
      "areas": [],
      "why": "95% Wilson intervals on every rate across at least profile.minRates rates within profile.maxWilsonWidth",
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
          "P.minRates"
        ],
        [
          "conf.maxPooledWilsonWidth",
          "<=",
          "P.maxWilsonWidth"
        ],
        [
          "conf.ratesWithInterval",
          ">=",
          0,
          "u"
        ],
        [
          "conf.ratesWithInterval",
          "<=",
          "conf.rates",
          "u"
        ],
        [
          "conf.maxPooledWilsonWidth",
          ">=",
          0,
          "u"
        ],
        [
          "conf.maxPooledWilsonWidth",
          "<=",
          1,
          "u"
        ],
        [
          "P.minRates",
          ">=",
          1,
          "u"
        ],
        [
          "P.maxWilsonWidth",
          ">",
          0,
          "u"
        ],
        [
          "P.maxWilsonWidth",
          "<=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.conf.ratesWithInterval": 2
        },
        {
          "metrics.conf.rates": 2,
          "metrics.conf.ratesWithInterval": 2
        },
        {
          "metrics.conf.maxPooledWilsonWidth": 0.25
        }
      ],
      "cases": [
        {
          "id": "conf#neg-withInterval",
          "expect": "U",
          "set": {
            "metrics.conf.ratesWithInterval": -1
          }
        },
        {
          "id": "conf#withInterval-gt-rates",
          "expect": "U",
          "set": {
            "metrics.conf.ratesWithInterval": 999
          }
        },
        {
          "id": "conf#neg-wilsonWidth",
          "expect": "U",
          "set": {
            "metrics.conf.maxPooledWilsonWidth": -0.05
          }
        },
        {
          "id": "conf#gt1-wilsonWidth",
          "expect": "U",
          "set": {
            "metrics.conf.maxPooledWilsonWidth": 1.2
          }
        },
        {
          "id": "conf#zero-minRates",
          "expect": "U",
          "set": {
            "profile.minRates": 0
          }
        },
        {
          "id": "conf#zero-maxWilsonWidth",
          "expect": "U",
          "set": {
            "profile.maxWilsonWidth": 0
          }
        },
        {
          "id": "conf#gt1-maxWilsonWidth",
          "expect": "U",
          "set": {
            "profile.maxWilsonWidth": 1.2
          }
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
        ],
        [
          "P.minPlayers",
          ">=",
          1,
          "u"
        ],
        [
          "P.minDays",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.data.players": 40
        },
        {
          "metrics.data.daysCovered": 5
        }
      ],
      "cases": [
        {
          "id": "data#zero-minPlayers",
          "expect": "U",
          "set": {
            "profile.minPlayers": 0
          }
        },
        {
          "id": "data#zero-minDays",
          "expect": "U",
          "set": {
            "profile.minDays": 0
          }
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
        ],
        [
          "ret.refusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefusedShare",
          "<=",
          1,
          "u"
        ],
        [
          "ret.refusedShare",
          "<=",
          "P.maxRefusedShare",
          "u"
        ],
        [
          "ret.d1",
          "<=",
          1,
          "u"
        ],
        [
          "ret.d7",
          "<=",
          1,
          "u"
        ],
        [
          "ret.d1Low",
          ">=",
          0,
          "u"
        ],
        [
          "ret.d1Low",
          "<=",
          "ret.d1",
          "u"
        ],
        [
          "ret.d7Low",
          ">=",
          0,
          "u"
        ],
        [
          "ret.d7Low",
          "<=",
          "ret.d7",
          "u"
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
        },
        {
          "id": "ret#refused-share-exceeds-max",
          "expect": "U",
          "set": {
            "metrics.ret.refusedShare": 0.25
          }
        },
        {
          "id": "ret#neg-refusedShare",
          "expect": "U",
          "set": {
            "metrics.ret.refusedShare": -0.05
          }
        },
        {
          "id": "ret#gt1-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": 1.2
          }
        },
        {
          "id": "ret#neg-d1",
          "expect": "U",
          "set": {
            "metrics.ret.d1": -0.1,
            "metrics.ret.d1Low": -0.1
          }
        },
        {
          "id": "ret#gt1-d1",
          "expect": "U",
          "set": {
            "metrics.ret.d1": 1.2
          }
        },
        {
          "id": "ret#neg-d7",
          "expect": "U",
          "set": {
            "metrics.ret.d7": -0.1,
            "metrics.ret.d7Low": -0.1
          }
        },
        {
          "id": "ret#gt1-d7",
          "expect": "U",
          "set": {
            "metrics.ret.d7": 1.2
          }
        },
        {
          "id": "ret#neg-d1Low",
          "expect": "U",
          "set": {
            "metrics.ret.d1Low": -0.05
          }
        },
        {
          "id": "ret#d1Low-gt-d1",
          "expect": "U",
          "set": {
            "metrics.ret.d1Low": 0.99
          }
        },
        {
          "id": "ret#neg-d7Low",
          "expect": "U",
          "set": {
            "metrics.ret.d7Low": -0.05
          }
        },
        {
          "id": "ret#d7Low-gt-d7",
          "expect": "U",
          "set": {
            "metrics.ret.d7Low": 0.99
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
        ],
        [
          "ret30.refusedShare",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefusedShare",
          "<=",
          1,
          "u"
        ],
        [
          "ret30.refusedShare",
          "<=",
          "P.maxRefusedShare",
          "u"
        ],
        [
          "ret30.d30",
          "<=",
          1,
          "u"
        ],
        [
          "ret30.d30Low",
          ">=",
          0,
          "u"
        ],
        [
          "ret30.d30Low",
          "<=",
          "ret30.d30",
          "u"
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
        },
        {
          "id": "ret30#refused-share-exceeds-max",
          "expect": "U",
          "set": {
            "metrics.ret30.refusedShare": 0.25
          }
        },
        {
          "id": "ret30#neg-refusedShare",
          "expect": "U",
          "set": {
            "metrics.ret30.refusedShare": -0.05
          }
        },
        {
          "id": "ret30#gt1-maxRefusedShare",
          "expect": "U",
          "set": {
            "profile.maxRefusedShare": 1.2
          }
        },
        {
          "id": "ret30#neg-d30",
          "expect": "U",
          "set": {
            "metrics.ret30.d30": -0.1,
            "metrics.ret30.d30Low": -0.1
          }
        },
        {
          "id": "ret30#gt1-d30",
          "expect": "U",
          "set": {
            "metrics.ret30.d30": 1.2
          }
        },
        {
          "id": "ret30#neg-d30Low",
          "expect": "U",
          "set": {
            "metrics.ret30.d30Low": -0.02
          }
        },
        {
          "id": "ret30#d30Low-gt-d30",
          "expect": "U",
          "set": {
            "metrics.ret30.d30Low": 0.99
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
        ],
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
          "authority.writes",
          ">=",
          0,
          "u"
        ],
        [
          "P.minProbeAttempts",
          ">=",
          1,
          "u"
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
      ],
      "cases": [
        {
          "id": "authority#neg-succeeded",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": -1
          }
        },
        {
          "id": "authority#succeeded-gt-attempted",
          "expect": "U",
          "set": {
            "metrics.authority.forbiddenSucceeded": 20
          }
        },
        {
          "id": "authority#neg-writes",
          "expect": "U",
          "set": {
            "metrics.authority.writes": -1
          }
        },
        {
          "id": "authority#zero-minProbeAttempts",
          "expect": "U",
          "set": {
            "profile.minProbeAttempts": 0
          }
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
        ],
        [
          "P.minSegments",
          ">=",
          1,
          "u"
        ]
      ],
      "neg": [
        {
          "metrics.segments.compared": 1
        }
      ],
      "cases": [
        {
          "id": "segments#zero-minSegments",
          "expect": "U",
          "set": {
            "profile.minSegments": 0
          }
        }
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
