# Production, multiplayer and production acceptance

**HOLD**. Local checks passed with the installation limitation in the [audit](IMPLEMENTATION-REPORT.md). No hosted results from Q.5. Owner confirmed Hobby team prakasiwis-projects. Usage eligibility remains unverified. GitHub visibility, installed Vercel project, effective environment, current database checks and DNS unknown. No release SHA, Preview or Production URL evidence, deployment ID, build date, runtime log, rollback deployment or new cleanup manifest yet. Target https://dino-camp.prakasiwi.com is not verified live.

## Direct Production verification

The owner chose main and authorized direct Production. Preview is waived. Run the following tests with synthetic records on the generated Production URL before opening real use.

Record environment, timestamp, team, project, deployment ID, URL, exact commit, build status, warnings, Function region, protection, database reference, actor count and redacted result per check. Use temporary synthetic identities only. Inspect logs without recording requests or response text. With approved access and installed Chrome, run from the same release checkout, replacing PRODUCTION_HOST with the actual Vercel host.

```sh
CHROME_CHANNEL=chrome node tools/q5-smoke.mjs https://PRODUCTION_HOST
```

The script uses a new browser context. For protected deployments append --protected and complete normal Vercel access in Chrome. It checks shell refresh, a denied unauthenticated list request, representative MIME types, JavaScript project configuration and uncaught page errors. Browser login, confidential scopes, API persistence and audio require separate tests. A local handler pass is not an HTTP verdict.

| ID | Check on deployed origin | Production |
|---|---|---|
| V-01 | Landing art, controls, console and preferences | Blocked |
| V-02 | Direct / and /facilitator refresh, assets, API JSON | Blocked |
| V-03 | Valid, invalid and recovered facilitator login, guest denial | Blocked |
| V-04 | Create synthetic Camp, reload and confirm stored code | Blocked |
| V-05 | Independent profiles, guest join, character and nickname | Blocked |
| V-06 | Roster, readiness, reactions and announcements | Blocked |
| V-07 | Stage advancement and synchronized map travel | Blocked |
| V-08 | Multiple saves, drafts, Finish Stage, closed edit refusal | Blocked |
| V-09 | Refresh, leave, Welcome Back, answers and multi-tab presence | Blocked |
| V-10 | Journal groups, selections and private note isolation | Blocked |
| V-11 | Independent publication, aliases and hidden data absent in responses | Blocked |
| V-12 | Global reopen, nested refusal and previous timer restoration | Blocked |
| V-13 | Bridge, Keep/Leave/Start, selected wish placeholder | Blocked |
| V-14 | Campfire wait, published navigation, End Adventure | Blocked |
| V-15 | Gathering, names, flame, fireworks, selected wishes and refresh | Blocked |
| V-16 | Owner-only archive, journal filters, Markdown/XML/print against preview | Blocked |
| V-17 | User gesture, ambience, SFX, silent hover, mute, discussion and ending audio | Blocked |
| V-18 | Read committed state and deadlines across observed Function instances | Blocked |
| V-19 | Expired session, offline retry, draft protection and safe errors | Blocked |
| V-20 | Actual Supabase, no local endpoints, private credentials absent | Blocked |

### Multiplayer rehearsal

Use one private synthetic room and seven separate guest profiles plus a synthetic facilitator on the same approved Production URL. Prefer the facilitator MacBook and participant Chrome browsers. Check Safari/mobile where available. Assign profiles P1–P7, including duplicate dinosaurs. Join together, ready and react. For all six input stages, save concurrently and confirm committed counts. Repeat one request safely. P1 opens another tab and leaves one, then both. P2 disconnects and refreshes. Restore both memberships, verify answers, timers and Finish Stage. Advance and reopen an earlier stage. Check notes, mixed sharing, hidden results and two selected wishes through closing, reload and exports. Inspect controls, tooltips, motion, audio and print. Use the V checks above as the scorecard.

Collect counts, expected refusals, unexpected errors, response time p50/p95, tick latency if observable, duplicates, losses and deadline spread. Use timing-only measurements, never save a raw HAR. Q.3 owner baseline was 163 commands, two expected refusals, zero unexpected errors, 448.57/1142.88 ms p50/p95, 1373 ms first authorized tick and 0 ms deadline spread. No Q.5 timings. Existing live runners exercise Supabase separately and do not substitute for this deployed rehearsal.

Use umask 077 and ignored .q2-evidence for the unique run ID, deployment ID, exact newly created room and user IDs and dependencies. Record each new ID as soon as it is known. Keep credentials out. On interruption retain the manifest privately. Verify provenance and exact IDs before requesting approval for scoped hosted cleanup. Never match by nickname, name, time range or all guests. Compare pre-existing IDs and counts before and after. No Q.5 hosted fixtures created here.

### Decision and production smoke

Stop for any critical exposure, data loss or authorization defect, or high-impact gameplay or multiplayer failure. Treat unverified core gates as release blockers. Record medium workarounds and low cosmetic findings separately. Submit Production evidence and rollback checkpoint for final acceptance.

- [ ] Account eligibility, private source, reviewed main SHA and access configuration confirmed.
- [ ] Hosted SQL history, grants, RLS, quotas and Q.4.1 reruns verified. Abuse risk accepted.
- [ ] All mandatory Production checks and 1+7 rehearsal passed. Synthetic cleanup confirmed.
- [ ] No unresolved critical or high defect. Direct Production authorized by owner.
- [ ] Approved SHA deployed, timestamp and alias captured. No migration or data overwrite.
- [ ] DNS target and change approved, TLS and QA Lab baseline checked. Other DNS and email services untouched.
- [ ] Run CHROME_CHANNEL=chrome node tools/q5-smoke.mjs https://dino-camp.prakasiwi.com and inspect mobile media, network errors, invitations and refresh.
- [ ] On the final origin use an isolated synthetic owner and guests for sign-in, creation, join, Realtime, save, progression, rejoin, publication filtering, private report denial, export, ending recovery and cleanup. Use the custom domain for the full rehearsal where available. Do not repeat the rehearsal unless configuration materially differs.
- [ ] Monitoring, backup and rollback reviewed. Owner grants final acceptance before real use.
