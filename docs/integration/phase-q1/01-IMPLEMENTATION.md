> Q.2 update. The owner confirmed initial zero rooms and successful base server/public probes, including the intentional HTTP 400 with SQLSTATE 22023. The earlier blocked attempts below describe the AI environment. Use the [automated role checks](../phase-q2/10-LIVE.md) instead of copying JWTs. [Remaining evidence](../phase-q2/13-Q1.md).

# Phase Q.1 — Supabase Project & Database Foundation

16 December 2026. **Incomplete pending live authorization checks.** The product owner completed inspection, dry run and all three migrations in native Terminal. Local project metadata matches. The owner confirmed the three tables and RLS enabled. No migration replay, account creation, data import, commit, push or deployment in this closure pass. Do not use real team data.

The accepted Q.0 architecture uses Auth REST, Vercel's Node API, PostgREST and a Realtime socket. The existing adapter already sent modern secret keys through apikey when stored under a legacy name. It could not use the approved new variables. Q.1 updates both clients, pins the approved host, rejects mixed credential types, restricts public build variables, distinguishes temporary Auth failures and isolates explicit rehearsal. The pre-existing .env.example edit was left intact.

Two original SQL files were retained unchanged. One additive migration, catalog inspection, transaction tests and a redacted connection checker are included. A room aggregate is still authoritative when connected. No speculative normalized tables. No change to game rules, audio, artwork, presentation, UI or report formats.

| Evidence | Status |
|---|---|
| [Git](02-GIT.md) | Local tree and reachable history checked. Remote visibility unverified |
| [Environment](03-ENVIRONMENT.md) and [keys](04-API-KEYS.md) | Local checks passed. Online acceptance unverified |
| [Schema](05-SCHEMA.md), [migration](06-MIGRATION.md), [access](07-RLS.md) | Owner confirmed application. Effective access checks pending |
| [Connection](08-CONNECTION.md) | Codex DNS and CLI credential access blocked |
| [Regression](09-REGRESSION.md) | 130 tests passed locally |
| [Q.2 gate](10-READINESS.md) | Pending foundation evidence and owner review |
