# Logical database specification
Proposed schema; implement SQL migrations with constraints, RLS, indexes and transaction tests. UUID PKs unless stated. Timestamps only where operationally necessary; do not expose response submission timestamps. Private tables inaccessible directly to guest/facilitator clients; use narrow RPC/functions. Avoid attaching author metadata to anonymous response, including indirect joins or source links. Cascade deletion with explicit retention policy.

| Table | Key columns / constraints |
|---|---|
| facilitator_profiles | auth_user_id PK, display_name; configured owner accounts only |
| rooms | id, owner_id, name, edition, normalized_code, status, join_open, late_join, participant_limit, recap_access, audio defaults, duration, description; partial unique active code |
| room_members | id, room_id, guest_auth_id, nickname, character_id, lobby_ready; unique(room_id, guest_auth_id) |
| room_runtime_states | room_id PK, active_stage, phase, version, paused, deadline, remaining_seconds, active_tab, opened_tabs, reveal cursors |
| room_stage_progress | room_id, member_id, stage, completed flag; unique triple; never return per-person gameplay completion to facilitator |
| room_events | id, room_id, version, event type, safe payload; no private answer events |
| responses | id, room_id, stage, category, visibility, display_identity JSONB, payload JSONB, schema_version, revision; no author ID for anonymous |
| response_capabilities | response_id PK, token_digest; server-only; independent per response |
| recap_snapshots | id, room_id unique, locked_version |
| recap_entries | public_entry_id, snapshot_id, stage, category, visibility, safe display_identity, sanitized payload, reveal order; no author/token/source-link metadata |
| discussion_notes | id, room_id, source recap entry/group, title, notes, conclusion, follow_up flag, sensitivity flag |
| discussion_groups | id, room_id, title; junction table for public recap entry membership |
| knowledge_matches | id, room_id, knowledge_entry_id, learning_entry_id, note; safe public IDs only |
| improvement_candidates | id, room_id, title, description, safe source references, sensitivity flag |
| voting_sessions | id, room_id, status, version; candidate set frozen at open |
| ballot_entitlements | voting_session_id, member_id, issued/used entitlement state; never exposed to facilitator, no ballot ID mapping |
| ballots | id, voting_session_id, distinct candidate IDs (0–3), edit capability digest; no member ID in ballot |
| action_items | id, room_id, title, objective, description, safe source, priority, PIC nullable, target_date nullable, success criteria, status, sensitivity flag |

Responses hybrid model: validate discriminated schema per stage/type with strict unknown-field rejection, trim text, safe lengths, enum values, HTTP/HTTPS URL parsing, room-specific recipient IDs checked, rating integers 1–5. Do not accept client-supplied anonymous display identity or shared nickname; server assigns safe alias or derives current member identity. Shared response stores approved display identity; switching to Anonymous removes shared identity and any author link from response record. No cross-response anonymous IDs in public snapshot. For private source-copy drafts, linkage remains local, not in published entries.

Scalar rating forms need one active rating per participant per question, but do not store member ID beside anonymous values. Proposed: issue one entitlement per member/question (or stage rating bundle), redeem into anonymous response with capability, no direct mapping in result store; edits use capability. Enforce entitlement issuance/redemption and dedup in transactions. Similar flow for one wish and voting. Strong unlinkability against privileged operators requires additional protocol review; see PRIVACY.

Indexes: room owner/status, active code, membership lookup, room/stage/category responses, snapshot/reveal order, room action/candidate lookups. All FK room consistency validated. Transaction for lock snapshot, advance, reopen, ballot close, deletion. Never use counts of missing responses as zero values. Include denominator of valid ratings in aggregates; small-group suppression policy below.
