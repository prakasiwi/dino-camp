# Phase O · product owner review

**Implemented in the existing project. Use synthetic data only.** No artwork regeneration, deployment or destructive migration. See [Retro Journal](RETRO-JOURNAL.md) and [ending animation](ENDING-ANIMATION.md).

## Source audit and confirmed causes

| Finding | Cause and disposition |
|---|---|
| Already working | The approved Landing Page, local art registry, Phase M map and bridge presentation state, optical anchors, login visibility toggle, timed announcements, three menus, closed-stage owner snapshots, capability editing, note revisions and aggregate privacy were retained. |
| Wrong weather group | The grouping helper used the activity name for every type except categorized seeds. The snapshot also skipped answers without explanation text. It now includes valid weather-only answers and groups by saved weather. A single issued current response prevents duplicate submissions. |
| Repeated scene | Both Journal and Fields mounted WeatherScene. Only the personal stage now mounts it. Shared summaries use six original icons and counts. |
| Layout risk | The long editor column was sticky alongside the scrolling journal. Nested header and work areas had independent size constraints. The editor has been reduced to a normal-flow note, stage controls wrap, the header is separate and the content grid can shrink and stack. The exact pixel overlap on the owner's device could not be reproduced here. |
| Close alignment | A text multiplication glyph used font baselines and inherited the option buttons' 46 px minimum height despite a 40 px width. The shared control now has an explicit square box, centered SVG and trigger focus restoration. Browser geometry still needs measurement. |
| Closing blocked | Presentation exposed End Adventure only during wishes. The server required actions before wishes and candidates or a special empty-source path before actions. Stage seven now accepts a confirmed owner end even from the initial waiting state. No prior presentation is required. |
| Missing | Independent selection, automatic closure and a synchronized cinematic ending were added. Earlier manual review, reveal and candidate workflows are superseded. |

## Revision matrix

| Revision | Result |
|---|---|
| O-01 | Existing artwork, fonts, cream panels and button hierarchy retained. Source-level critique used the Impeccable craft and critique references and the master collage. Pixel approval pending. |
| O-02 | Finish Stage follows activities and response previews on all six overviews. At least one saved activity is required. Editing and draft resolution retain their controls. |
| O-03 | One main saved weather animation on personal pages. No animated environment on an answer card. |
| O-04 | Six weather summary cards and expandable groups use actual submitted weather. Individual enjoyment scores stay private. |
| O-05 | Shared activity and category rules preserve all seed distinctions. Wishes belong to Crossing the River. |
| O-06 | Shared ResponseCard provides icon, permitted identity, divider, short labels, values, optional pencil and status. Form questions remain intact. |
| O-07 | Responsive journal with separate status, local selection, live controls, expandable responses and one note beside or below them. |
| O-08 | Owner-only persisted individual selection, scoped category bulk changes, no reflection bulk changes, and invalidation after edits. |
| O-09 | Removed the standard improvement, voting, action, matching, review, manual grouping and sequential reveal UI. Historical records remain. |
| O-10 | Existing 500 ms note autosave, revision checks and private default retained. Shared text requires an opened section. |
| O-11 | Kembali or Konfirmasi replaces the disclosure form. The acknowledgement counts toward completion and never becomes a public source. |
| O-12 | Dedicated modal header, 40 px button, centered 20 px X, arrow keys, Escape and focus restoration. |
| O-13 | Removed Privacy Information navigation. Contextual reflection guidance and backend rules remain. |
| O-14 | Stage seven closes all edit grants, finalizes submitted sources and enters waiting. No Final Review, participant readiness or manual lock. |
| O-15 | The private stage selector and explicit live controls are independent. Participants follow the current section. No Return to Live Discussion control. |
| O-16 | Persistent owner End Adventure action, one confirmation and pending-note guard. Concurrent submissions converge on one event. |
| O-17 | No separate wishes stage. Only selected submitted My Wish for 2027 entries enter the ending. |
| O-18 | Night camp, normalized roster, nameplates, animated flame, embers, fireworks, paginated wishes and appreciation. Playback review pending. |
| O-19 | Event ID, frozen roster and server deadline support recovery and completion without browser acknowledgements. |
| O-20 | Completed read-only navigation covers presented sections and authorized ending wishes. Scoped PDF, Markdown and Excel remain available. |
| O-21 | Private selection, authoritative stage, publication, current discussion and ending metadata remain separate. |
| O-22 | API checks owner, membership, revisions, response eligibility and phase. The existing database role boundary and tick-based invalidation remain. Live RLS testing pending. |
| O-23 | Phase M and N regression checks retained with updated assertions for superseded behavior. |
| O-24 | 44 development fixtures rendered on the server. Review links below. |
| O-25 | Automated functional checks passed. Device and browser checks remain open. |
| O-26 | Three independent guest sessions and seven synthetic members tested in memory. Browser journey updated for three isolated player contexts plus host. Browser execution blocked. |
| O-27 | TypeScript, lint, Vitest and build passed. Browser and database limits below. |
| O-28 | Updated specifications and added current journal and ending guides. Earlier requirements are marked historical. |
| O-29 | Audited before edits and implemented through verification. |
| O-30 | No new gameplay stage, seed redesign, audio work, configuration form, art direction or destructive changes. |
| O-31 | This report records evidence and release gates. |

## Operating flow

Participants save responses, finish at the bottom of the overview, wait and travel by map. The final map destination is the nighttime camp. My Journal remains personal and read-only. Returning to Camp restores the live section. The published journal becomes browsable after the ending.

The owner reads closed stages in Retro Journal, selects responses, presents any stage and discusses it. End Adventure remains available even if no response is selected. Akhiri Petualangan? offers Kembali and End Adventure. Saving or failed notes must be resolved before completion. The same ending appears for the host and participants.

## Publication and persistence

The room uses its current private JSON storage and existing revision-checked commit. There is no new public endpoint to the aggregate. The private selection defaults to empty for new data. Existing revealed IDs supply compatibility for older rooms. Visibility changes use a preparation revision and an explicit source or category. A change in public content updates the room version. Realtime distributes invalidations, followed by authorized reads.

Participant views and shared reports filter sources before grouping. An identity choice never acts as consent for automatic publication. Withdrawing a selection removes it from subsequent public results. Previously downloaded copies cannot be revoked. Aggregate ratings retain the minimum of three valid contributors. Private drafts, notes, internal preparation, original anonymous authors and unselected wishes stay out of shared results.

End Adventure freezes valid membership, including offline members and repeated species. Only nicknames and character choices enter the roster. Wishes use the authorized display author with no roster mapping. The server deadline governs completion. A warm process can finalize the row. After suspension, the next room request commits the expired state. See [timing and recovery](ENDING-ANIMATION.md).

## Visual review

These are actual component routes with synthetic fixtures, checked through server rendering only. No browser screenshots, recordings or visual-pass claims are attached. Use the development server at http://127.0.0.1:5173 and inspect at 1440 × 900 and 390 × 844.

| Review | Local route and action |
|---|---|
| Before and after save | /visual-review#dino-arrival and /visual-review#rainy-saved |
| Saved personal weather | /visual-review#my-journal-weather |
| Six weather groups | /visual-review#journal-dino-arrival |
| Workload, long list and bottom Finish | /visual-review#long-overview |
| Issue, reflection and achievement cards | /visual-review#journal-volcano-valley, /visual-review#journal-whispering-cave and /visual-review#journal-fossil-hunt — expand a category |
| Knowledge and River cards | /visual-review#journal-tree-of-wisdom and /visual-review#journal-crossing-the-river |
| Facilitator visibility, shared and private notes | /visual-review#retro-journal — expand Workload or Deadline. Volcano Valley has a shared note. Select Dino Arrival for the private default |
| Disclosure confirmation and simplified toolbar | /visual-review#whispering-cave — choose Tidak ada yang ingin saya bagikan |
| Modal X | /visual-review#dropdown-modal — activate the selector |
| Waiting and live discussion | /visual-review#the-last-campfire and /visual-review#campfire-journal |
| End confirmation | /visual-review#retro-journal — press End Adventure |
| Gathering and nameplates | /visual-review#ending-gathering and /visual-review#ending-large |
| Fireworks with named and anonymous wishes | /visual-review#ending-named and /visual-review#ending-anonymous |
| No wishes and appreciation | /visual-review#ending-empty and /visual-review#ending-thanks |
| Completed journal | /visual-review#closing-screen |

## Verification ledger

| Status | Checks |
|---|---|
| Passed | npm run typecheck, npm run lint, npm test with 105 tests across 18 files, npm run build. The build emits a chunk-size warning. |
| Passed in process | API integration, authorization and privacy, CAS conflicts, automatic closure, category selection, live hiding, notes, seven-player roster with duplicate Stego, named and anonymous wishes, concurrent end requests, no wishes, deadline recovery and filtered export data. Server-rendered markup covers 44 review fixtures. Numeric Motion tests and server-clock tests are simulated. |
| Failed | No remaining failed assertions in the final Node suite. |
| Blocked | npm run e2e, npm run review:interactions and npm run review:screens stopped at browser launch. Playwright Chromium headless shell 1259 was absent. Its default cache could not be created. A writable temporary cache retry encountered ENOTFOUND for cdn.playwright.dev. Installed Chrome aborted with SIGABRT in macOS _RegisterApplication and TransformProcessType before page load. Local Vite binding failed with EPERM on 127.0.0.1:5173. |
| Not tested | Actual browser animation, responsive pixel fit, keyboard and assistive technology, simultaneous browser playback, PDF print rendering and download interaction, real Supabase, RLS, database concurrency and Realtime delivery. Only the environment example was present. |

### Normal macOS terminal commands

Use a checkout configured for synthetic rehearsal with VITE_SUPABASE_URL unset. Run from a normal logged-in desktop session. No operating system security changes are needed.

```sh
cd /Users/doters/Documents/project/dino-camp
npx playwright install chromium
export CAMP_REHEARSAL_PASSWORD="$(openssl rand -hex 20)"
npm run rehearsal &
camp_server=$!
sleep 4
npm run review:interactions
npm run review:screens
npm run e2e
NO_WISHES=1 npm run e2e
kill "$camp_server"
unset CAMP_REHEARSAL_PASSWORD
```

The rehearsal is ephemeral. Keep the same shell environment for the server and test client. The screenshot runner writes to docs/design/visual-review/phase-o. Check long names, narrow devices, scroll reachability, focus return, reduced motion and Low quality on real hardware. Run the production privacy and database checks in an isolated Supabase environment using synthetic records before the actual retrospective. No deployment has been made.
