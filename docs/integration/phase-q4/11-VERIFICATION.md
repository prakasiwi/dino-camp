# 11 Original Q.4 workspace results before owner verification

2026-12-18, native macOS project workspace with restricted command execution. Baseline npm test passed 179/179 in 25 files. Four new red cases reproduced archive duplication, overcounted scope, ending-only access denial and CRLF handling. Each passed after the fix.

| Check | Result |
|---|---|
| npm run typecheck and npm run lint | Passed |
| npm test | Passed 187/187, 26 files |
| npm run test:journal:local | Passed 7/7, included above. Service and API rehearsal plus process recovery. |
| npm run test:multiplayer:local | Passed 7 guests / 163 commands and 30 guests / 508 commands. Two expected refusals each, zero unexpected errors. |
| npm run build | Passed. Entry 288.99 kB gzip 95.99 kB, shared preload 216.34 kB gzip 68.59 kB, Director 35.58 kB gzip 13.47 kB. No oversized chunk warning. |
| Asset check | Unchanged in Git and byte-identical under public and dist for 406 PNG, 51 OGG, 51 WAV |
| node tools/q1-check.mjs --link | Passed local project reference, credentials scan, 762 history objects and bundle |
| Shell and Node syntax, git diff --check | Passed |
| npm run test:security:live | Blocked at Supabase CLI account authentication |
| npm run test:multiplayer:live | Blocked at the same gate |
| npm run test:journal:live | Blocked at the same gate |
| Browser | Blocked. Playwright executable missing and loopback listen EPERM. No new screenshots, downloads or listening evidence. |

The three live commands stopped before fixtures or catalog verdicts. CLI 3.6.0 recognized the target, but lacked the native account context. Independent DNS resolution returned ENOTFOUND. Neither a hosted pass nor cleanup is claimed for Q.4. Q.3 owner evidence remains historical.

| Required scenarios | Actual coverage |
|---|---|
| JR-01–03, JR-05–08 | Passed locally via production handlers, captured submissions, category counts, edit replay, early review and reopen. Multiple recipients checked against two configured names. |
| JR-04 | Snapshot count excludes unsubmitted data. Local draft and save rules are covered by the existing suite. Leaving an actual browser form pending is still manual. |
| PUB-01–06 | Local passed including independent stages, exact group, single selection, hiding and rejoin. Hosted refresh pending. |
| NOTE-01–03 | Local passed for private, shared, then private again and cross-owner access rejection. |
| EXP-01, EXP-03–06 | Local passed for three scopes, unauthorized roles, filtering, multiline strings and formula safety. |
| EXP-02 | Partial. Repeat rendering passed. Browser file comparison and print dialog not executed. |
| PRIV-01, PRIV-02, PRIV-04 | Local passed for named, alias and serialized outputs. |
| PRIV-03 | Local projection passed. New hosted tick check blocked. |
| END-01–08, END-12 | Local passed, including existing no-wish tests, three duplicate Rex selections, hidden wish, stable event, deadline and rejoin. |
| END-09 | Local fresh process passed with simulated time and serialized state. Hosted restart not tested. |
| END-10–11 | Local authorized projection and existing component tests passed. Actual navigation, animation and audio continuity not tested. |

## Native hosted verification

Run in a terminal already authenticated to the approved account. Use supabase login only if needed. Never paste keys or passwords in chat. The commands each validate local configuration and the linked target, run the previous security gates, then request explicit TEST confirmation. Stop if the target differs. Do not reapply migrations.

```sh
cd /Users/doters/Documents/project/dino-camp
npm run test:security:live
npm run test:multiplayer:live
npm run test:journal:live
```

Run one at a time and confirm cleanup before proceeding. The journal runner creates two synthetic hosts, three guests, one journal room and one control room. It invokes the actual API handler with local request/response transport, hosted Auth, PostgREST and authorized Realtime subscriptions. It checks the persisted final phase and prior room IDs. It does not test Vercel networking. IDs, checks and scoped cleanup SQL are in the ignored .q2-evidence/<run>/ directory. A mandatory failure exits nonzero. Check completed and clean flags and CLEANUP. Interrupted runs need operator inspection of that run’s manifest. Never delete resources by name or room code, replay broad SQL or commit evidence.

## 12 Browser checklist

Use npm run dev and the exact Vite Local origin for connected acceptance. Use new synthetic data only and keep the two existing rooms intact. The local-only alternative below provides a populated room for UI inspection. It has no Supabase persistence.

```sh
# Local fixture only. Set a temporary rehearsal password of at least 12 characters
# privately in both terminals. Never use the Camp Master account password.
# Terminal 1
npm run rehearsal
# Terminal 2, with the same CAMP_REHEARSAL_PASSWORD
npm run journal:fixture
```

Open the printed guest link before the host advances from Crossing. Open http://127.0.0.1:5173/facilitator separately with the rehearsal credentials. Select Synthetic Journal by its printed code. The three synthetic API participants have already submitted all current activity types. The additional browser guest is for observing the presentation. Stop the server to discard the in-memory session. For the separate scripted rehearsal journey, stop other rehearsal servers, install Chromium if missing with npx playwright install chromium, then run bash tools/q3-native.sh browser. Set NO_WISHES=1 for the alternate journey.

- [ ] Check early recap, two Rainy responses and two Requirement answers. Leave a draft unsaved and verify it remains private.
- [ ] Publish two stages. Toggle one response, one group and one stage. Confirm unrelated selections remain intact after refresh.
- [ ] Share and unshare notes. Verify private markers only in Archive. Log out and back in as the owner.
- [ ] Confirm alias and named cards, two appreciation recipients and no innovation duplication. Select only two wishes. Confirm the River placeholder before closing.
- [ ] Compare previews with Markdown, Excel XML and PDF. Check the multiline formula sample is inert, appears once and prints fully. Verify hidden content stays out of Journal.
- [ ] Verify gathering, fireworks, persistent ambient audio, selected wishes and overall journal navigation in both directions. Repeat without selected wishes.
- [ ] Disconnect, restart the local connected backend during ending, rejoin, reload and verify final state and report data. Do not restart the Supabase project.

## Q.4.1 verification · 2026-12-20

The Product Owner subsequently confirmed Q.4 hosted security, catalog, journal and publication, privacy, ending and recovery, multiplayer with seven guests, build and functional checks. Earlier blocked runs above describe the restricted workspace. Existing multiplayer evidence still applies because no gameplay, presence, transport or timer code changed.

| Current check | Result |
|---|---|
| Baseline and final npm test | 187 passed before changes, 217 passed in 27 files afterward |
| tests/unit/q41.test.ts | REP-01 through REP-30 passed locally. Includes the synthetic reopened room, server projections, guest and foreign owner denial, static React markup, Markdown, workbook and a simulated print DOM call. REP-25 simulates an older completed room without selected. REP-21 does not verify physical pagination. |
| npm run typecheck, npm run lint, npm run build | Passed. Entry 288.99 kB gzip 95.99 kB. Director 41.54 kB gzip 15.84 kB. |
| Asset and safety checks | 406 PNG, 51 OGG and 51 WAV unchanged and byte-identical to dist. Local project, configuration, Git history and frontend scan passed via node tools/q1-check.mjs --link. |
| Independent XML parsing | Eight sheets per example. 400 Archive cells and 261 Journal cells. All typed as strings. Formula-like text and Unicode preserved. Private memo only in Archive. |
| Hosted security and journal reruns | Both blocked at CLI account authentication before fixture creation. An initial type error in the dev fixture import was corrected before rerunning. No fresh hosted verdict. |
| Browser | Playwright Chromium missing, Chrome terminated with SIGABRT and local WebSocket binding restricted. No screenshot, downloaded PDF or physical page-layout acceptance claimed. |

The example generator tools/q41-fixture.ts uses the local Q.4 command scenario, then prepares a synthetic snapshot with mixed ordering. tools/q41-samples.mjs writes only scoped synthetic examples for src/review/ReportReview.tsx and the two sample Markdown files. Regenerate together with node_modules/.bin/vite-node --config vitest.config.ts tools/q41-samples.mjs only when updating samples. Synthetic aliases are randomized. The src/app/main.tsx route is development-only. tools/q4-journal.ts checks the distinct XML and Markdown escapes. tests/journey.mjs checks the authorized snapshot against the Markdown download, heading order and print text.

### Native macOS review

Run from the project directory in the authenticated terminal. Both hosted commands require explicit confirmation for isolated synthetic records. Confirm the target before consenting.

```sh
cd /Users/doters/Documents/project/dino-camp
npm run test:security:live
npm run test:journal:live
npm run dev
```

Open http://localhost:5173/report-review?scope=archive and http://localhost:5173/report-review?scope=journal. Each has the production preview and Export Markdown, Excel and PDF controls. Compare against the sample files linked from the Q.4 README. For automatic capture run the following in another terminal with Chrome installed and Vite on port 5173.

```sh
cd /Users/doters/Documents/project/dino-camp
CHROME_CHANNEL=chrome node tools/q41-review.mjs
```

The helper writes synthetic PNG, PDF, Markdown and XML to a new system temporary folder. Inspect A4 pagination, long text, narrow layout and browser print settings separately. The synthetic Archive has 29 responses and 3 wishes. Journal has 28 and 2. Internal memo and Never publish this must appear only in Archive.

### Existing room retest

Sign in at /facilitator as the owner, open Q.4 Before Release and choose Lihat Hasil Retrospective if the ending is shown. Open Reports & Export. Preview each scope and confirm the existing prompt. Export controls appear above the document. No restart, reopening, change of selection or resubmission is needed.

- [ ] Compare both scopes with the owner's Retro Journal. Confirm stage sequence, grouped activities, complete values, repeated answers, all recipients, aggregate ratings and per-stage notes.
- [ ] Reconcile responses separately from wishes. Check aliases, hidden rows and private notes. Only authorized wishes appear once in chapter 07 of Journal.
- [ ] Compare Markdown, Excel and Save as PDF with the preview. Check ampersands, Unicode, multiline values, stage headings and page breaks. Reload and verify the same completed room remains accessible. Keep private files outside Git.

## 13 Q.5 readiness

- [x] Original Q.4 hosted and functional evidence confirmed by owner.
- [x] Q.4.1 local regression, build and preservation checks passed.
- [ ] Record new hosted report and security outcomes, including cleanup.
- [ ] Accept browser output and existing completed-room retest.
- [x] Owner accepted the report design and content and authorized Q.5. Outstanding hosted checks remain [release gates](../phase-q5/RELEASE-ACCEPTANCE.md).

No additional development phase, migration or deployment.
