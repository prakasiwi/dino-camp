# Foundation schema and ERD

The owner confirmed the three tables and enabled RLS on the linked hosted project. Column, constraint and relation details below come from migration SQL pending live catalog verification.

```mermaid
erDiagram
  AUTH_USERS ||--o{ CAMP_ROOMS : owns
  CAMP_ROOMS ||--o| CAMP_TICKS : invalidates
  CAMP_ROOMS {
    text code PK
    uuid id UK
    uuid owner_id FK
    bigint revision
    jsonb body
  }
  CAMP_TICKS {
    uuid room_id PK,FK
    bigint version
  }
  CAMP_LIMITS {
    text bucket PK
    timestamptz period
    integer hits
  }
```

auth.users is provider-managed. camp_rooms.code matches four uppercase alphanumerics. id is unique. owner_id references auth.users(id) and camp_by_owner indexes listing. revision starts at 1 and is checked during conditional updates. Application body has no SQL default. It preserves members, stage and suspended context, timers in epoch milliseconds, responses by capability digest, snapshot, selections, opened tabs, notes, legacy workflows and ending. Do not expose this JSONB through a public policy. Gameplay version can remain constant while storage revision changes.

camp_ticks references the unique room UUID with cascading deletion and has no response columns. camp_limits is independent and uses minute buckets. No identity sequences or extra application extensions required. Existing SQL equality checks can accept missing JSON keys through SQL NULL. The third migration additionally requires identity keys, object members, positive revision and integral positive gameplay version. No data rewrite. Validate historical rows before applying to any populated schema.

Defer private.camp_members until membership policies need an independent mapping. Defer private.response_proofs until Q.2 addresses identity separation and recovery. Preserve existing proof digests without exposing user joins. Evaluate private.command_receipts against retry needs in Q.3. No new tables for these concerns now.
