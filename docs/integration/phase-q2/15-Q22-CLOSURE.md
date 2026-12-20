> [Final acceptance](14-READINESS.md) supersedes the pending items below. The Product Owner confirmed 59/59 security scenarios including rejoin and wish privacy, 8/8 catalog checks, cleanup and manual approval.

# Phase Q.2.2 — River presentation and same-browser rejoin

## Evidence boundary

The Product Owner confirmed four applied migrations with matching histories, four RLS-enabled tables, the Q.1 foundation run, 52/52 prior live scenarios, 8/8 catalog checks, cleanup, provisioning, login, guest join, browser refresh and manual gameplay. These results predate Q.2.2. No migrations, data cleanup, remote writes or deployment were performed in this revision. Q.3 has not started.

## Crossing the River

The server already keeps My Wish for 2027 on ending tab 6. Ordinary Crossing is tab 5. publishSelections and visible exclude wishes until ending. The participant Results component saw no eligible groups and displayed its generic empty state. Keep, Leave and Start retain their stage and response checks. The server now adds only wishesPending=true to the guest projection for an open Crossing presentation with at least one currently selected snapshot wish before ending. Withdrawals are absent from the snapshot. First selection and last deselection change the room version so camp_ticks can invalidate views without sending wish metadata. Other selection changes do not disclose counts. Shared notes remain scoped to the published stage. Only the private owner archive includes authorized private material.

The same star artwork and card surface show the ending notice alongside any ordinary results. The owner controls specify ending visibility. End Adventure and the completed journal retain the existing authorized wish projection. A wish-only completed journal does not display a contradictory empty message.

## Rejoin and authorization

App formerly called logout on participant departure, deleting the local anonymous session and navigation pointer. It did not delete the Auth account, old roster entry or journal. A later signup issued a different Auth UID, so identify correctly allocated a new membership for that different identity. No nickname-based repair is safe.

Leave Camp now removes only the current route and returns to Landing. Unmount stops polling, heartbeat and Realtime subscription. Existing presence uses 12-second heartbeats and considers a member offline after 35 seconds without a ping. Other active tabs can keep a member online. The total roster and completion counts remain independent of presence.

The authenticated check returns the caller's own minimal recovery details after the normal room access check. Public preflight returns no identity. Continue Adventure sends continueCamp with code and room UUID, never a member ID. It requires the current guest membership, checks access again, updates last seen using the existing revision check and returns the latest view. It cannot create members. Other rooms without a membership still use normal Join. Existing joins are idempotent, including concurrent retries. A denied guest token with a refresh credential can refresh once. A failed continuation cannot sign up a replacement. Device-bound proof validation remains mandatory. Loss of session or local proof material can prevent recovery.

No duplicate was merged, renamed, removed or reassigned. The browser can only recover the membership linked to its current verified UID. Any future reconciliation needs separate approval, exact room and member IDs and a private review of affected proofs and responses. Never infer ownership from matching names or species.

## Regression and owner review

Local baseline was 152/152. Final Vitest passed 167/167 in 24 files. TypeScript, ESLint, production build, Git diff validation and local credential scan passed. All 406 PNG, 51 OGG and 51 WAV files matched the build byte for byte. The new tests in tests/unit/q22.test.ts and q1-session.test.ts cover PRE-01 through PRE-15 and REJ-01 through REJ-20 across grouped scenarios. Assertions cover server projections, simulated clock, concurrent memory-store requests, mocked session refresh and server-rendered components. PRE-09 includes a trigger contract check. Actual socket delivery, browser clicks including cancellation and reload, and hosted recovery still require live verification. Local loopback binding returned EPERM and Playwright Chromium shell 1259 was missing.

Run npm run rehearsal for isolated visual review. The three new screens use production components with synthetic state. They are fixtures, not screenshots.

- http://127.0.0.1:5173/visual-review#welcome-back
- http://127.0.0.1:5173/visual-review#reserved-wishes
- http://127.0.0.1:5173/visual-review#mixed-river

For browser rehearsal, supply the same synthetic CAMP_REHEARSAL_PASSWORD privately in both terminals. Start npm run rehearsal and use npm run e2e in the other terminal. Run npm run review:screens to capture desktop and mobile previews with installed Playwright Chromium. The browser journey now leaves, cancels Welcome Back, continues, reloads and verifies the wish placeholder.

Run npm run test:security:live only for the confirmed synthetic verification on the approved project. The extended checks use only the runner's new room IDs, users and generated answers. They check preview, concurrent continuation, forbidden recovery, reserved wishes, report filtering and scoped tick delivery. Confirm the final cleanup result. No new migration is needed.
