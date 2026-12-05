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
