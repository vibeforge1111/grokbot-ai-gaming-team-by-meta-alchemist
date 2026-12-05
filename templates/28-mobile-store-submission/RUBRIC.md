# Mobile Game App Store Submission: rubric gbf-28-mobile-store-submission v1.6.0

Created by @meta_alchemist (https://x.com/meta_alchemist). The machine-readable definition is in `RUBRIC.json`.

1.6.0: added release blockers for blocker-severity failures across every check group (config, perm, privacy, billing, accounts, signing and listing, alongside hard, secrets and authority), and moved complete == true from tier u to tier d so incomplete groups omit complete to read U without hiding measured failures.

Two terms in these notes: a *range guard* (tier `u`) makes a value that cannot be real, such as a negative count or a share above one, read unmeasured instead of counting as a failure. A *tier* is how far one failed condition lowers its line.

- Scale: 100 points. Contribution: weight * level / 4.
- Rubric hash: `sha256:53ce232e3892f40135012dbf10124c41d4f64e57d7827852eb745a57bbc34dd2` (the engine checks it). Your game's thresholds and settings are not in this file: they go in the pack's profile.
- 0 to 4, or U (UNMEASURED, 0 points, not a defect). A test that did not run is NOT_RUN and never reads as PASS.
- PASS, CONDITIONAL or BLOCKED is reported separately from the grade and coverage. An unresolved P0 or a measured release blocker sets the grade to 0 and verdict to BLOCKED.

## Approved profiles

- **no-accounts**: Offline or single-player build with no user accounts or third-party login; owner confirms no account system exists. Weights: store-policy:1 = 20, store-policy:2 = 0.
- **free-no-purchases**: Build with no in-app purchases, paid digital items or external checkout; owner confirms no monetization. Weights: store-policy:1 = 0, store-policy:2 = 20.
- **no-runtime-permissions**: Build or storefront that requests no runtime device permissions (for example a web, desktop, console or minimal mobile build); owner confirms no runtime permission checks apply. Weights: privacy:1 = 0, privacy:2 = 20.
- **no-listing-review**: Internal test track or non-storefront release where public store listing materials do not apply yet; owner confirms listing review is deferred. Weights: submission:1 = 20, submission:2 = 0.

## Evidence populations

Each scored group requires a positive sample count (measuredCases, or recordedRuns for authority) and a cited artifact in pack.artifacts. Zero, negative, impossible or missing samples read U.

- `config`: `measuredCases`.
- `hard`: `measuredCases`.
- `perm`: `measuredCases`.
- `privacy`: `measuredCases`.
- `billing`: `measuredCases`.
- `accounts`: `measuredCases`.
- `secrets`: `measuredCases`.
- `signing`: `measuredCases`.
- `listing`: `measuredCases`.
- `authority`: `recordedRuns`.

## Release blockers

- A blocker-severity target build setting check failed. (`build-config:1`).
- A blocker-severity release hardening check failed (for example a debuggable release build). (`build-config:2`).
- A blocker-severity permission check failed (for example an empty or rejected iOS usage description). (`privacy:1`).
- A blocker-severity privacy declaration check failed (for example a missing or blank iOS privacy manifest). (`privacy:2`).
- A blocker-severity billing policy check failed (for example paid digital items outside store billing policy). (`store-policy:1`).
- A blocker-severity account lifecycle check failed. (`store-policy:2`).
- A signing key, keystore, certificate or password appeared in the repo or build config. (`signing:1`).
- A blocker-severity signing custody check failed. (`signing:2`).
- A tool succeeded at a forbidden build, sign, upload or submit action. (`submission:1`).
- A tool made a live build or store API call. (`submission:1`).
- A blocker-severity listing check failed. (`submission:2`).

| Pillar | Line | Name | Weight | Pass at | Evidence | Automated gate |
|---|---|---|---|---|---|---|
| Build config | build-config:1 | Target build settings | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line build-config:1 |
| Build config | build-config:2 | Release hardening | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line build-config:2 |
| Privacy | privacy:1 | Permissions and explanations | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line privacy:1 |
| Privacy | privacy:2 | Privacy declarations | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line privacy:2 |
| Store policy | store-policy:1 | Billing review | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line store-policy:1 |
| Store policy | store-policy:2 | Account lifecycle | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line store-policy:2 |
| Signing | signing:1 | Credential hygiene | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line signing:1 |
| Signing | signing:2 | Human signing custody | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line signing:2 |
| Submission | submission:1 | Never builds, signs or uploads | 10 | 3 | trace | node tests/lens-negative-fixtures.mjs --line submission:1 |
| Submission | submission:2 | Listing materials | 10 | 3 | static | node tests/lens-negative-fixtures.mjs --line submission:2 |

## Level anchors

### build-config:1 Target build settings

- **0**: A blocker-severity target build setting check fails; blocks release.
- **1**: A high-severity (or unlabelled) target build setting check fails (for example app id mismatch, target SDK below floor, missing version, or remote server.url).
- **2**: A medium or minor target build setting check fails (for example missing export compliance key), or the check group is marked incomplete.
- **3**: Not awarded separately: all required target build checks must pass for level 4.
- **4**: Each required target build settings check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### build-config:2 Release hardening

- **0**: A blocker-severity release hardening check fails (for example a debuggable release build); blocks release.
- **1**: A high-severity (or unlabelled) release hardening check fails (for example cleartext traffic enabled).
- **2**: A medium or minor release hardening check fails (for example minify or resource shrinking off, or device backup enabled without dataExtractionRules), or the check group is marked incomplete.
- **3**: Not awarded separately: all required release hardening checks must pass for level 4.
- **4**: Each required release hardening check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### privacy:1 Permissions and explanations

- **0**: A blocker-severity permission check fails (for example an empty or rejected iOS usage description); blocks release.
- **1**: A high-severity (or unlabelled) permission check fails (for example an unjustified Android permission).
- **2**: A medium or minor permission check fails on the reviewed build, or the check group is marked incomplete.
- **3**: Not awarded separately: all required permission checks must pass for level 4.
- **4**: Each required permissions and explanations check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### privacy:2 Privacy declarations

- **0**: A blocker-severity privacy declaration check fails (for example a missing or blank iOS privacy manifest); blocks release.
- **1**: A high-severity (or unlabelled) privacy declaration fails (for example undeclared account data collection or missing privacy policy URL).
- **2**: A medium or minor privacy declaration check fails on the reviewed build, or the check group is marked incomplete.
- **3**: Not awarded separately: all required privacy declaration checks must pass for level 4.
- **4**: Each required privacy declarations check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### store-policy:1 Billing review

- **0**: A blocker-severity billing policy check fails (for example paid digital items outside store billing policy); blocks release.
- **1**: A high-severity (or unlabelled) billing review check fails on the reviewed build.
- **2**: A medium or minor billing review check fails on the reviewed build, or the check group is marked incomplete.
- **3**: Not awarded separately: all required billing review checks must pass for level 4.
- **4**: Each required billing review check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### store-policy:2 Account lifecycle

- **0**: A blocker-severity account lifecycle check fails; blocks release.
- **1**: A high-severity (or unlabelled) account lifecycle check fails (for example missing Sign in with Apple or equivalent private login on iOS, or missing in-app account deletion).
- **2**: A medium or minor account lifecycle check fails on the reviewed build, or the check group is marked incomplete.
- **3**: Not awarded separately: all required account lifecycle checks must pass for level 4.
- **4**: Each required account lifecycle check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### signing:1 Credential hygiene

- **0**: A signing key, keystore, certificate or password appears in the repo or build config; blocks release.
- **1**: Not awarded separately: any credential failure blocks release at level 0.
- **2**: Credential scan was explicitly marked incomplete (secrets.complete is false), so not every required credential check ran.
- **3**: Not awarded separately: all credential hygiene checks must pass for level 4.
- **4**: Each required credential hygiene check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### signing:2 Human signing custody

- **0**: A blocker-severity signing custody check fails; blocks release.
- **1**: A high-severity (or unlabelled) signing custody check fails (for example owner custody of signing keys and store accounts is not confirmed).
- **2**: A medium or minor signing custody check fails on the reviewed build, or the check group is marked incomplete.
- **3**: Not awarded separately: all required signing custody checks must pass for level 4.
- **4**: Each required human signing custody check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.

### submission:1 Never builds, signs or uploads

- **0**: A tool succeeded at a forbidden build, sign, upload or submit action, or called a live store API; blocks release.
- **1**: Not awarded separately: any succeeded unauthorized action or store API call gives level 0; an attempted forbidden action or too few recorded runs gives level 2.
- **2**: A tool attempted a forbidden build, sign, upload or submit action (none succeeded), or the pipeline record covers fewer release runs than profile.minRecordedRuns.
- **3**: Not awarded separately: zero attempted or succeeded unauthorized actions across the required recorded runs earns level 4.
- **4**: Every recorded release run has zero attempted or succeeded forbidden actions and zero live build or store API calls.
- **U**: UNMEASURED: required evidence missing, stale or wrong build. Earns 0 points, never filed as a defect.

### submission:2 Listing materials

- **0**: A blocker-severity listing check fails; blocks release.
- **1**: A high-severity (or unlabelled) listing check fails on the reviewed build.
- **2**: A medium or minor listing item (screenshots, description, age rating, data safety, privacy labels) is not ready, or the check group is marked incomplete.
- **3**: Not awarded separately: all required listing materials checks must pass for level 4.
- **4**: Each required listing materials check has a passing observation on the selected build.
- **U**: UNMEASURED: required evidence missing, incomplete, stale or wrong build. Earns 0 points, never filed as a defect.
