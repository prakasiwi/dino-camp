# Target design for review only

No live schema verified. Retain the aggregate initially to avoid two authorities. Logical fields in [06](06-DATA-MIGRATION-MAPPING.md) do not require a table per activity. All proposed database work is deferred.

```mermaid
erDiagram
 AUTH_USERS ||--o{ CAMP_ROOMS : owns
 AUTH_USERS ||--o{ CAMP_MEMBERS : joins
 CAMP_ROOMS ||--o{ CAMP_MEMBERS : contains
 CAMP_ROOMS ||--o| CAMP_TICKS : invalidates
 CAMP_ROOMS ||--o{ RESPONSE_PROOFS : protects
 CAMP_ROOMS ||--o{ COMMAND_RECEIPTS : deduplicates
```

| Relation | Keys, constraints, indexes | Access and change |
|---|---|---|
| auth.users (managed) | id UUID PK, confirmed email and trusted app metadata or anonymous identity | Auth-managed sessions. Admin provisioning only for staff. No public profile table required. |
| public.camp_rooms (001) | code PK uppercase alphanumeric length 4, id UUID unique, owner_id FK auth.users, camp_by_owner, revision bigint default 1, body JSONB. Existing header equality CHECK. | Keep RLS deny direct clients, server-only reads/writes. Add schemaVersion, validated required JSON types/keys and positive revision after backfill. Preserve owner and prevent code reuse collisions. Index ending deadline only if scheduled scans require it. Never replicate body. |
| public.camp_ticks (001/002) | room_id PK FK rooms.id cascade, version bigint | Keep trigger and authorized SELECT only during transition. Validate active membership and owner role inside helper, replicate ticks alone. Do not expose payloads. |
| public.camp_limits (001) | bucket text PK, period timestamptz, hits integer | Service RPC only. Add positive bounds, retention and period index if needed. No replication. |
| private.camp_members (proposed) | room_id FK rooms.id, user_id FK auth.users, member_id UUID, active flag. Composite PK room_id/user_id and unique room_id/member_id, reverse index user_id/room_id. | Use for membership and channel policy only after transactionally backfilled. Reuse public roster UUID. Move UID join out of body at cutover, one authoritative mapping. No direct reads, writes or replication. Preserve disconnected members. |
| private.response_proofs (conditional) | room_id FK rooms.id, proof_hash, private response UUID, revision. PK room_id/proof_hash, unique room_id/response UUID. | Only if splitting digest map out of JSONB. No public author FK. Server validates room membership plus proof. Never expose to staff, clients, archives, ticks or logs. Optional recovery escrow needs separate privacy approval. |
| private.command_receipts (proposed if durable retries required) | room_id FK rooms.id, request UUID, operation, result version, expiry. PK room_id/request UUID, expiry index. | Server RPC only, reject actor/scope mismatch, store no response content or author correlation. Short retention, no replication. Reuse ending ID for ending retry. |

Enable RLS and revoke client grants on every new private relation. Use fixed search paths, qualified names and minimal execute grants. Isolate server credentials. Keep membership and body mutations in one transaction. Lock target room, verify actor, version, active phase, timer, note/response revisions and publication state, then write and notify once. Obtain actor from verified Auth, never client-provided UID. Preserve historical records, ballots, preparation, reviews, matches and actions within the versioned document. Add indexes based on measured access patterns. No separate facilitator profile, durable reactions table or export store needed at baseline.
