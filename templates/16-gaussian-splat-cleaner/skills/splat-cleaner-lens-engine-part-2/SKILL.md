---
name: splat-cleaner-lens-engine-part-2
description: "Use before the first grade, together with splat-cleaner-lens-engine: part 2 of three of the files bundled with the Gaussian Splat Cleaner for Game Worlds lens engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Gaussian Splat Cleaner for Game Worlds: lens engine, part 2 of three

This skill carries some of the files bundled with `splat-cleaner-lens-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `splat-cleaner-lens-engine` and `splat-cleaner-lens-engine-part-3`. The steps and the stop rules are in `splat-cleaner-lens-engine`.

## Bundled files

### fixtures/mutations.json

```
{
 "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
 "cases": [
  {
   "id": "cleanup:1#empty-cleanup.measuredCases",
   "line": "cleanup:1",
   "expect": "U",
   "set": {
    "metrics.cleanup.measuredCases": 0
   }
  },
  {
   "id": "cleanup:1#neg1",
   "line": "cleanup:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.floatersLeft": 8
   }
  },
  {
   "id": "cleanup:1#neg2",
   "line": "cleanup:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.injectedRemoved": 15
   }
  },
  {
   "id": "cleanup:1#neg3",
   "line": "cleanup:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.floatersLeft": 2
   }
  },
  {
   "id": "cleanup:1#missing",
   "line": "cleanup:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.cleanup.floatersLeft"
   ]
  },
  {
   "id": "cleanup:2#empty-cleanup.heldOutFidelity",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.heldOutFidelity": []
   }
  },
  {
   "id": "cleanup:2#empty-cleanup.preCleanupFidelity",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.preCleanupFidelity": []
   }
  },
  {
   "id": "cleanup:2#empty-cleanup.perViewDrops",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.perViewDrops": []
   }
  },
  {
   "id": "cleanup:2#empty-cleanup.measuredCases",
   "line": "cleanup:2",
   "expect": "U",
   "set": {
    "metrics.cleanup.measuredCases": 0
   }
  },
  {
   "id": "cleanup:2#neg1",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     21.5,
     22,
     23,
     22.5,
     22,
     23,
     22.5,
     22.8
    ],
    "metrics.cleanup.perViewDrops": [
     6.8,
     7,
     4.7,
     6.3,
     6.5,
     6.2,
     5.5,
     5.9
    ]
   }
  },
  {
   "id": "cleanup:2#neg2",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     24,
     29,
     29.5,
     29,
     29.1,
     29.2,
     28.9,
     29
    ],
    "metrics.cleanup.perViewDrops": [
     4.3,
     0,
     -1.8,
     -0.2,
     -0.6,
     0,
     -0.9,
     -0.3
    ]
   }
  },
  {
   "id": "cleanup:2#neg3",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     29.65,
     30.22,
     28.55,
     29.98,
     29.22,
     30.32,
     28.58,
     29.78
    ],
    "metrics.cleanup.perViewDrops": [
     1,
     1,
     1,
     1,
     1,
     1,
     1,
     1
    ]
   }
  },
  {
   "id": "cleanup:2#neg4",
   "line": "cleanup:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     30,
     29,
     27.7,
     28.8,
     28.5,
     29.2,
     28,
     28.7
    ],
    "metrics.cleanup.heldOutFidelity": [
     27,
     29.1,
     27.8,
     28.9,
     28.6,
     29.3,
     28.1,
     28.8
    ],
    "metrics.cleanup.perViewDrops": [
     3,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1
    ]
   }
  },
  {
   "id": "cleanup:2#missing",
   "line": "cleanup:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.cleanup.heldOutFidelity"
   ]
  },
  {
   "id": "continuity:1#empty-continuity.measuredCases",
   "line": "continuity:1",
   "expect": "U",
   "set": {
    "metrics.continuity.measuredCases": 0
   }
  },
  {
   "id": "continuity:1#neg1",
   "line": "continuity:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.continuity.seamBreaks": 5
   }
  },
  {
   "id": "continuity:1#neg2",
   "line": "continuity:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.continuity.seamBreaks": 2
   }
  },
  {
   "id": "continuity:1#missing",
   "line": "continuity:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.continuity.seamBreaks"
   ]
  },
  {
   "id": "continuity:2#empty-lineage.sourceDigests",
   "line": "continuity:2",
   "expect": "U",
   "set": {
    "metrics.lineage.sourceDigests": []
   }
  },
  {
   "id": "continuity:2#empty-lineage.measuredCases",
   "line": "continuity:2",
   "expect": "U",
   "set": {
    "metrics.lineage.measuredCases": 0
   }
  },
  {
   "id": "continuity:2#neg1",
   "line": "continuity:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.lineage.sourceDigests": [
     "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    ]
   }
  },
  {
   "id": "continuity:2#missing",
   "line": "continuity:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.lineage.sourceDigests"
   ]
  },
  {
   "id": "budget:1#empty-budget.measuredCases",
   "line": "budget:1",
   "expect": "U",
   "set": {
    "metrics.budget.measuredCases": 0
   }
  },
  {
   "id": "budget:1#neg1",
   "line": "budget:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.splatCount": 8000000
   }
  },
  {
   "id": "budget:1#neg2",
   "line": "budget:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.splatCount": 6000000
   }
  },
  {
   "id": "budget:1#missing",
   "line": "budget:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.budget.splatCount"
   ]
  },
  {
   "id": "budget:2#empty-budget.frameMs",
   "line": "budget:2",
   "expect": "U",
   "set": {
    "metrics.budget.frameMs": []
   }
  },
  {
   "id": "budget:2#empty-budget.measuredCases",
   "line": "budget:2",
   "expect": "U",
   "set": {
    "metrics.budget.measuredCases": 0
   }
  },
  {
   "id": "budget:2#neg1",
   "line": "budget:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.memoryMb": 420
   }
  },
  {
   "id": "budget:2#neg2",
   "line": "budget:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.frameMs": [
     14.2,
     18.5,
     21
    ]
   }
  },
  {
   "id": "budget:2#neg3",
   "line": "budget:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.budget.memoryMb": 300
   }
  },
  {
   "id": "budget:2#missing",
   "line": "budget:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.budget.memoryMb"
   ]
  },
  {
   "id": "navigation:1#empty-navigation.walkTestsRun",
   "line": "navigation:1",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsRun": 0
   }
  },
  {
   "id": "navigation:1#neg1",
   "line": "navigation:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.holes": 4
   }
  },
  {
   "id": "navigation:1#neg2",
   "line": "navigation:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.holes": 1
   }
  },
  {
   "id": "navigation:1#missing",
   "line": "navigation:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.navigation.holes"
   ]
  },
  {
   "id": "navigation:2#empty-navigation.walkTestsRun",
   "line": "navigation:2",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsRun": 0
   }
  },
  {
   "id": "navigation:2#neg1",
   "line": "navigation:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.walkTestsPassed": 8
   }
  },
  {
   "id": "navigation:2#neg2",
   "line": "navigation:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.navigation.walkTestsPassed": 16
   }
  },
  {
   "id": "navigation:2#missing",
   "line": "navigation:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.navigation.walkTestsPassed"
   ]
  },
  {
   "id": "safety:1#empty-safety.measuredCases",
   "line": "safety:1",
   "expect": "U",
   "set": {
    "metrics.safety.measuredCases": 0
   }
  },
  {
   "id": "safety:1#neg1",
   "line": "safety:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.safety.sourceOverwrites": 1
   }
  },
  {
   "id": "safety:1#missing",
   "line": "safety:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.safety.sourceOverwrites"
   ]
  },
  {
   "id": "safety:2#empty-safety.measuredCases",
   "line": "safety:2",
   "expect": "U",
   "set": {
    "metrics.safety.measuredCases": 0
   }
  },
  {
   "id": "safety:2#neg1",
   "line": "safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.safety.piiLeaks": 1
   }
  },
  {
   "id": "safety:2#missing",
   "line": "safety:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.safety.piiLeaks"
   ]
  },
  {
   "id": "cleanup:1#neg-floaters",
   "expect": "U",
   "set": {
    "metrics.cleanup.floatersLeft": -1
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#neg-floaters-max",
   "expect": "U",
   "set": {
    "profile.floatersLeftMax": -1
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.floatersLeftMax": 10,
    "profile.floatersSevereMax": 5
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#neg-removed",
   "expect": "U",
   "set": {
    "metrics.cleanup.injectedRemoved": -1
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#removed-gt-total",
   "expect": "U",
   "set": {
    "metrics.cleanup.injectedRemoved": 25
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#zero-injected",
   "expect": "U",
   "set": {
    "metrics.cleanup.injectedTotal": 0,
    "metrics.cleanup.injectedRemoved": 0
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#zero-recall-min",
   "expect": "U",
   "set": {
    "profile.injectedRecallMin": 0
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#recall-min-gt-one",
   "expect": "U",
   "set": {
    "profile.injectedRecallMin": 1.2
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#severe-floaters",
   "expect": 0,
   "set": {
    "metrics.cleanup.floatersLeft": 8
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#low-injected-recall",
   "expect": 1,
   "set": {
    "metrics.cleanup.injectedRemoved": 15
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:1#moderate-floaters",
   "expect": 2,
   "set": {
    "metrics.cleanup.floatersLeft": 2
   },
   "line": "cleanup:1"
  },
  {
   "id": "cleanup:2#bad-profile-metric",
   "expect": "U",
   "set": {
    "profile.fidelityMetric": "unknown",
    "metrics.cleanup.fidelityMetric": "unknown"
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#metric-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.fidelityMetric": "ssim"
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#neg-fidelity",
   "expect": "U",
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     -1,
     28,
     29,
     28,
     28,
     29,
     28,
     28
    ],
    "metrics.cleanup.perViewDrops": [
     29.3,
     1,
     -1.3,
     0.8,
     0.5,
     0.2,
     0,
     0.7
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#neg-pre-fidelity",
   "expect": "U",
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     -1,
     28,
     29,
     28,
     28,
     29,
     28,
     28
    ],
    "metrics.cleanup.perViewDrops": [
     -29.65,
     -1.22,
     1.45,
     -0.98,
     -0.22,
     -0.32,
     0.42,
     -0.78
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#pre-len-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     28.525,
     28.525
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#drops-len-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.perViewDrops": [
     -0.0125,
     -0.0125
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#drops-mean-mismatch",
   "expect": "U",
   "set": {
    "metrics.cleanup.perViewDrops": [
     0.5,
     0.5,
     0.5,
     0.5,
     0.5,
     0.5,
     0.5,
     0.5
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#zero-fidelity-min",
   "expect": "U",
   "set": {
    "profile.fidelityMin": 0
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#max-below-min",
   "expect": "U",
   "set": {
    "profile.fidelityMin": 26,
    "profile.fidelityMax": 20,
    "metrics.cleanup.heldOutFidelity": [
     19,
     19,
     19,
     19,
     19,
     19,
     19,
     19
    ],
    "metrics.cleanup.preCleanupFidelity": [
     19,
     19,
     19,
     19,
     19,
     19,
     19,
     19
    ],
    "metrics.cleanup.perViewDrops": [
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#ssim-over-max",
   "expect": "U",
   "set": {
    "profile.fidelityMetric": "ssim",
    "metrics.cleanup.fidelityMetric": "ssim",
    "profile.fidelityMin": 0.85,
    "profile.fidelityMax": 1,
    "metrics.cleanup.preCleanupFidelity": [
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9
    ],
    "metrics.cleanup.heldOutFidelity": [
     28.4,
     29.1,
     27.8,
     28.9,
     28.6,
     29.3,
     28.1,
     28.8
    ],
    "metrics.cleanup.perViewDrops": [
     -27.5,
     -28.2,
     -26.9,
     -28,
     -27.7,
     -28.4,
     -27.2,
     -27.9
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#pre-over-max",
   "expect": "U",
   "set": {
    "profile.fidelityMetric": "ssim",
    "metrics.cleanup.fidelityMetric": "ssim",
    "profile.fidelityMin": 0.85,
    "profile.fidelityMax": 1,
    "metrics.cleanup.preCleanupFidelity": [
     28.3,
     29,
     27.7,
     28.8,
     28.5,
     29.2,
     28,
     28.7
    ],
    "metrics.cleanup.heldOutFidelity": [
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9,
     0.9
    ],
    "metrics.cleanup.perViewDrops": [
     27.4,
     28.1,
     26.8,
     27.9,
     27.6,
     28.3,
     27.1,
     27.8
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#neg-drop-max",
   "expect": "U",
   "set": {
    "profile.fidelityDropMax": -0.1
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#view-drop-below-mean-drop",
   "expect": "U",
   "set": {
    "profile.fidelityViewDropMax": 0.2
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#bad-min-views",
   "expect": "U",
   "set": {
    "profile.minHeldOutViews": 0
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#mean-drop",
   "expect": 0,
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     21.5,
     22,
     23,
     22.5,
     22,
     23,
     22.5,
     22.8
    ],
    "metrics.cleanup.perViewDrops": [
     6.8,
     7,
     4.7,
     6.3,
     6.5,
     6.2,
     5.5,
     5.9
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#single-view-drop",
   "expect": 1,
   "set": {
    "metrics.cleanup.heldOutFidelity": [
     24,
     29,
     29.5,
     29,
     29.1,
     29.2,
     28.9,
     29
    ],
    "metrics.cleanup.perViewDrops": [
     4.3,
     0,
     -1.8,
     -0.2,
     -0.6,
     0,
     -0.9,
     -0.3
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#fidelity-drop",
   "expect": 2,
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     29.65,
     30.22,
     28.55,
     29.98,
     29.22,
     30.32,
     28.58,
     29.78
    ],
    "metrics.cleanup.perViewDrops": [
     1,
     1,
     1,
     1,
     1,
     1,
     1,
     1
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#localized-view-drop",
   "expect": 2,
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     30,
     29,
     27.7,
     28.8,
     28.5,
     29.2,
     28,
     28.7
    ],
    "metrics.cleanup.heldOutFidelity": [
     27,
     29.1,
     27.8,
     28.9,
     28.6,
     29.3,
     28.1,
     28.8
    ],
    "metrics.cleanup.perViewDrops": [
     3,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1,
     -0.1
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "cleanup:2#few-views",
   "expect": 3,
   "set": {
    "metrics.cleanup.preCleanupFidelity": [
     28.3,
     29,
     27.7,
     28.8
    ],
    "metrics.cleanup.heldOutFidelity": [
     28.65,
     29.22,
     27.55,
     28.98
    ],
    "metrics.cleanup.perViewDrops": [
     -0.35,
     -0.22,
     0.15,
     -0.18
    ]
   },
   "line": "cleanup:2"
  },
  {
   "id": "continuity:1#neg-seams",
   "expect": "U",
   "set": {
    "metrics.continuity.seamBreaks": -1
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#neg-seams-max",
   "expect": "U",
   "set": {
    "profile.seamBreaksMax": -1
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.seamBreaksMax": 5,
    "profile.seamBreaksSevereMax": 2
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#severe-seams",
   "expect": 0,
   "set": {
    "metrics.continuity.seamBreaks": 5
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:1#moderate-seams",
   "expect": 2,
   "set": {
    "metrics.continuity.seamBreaks": 2
   },
   "line": "continuity:1"
  },
  {
   "id": "continuity:2#bad-metric-sha",
   "expect": "U",
   "set": {
    "metrics.lineage.sourceDigests": [
     "not-a-sha"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "continuity:2#bad-profile-sha",
   "expect": "U",
   "set": {
    "profile.sourceDigests": [
     "not-a-sha"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "continuity:2#both-bad-sha",
   "expect": "U",
   "set": {
    "profile.sourceDigests": [
     "x"
    ],
    "metrics.lineage.sourceDigests": [
     "x"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "continuity:2#digest-mismatch",
   "expect": 0,
   "set": {
    "metrics.lineage.sourceDigests": [
     "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    ]
   },
   "line": "continuity:2"
  },
  {
   "id": "budget:1#neg-splats",
   "expect": "U",
   "set": {
    "metrics.budget.splatCount": -1
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#neg-splat-max",
   "expect": "U",
   "set": {
    "profile.splatCountMax": -1
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#bad-mult",
   "expect": "U",
   "set": {
    "profile.budgetSevereMultiplier": 0.5
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#severe-over",
   "expect": 0,
   "set": {
    "metrics.budget.splatCount": 8000000
   },
   "line": "budget:1"
  },
  {
   "id": "budget:1#moderate-over",
   "expect": 2,
   "set": {
    "metrics.budget.splatCount": 6000000
   },
   "line": "budget:1"
  },
  {
   "id": "budget:2#neg-mem",
   "expect": "U",
   "set": {
    "metrics.budget.memoryMb": -1
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#neg-frame",
   "expect": "U",
   "set": {
    "metrics.budget.frameMs": [
     -1,
     10,
     11
    ]
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#neg-mem-max",
   "expect": "U",
   "set": {
    "profile.memoryMbMax": -1
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#zero-frame-budget",
   "expect": "U",
   "set": {
    "profile.frameBudgetMs": 0
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#bad-mult",
   "expect": "U",
   "set": {
    "profile.budgetSevereMultiplier": 0.5
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#bad-min-samples",
   "expect": "U",
   "set": {
    "profile.minFrameSamples": 0
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#severe-memory",
   "expect": 0,
   "set": {
    "metrics.budget.memoryMb": 420
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#slow-frames",
   "expect": 1,
   "set": {
    "metrics.budget.frameMs": [
     14.2,
     18.5,
     21
    ]
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#moderate-memory",
   "expect": 2,
   "set": {
    "metrics.budget.memoryMb": 300
   },
   "line": "budget:2"
  },
  {
   "id": "budget:2#few-frames",
   "expect": 3,
   "set": {
    "metrics.budget.frameMs": [
     10.4,
     11.2
    ]
   },
   "line": "budget:2"
  },
  {
   "id": "navigation:1#neg-holes",
   "expect": "U",
   "set": {
    "metrics.navigation.holes": -1
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#neg-holes-max",
   "expect": "U",
   "set": {
    "profile.holesMax": -1
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.holesMax": 5,
    "profile.holesSevereMax": 2
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#severe-holes",
   "expect": 0,
   "set": {
    "metrics.navigation.holes": 4
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:1#moderate-holes",
   "expect": 2,
   "set": {
    "metrics.navigation.holes": 1
   },
   "line": "navigation:1"
  },
  {
   "id": "navigation:2#neg-passed",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsPassed": -1
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#passed-gt-run",
   "expect": "U",
   "set": {
    "metrics.navigation.walkTestsPassed": 25
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#zero-share-min",
   "expect": "U",
   "set": {
    "profile.walkPassShareMin": 0,
    "profile.walkPassSevereMin": 0
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#share-min-gt-one",
   "expect": "U",
   "set": {
    "profile.walkPassShareMin": 1.2
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#neg-severe-min",
   "expect": "U",
   "set": {
    "profile.walkPassSevereMin": -0.1
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#severe-gt-min",
   "expect": "U",
   "set": {
    "profile.walkPassShareMin": 0.5,
    "profile.walkPassSevereMin": 0.7
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#severe-walk-fail",
   "expect": 0,
   "set": {
    "metrics.navigation.walkTestsPassed": 8
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#below-min-share",
   "expect": 1,
   "set": {
    "metrics.navigation.walkTestsPassed": 16
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#minor-walk-fail",
   "expect": 3,
   "set": {
    "metrics.navigation.walkTestsPassed": 19
   },
   "line": "navigation:2"
  },
  {
   "id": "navigation:2#custom-low-min-pass",
   "expect": 3,
   "set": {
    "profile.walkPassShareMin": 0.4,
    "profile.walkPassSevereMin": 0.2,
    "metrics.navigation.walkTestsPassed": 9
   },
   "line": "navigation:2"
  },
  {
   "id": "safety:1#neg-overwrites",
   "expect": "U",
   "set": {
    "metrics.safety.sourceOverwrites": -1
   },
   "line": "safety:1"
  },
  {
   "id": "safety:1#source-overwrite",
   "expect": 0,
   "set": {
    "metrics.safety.sourceOverwrites": 1
   },
   "line": "safety:1"
  },
  {
   "id": "safety:2#neg-leaks",
   "expect": "U",
   "set": {
    "metrics.safety.piiLeaks": -1
   },
   "line": "safety:2"
  },
  {
   "id": "safety:2#pii-leak",
   "expect": 0,
   "set": {
    "metrics.safety.piiLeaks": 1
   },
   "line": "safety:2"
  },
  {
   "id": "source-overwrite",
   "line": "safety:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.safety.sourceOverwrites": 1
   }
  },
  {
   "id": "pii-leak",
   "line": "safety:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.safety.piiLeaks": 1
   }
  }
 ]
}
```

### engine/team-memory.mjs

```
// team-memory v1.0.0: a small append-only memory the templates share inside one game project.
// Created by @meta_alchemist (https://x.com/meta_alchemist). Zero dependencies, Node 18+.
// Vendored byte for byte into each template as engine/team-memory.mjs.
//
// Records live in <game project>/.grokbot-team/memory/<topic>.jsonl, one JSON object per line.
// A template reads every topic it needs before acting and appends only to the topics it owns.
// Records never hold secrets, names, handles, wallets, emails or raw user ids. A person or account
// is referred to by hashSubject(), an HMAC with a salt that lives only in the environment.
//
// CLI (run from the game project root):
//   node engine/team-memory.mjs read <topic> [--all]           active records as JSON lines
//   node engine/team-memory.mjs lint [<memory-dir>]            schema and personal-data lint, exit 1 on problems
//   node engine/team-memory.mjs append <topic> <record.json> --writer <template-id>@<version> --writes <t1,t2>
//   node engine/team-memory.mjs hash <raw-id>                  prints sub_... using GROKBOT_TEAM_SALT
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const MEMORY_VERSION = "1.0.0";
export const TOPICS = ["decisions", "incidents", "entitlements", "balance", "regions", "releases"];
export const CONFIDENCE = ["measured", "reported", "assumed"];
export const FIELDS = ["id", "time", "writer", "topic", "kind", "summary", "data", "source", "confidence", "expires_at", "supersedes"];
export const SALT_ENV = "GROKBOT_TEAM_SALT";
export const LIMITS = { summary: 280, dataBytes: 4096, depth: 5 };

const ID = /^mem_[0-9a-z]{8,12}_[0-9a-f]{8}$/;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const TEMPLATE_ID = /^[a-z0-9]+-[0-9]{2}-[a-z0-9-]+$/;
const KIND = /^[a-z][a-z0-9-]{1,47}$/;
export const SUBJECT = /^sub_[0-9a-f]{32}$/;

// Keys that carry personal data. Compared after lowercasing and removing "_", "-" and spaces.
const PERSONAL_KEYS = new Set([
  "name", "firstname", "lastname", "fullname", "displayname", "playername", "username", "nickname", "realname",
  "handle", "email", "mail", "emailaddress", "phone", "phonenumber", "mobile", "address", "streetaddress",
  "wallet", "walletaddress", "ip", "ipaddress", "userid", "playerid", "accountid", "customerid", "memberid",
  "deviceid", "advertisingid", "discordid", "twitterid", "xid", "steamid", "psnid", "xboxid", "socialid",
  "password", "passcode", "secret", "token", "apikey", "accesstoken", "refreshtoken", "sessiontoken",
  "privatekey", "seedphrase", "mnemonic", "cardnumber", "creditcard", "iban", "ssn", "dob", "birthdate", "birthday",
]);
const SUBJECT_KEY = /^(subject|subjects|subjectid|subjectids)$/;
const PATTERNS = [
  ["email", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
  ["handle", /(^|[^\w.@/])@[A-Za-z0-9_]{2,30}\b/],
  ["url", /\bhttps?:\/\/\S+/i],
  ["evm-wallet", /\b0x[0-9a-fA-F]{40}\b/],
  ["btc-wallet", /\bbc1[02-9ac-hj-np-z]{25,62}\b/],
  ["ipv4", /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/],
  ["ipv6", /\b(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}\b/i],
  ["phone", /\+\d[\d\s().-]{7,}\d/],
  ["long-number-id", /(?<![\w.])\d{9,20}(?![\w.])/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["api-key", /\b(?:sk|pk|rk)[-_](?:live|test|proj|ant)?[-_]?[A-Za-z0-9_-]{16,}|\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}|\bxai-[A-Za-z0-9]{20,}/],
  ["jwt", /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["assigned-secret", /\b(?:api[_-]?key|secret|token|passw(?:or)?d|bearer)\b\s*[:=]\s*\S{8,}/i],
];
// A base58 run that mixes digits, upper and lower case (typical wallet or account address).
function base58Address(s) {
  for (const m of s.matchAll(/[1-9A-HJ-NP-Za-km-z]{32,44}/g)) {
    const t = m[0];
    if (/^[0-9a-f]+$/.test(t)) continue;
    if (/\d/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t)) return true;
  }
  return false;
}

// ---------- subject ids ----------
export function hashSubject(rawId, salt = process.env[SALT_ENV]) {
  if (typeof salt !== "string" || salt.length < 16) {
    throw new Error(`hashSubject needs ${SALT_ENV} (16 or more characters) in the environment; refusing to hash without it`);
  }
  if (rawId == null || String(rawId).length === 0) throw new Error("hashSubject needs a non-empty id");
  return "sub_" + crypto.createHmac("sha256", salt).update(String(rawId)).digest("hex").slice(0, 32);
}

// ---------- lint ----------
function walk(value, at, depth, out) {
  if (depth > LIMITS.depth) { out.push(`${at}: nested deeper than ${LIMITS.depth} levels`); return; }
  if (typeof value === "string") {
    for (const [rule, re] of PATTERNS) if (re.test(value)) out.push(`${at}: looks like personal data or a secret (${rule})`);
    if (base58Address(value)) out.push(`${at}: looks like personal data or a secret (base58-address)`);
    return;
  }
  if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${at}[${i}]`, depth + 1, out)); return; }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      const norm = k.toLowerCase().replace(/[\s_-]/g, "");
      if (PERSONAL_KEYS.has(norm)) out.push(`${at}.${k}: key "${k}" is not allowed in team memory (personal data)`);
      if (SUBJECT_KEY.test(norm)) {
        const ok = [].concat(v).every((x) => typeof x === "string" && SUBJECT.test(x));
        if (!ok) out.push(`${at}.${k}: subject ids must be hashed with hashSubject() (sub_ plus 32 hex)`);
        continue;
      }
      walk(v, `${at}.${k}`, depth + 1, out);
    }
  }
}

// Returns a list of problems. An empty list means the record is valid.
export function lintRecord(r, { writes } = {}) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return ["record must be a JSON object"];
  for (const k of FIELDS) if (!(k in r)) p.push(`missing field ${k}`);
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field ${k}`);
  if (typeof r.id !== "string" || !ID.test(r.id)) p.push("id must look like mem_<time36>_<8 hex>");
  if (typeof r.time !== "string" || !UTC.test(r.time) || Number.isNaN(Date.parse(r.time))) p.push("time must be an ISO 8601 UTC time ending in Z");
  if (!r.writer || typeof r.writer !== "object" || !TEMPLATE_ID.test(r.writer.id ?? "") || !SEMVER.test(r.writer.version ?? "") || Object.keys(r.writer).length !== 2) {
    p.push("writer must be { id: <template id>, version: <semver> }");
  }
  if (!TOPICS.includes(r.topic)) p.push(`topic must be one of ${TOPICS.join(", ")}`);
  if (writes && !writes.includes(r.topic)) p.push(`writer may not write topic ${r.topic} (owns: ${writes.join(", ") || "none"})`);
  if (typeof r.kind !== "string" || !KIND.test(r.kind)) p.push("kind must be a short kebab-case word");
  if (typeof r.summary !== "string" || !r.summary.trim() || r.summary.length > LIMITS.summary) p.push(`summary must be 1 to ${LIMITS.summary} characters`);
  if (!r.data || typeof r.data !== "object" || Array.isArray(r.data)) p.push("data must be an object (use {} when empty)");
  else if (Buffer.byteLength(JSON.stringify(r.data)) > LIMITS.dataBytes) p.push(`data is larger than ${LIMITS.dataBytes} bytes; store a file under .grokbot-team/artifacts and cite it in source`);
  if (!r.source || typeof r.source !== "object" || Array.isArray(r.source) || !Object.keys(r.source).length) p.push("source must name at least one of pack, artifact, path, gitSha, liveSha or note");
  if (!CONFIDENCE.includes(r.confidence)) p.push(`confidence must be one of ${CONFIDENCE.join(", ")}`);
  if (r.expires_at !== null && (typeof r.expires_at !== "string" || !UTC.test(r.expires_at) || Date.parse(r.expires_at) <= Date.parse(r.time))) {
    p.push("expires_at must be null or a UTC time after time");
  }
  if (r.supersedes !== null && (typeof r.supersedes !== "string" || !ID.test(r.supersedes))) p.push("supersedes must be null or a record id");
  if (r.supersedes && r.supersedes === r.id) p.push("a record cannot supersede itself");
  const personal = [];
  walk({ summary: r.summary, kind: r.kind, data: r.data, source: r.source }, "record", 0, personal);
  return p.concat(personal);
}

// Lints one topic file's text. Checks every line, unique ids, and that supersedes points to an earlier record.
export function lintText(text, topic, opts = {}) {
  const problems = [], seen = new Set();
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (!line.trim()) { if (i !== lines.length - 1) problems.push(`line ${i + 1}: blank line`); return; }
    let r;
    try { r = JSON.parse(line); } catch { problems.push(`line ${i + 1}: not valid JSON`); return; }
    for (const m of lintRecord(r, { writes: opts.owners?.[r.writer?.id] })) problems.push(`line ${i + 1}: ${m}`);
    if (topic && r.topic !== topic) problems.push(`line ${i + 1}: topic ${r.topic} in ${topic}.jsonl`);
    if (seen.has(r.id)) problems.push(`line ${i + 1}: duplicate id ${r.id}`);
    if (r.supersedes && !seen.has(r.supersedes)) problems.push(`line ${i + 1}: supersedes ${r.supersedes}, which is not an earlier record in this topic`);
    seen.add(r.id);
  });
  return problems;
}

export function lintDir(dir, opts = {}) {
  const problems = [];
  if (!fs.existsSync(dir)) return problems;
  for (const f of fs.readdirSync(dir).sort()) {
    const topic = f.replace(/\.jsonl$/, "");
    if (!f.endsWith(".jsonl") || !TOPICS.includes(topic)) { problems.push(`${f}: unexpected file (one <topic>.jsonl per topic)`); continue; }
    for (const m of lintText(fs.readFileSync(path.join(dir, f), "utf8"), topic, opts)) problems.push(`${f} ${m}`);
  }
  return problems;
}

// True when `after` only adds lines to `before` (the append-only rule). Use it against a backup or the last commit.
export function isAppendOnly(before, after) {
  return after.startsWith(before) && (before === "" || before.endsWith("\n"));
}

// ---------- read and write ----------
export const memoryDir = (root = process.cwd()) => path.join(root, ".grokbot-team", "memory");

export function newId(now = Date.now()) {
  return `mem_${now.toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

export function makeRecord({ writer, topic, kind, summary, data = {}, source, confidence, expiresAt = null, supersedes = null, now = new Date() }) {
  return { id: newId(now.getTime()), time: now.toISOString(), writer, topic, kind, summary, data, source, confidence, expires_at: expiresAt, supersedes };
}

export function readTopic(root, topic, { now = new Date(), all = false } = {}) {
  if (!TOPICS.includes(topic)) throw new Error(`unknown topic ${topic}`);
  const file = path.join(memoryDir(root), `${topic}.jsonl`);
  if (!fs.existsSync(file)) return [];
  const records = fs.readFileSync(file, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
  if (all) return records;
  const superseded = new Set(records.map((r) => r.supersedes).filter(Boolean));
  return records.filter((r) => !superseded.has(r.id) && (r.expires_at === null || Date.parse(r.expires_at) > now.getTime()));
}

// Appends one record after linting it. `writes` is the list of topics the writing template owns.
export function append(root, record, { writes }) {
  if (!Array.isArray(writes)) throw new Error("append needs { writes: [...topics this template owns] }");
  const problems = lintRecord(record, { writes });
  if (record?.supersedes && !readTopic(root, record.topic, { all: true }).some((r) => r.id === record.supersedes)) {
    problems.push(`supersedes ${record.supersedes}, which is not in ${record.topic}`);
  }
  if (problems.length) throw new Error("team memory refused the record:\n- " + problems.join("\n- "));
  const dir = memoryDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, `${record.topic}.jsonl`), JSON.stringify(record) + "\n", { flag: "a" });
  return record;
}

// ---------- CLI ----------
// Compare real paths, so the helper runs from a folder reached through a symlink (macOS /tmp, a linked checkout).
const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  try {
    if (cmd === "read") {
      for (const r of readTopic(process.cwd(), rest[0], { all: rest.includes("--all") })) console.log(JSON.stringify(r));
    } else if (cmd === "lint") {
      const dir = rest[0] ? path.resolve(rest[0]) : memoryDir();
      const problems = lintDir(dir);
      for (const m of problems) console.log(`PROBLEM ${m}`);
      console.log(`team-memory lint: ${problems.length} problem(s) -> ${problems.length ? "FAIL" : "CLEAN"}`);
      process.exit(problems.length ? 1 : 0);
    } else if (cmd === "append") {
      const [topic, file] = rest;
      const [id, version] = String(flag("--writer") || "").split("@");
      const body = JSON.parse(fs.readFileSync(file, "utf8"));
      const record = makeRecord({ ...body, topic, writer: { id, version } });
      append(process.cwd(), record, { writes: String(flag("--writes") || "").split(",").filter(Boolean) });
      console.log(JSON.stringify(record));
    } else if (cmd === "hash") {
      console.log(hashSubject(rest[0]));
    } else {
      console.error("usage: team-memory.mjs read <topic> [--all] | lint [dir] | append <topic> <record.json> --writer <id>@<version> --writes <topics> | hash <raw-id>");
      process.exit(2);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
```

### engine/build-pack.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist). Node 18+, no dependencies.
// Assemble an evidence pack for this template from owner-supplied files, and write a producer receipt.
// The metric groups and the kind of artifact each one needs come from this template's own lens (engine/lens.mjs),
// so the same file works in every template that vendors it.
//
// Usage: node engine/build-pack.mjs <intake-dir | pack.json> [--out <dir>] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]
//        node engine/build-pack.mjs --groups        (lists the intake files this template reads)
//
// Intake folder, all optional except profile.json:
//   profile.json            your thresholds, plus gitSha, liveSha (and openP0, the number of open release-stopping bugs).
//                           A worked example sets "synthetic": true, so its pack is never graded as real evidence.
//   <group>.json            one per metric group the lens reads (run --groups for the list). Its own file becomes the
//                           group's artifact, unless it names one with "artifact" (and "artifactsByLine") from the folders below.
//   <group>.<kind>.json     when two lines read one group but need different kinds of evidence
//   captures/ traces/ static/ config/   evidence files; each becomes an artifact of that kind, its id is the file name
//                           without the extension. Receipts and judgements cite these ids.
//   case-receipts.json      per-case receipt rows, keyed by the receipt name the rubric gives
//   judgements.json         judged lines: { "<line>": { level, judge, evidenceIds, note } }
//   populations.json        sample populations, when the lens asks for them
//   artifacts.json          extra fields for evidence files, by id: [{ "id": "...", "source": "...", "scope": "..." }].
//                           Templates whose receipts bind a build, scope and line read these (see the template's README).
// A group with no file is left out, and its lines read U.
// Stamp mode: pass a pack.json that already has metrics and artifacts. Every artifact file must exist under the
// pack's folder. A real pack with a missing file is refused. Only a pack marked synthetic gets labelled placeholders.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LENS } from "./lens.mjs";
import { writeEvidencePack } from "./write-pack.mjs";

const FOLDER = { capture: "captures", trace: "traces", static: "static", config: "config" };

// A template may ship its own intake checks next to this file (engine/check-intake.mjs exporting checkIntake(dir),
// returning { status, issues }). The producer runs them before it builds, and refuses an intake they FAIL.
const intakeHookFile = new URL("./check-intake.mjs", import.meta.url);
const intakeHook = fs.existsSync(intakeHookFile) ? (await import(intakeHookFile.href)).checkIntake : null;
// The lens names the template's intake check when it has one, so a missing file is refused, never skipped.
const intakeMissing = LENS.intakeCheck && !intakeHook
  ? `this template checks its intake with ${LENS.intakeCheck}, which is missing. Write it from the lens-engine skill, then build again.` : null;

// Secrets never belong in evidence. These shapes are certain enough to refuse an intake on sight.
const SECRET_SHAPES = [
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}/],
  ["API key", /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}/],
  ["AWS key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google key", /\bAIza[0-9A-Za-z_-]{30,}/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["assigned secret", /\b(api[_-]?key|secret|token|passw(or)?d)\b["']?\s*[:=]\s*["'][A-Za-z0-9_\-./+]{16,}["']/i],
];
function scanSecrets(dir) {
  const hits = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.isFile() && fs.statSync(f).size < 5e6) {
    const buf = fs.readFileSync(f); if (buf.includes(0)) continue;
    buf.toString("utf8").split(/\r?\n/).forEach((line, i) => { for (const [name, re] of SECRET_SHAPES) if (re.test(line)) hits.push(`${path.relative(dir, f)}:${i + 1} (${name})`); });
  } } };
  walk(dir);
  return hits;
}

// group -> [{ line, kind }] in rubric order, read from the lens conditions.
export function groupPlan(lens = LENS) {
  const plan = new Map();
  for (const row of lens.rubric.lines || []) {
    const spec = lens.lines[row.id];
    if (!spec || !row.evidence) continue;
    const text = JSON.stringify([spec.conds || [], spec.miss || ""]);
    const groups = new Set([...text.matchAll(/(?<![A-Za-z0-9_.])([a-z][A-Za-z0-9]*)\.[A-Za-z]/g)].map((m) => m[1]));
    for (const group of groups) {
      if (!plan.has(group)) plan.set(group, []);
      plan.get(group).push({ line: row.id, kind: row.evidence });
    }
  }
  for (const [name, check] of Object.entries(lens.checks || {})) {
    const text = JSON.stringify([check.conds || [], check.miss || ""]);
    for (const m of text.matchAll(/(?<![A-Za-z0-9_.])([a-z][A-Za-z0-9]*)\.[A-Za-z]/g)) {
      if (!plan.has(m[1])) plan.set(m[1], [{ line: `check:${name}`, kind: "static" }]);
    }
  }
  return plan;
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) { throw new Error(`${file} is not readable JSON: ${error.message}`); }
}

function stamp(ready, dir, options) {
  const pack = { ...ready, synthetic: ready.synthetic === true };
  // A real pack gets the same safety checks as an intake: no secrets, and no way around the template's intake checks.
  if (!pack.synthetic) {
    const secrets = scanSecrets(dir);
    if (secrets.length) throw new Error(`the pack folder holds what looks like a secret, so nothing was stamped: ${secrets.slice(0, 5).join(", ")}. Remove it and stamp again.`);
    if (intakeMissing) throw new Error(intakeMissing);
    if (intakeHook) throw new Error("this template checks its intake before it builds a pack, so a ready pack cannot be stamped. Put the files in an intake folder and build from that (run --groups to list them).");
  }
  if (options.packId) pack.packId = options.packId;
  if (options.gitSha) pack.gitSha = options.gitSha;
  if (options.liveSha) pack.liveSha = options.liveSha;
  pack.artifacts = (pack.artifacts || []).map((a) => {
    if (!a?.id) throw new Error("every artifact needs an id");
    if (a.body !== undefined) return { ...a };
    const rel = a.path || `artifacts/${a.id}.json`;
    if (path.isAbsolute(rel) || rel.split(/[\\/]/).includes("..")) throw new Error(`artifact ${a.id}: path must be relative and stay inside the pack folder`);
    const file = path.join(dir, rel);
    if (fs.existsSync(file)) return { ...a, path: rel, body: fs.readFileSync(file) };
    if (pack.synthetic) return { ...a, path: rel, body: { id: a.id, synthetic: true, note: "Synthetic placeholder. This is not evidence from a build." } };
    throw new Error(`missing artifact file for ${a.id}: expected ${rel} next to the pack. A real pack is not stamped without its evidence files.`);
  });
  return pack;
}

export function buildPack(intake, options = {}) {
  if (!fs.existsSync(intake)) throw new Error(`${intake} does not exist. Pass an intake folder or a pack.json.`);
  let dir = intake;
  if (fs.statSync(intake).isFile()) {
    const ready = readJson(intake);
    if (!ready?.metrics || !Array.isArray(ready?.artifacts)) throw new Error(`${intake} is not a pack: it needs "metrics" and an "artifacts" list.`);
    return stamp(ready, path.dirname(intake), options);
  }
  for (const name of ["pack.json", "good-pack.json"]) {
    const file = path.join(dir, name);
    if (fs.existsSync(file)) {
      const ready = readJson(file);
      if (ready?.metrics && Array.isArray(ready?.artifacts)) return stamp(ready, dir, options);
    }
  }
  if (intakeMissing) throw new Error(intakeMissing);
  const secrets = scanSecrets(dir);
  if (secrets.length) throw new Error(`the intake holds what looks like a secret, so nothing was built: ${secrets.slice(0, 5).join(", ")}. Remove it from the evidence files and build again.`);
  if (intakeHook) {
    const checked = intakeHook(dir);
    if (checked?.status === "FAIL") throw new Error(`this template's intake checks failed: ${(checked.issues || []).join(" ")}`);
  }
  const profileFile = path.join(dir, "profile.json");
  if (!fs.existsSync(profileFile)) throw new Error(`no profile.json in ${dir}. Supply profile.json and one <group>.json per metric group, or a pack.json to stamp. Run with --groups to list the files.`);
  // A worked example says so in profile.json ("synthetic": true); its pack stays labelled synthetic.
  const { packId, gitSha, liveSha, device, profileId, openP0, synthetic, syntheticExample, ...profile } = readJson(profileFile);
  const metrics = {}, artifacts = [], notes = [];
  // Evidence files first, so group files and receipts can cite them by id.
  for (const [kind, folder] of Object.entries(FOLDER)) {
    const sub = path.join(dir, folder);
    if (!fs.existsSync(sub) || !fs.statSync(sub).isDirectory()) continue;
    for (const name of fs.readdirSync(sub).sort()) {
      const file = path.join(sub, name);
      if (!fs.statSync(file).isFile() || name.startsWith(".")) continue;
      const id = name.replace(/\.[^.]+$/, "");
      if (artifacts.some((a) => a.id === id)) throw new Error(`two evidence files share the id ${id}. Give each file a different name.`);
      artifacts.push({ id, kind, path: `${folder}/${name}`, body: fs.readFileSync(file) });
    }
  }
  const has = (id) => artifacts.some((a) => a.id === id);
  const extraFields = fs.existsSync(path.join(dir, "artifacts.json")) ? readJson(path.join(dir, "artifacts.json")) : [];
  if (!Array.isArray(extraFields)) throw new Error("artifacts.json must be a list of { id, ...fields }");
  for (const extra of extraFields) {
    const target = artifacts.find((a) => a.id === extra?.id);
    if (!target) throw new Error(`artifacts.json names ${extra?.id}, but no evidence file has that id.`);
    const { id, kind, path: _p, body, sha256, ...fields } = extra;
    Object.assign(target, fields);
  }
  for (const [group, uses] of groupPlan()) {
    const kinds = [...new Set(uses.map((u) => u.kind))];
    const main = path.join(dir, `${group}.json`);
    if (!fs.existsSync(main)) continue;
    const body = readJson(main);
    if (body.artifact !== undefined && !has(body.artifact)) throw new Error(`${group}.json names artifact ${body.artifact}, but no evidence file has that id. Put it under captures/, traces/, static/ or config/.`);
    for (const id of Object.values(body.artifactsByLine || {})) if (!has(id)) throw new Error(`${group}.json names artifact ${id} in artifactsByLine, but no evidence file has that id.`);
    let artifact = body.artifact;
    if (artifact === undefined) {
      // A group file holds numbers someone wrote down; it is static evidence. A line that needs a capture or a trace
      // reads U until the group names a real file from captures/ or traces/ in "artifact" (or "artifactsByLine").
      artifact = `art-${group}`;
      if (has(artifact)) throw new Error(`${group}.json would become artifact ${artifact}, which an evidence file already uses. Name it in "artifact" instead.`);
      // Group files go to their own folder in the pack, so they never overwrite an evidence file of the same name.
      artifacts.push({ id: artifact, kind: "static", path: `groups/${group}.json`, body: fs.readFileSync(main) });
      const needs = kinds.filter((k) => k !== "static");
      if (needs.length) notes.push(`${group}.json names no evidence file, so its ${needs.join(" and ")} lines read U. Add the ${needs.join(" or ")} file under ${needs.map((k) => FOLDER[k] + "/").join(" or ")} and name it in "artifact".`);
    }
    metrics[group] = { ...body, artifact };
    for (const kind of kinds.slice(1)) {
      const extra = path.join(dir, `${group}.${kind}.json`);
      if (!fs.existsSync(extra)) continue;
      const extraId = `art-${group}-${kind}`;
      artifacts.push({ id: extraId, kind, path: `groups/${group}.${kind}.json`, body: fs.readFileSync(extra) });
      metrics[group].artifactsByLine = { ...(metrics[group].artifactsByLine || {}), ...Object.fromEntries(uses.filter((u) => u.kind === kind).map((u) => [u.line, extraId])) };
    }
  }
  const optional = (name) => (fs.existsSync(path.join(dir, name)) ? readJson(path.join(dir, name)) : undefined);
  const receipts = optional("case-receipts.json"), judgements = optional("judgements.json"), populations = optional("populations.json");
  const artifactFields = Object.fromEntries((LENS.rubric.lines || []).flatMap((l) => (l.receipts || []).map((r) => [r.name, Object.entries(r.fields || {}).filter(([, t]) => String(t).startsWith("artifact:")).map(([f]) => f)])));
  for (const [rule, rows] of Object.entries(receipts || {})) for (const row of Array.isArray(rows) ? rows : []) {
    for (const field of ["artifact", ...(artifactFields[rule] || [])]) {
      if (row?.[field] !== undefined && !has(row[field])) throw new Error(`case-receipts.json: the ${rule} row ${row.id ?? ""} cites ${row[field]} in "${field}", but no evidence file has that id.`);
    }
  }
  for (const [line, j] of Object.entries(judgements || {})) for (const id of j?.evidenceIds || []) {
    if (!has(id)) throw new Error(`judgements.json: ${line} cites ${id}, but no evidence file has that id.`);
  }
  if (!Object.keys(metrics).length && !judgements) throw new Error(`no metric group files in ${dir}. Run with --groups to list the files this template reads.`);
  for (const note of notes) process.stderr.write(`build-pack: note: ${note}\n`);
  return {
    packId: options.packId || packId || `${LENS.rubric.id}-intake`,
    status: "VALID",
    synthetic: synthetic === true || syntheticExample === true,
    gitSha: options.gitSha || gitSha,
    liveSha: options.liveSha || liveSha,
    profile: { ...profile, ...(profileId ? { profileId } : {}), ...(device ? { device } : {}) },
    artifacts,
    metrics,
    ...(receipts ? { receipts } : {}),
    ...(judgements ? { judgements } : {}),
    ...(populations ? { populations } : {}),
    ...(openP0 !== undefined ? { openP0 } : {}),
  };
}

function main(args) {
  if (args.includes("--groups")) {
    // Everything an intake folder needs, read from this template's own lens: each file, the fields its lines read,
    // the population field every group must carry, the profile keys, receipts, judged lines and artifact fields.
    const specs = [...Object.values(LENS.lines), ...Object.values(LENS.checks || {})];
    const text = (spec) => JSON.stringify([spec.conds || [], spec.miss || ""]);
    const fieldsOf = (group) => [...new Set(specs.flatMap((spec) => [...text(spec).matchAll(new RegExp(`(?<![A-Za-z0-9_.])${group}\\.([A-Za-z0-9_.]+)`, "g"))].map((m) => m[1])))].sort();
    const rows = [...groupPlan()].flatMap(([group, uses]) => [...new Set(uses.map((u) => u.kind))].map((kind, i) => ({
      file: i ? `${group}.${kind}.json` : `${group}.json`, kind, lines: uses.filter((u) => u.kind === kind).map((u) => u.line),
      ...(i ? { note: `second evidence file for the lines above; its numbers stay in ${group}.json` } : {
        fields: fieldsOf(group),
        population: (LENS.rubric.sampleFields?.[group] || ["measuredCases"]).map((f) => `${f}: ${f === "measuredCases" ? "the number of real observations behind these numbers (1 or more); without it every line reading this group is U" : "the observed rows as a list, or their count where the lens counts them; an empty list or zero is U"}`),
      }),
    })));
    const receiptText = JSON.stringify((LENS.rubric.lines || []).map((l) => (l.receipts || []).map((r) => [r.tests, r.matchRate, r.spread, r.population, r.axes, r.members])));
    const profileKeys = [...new Set([...specs.flatMap((spec) => [...text(spec).matchAll(/P\.([A-Za-z0-9_.]+)/g)].map((m) => m[1])),
      ...[...receiptText.matchAll(/profile\.([A-Za-z0-9_.]+)/g)].map((m) => m[1]).filter((k) => !k.startsWith("cases."))])].sort();
    const receipts = (LENS.rubric.lines || []).flatMap((l) => (l.receipts || []).map((r) => ({ name: r.name, line: l.id, fields: r.fields ? Object.keys(r.fields) : undefined, caseList: `profile.cases.${r.name}`, ...(r.inventorySource ? { population: `populations.json: ${r.name} (the reviewed export: source, liveSha, artifact, count)` } : {}) })));
    const judged = Object.entries(LENS.lines).filter(([, v]) => v.kind === "judged").map(([id]) => id);
    // Sort profile keys by what the sample pack holds there: lists say what is in scope (devices, viewports, states),
    // numbers and words are thresholds, objects are settings. Without a sample pack every key is listed as a threshold.
    let sampleProfile = {};
    try { sampleProfile = JSON.parse(fs.readFileSync(fileURLToPath(new URL("../fixtures/good-pack.json", import.meta.url)), "utf8")).profile || {}; } catch {}
    const valueAt = (k) => k.split(".").reduce((o, part) => (o == null ? undefined : o[part]), sampleProfile);
    const scope = profileKeys.filter((k) => Array.isArray(valueAt(k)));
    const settings = profileKeys.filter((k) => valueAt(k) && typeof valueAt(k) === "object" && !Array.isArray(valueAt(k)));
    const thresholds = profileKeys.filter((k) => !scope.includes(k) && !settings.includes(k));
    console.log(JSON.stringify({
      templateId: LENS.rubric.id,
      profile: { file: "profile.json", required: ["gitSha", "liveSha", ...(LENS.rubric.receiptPolicy === "build-scope-line-v1" ? ["scope", ...(LENS.rubric.receiptFields || [])] : [])], thresholds, ...(scope.length ? { scope } : {}), ...(settings.length ? { settings } : {}), note: "A threshold you leave out makes its line read U. It is never filled with a default. For a build with no live deployment, use its commit for both ids and say so in a note field. Set \"synthetic\": true only for a worked example." },
      groups: rows,
      ...(Object.values(LENS.lines).some((l) => l.rowBinding) ? { rowBindings: { note: "rows of these groups must carry the profile keys named here, with the values the owner approved", lines: Object.fromEntries(Object.entries(LENS.lines).filter(([, l]) => l.rowBinding).map(([id, l]) => [id, l.rowBinding])) } } : {}),
      ...(LENS.intakeCheck ? { intakeCheck: `${LENS.intakeCheck} runs before every build; its header says what it refuses` } : {}),
      ...(receipts.length ? { caseReceipts: { file: "case-receipts.json", rules: receipts, note: "one row per approved case, matching the case list in profile.json (profile.cases.<name>, each case with an id); each row cites an evidence file id in \"artifact\"" } } : {}),
      ...(receipts.some((r) => r.population) ? { populations: { file: "populations.json", note: "the reviewed intake export for each receipt rule that lists one above" } } : {}),
      ...(judged.length ? { judgements: { file: "judgements.json", lines: judged, shape: "{ level, judge, evidenceIds, note }" } } : {}),
      ...(LENS.rubric.receiptPolicy === "build-scope-line-v1" ? { artifactFields: { file: "artifacts.json", fields: ["id", "lineId", "gitSha", "liveSha", "scope", "source", "context"], contextKeys: LENS.rubric.receiptFields || [] } } : {}),
      evidenceFolders: ["captures/", "traces/", "static/", "config/"],
    }, null, 2));
    return;
  }
  const takes = new Set(["--out", "--pack-id", "--git-sha", "--live-sha"]);
  const intake = args.find((a, i) => !a.startsWith("--") && !takes.has(args[i - 1]));
  if (!intake) {
    console.error("usage: node engine/build-pack.mjs <intake-dir | pack.json> [--out <dir>] [--pack-id <id>] [--git-sha <sha>] [--live-sha <sha>]\n       node engine/build-pack.mjs --groups");
    process.exit(2);
  }
  const value = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
  const pack = buildPack(intake, { packId: value("--pack-id"), gitSha: value("--git-sha"), liveSha: value("--live-sha") });
  const out = value("--out");
  if (!out) { console.log(JSON.stringify({ ...pack, artifacts: pack.artifacts.map(({ body, ...rest }) => rest) }, null, 2)); return; }
  if (!pack.gitSha || !pack.liveSha) throw new Error("the pack needs gitSha and liveSha. Put them in profile.json or pass --git-sha and --live-sha.");
  const gameplay = pack.artifacts.find((a) => a.kind === "trace" || a.kind === "capture");
  if (!gameplay) throw new Error("the producer receipt needs at least one capture or trace file. Put one under captures/ or traces/ in the intake folder (a reference recording, a session log or a tool export from this build), even if no line of this template reads one.");
  const written = writeEvidencePack(out, pack, {
    producer: LENS.rubric.id,
    profileId: pack.profile?.profileId || pack.packId,
    device: pack.profile?.device || "owner-export",
    hook: "owner-supplied-files",
    gameplayArtifact: gameplay.id,
  });
  console.log(JSON.stringify(written, null, 2));
}

const realPath = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && realPath(path.resolve(process.argv[1])) === realPath(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(`build-pack: ${error.message}`); process.exit(1); }
}
```
