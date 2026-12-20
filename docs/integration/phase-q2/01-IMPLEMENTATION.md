> [Q.2.2 evidence](15-Q22-CLOSURE.md) supersedes prior pending statuses below. Owner confirmed the previous 52/52 live checks, 8/8 catalog assertions and cleanup. The extended runner awaits a separate run.

> **Q.2.1 update** — The owner confirmed all four migrations and the Q.1 foundation checks including cleanup. Earlier pending migration instructions below are historical. Do not replay migrations. [Run the updated security checks](10-LIVE.md). Local baseline now 152 passing tests. Full hosted Q.2 verification is pending.

# Phase Q.2 — Authentication, account seeder and privacy

16 December 2026 · Partial. Local implementation is available for review. The proposed migration has not been applied. Do not use real participants.

The Q.1 provider accepted a confirmed user with an app metadata flag and treated everyone else as a potential participant. It lacked a session cutoff and could authorize edits with a copied capability alone. The connected API now admits anonymous Auth guests or a confirmed, active, session-checked Camp Master. The role table replaces the metadata flag. Membership stays in the protected room. New answer proofs bind the member, room and token. No UI for registration or account management was added.

| Topic | Evidence |
|---|---|
| Authentication and operations | [Auth](02-AUTH.md), [operator guide](03-ACCOUNTS.md), [matrix](08-AUTHORIZATION.md) |
| Storage | [ERD](04-SCHEMA.md), [membership](05-OWNERSHIP.md), [privacy](06-PRIVACY.md), [recovery](07-RECOVERY.md) |
| Execution | [scenarios](09-SCENARIOS.md), [live evidence](10-LIVE.md), [migration gate](11-MIGRATION.md) |
| Review | [regression](12-REGRESSION.md), [Q.1](13-Q1.md), [Q.3 gate](14-READINESS.md) |

Changes include api/camp.ts, server/{supabase,service,camp,journal,room}.ts, src/services/session.ts, src/features/Rooms.tsx, package scripts, ignored evidence paths, SQL, tools, tests and documentation. No new npm dependency, artwork, audio, environment credential or deployment. Preserve all uncommitted Q.1 work, especially the already applied foundation grants file.
