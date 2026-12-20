> Q.2 update. The owner confirmed initial zero rooms and successful base server/public probes, including the intentional HTTP 400 with SQLSTATE 22023. The earlier blocked attempts below describe the AI environment. Use the [automated role checks](../phase-q2/10-LIVE.md) instead of copying JWTs. [Remaining evidence](../phase-q2/13-Q1.md).

# Connection verification

The local CLI markers identify dino-camp, zuzwmzqtsneakxbesipr. The owner confirmed Singapore, matching migration histories, all three tables and RLS enabled. See [migration evidence](06-MIGRATION.md). No migration should be repeated.

| Closure probe | Result |
|---|---|
| URL, key formats, link markers, local bundle scan | Passed |
| Hosted Auth settings with publishable key | Blocked by ENOTFOUND before HTTP |
| Hosted CLI catalog inspection | Blocked before SQL execution. This environment cannot access the native CLI login |
| Secret REST and RPC, public and signed-in denials | Not executed live |
| SQL privileges, role tests, rate limiting, trigger and publication | Reviewed locally, execution pending |
| Dashboard defaults, cross-room isolation, real socket delivery | Not independently verified |

## Native macOS Terminal

Use the authenticated terminal with the existing local configuration. Check the linked project and stop on unexpected output or permission changes.

```sh
cd /Users/doters/Documents/project/dino-camp
bash tools/q1-closure.sh
```

This rebuilds, scans, inspects the pinned catalog read-only, runs access.sql and foundation.sql separately with rollback, then checks the API. Review the catalog against [05](05-SCHEMA.md) and [07](07-RLS.md). Confirm the three migration versions, keys, indexes, constraints, function ownership and settings, trigger, publication membership and effective privileges. Check dashboard Data API enabled, automatic grants off and automatic RLS on. The rate test uses a random bucket, checks allow then reject and verifies rollback. No room data is imported.

If the CLI cannot run multi-statement transactions, use the approved project's SQL Editor. Run each complete file separately in order, including BEGIN and ROLLBACK where present. Use supabase/tests/inspect.sql, supabase/tests/access.sql and supabase/tests/foundation.sql. Stop on SQL errors. Run `node tools/q1-check.mjs --live` separately for the base API checks.

Use only existing synthetic sessions for the two additional tests. Enter the matching user access token at the hidden terminal prompt. Never use API keys as session tokens or share tokens, raw logs or private data. Leave a role pending if no such session exists.

```sh
bash tools/q1-closure.sh ordinary
bash tools/q1-closure.sh guest
```

Record only sanitized pass/fail results per role. Public access without a session differs from a signed-in anonymous Auth guest. Zero-row probes test raw grants without fetching answers. Denials alone cannot establish application projection safety or cross-room isolation. No live users are created.
