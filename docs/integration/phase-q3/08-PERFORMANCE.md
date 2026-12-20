# 08 API and performance audit

## Measured synthetic service runs

npm run test:multiplayer:local uses the real dispatch logic with memoryStore, a fresh store per profile and bounded waves. One facilitator exercises six stages with concurrent guests, acknowledgments, reopen, publication conflict and ending. Times include in-process CAS contention and intentional jitter, excluding Auth, TCP, HTTP, Supabase and browser rendering. Repeated runs vary.

| Guests | Commands | Median ms | p95 ms | Unexpected errors | Expected denials | Deadline spread ms | Final aggregate UTF-8 bytes |
|---:|---:|---:|---:|---:|---:|---:|---:|
|7|163|18.79|86.79|0|2|0|24239|
|30|508|57.16|106.54|0|2|0|100329|

The denials were nested reopen and a stale publication. In both measured races the save committed first. A separate test forces the close to win. A rejected racing save adds one expected refusal when its persisted answer remains unchanged. No stress requests target hosted Supabase.

## Resource budget

[Supabase pricing](https://supabase.com/pricing) lists 500 MB database size, 5 GB egress, 5 GB cached egress, 50,000 MAU, unlimited API requests and 2 million Realtime messages per month for Free. [Realtime quotas](https://supabase.com/docs/guides/realtime/quotas) list 200 concurrent connections. These are separate limits, not a capacity guarantee. Other project activity, Auth rate limits, row overhead, traffic and delivery fan-out matter.

Estimate for an hour with eight active browsers, one connection each, and seven guest identities plus one host. At 4.5 seconds, fallback reads alone produce about 6,400 calls. Seven heartbeats every 12 seconds add 2,100 calls and up to 2,100 room writes. Each dispatch also checks the rate bucket, revalidates Auth and loads storage. A burst of 100 public changes could add roughly 800 deliveries and up to 800 refetches before coalescing. With an illustrative constant 24,239-byte body, 8,500 room reads alone would transfer about 206 MB uncompressed to the backend before other operations. This is not measured or billable egress. Actual aggregate size changes over time. Monitor the usage dashboard after a live rehearsal.

Room commits previously returned another full JSON aggregate to check row count. They now request only id. Read requests select only body and revision. A duplicate local projection on reads was removed. Rate limiting and full aggregate reads still cost resources. Periodic reconciliation remains necessary because heartbeat expiry and private mutations do not always emit ticks. Do not remove it without hosted measurements. Polling, save, note, lobby reactions and stage controls use the same authorized handler. Draft edits remain browser-local until submission.

## Build

Prior connected build approximately 537.99 kB JS, 174.66 kB gzip. The facilitator workspace now loads on demand in the browser. Static rendering remains synchronous after module resolution. The entry is 288.99 kB and 95.99 kB gzip. The eagerly preloaded JournalResults dependency is 216.34 kB and 68.59 kB gzip. Initial JS therefore totals 505.33 kB and 164.58 kB gzip, about 32.66 kB and 10.08 kB less. Director adds 35.56 kB and 13.46 kB gzip when needed. Total JS across all chunks slightly increased. No warning threshold change. Browser timing is unmeasured. The 13 startup images, journey preload and deduplicated audio warmup remain intact.
