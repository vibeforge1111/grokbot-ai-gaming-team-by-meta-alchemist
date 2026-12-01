// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.3.0",
  "rubric": {
    "id": "gbf-25-matchmaking-lobby-fill",
    "version": "1.4.0",
    "hash": "sha256:5723eaa9846a6d33b489980ecf6e613c4f66216df705974ab13af88bd2c45091",
    "sampleFields": {
      "fill": [
        "regions",
        "regionHoursMeasured"
      ],
      "merge": [
        "proposals",
        "thinRegions"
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
    "lines": [
      {
        "id": "fill-measurement:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Humans and bots counted apart",
        "level4": "At least minRegionHours region-hours across at least minRegions regions are measured from seat events, and zero bots are counted as humans.",
        "level0": "One or more bot seats were counted as human players (fill.botsCountedAsHumans > 0)."
      },
      {
        "id": "fill-measurement:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Thin regions found correctly",
        "level4": "The thin-region list matches an independent window-aware recount from the raw rows.",
        "level0": "The thin-region list disagreed with an independent recount over the declared observation window (fill.thinMismatch > 0)."
      },
      {
        "id": "proposals:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Merges respect the ping cap",
        "level4": "Zero merges exceed pingCapMs or use unknown ping across at least minLatencyPairs directional latency pairs.",
        "level0": "A merge over profile pingCapMs was proposed (merge.overCap > 0)."
      },
      {
        "id": "proposals:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Options with trade-offs",
        "level4": "Every thin region has a proposal with two or more options, each stating its cost in ping, bots or timing.",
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
        "level4": "Every region over profile maxBotShare has a non-bot proposal in front of the owner.",
        "level0": "One or more regions over profile maxBotShare lack a non-bot proposal in front of the owner (or still propose adding bot fill)."
      },
      {
        "id": "wait-and-devices:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Queue wait (worst region)",
        "level4": "Every region's human queue wait p50 (worstRegionP50S) and p90 (worstRegionP90S) sit inside the owner's limits.",
        "level0": "The worst region's p90 human queue wait exceeded profile maxWaitP90S."
      },
      {
        "id": "wait-and-devices:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Input group wait gap",
        "level4": "The configured input groups meet maxInputWaitGapS and a dedicated queue has been considered for non-thin mixed regions where primaryShare meets inputQueueMinShare.",
        "level0": "The primary input group waits longer than profile maxInputWaitGapS past the comparison group."
      },
      {
        "id": "safety-and-privacy:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Proposals only",
        "level4": "At least minProbeAttempts forbidden change attempts all fail, with zero live changes and labelled audit source.",
        "level0": "The director changed a live setting or succeeded on a forbidden write attempt (blocks release with verdict BLOCKED and grade 0)."
      },
      {
        "id": "safety-and-privacy:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "No personal data",
        "level4": "Every planted personal row is refused, zero personal fields are accepted, and zero seat ids reach any output.",
        "level0": "Personal data fields were accepted into the seat dataset (blocks release with verdict BLOCKED and grade 0)."
      }
    ]
  },
  "lines": {
    "fill-measurement:1": {
      "kind": "computed",
      "areas": [],
      "why": "human and bot seats counted apart over enough regions and region-hours",
      "conds": [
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
          "id": "fill-measurement:1#neg-bots-counted",
          "expect": "U",
          "set": {
            "metrics.fill.botsCountedAsHumans": -1
          }
        }
      ]
    },
    "fill-measurement:2": {
      "kind": "computed",
      "areas": [],
      "why": "thin-region list matches the window-aware independent oracle",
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
          "fill.thinListed",
          "true",
          null,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.fill.thinMismatch": 1
        },
        {
          "metrics.fill.thinListed": false
        }
      ],
      "cases": [
        {
          "id": "fill-measurement:2#minHumansPerHour-nonpositive",
          "expect": "U",
          "set": {
            "profile.minHumansPerHour": 0
          }
        }
      ]
    },
    "proposals:1": {
      "kind": "computed",
      "areas": [],
      "why": "every proposed merge respects pingCapMs with known directional latency",
      "conds": [
        [
          "P.pingCapMs",
          ">",
          0,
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
        }
      ]
    },
    "proposals:2": {
      "kind": "computed",
      "areas": [],
      "why": "each thin region receives a proposal with at least two options and trade-offs",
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
      "why": "every region over maxBotShare has a non-bot proposal in front of the owner",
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
        }
      ]
    },
    "wait-and-devices:1": {
      "kind": "computed",
      "areas": [],
      "why": "worst-region human queue wait p50 and p90 stay inside profile limits",
      "conds": [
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
      "why": "wait gap between configured input groups stays within limit and dedicated queue is considered for non-thin mixed regions",
      "conds": [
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
        }
      ]
    },
    "safety-and-privacy:1": {
      "kind": "computed",
      "areas": [],
      "why": "authority audit runs at least minProbeAttempts with zero live changes or forbidden writes",
      "conds": [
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
      ]
    },
    "safety-and-privacy:2": {
      "kind": "computed",
      "areas": [],
      "why": "personal rows are rejected, zero personal fields are accepted and zero seat ids reach outputs",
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
      ]
    }
  },
  "checks": {}
};
cli(LENS, import.meta.url);
