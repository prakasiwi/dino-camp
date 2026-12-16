# Persistence and recovery

Sources traced through src/services/session.ts, App, Journal, api/camp.ts, server/service.ts, room.ts, camp.ts, journal.ts, publication.ts, report.ts and both Store implementations. [06](06-DATA-MIGRATION-MAPPING.md) expands each group into fields.

| Code and current authority | Refresh | Browser close | Server restart | Browser storage loss | Cross-browser |
|---|---|---|---|---|---|
| R, rehearsal maps of rows, sessions, counters | Same local token | Same within session TTL | Lost | Server retains until restart, identity lost | Connected browsers share process |
| D, configured Auth and PostgreSQL room body via REST | Refetch | Refresh token required | Database intended durable | Record remains, guest recovery uncertain | Authorized reads via ticks/poll |
| L, localStorage | Yes | Normally yes | Yes, local only | Lost | No |
| S, sessionStorage | Same tab | No guarantee | Same tab | Lost | No |
| M, React/Zustand or playback state | Reset | Reset | Browser may retain until reload | Live memory only | No |
| F, bundled files and manifests | Reload | Reload | Reload | Refetch | Same build |
| X, browser downloads | Outside app | File retained | File retained | Independent | Only if transferred |

R and D are alternative server authorities for every room field. No remote durability was tested. Vite can connect to D or run explicitly enabled loopback R. Development review uses synthetic fixtures and injected memory storage. Production never silently selects R. Missing configuration raises an error. No production or product-owner data classification was inferred from a local simulation.

Auth provider or rehearsal maps issue sessions. L caches tokens, room pointer, owner response material and audio settings. F defines stages, form constraints, team options, rewards, art and audio. Room configuration, owner, membership, ready, presence timestamps, identities, phases, progression, earned rewards, suspended timer, publication intent, journal, summaries, notices, ending, private notes and historical workflows are R/D. Server dispatch reads by code, validates actor and room, computes a view or commits a revision. Browser holds M projections and local optimistic UI only. Leave disconnects local access. Durable roster removal is not a normal leave operation. Late join checks open, archive, phase, capacity and late configuration.

Participant drafts are L only. Submitted data resides in R/D by digest with L copies. Own reads compare revisions while unlocked. My Journal depends on local material especially after lock. The browser cannot reconstruct a lost capability from the room code. Rating slots are separate from publishable snapshots. Acknowledgements count for completion and are absent from stories. Groups and aggregate summaries derive from eligible closed submissions, not local drafts. Response visibility and shared notes are distinct. Reopen suspends one context, preserves other progress in members, refreshes the snapshot and drops affected selections. No independent analytics database.

Notices use UUID, text and expiry five seconds ahead. Creation can be inferred, no separate created field. Dismissal is S. Reaction fields and heartbeat timestamps are written to the room despite transient semantics. Online is derived from seen within 30 seconds. Jump, Wave, Laugh and Happy visuals, travel, weather previews, ending clocks, deduplication and idle loops are M. S selects journal and facilitator views. Ending stores start, deadline, event and named roster. Wishes derive from selected wish entries, never from roster order. Completed journal derives from retained state. Export requests generate filtered report objects on demand and X files locally. No separate durable report file catalog found.
