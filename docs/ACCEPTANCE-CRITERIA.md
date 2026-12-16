# Acceptance criteria

## Phase P · Current rules

AC-P01–49 supersede conflicting older scenarios. Verify independent show/hide, local journal navigation, global single reopen with exact clock and progress recovery, protected exports, persistent campsite and gesture-gated audio. Browser and listening gates remain open.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

AC-O01–06 require bottom completion, saved activity validation, one weather scene, weather grouping and role-aware structured cards. AC-O07–15 cover responsive layout, independent publication and hiding, author and note privacy, acknowledgement, modal geometry and navigation. AC-O16–21 cover automatic closure, waiting, live presentation and unrestricted facilitator closing with selected wishes. AC-O22–30 cover roster fidelity, nickname placement, animation, anonymity, empty wishes, deduplication, recovery, completed access and the original design. Browser requirements remain pending verification.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

AC-N01–03 cover the password, announcement lifecycle and six saved weather states. AC-N04–11 cover three menus, early access, automatic groups, independent presentation and note permissions. AC-N12–18 cover original titles, field labels, visibility, Finish Stage, modal layout, independent ratings and innovation. AC-N19–21 require shared styling, unrevealed-content isolation and historical preservation. See the verification matrix in the report.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Phase M · 15 December 2026

AC-M01 checks all 42 map placements. AC-M02 checks six automatic paths, duplicate events and recovery. AC-M03 requires independent Innovation and Knowledge. AC-M04 checks confirmation before crossing and reward before waiting. AC-M05 cancels stale playback on progression. AC-M06 checks Campfire silhouettes, ground lines, flight and spacing.

[Implementation and evidence](PHASE-M-REPORT.md) · [Character and animation guide](ANIMATION.md). This revision supersedes conflicting earlier guidance.


## Decision L · 14 December 2026

Use L-AC-01–07 for private navigation, early access, persistence and stale review. L-AC-08–12 cover arrival, lock and guided reveal. L-AC-13–18 cover voting, plans, wishes and closure. L-AC-19–20 cover scoped export and separate sessions. See [evidence and pending browser checks](MULTIPLAYER-REHEARSAL.md). Legacy acceptance IDs remain historical.

This revision takes precedence over conflicting earlier text below.

All scenarios use synthetic data. Trace to FR IDs; negative cases are mandatory. Given a valid room/session unless otherwise stated.

| ID / FR | When | Then |
|---|---|---|
| AC-01 / 01–02 | Visitor opens landing, enters valid code | Join succeeds without registration, invalid/closed/full code rejected safely. |
| AC-02 / 03 | Two guests select same dino | Both join; nickname/character editable before start, locked after. |
| AC-03 / 04 | Facilitator starts with unready guests | All navigate to map, no blocking; reactions realtime and noncompetitive. |
| AC-04 / 05 | Facilitator advances or late guest joins | Map/scene transition follows authoritative phase; old events cannot regress state. |
| AC-05 / 06–07 | Participant saves then refreshes | Own journal restored with capabilities; visibility preview correct; others inaccessible. |
| AC-06 / 06–07 | Edit/delete/change visibility while permitted | Atomic change, no duplicate; deleted entry omitted; after lock all mutations rejected. |
| AC-07 / 08 | Select Sunny then Rainy | Only own scene/weather/audio/character changes. |
| AC-08 / 08 | Submit or finish without weather/rating | Reject incomplete response and Finish. Reason is optional. |
| AC-09 / 09 | Click/drag category and add repeated issues | Form and matching rock animation; separate entries; required description validation; optional project/ratings accepted. |
| AC-10 / 10 | Choose multiple crystals and save multiple stories | Independent entries; empty story invalid; optional safety ratings not zero-filled. |
| AC-11 / 10 | Other user or facilitator monitors stage | No topic, draft, per-person counts or anonymous owner exposed. |
| AC-12 / 11 | Dig each category | Automatic dig then appropriate fields; required fields validated. |
| AC-13 / 11 | Appreciation to one/many/all | Correct recipients; no counts/rank per recipient; sender visibility preserved. |
| AC-14 / 11–12 | Accept or decline innovation copy | At most one private draft per source, never published automatically; decline no draft. |
| AC-15 / 12 | Plant each seed type multiple times | Appropriate validation, animation and independent entries; edit/delete works. |
| AC-16 / 12 | Edit copied seed / dismiss draft | Source unchanged, draft omitted from recap until saved; no automatic linkage disclosed. |
| AC-17 / 12 | Open knowledge recap | Collective Tree shown only now; manual matching and export available. |
| AC-18 / 13 | Save Keep/Leave/Start or copy journal | Appropriate animation; repeated items; optional details; source unaffected. |
| AC-19 / 13–14 | Wish optional, cross with zero ideas | Stage completes, Golden Leaf awarded; no penalty. |
| AC-20 / 14 | Finish a stage without optional content | No participant Skip. Grant cosmetic reward without rank. Wait without travel or further edits. |
| AC-21 / 15 | Open final review then recap | Own entries viewable, only reopened stages editable before lock, snapshot only includes saved eligible data; atomic lock under race. |
| AC-22 / 15–16 | Facilitator changes tab/reveals next | Clients sync or revisit previously revealed content; unopened entries absent from network payloads. |
| AC-23 / 16 | Personal/appreciation/wish reveal | Exactly one next item; refresh persists cursor; personal has no reactions/votes. |
| AC-24 / 07,16 | Compare anonymous/share snapshots | Anonymous has random alias only; Share correct nickname/dino; no token, source IDs or author linkage. |
| AC-25 / 17 | Group entries and save discussion | Originals unchanged; notes/candidates persist. |
| AC-26 / 18 | Submit 0–3 distinct votes | Valid optional abstention; fourth or duplicate rejected; edits before close; no interim results. |
| AC-27 / 18 | Close voting/reconnect | Aggregate correct; no individual ballot exposed; ties not automatically resolved. |
| AC-28 / 19 | Create action without PIC/date | Saves with title/objective; status update available; source safe. |
| AC-29 / 20 | Reveal wishes then end | Stars and closing sequence; read-only recap subject to access flag. |
| AC-30 / 21–22 | Login and create multiple rooms | Auth required; unique active code; another owner cannot control room. |
| AC-31 / 23–24 | Pause/extend/resume/timer expires | Timer visible both roles; saves continue; no auto advance; valid transitions only. |
| AC-32 / 23 | Advance with incomplete participants / reopen | Confirm advancement when incomplete. Preserve drafts. Reopen only earlier journal access, keep stage and timer, allow revocation before lock. |
| AC-33 / 25–26 | Connect/disconnect, announcement | Owner sees connection and individual lifecycle status with aggregate completion. No information about answers. Announcement nonblocking. |
| AC-34 / 27 | Refresh/disconnect/restart/retry | Committed state persists; retry idempotent; failed save retains draft; missed events resync. |
| AC-35 / 28 | Duplicate/archive/delete/access toggle | Config-only duplicate; archive preserves owner data; access revoked server-side; delete confirmed. |
| AC-36 / 29 | Export all three formats | Correct section contents; personal default excluded including derivative leaks; safe identities; no secrets. |
| AC-37 / 30 | Visual review each scene | Consistent extracted character, framing, lighting and UI compared to reference, owner approves. |
| AC-38 / 30 | Low graphics/reduced motion/no WebGL | All functions accessible; low mode retains all scene layers, image errors clearly designated. |
| AC-39 / 02,07,21 | Unauthorized API/channel/capability attempt | Denied; cannot cross room, forge role, guess token or enumerate responses. |
| AC-40 / all | Full multi-browser rehearsal | All seven stages, optional disclosure, reveal, vote, export, end and archive work; results and evidence recorded. |

## Phase J · additional acceptance criteria

| ID | Test | Expected |
|---|---|---|
| J01–02 | Repeat the same lobby reaction, rerender and reconnect | Reaction returns to wandering, prior timers stop. Presence shows Ready to explore or Getting ready. |
| J03 | Visit all seven locations on wide and narrow screens | Only original numbers and titles. Compact state badges and moving dinosaur clear the measured labels. Decorative settings are masked. |
| J04 | Open, return, change, erase, revert, fail Save and discard | No empty or duplicate draft. Preserve values on failure and restore saved state on discard. |
| J05 | Map → My Journal → Back to Camp, then refresh during advancement | Authoritative stage is retained or updated. No navigation command advances or replays gameplay. |
| J06–07 | Compare new response with saved anonymous response | Share shows nickname and dino for new entries. Keep anonymous visibility on stored entries. Privacy Information is reachable. |
| J08–11 | Inspect input controls, weather and Valley topics | No Skip. Six weather choices with one label each, horizontal rating choices, themed keyboard controls and distinct local icons. |
| J12 | Save, Add More, Finish with valid or invalid drafts | Save and Finish appears only for valid drafts. Continue Editing and explicit discard are available. A failed save never completes the stage. Waiting prevents writes and does not advance. |
| J13 | Compare room views before and after an anonymous save and an empty personal Finish | Only owner sees individual current-stage statuses. Saving alone never alters them. Empty personal Finish is allowed. |
| J14 | Submit stale writes after Finish, Next, Close editing and recap | Reject all mutations. Reopen permits journal editing for that stage only. Stage, scene, timer and prior completion remain unchanged. |
| J15–16 | Cross the bridge, use narrow mobile view and scroll a long form | Feet follow the deck with foreground occlusion. Keep navigation separate from the readable scroll area. |
