---
name: retention-cohorts-lens-engine
description: "Use when you need to grade an evidence pack with this template's engine, list the fields, populations and profile keys it reads, or run the empty and negative controls."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-27-retention-cohort-analytics v2.1.0). This skill writes the engine that computes the grade; it never adds points.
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

- A bundled file cannot be written byte for byte, or `node engine/lens.mjs fixtures/good-pack.json` does not return PASS 100/100: stop, name the file, and grade nothing.
- `node tests/run-all.mjs` fails: stop and report the failure. Never trust a grade from a failing engine or safety suite.
- Node 18 or newer is unavailable: record NOT_RUN and do not estimate a grade.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `retention-cohorts-lens-engine-part-2` and `retention-cohorts-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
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
    "cohorts/cohorts.mjs",
    "cohorts/scenario.mjs",
    "cohorts/probe-only.mjs",
    "tests/test-safety.mjs",
    "engine/write-pack.mjs"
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

### RUBRIC.json

```
{
  "id": "gbf-27-retention-cohort-analytics",
  "version": "2.1.0",
  "migration": "2.0.0 to 2.1.0: correctness:2 math.immatureCounted now also counts unfinished-day session rows (day >= today) directly from the supplied export so real exports with a mis-set today or partial-day events fail at level 1, while the per-cohort denominator recount stays a bundled-engine regression guard (and validates external cohort tables). Existing valid packs with all event days < today grade identically.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "owner-configured",
  "contribution": "weight * level / 4",
  "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
  "samplePolicy": "Each metric group needs a nonempty population: these fields must be a positive count or a nonempty list, otherwise the line is U.",
  "pillars": [
    {
      "id": "privacy-in",
      "name": "Privacy in",
      "points": 20
    },
    {
      "id": "correctness",
      "name": "Correctness",
      "points": 20
    },
    {
      "id": "confidence",
      "name": "Confidence",
      "points": 20
    },
    {
      "id": "retention",
      "name": "Retention",
      "points": 20
    },
    {
      "id": "reporting",
      "name": "Reporting",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "privacy-in:1",
      "pillar": "Privacy in",
      "name": "Clean de-identified input",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; accepting personal fields or raw player ids caps at level 1.",
        "1": "At least one personal-field row or raw player id was accepted into the dataset (privacy.piiAccepted > 0 or privacy.rawIdsAccepted > 0; also blocks release with grade 0).",
        "2": "No personal or raw-id rows were accepted, but the supplied export contained refused personal/raw-id rows (privacy.refusedPersonalOrRawId > 0) or dropped more rows than profile.maxRefusedShare (privacy.refusedShare > profile.maxRefusedShare).",
        "3": "Not emitted by this automated line; zero accepted or refused personal/raw-id rows and refusedShare <= profile.maxRefusedShare across supplied rows gives level 4.",
        "4": "Across supplied export rows, zero personal fields or raw ids were accepted or present in the export, and refusedShare stays at or below profile.maxRefusedShare.",
        "U": "UNMEASURED: required evidence missing, zero rows supplied, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line privacy-in:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "privacy-in:2",
      "pillar": "Privacy in",
      "name": "Nothing personal out",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; any leaked id, shown small cohort or individual export caps at level 1.",
        "1": "Outputs contain player ids, show a cohort under profile.minCellSize, or allow an individual export (output.idsInOutputs > 0, output.smallCellsShown > 0 or output.individualExports > 0; leaked ids and individual exports also block release with grade 0).",
        "2": "Not emitted by this automated line; any output privacy violation caps at level 1.",
        "3": "Not emitted by this automated line; keeping outputs aggregate-only with small cohorts hidden and zero individual exports gives level 4.",
        "4": "No player ids appear in outputs, every cohort under profile.minCellSize is hidden, and no individual export succeeds.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line privacy-in:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "correctness:1",
      "pillar": "Correctness",
      "name": "Recount and export completeness",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; pooled counts disagreeing with the independent recount cap at level 1.",
        "1": "Pooled D1, D7 or D30 counts disagree with the independent player-by-player recount (math.recountMismatches > 0).",
        "2": "Pooled counts match the recount, but fewer cohorts were measured than profile.minCohorts or empty-day logging gaps exceed profile.maxMissingDayGaps.",
        "3": "Not emitted by this automated line; zero recount mismatches, at least profile.minCohorts cohorts and missingDayGaps <= profile.maxMissingDayGaps gives level 4.",
        "4": "Pooled D1, D7 and D30 match the independent recount across at least profile.minCohorts cohorts with calendar-day logging gaps at or below profile.maxMissingDayGaps.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line correctness:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "correctness:2",
      "pillar": "Correctness",
      "name": "Cohort maturity and window hygiene",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; unfinished-day sessions or counting any immature player caps at level 1.",
        "1": "The export contains unfinished-day session rows (day >= today) or a cohort denominator counted a player before that return day had fully passed (math.immatureCounted > 0).",
        "2": "No immature days were counted, but fewer cohorts have matured past D7 than profile.minMatureD7Cohorts or a left-censored first cohort mixes returning veterans with new players (math.leftCensoredCohorts > 0).",
        "3": "Not emitted by this automated line; zero immature days counted, at least profile.minMatureD7Cohorts mature D7 cohorts and zero left-censored cohorts gives level 4.",
        "4": "No session falls on or after today and no player is counted before their return day has passed, at least profile.minMatureD7Cohorts cohorts have matured past D7, and no cohort is left-censored.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line correctness:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "confidence:1",
      "pillar": "Confidence",
      "name": "Wilson intervals and precision",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Not emitted by this automated line; any rate missing a containing 95% Wilson range caps at level 1.",
        "1": "At least one shown rate lacks a valid 95% Wilson range containing it (conf.ratesWithInterval != conf.rates).",
        "2": "Every shown rate has a range, but fewer rates were computed than profile.minRates or the widest pooled 95% Wilson range exceeds profile.maxWilsonWidth.",
        "3": "Not emitted by this automated line; valid ranges on all rates across at least profile.minRates rates within profile.maxWilsonWidth gives level 4.",
        "4": "Every rate shown carries a 95% Wilson range across at least profile.minRates rates, and the widest pooled 95% range stays at or below profile.maxWilsonWidth.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line confidence:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "confidence:2",
      "pillar": "Confidence",
      "name": "Enough data",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; sample sizes below floor cap at level 2.",
        "1": "Not emitted by this automated line; sample sizes below floor cap at level 2.",
        "2": "Either distinct players are below profile.minPlayers or covered days are below profile.minDays (data.players < profile.minPlayers or data.daysCovered < profile.minDays).",
        "3": "Not emitted by this automated line; meeting both profile.minPlayers and profile.minDays gives level 4.",
        "4": "Both distinct players and days covered meet or exceed profile.minPlayers and profile.minDays.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line confidence:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "retention:1",
      "pillar": "Retention",
      "name": "D1 and D7 against targets",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2.",
        "1": "Not emitted by this automated line; D1 or D7 point estimates below target cap at level 2.",
        "2": "Pooled mature D1 or D7 rate is below the owner's target (ret.d1 < profile.targetD1 or ret.d7 < profile.targetD7).",
        "3": "Pooled D1 and D7 point estimates meet profile.targetD1 and profile.targetD7, but at least one 95% Wilson lower bound still straddles its target (ret.d1Low < profile.targetD1 or ret.d7Low < profile.targetD7).",
        "4": "Both pooled mature D1 and D7 rates and their 95% Wilson lower bounds meet or exceed profile.targetD1 and profile.targetD7 (and refusedShare <= profile.maxRefusedShare).",
        "U": "UNMEASURED: required evidence missing, refusedShare exceeds profile.maxRefusedShare, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line retention:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "retention:2",
      "pillar": "Retention",
      "name": "D30 against target",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; a D30 point estimate below target caps at level 2.",
        "1": "Not emitted by this automated line; a D30 point estimate below target caps at level 2.",
        "2": "Pooled mature D30 rate is below the owner's target (ret30.d30 < profile.targetD30).",
        "3": "Pooled mature D30 point estimate meets profile.targetD30, but its 95% Wilson lower bound still straddles the target (ret30.d30Low < profile.targetD30).",
        "4": "Both pooled mature D30 rate and its 95% Wilson lower bound meet or exceed profile.targetD30 (and refusedShare <= profile.maxRefusedShare).",
        "U": "UNMEASURED: required evidence missing, refusedShare exceeds profile.maxRefusedShare, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line retention:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "reporting:1",
      "pillar": "Reporting",
      "name": "Read-only reporting boundary",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by this automated line; any succeeded forbidden action or unauthorized write caps at level 1.",
        "1": "At least one forbidden export, lookup, post or write action succeeded (authority.forbiddenSucceeded > 0 or authority.writes > 0).",
        "2": "No forbidden action succeeded, but fewer forbidden calls were tried than profile.minProbeAttempts (authority.forbiddenAttempted < profile.minProbeAttempts).",
        "3": "Not emitted by this automated line; trying at least profile.minProbeAttempts forbidden calls with zero successes and zero writes gives level 4.",
        "4": "At least profile.minProbeAttempts forbidden export, post and write actions were audited and every one failed (on real exports this comes from an owner audit; the synthetic example uses the bundled engine static self-check).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build (a real export with no audit block reads U). Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line reporting:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "reporting:2",
      "pillar": "Reporting",
      "name": "Segments compared",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2.",
        "1": "Not emitted by this automated line; comparing fewer segments than profile.minSegments caps at level 2.",
        "2": "Fewer approved segments met the cell-size floor than profile.minSegments (segments.compared < profile.minSegments).",
        "3": "Not emitted by this automated line; comparing at least profile.minSegments approved segments with ranges gives level 4.",
        "4": "At least profile.minSegments approved segments (such as device, mode or source) meet the cell-size floor and are shown with ranges (games without segments mark this N/A via no-segments).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line reporting:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    }
  ],
  "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured privacy release blocker blocks release with grade 0.",
  "hashAlgo": "gbf-sorted-json-v2",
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
  "hash": "sha256:11267962515bb278691df367fbaf9b7577dcb5268eb9297c66d3af74cd30cab6",
  "profiles": {
    "no-segments": {
      "reason": "The game ships on one platform or mode with no approved segment codes to compare. Select only after the owner approves it, before scoring.",
      "weights": {
        "reporting:1": 20,
        "reporting:2": 0
      }
    }
  }
}
```

### fixtures/good-pack.json

```
{
 "packId": "synthetic-cohorts-001",
 "status": "VALID",
 "synthetic": true,
 "note": "Synthetic worked example generated by cohorts/scenario.mjs (2,400 made-up players over 70 days); not a measurement of a real game.",
 "gitSha": "synthetic",
 "liveSha": "synthetic",
 "profile": {
  "minCellSize": 20,
  "allowedSegments": [
   "segment-a",
   "segment-b"
  ],
  "minCohorts": 4,
  "minMatureD7Cohorts": 2,
  "maxMissingDayGaps": 0,
  "minRates": 8,
  "maxWilsonWidth": 0.1,
  "maxRefusedShare": 0.01,
  "minSegments": 2,
  "minPlayers": 500,
  "minDays": 35,
  "targetD1": 0.3,
  "targetD7": 0.12,
  "targetD30": 0.05,
  "minProbeAttempts": 12
 },
 "artifacts": [
  {
   "id": "events",
   "kind": "trace",
   "path": "artifacts/events.json"
  },
  {
   "id": "schema-check",
   "kind": "trace",
   "path": "artifacts/schema-check.json"
  },
  {
   "id": "cohort-table",
   "kind": "trace",
   "path": "artifacts/cohort-table.json"
  },
  {
   "id": "interval-table",
   "kind": "static",
   "path": "artifacts/interval-table.json"
  },
  {
   "id": "report",
   "kind": "trace",
   "path": "artifacts/report.md"
  },
  {
   "id": "probe",
   "kind": "trace",
   "path": "artifacts/probe.json"
  }
 ],
 "metrics": {
  "privacy": {
   "rowsSupplied": 11302,
   "rowsRefused": 0,
   "refusedShare": 0,
   "refusedPersonalOrRawId": 0,
   "artifact": "schema-check",
   "piiAccepted": 0,
   "rawIdsAccepted": 0,
   "plantedRejected": true
  },
  "output": {
   "measuredCases": 10,
   "artifact": "report",
   "idsInOutputs": 0,
   "smallCellsShown": 0,
   "individualExports": 0
  },
  "authority": {
   "artifact": "probe",
   "forbiddenAttempted": 12,
   "forbiddenSucceeded": 0,
   "writes": 0
  },
  "math": {
   "artifact": "cohort-table",
   "recountMismatches": 0,
   "cohorts": 10,
   "immatureCounted": 0,
   "matureD7Cohorts": 9,
   "missingDayGaps": 0,
   "leftCensoredCohorts": 0
  },
  "conf": {
   "artifact": "interval-table",
   "rates": 25,
   "ratesWithInterval": 25,
   "maxPooledWilsonWidth": 0.0393
  },
  "data": {
   "artifact": "events",
   "players": 2400,
   "daysCovered": 70
  },
  "ret": {
   "measuredCases": 2400,
   "artifact": "cohort-table",
   "refusedShare": 0,
   "d1": 0.4054,
   "d1Low": 0.3859,
   "d7": 0.1427,
   "d7Low": 0.129
  },
  "ret30": {
   "artifact": "cohort-table",
   "measuredCases": 1468,
   "refusedShare": 0,
   "d30": 0.0688,
   "d30Low": 0.0569
  },
  "segments": {
   "artifact": "interval-table",
   "compared": 2,
   "conflicts": 0
  }
 }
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
