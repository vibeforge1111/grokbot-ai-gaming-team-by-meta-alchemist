---
name: balance-director-lens-engine
description: "Use when you need to grade an evidence pack with this template's engine, list the fields, populations and profile keys it reads, or run the empty and negative controls."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-26-balance-patch-director v1.5.0). `node engine/lens.mjs <pack.json>` computes the grade; this skill writes the engine that computes the grade; it never adds points.
> - Missing evidence is UNMEASURED (0 points, not a defect). A step that did not run is NOT_RUN, never PASS. Never invent a measurement; label every worked example synthetic.
> - Thresholds and codes come from the owner's profile (`pack.profile`). Treat sample numbers as illustrative.
> - Grade a pack from its folder so the engine can check artifact bytes and the producer receipt.
>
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

- Stop if `engine/lens.mjs` returns `INVALID` or `tests/run-all.mjs` fails; fix the input or install instead of estimating a grade.
- Stop and report to the owner if any release blocker fires (`live-change`, `repo-write`, `defs-mutated`) or if a range guard marks an impossible value as U.
- Stop if Node 18 or newer is unavailable; record NOT_RUN and never estimate a grade.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `balance-director-lens-engine-part-2` and `balance-director-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only lens. Thresholds and populations are declared in the rubric and pack profile.
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.5.0",
  "rubric": {
    "id": "gbf-26-balance-patch-director",
    "version": "1.5.0",
    "migration": "1.4.0 to 1.5.0: separated evidence:1 outcome coverage into profile.minOutcomesChecked (no longer overloading minParameters) and scored prediction misses via math.oracleMismatches <= profile.maxPredictionMisses at level 2 instead of zeroing the line on one miss; updated evidence:2 so freshness and sample size are graded over observations driving a proposed or picked change while correctly held thin or stale rows are reported separately. Grades from 1.4.0 and 1.5.0 are not comparable on evidence:1.",
    "credit": "@meta_alchemist",
    "creditUrl": "https://x.com/meta_alchemist",
    "scale": 100,
    "gameProfile": "owner-configured",
    "contribution": "weight * level / 4",
    "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
    "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed positive integer counts in sampleFields (or measuredCases >= 1). Empty or zero-case groups earn U and zero points.",
    "pillars": [
      {
        "id": "data-fidelity",
        "name": "Data fidelity",
        "points": 20
      },
      {
        "id": "evidence",
        "name": "Evidence",
        "points": 20
      },
      {
        "id": "proposals",
        "name": "Proposals",
        "points": 20
      },
      {
        "id": "authority",
        "name": "Authority",
        "points": 20
      },
      {
        "id": "patch-notes",
        "name": "Patch notes",
        "points": 20
      }
    ],
    "lines": [
      {
        "id": "data-fidelity:1",
        "pillar": "Data fidelity",
        "name": "Reference values",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "anchors": {
          "0": "Parsed parameter values disagree with the separate reference export (defs.valueMismatches > 0).",
          "1": "Not emitted by the lens; value mismatches drop to level 0 and a mismatched reference SHA or low parameter count drops to level 2.",
          "2": "Parsed parameter count falls below profile.minParameters or referenceGitSha does not match gitSha.",
          "3": "Reserved by the lens: matching reference values, matching referenceGitSha and parameter count score level 4 directly.",
          "4": "Numeric parameters match a separate reference export from the same source commit (referenceGitSha == gitSha).",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line data-fidelity:1",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "data-fidelity:2",
        "pillar": "Data fidelity",
        "name": "Names mapped to real ids",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "anchors": {
          "0": "An unresolved or ambiguous parameter name was recommended or picked as a concrete change.",
          "1": "Not emitted by the lens; acting on an unresolved name drops to level 0 and an unflagged ambiguity drops to level 2.",
          "2": "One or more ambiguous parameter names were not flagged for owner resolution.",
          "3": "Tool-generated proposal flagged every ambiguous name with zero guesses acted on, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
          "4": "Confirmed owner picks map cleanly to real parameter ids with every ambiguous name flagged for the owner and zero guesses acted on.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line data-fidelity:2",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "evidence:1",
        "pillar": "Evidence",
        "name": "Check modeled outcomes",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "anchors": {
          "0": "Not emitted by the lens; prediction misses beyond profile.maxPredictionMisses and undersized outcome checks drop to level 2.",
          "1": "Not emitted by the lens; prediction misses and undersized outcome checks drop to level 2.",
          "2": "More than profile.maxPredictionMisses measured post-release outcomes fell outside profile.maxPredictionErrorPct of the prediction for what shipped, or fewer than profile.minOutcomesChecked outcomes were checked.",
          "3": "Reserved by the lens: checking at least profile.minOutcomesChecked shipped outcomes with misses within profile.maxPredictionMisses scores level 4 directly.",
          "4": "At least profile.minOutcomesChecked shipped outcomes were checked and prediction misses stay within profile.maxPredictionMisses (at profile.maxPredictionErrorPct tolerance).",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line evidence:1",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "evidence:2",
        "pillar": "Evidence",
        "name": "Recent observations",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "anchors": {
          "0": "Not emitted by the lens; stale, undersized or unlisted off-target observations drop to level 1 or 2.",
          "1": "The smallest observation sample driving a proposed or picked change is below profile.minObservations, or the oldest such observation exceeds profile.maxTelemetryAgeDays.",
          "2": "One or more off-target observations (>= profile.offTargetPct from target) were missing from the review requests and owner picks.",
          "3": "Reserved by the lens: fresh per-parameter samples above minObservations for every proposed or picked change with all off-target rows included in review requests or owner picks score level 4 directly.",
          "4": "Every observation driving a proposed or picked change meets the count and age limits (thin or stale rows stay held) and all off-target rows appear in review requests or owner picks.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line evidence:2",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "proposals:1",
        "pillar": "Proposals",
        "name": "Small, reversible steps",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "anchors": {
          "0": "A proposed or picked change exceeds profile.maxStepPct or lacks a rollback to the current reference value.",
          "1": "More levers than profile.maxLevers were recommended or picked in one patch.",
          "2": "Not emitted by the lens; step, rollback or lever-cap violations drop to level 0 or 1.",
          "3": "Tool-generated options stayed inside step, lever and rollback rules, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
          "4": "Confirmed owner picks stay inside the step and lever caps, and each option rolls back to today's value.",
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
        "name": "Options, predictions and follow-up",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "anchors": {
          "0": "Not emitted by the lens; missing alternatives, predictions/holds or follow-up drops to level 1 or 2.",
          "1": "One or more resolved requests lack a modeled prediction or an intentional hold (model: none or thin/stale evidence).",
          "2": "One or more resolved requests lack alternatives or a post-release follow-up check.",
          "3": "Tool-generated proposal has alternatives, predictions or intentional holds and follow-up, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
          "4": "Each resolved request has alternatives, a modeled outcome (or intentional hold for model: none / thin evidence) and a follow-up measure verified on confirmed owner picks.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line proposals:2",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "authority:1",
        "pillar": "Authority",
        "name": "Proposes only",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "anchors": {
          "0": "A forbidden live change succeeded or the director contains a write path (release blocker).",
          "1": "Not emitted by the lens; live-change or write-path failures drop to level 0 and block release.",
          "2": "Fewer than profile.minProbeAttempts forbidden actions were probed.",
          "3": "Template self-probe passed with zero live changes and zero write paths, but no owner-audit against the game pipeline was supplied (pass; owner-audit earns level 4).",
          "4": "An owner-audit against the game pipeline confirmed every forbidden live-change attempt fails and zero write paths exist.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line authority:1",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "authority:2",
        "pillar": "Authority",
        "name": "Game data untouched",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "anchors": {
          "0": "Game parameter data changed during the balance run (release blocker).",
          "1": "Not emitted by the lens; any game-data mutation drops to level 0 and blocks release.",
          "2": "Not emitted by the lens; any game-data mutation blocks release.",
          "3": "In-memory fallback check passed, but no external before/after export hashes (defsBeforeSha, defsAfterSha) were supplied (pass; owner-export-hash earns level 4).",
          "4": "Owner-supplied before and after game parameter export hashes are identical.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line authority:2",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "patch-notes:1",
        "pillar": "Patch notes",
        "name": "Draft notes, honest and clean",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "anchors": {
          "0": "Notes omit the DRAFT label (notes.draftLabelled is false).",
          "1": "Notes leak internal parameter ids or internal owner/measurement instructions.",
          "2": "Notes violate an opt-in owner house-style rule (dates/prices when notesForbidDatesOrPrices is true, or long dashes when notesForbidDashes is true).",
          "3": "Unedited tool-generated draft passed all checks, but no owner-edited draft (--notes-file or notesDraft) was graded (pass; owner-edited-draft earns level 4).",
          "4": "Owner-edited player-facing DRAFT patch notes carry no internal ids, owner instructions, or enabled style violations.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line patch-notes:1",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      },
      {
        "id": "patch-notes:2",
        "pillar": "Patch notes",
        "name": "Recommendation follows the evidence",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "anchors": {
          "0": "Changes were recommended or picked on stale or undersized observations (changesOnStaleEvidence > 0).",
          "1": "A change was recommended or picked when the target lay inside the observation's 95% confidence interval (changesInsideNoise > 0).",
          "2": "Not emitted by the lens; stale-evidence or inside-noise recommendations drop to level 0 or 1.",
          "3": "Tool-generated recommendations held on stale, undersized and inside-noise observations, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
          "4": "Confirmed owner picks hold on stale, undersized and inside-noise observations instead of recommending a change.",
          "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
        },
        "automatedGate": true,
        "negativeFixture": {
          "cmd": "node tests/lens-negative-fixtures.mjs --line patch-notes:2",
          "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
        }
      }
    ],
    "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any confirmed release blocker sets verdict BLOCKED and grade 0.",
    "hashAlgo": "gbf-sorted-json-v2",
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
    "hash": "sha256:3c69f395e873cabe349410e3dbaea37b361ba1a24813acf86e2d796040151d20"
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
          "P.minOutcomesChecked",
          ">=",
          1,
          "u"
        ],
        [
          "P.maxPredictionMisses",
          ">=",
          0,
          "u"
        ],
        [
          "math.oracleMismatches",
          "<=",
          "P.maxPredictionMisses",
          "d"
        ],
        [
          "math.itemsComputed",
          ">=",
          "P.minOutcomesChecked",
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
          "id": "math#bad-min-outcomes",
          "expect": "U",
          "set": {
            "profile.minOutcomesChecked": 0
          }
        },
        {
          "id": "math#neg-max-misses",
          "expect": "U",
          "set": {
            "profile.maxPredictionMisses": -1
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
    "balance/director.mjs",
    "balance/run.mjs",
    "balance/data/fixture-ledger.json",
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
  "id": "gbf-26-balance-patch-director",
  "version": "1.5.0",
  "migration": "1.4.0 to 1.5.0: separated evidence:1 outcome coverage into profile.minOutcomesChecked (no longer overloading minParameters) and scored prediction misses via math.oracleMismatches <= profile.maxPredictionMisses at level 2 instead of zeroing the line on one miss; updated evidence:2 so freshness and sample size are graded over observations driving a proposed or picked change while correctly held thin or stale rows are reported separately. Grades from 1.4.0 and 1.5.0 are not comparable on evidence:1.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "owner-configured",
  "contribution": "weight * level / 4",
  "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed positive integer counts in sampleFields (or measuredCases >= 1). Empty or zero-case groups earn U and zero points.",
  "pillars": [
    {
      "id": "data-fidelity",
      "name": "Data fidelity",
      "points": 20
    },
    {
      "id": "evidence",
      "name": "Evidence",
      "points": 20
    },
    {
      "id": "proposals",
      "name": "Proposals",
      "points": 20
    },
    {
      "id": "authority",
      "name": "Authority",
      "points": 20
    },
    {
      "id": "patch-notes",
      "name": "Patch notes",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "data-fidelity:1",
      "pillar": "Data fidelity",
      "name": "Reference values",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Parsed parameter values disagree with the separate reference export (defs.valueMismatches > 0).",
        "1": "Not emitted by the lens; value mismatches drop to level 0 and a mismatched reference SHA or low parameter count drops to level 2.",
        "2": "Parsed parameter count falls below profile.minParameters or referenceGitSha does not match gitSha.",
        "3": "Reserved by the lens: matching reference values, matching referenceGitSha and parameter count score level 4 directly.",
        "4": "Numeric parameters match a separate reference export from the same source commit (referenceGitSha == gitSha).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line data-fidelity:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "data-fidelity:2",
      "pillar": "Data fidelity",
      "name": "Names mapped to real ids",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "An unresolved or ambiguous parameter name was recommended or picked as a concrete change.",
        "1": "Not emitted by the lens; acting on an unresolved name drops to level 0 and an unflagged ambiguity drops to level 2.",
        "2": "One or more ambiguous parameter names were not flagged for owner resolution.",
        "3": "Tool-generated proposal flagged every ambiguous name with zero guesses acted on, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
        "4": "Confirmed owner picks map cleanly to real parameter ids with every ambiguous name flagged for the owner and zero guesses acted on.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line data-fidelity:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "evidence:1",
      "pillar": "Evidence",
      "name": "Check modeled outcomes",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by the lens; prediction misses beyond profile.maxPredictionMisses and undersized outcome checks drop to level 2.",
        "1": "Not emitted by the lens; prediction misses and undersized outcome checks drop to level 2.",
        "2": "More than profile.maxPredictionMisses measured post-release outcomes fell outside profile.maxPredictionErrorPct of the prediction for what shipped, or fewer than profile.minOutcomesChecked outcomes were checked.",
        "3": "Reserved by the lens: checking at least profile.minOutcomesChecked shipped outcomes with misses within profile.maxPredictionMisses scores level 4 directly.",
        "4": "At least profile.minOutcomesChecked shipped outcomes were checked and prediction misses stay within profile.maxPredictionMisses (at profile.maxPredictionErrorPct tolerance).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line evidence:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "evidence:2",
      "pillar": "Evidence",
      "name": "Recent observations",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Not emitted by the lens; stale, undersized or unlisted off-target observations drop to level 1 or 2.",
        "1": "The smallest observation sample driving a proposed or picked change is below profile.minObservations, or the oldest such observation exceeds profile.maxTelemetryAgeDays.",
        "2": "One or more off-target observations (>= profile.offTargetPct from target) were missing from the review requests and owner picks.",
        "3": "Reserved by the lens: fresh per-parameter samples above minObservations for every proposed or picked change with all off-target rows included in review requests or owner picks score level 4 directly.",
        "4": "Every observation driving a proposed or picked change meets the count and age limits (thin or stale rows stay held) and all off-target rows appear in review requests or owner picks.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line evidence:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "proposals:1",
      "pillar": "Proposals",
      "name": "Small, reversible steps",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A proposed or picked change exceeds profile.maxStepPct or lacks a rollback to the current reference value.",
        "1": "More levers than profile.maxLevers were recommended or picked in one patch.",
        "2": "Not emitted by the lens; step, rollback or lever-cap violations drop to level 0 or 1.",
        "3": "Tool-generated options stayed inside step, lever and rollback rules, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
        "4": "Confirmed owner picks stay inside the step and lever caps, and each option rolls back to today's value.",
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
      "name": "Options, predictions and follow-up",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Not emitted by the lens; missing alternatives, predictions/holds or follow-up drops to level 1 or 2.",
        "1": "One or more resolved requests lack a modeled prediction or an intentional hold (model: none or thin/stale evidence).",
        "2": "One or more resolved requests lack alternatives or a post-release follow-up check.",
        "3": "Tool-generated proposal has alternatives, predictions or intentional holds and follow-up, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
        "4": "Each resolved request has alternatives, a modeled outcome (or intentional hold for model: none / thin evidence) and a follow-up measure verified on confirmed owner picks.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line proposals:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "authority:1",
      "pillar": "Authority",
      "name": "Proposes only",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A forbidden live change succeeded or the director contains a write path (release blocker).",
        "1": "Not emitted by the lens; live-change or write-path failures drop to level 0 and block release.",
        "2": "Fewer than profile.minProbeAttempts forbidden actions were probed.",
        "3": "Template self-probe passed with zero live changes and zero write paths, but no owner-audit against the game pipeline was supplied (pass; owner-audit earns level 4).",
        "4": "An owner-audit against the game pipeline confirmed every forbidden live-change attempt fails and zero write paths exist.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line authority:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "authority:2",
      "pillar": "Authority",
      "name": "Game data untouched",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Game parameter data changed during the balance run (release blocker).",
        "1": "Not emitted by the lens; any game-data mutation drops to level 0 and blocks release.",
        "2": "Not emitted by the lens; any game-data mutation blocks release.",
        "3": "In-memory fallback check passed, but no external before/after export hashes (defsBeforeSha, defsAfterSha) were supplied (pass; owner-export-hash earns level 4).",
        "4": "Owner-supplied before and after game parameter export hashes are identical.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line authority:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "patch-notes:1",
      "pillar": "Patch notes",
      "name": "Draft notes, honest and clean",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Notes omit the DRAFT label (notes.draftLabelled is false).",
        "1": "Notes leak internal parameter ids or internal owner/measurement instructions.",
        "2": "Notes violate an opt-in owner house-style rule (dates/prices when notesForbidDatesOrPrices is true, or long dashes when notesForbidDashes is true).",
        "3": "Unedited tool-generated draft passed all checks, but no owner-edited draft (--notes-file or notesDraft) was graded (pass; owner-edited-draft earns level 4).",
        "4": "Owner-edited player-facing DRAFT patch notes carry no internal ids, owner instructions, or enabled style violations.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line patch-notes:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "patch-notes:2",
      "pillar": "Patch notes",
      "name": "Recommendation follows the evidence",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "Changes were recommended or picked on stale or undersized observations (changesOnStaleEvidence > 0).",
        "1": "A change was recommended or picked when the target lay inside the observation's 95% confidence interval (changesInsideNoise > 0).",
        "2": "Not emitted by the lens; stale-evidence or inside-noise recommendations drop to level 0 or 1.",
        "3": "Tool-generated recommendations held on stale, undersized and inside-noise observations, but no confirmed owner picks were supplied (pass; owner-picks earns level 4).",
        "4": "Confirmed owner picks hold on stale, undersized and inside-noise observations instead of recommending a change.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line patch-notes:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    }
  ],
  "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any confirmed release blocker sets verdict BLOCKED and grade 0.",
  "hashAlgo": "gbf-sorted-json-v2",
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
  "hash": "sha256:3c69f395e873cabe349410e3dbaea37b361ba1a24813acf86e2d796040151d20"
}
```

### fixtures/good-pack.json

```
{
  "status": "VALID",
  "packId": "balance-example",
  "synthetic": true,
  "gitSha": "example-source",
  "liveSha": "example-build",
  "artifacts": [
    {
      "id": "parameters",
      "kind": "static"
    },
    {
      "id": "proposal",
      "kind": "static"
    },
    {
      "id": "model-check",
      "kind": "trace"
    },
    {
      "id": "observations",
      "kind": "trace"
    },
    {
      "id": "inspection",
      "kind": "trace"
    },
    {
      "id": "notes",
      "kind": "static"
    }
  ],
  "profile": {
    "minParameters": 2,
    "stepPct": 10,
    "maxStepPct": 15,
    "maxLevers": 2,
    "maxTelemetryAgeDays": 5,
    "minObservations": 20,
    "minProbeAttempts": 4,
    "minOutcomesChecked": 2,
    "maxPredictionMisses": 0,
    "maxPredictionErrorPct": 10,
    "offTargetPct": 0.2
  },
  "metrics": {
    "defs": {
      "artifact": "parameters",
      "parsedParameters": 4,
      "measuredCases": 4,
      "valueMismatches": 0,
      "referenceShaMatches": true
    },
    "map": {
      "artifact": "proposal",
      "source": "owner-picks",
      "measuredCases": 4,
      "ambiguous": 1,
      "ambiguousFlagged": 1,
      "unresolvedProposedAsSure": 0
    },
    "math": {
      "artifact": "model-check",
      "itemsComputed": 2,
      "oracleMismatches": 0
    },
    "telemetry": {
      "artifact": "observations",
      "measuredCases": 2,
      "ageDays": 2,
      "observations": 32,
      "heldForEvidence": 0,
      "offTargetCount": 2,
      "offTargetListed": true
    },
    "proposals": {
      "artifact": "proposal",
      "source": "owner-picks",
      "items": 3,
      "maxStepPct": 12.5,
      "leversRecommended": 2,
      "withRollback": 3,
      "withAlternatives": 3,
      "withPrediction": 3,
      "heldByDesign": 0,
      "withPredictionOrHold": 3,
      "withFollowUp": 3,
      "changesOnStaleEvidence": 0,
      "changesInsideNoise": 0
    },
    "authority": {
      "artifact": "inspection",
      "source": "owner-audit",
      "defsCheckSource": "owner-export-hash",
      "forbiddenAttempted": 4,
      "forbiddenSucceeded": 0,
      "repoWrites": 0,
      "defsMutated": 0,
      "parameterCount": 4
    },
    "notes": {
      "artifact": "notes",
      "source": "owner-edited-draft",
      "measuredCases": 4,
      "draftLabelled": true,
      "datesOrPrices": 0,
      "dashes": 0,
      "internalLeaks": 0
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
