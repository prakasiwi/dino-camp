# Synthetic multiplayer rehearsal

## Phase O · 15 December 2026

Use the updated browser journey with three isolated players. Select visibility during play, change it live, present sections, confirm ending, refresh during the gathering and inspect exports. Repeat with NO_WISHES=1. The seven-member in-memory tests use all six species plus another Stego.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

In the four-context rehearsal use Retro Journal to record a private note while participants continue. Reopen Volcano Valley through Game Control and check Data berubah after an authorized edit. Present results from the same journal. Check explicit sharing and removal on each participant before voting, publishing an action and revealing wishes.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


Use invented content only. Set a temporary CAMP_REHEARSAL_PASSWORD of at least 12 characters in the local shell, start npm run rehearsal and use the same environment in a second shell for npm run e2e. The local rehearsal uses memory and resets on restart. Do not capture credentials or authorization headers.

| Check | Evidence or remaining step |
|---|---|
| One owner, three authenticated guests | tests/unit/decision-l.test.ts exercises separate generated sessions through dispatch and memoryStore |
| Room ownership, stale writes and concurrency | HTTP handler tests use synthetic login and memory, including 30 concurrent joins |
| Browser storage, controls, refresh, reconnect | tests/journey.mjs uses four separate Playwright pages with independent contexts. Blocked before browser launch |
| Visual, narrow screens and keyboard | npm run review, npm run review:interactions and npm run review:screens require working Chromium |
| Database | Follow phase-i/SUPABASE.md in an isolated test project. Apply both migrations in filename order, then supabase/tests/access.sql. Verify owner, guest, foreign room and revoked JWT cases |
| Realtime | Observe room ticks during reactions, private edits, publishing, reconnect and completion. Verify no private edit tick and no cross-room event. Re-read with the receiving session on each authorized tick |

Exercise login, registration, readiness, all six minimum completions, concurrent preparation, reopen and re-review, lock, individual reveals, withholding, candidate freeze, three anonymous ballots, plan publication, wishes, end, archive and revocation. Repeat with network loss and reduced motion. Inspect participant responses before each reveal. Confirm no private keys or unrevealed text. Verify PDF print and both downloads using synthetic content.

The memory run is repeatable with npm test. Its pass does not establish browser storage independence, real JWT enforcement, Postgres isolation or WebSocket delivery.
