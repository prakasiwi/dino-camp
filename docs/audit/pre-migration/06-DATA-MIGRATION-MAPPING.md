# Existing-to-target mapping

R/D refers to rehearsal process memory or configured database as in [03](03-CURRENT-DATA-INVENTORY.md). Existing rooms means public.camp_rooms.body unless a header field is specified. All SQL names refer to repository definitions, never observed live state. Conditional means inventory records and authorize transforms first. No automatic import.

| Data Entity | Current Storage | Current Schema | Current Source of Truth | Existing Supabase Table | Target Storage | Migration Required | Sensitive Data | Migration Strategy | Risk |
|---|---|---|---|---|---|---|---|---|---|
| Facilitator account | Auth or R | Auth email + password, confirmed email, app_metadata.camp_master | Auth provider | auth.users | auth.users | conditional | restricted | admin provision and verify claim, no public role assignment | privilege escalation |
| Guest identity | Auth or R | anonymous signup UID, rehearsal random UID | Auth provider | auth.users | auth.users | conditional | restricted | retain existing project UID, no matching by name | orphan guest |
| Room creation and ownership | R/D | code, id, ownerId, config.name/edition/description/limit/duration/music/sfx/late | server | camp_rooms | rooms | conditional | restricted | preserve UUID/code, verify owner FK and unique codes | wrong owner |
| Room lifecycle | R/D | phase, version, archived, access, open, revision | server | camp_rooms | rooms | conditional | restricted | preserve phase and separate storage and gameplay counters | stale overwrite |
| Membership | R/D | members[uid].id/name/dino/ready | server | camp_rooms | members | conditional | restricted | retain public ID, privately bind verified UID; enforce join limits and leave policy | cross-room correlation |
| Presence | R/D | seen and 30s online derivation | server | camp_rooms | presence | no history | restricted | expire heartbeat, keep roster on disconnect | stale online |
| Reactions | R/D | reaction, reacted, reactionTick | server | camp_rooms | private broadcast | no history | restricted | deduplicate and throttle, discard old events | replay |
| Progress | R/D | stage, highest, travelFrom, members.started/completed/earned/skipped | server | camp_rooms | rooms | conditional | restricted | preserve stage numbers and earned set, no duplicate rewards | reset |
| Timer | R/D | until epoch ms, paused, remaining ms | server | camp_rooms | rooms | conditional | restricted | server time and atomic extend, preserve paused remainder | clock drift |
| Submitted answers | R/D | responses[digest] kind/data/shared/revision/deleted/recipientNames | server | camp_rooms | rooms | conditional | restricted | validate by kind, retain historical extra fields, tombstones, recipient names | content loss |
| Ownership | R/D | SHA256 token digest, member.issued, sourceId | server | camp_rooms | rooms or private proofs | conditional | restricted | preserve proof, verify membership and revision on every write | capability theft |
| Identity choice | R/D | shared, author, dino, sourceId | server | camp_rooms | rooms | conditional | restricted | keep aliases, rotate public ID on change, no author backfill | reidentification |
| Ratings | R/D | ratings[slot], source, replacedMetrics, legacy combined data | server | camp_rooms | rooms protected fields | conditional | restricted | latest per metric, verify distinct contributors before output | small samples |
| Nothing to disclose | R/D | data.decline | server | camp_rooms | rooms | conditional | restricted | completion only, exclude from snapshots | coercion |
| Reopen | R/D | reopened, suspended.id/stage/phase/version/remaining/paused/opened, editableSource | server | camp_rooms | rooms | conditional | restricted | one transaction, preserve other member completion, reset target only, restore on next | timer loss |
| Publication | R/D | opened[], tab, publicationEvent | server | camp_rooms | rooms | conditional | restricted | keep ordered zero-based tabs and independent show and hide | hidden disclosure |
| Selections | R/D | selected, revealed, snapshot[].id | server | camp_rooms | rooms | conditional | restricted | fallback to revealed on legacy read, invalidate modified and new entries including wishes | overpublication |
| Grouping | R/D | snapshot, metrics, form tab, activity and weather values | server | camp_rooms | derived from rooms | conditional | restricted | recompute only active snapshots after closure, compare counts | incorrect grouping |
| Discussion | R/D | notes[stage].text/shared/revision | server | camp_rooms | rooms | conditional | restricted | default private, revision check, require published tab | private text |
| Notices | R/D | notices[].id/text/expires and notice | server | camp_rooms | rooms | conditional | restricted | retain active only, no replay after expiry | stale alerts |
| Ending | R/D | ending.id/start/until/roster[].name,dino and phase | server | camp_rooms | rooms | conditional | restricted | retain all roster entries, deadline settlement by event ID | duplicate cinematic |
| Wishes | R/D | wish kind tab 6 and selected IDs | server | camp_rooms | rooms | conditional | restricted | only authorized submissions with alias after end trigger | author inference |
| Published journal | R/D | opened, revealed, notes, metrics, snapshot, ended phase | server | camp_rooms | rooms | conditional | restricted | freeze approved projection at settlement, preserve hidden stages | historical drift |
| Archive and history | R/D | prep, history, records, ballots, results, current, pendingDrafts | server | camp_rooms | rooms | conditional | restricted | preserve private data and legacy formats, authorize separately | private export |
| Report metadata | R/D | config, phase, member count, scope, sections | server | camp_rooms | derived from rooms | conditional | restricted | regenerate filtered report or retain approved historical output | scope mismatch |
| Invalidation | R/D | room_id, version | server | camp_ticks | camp_ticks | conditional | restricted | verify notification after commit | lost updates |
| Rate limits | R/D | bucket, period, hits | server | camp_limits | camp_limits | conditional | restricted | retain server-only limits, expire by policy | unbounded keys |
| Auth sessions | LS | access/refresh/expiry and room pointer | provider | Auth managed | local session | no | high | preserve namespace and validate refresh | lost access |
| Owner copies and drafts | LS | LocalEntry[] | local drafts, server revisions | submitted only in camp_rooms | local recovery | no bulk | high | reconcile by proof | device loss |
| Legacy ballot keys | LS | unknown | historical | ballots in body | retain locally | review | high | do not infer voters | linkage |
| Navigation and dismissal | SS | area, tab, event, dismissed | device | none | SS | no | low | validate against current access | stale tab |
| Audio | LS | master, bgm, ambient, sfx, muted, discussionMode | device | none | LS | no | low | preserve local mix | unwanted sync |
| Graphics and motion | M | quality, low, pause | device | none | device | no | low | retain current reset behavior | UX |
| Stage definitions and choices | F | forms, weather, team, rewards | source | none | versioned code | no | team names | preserve identifiers | schema drift |
| UI, audio and animation clocks | M | map/river steps, cue keys, transitions | browser | none | memory | no | local | derive from authoritative event | replay |
| Files | X | MD, SpreadsheetML XML, print | authorized projection | none | local download | no | high | never import automatically | uncontrolled copies |
| Review fixtures | F and M | synthetic View | dev only | none | dev | no | synthetic | exclude from production | pollution |
