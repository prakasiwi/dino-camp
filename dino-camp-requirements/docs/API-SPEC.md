# Proposed API/RPC and realtime contracts
Names indicative; implement via Supabase RPC/Edge Functions, not necessarily REST paths. Every request authenticates role or guest membership; response capability additionally required for own response operations. Errors return safe code/message without private data. Commands include idempotency key where needed and expected room/response version on conflicting writes.

| Command | Actor | Input → output |
|---|---|---|
| createCamp / duplicateCamp | master | config or source room → room summary/code |
| listCamps / getCamp | master | filters / room → owner-scoped summary |
| joinCamp | guest | code, nickname/character selection flow → membership/session; generic invalid code error |
| updateIdentity / setReady | guest | room, identity or readiness → own lobby state |
| getRuntime | member/master | room → safe current stage, phase, version, timer and access |
| startAdventure / advanceStage / reopenStage | master | room, version, target/confirmation → state |
| pause / resume / extendTime | master | room, version, duration → state |
| setJoinAccess / announce | master | room, flag or text → safe event |
| createResponse | guest | room, validated type/payload/visibility, capability digest/idempotency → response ID and safe own record |
| readOwnResponse / updateResponse / deleteResponse | guest | room, response ID, capability, revision, patch → own result |
| completeStage | guest | room/stage → own completion, aggregate count only to room |
| getProgressAggregate | master | room/stage → total/completed; no individual response details |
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
