> [Final acceptance](14-READINESS.md) supersedes the pending items below. The Product Owner confirmed 59/59 security scenarios including rejoin and wish privacy, 8/8 catalog checks, cleanup and manual approval.

> [Q.2.2 evidence](15-Q22-CLOSURE.md) supersedes prior pending statuses below. Owner confirmed the previous 52/52 live checks, 8/8 catalog assertions and cleanup. The extended runner awaits a separate run.

# Live security evidence

## Q.2.1 — CLI 3.6.0 verification

The owner confirmed all four migrations applied, matching histories, four tables with RLS, Q.1 foundation checks, base probes and synthetic cleanup. The previous full run stopped before creating Q.2 fixtures. The CLI rejected a DO block under --read-only. The latest local CLI probe required a login. Full hosted results are pending.

Run only the following in native Terminal. No migration operation is needed.

```sh
cd /Users/doters/Documents/project/dino-camp
npm run test:security:live
```

1. Read-only inspect.sql metadata goes to a private catalog file in .q2-evidence. The terminal prints the path. It is diagnostic output.
2. Review and confirm access.sql and foundation.sql in the hosted CLI. They use transaction-local roles, permission exceptions and a rate-limit subtransaction. The outer transactions roll back. The base API checks run next.
3. Read-only q2.sql emits eight verdicts for RLS, policies, publication, trigger, role function, service writes and both client roles. Each expected PASS must appear once. A null condition yields FAIL. The Node validator and shell pipefail stop on missing, failed, repeated or unexpected verdicts or a CLI error.
4. Only after the checks succeed, type TEST to authorize isolated fixture creation and scoped cleanup. Review the exact cleanup transaction when the CLI prompts. The generated SQL validates the rate bucket removal before commit. Auth deletion follows room checks.

The Q.2.1 local suite passed 152 tests including simulated CLI failure paths and connected-store ownership checks with mocked HTTP. These do not establish live SQL, Auth or Realtime results.

The wrapper rebuilds, checks project markers, runs catalog and transactional Q.1 SQL checks and base probes. Full mode verifies the new role catalog. Review the target before typing TEST. No manual JWT extraction. The runner uses Auth Admin, anonymous signup, REST, actual server authentication and dispatch code, then two Realtime subscriptions. It does not test deployed HTTP routing. The Supabase CLI may require confirmation for exact fixture cleanup.

Each run records a private .q2-evidence/<run>/result.json with IDs, checks and cleanup flag. Require completed and clean true and exit code zero. Keep the folder private. If interrupted, compare only the listed IDs with the run marker, synthetic email suffix and guest metadata. Review cleanup.sql if generated, remove only matched fixture rooms and associated ticks, exact role and limiter rows, then exact Auth users through Admin. Never delete by name pattern. Interrupted network responses can leave unknown IDs. Reconcile them manually before retrying. Never publish raw logs or the private manifest.
