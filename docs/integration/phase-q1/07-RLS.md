# Expected grants and RLS matrix

Owner confirmed RLS is enabled. Matrix shows intended effective privileges after the confirmed migrations. Actual privilege and policy behavior remains unverified.

| Object | anon | authenticated | service_role |
|---|---|---|---|
| public schema | platform defaults, no application object grants | usage | usage |
| camp_rooms | none | none | SELECT INSERT UPDATE DELETE |
| camp_limits | none | none | SELECT INSERT UPDATE |
| camp_ticks | none | SELECT under own_tick | SELECT INSERT UPDATE |
| camp_allowed(uuid) | none | EXECUTE | no explicit grant |
| camp_limit(text,integer) | none | none | EXECUTE |
| camp_notify() | none | none | existing trigger invocation only |

Revoke PUBLIC and named clients explicitly on application tables and functions. No blanket grants, sequences or disabled RLS. Supabase service role is privileged. Authorize and redact in the server even with these policies.

- camp_allowed is a stable SECURITY DEFINER predicate with empty search_path. A trusted migration owner must be able to read the otherwise private aggregate. It returns one boolean for the current Auth UID. Allows owner or roster member subject to access/phase/archive. No raw room return. Q.2 must test revoked master status and role freshness because the predicate checks owner UID, while the API also checks trusted role metadata.
- camp_notify is SECURITY INVOKER with empty search_path, fires after room insert/update and upserts only room UUID and version for gameplay or lobby reaction changes. Existing trigger needs service table privileges. No client may call it. Only ticks should join the Realtime publication.
- camp_limit is SECURITY INVOKER with empty search_path. The privileged adapter uses UID-derived bucket names and maxima 20, 180 and 300. Proposed guard accepts nonblank trimmed names up to 128 characters and maxima 1–300. Atomic upsert uses statement time, saturates above 300, and prevents late statements from reopening older windows. Service-only execution.
- Validate actual function owners, role inheritance and default grants. access.sql probes anon and authenticated without a member identity. foundation.sql checks effective object and column rights, RLS, own_tick, trigger, publication and constraint. Its only write is a random synthetic rate bucket inside a rollback transaction. No live test records created here. Positive multi-user RLS and socket isolation are still required.
