# Phase L implementation report · 14 December 2026

**Release hold. Use synthetic rehearsal content only.** No deployment or remote migration was performed.

## L.0 · Existing implementation audit

| Area | Baseline | Treatment |
|---|---|---|
| Landing, six characters, PNG library, Motion, participant scenes | Existing and approved | Kept. No generated replacement art or audio work |
| Lobby movement and idle reset | Existing reaction event IDs and 820 ms cleanup | Preserved and regression tested |
| Authentication and room membership | Server resolves the actor and current member. Journal keys include room and member | Kept. Explicit guest exit clears authentication. Require a dino choice |
| Adventure | Seven paths and markers already indexed by stage | Preserved. Static map and per-session travel guard address replay |
| Phase J | Meaningful drafts, Share default, anonymous edits, custom ratings, independent edit grants, manual progression and completion tracking existed | Kept. Updated tests for superseded rules |
| Completion, appreciation and simplified forms | Only Arrival checked saved content. Appreciation used room attendance. Extra fields, imports and Add More remained | Changed in L.1 |
| Facilitation | Controls shared the participant panel. Snapshot was built on lock and opened Overview. Discussion records shared one projection | Split navigation, early results, private preparation and live publication |
| Voting, exports and persistence | Anonymous amendment, totals, print, Markdown, Spreadsheet XML, aggregate JSONB, compare-and-swap and restricted ticks existed | Extended existing architecture |

## L.1 · Gameplay

The original react handler rejected a repeat inside 300 ms and the HTTP error filter replaced the validation message with the generic Camp error. Accepted lobby reactions advanced version and could invalidate a pending owner command. Participant reactions did not require a matching public version. The shared request budget could also penalize reads. A regression reproduced the repeat rejection before the fix.

Reactions now use 400 ms client spacing, a 350 ms server guard and a separate per-minute budget. Membership and lobby checks remain. Reactions update ephemeral pose data and a tick nonce without changing game version. Expired poses are filtered on read. Announcements use independent IDs and five-second expiry with manual close and a progress bar.

All collection completions check a saved nondeleted capability for that stage. Cave supports explicit non-disclosure. Appreciation stores configured IDs and recipient snapshots. Knowledge has four required fields. Learning and Growth retain their approved options. River entries no longer import earlier answers. Bridge timing is 3.5 seconds with stage cancellation, reduced motion, foreground clipping and right-facing sprites. Single-select dialogs use close, Escape, focus and arrow keys. See [business rules](BUSINESS-RULES.md).

## L.2–L.6 · Workspace, preparation and Campfire

- [Camp Master guide](CAMP-MASTER-WORKSPACE.md) covers sidebar navigation, game controls, progress and recovery.
- [Retro Workspace](RETRO-WORKSPACE.md) covers the owner projection, stage status, filters, source grouping, editing, merge, private notes, matching, order and review.
- [Campfire sequence](CAMPFIRE-PRESENTATION-FLOW.md) covers the lock boundary, live sections, private preview, withholding, voting, plans, wishes and closing.
- [Outputs](RETROSPECTIVE-OUTPUTS.md) describes the three independent previews and download formats.

Implementation choices include a single voting round. Confirmed opening approves the listed candidates together. Voting preparation sits in Evaluation. Results and planning share one phase. With no candidates the owner can proceed by confirmation. A plan needs a published candidate or non-sensitive group. Editing materials during presentation uses Retro Workspace. Saved materials persist. Unsaved fields and preview position do not. The voting preview is read-only and does not simulate a particular member’s ballot.

## Authorization and data

The room owner receives preparation data only for closed sources. Participant reads omit prep, internal history, response hashes, raw ratings, individual choices and private fields. Server-side write checks protect room version, private prep revision, closed grants and lock. Deletion detaches references. Changing attribution rotates the source ID. Prior exposure and clues in free text cannot be undone. Aggregate ratings require three values. Final Review checks drafts on acknowledgement, so the warning cannot enumerate offline drafts.

The command API extends the existing service-role JSONB storage and revision retries. See [API](API-SPEC.md) and [database](DATABASE.md). Migration 202612140002_transient_reactions.sql replaces the existing invalidation trigger function. The original RPC, grant and RLS boundary remains. Only room ticks travel through Realtime. Private preparation changes refresh through the returned owner projection and owner polling. No raw room publication is needed.

## L.7 · Verification ledger

| Result | Command or evidence |
|---|---|
| Passed | npm run typecheck |
| Passed | npm run lint |
| Passed | npm test, 79 tests in 14 files |
| Passed | npm run build, production Vite assets |
| Passed in memory | HTTP handler, concurrent joins, burst reactions with stale version, authorization, private projections, aggregate suppression and export filtering |
| Passed in memory | One owner and three independent rehearsal sessions through dispatch, early review, reopen, stale publish rejection, sequential withholding, votes, plans, wishes and archive |
| Passed as static rendering | Registered assets, participant and owner stage markup, restored workspaces without control calls |
| Failed during investigation | Burst regression on original handler. First full revision run had nine failures including superseded expectations. Corrected and rerun. No remaining failures in executed Vitest suite |
| Blocked | npm run e2e, npm run review, npm run review:interactions and npm run review:screens. Missing Playwright Chromium headless shell build 1259 |
| Blocked | CHROME_CHANNEL=chrome npm run e2e. Installed Google Chrome exited with SIGABRT before page creation. Vite loopback listen failed independently with EPERM on 127.0.0.1 port 5173 |
| Not tested | Live Supabase Auth, migration execution, SQL RLS tests, two-room Realtime, actual browser contexts, responsive screenshots, keyboard and screen-reader behavior, animation playback, download and PDF print verification |

## Visual review and release readiness

Compared the original master collage, river image and six sprite directions. Applied the local Impeccable guidance for hierarchy, persistent controls, compact themed buttons and focus styling. The Impeccable engine could not initialize its cache. Browser renders and screenshots remain unverified. Review targets after starting npm run rehearsal in a permitted environment are http://127.0.0.1:5173/facilitator and http://127.0.0.1:5173/ for gameplay. Static fixtures include /visual-review#camp-control-room, /visual-review#crossing-the-river and /visual-review#campfire-journal. Use a created room for live presentation.

Before real use complete the [browser and database rehearsal](MULTIPLAYER-REHEARSAL.md), inspect actual member payloads, confirm RLS and tick isolation, verify export files and recovery across refresh, and secure visual and privacy approval. Existing active rooms and historical exports require migration rehearsal on a synthetic copy. The current evidence does not establish production readiness.
