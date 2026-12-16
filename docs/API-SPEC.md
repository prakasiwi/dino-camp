# Proposed API/RPC and realtime contracts

## Phase P · Current rules

Owner commands use POST /api/camp and room version checks. tab takes zero-based target 0–5 and shared true to show or false to hide. Omitted shared retains legacy show behavior. reopen takes one-based target, confirm true and value in whole minutes. next ends the temporary stage. Views expose opened, publicationEvent, suspendedStage, travelFrom and earned. Private suspension data stays server-side. Realtime prompts an authorized refetch.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

POST /api/camp uses owner-only visibility with room version, preparation revision, target stage 1–6, boolean shared and either an entry id or category value. Bulk reflection changes are rejected. tab accepts a zero-based discussion index 0–5 at Campfire. next into stage seven closes editing atomically. end requires confirm true, is owner-only and returns one stable ending event. read returns filtered entries, metrics, notes and ending metadata. Participant requests never receive the private selected list. Previous review, lock, reveal and wishes commands are retired.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

POST /api/camp accepts owner-only op note with target 1–6, value up to 2000 characters, boolean shared and the current per-note revision starting at zero. A stale revision fails. The response includes the new revision and filtered view. Existing tab commands require a locked recap and allow the next or a previously released section. Individual reveals remain separate. Save and own can return displayDino for authorized private previews.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Decision L · 14 December 2026

POST /api/camp authenticates every request. Owner commands carry room version. Private record, remove, reviewed, first and withhold also require preparation revision and target stage 1–6. Record takes value, data, refs and optional id or merge. Publish takes id, revision and confirmation. Tab targets 0–5. Reveal and focus select authorized sources. VoteOpen confirms a frozen list, actions closes voting, wishes starts the sky and end completes. Export value selects Summary, Journal or Archive. Complete requires a saved capability for stages 1–6. React accepts wave, jump, laugh or happy without version matching, with 350 ms server spacing and 180 requests per minute.

This revision takes precedence over conflicting earlier text below.

Names indicative; implement via Supabase RPC/Edge Functions, not necessarily REST paths. Every request authenticates role or guest membership; response capability additionally required for own response operations. Errors return safe code/message without private data. Commands include idempotency key where needed and expected room/response version on conflicting writes.

| Command | Actor | Input → output |
|---|---|---|
| createCamp / duplicateCamp | master | config or source room → room summary/code |
| listCamps / getCamp | master | filters / room → owner-scoped summary |
| joinCamp | guest | code, nickname/character selection flow → membership/session; generic invalid code error |
| updateIdentity / setReady | guest | room, identity or readiness → own lobby state |
| getRuntime | member/master | room → safe current stage, phase, version, timer and access |
| startAdventure / advanceStage | master | room, version, target/confirmation → state |
| pause / resume / extendTime | master | room, version, duration → state |
| setJoinAccess / announce | master | room, flag or text → safe event |
| createResponse | guest | room, validated type/payload/visibility, capability digest/idempotency → response ID and safe own record |
| readOwnResponse / updateResponse / deleteResponse | guest | room, response ID, capability, revision, patch → own result |
| begin / complete | guest | current stage only, idempotent acknowledgment, no Skip or answer summary |
| read | master | total, finished and participant lifecycle status only |
| reopen / closeEdit | master | version and earlier stage → permission without travel or timer mutation |
| openFinalReview / openRecap | master | room/version → phase; atomic lock+snapshot on recap |
| openTab / revealNext | master | room, tab/type, expected version → released content/cursor |
| getRecap | member/master | room, released tab, page/filter → safe released entries and aggregates |
| saveNote / groupEntries / matchKnowledge | master | room, safe entry IDs, content → saved record |
| createCandidate / openVoting | master | room, candidate list → voting phase |
| issueVoteEntitlement | guest | room/voting session → single-use entitlement |
| submitBallot / editBallot | guest | entitlement or edit capability, distinct candidate IDs → acknowledgement only |
| closeVoting / getVotingResults | master / authorized member | room/session → aggregate only after close |
| saveAction / updateActionStatus | master | room, action fields → action |
| endAdventure / setRecapAccess / archiveCamp / deleteCamp | master | room, version, flag/confirmation → safe state |
| exportReport | master | room, format, selected sections → authorized file, no public URL by default |

Response capability generated client-side using cryptographic RNG (proposed 256 bits), kept before sending; backend stores hash, compares securely; raw token sent only for ownership verification over TLS, never URL/log. Retry uses same id and capability. Prevent replay/duplicate create. Membership alone never permits reading/updating arbitrary response IDs. Shared identity derived server-side. No direct table selects for raw responses/ballots. Rate limits on join, auth, token checks, reaction spam and writes. Room code not authorization credential.

Private channel `room:<id>` membership authorization; only trusted backend can emit authoritative state events. Safe public reaction may be client-originated with validation/rate limit. Events include eventId, roomId, stateVersion, eventType, serverTime, safe payload. Events: MEMBER_JOINED, PRESENCE_CHANGED, LOBBY_READY_CHANGED, PUBLIC_REACTION, STAGE_CHANGED, TIMER_CHANGED, PAUSE_CHANGED, ANNOUNCEMENT, PROGRESS_AGGREGATE, FINAL_REVIEW_OPENED, RECAP_OPENED, TAB_OPENED, ENTRY_REVEALED (public ID only or safe released entry), VOTING_OPENED, VOTING_CLOSED, CLOSING_STARTED, ROOM_ACCESS_CHANGED. No private answer submission or per-user completion event. Fetch authorized state on reconnect and version gaps. Reject cross-room requests even if IDs are valid. Export authorization rechecked when generating/downloading.
