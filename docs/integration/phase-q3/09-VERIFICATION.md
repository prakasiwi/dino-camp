> [Q.3 accepted by the Product Owner](10-ACCEPTANCE.md). The original local run and its blocked checks below predate subsequent owner evidence.

# 09 Multiplayer scenarios

A and B below mean the measured local service profiles with seven and thirty guests. Unit covers Vitest tests including q3.test.ts, q1-session, provider, q22 and journey tests. A service projection is not proof of browser playback. Live and browser rows are still open even where local checks passed.

| ID | Reproducible action and expected result | Evidence |
|---|---|---|
| MP-01 | Join together, unique membership per guest | A/B passed |
| MP-02 | Continue repeatedly, no extra member | A/B and concurrent unit passed |
| MP-03 | Ready together, count equals roster | A/B passed |
| MP-04 | Jump then Wave, reaction accepted without roster change | A/B passed, playback pending |
| MP-05 | Simultaneous saves per stage, check revisions and finish using each token | A/B and concurrent edit unit passed |
| MP-06 | Replay same draft after lost reply, one stored revision | A/B and unit passed |
| MP-07 | Finish together, accurate done count | A/B passed six stages |
| MP-08 | Advance and read every guest’s version | A/B passed first stage, browser pending |
| MP-09 | Repeat observation, no restarted map | Unit passed |
| MP-10 | Restore mid-map from committed stage | State unit passed, actual reload pending |
| MP-11 | Deliver older version later | Unit passed |
| MP-12 | Exit last tab, late ping cannot undo exit | A/B and unit passed |
| MP-13 | Advance clock past 30 seconds, verify offline on read | Unit passed with simulated clock |
| MP-14 | Close one of two leases, sibling stays online | A/B and unit passed |
| MP-15 | Continue with fresh lease and original membership | A/B passed |
| MP-16 | Compare deadlines, then displayed countdowns within two seconds | A/B deadlines passed, displays pending |
| MP-17 | Reconcile current stage on continue and recover socket after channel failure | A/B and mocked socket passed, network pending |
| MP-18 | Race save and close, retain only acknowledged revision | A/B plus forced conflict passed |
| MP-19 | Reopen stage one, edit target and reject stale Next | A/B and unit passed |
| MP-20 | Attempt nested reopen | A/B rejected as expected |
| MP-21 | Close reopened stage, recover stage two | A/B passed |
| MP-22 | Compare frozen duration then resume | A/B and running timer unit passed |
| MP-23 | Replace handler wrapper over shared store after lost reply | Local passed, real restart pending |
| MP-24 | Two authorized positive controls, no foreign tick or extra fields | Q.3 live blocked |
| MP-25 | Reject provider and commit failures, no fallback | Unit passed |
| MP-26 | Concurrent stage publication, reject stale version, retry and preserve both | A/B passed |
| MP-27 | Repeat End, same event ID | A/B passed, hosted settlement pending |
| MP-28 | Compare prior room IDs after scoped cleanup | Q.3 live blocked |

## 10 Live verification

Product Owner evidence belongs to Q.2, not to this build. Current DNS lookup for the approved project returned ENOTFOUND. No hosted fixtures were created or cleaned up here. Local listen returned EPERM and Playwright Chromium was absent. No screenshots, animation, actual audio, real browser drift or hosted performance results are claimed.

Follow [native commands](README.md). The multiplayer gate builds, checks the linked target, runs the existing foundation and eight verdict gates, then requests TEST. It creates one synthetic master and seven anonymous guests. Two separate rooms first isolate positive tick controls before those users share a journey room. The runner measures command-to-first-tick including dispatch, validates filtered delivery, then times service operations including Auth and REST. It checks persisted stage and revision for its own room. These timings exclude the browser and Vercel Functions. The local 30-person profile has no live switch.

Check .q2-evidence/<run>/result.json for checks, timings, scoped IDs, completed and clean. Cleanup runs in finally and uses only returned synthetic IDs, expected owner and generated room name, specific rate buckets, matching roles and Auth users. Confirm hosted cleanup when prompted. MP-28 verifies prior IDs remain, not equality of private contents. The ledger is private and ignored. A hard interruption can leave fixtures. Inspect the last manifest and any generated cleanup.sql before manual recovery. Never infer ownership from nickname or remove unverified resources. Do not publish manifests. The CLI exits nonzero on failed assertions or incomplete cleanup.

### Connected browser checks still required

Use a new synthetic room with the approved connected dev mode. Open a second tab for one guest. Leave there and confirm registered and online counts stay unchanged. Leave the original tab and check the host before the timeout. Continue and confirm original identity, readiness and journal. Disable networking for over 30 seconds, advance while offline, then reconnect and compare stage and deadline. Advance again and refresh mid-travel. Verify map timing, bridge, Low graphics, reaction, announcement, audio and ending. While running a stage, restart only the local Vite server with the same origin. Check recovered response, completion and timer. Repeat while reopened, then resume from Campfire and verify wishes remain reserved. Record only synthetic redacted observations. Do not remove historical records.

## 11 Regression

Baseline npm test passed 167/167. Final npm test passed 179/179 in 25 files. npm run typecheck, npm run lint, npm run build, git diff --check, shell and Node syntax checks passed. Provider expectations also check the timeout signal. Initial lazy rendering failed three SSR assertions. Restoring direct SSR loading resolved all three without weakening them. All 406 PNG, 51 OGG and 51 WAV files matched dist byte for byte with no public artwork or audio changes. No SQL, environment or dependency changes for Q.3.

## 12 Q.4 readiness

- [x] Q.2 accepted. Existing schema retained.
- [x] Local suite, production build and bounded in-memory profiles passed.
- [ ] Rerun 59 security scenarios, eight catalog verdicts and scoped cleanup on this revision.
- [ ] Confirm hosted multiplayer, durable state, Realtime isolation, timing and cleanup.
- [ ] Confirm actual browser, reconnect, cold restart, timer, animation and audio results.
- [ ] Product Owner review and authorization to proceed.

Q.3 remains partial. Q.4 has not begun.
