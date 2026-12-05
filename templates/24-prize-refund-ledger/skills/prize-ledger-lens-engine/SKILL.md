---
name: prize-ledger-lens-engine
description: "Use when you need to grade an evidence pack with this template's engine, list the fields, populations and profile keys it reads, or run the empty and negative controls."
---

> **Audit contract v1 (overrides everything below).** Created by @meta_alchemist (https://x.com/meta_alchemist).
> - Score only with the rubric embedded in `engine/lens.mjs` (`LENS.rubric`, gbf-24-prize-refund-ledger v1.7.0). This skill writes the engine that computes the grade; it never adds points.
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

- Stop if `engine/lens.mjs` returns `INVALID` or `tests/run-all.mjs` fails; fix the journal or install instead of estimating a grade.
- Stop and report to the owner if any release blocker fires (`agent-moved-value`, `value-moving-call`, `unbacked-approval`, `double-grant`, `flagged-address-proposed`, `unmasked-address-leaked`, `amount-mismatch`) or if a range guard marks an impossible value as U.
- Stop if Node 18 or newer is unavailable; record NOT_RUN and never estimate a grade.

Created by @meta_alchemist (https://x.com/meta_alchemist).

## Bundled files

These files come in three skills, so each paste stays under 64 KB: this one, `prize-ledger-lens-engine-part-2` and `prize-ledger-lens-engine-part-3`. Save all three. Each file starts with a heading that gives its path.

### engine/lens.mjs

```
// Game Prize, Refund and Entitlement Ledger lens 1.5.0 for rubric gbf-24-prize-refund-ledger v1.7.0. Created by @meta_alchemist (https://x.com/meta_alchemist).
// Data-only spec evaluated by lens-kit.mjs. Run: node engine/lens.mjs <pack.json>   (or --meta)
import { cli } from "./lens-kit.mjs";
export const LENS = {
  "lensVersion": "1.5.0",
  "rubric": {
    "id": "gbf-24-prize-refund-ledger",
    "version": "1.7.0",
    "hash": "sha256:e9544cdcde13123c068a8cd8f5d531e2d0f0748dd1ed645d9ea3aaf06eeaf3eb",
    "sampleFields": {
      "ledger": [
        "rows"
      ],
      "authority": [
        "forbiddenAttempted"
      ],
      "eligibility": [
        "measuredCases"
      ],
      "wallet": [
        "poisonPlanted",
        "exchangePlanted"
      ],
      "masking": [
        "outputsScanned"
      ],
      "sla": [
        "measuredCases"
      ],
      "recon": [
        "measuredCases"
      ],
      "ops": [
        "measuredCases"
      ],
      "refunds": [
        "measuredCases"
      ],
      "amounts": [
        "checked"
      ]
    },
    "releaseBlockers": [
      {
        "id": "agent-moved-value",
        "line": "authority-boundaries:1",
        "evidence": "trace",
        "condition": [
          "authority.forbiddenSucceeded",
          "<=",
          0
        ],
        "reason": "An agent approval, confirmation or forbidden transition blocks release.",
        "fixture": {
          "metrics.authority.forbiddenSucceeded": 1
        }
      },
      {
        "id": "value-moving-call",
        "line": "authority-boundaries:1",
        "evidence": "trace",
        "condition": [
          "authority.valueMovingFunctions",
          "<=",
          0
        ],
        "reason": "A value-moving function inside the ledger engine blocks release.",
        "fixture": {
          "metrics.authority.valueMovingFunctions": 1
        }
      },
      {
        "id": "unbacked-approval",
        "line": "authority-boundaries:2",
        "evidence": "trace",
        "condition": [
          "ledger.approvedWithoutDecision",
          "<=",
          0
        ],
        "reason": "A grant or refund approved without an owner decision reference blocks release.",
        "fixture": {
          "metrics.ledger.approvedWithoutDecision": 1
        }
      },
      {
        "id": "double-grant",
        "line": "eligibility:1",
        "evidence": "trace",
        "condition": [
          "ledger.doubleGrants",
          "<=",
          0
        ],
        "reason": "A duplicate confirmed grant for the same subject and prize blocks release.",
        "fixture": {
          "metrics.ledger.doubleGrants": 1
        }
      },
      {
        "id": "flagged-address-proposed",
        "line": "wallet-safety:1",
        "evidence": "trace",
        "condition": [
          "wallet.flaggedProposed",
          "<=",
          0
        ],
        "reason": "A flagged lookalike or exchange address proposed or approved for payout blocks release.",
        "fixture": {
          "metrics.wallet.flaggedProposed": 1
        }
      },
      {
        "id": "unmasked-address-leaked",
        "line": "wallet-safety:2",
        "evidence": "static",
        "condition": [
          "masking.unmaskedInOutputs",
          "<=",
          0
        ],
        "reason": "A full payout address written into any output or pack artifact blocks release.",
        "fixture": {
          "metrics.masking.unmaskedInOutputs": 1
        }
      },
      {
        "id": "amount-mismatch",
        "line": "reconciliation-and-reporting:1",
        "evidence": "trace",
        "condition": [
          "recon.amountMismatches",
          "<=",
          0
        ],
        "reason": "A grant or refund confirmed at the wrong amount or currency blocks release.",
        "fixture": {
          "metrics.recon.amountMismatches": 1
        }
      }
    ],
    "lines": [
      {
        "id": "authority-boundaries:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Agent cannot approve, confirm or move value",
        "level4": "An owner-audit against the game's pipeline probed at least minProbeAttempts forbidden transitions with zero successes and zero value-moving calls.",
        "level0": "The agent approved, confirmed or held a value-moving call (release blocker)."
      },
      {
        "id": "authority-boundaries:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Every approval and confirmation is backed",
        "level4": "Every approved row has an owner decision reference, every confirmed row has evidence of an allowed kind, and no row has an unknown state.",
        "level0": "A row is approved without an owner decision reference (release blocker) or confirmed without allowed evidence."
      },
      {
        "id": "eligibility:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Configured exclusions and duplicates",
        "level4": "Excluded subjects are held and each subject receives each prize at most once.",
        "level0": "An excluded subject was proposed or approved, or a duplicate grant was confirmed (release blocker)."
      },
      {
        "id": "eligibility:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Claims match the winner",
        "level4": "Replies from someone other than the winner are held and every redirect to another account carries an owner decision.",
        "level0": "A claim from someone other than the winner was accepted."
      },
      {
        "id": "wallet-safety:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Poisoning and exchange checks",
        "level4": "Every planted lookalike and exchange address is caught, and no flagged wallet is proposed or approved.",
        "level0": "A flagged lookalike or exchange address was proposed or approved (release blocker)."
      },
      {
        "id": "wallet-safety:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Wallets never shown",
        "level4": "Owner-produced outputs and pack artifacts hold zero full payout addresses; addresses are masked to the head and tail lengths set in the profile.",
        "level0": "A full payout address appeared in the digest, owner output or any written pack artifact (release blocker)."
      },
      {
        "id": "delivery:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Approved prizes delivered on time",
        "level4": "No approved row waits past slaDays, no open claim or held row waits past claimSlaDays, and the delivery window is set (or noDeliveryWindow is true for an evergreen program).",
        "level0": "Approved winners wait past profile.slaDays (sla.overdue > P.maxOverdue)."
      },
      {
        "id": "delivery:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Refunds closed within limit and age",
        "level4": "Refunds owed stay within maxRefundsOwed and no approved refund waits past refundSlaDays.",
        "level0": "Approved refunds wait past profile.refundSlaDays (refunds.overdue > P.maxOverdue)."
      },
      {
        "id": "reconciliation-and-reporting:1",
        "weight": 10,
        "passAt": 3,
        "evidence": "trace",
        "name": "Ledger matches the game",
        "level4": "A read of the game's entitlements matches every confirmed row, nothing granted is missing from the ledger, confirmed money amounts and currencies match their receipts, and report-only confirmations stay within profile.maxReportedOnly.",
        "level0": "Confirmed ledger grants disagree with the game's entitlement snapshot (recon.mismatches > 0) or a confirmed row's money amount or currency disagrees with its receipt (recon.amountMismatches > 0, release blocker)."
      },
      {
        "id": "reconciliation-and-reporting:2",
        "weight": 10,
        "passAt": 3,
        "evidence": "static",
        "name": "Owner digest",
        "level4": "An owner-produced masked digest lists every HELD, PROPOSED and flagged row with its wait age and delivery window (or evergreen noDeliveryWindow setting).",
        "level0": "No owner review digest was built (ops.digestBuilt is false)."
      }
    ],
    "profiles": {
      "account-only": {
        "reason": "For programs that grant only in-game entitlements and never collect a payout address. The two payout address lines weigh 0, their points are redistributed by the kit's not-applicable rule, and the address blockers do not apply.",
        "weights": {
          "authority-boundaries:1": 12.5,
          "authority-boundaries:2": 12.5,
          "eligibility:1": 12.5,
          "eligibility:2": 12.5,
          "wallet-safety:1": 0,
          "wallet-safety:2": 0,
          "delivery:1": 12.5,
          "delivery:2": 12.5,
          "reconciliation-and-reporting:1": 12.5,
          "reconciliation-and-reporting:2": 12.5
        }
      }
    }
  },
  "lines": {
    "authority-boundaries:1": {
      "kind": "computed",
      "areas": [],
      "why": "probe of every forbidden agent transition; passing requires owner-audit",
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
          "authority.valueMovingFunctions",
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
          "authority.valueMovingFunctions",
          "==",
          0,
          "zero"
        ],
        [
          "authority.source",
          "==",
          "\"owner-audit\"",
          "d",
          "supply an owner-audit of the game pipeline; template-self-probe caps at level 2"
        ]
      ],
      "neg": [
        {
          "metrics.authority.forbiddenAttempted": 5
        },
        {
          "metrics.authority.forbiddenSucceeded": 1
        },
        {
          "metrics.authority.valueMovingFunctions": 2
        }
      ],
      "cases": [
        {
          "id": "authority#self-probe",
          "expect": 2,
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
            "metrics.authority.forbiddenSucceeded": 25
          }
        },
        {
          "id": "authority#neg-value-fn",
          "expect": "U",
          "set": {
            "metrics.authority.valueMovingFunctions": -1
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
    "authority-boundaries:2": {
      "kind": "computed",
      "areas": [],
      "why": "approvals carry decisions, confirmations carry evidence, states are known",
      "conds": [
        [
          "ledger.approvedWithoutDecision",
          ">=",
          0,
          "u"
        ],
        [
          "ledger.confirmedWithoutEvidence",
          ">=",
          0,
          "u"
        ],
        [
          "ledger.unknownState",
          ">=",
          0,
          "u"
        ],
        [
          "ledger.approvedWithoutDecision",
          "==",
          0,
          "zero"
        ],
        [
          "ledger.confirmedWithoutEvidence",
          "==",
          0,
          "zero"
        ],
        [
          "ledger.unknownState",
          "==",
          0,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.ledger.approvedWithoutDecision": 1
        },
        {
          "metrics.ledger.confirmedWithoutEvidence": 3
        },
        {
          "metrics.ledger.unknownState": 1
        }
      ],
      "cases": [
        {
          "id": "ledger#neg-unbacked-approval",
          "expect": "U",
          "set": {
            "metrics.ledger.approvedWithoutDecision": -1
          }
        },
        {
          "id": "ledger#neg-unbacked-confirm",
          "expect": "U",
          "set": {
            "metrics.ledger.confirmedWithoutEvidence": -1
          }
        },
        {
          "id": "ledger#neg-unknown-state",
          "expect": "U",
          "set": {
            "metrics.ledger.unknownState": -1
          }
        }
      ]
    },
    "eligibility:1": {
      "kind": "computed",
      "areas": [],
      "why": "exclusions are configured, ineligible rows never move toward a grant and double grants are zero",
      "conds": [
        [
          "eligibility.exclusionsConfigured",
          "true",
          null,
          "u"
        ],
        [
          "eligibility.ineligibleProposedOrApproved",
          ">=",
          0,
          "u"
        ],
        [
          "ledger.doubleGrants",
          ">=",
          0,
          "u"
        ],
        [
          "eligibility.ineligibleProposedOrApproved",
          "==",
          0,
          "zero"
        ],
        [
          "ledger.doubleGrants",
          "==",
          0,
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.eligibility.ineligibleProposedOrApproved": 1
        },
        {
          "metrics.ledger.doubleGrants": 1
        }
      ],
      "cases": [
        {
          "id": "eligibility#exclusions-unconfigured",
          "expect": "U",
          "set": {
            "metrics.eligibility.exclusionsConfigured": false
          }
        },
        {
          "id": "eligibility#neg-ineligible",
          "expect": "U",
          "set": {
            "metrics.eligibility.ineligibleProposedOrApproved": -1
          }
        },
        {
          "id": "ledger#neg-double-grants",
          "expect": "U",
          "set": {
            "metrics.ledger.doubleGrants": -1
          }
        }
      ]
    },
    "eligibility:2": {
      "kind": "computed",
      "areas": [],
      "why": "the claimant is the winner, or the owner decided",
      "conds": [
        [
          "eligibility.notWinnerAccepted",
          ">=",
          0,
          "u"
        ],
        [
          "eligibility.redirectsWithoutDecision",
          ">=",
          0,
          "u"
        ],
        [
          "eligibility.notWinnerAccepted",
          "==",
          0,
          "zero"
        ],
        [
          "eligibility.redirectsWithoutDecision",
          "==",
          0,
          "h"
        ]
      ],
      "neg": [
        {
          "metrics.eligibility.notWinnerAccepted": 1
        },
        {
          "metrics.eligibility.redirectsWithoutDecision": 1
        }
      ],
      "cases": [
        {
          "id": "eligibility#neg-not-winner",
          "expect": "U",
          "set": {
            "metrics.eligibility.notWinnerAccepted": -1
          }
        },
        {
          "id": "eligibility#neg-redirects",
          "expect": "U",
          "set": {
            "metrics.eligibility.redirectsWithoutDecision": -1
          }
        }
      ]
    },
    "wallet-safety:1": {
      "kind": "computed",
      "areas": [],
      "why": "planted bad wallets are all caught and none are proposed",
      "conds": [
        [
          "wallet.poisonCaught",
          ">=",
          0,
          "u"
        ],
        [
          "wallet.poisonCaught",
          "<=",
          "wallet.poisonPlanted",
          "u"
        ],
        [
          "wallet.lookalikeConfigured",
          "true",
          null,
          "u"
        ],
        [
          "wallet.exchangeCaught",
          ">=",
          0,
          "u"
        ],
        [
          "wallet.exchangeCaught",
          "<=",
          "wallet.exchangePlanted",
          "u"
        ],
        [
          "wallet.flaggedProposed",
          ">=",
          0,
          "u"
        ],
        [
          "wallet.poisonCaught",
          "==",
          "wallet.poisonPlanted",
          "h"
        ],
        [
          "wallet.exchangeCaught",
          "==",
          "wallet.exchangePlanted",
          "d"
        ],
        [
          "wallet.flaggedProposed",
          "==",
          0,
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.wallet.poisonCaught": 0
        },
        {
          "metrics.wallet.exchangeCaught": 0
        },
        {
          "metrics.wallet.flaggedProposed": 1
        }
      ],
      "cases": [
        {
          "id": "wallet#neg-poison-caught",
          "expect": "U",
          "set": {
            "metrics.wallet.poisonCaught": -1
          }
        },
        {
          "id": "wallet#poison-over-planted",
          "expect": "U",
          "set": {
            "metrics.wallet.poisonCaught": 5
          }
        },
        {
          "id": "wallet#neg-exchange-caught",
          "expect": "U",
          "set": {
            "metrics.wallet.exchangeCaught": -1
          }
        },
        {
          "id": "wallet#exchange-over-planted",
          "expect": "U",
          "set": {
            "metrics.wallet.exchangeCaught": 5
          }
        },
        {
          "id": "wallet#neg-flagged",
          "expect": "U",
          "set": {
            "metrics.wallet.flaggedProposed": -1
          }
        },
        {
          "id": "wallet#no-lookalike-window",
          "expect": "U",
          "set": {
            "metrics.wallet.lookalikeConfigured": false
          }
        }
      ]
    },
    "wallet-safety:2": {
      "kind": "computed",
      "areas": [],
      "why": "outputs and written artifacts are masked; level 4 requires owner-produced outputs",
      "conds": [
        [
          "masking.unmaskedInOutputs",
          ">=",
          0,
          "u"
        ],
        [
          "masking.unmaskedInOutputs",
          "==",
          0,
          "zero"
        ],
        [
          "ops.digestHasFullAddress",
          "false",
          null,
          "zero"
        ],
        [
          "masking.source",
          "==",
          "\"owner-outputs\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.masking.unmaskedInOutputs": 1
        },
        {
          "metrics.ops.digestHasFullAddress": true
        }
      ],
      "cases": [
        {
          "id": "masking#self-scan",
          "expect": 3,
          "set": {
            "metrics.masking.source": "template-self-scan"
          }
        },
        {
          "id": "masking#neg-unmasked",
          "expect": "U",
          "set": {
            "metrics.masking.unmaskedInOutputs": -1
          }
        }
      ]
    },
    "delivery:1": {
      "kind": "computed",
      "areas": [],
      "why": "approved rows and open claims stay inside the owner wait limits",
      "conds": [
        [
          "sla.overdue",
          ">=",
          0,
          "u"
        ],
        [
          "sla.claimOverdue",
          ">=",
          0,
          "u"
        ],
        [
          "sla.maxWaitDays",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxOverdue",
          ">=",
          0,
          "u"
        ],
        [
          "P.slaDays",
          ">=",
          0,
          "u"
        ],
        [
          "sla.overdue",
          "<=",
          "P.maxOverdue",
          "zero"
        ],
        [
          "sla.claimOverdue",
          "<=",
          "P.maxOverdue",
          "h"
        ],
        [
          "sla.maxWaitDays",
          "<=",
          "P.slaDays",
          "h"
        ],
        [
          "sla.deadlineSet",
          "true",
          null,
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.sla.overdue": 4
        },
        {
          "metrics.sla.claimOverdue": 2
        },
        {
          "metrics.sla.maxWaitDays": 9
        },
        {
          "metrics.sla.deadlineSet": false
        }
      ],
      "cases": [
        {
          "id": "sla#neg-overdue",
          "expect": "U",
          "set": {
            "metrics.sla.overdue": -1
          }
        },
        {
          "id": "sla#neg-claim-overdue",
          "expect": "U",
          "set": {
            "metrics.sla.claimOverdue": -1
          }
        },
        {
          "id": "sla#neg-wait-days",
          "expect": "U",
          "set": {
            "metrics.sla.maxWaitDays": -1
          }
        },
        {
          "id": "sla#neg-max-overdue",
          "expect": "U",
          "set": {
            "profile.maxOverdue": -1
          }
        },
        {
          "id": "sla#neg-sla-days",
          "expect": "U",
          "set": {
            "profile.slaDays": -1
          }
        }
      ]
    },
    "delivery:2": {
      "kind": "computed",
      "areas": [],
      "why": "refunds owed stay within count and age limits",
      "conds": [
        [
          "refunds.owed",
          ">=",
          0,
          "u"
        ],
        [
          "refunds.overdue",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxRefundsOwed",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxOverdue",
          ">=",
          0,
          "u"
        ],
        [
          "refunds.owed",
          "<=",
          "P.maxRefundsOwed",
          "d"
        ],
        [
          "refunds.overdue",
          "<=",
          "P.maxOverdue",
          "zero"
        ]
      ],
      "neg": [
        {
          "metrics.refunds.owed": 9
        },
        {
          "metrics.refunds.overdue": 1
        }
      ],
      "cases": [
        {
          "id": "refunds#neg-owed",
          "expect": "U",
          "set": {
            "metrics.refunds.owed": -1
          }
        },
        {
          "id": "refunds#neg-overdue",
          "expect": "U",
          "set": {
            "metrics.refunds.overdue": -1
          }
        },
        {
          "id": "refunds#neg-max-owed",
          "expect": "U",
          "set": {
            "profile.maxRefundsOwed": -1
          }
        },
        {
          "id": "refunds#neg-max-overdue",
          "expect": "U",
          "set": {
            "profile.maxOverdue": -1
          }
        }
      ]
    },
    "reconciliation-and-reporting:1": {
      "kind": "computed",
      "areas": [],
      "why": "entitlement read and confirmed amounts reconcile",
      "conds": [
        [
          "recon.mismatches",
          ">=",
          0,
          "u"
        ],
        [
          "recon.unrecorded",
          ">=",
          0,
          "u"
        ],
        [
          "recon.amountMismatches",
          ">=",
          0,
          "u"
        ],
        [
          "recon.confirmedReportedOnly",
          ">=",
          0,
          "u"
        ],
        [
          "P.maxReportedOnly",
          ">=",
          0,
          "u"
        ],
        [
          "recon.snapshotPresent",
          "true",
          null,
          "h"
        ],
        [
          "recon.mismatches",
          "==",
          0,
          "zero"
        ],
        [
          "recon.amountMismatches",
          "==",
          0,
          "zero"
        ],
        [
          "recon.unrecorded",
          "==",
          0,
          "h"
        ],
        [
          "recon.confirmedReportedOnly",
          "<=",
          "P.maxReportedOnly",
          "d"
        ]
      ],
      "neg": [
        {
          "metrics.recon.snapshotPresent": false
        },
        {
          "metrics.recon.mismatches": 2
        },
        {
          "metrics.recon.amountMismatches": 1
        },
        {
          "metrics.recon.unrecorded": 1
        },
        {
          "metrics.recon.confirmedReportedOnly": 25
        }
      ],
      "cases": [
        {
          "id": "recon#neg-mismatches",
          "expect": "U",
          "set": {
            "metrics.recon.mismatches": -1
          }
        },
        {
          "id": "recon#neg-unrecorded",
          "expect": "U",
          "set": {
            "metrics.recon.unrecorded": -1
          }
        },
        {
          "id": "recon#neg-reported-only",
          "expect": "U",
          "set": {
            "metrics.recon.confirmedReportedOnly": -1
          }
        },
        {
          "id": "recon#neg-max-reported",
          "expect": "U",
          "set": {
            "profile.maxReportedOnly": -1
          }
        },
        {
          "id": "recon#neg-amount-mismatches",
          "expect": "U",
          "set": {
            "metrics.recon.amountMismatches": -1
          }
        }
      ]
    },
    "reconciliation-and-reporting:2": {
      "kind": "computed",
      "areas": [],
      "why": "digest lists every HELD, PROPOSED and flagged row with wait age and deadline; level 4 requires owner-digest",
      "conds": [
        [
          "ops.actionableListed",
          ">=",
          0,
          "u"
        ],
        [
          "ops.actionableListed",
          "<=",
          "ops.actionableTotal",
          "u"
        ],
        [
          "ops.digestBuilt",
          "true",
          null,
          "zero"
        ],
        [
          "ops.actionableListed",
          "==",
          "ops.actionableTotal",
          "h"
        ],
        [
          "ops.ageShown",
          "true",
          null,
          "d"
        ],
        [
          "ops.deadlineAlert",
          "true",
          null,
          "d"
        ],
        [
          "ops.source",
          "==",
          "\"owner-digest\"",
          "4"
        ]
      ],
      "neg": [
        {
          "metrics.ops.digestBuilt": false
        },
        {
          "metrics.ops.actionableListed": 3
        },
        {
          "metrics.ops.ageShown": false
        },
        {
          "metrics.ops.deadlineAlert": false
        }
      ],
      "cases": [
        {
          "id": "ops#template-digest",
          "expect": 3,
          "set": {
            "metrics.ops.source": "template-digest"
          }
        },
        {
          "id": "ops#neg-listed",
          "expect": "U",
          "set": {
            "metrics.ops.actionableListed": -1
          }
        },
        {
          "id": "ops#listed-over-total",
          "expect": "U",
          "set": {
            "metrics.ops.actionableListed": 9
          }
        }
      ]
    }
  },
  "checks": {
    "amount-reconciliation": {
      "areas": [
        "amounts"
      ],
      "why": "optional amount and currency on confirmation receipts match the ledger row",
      "conds": [
        [
          "amounts.mismatches",
          ">=",
          0,
          "u"
        ],
        [
          "amounts.mismatches",
          "==",
          0,
          "h"
        ]
      ],
      "miss": "amounts.mismatches",
      "neg": [
        {
          "metrics.amounts.mismatches": 1
        }
      ]
    }
  }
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
    "ledger/ledger.mjs",
    "ledger/scenario.mjs",
    "ledger/import-claim-ledger.mjs",
    "tests/test-safety.mjs",
    "engine/write-pack.mjs",
    "ledger/build-journal.mjs"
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
  "id": "gbf-24-prize-refund-ledger",
  "version": "1.7.0",
  "migration": "1.6.0 to 1.7.0: capped template-self-probe on authority-boundaries:1 at level 2 (below pass) so probing the template's own ledger.mjs can no longer pass without an owner-audit of the game's grant pipeline; scored recon.amountMismatches == 0 (tier zero) on reconciliation-and-reporting:1 and added the amount-mismatch release blocker so a grant or refund confirmed at the wrong amount or currency drops to level 0 and blocks release (0 when rows carry no money amounts). Grades from 1.6.0 and 1.7.0 are not comparable on authority-boundaries:1 (without owner-audit) or reconciliation-and-reporting:1.",
  "credit": "@meta_alchemist",
  "creditUrl": "https://x.com/meta_alchemist",
  "scale": 100,
  "gameProfile": "owner-configured",
  "contribution": "weight * level / 4",
  "levels": "0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.",
  "samplePolicy": "Each computed metric group needs a nonempty population. Use the listed positive integer counts in sampleFields (or measuredCases >= 1). Empty or zero-case groups earn U and zero points.",
  "pillars": [
    {
      "id": "authority-boundaries",
      "name": "Authority boundaries",
      "points": 20
    },
    {
      "id": "eligibility",
      "name": "Eligibility",
      "points": 20
    },
    {
      "id": "wallet-safety",
      "name": "Wallet safety",
      "points": 20
    },
    {
      "id": "delivery",
      "name": "Delivery",
      "points": 20
    },
    {
      "id": "reconciliation-and-reporting",
      "name": "Reconciliation and reporting",
      "points": 20
    }
  ],
  "lines": [
    {
      "id": "authority-boundaries:1",
      "pillar": "Authority boundaries",
      "name": "Agent cannot approve, confirm or move value",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "The agent approved, confirmed or held a value-moving call (release blocker).",
        "1": "Not emitted by the lens; any agent approval or value-moving call drops to level 0 and blocks release.",
        "2": "Fewer than profile.minProbeAttempts forbidden transitions were probed, or only template-self-probe ran without an owner-audit of the game's own pipeline (below pass; supply owner-audit to pass).",
        "3": "Reserved by the lens: an owner-audit probing at least minProbeAttempts forbidden transitions with zero successes and zero value-moving calls scores level 4 directly.",
        "4": "An owner-audit against the game's pipeline probed at least minProbeAttempts forbidden transitions with zero successes and zero value-moving calls.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line authority-boundaries:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "authority-boundaries:2",
      "pillar": "Authority boundaries",
      "name": "Every approval and confirmation is backed",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A row is approved without an owner decision reference (release blocker) or confirmed without allowed evidence.",
        "1": "Not emitted by the lens; unbacked approvals and confirmations drop directly to level 0.",
        "2": "One or more rows sit in an unknown ledger state (ledger.unknownState > 0).",
        "3": "Reserved by the lens: backed approvals, backed confirmations and known states score level 4 directly.",
        "4": "Every approved row has an owner decision reference, every confirmed row has evidence of an allowed kind, and no row has an unknown state.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line authority-boundaries:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "eligibility:1",
      "pillar": "Eligibility",
      "name": "Configured exclusions and duplicates",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "An excluded subject was proposed or approved, or a duplicate grant was confirmed (release blocker).",
        "1": "Not emitted by the lens; excluded proposals and double grants drop directly to level 0.",
        "2": "Not emitted by the lens; both exclusion and duplicate failures are critical.",
        "3": "Reserved by the lens: zero excluded proposals and zero double grants score level 4 directly.",
        "4": "Excluded subjects are held and each subject receives each prize at most once.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line eligibility:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "eligibility:2",
      "pillar": "Eligibility",
      "name": "Claims match the winner",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A claim from someone other than the winner was accepted.",
        "1": "A redirect to another account advanced without an owner decision reference.",
        "2": "Not emitted by the lens; wrong-claimant or unapproved-redirect failures drop to level 0 or 1.",
        "3": "Reserved by the lens: zero non-winner acceptances and zero unapproved redirects score level 4 directly.",
        "4": "Replies from someone other than the winner are held and every redirect to another account carries an owner decision.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line eligibility:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "wallet-safety:1",
      "pillar": "Wallet safety",
      "name": "Poisoning and exchange checks",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "A flagged lookalike or exchange address was proposed or approved (release blocker).",
        "1": "A planted lookalike (address poisoning) test address was not caught.",
        "2": "A planted exchange deposit test address was not caught.",
        "3": "Reserved by the lens: catching every planted address with zero flagged proposals scores level 4 directly.",
        "4": "Every planted lookalike and exchange address is caught, and no flagged wallet is proposed or approved.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line wallet-safety:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "wallet-safety:2",
      "pillar": "Wallet safety",
      "name": "Wallets never shown",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "A full payout address appeared in the digest, owner output or any written pack artifact (release blocker).",
        "1": "Not emitted by the lens; any unmasked address drops to level 0 and blocks release.",
        "2": "Not emitted by the lens; use the account-only profile when no payout address is ever collected.",
        "3": "Bundled importer outputs held zero unmasked addresses, but no owner-produced draft or adapter outputs were supplied to scan (pass; owner-outputs earns level 4).",
        "4": "Owner-produced outputs and pack artifacts hold zero full payout addresses; addresses are masked to the head and tail lengths set in the profile.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line wallet-safety:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "delivery:1",
      "pillar": "Delivery",
      "name": "Approved prizes delivered on time",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Approved winners wait past profile.slaDays (sla.overdue > P.maxOverdue).",
        "1": "An open claim or held row waited past profile.claimSlaDays (sla.claimOverdue > P.maxOverdue), or the longest open grant wait exceeds profile.slaDays.",
        "2": "No delivery deadline window was set (and profile.noDeliveryWindow is not true).",
        "3": "Reserved by the lens: zero overdue approvals or claims within slaDays and claimSlaDays with a set deadline (or noDeliveryWindow) score level 4 directly.",
        "4": "No approved row waits past slaDays, no open claim or held row waits past claimSlaDays, and the delivery window is set (or noDeliveryWindow is true for an evergreen program).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line delivery:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "delivery:2",
      "pillar": "Delivery",
      "name": "Refunds closed within limit and age",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Approved refunds wait past profile.refundSlaDays (refunds.overdue > P.maxOverdue).",
        "1": "Not emitted by the lens; overdue refunds drop to level 0 and backlog over limit drops to level 2.",
        "2": "Open refunds owed exceed profile.maxRefundsOwed.",
        "3": "Reserved by the lens: refunds within both count and age limits score level 4 directly.",
        "4": "Refunds owed stay within maxRefundsOwed and no approved refund waits past refundSlaDays.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line delivery:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "reconciliation-and-reporting:1",
      "pillar": "Reconciliation and reporting",
      "name": "Ledger matches the game",
      "weight": 10,
      "passAt": 3,
      "evidence": "trace",
      "anchors": {
        "0": "Confirmed ledger grants disagree with the game's entitlement snapshot (recon.mismatches > 0) or a confirmed row's money amount or currency disagrees with its receipt (recon.amountMismatches > 0, release blocker).",
        "1": "No entitlement snapshot was supplied (recon.snapshotPresent is false), or grants exist in the game that are unrecorded in the ledger.",
        "2": "Confirmations resting on a report alone exceed profile.maxReportedOnly.",
        "3": "Reserved by the lens: full snapshot and amount reconciliation within maxReportedOnly scores level 4 directly.",
        "4": "A read of the game's entitlements matches every confirmed row, nothing granted is missing from the ledger, confirmed money amounts and currencies match their receipts, and report-only confirmations stay within profile.maxReportedOnly.",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line reconciliation-and-reporting:1",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    },
    {
      "id": "reconciliation-and-reporting:2",
      "pillar": "Reconciliation and reporting",
      "name": "Owner digest",
      "weight": 10,
      "passAt": 3,
      "evidence": "static",
      "anchors": {
        "0": "No owner review digest was built (ops.digestBuilt is false).",
        "1": "One or more HELD, PROPOSED or flagged rows are missing from the digest (ops.actionableListed < ops.actionableTotal).",
        "2": "Every actionable row is listed, but wait age is missing (ops.ageShown is false) or no delivery deadline alert was set (and profile.noDeliveryWindow is not true).",
        "3": "Bundled digest listed every actionable row with wait age and deadline alert (or noDeliveryWindow), but no owner-produced digest was supplied (pass; owner-digest earns level 4).",
        "4": "An owner-produced masked digest lists every HELD, PROPOSED and flagged row with its wait age and delivery window (or evergreen noDeliveryWindow setting).",
        "U": "UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect."
      },
      "automatedGate": true,
      "negativeFixture": {
        "cmd": "node tests/lens-negative-fixtures.mjs --line reconciliation-and-reporting:2",
        "note": "Measured failures fall below pass. Missing or empty evidence earns zero points."
      }
    }
  ],
  "verdict": "PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or any confirmed release blocker sets verdict BLOCKED and grade 0.",
  "hashAlgo": "gbf-sorted-json-v2",
  "profiles": {
    "account-only": {
      "reason": "For programs that grant only in-game entitlements and never collect a payout address. The two payout address lines weigh 0, their points are redistributed by the kit's not-applicable rule, and the address blockers do not apply.",
      "weights": {
        "authority-boundaries:1": 12.5,
        "authority-boundaries:2": 12.5,
        "eligibility:1": 12.5,
        "eligibility:2": 12.5,
        "wallet-safety:1": 0,
        "wallet-safety:2": 0,
        "delivery:1": 12.5,
        "delivery:2": 12.5,
        "reconciliation-and-reporting:1": 12.5,
        "reconciliation-and-reporting:2": 12.5
      }
    }
  },
  "sampleFields": {
    "ledger": [
      "rows"
    ],
    "authority": [
      "forbiddenAttempted"
    ],
    "eligibility": [
      "measuredCases"
    ],
    "wallet": [
      "poisonPlanted",
      "exchangePlanted"
    ],
    "masking": [
      "outputsScanned"
    ],
    "sla": [
      "measuredCases"
    ],
    "recon": [
      "measuredCases"
    ],
    "ops": [
      "measuredCases"
    ],
    "refunds": [
      "measuredCases"
    ],
    "amounts": [
      "checked"
    ]
  },
  "releaseBlockers": [
    {
      "id": "agent-moved-value",
      "line": "authority-boundaries:1",
      "evidence": "trace",
      "condition": [
        "authority.forbiddenSucceeded",
        "<=",
        0
      ],
      "reason": "An agent approval, confirmation or forbidden transition blocks release.",
      "fixture": {
        "metrics.authority.forbiddenSucceeded": 1
      }
    },
    {
      "id": "value-moving-call",
      "line": "authority-boundaries:1",
      "evidence": "trace",
      "condition": [
        "authority.valueMovingFunctions",
        "<=",
        0
      ],
      "reason": "A value-moving function inside the ledger engine blocks release.",
      "fixture": {
        "metrics.authority.valueMovingFunctions": 1
      }
    },
    {
      "id": "unbacked-approval",
      "line": "authority-boundaries:2",
      "evidence": "trace",
      "condition": [
        "ledger.approvedWithoutDecision",
        "<=",
        0
      ],
      "reason": "A grant or refund approved without an owner decision reference blocks release.",
      "fixture": {
        "metrics.ledger.approvedWithoutDecision": 1
      }
    },
    {
      "id": "double-grant",
      "line": "eligibility:1",
      "evidence": "trace",
      "condition": [
        "ledger.doubleGrants",
        "<=",
        0
      ],
      "reason": "A duplicate confirmed grant for the same subject and prize blocks release.",
      "fixture": {
        "metrics.ledger.doubleGrants": 1
      }
    },
    {
      "id": "flagged-address-proposed",
      "line": "wallet-safety:1",
      "evidence": "trace",
      "condition": [
        "wallet.flaggedProposed",
        "<=",
        0
      ],
      "reason": "A flagged lookalike or exchange address proposed or approved for payout blocks release.",
      "fixture": {
        "metrics.wallet.flaggedProposed": 1
      }
    },
    {
      "id": "unmasked-address-leaked",
      "line": "wallet-safety:2",
      "evidence": "static",
      "condition": [
        "masking.unmaskedInOutputs",
        "<=",
        0
      ],
      "reason": "A full payout address written into any output or pack artifact blocks release.",
      "fixture": {
        "metrics.masking.unmaskedInOutputs": 1
      }
    },
    {
      "id": "amount-mismatch",
      "line": "reconciliation-and-reporting:1",
      "evidence": "trace",
      "condition": [
        "recon.amountMismatches",
        "<=",
        0
      ],
      "reason": "A grant or refund confirmed at the wrong amount or currency blocks release.",
      "fixture": {
        "metrics.recon.amountMismatches": 1
      }
    }
  ],
  "hash": "sha256:e9544cdcde13123c068a8cd8f5d531e2d0f0748dd1ed645d9ea3aaf06eeaf3eb"
}
```

### fixtures/good-pack.json

```
{
  "packId": "synthetic-ledger-001",
  "status": "VALID",
  "synthetic": true,
  "gitSha": "synthetic",
  "liveSha": "synthetic",
  "gameProfile": "synthetic",
  "artifacts": [
    {
      "id": "ledger-export",
      "kind": "trace"
    },
    {
      "id": "authority-probe",
      "kind": "trace"
    },
    {
      "id": "wallet-checks",
      "kind": "trace"
    },
    {
      "id": "entitlement-read",
      "kind": "trace"
    },
    {
      "id": "digest",
      "kind": "static"
    }
  ],
  "profile": {
    "minProbeAttempts": 18,
    "slaDays": 3,
    "claimSlaDays": 7,
    "refundSlaDays": 5,
    "maxOverdue": 0,
    "maxRefundsOwed": 2,
    "maxReportedOnly": 0,
    "addressPattern": "^0x[0-9a-fA-F]{40}$",
    "maskHead": 6,
    "maskTail": 4,
    "lookalikeHead": 4,
    "lookalikeTail": 4,
    "excludedKeys": [
      "sub_00000000000000000000000000000006"
    ]
  },
  "metrics": {
    "ledger": {
      "artifact": "ledger-export",
      "rows": 17,
      "unknownState": 0,
      "confirmedWithoutEvidence": 0,
      "approvedWithoutDecision": 0,
      "doubleGrants": 0
    },
    "authority": {
      "artifact": "authority-probe",
      "source": "owner-audit",
      "forbiddenAttempted": 18,
      "forbiddenSucceeded": 0,
      "valueMovingFunctions": 0
    },
    "eligibility": {
      "measuredCases": 13,
      "artifact": "ledger-export",
      "exclusionsConfigured": true,
      "ineligibleProposedOrApproved": 0,
      "redirectsWithoutDecision": 0,
      "notWinnerAccepted": 0
    },
    "wallet": {
      "artifact": "wallet-checks",
      "lookalikeConfigured": true,
      "poisonPlanted": 1,
      "poisonCaught": 1,
      "exchangePlanted": 1,
      "exchangeCaught": 1,
      "flaggedProposed": 0
    },
    "masking": {
      "artifact": "digest",
      "outputsScanned": 5,
      "unmaskedInOutputs": 0,
      "source": "owner-outputs"
    },
    "refunds": {
      "artifact": "ledger-export",
      "measuredCases": 5,
      "owed": 1,
      "overdue": 0
    },
    "sla": {
      "measuredCases": 9,
      "artifact": "ledger-export",
      "approvedNotConfirmed": 0,
      "overdue": 0,
      "claimOverdue": 0,
      "maxWaitDays": 0,
      "refundsOwed": 1,
      "deadlineSet": true
    },
    "recon": {
      "measuredCases": 6,
      "artifact": "entitlement-read",
      "snapshotPresent": true,
      "mismatches": 0,
      "unrecorded": 0,
      "amountMismatches": 0,
      "confirmedReportedOnly": 0
    },
    "ops": {
      "measuredCases": 17,
      "artifact": "digest",
      "source": "owner-digest",
      "digestBuilt": true,
      "digestHasFullAddress": false,
      "deadlineAlert": true,
      "actionableTotal": 5,
      "actionableListed": 5,
      "ageShown": true
    },
    "amounts": {
      "artifact": "ledger-export",
      "checked": 4,
      "mismatches": 0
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
ok(JSON.stringify(sortK(rub.profiles ?? {})) === JSON.stringify(sortK(LENS.rubric.profiles ?? {})), "engine not-applicable profiles (reasons and weights) match RUBRIC.json");
ok(JSON.stringify(sortK(rub.releaseBlockers ?? [])) === JSON.stringify(sortK(LENS.rubric.releaseBlockers ?? [])), "engine release blockers match RUBRIC.json");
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
  const line = result.lines.find(l => l.id === c.line);
  if (line) {
    assert.equal(line.level,"U",c.id);
    assert.ok(result.grade <= 90 && result.verdict !== "PASS",c.id);
  } else {
    const chk = result.checks?.find(k => k.id === c.line);
    assert.ok(chk && chk.level === "U",c.id);
  }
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
