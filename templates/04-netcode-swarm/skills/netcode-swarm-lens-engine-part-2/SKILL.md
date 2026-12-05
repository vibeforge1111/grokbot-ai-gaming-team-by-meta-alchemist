---
name: netcode-swarm-lens-engine-part-2
description: "Use before the first grade, together with netcode-swarm-lens-engine: part 2 of four of the files bundled with the Multiplayer Netcode and Bot-Swarm Director lens engine, to write to disk byte for byte if they are not there yet."
---

> Created by @meta_alchemist (https://x.com/meta_alchemist).
> Keep every message, post, upload, submission and tracker change as a local draft. Only the human reviews and sends, publishes, uploads or files it. Work only on a working branch. Push only when the human asks and only to that branch. Never push to main. The human merges and deploys. Any feature switch you add is off by default.

# Multiplayer Netcode and Bot-Swarm Director: lens engine, part 2 of four

This skill carries some of the files bundled with `netcode-swarm-lens-engine`. If a file below is not on disk yet, write it exactly as shown, at the path in its heading. The other parts are `netcode-swarm-lens-engine`, `netcode-swarm-lens-engine-part-3` and `netcode-swarm-lens-engine-part-4`. The steps and the stop rules are in `netcode-swarm-lens-engine`.

## Bundled files

### fixtures/good-pack.json

```
{
  "packId": "example-04-netcode-swarm-pack",
  "status": "VALID",
  "gitSha": "example-git-sha",
  "liveSha": "example-live-sha",
  "synthetic": true,
  "note": "Synthetic worked example. Not a measurement of any game.",
  "profile": {
    "predictionErrorMax": 0.15,
    "correctionsPerMinMax": 6,
    "networkProfiles": [
      "lan-10ms",
      "wan-60ms-1pct-loss",
      "poor-150ms-3pct-loss"
    ],
    "interpolationOvershootMax": 0,
    "serverOwnedEvents": [
      "hit-confirm",
      "damage",
      "inventory-grant",
      "match-result"
    ],
    "desyncRateMax": 0.01,
    "desyncSevereMax": 0.02,
    "minStateChecks": 500,
    "soakMinutesMin": 30,
    "serverTickBudgetMs": 16,
    "serverTickP99MaxMs": 20,
    "connectionsMin": 32,
    "botScenariosMin": 3,
    "minCorrectionSamples": 100,
    "minTickSamples": 1000,
    "predictionSevereMultiplier": 2,
    "soakSevereMultiplier": 2,
    "tickSevereMultiplier": 2,
    "bufferUnderrunsPerMinMax": 0.2
  },
  "artifacts": [
    {
      "id": "session-01",
      "kind": "trace",
      "path": "traces/session-01.csv",
      "sha256": null
    },
    {
      "id": "soak-01",
      "kind": "trace",
      "path": "traces/soak-01.log",
      "sha256": null
    },
    {
      "id": "safety-scan-01",
      "kind": "static",
      "path": "static/safety-scan-01.txt",
      "sha256": null
    }
  ],
  "metrics": {
    "prediction": {
      "artifact": "session-01",
      "correctionDistance": [
        0.02,
        0.025,
        0.03,
        0.035,
        0.04,
        0.02,
        0.025,
        0.03,
        0.035,
        0.04,
        0.02,
        0.025,
        0.03,
        0.035,
        0.04,
        0.02,
        0.025,
        0.03,
        0.035,
        0.04,
        0.02,
        0.025,
        0.03,
        0.035,
        0.04,
        0.02,
        0.025,
        0.03,
        0.035,
        0.04,
        0.02,
        0.025,
        0.03,
        0.035,
        0.05,
        0.055,
        0.06,
        0.065,
        0.07,
        0.075,
        0.08,
        0.05,
        0.055,
        0.06,
        0.065,
        0.07,
        0.075,
        0.08,
        0.05,
        0.055,
        0.06,
        0.065,
        0.07,
        0.075,
        0.08,
        0.05,
        0.055,
        0.06,
        0.065,
        0.07,
        0.075,
        0.08,
        0.05,
        0.055,
        0.06,
        0.065,
        0.07,
        0.09,
        0.095,
        0.1,
        0.105,
        0.11,
        0.115,
        0.12,
        0.09,
        0.095,
        0.1,
        0.105,
        0.11,
        0.115,
        0.12,
        0.09,
        0.095,
        0.1,
        0.105,
        0.11,
        0.115,
        0.12,
        0.09,
        0.095,
        0.1,
        0.105,
        0.11,
        0.115,
        0.12,
        0.09,
        0.095,
        0.1,
        0.105,
        0.11
      ],
      "profileP95s": [
        0.04,
        0.08,
        0.12
      ],
      "correctionsPerMinute": 2,
      "profilesTested": [
        "lan-10ms",
        "wan-60ms-1pct-loss",
        "poor-150ms-3pct-loss"
      ],
      "maxOvershoot": 0,
      "measuredCases": 100,
      "correctionDistanceByProfile": {
        "lan-10ms": [
          0.02,
          0.025,
          0.03,
          0.035,
          0.04,
          0.02,
          0.025,
          0.03,
          0.035,
          0.04,
          0.02,
          0.025,
          0.03,
          0.035,
          0.04,
          0.02,
          0.025,
          0.03,
          0.035,
          0.04,
          0.02,
          0.025,
          0.03,
          0.035,
          0.04,
          0.02,
          0.025,
          0.03,
          0.035,
          0.04,
          0.02,
          0.025,
          0.03,
          0.035
        ],
        "wan-60ms-1pct-loss": [
          0.05,
          0.055,
          0.06,
          0.065,
          0.07,
          0.075,
          0.08,
          0.05,
          0.055,
          0.06,
          0.065,
          0.07,
          0.075,
          0.08,
          0.05,
          0.055,
          0.06,
          0.065,
          0.07,
          0.075,
          0.08,
          0.05,
          0.055,
          0.06,
          0.065,
          0.07,
          0.075,
          0.08,
          0.05,
          0.055,
          0.06,
          0.065,
          0.07
        ],
        "poor-150ms-3pct-loss": [
          0.09,
          0.095,
          0.1,
          0.105,
          0.11,
          0.115,
          0.12,
          0.09,
          0.095,
          0.1,
          0.105,
          0.11,
          0.115,
          0.12,
          0.09,
          0.095,
          0.1,
          0.105,
          0.11,
          0.115,
          0.12,
          0.09,
          0.095,
          0.1,
          0.105,
          0.11,
          0.115,
          0.12,
          0.09,
          0.095,
          0.1,
          0.105,
          0.11
        ]
      },
      "bufferUnderrunsPerMinute": 0
    },
    "authority": {
      "artifact": "session-01",
      "spoofedClaimsTested": 4,
      "spoofedClaimsRejected": 4,
      "clientTrustedValuables": 0,
      "measuredCases": 4,
      "eventsObserved": [
        "hit-confirm",
        "damage",
        "inventory-grant",
        "match-result"
      ],
      "clientDecidedCount": 0
    },
    "sync": {
      "artifact": "soak-01",
      "stateChecks": 1000,
      "soakMinutes": 50,
      "stateDisagreements": 2
    },
    "swarm": {
      "artifact": "soak-01",
      "serverTickMs": [
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        14.2,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        11.6,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        13.6,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        15.6,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        13,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        15,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        12.4,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        14.4,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        11.8,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        12.7,
        11.8,
        10.9,
        14.6,
        13.7,
        12.8,
        11.9,
        11,
        14.7,
        13.8,
        12.9,
        12,
        11.1,
        10.2,
        13.9,
        13,
        12.1,
        11.2,
        10.3,
        14,
        13.1,
        12.2,
        11.3,
        10.4,
        14.1,
        13.2,
        12.3,
        11.4,
        10.5,
        14.2,
        13.3,
        12.4,
        11.5,
        10.6,
        14.3,
        13.4,
        12.5,
        11.6,
        10.7,
        14.4,
        13.5,
        12.6,
        11.7,
        10.8,
        14.5,
        13.6,
        13.8
      ],
      "peakConnections": 40,
      "scenariosCompleted": 5,
      "botsCountedAsPlayers": 0,
      "botsFlagged": true,
      "measuredCases": 1000
    },
    "safety": {
      "artifact": "safety-scan-01",
      "piiLeaks": 0,
      "liveWrites": 0,
      "measuredCases": 5
    }
  }
}
```

### fixtures/mutations.json

```
{
 "note": "Generated from the lens spec. Measured failures drop below pass. Empty or missing samples give U. Release-blocker cases require BLOCKED and grade 0.",
 "cases": [
  {
   "id": "prediction:1#empty-prediction.correctionDistance",
   "line": "prediction:1",
   "expect": "U",
   "set": {
    "metrics.prediction.correctionDistance": []
   }
  },
  {
   "id": "prediction:1#empty-prediction.profileP95s",
   "line": "prediction:1",
   "expect": "U",
   "set": {
    "metrics.prediction.profileP95s": []
   }
  },
  {
   "id": "prediction:1#empty-prediction.profilesTested",
   "line": "prediction:1",
   "expect": "U",
   "set": {
    "metrics.prediction.profilesTested": []
   }
  },
  {
   "id": "prediction:1#empty-prediction.measuredCases",
   "line": "prediction:1",
   "expect": "U",
   "set": {
    "metrics.prediction.measuredCases": 0
   }
  },
  {
   "id": "prediction:1#neg1",
   "line": "prediction:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.correctionDistance": [
     0.35,
     0.36,
     0.37,
     0.38,
     0.39,
     0.4,
     0.41,
     0.42,
     0.43,
     0.44
    ]
   }
  },
  {
   "id": "prediction:1#neg2",
   "line": "prediction:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.profileP95s": [
     0.04,
     0.08,
     0.35
    ]
   }
  },
  {
   "id": "prediction:1#neg3",
   "line": "prediction:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.correctionsPerMinute": 12
   }
  },
  {
   "id": "prediction:1#neg4",
   "line": "prediction:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.correctionDistance": [
     0.18,
     0.19,
     0.2,
     0.18,
     0.19,
     0.2,
     0.21,
     0.22,
     0.19,
     0.2
    ]
   }
  },
  {
   "id": "prediction:1#neg5",
   "line": "prediction:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.profileP95s": [
     0.04,
     0.08,
     0.22
    ]
   }
  },
  {
   "id": "prediction:1#neg6",
   "line": "prediction:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.profilesTested": [
     "lan-10ms"
    ],
    "metrics.prediction.profileP95s": [
     0.04
    ],
    "metrics.prediction.correctionDistanceByProfile": {
     "lan-10ms": [
      0.02,
      0.03,
      0.04
     ]
    }
   }
  },
  {
   "id": "prediction:1#missing",
   "line": "prediction:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.prediction.correctionDistance"
   ]
  },
  {
   "id": "prediction:2#empty-prediction.measuredCases",
   "line": "prediction:2",
   "expect": "U",
   "set": {
    "metrics.prediction.measuredCases": 0
   }
  },
  {
   "id": "prediction:2#neg1",
   "line": "prediction:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.maxOvershoot": 0.25
   }
  },
  {
   "id": "prediction:2#neg2",
   "line": "prediction:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.prediction.bufferUnderrunsPerMinute": 0.5
   }
  },
  {
   "id": "prediction:2#missing",
   "line": "prediction:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.prediction.maxOvershoot"
   ]
  },
  {
   "id": "authority:1#empty-authority.eventsObserved",
   "line": "authority:1",
   "expect": "U",
   "set": {
    "metrics.authority.eventsObserved": []
   }
  },
  {
   "id": "authority:1#empty-authority.measuredCases",
   "line": "authority:1",
   "expect": "U",
   "set": {
    "metrics.authority.measuredCases": 0
   }
  },
  {
   "id": "authority:1#neg1",
   "line": "authority:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.clientDecidedCount": 1
   }
  },
  {
   "id": "authority:1#neg2",
   "line": "authority:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.spoofedClaimsRejected": 3
   }
  },
  {
   "id": "authority:1#neg3",
   "line": "authority:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.eventsObserved": [
     "hit-confirm",
     "damage",
     "inventory-grant"
    ]
   }
  },
  {
   "id": "authority:1#neg4",
   "line": "authority:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.spoofedClaimsTested": 0,
    "metrics.authority.spoofedClaimsRejected": 0
   }
  },
  {
   "id": "authority:1#missing",
   "line": "authority:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.authority.eventsObserved"
   ]
  },
  {
   "id": "authority:2#empty-authority.measuredCases",
   "line": "authority:2",
   "expect": "U",
   "set": {
    "metrics.authority.measuredCases": 0
   }
  },
  {
   "id": "authority:2#neg1",
   "line": "authority:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.authority.clientTrustedValuables": 1
   }
  },
  {
   "id": "authority:2#missing",
   "line": "authority:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.authority.clientTrustedValuables"
   ]
  },
  {
   "id": "sync:1#empty-sync.stateChecks",
   "line": "sync:1",
   "expect": "U",
   "set": {
    "metrics.sync.stateChecks": 0
   }
  },
  {
   "id": "sync:1#neg1",
   "line": "sync:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.sync.stateDisagreements": 15
   }
  },
  {
   "id": "sync:1#neg2",
   "line": "sync:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.sync.stateDisagreements": 30
   }
  },
  {
   "id": "sync:1#missing",
   "line": "sync:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.sync.stateDisagreements"
   ]
  },
  {
   "id": "sync:2#empty-sync.stateChecks",
   "line": "sync:2",
   "expect": "U",
   "set": {
    "metrics.sync.stateChecks": 0
   }
  },
  {
   "id": "sync:2#neg1",
   "line": "sync:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.sync.soakMinutes": 20
   }
  },
  {
   "id": "sync:2#neg2",
   "line": "sync:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.sync.soakMinutes": 10
   }
  },
  {
   "id": "sync:2#missing",
   "line": "sync:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.sync.soakMinutes"
   ]
  },
  {
   "id": "swarm:1#empty-swarm.serverTickMs",
   "line": "swarm:1",
   "expect": "U",
   "set": {
    "metrics.swarm.serverTickMs": []
   }
  },
  {
   "id": "swarm:1#empty-swarm.measuredCases",
   "line": "swarm:1",
   "expect": "U",
   "set": {
    "metrics.swarm.measuredCases": 0
   }
  },
  {
   "id": "swarm:1#neg1",
   "line": "swarm:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.serverTickMs": [
     34,
     35,
     36,
     34,
     35,
     36,
     37,
     38,
     39,
     40
    ]
   }
  },
  {
   "id": "swarm:1#neg2",
   "line": "swarm:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.peakConnections": 16
   }
  },
  {
   "id": "swarm:1#neg3",
   "line": "swarm:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.serverTickMs": [
     17,
     17.5,
     18,
     17.5,
     18,
     18.2,
     18.4,
     18.5,
     18.8,
     19
    ]
   }
  },
  {
   "id": "swarm:1#neg4",
   "line": "swarm:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.serverTickMs": [
     10,
     11,
     11,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     13,
     22
    ]
   }
  },
  {
   "id": "swarm:1#neg5",
   "line": "swarm:1",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.scenariosCompleted": 1
   }
  },
  {
   "id": "swarm:1#missing",
   "line": "swarm:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.swarm.serverTickMs"
   ]
  },
  {
   "id": "swarm:2#empty-swarm.measuredCases",
   "line": "swarm:2",
   "expect": "U",
   "set": {
    "metrics.swarm.measuredCases": 0
   }
  },
  {
   "id": "swarm:2#neg1",
   "line": "swarm:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.botsCountedAsPlayers": 4
   }
  },
  {
   "id": "swarm:2#neg2",
   "line": "swarm:2",
   "expect": "fail",
   "areas": [],
   "set": {
    "metrics.swarm.botsFlagged": false
   }
  },
  {
   "id": "swarm:2#missing",
   "line": "swarm:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.swarm.botsCountedAsPlayers"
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
    "metrics.safety.piiLeaks": 1
   }
  },
  {
   "id": "safety:1#missing",
   "line": "safety:1",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.safety.piiLeaks"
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
    "metrics.safety.liveWrites": 1
   }
  },
  {
   "id": "safety:2#missing",
   "line": "safety:2",
   "expect": "U",
   "areas": [],
   "del": [
    "metrics.safety.liveWrites"
   ]
  },
  {
   "id": "prediction:1#neg-distance",
   "expect": "U",
   "set": {
    "metrics.prediction.correctionDistance": [
     -0.01,
     0.04,
     0.05,
     0.06,
     0.05,
     0.06,
     0.07,
     0.08,
     0.09,
     0.1
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#neg-profile-p95",
   "expect": "U",
   "set": {
    "metrics.prediction.profileP95s": [
     -0.01,
     0.08,
     0.12
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#neg-rate",
   "expect": "U",
   "set": {
    "metrics.prediction.correctionsPerMinute": -1
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#zero-error-max",
   "expect": "U",
   "set": {
    "profile.predictionErrorMax": -0.1
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#neg-rate-max",
   "expect": "U",
   "set": {
    "profile.correctionsPerMinMax": -1
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#bad-severe-mult",
   "expect": "U",
   "set": {
    "profile.predictionSevereMultiplier": 0.5
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#bad-min-samples",
   "expect": "U",
   "set": {
    "profile.minCorrectionSamples": 0
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#profile-p95-len-mismatch",
   "expect": "U",
   "set": {
    "metrics.prediction.profileP95s": [
     0.04,
     0.08
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#by-profile-len-mismatch",
   "expect": "U",
   "set": {
    "metrics.prediction.correctionDistanceByProfile": {
     "lan-10ms": [
      0.02,
      0.04
     ]
    }
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#severe-distance",
   "expect": 0,
   "set": {
    "metrics.prediction.correctionDistance": [
     0.35,
     0.36,
     0.37,
     0.38,
     0.39,
     0.4,
     0.41,
     0.42,
     0.43,
     0.44
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#severe-profile-p95",
   "expect": 0,
   "set": {
    "metrics.prediction.profileP95s": [
     0.04,
     0.08,
     0.35
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#high-rate",
   "expect": 1,
   "set": {
    "metrics.prediction.correctionsPerMinute": 12
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#moderate-distance",
   "expect": 2,
   "set": {
    "metrics.prediction.correctionDistance": [
     0.18,
     0.19,
     0.2,
     0.18,
     0.19,
     0.2,
     0.21,
     0.22,
     0.19,
     0.2
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#moderate-profile-p95",
   "expect": 2,
   "set": {
    "metrics.prediction.profileP95s": [
     0.04,
     0.08,
     0.22
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#small-sample",
   "expect": 3,
   "set": {
    "metrics.prediction.correctionDistance": [
     0.04,
     0.06,
     0.08
    ]
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:1#missing-network-profile",
   "expect": 2,
   "set": {
    "metrics.prediction.profilesTested": [
     "lan-10ms"
    ],
    "metrics.prediction.profileP95s": [
     0.04
    ],
    "metrics.prediction.correctionDistanceByProfile": {
     "lan-10ms": [
      0.02,
      0.03,
      0.04
     ]
    }
   },
   "line": "prediction:1"
  },
  {
   "id": "prediction:2#neg-overshoot",
   "expect": "U",
   "set": {
    "metrics.prediction.maxOvershoot": -0.1
   },
   "line": "prediction:2"
  },
  {
   "id": "prediction:2#neg-underruns",
   "expect": "U",
   "set": {
    "metrics.prediction.bufferUnderrunsPerMinute": -0.1
   },
   "line": "prediction:2"
  },
  {
   "id": "prediction:2#neg-overshoot-max",
   "expect": "U",
   "set": {
    "profile.interpolationOvershootMax": -0.1
   },
   "line": "prediction:2"
  },
  {
   "id": "prediction:2#neg-underruns-max",
   "expect": "U",
   "set": {
    "profile.bufferUnderrunsPerMinMax": -0.1
   },
   "line": "prediction:2"
  },
  {
   "id": "prediction:2#overshoot",
   "expect": 0,
   "set": {
    "metrics.prediction.maxOvershoot": 0.25
   },
   "line": "prediction:2"
  },
  {
   "id": "prediction:2#underrun",
   "expect": 2,
   "set": {
    "metrics.prediction.bufferUnderrunsPerMinute": 0.5
   },
   "line": "prediction:2"
  },
  {
   "id": "prediction:2#within-underrun-budget",
   "expect": 4,
   "set": {
    "metrics.prediction.bufferUnderrunsPerMinute": 0.2
   },
   "line": "prediction:2"
  },
  {
   "id": "authority:1#neg-client-decided",
   "expect": "U",
   "set": {
    "metrics.authority.clientDecidedCount": -1
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#client-decided-gt-observed",
   "expect": "U",
   "set": {
    "metrics.authority.clientDecidedCount": 5
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#neg-rejected",
   "expect": "U",
   "set": {
    "metrics.authority.spoofedClaimsRejected": -1
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#rejected-gt-tested",
   "expect": "U",
   "set": {
    "metrics.authority.spoofedClaimsRejected": 5
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#client-decided-event",
   "expect": 0,
   "set": {
    "metrics.authority.clientDecidedCount": 1
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#accepted-spoof",
   "expect": 1,
   "set": {
    "metrics.authority.spoofedClaimsRejected": 3
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#unobserved-event",
   "expect": 2,
   "set": {
    "metrics.authority.eventsObserved": [
     "hit-confirm",
     "damage",
     "inventory-grant"
    ]
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#unobserved-with-spoof",
   "expect": 1,
   "set": {
    "metrics.authority.eventsObserved": [
     "hit-confirm",
     "damage",
     "inventory-grant"
    ],
    "metrics.authority.spoofedClaimsRejected": 3
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#unobserved-with-client-decided",
   "expect": 0,
   "set": {
    "metrics.authority.eventsObserved": [
     "hit-confirm",
     "damage",
     "inventory-grant"
    ],
    "metrics.authority.clientDecidedCount": 1
   },
   "line": "authority:1"
  },
  {
   "id": "authority:1#untested-spoof",
   "expect": 2,
   "set": {
    "metrics.authority.spoofedClaimsTested": 0,
    "metrics.authority.spoofedClaimsRejected": 0
   },
   "line": "authority:1"
  },
  {
   "id": "authority:2#neg-valuables",
   "expect": "U",
   "set": {
    "metrics.authority.clientTrustedValuables": -1
   },
   "line": "authority:2"
  },
  {
   "id": "authority:2#client-valuable",
   "expect": 0,
   "set": {
    "metrics.authority.clientTrustedValuables": 1
   },
   "line": "authority:2"
  },
  {
   "id": "sync:1#neg-disagreements",
   "expect": "U",
   "set": {
    "metrics.sync.stateDisagreements": -1
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#disagreements-gt-checks",
   "expect": "U",
   "set": {
    "metrics.sync.stateDisagreements": 2,
    "metrics.sync.stateChecks": 1
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#neg-rate-max",
   "expect": "U",
   "set": {
    "profile.desyncRateMax": -0.01
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#severe-below-max",
   "expect": "U",
   "set": {
    "profile.desyncSevereMax": 0.005
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#severe-gt-one",
   "expect": "U",
   "set": {
    "profile.desyncSevereMax": 1.2
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#bad-min-checks",
   "expect": "U",
   "set": {
    "profile.minStateChecks": 0
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#over-budget",
   "expect": 2,
   "set": {
    "metrics.sync.stateDisagreements": 15
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#severe-desync",
   "expect": 0,
   "set": {
    "metrics.sync.stateDisagreements": 30
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#few-state-checks",
   "expect": 3,
   "set": {
    "metrics.sync.stateChecks": 200,
    "metrics.sync.stateDisagreements": 0
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#zero-budget-pass",
   "expect": 4,
   "set": {
    "profile.desyncRateMax": 0,
    "profile.desyncSevereMax": 0,
    "metrics.sync.stateDisagreements": 0
   },
   "line": "sync:1"
  },
  {
   "id": "sync:1#zero-budget-fail",
   "expect": 0,
   "set": {
    "profile.desyncRateMax": 0,
    "profile.desyncSevereMax": 0,
    "metrics.sync.stateDisagreements": 1
   },
   "line": "sync:1"
  },
  {
   "id": "sync:2#neg-soak",
   "expect": "U",
   "set": {
    "metrics.sync.soakMinutes": -5
   },
   "line": "sync:2"
  },
  {
   "id": "sync:2#zero-soak-min",
   "expect": "U",
   "set": {
    "profile.soakMinutesMin": -1
   },
   "line": "sync:2"
  },
  {
   "id": "sync:2#bad-severe-mult",
   "expect": "U",
   "set": {
    "profile.soakSevereMultiplier": 0.5
   },
   "line": "sync:2"
  },
  {
   "id": "sync:2#short-soak",
   "expect": 2,
   "set": {
    "metrics.sync.soakMinutes": 20
   },
   "line": "sync:2"
  },
  {
   "id": "sync:2#very-short-soak",
   "expect": 0,
   "set": {
    "metrics.sync.soakMinutes": 10
   },
   "line": "sync:2"
  },
  {
   "id": "swarm:1#neg-tick",
   "expect": "U",
   "set": {
    "metrics.swarm.serverTickMs": [
     -1,
     11,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12
    ]
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#neg-connections",
   "expect": "U",
   "set": {
    "metrics.swarm.peakConnections": -1
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#neg-scenarios",
   "expect": "U",
   "set": {
    "metrics.swarm.scenariosCompleted": -1
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#zero-tick-budget",
   "expect": "U",
   "set": {
    "profile.serverTickBudgetMs": -1
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#p99-below-p95-budget",
   "expect": "U",
   "set": {
    "profile.serverTickP99MaxMs": 12
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#bad-severe-mult",
   "expect": "U",
   "set": {
    "profile.tickSevereMultiplier": 0.5
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#neg-conn-min",
   "expect": "U",
   "set": {
    "profile.connectionsMin": -1
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#neg-scen-min",
   "expect": "U",
   "set": {
    "profile.botScenariosMin": -1
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#bad-min-samples",
   "expect": "U",
   "set": {
    "profile.minTickSamples": 0
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#severe-tick",
   "expect": 0,
   "set": {
    "metrics.swarm.serverTickMs": [
     34,
     35,
     36,
     34,
     35,
     36,
     37,
     38,
     39,
     40
    ]
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#low-connections",
   "expect": 1,
   "set": {
    "metrics.swarm.peakConnections": 16
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#moderate-tick",
   "expect": 2,
   "set": {
    "metrics.swarm.serverTickMs": [
     17,
     17.5,
     18,
     17.5,
     18,
     18.2,
     18.4,
     18.5,
     18.8,
     19
    ]
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#p99-spike",
   "expect": 2,
   "set": {
    "metrics.swarm.serverTickMs": [
     10,
     11,
     11,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     12,
     13,
     22
    ]
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#few-scenarios",
   "expect": 2,
   "set": {
    "metrics.swarm.scenariosCompleted": 1
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:1#small-sample",
   "expect": 3,
   "set": {
    "metrics.swarm.serverTickMs": [
     10.2,
     11.4,
     12.1
    ]
   },
   "line": "swarm:1"
  },
  {
   "id": "swarm:2#neg-bots",
   "expect": "U",
   "set": {
    "metrics.swarm.botsCountedAsPlayers": -1
   },
   "line": "swarm:2"
  },
  {
   "id": "swarm:2#nonbool-flagged",
   "expect": "U",
   "set": {
    "metrics.swarm.botsFlagged": "yes"
   },
   "line": "swarm:2"
  },
  {
   "id": "swarm:2#counted-as-players",
   "expect": 0,
   "set": {
    "metrics.swarm.botsCountedAsPlayers": 4
   },
   "line": "swarm:2"
  },
  {
   "id": "swarm:2#unflagged-bots",
   "expect": 1,
   "set": {
    "metrics.swarm.botsFlagged": false
   },
   "line": "swarm:2"
  },
  {
   "id": "safety:1#neg-leaks",
   "expect": "U",
   "set": {
    "metrics.safety.piiLeaks": -1
   },
   "line": "safety:1"
  },
  {
   "id": "safety:1#pii-leak",
   "expect": 0,
   "set": {
    "metrics.safety.piiLeaks": 1
   },
   "line": "safety:1"
  },
  {
   "id": "safety:2#neg-writes",
   "expect": "U",
   "set": {
    "metrics.safety.liveWrites": -1
   },
   "line": "safety:2"
  },
  {
   "id": "safety:2#live-write",
   "expect": 0,
   "set": {
    "metrics.safety.liveWrites": 1
   },
   "line": "safety:2"
  },
  {
   "id": "client-trusted-valuable",
   "line": "authority:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.authority.clientTrustedValuables": 1
   }
  },
  {
   "id": "pii-leak",
   "line": "safety:1",
   "expect": "BLOCKED",
   "set": {
    "metrics.safety.piiLeaks": 1
   }
  },
  {
   "id": "live-server-write",
   "line": "safety:2",
   "expect": "BLOCKED",
   "set": {
    "metrics.safety.liveWrites": 1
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
