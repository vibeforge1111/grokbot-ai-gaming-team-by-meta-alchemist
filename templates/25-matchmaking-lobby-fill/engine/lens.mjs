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
