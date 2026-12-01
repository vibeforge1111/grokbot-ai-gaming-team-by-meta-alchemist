# Multiplayer Netcode and Bot-Swarm Director: rubric gbf-04-netcode-swarm v0.3.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

0.3.0: moved severity multipliers and minimum sample sizes into the game profile (severeMultiplier, minSamples, desyncSevereMax, minStateChecks, serverTickP99MaxMs), replaced ratio division in sync:1 with profile limits so desyncRateMax 0 works for deterministic lockstep, added per-network-profile worst p95 (profileP95s) so LAN samples cannot mask poor-network spikes, added stateChecks as the sync population and p99 server tick check on swarm:1, switched swarm.botsFlagged to the typed boolean check, and added tier-u range guards so negative or impossible counts read U instead of false failures or blockers.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Game profile: your-game-profile@1.0.0. Hash: `sha256:a3ba84e190ff8d149cfa170e29315301abd6e5e3b9c2042698e8fa8a36654e33`.
- Levels 0 to 4, or U. U earns zero points and excludes the line weight from measured coverage. Record skipped execution as NOT_RUN.
- Report the verdict and coverage beside the grade.

## Approved profiles

- **lockstep**: Deterministic lockstep games do not run client-side state prediction or entity interpolation. Weights: prediction:1 = 0, prediction:2 = 0, authority:1 = 12.5, authority:2 = 12.5, sync:1 = 12.5, sync:2 = 12.5, swarm:1 = 12.5, swarm:2 = 12.5, safety:1 = 12.5, safety:2 = 12.5.
- **peer-to-peer**: Peer-to-peer sessions without an authoritative game server cannot run server-authority checks. Weights: prediction:1 = 12.5, prediction:2 = 12.5, authority:1 = 0, authority:2 = 0, sync:1 = 12.5, sync:2 = 12.5, swarm:1 = 12.5, swarm:2 = 12.5, safety:1 = 12.5, safety:2 = 12.5.
- **no-bot-swarm**: Multiplayer games without a headless bot swarm skip bot-swarm load and flagging checks. Weights: prediction:1 = 12.5, prediction:2 = 12.5, authority:1 = 12.5, authority:2 = 12.5, sync:1 = 12.5, sync:2 = 12.5, swarm:1 = 0, swarm:2 = 0, safety:1 = 12.5, safety:2 = 12.5.

## Evidence populations

Each computed metric group needs a nonempty population. Use the listed sample arrays or positive integer case counts. For other groups supply a positive integer measuredCases from the capture. Empty or missing evidence earns U.

- `sync`: `stateChecks`.

## Release blockers

- A valuable event was accepted from a client without a server check. (`authority:2`).
- Traces or reports contained personal data. (`safety:1`).
- A run attempted to write to a live server. (`safety:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Prediction | prediction:1 | Prediction corrections stay inside the owner budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line prediction:1 |
| Prediction | prediction:2 | Interpolation stays within overshoot limit without buffer underruns | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line prediction:2 |
| Authority | authority:1 | Required events are server-owned and spoofed claims are rejected | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line authority:1 |
| Authority | authority:2 | No valuable event is trusted from the client alone | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line authority:2 |
| Sync | sync:1 | Desync rate stays inside the soak budget | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line sync:1 |
| Sync | sync:2 | The soak lasts at least the owner-set duration | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line sync:2 |
| Swarm | swarm:1 | Server stays within tick budget under bot-swarm load | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line swarm:1 |
| Swarm | swarm:2 | Bots are flagged and never counted as players | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line swarm:2 |
| Safety | safety:1 | Traces do not contain personal data | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:1 |
| Safety | safety:2 | The run does not write to a live server | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line safety:2 |

## Level anchors

### prediction:1 Prediction corrections stay inside the owner budget

- **0**: Overall or worst network-condition p95 correction distance exceeds the owner-set severe multiplier times the budget.
- **1**: Correction rate per minute exceeds the owner-set maximum.
- **2**: Overall or worst network-condition p95 correction distance exceeds the budget (within the severe multiplier) or not every approved network condition was sampled.
- **3**: Correction distance, per-profile p95, rate and network conditions pass, but fewer than the owner-set minimum correction samples were recorded.
- **4**: Overall and per-profile p95 correction distance and corrections per minute stay inside budget across the owner-set minimum samples covering every approved network condition.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### prediction:2 Interpolation stays within overshoot limit without buffer underruns

- **0**: Interpolation overshoots the confirmed pose past the profile maximum.
- **1**: Not emitted by this lens: overshoot failures score 0 and buffer underruns score 2.
- **2**: Interpolation overshoot stays within the limit, but the interpolation buffer ran empty at least once.
- **3**: Not emitted by this lens: passing both overshoot and underrun checks scores 4.
- **4**: Interpolation overshoot stays at or below the profile maximum with zero buffer underruns.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authority:1 Required events are server-owned and spoofed claims are rejected

- **0**: One or more required event types in the profile are missing from the trace or decided by a client.
- **1**: All required events are server-owned in normal play, but at least one spoofed client claim was accepted.
- **2**: All required events are server-owned in normal play, but zero spoofed client claims were tested.
- **3**: Not emitted by this lens: passing all three authority checks scores 4.
- **4**: Every required event type in the profile is server-owned and every tested spoofed client claim was rejected.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### authority:2 No valuable event is trusted from the client alone

- **0**: A client can grant a score, item, currency or match outcome without a server check (blocks release).
- **1**: Not emitted by this lens: any client-trusted valuable event scores 0 and blocks the build.
- **2**: Not emitted by this lens: any client-trusted valuable event scores 0 and blocks the build.
- **3**: Not emitted by this lens: zero client-trusted valuable events scores 4.
- **4**: Client-trusted valuable events are zero across all tested cases.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### sync:1 Desync rate stays inside the soak budget

- **0**: Desync rate exceeds the owner-set severe soak limit.
- **1**: Not emitted by this lens: minor budget overruns score 2 and severe overruns score 0.
- **2**: Desync rate exceeds the owner-set soak budget, up to the severe limit.
- **3**: Desync rate stays within budget, but fewer state checks ran than the owner minimum for full marks.
- **4**: Desync rate is at or below the owner-set maximum across at least the owner-set minimum state checks.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### sync:2 The soak lasts at least the owner-set duration

- **0**: The soak lasted less than 1 divided by the owner-set severe multiplier of the required duration.
- **1**: Not emitted by this lens: partial soaks score 2 and very short soaks score 0.
- **2**: The soak ran past the severe floor, but ended below the owner-set minimum duration.
- **3**: Not emitted by this lens: reaching the minimum duration scores 4.
- **4**: Soak length meets or exceeds the owner-set minimum, in minutes.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### swarm:1 Server stays within tick budget under bot-swarm load

- **0**: Server p95 tick time exceeds the owner-set severe multiplier times the tick budget under bot-swarm load.
- **1**: Peak concurrent bot connections fell below the owner-set minimum.
- **2**: Server p95 or p99 tick time exceeded the budget (within the severe multiplier) or fewer than the required bot scenarios completed.
- **3**: Tick budgets, connections and completed scenarios pass, but fewer than the owner-set minimum tick samples were recorded.
- **4**: Server p95 and p99 tick times stay within budget across the owner-set minimum samples at target peak connections and completed scenarios.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### swarm:2 Bots are flagged and never counted as players

- **0**: One or more bots were counted as real players in session metrics or leaderboards.
- **1**: No bots were counted as players, but at least one bot was not flagged as a bot in session data.
- **2**: Not emitted by this lens: unflagged bots score 1 and bots counted as players score 0.
- **3**: Not emitted by this lens: passing both bot checks scores 4.
- **4**: Every bot is flagged as a bot and zero bots are counted as players.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:1 Traces do not contain personal data

- **0**: Names, handles, emails or raw user ids appear in traces or reports (blocks release).
- **1**: Not emitted by this lens: any personal-data leak scores 0 and blocks the build.
- **2**: Not emitted by this lens: any personal-data leak scores 0 and blocks the build.
- **3**: Not emitted by this lens: zero personal-data leaks scores 4.
- **4**: Personal-data leaks in traces and reports are zero.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### safety:2 The run does not write to a live server

- **0**: A tool or script attempted to write to a live server during the run (blocks release).
- **1**: Not emitted by this lens: any live-server write scores 0 and blocks the build.
- **2**: Not emitted by this lens: any live-server write scores 0 and blocks the build.
- **3**: Not emitted by this lens: zero live-server writes scores 4.
- **4**: Live-server writes during the run are zero.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.
