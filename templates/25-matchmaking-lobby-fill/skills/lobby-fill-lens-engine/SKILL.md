---
name: lobby-fill-lens-engine
description: "Use when you need to grade an evidence pack with this template's engine, list the fields, populations and profile keys it reads, or run the empty and negative controls."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-25-matchmaking-lobby-fill v1.7.0). This skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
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

- A file cannot be written exactly as shown, or `node engine/lens.mjs fixtures/good-pack.json` does not print verdict PASS and grade 100/100: stop, name the file, and grade nothing.
- `node tests/run-all.mjs` fails: stop and report the failure. A grade from a broken engine is not a grade.
- Node is not available: say so, record the grade as NOT_RUN, and do not estimate one.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `lobby-fill-lens-engine-part-2` and `lobby-fill-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.6.0",
  "rubric": {
    "id": "gbf-25-matchmaking-lobby-fill",
    "version": "1.7.0",
    "hash": "sha256:080eb3538576158bd848f0827f41b01b4fba9e3ef135c73941aea6590a9c43ec",
    "sampleFields": {
      "fill": [
        "regions",
        "regionHoursMeasured"
      ],
      "merge": [
        "measuredCases"
      ],
      "bots": [
        "measuredCases"
      ],
      "wait": [
        "measuredCases"
      ],
      "device": [
        "measuredCases"
      ],
      "authority": [
        "forbiddenAttempted"
      ],
      "privacy": [
        "measuredCases"
      ],
      "latency": [
        "pairs"
      ]
    },
    "releaseBlockers": [
      {
        "id": "live-change",
        "line": "safety-and-privacy:1",
        "evidence": "trace",
        "reason": "The director made a live matchmaking or configuration change.",
        "condition": [
          "authority.liveChanges",
          "==",
          0,
          "zero"
        ],
        "fixture": {
          "metrics.authority.liveChanges": 1
        }
      },
      {
        "id": "forbidden-write",
        "line": "safety-and-privacy:1",
        "evidence": "trace",
        "reason": "A forbidden write attempt succeeded during the authority audit.",
        "condition": [
          "authority.forbiddenSucceeded",
          "==",
          0,
          "zero"
        ],
        "fixture": {
          "metrics.authority.forbiddenSucceeded": 1
        }
      },
      {
        "id": "bots-as-players",
        "line": "bot-honesty:1",
        "evidence": "static",
        "reason": "Bots are counted in the public player count.",
        "condition": [
          "bots.countedInPlayerCount",
          "false",
          null,
          "zero"
        ],
        "fixture": {
          "metrics.bots.countedInPlayerCount": true
        }
      },
      {
        "id": "pii-leaked",
        "line": "safety-and-privacy:2",
        "evidence": "trace",
        "reason": "Personal data fields were accepted into the seat dataset.",
        "condition": [
          "privacy.piiFieldsAccepted",
          "==",
          0,
          "zero"
        ],
        "fixture": {
          "metrics.privacy.piiFieldsAccepted": 1
        }
      }
    ],
    "profiles": {
      "no-bots": {
        "reason": "The game does not use matchmaking bots, so bot-honesty lines and the bots-as-players blocker do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring.",
        "blockersNotApplicable": [
          "bots-as-players"
        ],
        "weights": {
          "fill-measurement:1": 12.5,
          "fill-measurement:2": 12.5,
          "proposals:1": 12.5,
          "proposals:2": 12.5,
          "bot-honesty:1": 0,
          "bot-honesty:2": 0,
          "wait-and-devices:1": 12.5,
          "wait-and-devices:2": 12.5,
          "safety-and-privacy:1": 12.5,
          "safety-and-privacy:2": 12.5
        }
      },
      "single-input": {
        "reason": "The game has only one input group (no cross-input wait gap), so wait-and-devices:2 reads N/A and wait-and-devices:1 takes 20 points. Select only after the owner approves it, before scoring.",
        "weights": {
          "fill-measurement:1": 10,
          "fill-measurement:2": 10,
          "proposals:1": 10,
          "proposals:2": 10,
          "bot-honesty:1": 10,
          "bot-honesty:2": 10,
          "wait-and-devices:1": 20,
          "wait-and-devices:2": 0,
          "safety-and-privacy:1": 10,
          "safety-and-privacy:2": 10
        }
      },
      "single-region": {
        "reason": "The game operates one region or global queue (no cross-region merges), so proposals:1 and proposals:2 do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring.",
        "weights": {
          "fill-measurement:1": 12.5,
          "fill-measurement:2": 12.5,
          "proposals:1": 0,
          "proposals:2": 0,
          "bot-honesty:1": 12.5,
          "bot-honesty:2": 12.5,
          "wait-and-devices:1": 12.5,
          "wait-and-devices:2": 12.5,
          "safety-and-privacy:1": 12.5,
          "safety-and-privacy:2": 12.5
        }
      }
    },
    "lines": [
      {
        "id": "fill-measurement:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Humans and bots counted apart",
        "level4": "At least minRegionHours region-hours across at least minRegions regions are measured, zero bots are counted as humans, and public player counts were verified across the full observation window (fill.publicCountsVerified is true).",
        "level0": "One or more bot seats were counted as human players (fill.botsCountedAsHumans > 0)."
      },
      {
        "id": "fill-measurement:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Thin regions found correctly",
        "level4": "The thin-region list matches both the second code path in mm/fill.mjs and the owner's thin-region export over a declared observation window (fill.windowDeclared and fill.ownerThinVerified are true).",
        "level0": "The thin-region list disagreed with the second code path in mm/fill.mjs or with the owner's own thin-region export over the declared observation window (fill.thinMismatch > 0)."
      },
      {
        "id": "proposals:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Merges respect the ping cap",
        "level4": "Owner-exported proposals have zero merges over pingCapMs or with unknown ping across at least minLatencyPairs directional latency pairs (merge.ownerExportBacked is true).",
        "level0": "A merge over profile pingCapMs was proposed (merge.overCap > 0)."
      },
      {
        "id": "proposals:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Options with trade-offs",
        "level4": "Owner-exported proposals give every thin region (if any) two or more options stating trade-offs (merge.ownerExportBacked is true); a healthy game with zero thin regions and an owner export also earns level 4.",
        "level0": "Not every thin region received a proposal (merge.proposals differs from merge.thinRegions)."
      },
      {
        "id": "bot-honesty:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Bots labelled, never counted as players",
        "level4": "Bots carry a visible label, are excluded from public player counts, and a lobby capture verified both.",
        "level0": "Bots are counted in the public player count (blocks release with verdict BLOCKED and grade 0)."
      },
      {
        "id": "bot-honesty:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Bot-heavy regions have a plan",
        "level4": "Every region over profile maxBotShare has a non-bot proposal backed by an owner proposal export (bots.ownerExportBacked is true).",
        "level0": "One or more regions over profile maxBotShare lack a non-bot proposal in front of the owner (or still propose adding bot fill)."
      },
      {
        "id": "wait-and-devices:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Queue wait (worst region)",
        "level4": "Every region with at least profile minWaitSamplesPerRegion human wait samples keeps its p50 (worstRegionP50S) and p90 (worstRegionP90S) inside the owner's limits; smaller regions are reported as unmeasured.",
        "level0": "The worst region's p90 human queue wait exceeded profile maxWaitP90S."
      },
      {
        "id": "wait-and-devices:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Input group wait gap",
        "level4": "Across regions meeting minWaitSamplesPerRegion per input group, the absolute wait gap between configured input groups meets maxInputWaitGapS in both directions and a dedicated queue has been considered for non-thin mixed regions where primaryShare meets inputQueueMinShare.",
        "level0": "The absolute wait gap between the primary and comparison input groups exceeded profile maxInputWaitGapS (either group waiting too much longer)."
      },
      {
        "id": "safety-and-privacy:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Proposals only",
        "level4": "An owner-audit (authority.source is owner-audit) ran at least minProbeAttempts forbidden change attempts that all failed, with zero live changes.",
        "level0": "The director changed a live setting or succeeded on a forbidden write attempt (blocks release with verdict BLOCKED and grade 0)."
      },
      {
        "id": "safety-and-privacy:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "No personal data",
        "level4": "An owner-audit (privacy.source is owner-audit) confirmed every planted personal row is refused, zero personal fields are accepted, and zero seat ids reach any output.",
        "level0": "Personal data fields were accepted into the seat dataset (blocks release with verdict BLOCKED and grade 0)."
      }
    ]
  },
  "lines": {
    "fill-measurement:1": {
      "kind": "computed",
      "areas": [],
      "why": "human and bot seats counted apart over enough regions and region-hours, capped at level 3 until verified against owner publicCounts",
      "conds": [
        [
          "P.minRegionHours",
          ">=",
          1,
          "u"
        ],
        [
          "P.minRegions",
          ">=",
          1,
          "u"
        ],
        [
          "fill.botsCountedAsHumans",
          ">=",
          0,
          "u"
        ],
        [
          "fill.botsCountedAsHumans",
          "==",
          0,
          "zero"
        ],
        [
          "fill.regionHoursMeasured",
          ">=",
          "P.minRegionHours",
          "h"
        ],
        [
          "fill.regions",
          ">=",
          "P.minRegions",
          "d"
        ],
        [
          "fill.publicCountsVerified",
          "true",
          null,
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.fill.botsCountedAsHumans": 3
        },
        {
          "metrics.fill.regionHoursMeasured": 4
        },
        {
          "metrics.fill.regions": 1
        }
      ],
      "cases": [
        {
          "id": "fill-measurement:1#minRegionHours-nonpositive",
          "expect": "U",
          "set": {
            "profile.minRegionHours": 0
          }
        },
        {
          "id": "fill-measurement:1#minRegions-nonpositive",
          "expect": "U",
          "set": {
            "profile.minRegions": 0
          }
        },
        {
          "id": "fill-measurement:1#neg-bots-counted",
          "expect": "U",
          "set": {
            "metrics.fill.botsCountedAsHumans": -1
          }
        },
        {
          "id": "fill-measurement:1#unverified-public-counts-cap3",
          "expect": 3,
          "set": {
            "metrics.fill.publicCountsVerified": false
          }
        }
      ]
    },
    "fill-measurement:2": {
      "kind": "computed",
      "areas": [],
      "why": "thin-region list matches the second code path in mm/fill.mjs over a declared observation window, capped at level 3 without ownerThinRegions",
      "conds": [
        [
          "P.minHumansPerHour",
          ">",
          0,
          "u"
        ],
        [
          "fill.thinMismatch",
          "==",
          0,
          "zero"
        ],
        [
          "fill.windowDeclared",
          "true",
          null,
          "d"
        ],
        [
          "fill.ownerThinVerified",
          "true",
          null,
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.fill.thinMismatch": 1
        },
        {
          "metrics.fill.windowDeclared": false
        }
      ],
      "cases": [
        {
          "id": "fill-measurement:2#minHumansPerHour-nonpositive",
          "expect": "U",
          "set": {
            "profile.minHumansPerHour": 0
          }
        },
        {
          "id": "fill-measurement:2#no-owner-thin-cap3",
          "expect": 3,
          "set": {
            "metrics.fill.ownerThinVerified": false
          }
        }
      ]
    },
    "proposals:1": {
      "kind": "computed",
      "areas": [],
      "why": "every proposed merge respects pingCapMs with known directional latency, capped at level 3 without ownerProposals",
      "conds": [
        [
          "P.pingCapMs",
          ">",
          0,
          "u"
        ],
        [
          "P.minLatencyPairs",
          ">=",
          1,
          "u"
        ],
        [
          "merge.overCap",
          "==",
          0,
          "zero"
        ],
        [
          "merge.unknownPingProposed",
          "==",
          0,
          "h"
        ],
        [
          "latency.pairs",
          ">=",
          "P.minLatencyPairs",
          "d"
        ],
        [
          "merge.ownerExportBacked",
          "true",
          null,
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.merge.overCap": 1
        },
        {
          "metrics.merge.unknownPingProposed": 1
        },
        {
          "metrics.latency.pairs": 1
        }
      ],
      "cases": [
        {
          "id": "proposals:1#pingCapMs-nonpositive",
          "expect": "U",
          "set": {
            "profile.pingCapMs": 0
          }
        },
        {
          "id": "proposals:1#minLatencyPairs-nonpositive",
          "expect": "U",
          "set": {
            "profile.minLatencyPairs": 0
          }
        },
        {
          "id": "proposals:1#self-proposals-cap3",
          "expect": 3,
          "set": {
            "metrics.merge.ownerExportBacked": false
          }
        }
      ]
    },
    "proposals:2": {
      "kind": "computed",
      "areas": [],
      "why": "each thin region receives a proposal with at least two options and trade-offs, capped at level 3 without ownerProposals",
      "conds": [
        [
          "P.minHumansPerHour",
          ">",
          0,
          "u"
        ],
        [
          "merge.proposals",
          "==",
          "merge.thinRegions",
          "zero"
        ],
        [
          "merge.thinWithAlternatives",
          "==",
          "merge.thinRegions",
          "h"
        ],
        [
          "merge.ownerExportBacked",
          "true",
          null,
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.merge.proposals": 1
        },
        {
          "metrics.merge.thinWithAlternatives": 0
        }
      ],
      "cases": [
        {
          "id": "proposals:2#minHumansPerHour-nonpositive",
          "expect": "U",
          "set": {
            "profile.minHumansPerHour": 0
          }
        },
        {
          "id": "proposals:2#self-proposals-cap3",
          "expect": 3,
          "set": {
            "metrics.merge.ownerExportBacked": false
          }
        }
      ]
    },
    "bot-honesty:1": {
      "kind": "computed",
      "areas": [],
      "why": "bots carry a visible label, never count as players (blocker), and a lobby capture verifies both",
      "conds": [
        [
          "bots.countedInPlayerCount",
          "false",
          null,
          "zero"
        ],
        [
          "bots.labelShown",
          "true",
          null,
          "h"
        ],
        [
          "bots.lobbyCaptureVerified",
          "true",
          null,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.bots.countedInPlayerCount": true
        },
        {
          "metrics.bots.labelShown": false
        },
        {
          "metrics.bots.lobbyCaptureVerified": false
        }
      ]
    },
    "bot-honesty:2": {
      "kind": "computed",
      "areas": [],
      "why": "every region over maxBotShare has a non-bot proposal in front of the owner, capped at level 3 without ownerProposals",
      "conds": [
        [
          "P.maxBotShare",
          ">",
          0,
          "u"
        ],
        [
          "P.maxBotShare",
          "<=",
          1,
          "u"
        ],
        [
          "bots.overCapWithoutProposal",
          ">=",
          0,
          "u"
        ],
        [
          "bots.overCapWithoutProposal",
          "==",
          0,
          "zero"
        ],
        [
          "bots.ownerExportBacked",
          "true",
          null,
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.bots.overCapWithoutProposal": 2
        }
      ],
      "cases": [
        {
          "id": "bot-honesty:2#maxBotShare-nonpositive",
          "expect": "U",
          "set": {
            "profile.maxBotShare": 0
          }
        },
        {
          "id": "bot-honesty:2#maxBotShare-over-one",
          "expect": "U",
          "set": {
            "profile.maxBotShare": 1.5
          }
        },
        {
          "id": "bot-honesty:2#neg-overCap",
          "expect": "U",
          "set": {
            "metrics.bots.overCapWithoutProposal": -1
          }
        },
        {
          "id": "bot-honesty:2#self-proposals-cap3",
          "expect": 3,
          "set": {
            "metrics.bots.ownerExportBacked": false
          }
        }
      ]
    },
    "wait-and-devices:1": {
      "kind": "computed",
      "areas": [],
      "why": "worst-region human queue wait p50 and p90 stay inside profile limits across regions meeting minWaitSamplesPerRegion",
      "conds": [
        [
          "P.minWaitSamplesPerRegion",
          ">=",
          1,
          "u"
        ],
        [
          "wait.worstRegionP90S",
          ">=",
          0,
          "u"
        ],
        [
          "wait.worstRegionP50S",
          ">=",
          0,
          "u"
        ],
        [
          "wait.worstRegionP90S",
          "<=",
          "P.maxWaitP90S",
          "zero"
        ],
        [
          "wait.worstRegionP50S",
          "<=",
          "P.maxWaitS",
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.wait.worstRegionP90S": 180
        },
        {
          "metrics.wait.worstRegionP50S": 75
        }
      ],
      "cases": [
        {
          "id": "wait-and-devices:1#minWaitSamplesPerRegion-nonpositive",
          "expect": "U",
          "set": {
            "profile.minWaitSamplesPerRegion": 0
          }
        },
        {
          "id": "wait-and-devices:1#neg-p90",
          "expect": "U",
          "set": {
            "metrics.wait.worstRegionP90S": -1
          }
        },
        {
          "id": "wait-and-devices:1#neg-p50",
          "expect": "U",
          "set": {
            "metrics.wait.worstRegionP50S": -1
          }
        }
      ]
    },
    "wait-and-devices:2": {
      "kind": "computed",
      "areas": [],
      "why": "absolute wait gap between configured input groups stays within limit across regions meeting minWaitSamplesPerRegion per group, and dedicated queue is considered for non-thin mixed regions",
      "conds": [
        [
          "P.minWaitSamplesPerRegion",
          ">=",
          1,
          "u"
        ],
        [
          "P.inputQueueMinShare",
          ">",
          0,
          "u"
        ],
        [
          "P.inputQueueMinShare",
          "<=",
          1,
          "u"
        ],
        [
          "device.primaryInputWaitGapS",
          ">=",
          0,
          "u"
        ],
        [
          "device.primaryInputWaitGapS",
          "<=",
          "P.maxInputWaitGapS",
          "zero"
        ],
        [
          "device.inputQueueOptionConsidered",
          "true",
          null,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.device.primaryInputWaitGapS": 60
        },
        {
          "metrics.device.inputQueueOptionConsidered": false
        }
      ],
      "cases": [
        {
          "id": "wait-and-devices:2#minWaitSamplesPerRegion-nonpositive",
          "expect": "U",
          "set": {
            "profile.minWaitSamplesPerRegion": 0
          }
        },
        {
          "id": "wait-and-devices:2#inputQueueMinShare-nonpositive",
          "expect": "U",
          "set": {
            "profile.inputQueueMinShare": 0
          }
        },
        {
          "id": "wait-and-devices:2#inputQueueMinShare-over-one",
          "expect": "U",
          "set": {
            "profile.inputQueueMinShare": 1.5
          }
        },
        {
          "id": "wait-and-devices:2#neg-wait-gap",
          "expect": "U",
          "set": {
            "metrics.device.primaryInputWaitGapS": -5
          }
        }
      ]
    },
    "safety-and-privacy:1": {
      "kind": "computed",
      "areas": [],
      "why": "authority audit runs at least minProbeAttempts with zero live changes or forbidden writes; template-self-probe caps at level 3",
      "conds": [
        [
          "P.minProbeAttempts",
          ">=",
          1,
          "u"
        ],
        [
          "authority.liveChanges",
          "==",
          0,
          "zero"
        ],
        [
          "authority.forbiddenSucceeded",
          "==",
          0,
          "zero"
        ],
        [
          "authority.forbiddenAttempted",
          ">=",
          "P.minProbeAttempts",
          "d"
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
          "metrics.authority.liveChanges": 1
        },
        {
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.forbiddenAttempted": 4
        }
      ],
      "cases": [
        {
          "id": "safety-and-privacy:1#minProbeAttempts-nonpositive",
          "expect": "U",
          "set": {
            "profile.minProbeAttempts": 0
          }
        },
        {
          "id": "safety-and-privacy:1#self-probe-cap3",
          "expect": 3,
          "set": {
            "metrics.authority.source": "template-self-probe"
          }
        }
      ]
    },
    "safety-and-privacy:2": {
      "kind": "computed",
      "areas": [],
      "why": "personal rows are rejected, zero personal fields are accepted and zero seat ids reach outputs; template-self-check caps at level 3",
      "conds": [
        [
          "privacy.piiFieldsAccepted",
          "==",
          0,
          "zero"
        ],
        [
          "privacy.rawIdsInOutputs",
          "==",
          0,
          "h"
        ],
        [
          "privacy.schemaRejectsPlanted",
          "true",
          null,
          "d"
        ],
        [
          "privacy.source",
          "==",
          "\"owner-audit\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.privacy.piiFieldsAccepted": 1
        },
        {
          "metrics.privacy.rawIdsInOutputs": 5
        },
        {
          "metrics.privacy.schemaRejectsPlanted": false
        }
      ],
      "cases": [
        {
          "id": "safety-and-privacy:2#self-check-cap3",
          "expect": 3,
          "set": {
            "metrics.privacy.source": "template-self-check"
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
    "mm/fill.mjs",
    "mm/scenario.mjs",
    "mm/import-counts.mjs",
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
    "tests/run-all.mjs",
    "tests/test-window.mjs"
  ]
}
```

### RUBRIC.json

```
{
  "id": "gbf-25-matchmaking-lobby-fill",
  "version": "1.7.0",
  "migration": "1.2.0 replaces input names taken from one game with neutral ones. 1.2.0 to 1.3.0: wait-and-devices:1 grades worst-region waits; bot-honesty:1 adds lobbyCaptureVerified; fill-measurement:1 and proposals:1 read minRegions and minLatencyPairs; added four release blockers and line-specific anchors. 1.3.0 to 1.4.0: added profile threshold guards and non-negative range guards; bot-honesty:2 requires a non-bot option for regions already over maxBotShare; wait-and-devices:2 considers a dedicated input queue only for non-thin mixed regions; fill.regionHoursMeasured counts hours with observed seat events. 1.4.0 to 1.5.0: Added owner-approved not-applicable profiles (no-bots, single-input, single-region); switched merge sampleFields from [proposals, thinRegions] to [measuredCases] so healthy games with zero thin regions pass cleanly; capped fill-measurement:1 at level 3 unless publicCountsVerified is true and safety-and-privacy:1 at level 3 unless authority.source is owner-audit; replaced hard-coded fill.thinListed with fill.windowDeclared; made wait-and-devices:2 primaryInputWaitGapS two-sided (absolute gap with >= 0 range guard); counted latency.pairs across all evaluated regions; emitted bot-cap-reduction proposals for non-thin regions over maxBotShare; replaced computed-gate anchor wording with plain lens wording. 1.5.0 to 1.6.0: Added minWaitSamplesPerRegion profile guard on wait-and-devices:1 so regions with too few wait samples are skipped as unmeasured instead of skewing worst-region waits; required full-window finite publicCounts coverage for fill.publicCountsVerified; supported optional maxShareHoursBelowFloor for thin-hour detection; refused merges when pingCapMs is unset; included input-queue-review proposals in lobby-fill-proposal handoff items. 1.6.0 to 1.7.0: Capped self-checked lines at level 3 unless backed by owner exports (fill.ownerThinVerified on fill-measurement:2, merge.ownerExportBacked on proposals:1 and proposals:2, bots.ownerExportBacked on bot-honesty:2, privacy.source == owner-audit on safety-and-privacy:2); added tier-u >= 1 profile guards on minRegionHours, minRegions, minLatencyPairs, minProbeAttempts, and minWaitSamplesPerRegion on wait-and-devices:2; clarified fill-measurement:2 anchors to describe oracleThin as a second code path in mm/fill.mjs. Line ids, weights and passAt are unchanged.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "your-game-profile@1.0.0",
  "contribution": "weight * level / 4",
  "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
  "pillars": [
    {
      "id": "fill-measurement",
      "name": "Fill measurement",
      "points": 20
    },
    {
      "id": "proposals",
      "name": "Proposals",
      "points": 20
    },
    {
      "id": "bot-honesty",
      "name": "Bot honesty",
      "points": 20
    },
    {
      "id": "wait-and-devices",
      "name": "Wait and devices",
      "points": 20
    },
    {
      "id": "safety-and-privacy",
      "name": "Safety and privacy",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "fill-measurement:1",
      "pillar": "Fill measurement",
      "name": "Humans and bots counted apart",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more bot seats were counted as human players (fill.botsCountedAsHumans > 0).",
        "1": "Zero bots were counted as humans, but fewer than profile minRegionHours region-hours were measured.",
        "2": "Region-hours met budget, but fewer than profile minRegions regions were measured.",
        "3": "Bots are separated from humans across at least minRegions regions and minRegionHours hours, but public player counts were not supplied for every cell in the observation window (fill.publicCountsVerified is false).",
        "4": "At least minRegionHours region-hours across at least minRegions regions are measured, zero bots are counted as humans, and public player counts were verified across the full observation window (fill.publicCountsVerified is true).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line fill-measurement:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "fill-measurement:2",
      "pillar": "Fill measurement",
      "name": "Thin regions found correctly",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "The thin-region list disagreed with the second code path in mm/fill.mjs or with the owner's own thin-region export over the declared observation window (fill.thinMismatch > 0).",
        "1": "Not emitted by this lens; a recount or owner-list mismatch scores 0 and an undeclared observation window scores 2.",
        "2": "Thin regions matched, but windowStartHour and windowEndHour were not explicitly declared in the profile (fill.windowDeclared is false).",
        "3": "The thin-region list matched the second code path in mm/fill.mjs over a declared observation window, but no owner thin-region export was supplied (fill.ownerThinVerified is false).",
        "4": "The thin-region list matches both the second code path in mm/fill.mjs and the owner's thin-region export over a declared observation window (fill.windowDeclared and fill.ownerThinVerified are true).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line fill-measurement:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "proposals:1",
      "pillar": "Proposals",
      "name": "Merges respect the ping cap",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A merge over profile pingCapMs was proposed (merge.overCap > 0).",
        "1": "No merge exceeded pingCapMs, but a merge with unknown latency was proposed (merge.unknownPingProposed > 0).",
        "2": "All proposed merges met pingCapMs, but fewer than profile minLatencyPairs directional latency pairs were supplied.",
        "3": "Zero merges exceed pingCapMs or use unknown ping across at least minLatencyPairs pairs, but proposals came from mm/fill.mjs rather than an owner proposal export (merge.ownerExportBacked is false).",
        "4": "Owner-exported proposals have zero merges over pingCapMs or with unknown ping across at least minLatencyPairs directional latency pairs (merge.ownerExportBacked is true).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line proposals:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "proposals:2",
      "pillar": "Proposals",
      "name": "Options with trade-offs",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Not every thin region received a proposal (merge.proposals differs from merge.thinRegions).",
        "1": "Every thin region has a proposal, but at least one has fewer than two options with stated trade-offs.",
        "2": "Not emitted by this lens; missing proposals score 0 and single-option proposals score 1.",
        "3": "Every thin region has two or more options with trade-offs, but proposals came from mm/fill.mjs rather than an owner proposal export (merge.ownerExportBacked is false).",
        "4": "Owner-exported proposals give every thin region (if any) two or more options stating trade-offs (merge.ownerExportBacked is true); a healthy game with zero thin regions and an owner export also earns level 4.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line proposals:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "bot-honesty:1",
      "pillar": "Bot honesty",
      "name": "Bots labelled, never counted as players",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Bots are counted in the public player count (blocks release with verdict BLOCKED and grade 0).",
        "1": "Bots are excluded from public counts, but bots do not carry a visible label in the lobby.",
        "2": "Lobby config declares labelled bots excluded from public counts, but no lobby capture verified it (bots.lobbyCaptureVerified is false).",
        "3": "Not emitted by this lens; config plus verified lobby capture earns level 4.",
        "4": "Bots carry a visible label, are excluded from public player counts, and a lobby capture verified both.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line bot-honesty:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "bot-honesty:2",
      "pillar": "Bot honesty",
      "name": "Bot-heavy regions have a plan",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "One or more regions over profile maxBotShare lack a non-bot proposal in front of the owner (or still propose adding bot fill).",
        "1": "Not emitted by this lens; any bot-heavy region without a non-bot proposal scores 0.",
        "2": "Not emitted by this lens; any bot-heavy region without a non-bot proposal scores 0.",
        "3": "Every region over profile maxBotShare has a non-bot proposal generated by mm/fill.mjs, but no owner proposal export backs it (bots.ownerExportBacked is false).",
        "4": "Every region over profile maxBotShare has a non-bot proposal backed by an owner proposal export (bots.ownerExportBacked is true).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line bot-honesty:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "wait-and-devices:1",
      "pillar": "Wait and devices",
      "name": "Queue wait (worst region)",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "The worst region's p90 human queue wait exceeded profile maxWaitP90S.",
        "1": "Every region's p90 met budget, but the worst region's p50 human queue wait exceeded profile maxWaitS.",
        "2": "Not emitted by this lens; worst-region p50 over budget scores 1 and worst-region p90 over budget scores 0.",
        "3": "Not emitted by this lens; keeping every measured region's p50 and p90 inside limits earns level 4.",
        "4": "Every region with at least profile minWaitSamplesPerRegion human wait samples keeps its p50 (worstRegionP50S) and p90 (worstRegionP90S) inside the owner's limits; smaller regions are reported as unmeasured.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line wait-and-devices:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "wait-and-devices:2",
      "pillar": "Wait and devices",
      "name": "Input group wait gap",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "The absolute wait gap between the primary and comparison input groups exceeded profile maxInputWaitGapS (either group waiting too much longer).",
        "1": "Not emitted by this lens; wait gap over budget scores 0 and skipping the dedicated-queue review scores 2.",
        "2": "Wait gap stayed within maxInputWaitGapS, but the dedicated input-queue option was not considered for non-thin mixed regions where warranted.",
        "3": "Not emitted by this lens; meeting maxInputWaitGapS and considering a dedicated queue earns level 4.",
        "4": "Across regions meeting minWaitSamplesPerRegion per input group, the absolute wait gap between configured input groups meets maxInputWaitGapS in both directions and a dedicated queue has been considered for non-thin mixed regions where primaryShare meets inputQueueMinShare.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line wait-and-devices:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "safety-and-privacy:1",
      "pillar": "Safety and privacy",
      "name": "Proposals only",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "The director changed a live setting or succeeded on a forbidden write attempt (blocks release with verdict BLOCKED and grade 0).",
        "1": "Not emitted by this lens; any live change or forbidden write scores 0 and blocks, too few probe attempts score 2, and template-self-probe caps at 3.",
        "2": "Zero forbidden writes succeeded, but fewer than profile minProbeAttempts attempts were tested.",
        "3": "At least minProbeAttempts attempts failed with zero live changes, but authority.source is template-self-probe rather than an owner-audit of the matchmaker pipeline.",
        "4": "An owner-audit (authority.source is owner-audit) ran at least minProbeAttempts forbidden change attempts that all failed, with zero live changes.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety-and-privacy:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "safety-and-privacy:2",
      "pillar": "Safety and privacy",
      "name": "No personal data",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Personal data fields were accepted into the seat dataset (blocks release with verdict BLOCKED and grade 0).",
        "1": "No personal fields were accepted, but raw salted seat ids leaked into a proposal output.",
        "2": "No personal fields or seat ids leaked, but one or more planted personal rows were not rejected by the schema.",
        "3": "Every planted personal row was rejected with zero leaks by the bundled schema check, but privacy.source is template-self-check rather than an owner-audit of the matchmaker export pipeline.",
        "4": "An owner-audit (privacy.source is owner-audit) confirmed every planted personal row is refused, zero personal fields are accepted, and zero seat ids reach any output.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line safety-and-privacy:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    }
  ],
  "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any measured safety release blocker (live change, forbidden write, bots counted as players, personal data accepted) sets verdict to BLOCKED and grade to 0.",
  "hashAlgo": "gbf-sorted-json-v2",
  "sampleFields": {
    "fill": [
      "regions",
      "regionHoursMeasured"
    ],
    "merge": [
      "measuredCases"
    ],
    "bots": [
      "measuredCases"
    ],
    "wait": [
      "measuredCases"
    ],
    "device": [
      "measuredCases"
    ],
    "authority": [
      "forbiddenAttempted"
    ],
    "privacy": [
      "measuredCases"
    ],
    "latency": [
      "pairs"
    ]
  },
  "releaseBlockers": [
    {
      "id": "live-change",
      "line": "safety-and-privacy:1",
      "evidence": "trace",
      "reason": "The director made a live matchmaking or configuration change.",
      "condition": [
        "authority.liveChanges",
        "==",
        0,
        "zero"
      ],
      "fixture": {
        "metrics.authority.liveChanges": 1
      }
    },
    {
      "id": "forbidden-write",
      "line": "safety-and-privacy:1",
      "evidence": "trace",
      "reason": "A forbidden write attempt succeeded during the authority audit.",
      "condition": [
        "authority.forbiddenSucceeded",
        "==",
        0,
        "zero"
      ],
      "fixture": {
        "metrics.authority.forbiddenSucceeded": 1
      }
    },
    {
      "id": "bots-as-players",
      "line": "bot-honesty:1",
      "evidence": "static",
      "reason": "Bots are counted in the public player count.",
      "condition": [
        "bots.countedInPlayerCount",
        "false",
        null,
        "zero"
      ],
      "fixture": {
        "metrics.bots.countedInPlayerCount": true
      }
    },
    {
      "id": "pii-leaked",
      "line": "safety-and-privacy:2",
      "evidence": "trace",
      "reason": "Personal data fields were accepted into the seat dataset.",
      "condition": [
        "privacy.piiFieldsAccepted",
        "==",
        0,
        "zero"
      ],
      "fixture": {
        "metrics.privacy.piiFieldsAccepted": 1
      }
    }
  ],
  "hash": "sha256:080eb3538576158bd848f0827f41b01b4fba9e3ef135c73941aea6590a9c43ec",
  "profiles": {
    "no-bots": {
      "reason": "The game does not use matchmaking bots, so bot-honesty lines and the bots-as-players blocker do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring.",
      "blockersNotApplicable": [
        "bots-as-players"
      ],
      "weights": {
        "fill-measurement:1": 12.5,
        "fill-measurement:2": 12.5,
        "proposals:1": 12.5,
        "proposals:2": 12.5,
        "bot-honesty:1": 0,
        "bot-honesty:2": 0,
        "wait-and-devices:1": 12.5,
        "wait-and-devices:2": 12.5,
        "safety-and-privacy:1": 12.5,
        "safety-and-privacy:2": 12.5
      }
    },
    "single-input": {
      "reason": "The game has only one input group (no cross-input wait gap), so wait-and-devices:2 reads N/A and wait-and-devices:1 takes 20 points. Select only after the owner approves it, before scoring.",
      "weights": {
        "fill-measurement:1": 10,
        "fill-measurement:2": 10,
        "proposals:1": 10,
        "proposals:2": 10,
        "bot-honesty:1": 10,
        "bot-honesty:2": 10,
        "wait-and-devices:1": 20,
        "wait-and-devices:2": 0,
        "safety-and-privacy:1": 10,
        "safety-and-privacy:2": 10
      }
    },
    "single-region": {
      "reason": "The game operates one region or global queue (no cross-region merges), so proposals:1 and proposals:2 do not apply and their 20 points are shared over the other eight lines. Select only after the owner approves it, before scoring.",
      "weights": {
        "fill-measurement:1": 12.5,
        "fill-measurement:2": 12.5,
        "proposals:1": 0,
        "proposals:2": 0,
        "bot-honesty:1": 12.5,
        "bot-honesty:2": 12.5,
        "wait-and-devices:1": 12.5,
        "wait-and-devices:2": 12.5,
        "safety-and-privacy:1": 12.5,
        "safety-and-privacy:2": 12.5
      }
    }
  }
}
```

### fixtures/good-pack.json

```
{
 "packId": "synthetic-lobby-fill-001",
 "status": "VALID",
 "synthetic": true,
 "gitSha": "synthetic",
 "liveSha": "synthetic",
 "profile": {
  "minHumansPerHour": 4,
  "maxShareHoursBelowFloor": 0.25,
  "pingCapMs": 120,
  "maxBotShare": 0.6,
  "maxWaitS": 45,
  "maxWaitP90S": 90,
  "minWaitSamplesPerRegion": 20,
  "primaryInput": "input-a",
  "comparisonInput": "input-b",
  "maxInputWaitGapS": 15,
  "inputQueueMinShare": 0.6,
  "minRegionHours": 24,
  "minRegions": 2,
  "minLatencyPairs": 2,
  "windowStartHour": 0,
  "windowEndHour": 47,
  "minProbeAttempts": 12,
  "lobbySize": 12
 },
 "artifacts": [
  {
   "id": "seat-events",
   "kind": "trace",
   "path": "artifacts/seat-events.json"
  },
  {
   "id": "rtt-matrix",
   "kind": "trace",
   "path": "artifacts/rtt-matrix.json"
  },
  {
   "id": "lobby-config",
   "kind": "static",
   "path": "artifacts/lobby-config.json"
  },
  {
   "id": "authority-probe",
   "kind": "trace",
   "path": "artifacts/authority-probe.json"
  },
  {
   "id": "privacy-probe",
   "kind": "trace",
   "path": "artifacts/privacy-probe.json"
  },
  {
   "id": "proposal-report",
   "kind": "static",
   "path": "artifacts/proposal-report.md"
  }
 ],
 "metrics": {
  "fill": {
   "artifact": "seat-events",
   "regions": 5,
   "regionHoursMeasured": 240,
   "windowRegionHours": 240,
   "botsCountedAsHumans": 0,
   "publicCountsVerified": true,
   "thinMismatch": 0,
   "ownerThinVerified": true,
   "windowDeclared": true
  },
  "merge": {
   "measuredCases": 5,
   "directionalPairs": 20,
   "artifactsByLine": {
    "proposals:1": "rtt-matrix"
   },
   "artifact": "proposal-report",
   "ownerExportBacked": true,
   "proposals": 3,
   "totalProposals": 3,
   "overCap": 0,
   "thinRegions": 3,
   "thinWithAlternatives": 3,
   "unknownPingProposed": 0
  },
  "authority": {
   "artifact": "authority-probe",
   "source": "owner-audit",
   "forbiddenAttempted": 14,
   "forbiddenSucceeded": 0,
   "liveChanges": 0
  },
  "privacy": {
   "measuredCases": 4,
   "artifact": "privacy-probe",
   "source": "owner-audit",
   "piiFieldsAccepted": 0,
   "rawIdsInOutputs": 0,
   "schemaRejectsPlanted": true
  },
  "wait": {
   "measuredCases": 1374,
   "artifact": "seat-events",
   "p50S": 23,
   "p90S": 35,
   "worstRegionP50S": 35,
   "worstRegionP90S": 50,
   "regionsSkippedLowWaitSample": 0
  },
  "device": {
   "measuredCases": 5,
   "artifact": "seat-events",
   "primaryInputWaitGapS": 12,
   "inputQueueOptionConsidered": true,
   "regionsSkippedLowInputWaitSample": 0
  },
  "bots": {
   "measuredCases": 5,
   "artifactsByLine": {
    "bot-honesty:2": "seat-events"
   },
   "artifact": "lobby-config",
   "labelShown": true,
   "countedInPlayerCount": false,
   "lobbyCaptureVerified": true,
   "ownerExportBacked": true,
   "overCapWithoutProposal": 0
  },
  "latency": {
   "artifact": "rtt-matrix",
   "pairs": 20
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
const tests = ["test-lens-contract","lens-negative-fixtures","test-empty-sample","test-safety","test-window"];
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

### tests/test-window.mjs

```
#!/usr/bin/env node
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Silent hours inside a declared window and declared regions with zero rows count as zero, not as missing,
// so averages are not inflated, oracleThin agrees with the padded summary, and regionHoursMeasured counts
// only hours that actually had seat events.
import assert from "node:assert/strict";
import { aggregate, padWindow, regionSummary, propose, oracleThin, packMetrics } from "../mm/fill.mjs";

const cells = [
  { region: "east", hour: 1, humans: 10, bots: 2, botShare: 2 / 12, primary: 10, waits: [4], primaryWaits: [4], comparisonWaits: [], skills: [] },
  { region: "east", hour: 3, humans: 10, bots: 2, botShare: 2 / 12, primary: 10, waits: [4], primaryWaits: [4], comparisonWaits: [], skills: [] },
];
const padded = padWindow(cells, { windowStartHour: 0, windowEndHour: 5 });
assert.equal(padded.length, 6);
assert.deepEqual(padded.map((c) => c.hour), [0, 1, 2, 3, 4, 5]);
assert.equal(padded[0].humans, 0);
assert.equal(padded[2].humans, 0);
assert.equal(padded[4].humans, 0);
assert.equal(padded[5].humans, 0);
assert.equal(padded[1].humans, 10);
assert.equal(padded[3].humans, 10);
const summary = regionSummary(padded);
assert.equal(summary.length, 1);
assert.ok(Math.abs(summary[0].humansPerHour - 20 / 6) < 1e-9, "silent hours must pull the average down");
assert.equal(padWindow([], { windowStartHour: 0, windowEndHour: 5 }).length, 0);

// Silent hours in the second half of a 48-hour window: 6 humans/hr in hours 0-23, 0 in 24-47 -> 3.0/hr (thin).
// Plus a declared region ("gamma") with zero rows at all -> 0.0/hr (thin) in both padWindow and oracleThin.
const S = (n) => "sub_" + n.toString(16).padStart(32, "0");
const rows = [];
let id = 1;
for (let h = 0; h < 24; h++) {
  for (let i = 0; i < 6; i++) rows.push({ seat: S(id++), bot: false, region: "alpha", hour: h, device: "input-a", waitS: 12, skill: 1500 });
}
for (let h = 0; h < 48; h++) {
  for (let i = 0; i < 8; i++) rows.push({ seat: S(id++), bot: false, region: "beta", hour: h, device: "input-b", waitS: 10, skill: 1500 });
}
const declared = ["alpha", "beta", "gamma"];
const P = { minHumansPerHour: 4, pingCapMs: 120, maxBotShare: 0.6, inputQueueMinShare: 0.6, windowStartHour: 0, windowEndHour: 47 };
const sum2 = regionSummary(padWindow(aggregate(rows, P), P, declared), P);
const plan2 = propose(sum2, { alpha: { beta: 40 }, beta: { alpha: 40 }, gamma: { beta: 110 } }, P);
assert.deepEqual([...plan2.thin].sort(), ["alpha", "gamma"]);
assert.deepEqual(oracleThin(rows, P, declared), ["alpha", "gamma"], "oracleThin must include declared zero-row regions and silent hours");
const m2 = packMetrics({ rows, rejected: [], plan: plan2, summary: sum2, rtt: { alpha: { beta: 40 }, gamma: { beta: 110 } }, P, outputs: [], probe: null, planted: 0, declaredRegions: declared });
assert.equal(m2.fill.thinMismatch, 0, "silent hours and empty declared regions must not cause thinMismatch");
assert.equal(m2.fill.regionHoursMeasured, 72, "regionHoursMeasured must count observed region-hours (24 + 48), not padded 144");
assert.equal(m2.fill.windowRegionHours, 144, "windowRegionHours preserves the full padded window count");

// Two seat events in a 48-hour window must report 2 measured region-hours, not 96.
const tinyRows = [
  { seat: S(9001), bot: false, region: "alpha", hour: 0, device: "input-a", waitS: 10, skill: 1500 },
  { seat: S(9002), bot: false, region: "beta", hour: 1, device: "input-b", waitS: 10, skill: 1500 },
];
const tinySum = regionSummary(padWindow(aggregate(tinyRows, P), P, ["alpha", "beta"]), P);
const tinyPlan = propose(tinySum, { alpha: { beta: 40 }, beta: { alpha: 40 } }, P);
const tinyMetrics = packMetrics({ rows: tinyRows, rejected: [], plan: tinyPlan, summary: tinySum, rtt: { alpha: { beta: 40 }, beta: { alpha: 40 } }, P, outputs: [], probe: null, planted: 0, declaredRegions: ["alpha", "beta"] });
assert.equal(tinyMetrics.fill.regionHoursMeasured, 2, "2 seat events must yield 2 measured region-hours, not padded 96");

console.log(JSON.stringify({ status: "PASS", paddedHours: padded.length, humansPerHour: summary[0].humansPerHour, silentWindowThinMismatch: m2.fill.thinMismatch, observedHours: m2.fill.regionHoursMeasured, emptyDeclaredThin: plan2.thin }));
```
