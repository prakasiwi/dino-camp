> **Q.2.1 update** — The owner confirmed all four migrations and the Q.1 foundation checks including cleanup. Earlier pending migration instructions below are historical. Do not replay migrations. [Run the updated security checks](10-LIVE.md). Local baseline now 152 passing tests. Full hosted Q.2 verification is pending.

# Pending migration review

The three Q.1 versions are owner-confirmed applied. Do not replay or edit them. Only 20261216000200_master_sessions.sql is proposed. See [ERD](04-SCHEMA.md). It adds one table, one rotation trigger and two functions, and replaces camp_allowed with a tighter predicate. It does not update room data, import users or assign roles.

Run `bash tools/q2-security.sh inspect` in the root. It checks the local reference, lists linked migration history, inspects metadata and Auth column compatibility, and requests a dry run. This workspace could not execute a remote dry run. Verify the account organization, Singapore dino-camp and zuzwmzqtsneakxbesipr before proceeding. Stop on pre-existing Q.2 objects, unexpected accounts, rooms, migration divergence, missing Auth permissions or other pending migrations. Existing metadata-only staff would lose access. Reconcile explicitly.

Obtain Product Owner approval of the exact diff and dry run first. Only after that approval, from the same verified link, use the following commands.

```sh
test "$(cat supabase/.temp/project-ref)" = zuzwmzqtsneakxbesipr && supabase db push --remote=zuzwmzqtsneakxbesipr
supabase migration list --remote=zuzwmzqtsneakxbesipr
npm run test:security:live
```

Review the CLI proposal again before accepting. On failure stop writes and inspect catalog and history. Keep restrictive grants and data intact. Use an approved forward correction. Do not reset, repair history, drop roles or restore a weaker owner policy.
