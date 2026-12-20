# Facilitator runbook

Use only after [release acceptance](RELEASE-ACCEPTANCE.md). Intended guest link https://dino-camp.prakasiwi.com/ and facilitator link https://dino-camp.prakasiwi.com/facilitator.

**Before** · Confirm HTTPS, Supabase health, sign-in and anonymous signup headroom. Use the approved browser, verify sound after clicking and check motion settings. Create a dedicated real Camp only after acceptance. Check the code, no synthetic participants, capacity for seven guests and owner-only reports. Keep private screen sharing off.

**During** · Share only the production guest link and code with the team. Monitor seven distinct participants, online state and readiness. Start the adventure. Observe Finish Stage before advancing. Use Reopen for one prior stage at a time. Next returns to the suspended stage. Review the journal privately, select individual answers and publish appropriate stages. Share notes explicitly. Selected wishes wait for End Adventure. Complete discussion before ending.

**After** · Verify wishes and persistent ending. Open Lihat Hasil Retrospective → Reports & Export. Confirm each preview, export Markdown, Excel or PDF and check complete responses. Store Facilitator Archive separately with owner-only access. Share only Published Journal with approved recipients. Preserve the room and restrict local downloads.

**Account operator** · In trusted native Terminal use npm run camp-master:list, npm run seed:camp-master, npm run camp-master:reset-password, npm run camp-master:disable or npm run camp-master:enable as needed. Check target and identity before confirming. Use hidden interactive input. Do not share credentials or run administration on Vercel.

**Monitoring** · Watch Vercel deployment and Functions for 4xx/5xx, latency and missing assets. Check Supabase health, usage, Auth 429s, database space and Realtime connections/messages. Compare current dashboard usage and plan ceilings immediately before play. No paid instrumentation. Do not capture confidential bodies, session data or browser storage.

**Recovery** · Pause advancement if several participants lose synchronization. For a disconnected guest restore connectivity, refresh the same profile on the same origin and verify the saved answer before retry. For accidental Leave, use the same code and Continue Adventure. Never clear browser data. If recovery fails, check origin, profile, cookies/storage restrictions, Auth limits and membership with the owner. Never transfer answers by nickname. For facilitator loss, reconnect as the same owner and reopen the same room. If Supabase is unavailable, preserve drafts, wait for service and reconcile before resuming. For stalled transitions compare the current stage on another profile before another click. If export fails, reopen the authorized preview, retry after synchronization and check browser download/print permission. Never share the Archive as a fallback.
