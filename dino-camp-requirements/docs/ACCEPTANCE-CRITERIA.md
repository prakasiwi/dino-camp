# Acceptance criteria
All scenarios use synthetic data. Trace to FR IDs; negative cases are mandatory. Given a valid room/session unless otherwise stated.

| ID / FR | When | Then |
|---|---|---|
| AC-01 / 01–02 | Visitor opens landing, enters valid code | Join succeeds without registration, invalid/closed/full code rejected safely. |
| AC-02 / 03 | Two guests select same dino | Both join; nickname/character editable before start, locked after. |
| AC-03 / 04 | Facilitator starts with unready guests | All navigate to map, no blocking; reactions realtime and noncompetitive. |
| AC-04 / 05 | Facilitator advances or late guest joins | Map/scene transition follows authoritative phase; old events cannot regress state. |
| AC-05 / 06–07 | Participant saves then refreshes | Own journal restored with capabilities; visibility preview correct; others inaccessible. |
| AC-06 / 06–07 | Edit/delete/change visibility before lock | Atomic change, no duplicate; deleted entry omitted; after lock all mutations rejected. |
| AC-07 / 08 | Select Sunny then Rainy | Only own scene/weather/audio/character changes. |
| AC-08 / 08 | Submit without weather/rating or skip | Incomplete submit rejected; skip accepted; optional reason not required. |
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
| AC-20 / 14 | Skip any input stage | Same eligibility for collectible, no public penalty or rank. |
| AC-21 / 15 | Open final review then recap | Own entries editable before lock; snapshot only includes saved eligible data; atomic lock under race. |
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
| AC-32 / 23 | Advance with incomplete participants / reopen | Confirmation; drafts preserved; reopen only before lock. |
| AC-33 / 25–26 | Connect/disconnect, announcement | Presence updates; aggregate completion only; announcement nonblocking. |
| AC-34 / 27 | Refresh/disconnect/restart/retry | Committed state persists; retry idempotent; failed save retains draft; missed events resync. |
| AC-35 / 28 | Duplicate/archive/delete/access toggle | Config-only duplicate; archive preserves owner data; access revoked server-side; delete confirmed. |
| AC-36 / 29 | Export all three formats | Correct section contents; personal default excluded including derivative leaks; safe identities; no secrets. |
| AC-37 / 30 | Visual review each scene | Real model and consistent character, camera, lighting and UI compared to reference, owner approves. |
| AC-38 / 30 | Low graphics/reduced motion/no WebGL | All functions accessible; low mode retains 3D, fallback clearly designated. |
| AC-39 / 02,07,21 | Unauthorized API/channel/capability attempt | Denied; cannot cross room, forge role, guess token or enumerate responses. |
| AC-40 / all | Full multi-browser rehearsal | All seven stages, optional skips, reveal, vote, export, end and archive work; results and evidence recorded. |
