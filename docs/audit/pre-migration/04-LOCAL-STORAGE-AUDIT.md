# Browser storage

Static source audit only. No browser records were read, cleared or imported. LS persists across reloads and usually browser restarts until removal. SS is tab scoped. No app IndexedDB, cookie writes, Zustand persistence middleware or separate Supabase SDK session key found.

| Storage key | Reader and writer | Value and lifecycle | Classification and risk |
|---|---|---|---|
| LS dc:<base>:<master or guest> | services/session stored, authenticate, session, logout | JSON access_token, refresh_token when issued, expires in ms. Login/refresh replaces. Refresh attempted within 60s of expiry. Logout removes. Base is trimmed Supabase URL or rehearsal via nullish fallback. Explicit empty URL may produce an empty segment. | KEEP LOCAL session, critical bearer material. No database import. Preserve namespaces and test rotation across tabs. |
| LS same prefix + :room | App initial state, command response, leave and logout | Last room code, updated after authorized response, removed on leave/logout. No separate TTL. | OPTIONAL LOCAL CACHE. Code alone grants no identity. |
| LS camp-journal:<room UUID>:<member UUID> | Journal shelf/read/replace, drafts.ts | LocalEntry[] with pending, saved, draft, deleted, source. Draft contains kind, raw token, revision, shared, data and optional display values. Written on meaningful change, persistence, reconciliation or discard. No whole-key expiry or leave cleanup. | KEEP LOCAL capability pending replacement. OPTIONAL LOCAL CACHE saved values and recoverable drafts. Highly sensitive, may identify anonymous author and ratings. Server controls submitted truth. |
| LS same journal key + :ballot or :ballot:key | Historical only, no current read/write/remove found | Former ballot and ownership material may exist. Exact legacy payload unknown. No active TTL. | LEGACY COMPATIBILITY, obsolete for new writes. Treat as sensitive and leave untouched. |
| LS dino-audio-v1 | game/audio/manager restore and store subscription | master, bgm, ambient, sfx, muted, discussionMode. Read at startup, validate, replace on update or reset. No TTL. | KEEP LOCAL, low risk. |
| SS journal-area:<room UUID> | Director area | Numeric workspace index written on navigation. | OPTIONAL LOCAL CACHE |
| SS retro-tab:<room UUID> | Retro select | Numeric private review tab. | OPTIONAL LOCAL CACHE |
| SS camp-journal:<room UUID>:<member UUID> | Recap choice effect | [page, publicationEvent], invalid selections fall back to server tab. Different namespace from LS. | OPTIONAL LOCAL CACHE |
| SS <notice UUID> | Announcement Notice | Manual close writes dismissed. Expiry also checked server-side. | KEEP LOCAL, low risk |

No authoritative room state to bulk migrate from LS. Graphics Auto, pause and adaptive low are in-memory useGame values. No persistent graphics key. Supabase user identity and response display anonymity are separate. Shared browser profiles, XSS and backups can expose LS. Preserve old credentials during migration. On authenticated return validate membership and proof on server, reconcile revisions without overwriting newer submissions, prompt for unresolved conflicts, rotate proof only after verified handoff. Define retention and explicit opt-in cleanup later. Never upload an entire storage dump or infer ownership by nickname.
