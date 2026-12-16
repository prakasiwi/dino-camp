# Phase N implementation and review · 15 December 2026

**Ready for product review with synthetic content.** Browser and production privacy verification remain open. The original Landing Page, art files, map and bridge state machines, seed schemas, ballot limits and action plan fields were retained. No deployment or database migration was performed.

## Operating the Camp

1. Use Game Control to manage participants, time, announcements and progress.
2. Use [Retro Journal](RETRO-WORKSPACE.md) to read a closed stage. Expanding categories and selecting another stage affect only the facilitator. Write an optional Catatan Diskusi. Wait for Saved. Turn on Tampilkan kepada peserta only for material intended for the team.
3. At The Last Campfire use the same journal to open Final Review, lock, present and discuss. Use the [presentation guide](CAMPFIRE-PRESENTATION-FLOW.md) for individual reveals, voting, plans and wishes.
4. Preview a scope in Reports & Export before downloading. Archive can include sensitive material. Share only an authorized Journal or Summary.

## Revision audit

| ID | Previous implementation and change |
|---|---|
| N-01 | Password had a fixed input type. Added accessible visibility controls and removed the visible rehearsal copy. Authentication checks are unchanged. |
| N-02 | A complete dialogue was nested in a second notification. Prepared the short and long component previews before replacing it with a single card. Motion handles the greeting and countdown. Server expiry, manual dismissal and independent timers remain. The stack accounts for toolbar height, controls and focus. |
| N-03 | Selection alone drove the old prop. Snapshot aggregation dropped the weather associated with explanations. WeatherScene now uses the saved value and authorized display character across forms, private previews and both journal roles. Reduced motion retains artwork. Low quality reduces particles. |
| N-04 | Split status text into separate readouts, paired participant monitoring with controls and reduced button emphasis. The existing timer remains in the toolbar. |
| N-05 | Three menus replace four. The old Retro Workspace and Campfire Presentation menus are superseded. |
| N-06 | Manual groups gated Volcano release. The summary also used narrative titles as grouping keys. Shared grouping now uses activity definitions and defined seed categories after permission filtering, with duplicate source IDs removed. |
| N-07 | Removed manual group creation and organization, priority, review statuses, Mark Reviewed, summary and finding forms, preview stepping and duplicated participant panels. Old material stays in Archive. Reopened edits show Data berubah. |
| N-08 | Early owner snapshots and private navigation already existed. The journal now combines reading with explicit, ordered live transitions. Story, appreciation and wish access stays individual. |
| N-09 | Added one revisioned note with separate visibility per room and stage, 500 ms debounce, save state, retry, conflict comparison and unsaved-change protection. |
| N-10 | Both journals use original titles, activity subtitles, stage art, expandable categories and one copy of each source. Participant browsing leaves Live unchanged. |
| N-11 | Bagikan sebagai? offers nickname and Anonymously. Existing visibility is retained. |
| N-12 | Flattening object values lost field meanings. Shared field formatting uses schema labels, omits blanks and labels ratings in private views. Scoped reports reuse field formatting. |
| N-13 | The overview placed Finish Stage after an unbounded list and replaced it while resolving drafts. It now precedes activities and saved entries, stays visible during resolution and explains the minimum. Forms retain Save and Back. Completion, waiting and locked pages retain their separate states. These are confirmed code paths. The owner's exact device symptom was not reproduced. There is no evidence of a cache cause. |
| N-14 | The close button was absolutely positioned over scrollable content. A flex header now reserves independent title and close spaces. Native dialog Escape, selection focus and option navigation remain. A single confirmation uses a checkbox. |
| N-15 | A separate single-use activity owned both ratings. Workload and Support now contain independent optional ratings on the original scales. Repeated stories count separately while only the current rating per metric contributes. |
| N-16 | The HTTP(S) field was still part of the Project Innovation template. Removed it from new forms. Existing reference values survive edits. Innovation remains independent of Knowledge Seed. |
| N-17 | Shared grouping, labels, weather, structured fields and result components accept authorized inputs. Facilitator controls remain separate. |

## Data and privacy

The existing private room JSON and compare-and-swap commit support optional notes, temporary rating slots and legacy metric replacement flags. No destructive backfill is required. A new combined Workload & Support record is rejected. When a legacy holder submits a new rating, the original device supplies the old capability. The server excludes only the replaced metric from that historical record. It retains the original values. Missing proof prevents a second count. Clearing or withdrawing the current metric removes its contribution. The final lock keeps the safe aggregate and clears temporary slots. Historical locked recaps cannot reconstruct weather values that older snapshots already discarded.

Only owners can save notes for closed stages. Revision conflicts reject stale writes. Only shared notes for opened stages enter participant reads or public reports. Changing the visible projection invalidates room reads. Private edits do not send public ticks. Unsharing cannot retract copies already seen or downloaded. The server rejects direct copies of sensitive source text in shared notes, but a facilitator must still avoid identifying paraphrases. Ratings remain aggregate-only with a three-response threshold. Anonymous previews use authorized aliases and local neutral fallback artwork. Existing groups and private notes are retained separately.

## Visual review

These are development fixtures using the live components, not captured browser screenshots. With the development server running, open the following routes at 1440 × 900 and 390 × 844.

| Review | Route |
|---|---|
| Password control | /visual-review#camp-master-login |
| Short announcement | /visual-review#announcement-short |
| Long announcement | /visual-review#announcement-long |
| Weather selection | /visual-review#dino-arrival |
| Sunny | /visual-review#weather-sunny |
| Partly Cloudy | /visual-review#weather-partly-cloudy |
| Rainy | /visual-review#weather-rainy |
| Stormy | /visual-review#weather-stormy |
| Rainbow | /visual-review#weather-rainbow |
| Foggy | /visual-review#weather-foggy |
| My Journal saved Stormy | /visual-review#my-journal-weather |
| Game Control | /visual-review#camp-control-room |
| Retro Journal and note visibility | /visual-review#retro-journal |
| Aggregate weather | /visual-review#journal-dino-arrival |
| Structured multi-field issue and shared note | /visual-review#journal-volcano-valley |
| Personal story | /visual-review#journal-whispering-cave |
| Appreciation | /visual-review#journal-fossil-hunt |
| Seed categories | /visual-review#journal-tree-of-wisdom |
| Evaluation | /visual-review#journal-crossing-the-river |
| Long modal header | /visual-review#dropdown-modal — activate the selector |

The source-level design review compared the master reference, existing artwork registry, hierarchy, mobile grid breakpoints, keyboard controls, focus outlines, modal flow and animation settings. Verify actual clipping, scroll, screen reader behavior, contrast, focus return, timing and overlaps in a browser. The Impeccable reference guidance was available. Its engine could not download because GitHub DNS resolution failed after retrying with a writable cache.

## Verification

| Result | Evidence |
|---|---|
| Passed | npm run typecheck, npm run lint, npm test with 100 tests in 17 files, npm run build. Vite warns about a minified chunk over 500 kB. |
| Passed in process | API and authorization checks, three-guest synthetic rehearsal, note CAS and visibility, export scope, legacy metrics, category deduplication, voting and sequential reveals. Phase M geometry, simulated animation and state tests passed. |
| Passed in server rendering | 40 development fixtures including six weather scenes. Checks cover artwork registration, original labels, password markup, saved weather, note visibility and duplicate response rendering. |
| Failed | No remaining failing assertions in the executed suite. |
| Blocked | npm run e2e and npm run review:interactions could not launch the missing Playwright Chromium shell 1259. npm run review:screens using installed Chrome aborted with SIGABRT. Vite loopback binding failed with EPERM. No browser screenshots, playback, keyboard interaction, accessible layout or four-browser synchronization results were obtained. |
| Not tested | Live Supabase, RLS, database commit and Realtime delivery. No configured instance or local Supabase/PostgreSQL CLI was available. In-memory tests do not verify production integration. |

Before using real retrospective data, run the browser scenarios, check desktop and mobile output with assistive technology, verify live cross-room and participant authorization, inspect Realtime and export payloads, and confirm anonymous identity protection with synthetic records.
