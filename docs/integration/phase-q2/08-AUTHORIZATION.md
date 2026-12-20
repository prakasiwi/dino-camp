# Command authorization matrix

Only POST JSON to /api/camp. All rows except public preflight require verified credentials. Ordinary and disabled users have no room commands. A different owner, a nonmember or a member of another room is denied private operations. Privileged service credentials appear only behind the server. Unknown operations fail closed.

| Commands | Permitted caller | Guard |
|---|---|---|
| check | Public visitor or guest | Public eligibility only, existing guest may recover via membership |
| list, create | Active master | Filter by UID or set owner UID |
| continueCamp | Verified guest member | Exact room UUID and code, membership, read access, last-seen revision retry, no allocation |
| join | Guest | Joinable room or existing membership |
| read | Owner or member | Filtered view, access and archive rules |
| identity, ready, react | Member | Own lobby state, reaction cooldown |
| begin, complete, save, withdraw, own | Member | Current stage and completion rules, capability and binding where applicable, own restricted by lock |
| ping, vote | Member | Presence or historical ballot phase only |
| access, archive, delete, joinAccess | Owner | Lifecycle, confirmation and revision where required |
| next, reopen, pause, resume, extend, announce | Owner | Version, state, duration, single suspension |
| note, visibility, tab, end | Owner | Closed stage or Campfire guards, note/preparation revision, ending idempotency |
| record, remove, reviewed, withhold, first, publish | Owner | Historical preparation and authorized references |
| voteOpen, actions, status | Owner | Historical workflow guards |
| export | Owner | Scope, confirmation for Archive, filtered report |

Rate buckets per minute are 20 for join/check/continueCamp, 180 for reactions and 300 for other commands. Public preflight uses a separate 20 bucket. Supabase controls Auth request throttling. Legacy commands remain for compatibility. No new UI enables them. No direct client grants on room, role or rate-limit tables.
