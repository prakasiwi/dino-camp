# Database and ERD

Repository design, pending remote approval.

```mermaid
erDiagram
  AUTH_USERS ||--o| CAMP_MASTERS : provisioned
  AUTH_USERS ||--o{ AUTH_SESSIONS : authenticates
  AUTH_USERS ||--o{ CAMP_ROOMS : owns
  CAMP_ROOMS ||--|| CAMP_TICKS : invalidates
  CAMP_ROOMS ||--o{ JSON_MEMBERS : contains
  CAMP_ROOMS ||--o{ JSON_RESPONSES : contains
```

JSON nodes are embedded in the existing restricted aggregate. camp_limits remains keyed by bucket. camp_masters.user_id is a UUID primary key referencing auth.users with delete restriction. Active defaults false. sessions_after is a non-null server timestamp. PK lookup suffices. RLS has zero client policies. Service role receives SELECT and limited column INSERT and UPDATE. No DELETE grant. No new sequences or private schemas.

camp_rotate_sessions is an invoker trigger on active updates. camp_is_master is a fixed-path definer checking only auth.uid(), the JWT session ID, session creation/expiry, account status and confirmed email. camp_allowed retains the original signature and own_tick policy. It checks the current owner session or guest claim with membership and room access. Both boolean functions need definer reads of protected rows. Only authenticated clients receive explicit execute. Verify ownership and permissions via catalog. Realtime publishes camp_ticks only. Q.1 grants otherwise stand.
