# Migration record — verification only

The product owner confirmed CLI authentication and link, Singapore project dino-camp, initial remote inspection, successful dry run, application of all three versions without errors, matching migration lists, the three expected tables and RLS enabled for each. Local metadata independently confirms the project name and reference zuzwmzqtsneakxbesipr. Installed Homebrew CLI path identifies version 3.6.0. No further migration planned. Do not replay the DDL, reset or repair history.

| File | Review |
|---|---|
| 202612140001_camp.sql | Creates room, tick and limit tables, grants, RLS, owner/member predicate, rate limiter and trigger. Requires auth.users, auth.uid(), platform roles and supabase_realtime. Original service GRANT ALL is broader than necessary. Trigger function initially inherits default execution rights but returns trigger only. |
| 202612140002_transient_reactions.sql | Replaces the same trigger function to support lobby reaction invalidation. Requires first migration. |
| 20261216000100_foundation_grants.sql | Applied. Restricts service access and trigger execution, restates RLS and schema usage, validates required JSON structure and bounds counter input. ALTER constraints take locks. No data deletion. |

The first two IDs use twelve digits and the third fourteen. Preserve their exact names. Source presence is separate from Git tracking. The applied third file is still untracked in this working tree. Include it in a future reviewed commit before relying on a fresh clone.

## Remaining verification

Follow [the verification-only runbook](08-CONNECTION.md). No application row is needed. inspect.sql reads system metadata and counts. access.sql checks roles and uses LIMIT 0 for sensitive projections. foundation.sql checks effective grants, constraints, indexes, trigger, function security and Realtime publication. The single synthetic limiter bucket uses a fresh UUID and a collision check. Two calls within one statement must allow then reject. A deliberate subtransaction exception rolls the bucket back, an assertion checks absence, and the enclosing transaction ends in ROLLBACK. Any other error propagates. Do not run selected fragments or replace rollback with commit. No persistent test records were created in this environment.

The scripts require a session supporting multiple SQL statements, SET LOCAL ROLE and rollback. Use the verified project's SQL Editor for each complete file separately if CLI execution does not support those operations. Keep responses and secrets out of evidence. If checks fail preserve data and record the failing assertion for review before corrective work.
