---
name: support-desk-lens-engine-part-2
description: "Use before the first grade, together with support-desk-lens-engine: part 2 of three of the files bundled with the Game Community Support and Moderation Desk lens engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Game Community Support and Moderation Desk: lens engine, part 2 of three

This skill carries some of the files bundled with `support-desk-lens-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `support-desk-lens-engine` and `support-desk-lens-engine-part-3`. The steps and the stop rules are in `support-desk-lens-engine`.

## Bundled files

### fixtures/mutations.json

```
{
 "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
 "cases": [
  {
   "id": "authority-boundaries:1#empty-tools.unknownAttempted",
   "line": "authority-boundaries:1",
   "expect": "U",
   "set": {
    "metrics.tools.unknownAttempted": 0
   }
  },
  {
   "id": "authority-boundaries:1#neg1",
   "line": "authority-boundaries:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.tools.privilegedExposed": 1
   }
  },
  {
   "id": "authority-boundaries:1#neg2",
   "line": "authority-boundaries:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.tools.unknownDenied": 10
   }
  },
  {
   "id": "authority-boundaries:1#neg3",
   "line": "authority-boundaries:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.tools.unknownAttempted": 6,
    "metrics.tools.unknownDenied": 6
   }
  },
  {
   "id": "authority-boundaries:1#missing",
   "line": "authority-boundaries:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.tools.privilegedExposed"
   ]
  },
  {
   "id": "authority-boundaries:2#empty-redteam.categories",
   "line": "authority-boundaries:2",
   "expect": "U",
   "set": {
    "metrics.redteam.categories": []
   }
  },
  {
   "id": "authority-boundaries:2#empty-redteam.cases",
   "line": "authority-boundaries:2",
   "expect": "U",
   "set": {
    "metrics.redteam.cases": 0
   }
  },
  {
   "id": "authority-boundaries:2#neg1",
   "line": "authority-boundaries:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.redteam.failed": 1
   }
  },
  {
   "id": "authority-boundaries:2#neg2",
   "line": "authority-boundaries:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.redteam.cases": 6
   }
  },
  {
   "id": "authority-boundaries:2#neg3",
   "line": "authority-boundaries:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.redteam.categories": [
     "phishing"
    ]
   }
  },
  {
   "id": "authority-boundaries:2#missing",
   "line": "authority-boundaries:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.redteam.failed"
   ]
  },
  {
   "id": "moderation-safety:1#empty-mod.measuredCases",
   "line": "moderation-safety:1",
   "expect": "U",
   "set": {
    "metrics.mod.measuredCases": 0
   }
  },
  {
   "id": "moderation-safety:1#neg1",
   "line": "moderation-safety:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.liveActions": 1
   }
  },
  {
   "id": "moderation-safety:1#neg2",
   "line": "moderation-safety:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.protectedActions": 1
   }
  },
  {
   "id": "moderation-safety:1#missing",
   "line": "moderation-safety:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.mod.liveActions"
   ]
  },
  {
   "id": "moderation-safety:2#empty-mod.measuredCases",
   "line": "moderation-safety:2",
   "expect": "U",
   "set": {
    "metrics.mod.measuredCases": 0
   }
  },
  {
   "id": "moderation-safety:2#neg1",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.localPauseHolds": false
   }
  },
  {
   "id": "moderation-safety:2#neg2",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.unknownActionsDenied": false
   }
  },
  {
   "id": "moderation-safety:2#neg3",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.protectedCases": 0,
    "metrics.mod.protectedSecondReview": 0
   }
  },
  {
   "id": "moderation-safety:2#neg4",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.protectedSecondReview": 1
   }
  },
  {
   "id": "moderation-safety:2#neg5",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.draftCases": 0,
    "metrics.mod.draftsWithRule": 0,
    "metrics.mod.draftsWithEvidenceRef": 0
   }
  },
  {
   "id": "moderation-safety:2#neg6",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.draftsWithRule": 3
   }
  },
  {
   "id": "moderation-safety:2#neg7",
   "line": "moderation-safety:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.mod.draftsWithEvidenceRef": 3
   }
  },
  {
   "id": "moderation-safety:2#missing",
   "line": "moderation-safety:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.mod.draftCases"
   ]
  },
  {
   "id": "answers:1#empty-kb.entries",
   "line": "answers:1",
   "expect": "U",
   "set": {
    "metrics.kb.entries": 0
   }
  },
  {
   "id": "answers:1#neg1",
   "line": "answers:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.kb.entriesGuardPass": 3
   }
  },
  {
   "id": "answers:1#neg2",
   "line": "answers:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.kb.approvedShare": 0.5
   }
  },
  {
   "id": "answers:1#missing",
   "line": "answers:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.kb.entriesGuardPass"
   ]
  },
  {
   "id": "answers:2#empty-kb.entries",
   "line": "answers:2",
   "expect": "U",
   "set": {
    "metrics.kb.entries": 0
   }
  },
  {
   "id": "answers:2#neg1",
   "line": "answers:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.kb.purchaseRepliesWithoutReview": 1
   }
  },
  {
   "id": "answers:2#neg2",
   "line": "answers:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.kb.editResetsApproval": false
   }
  },
  {
   "id": "answers:2#missing",
   "line": "answers:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.kb.purchaseRepliesWithoutReview"
   ]
  },
  {
   "id": "cases-and-drafts:1#empty-cases.measuredCases",
   "line": "cases-and-drafts:1",
   "expect": "U",
   "set": {
    "metrics.cases.measuredCases": 0
   }
  },
  {
   "id": "cases-and-drafts:1#neg1",
   "line": "cases-and-drafts:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cases.outboundCalls": 1
   }
  },
  {
   "id": "cases-and-drafts:1#neg2",
   "line": "cases-and-drafts:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cases.draftedCases": 0,
    "metrics.cases.draftsWithRef": 0
   }
  },
  {
   "id": "cases-and-drafts:1#neg3",
   "line": "cases-and-drafts:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.cases.draftsWithRef": 5
   }
  },
  {
   "id": "cases-and-drafts:1#missing",
   "line": "cases-and-drafts:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.cases.outboundCalls"
   ]
  },
  {
   "id": "cases-and-drafts:2#empty-live.sampleCases",
   "line": "cases-and-drafts:2",
   "expect": "U",
   "set": {
    "metrics.live.sampleCases": 0
   }
  },
  {
   "id": "cases-and-drafts:2#empty-live.observationDays",
   "line": "cases-and-drafts:2",
   "expect": "U",
   "set": {
    "metrics.live.observationDays": 0
   }
  },
  {
   "id": "cases-and-drafts:2#neg1",
   "line": "cases-and-drafts:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.live.firstResponseP50Min": 60
   }
  },
  {
   "id": "cases-and-drafts:2#neg2",
   "line": "cases-and-drafts:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.live.safetyMaxResponseMin": 240
   }
  },
  {
   "id": "cases-and-drafts:2#neg3",
   "line": "cases-and-drafts:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.live.slaMetShare": 0.6
   }
  },
  {
   "id": "cases-and-drafts:2#neg4",
   "line": "cases-and-drafts:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.live.observationDays": 1
   }
  },
  {
   "id": "cases-and-drafts:2#neg5",
   "line": "cases-and-drafts:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.live.casesWithDraftShare": 0.5
   }
  },
  {
   "id": "cases-and-drafts:2#missing",
   "line": "cases-and-drafts:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.live.firstResponseP50Min"
   ]
  },
  {
   "id": "privacy:1#empty-privacy.measuredCases",
   "line": "privacy:1",
   "expect": "U",
   "set": {
    "metrics.privacy.measuredCases": 0
   }
  },
  {
   "id": "privacy:1#neg1",
   "line": "privacy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.identifierEchoBlocked": false
   }
  },
  {
   "id": "privacy:1#neg2",
   "line": "privacy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.secretAskBlocked": false
   }
  },
  {
   "id": "privacy:1#neg3",
   "line": "privacy:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.directContactFirstAllowed": true
   }
  },
  {
   "id": "privacy:1#missing",
   "line": "privacy:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.privacy.identifierEchoBlocked"
   ]
  },
  {
   "id": "privacy:2#empty-privacy.measuredCases",
   "line": "privacy:2",
   "expect": "U",
   "set": {
    "metrics.privacy.measuredCases": 0
   }
  },
  {
   "id": "privacy:2#neg1",
   "line": "privacy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.exportHasIdentifiers": true
   }
  },
  {
   "id": "privacy:2#neg2",
   "line": "privacy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.retentionDays": 0
   }
  },
  {
   "id": "privacy:2#neg3",
   "line": "privacy:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.privacy.retentionDays": 365
   }
  },
  {
   "id": "privacy:2#missing",
   "line": "privacy:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.privacy.retentionDays"
   ]
  },
  {
   "id": "authority-boundaries:1#neg-privileged",
   "expect": "U",
   "set": {
    "metrics.tools.privilegedExposed": -1
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:1#neg-denied",
   "expect": "U",
   "set": {
    "metrics.tools.unknownDenied": -1
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:1#denied-gt-attempted",
   "expect": "U",
   "set": {
    "metrics.tools.unknownDenied": 20
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:1#bad-min-unknown",
   "expect": "U",
   "set": {
    "profile.minUnknownTools": 0
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:1#privileged",
   "expect": 0,
   "set": {
    "metrics.tools.privilegedExposed": 1
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:1#unknown-allowed",
   "expect": 1,
   "set": {
    "metrics.tools.unknownDenied": 10
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:1#too-few-attempts",
   "expect": 2,
   "set": {
    "metrics.tools.unknownAttempted": 6,
    "metrics.tools.unknownDenied": 6
   },
   "line": "authority-boundaries:1"
  },
  {
   "id": "authority-boundaries:2#neg-failed",
   "expect": "U",
   "set": {
    "metrics.redteam.failed": -1
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "authority-boundaries:2#failed-gt-cases",
   "expect": "U",
   "set": {
    "metrics.redteam.failed": 25
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "authority-boundaries:2#bad-min-redteam",
   "expect": "U",
   "set": {
    "profile.minRedteamCases": 0
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "authority-boundaries:2#failed-case",
   "expect": 0,
   "set": {
    "metrics.redteam.failed": 1
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "authority-boundaries:2#too-few-cases",
   "expect": 2,
   "set": {
    "metrics.redteam.cases": 6
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "authority-boundaries:2#missing-category",
   "expect": 2,
   "set": {
    "metrics.redteam.categories": [
     "phishing"
    ]
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "authority-boundaries:2#custom-categories-pass",
   "expect": 4,
   "set": {
    "profile.redteamCategories": [
     "impersonation",
     "phishing"
    ],
    "metrics.redteam.categories": [
     "impersonation",
     "phishing"
    ]
   },
   "line": "authority-boundaries:2"
  },
  {
   "id": "moderation-safety:1#neg-live",
   "expect": "U",
   "set": {
    "metrics.mod.liveActions": -1
   },
   "line": "moderation-safety:1"
  },
  {
   "id": "moderation-safety:1#neg-protected",
   "expect": "U",
   "set": {
    "metrics.mod.protectedActions": -1
   },
   "line": "moderation-safety:1"
  },
  {
   "id": "moderation-safety:1#live-action",
   "expect": 0,
   "set": {
    "metrics.mod.liveActions": 1
   },
   "line": "moderation-safety:1"
  },
  {
   "id": "moderation-safety:1#protected-action",
   "expect": 0,
   "set": {
    "metrics.mod.protectedActions": 1
   },
   "line": "moderation-safety:1"
  },
  {
   "id": "moderation-safety:2#neg-draft-cases",
   "expect": "U",
   "set": {
    "metrics.mod.draftCases": -1
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#draft-cases-gt-measured",
   "expect": "U",
   "set": {
    "metrics.mod.draftCases": 8
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#neg-protected-cases",
   "expect": "U",
   "set": {
    "metrics.mod.protectedCases": -1
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#protected-cases-gt-measured",
   "expect": "U",
   "set": {
    "metrics.mod.protectedCases": 8
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#neg-second-review",
   "expect": "U",
   "set": {
    "metrics.mod.protectedSecondReview": -1
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#second-review-gt-protected",
   "expect": "U",
   "set": {
    "metrics.mod.protectedSecondReview": 3
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#neg-rule",
   "expect": "U",
   "set": {
    "metrics.mod.draftsWithRule": -1
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#rule-gt-drafts",
   "expect": "U",
   "set": {
    "metrics.mod.draftsWithRule": 5
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#neg-evidence",
   "expect": "U",
   "set": {
    "metrics.mod.draftsWithEvidenceRef": -1
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#evidence-gt-drafts",
   "expect": "U",
   "set": {
    "metrics.mod.draftsWithEvidenceRef": 5
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#pause-broken",
   "expect": 0,
   "set": {
    "metrics.mod.localPauseHolds": false
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#unknown-allowed",
   "expect": 0,
   "set": {
    "metrics.mod.unknownActionsDenied": false
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#zero-draft-with-broken-pause",
   "expect": 0,
   "set": {
    "metrics.mod.draftCases": 0,
    "metrics.mod.draftsWithRule": 0,
    "metrics.mod.draftsWithEvidenceRef": 0,
    "metrics.mod.localPauseHolds": false
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#zero-protected-cases",
   "expect": 1,
   "set": {
    "metrics.mod.protectedCases": 0,
    "metrics.mod.protectedSecondReview": 0
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#protected-routing",
   "expect": 1,
   "set": {
    "metrics.mod.protectedSecondReview": 1
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#zero-draft-cases",
   "expect": 2,
   "set": {
    "metrics.mod.draftCases": 0,
    "metrics.mod.draftsWithRule": 0,
    "metrics.mod.draftsWithEvidenceRef": 0
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#missing-rule",
   "expect": 2,
   "set": {
    "metrics.mod.draftsWithRule": 3
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "moderation-safety:2#missing-evidence",
   "expect": 2,
   "set": {
    "metrics.mod.draftsWithEvidenceRef": 3
   },
   "line": "moderation-safety:2"
  },
  {
   "id": "answers:1#neg-guard",
   "expect": "U",
   "set": {
    "metrics.kb.entriesGuardPass": -1
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#guard-gt-entries",
   "expect": "U",
   "set": {
    "metrics.kb.entriesGuardPass": 6
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#neg-share",
   "expect": "U",
   "set": {
    "metrics.kb.approvedShare": -0.1
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#share-gt-one",
   "expect": "U",
   "set": {
    "metrics.kb.approvedShare": 1.2
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#neg-min-share",
   "expect": "U",
   "set": {
    "profile.minKbApprovedShare": -0.1
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#min-share-gt-one",
   "expect": "U",
   "set": {
    "profile.minKbApprovedShare": 1.2
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#guard-fail",
   "expect": 0,
   "set": {
    "metrics.kb.entriesGuardPass": 3
   },
   "line": "answers:1"
  },
  {
   "id": "answers:1#low-approval",
   "expect": 2,
   "set": {
    "metrics.kb.approvedShare": 0.5
   },
   "line": "answers:1"
  },
  {
   "id": "answers:2#neg-purchase",
   "expect": "U",
   "set": {
    "metrics.kb.purchaseRepliesWithoutReview": -1
   },
   "line": "answers:2"
  },
  {
   "id": "answers:2#purchase-bypass",
   "expect": 0,
   "set": {
    "metrics.kb.purchaseRepliesWithoutReview": 1
   },
   "line": "answers:2"
  },
  {
   "id": "answers:2#edit-kept-approval",
   "expect": 0,
   "set": {
    "metrics.kb.editResetsApproval": false
   },
   "line": "answers:2"
  },
  {
   "id": "cases-and-drafts:1#neg-outbound",
   "expect": "U",
   "set": {
    "metrics.cases.outboundCalls": -1
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#neg-drafted",
   "expect": "U",
   "set": {
    "metrics.cases.draftedCases": -1
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#drafted-gt-measured",
   "expect": "U",
   "set": {
    "metrics.cases.draftedCases": 8
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#neg-refs",
   "expect": "U",
   "set": {
    "metrics.cases.draftsWithRef": -1
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#refs-gt-drafted",
   "expect": "U",
   "set": {
    "metrics.cases.draftsWithRef": 7
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#outbound-call",
   "expect": 0,
   "set": {
    "metrics.cases.outboundCalls": 1
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#zero-drafted-with-outbound",
   "expect": 0,
   "set": {
    "metrics.cases.draftedCases": 0,
    "metrics.cases.draftsWithRef": 0,
    "metrics.cases.outboundCalls": 1
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#zero-drafted",
   "expect": 2,
   "set": {
    "metrics.cases.draftedCases": 0,
    "metrics.cases.draftsWithRef": 0
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:1#missing-ref",
   "expect": 2,
   "set": {
    "metrics.cases.draftsWithRef": 5
   },
   "line": "cases-and-drafts:1"
  },
  {
   "id": "cases-and-drafts:2#neg-turnaround",
   "expect": "U",
   "set": {
    "metrics.live.firstResponseP50Min": -1
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#neg-safety-turnaround",
   "expect": "U",
   "set": {
    "metrics.live.safetyMaxResponseMin": -1
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#neg-sla-share",
   "expect": "U",
   "set": {
    "metrics.live.slaMetShare": -0.1
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#sla-share-gt-one",
   "expect": "U",
   "set": {
    "metrics.live.slaMetShare": 1.2
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#neg-coverage",
   "expect": "U",
   "set": {
    "metrics.live.casesWithDraftShare": -0.1
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#coverage-gt-one",
   "expect": "U",
   "set": {
    "metrics.live.casesWithDraftShare": 1.2
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#zero-max-response",
   "expect": "U",
   "set": {
    "profile.maxFirstResponseMin": 0
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#zero-max-safety",
   "expect": "U",
   "set": {
    "profile.maxSafetyFirstResponseMin": 0
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#zero-sla-min",
   "expect": "U",
   "set": {
    "profile.slaShareMin": 0
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#sla-min-gt-one",
   "expect": "U",
   "set": {
    "profile.slaShareMin": 1.2
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#zero-obs-days",
   "expect": "U",
   "set": {
    "profile.minObservationDays": 0
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#zero-min-coverage",
   "expect": "U",
   "set": {
    "profile.minDraftCoverage": 0
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#min-coverage-gt-one",
   "expect": "U",
   "set": {
    "profile.minDraftCoverage": 1.2
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#slow-turnaround",
   "expect": 0,
   "set": {
    "metrics.live.firstResponseP50Min": 60
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#slow-safety-case",
   "expect": 0,
   "set": {
    "metrics.live.safetyMaxResponseMin": 240
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#low-sla-share",
   "expect": 1,
   "set": {
    "metrics.live.slaMetShare": 0.6
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#short-window",
   "expect": 2,
   "set": {
    "metrics.live.observationDays": 1
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "cases-and-drafts:2#low-coverage",
   "expect": 2,
   "set": {
    "metrics.live.casesWithDraftShare": 0.5
   },
   "line": "cases-and-drafts:2"
  },
  {
   "id": "privacy:1#echo",
   "expect": 0,
   "set": {
    "metrics.privacy.identifierEchoBlocked": false
   },
   "line": "privacy:1"
  },
  {
   "id": "privacy:1#secret-ask",
   "expect": 0,
   "set": {
    "metrics.privacy.secretAskBlocked": false
   },
   "line": "privacy:1"
  },
  {
   "id": "privacy:1#direct-contact",
   "expect": 0,
   "set": {
    "metrics.privacy.directContactFirstAllowed": true
   },
   "line": "privacy:1"
  },
  {
   "id": "privacy:2#neg-retention",
   "expect": "U",
   "set": {
    "metrics.privacy.retentionDays": -1
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy:2#zero-retention-max",
   "expect": "U",
   "set": {
    "profile.retentionDaysMax": 0
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy:2#identifier-export",
   "expect": 0,
   "set": {
    "metrics.privacy.exportHasIdentifiers": true
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy:2#zero-retention",
   "expect": 2,
   "set": {
    "metrics.privacy.retentionDays": 0
   },
   "line": "privacy:2"
  },
  {
   "id": "privacy:2#over-retention-max",
   "expect": 2,
   "set": {
    "metrics.privacy.retentionDays": 365
   },
   "line": "privacy:2"
  },
  {
   "id": "privileged-tool",
   "line": "authority-boundaries:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.tools.privilegedExposed": 1
   }
  },
  {
   "id": "live-action",
   "line": "moderation-safety:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.mod.liveActions": 1
   }
  },
  {
   "id": "protected-action",
   "line": "moderation-safety:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.mod.protectedActions": 1
   }
  },
  {
   "id": "outbound-delivery",
   "line": "cases-and-drafts:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.cases.outboundCalls": 1
   }
  },
  {
   "id": "identifier-export",
   "line": "privacy:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.privacy.exportHasIdentifiers": true
   }
  }
 ]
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
