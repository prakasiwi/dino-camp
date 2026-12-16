> [Phase P.11](PHASE-P11-REPORT.md) supersedes earlier hover audio, tooltip scope, settings, cleanup and ending composition descriptions.

# Phase P — Final Experience & Audio Integration

**Product review and synthetic data only.** No production deployment or production database change. This report supersedes conflicting Phase O behavior. Supporting specifications are in [Audio System](AUDIO-SYSTEM.md), [Retro Journal](RETRO-JOURNAL.md) and [Ending Animation](ENDING-ANIMATION.md).

## 1. Existing implementation audit

| State | Evidence and root cause |
|---|---|
| Retained | The art registry, Landing, six species, Motion paths, bridge completion, stage minimum checks, one local weather scene, capability editing, single current weather response, rating suppression, private note revisions, response selection, visibility filtering and authoritative ending deadline were present. |
| Partial | The ordered opened list existed but Recap forced the latest tab until completion. Its parent was also keyed by the live tab. The facilitator could only add to this set. The old reopen list granted journal edits and never suspended a stage. Map travel rejected backward moves. Campfire entry cleared source responses and rating slots. |
| Conflicting | Journal supplied redundant save text and repeated privacy guidance. The bulk group repeated the category name in the controls. The picker inherited space-between justification from its option buttons despite grid centering. Geometry is corrected in CSS and awaits pixel verification. |
| Missing | The old ending only mounted during ending, so the completed business phase removed it. One small sprite width served different roster sizes. The old audio hook played a legacy forest WAV with oscillator cues. Howler 2.2.4 was already installed. Category hints, comprehensive playback, discussion ducking, independent settings and audio review were missing. |

The approved master reference and nighttime background were inspected. The local Impeccable review rubric was used manually. Its engine could not initialize in the restricted environment.

## 2. Revision status

All IDs within each range share the status shown. Implementation is distinct from verification.

| IDs | Implementation | Evidence or remaining review |
|---|---|---|
| P-01–05 | Retained approved artwork, removed repeated copy and response status, separated bulk controls, centered icon geometry | Source and component render checks. Optical review pending |
| P-06–07 | Shared information button, portal, focus, hover, click, outside dismissal and Escape | Registry test covers all current selectable activities, weather and non-rating field options. No missing identifiers. Ratings, names and device settings are outside this vocabulary. Touch and keyboard review pending |
| P-08–13 | Independent ordered publications, scoped visibility and local selection | In-memory hide, show, restoration and filtering tests. Browser navigation pending |
| P-14–21 | Global temporary active stage with one suspended context | All six requested route pairs, timer modes, direct denial, duplicate request, edits, late member and progress covered in memory. Browser recovery pending |
| P-22–31 | Persistent animated scene, opt-in collective journal and return | Rendered fixtures and simulated deadline tests. Playback and physical layout pending |
| P-32–35 | Two report scopes, factual summary, fresh export authorization | Filtering tested. Downloads, printing and office viewer pending |
| P-36–38 | Supplied pack copied, validated and decoded, fallback derived | Provenance preserved. Listening approval pending |
| P-39–44 | Shared Howler manager, six music tracks, stage and weather mixes, 32 effect mappings | Registry and simulated player tests. Actual sound pending |
| P-45–48 | Local sliders, mute, discussion preference and audio-only reset | Calculation and validation tests. Device storage review pending |
| P-49–53 | Fades, unlock, reclaim, stop, prefetch, load failure handling and PCM fallback | Simulated transitions and offline decoding. Browser compatibility pending |
| P-54–58 | Discussion multipliers, cinematic cues and persistent mix | Formula, continuity and deduplication tests. Synchronization by ear pending |
| P-59 | Development audio review | Route implemented. Browser verification blocked |
| P-60–65 | Role projections, historical compatibility, earlier gameplay retained | Regression suite passed. Production privacy and RLS remain open |
| P-66–72 | Technical, in-memory and component checks executed | Partial. Browser suites blocked, production services untested |
| P-73–74 | Visual and audio review routes | Component fixtures rendered. No new browser captures or listening evidence |
| P-75–76 | Specifications, current rule notices, audio guide and inventory | Updated locally |

## 3. Presentation behavior

The owner can privately read and prepare closed stages. In The Last Campfire, Show Presentation adds a stage and updates the public event version. Hide Presentation removes that stage and retains its selections. The last remaining publication becomes the fallback. Empty sets return to waiting. Each participant stores a room-specific choice in browser session storage. A fresh publication supersedes it. Personal views stay independent.

Server projections apply publication and selected source IDs before grouping and exporting. Shared notes require both stage access and note consent. Anonymous identities and the minimum sample size of three for protected rating averages remain in force. Realtime broadcasts trigger authorized reads. Room versions and request ordering guard stale results. Hiding changes future access only.

## 4. Global Reopen Stage

| From | Command | Result |
|---|---|---|
| Gameplay or eligible Campfire | Game Control → Reopen Stage | Confirm target, return destination and 1–120 minutes, initially five. Freeze remaining time and pause state, keep per-stage progress and earned rewards. |
| Temporary stage | Participant activity | Return along existing map segments. Existing answers qualify, saved drafts stay on the originating browser, new and edited answers remain subject to ownership. |
| Temporary stage | Reopen or End Adventure | Rejected. The original suspension cannot be replaced. |
| Temporary stage | Next Stage | Return directly to the suspended stage, recompute snapshots, restore permissions, clock, progress and publication order. |
| Ending or completed | Reopen | Rejected. |

The room mutation uses existing optimistic version checks and server persistence. Replaying the same accepted reopen version and target is idempotent. A materially changed response or wish loses its selection. New responses start hidden. The temporarily active stage is omitted from collective projections. Current form changes use the existing synchronous meaningful-draft storage and pending revision reconciliation. A forced-navigation save race still needs browser rehearsal.

## 5. Persistent ending

The shared event ID, final roster, server start and deadline remain authoritative. The two sprite banks reuse measured species geometry, Ptero lift and independent nameplates. The scene uses the existing campsite, masked canopy, localized water highlights and lantern light, star particles, flame, glow, embers and bounded fireworks. No new artwork was generated.

After the initial gathering and celebration, authorized wishes recur in a central card with a ten-second appreciation interval. Anonymous wishes have no roster pointer. Empty endings remain active without blank cards. The server completes independently of client animations. Warm instances schedule settlement, and subsequent requests settle expired state after suspension. Completed clients default to the ambient scene. Lihat Hasil Retrospective opens Our 2026 Journal, and Back to Campfire resumes ambient presentation without a fresh ending event. Low graphics and reduced motion retain readable content. Real-device clipping, timing and placement remain review items.

## 6. Reports and export

Published Journal starts with session facts, published stage names and authorized contribution and wish counts. It includes selected answers, eligible aggregate results, shared discussion notes and ending wishes, even when ordinary river results remain hidden. Facilitator Archive is internal and includes private notes, eligible unpublished submissions, aggregate metrics and preparation history. Protected identities remain masked. The historical Summary backend scope is retained for compatibility outside the main UI.

Preview before export. The client requests fresh authorization and checks for changed report contents before generating Markdown, Excel-compatible SpreadsheetML XML or a browser print dialog for Save as PDF. No native XLSX or direct binary PDF generator is claimed.

## 7. Audio asset integration

The supplied source is `/Users/doters/Documents/project/dino-camp/audio`. Runtime copies live in `public/assets/audio/` and production copies in `dist/assets/audio/`. All 51 expected files are present, comprising six BGM, thirteen ambience and thirty-two SFX. Original audio totals 4,543,980 bytes. Derived WAV audio totals 75,694,956 bytes. Combined audio is 80,238,936 bytes excluding documentation and the pre-existing unused forest.wav at the audio root.

All originals decoded locally. All manifest paths matched. Source, runtime and production OGG files and the three supplied documents matched byte-for-byte. WAV derivatives were checked against production copies and manifest durations. WAV uses the same path with the extension changed to .wav. No missing supplied recording, external track or licensing substitution. The source describes synthetic originals and makes no independently verified third-party CC0 claim.

### Inventory

| File | Category | Intended use | Runtime path | Format | Integration | Browser playback |
|---|---|---|---|---|---|---|
| lobby.ogg | bgm | Landing, Join, Choose Dino, Lobby, Dino Arrival | `/assets/audio/bgm/lobby.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| exploration.ogg | bgm | Adventure Map and travel | `/assets/audio/bgm/exploration.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| adventure.ogg | bgm | Volcano Valley and Fossil Hunt | `/assets/audio/bgm/adventure.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| reflection.ogg | bgm | Whispering Cave | `/assets/audio/bgm/reflection.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| forest.ogg | bgm | Tree of Wisdom | `/assets/audio/bgm/forest.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| campfire.ogg | bgm | River, Campfire discussion, ending and Published Journal | `/assets/audio/bgm/campfire.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| forest.ogg | ambient | Landing, Join, Choose Dino, Lobby and Tree of Wisdom | `/assets/audio/ambient/forest.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| wind.ogg | ambient | Map, Fossil Hunt and Partly Cloudy | `/assets/audio/ambient/wind.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| waterfall.ogg | ambient | Dino Arrival before selection and Whispering Cave | `/assets/audio/ambient/waterfall.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| volcano.ogg | ambient | Volcano Valley | `/assets/audio/ambient/volcano.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| cave.ogg | ambient | Whispering Cave | `/assets/audio/ambient/cave.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| river.ogg | ambient | Crossing the River | `/assets/audio/ambient/river.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| campfire.ogg | ambient | Campfire discussion, ending and Published Journal | `/assets/audio/ambient/campfire.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| night.ogg | ambient | Campfire discussion, ending and Published Journal | `/assets/audio/ambient/night.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| rain.ogg | ambient | Rainy and fading Rainbow rain | `/assets/audio/ambient/rain.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| storm.ogg | ambient | Stormy | `/assets/audio/ambient/storm.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| fog.ogg | ambient | Foggy | `/assets/audio/ambient/fog.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| leaves.ogg | ambient | Tree of Wisdom | `/assets/audio/ambient/leaves.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| birds.ogg | ambient | Sunny, Rainbow and Tree of Wisdom | `/assets/audio/ambient/birds.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| click.ogg | sfx | Button press | `/assets/audio/sfx/click.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| hover.ogg | sfx | Pointer enters a game button | `/assets/audio/sfx/hover.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| select.ogg | sfx | Option selection | `/assets/audio/sfx/select.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| modal-open.ogg | sfx | Dialog opens | `/assets/audio/sfx/modal-open.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| modal-close.ogg | sfx | Dialog closes | `/assets/audio/sfx/modal-close.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| save.ogg | sfx | Successful persisted answer | `/assets/audio/sfx/save.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| warning.ogg | sfx | Validation or request failure | `/assets/audio/sfx/warning.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| achievement.ogg | sfx | Finish Stage confirmed | `/assets/audio/sfx/achievement.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| sparkle.ogg | sfx | Rainbow selection or bridge reward | `/assets/audio/sfx/sparkle.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| notification.ogg | sfx | New active announcement | `/assets/audio/sfx/notification.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| timer.ogg | sfx | Thirty seconds remaining | `/assets/audio/sfx/timer.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| timer-end.ogg | sfx | Timer reaches zero | `/assets/audio/sfx/timer-end.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| travel.ogg | sfx | Map journey | `/assets/audio/sfx/travel.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| arrival.ogg | sfx | Map destination reached | `/assets/audio/sfx/arrival.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| welcome.ogg | sfx | Join or roster arrival | `/assets/audio/sfx/welcome.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| ready.ogg | sfx | Member becomes ready | `/assets/audio/sfx/ready.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| jump.ogg | sfx | Jump reaction | `/assets/audio/sfx/jump.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| wave.ogg | sfx | Wave reaction | `/assets/audio/sfx/wave.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| laugh.ogg | sfx | Laugh reaction | `/assets/audio/sfx/laugh.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| happy.ogg | sfx | Happy reaction | `/assets/audio/sfx/happy.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| reopen.ogg | sfx | Global stage reopen | `/assets/audio/sfx/reopen.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| return.ogg | sfx | Return to suspended stage | `/assets/audio/sfx/return.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| wish.ogg | sfx | Authorized wish page appears | `/assets/audio/sfx/wish.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| celebration.ogg | sfx | First cinematic celebration | `/assets/audio/sfx/celebration.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| closing.ogg | sfx | First appreciation message | `/assets/audio/sfx/closing.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| start.ogg | sfx | Adventure starts | `/assets/audio/sfx/start.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| confirm.ogg | sfx | Confirmed acknowledgement or End Adventure | `/assets/audio/sfx/confirm.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| footsteps.ogg | sfx | Bridge crossing and initial gathering | `/assets/audio/sfx/footsteps.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| water-splash.ogg | sfx | Bridge arrival | `/assets/audio/sfx/water-splash.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| page-turn.ogg | sfx | Newly published presentation | `/assets/audio/sfx/page-turn.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| fireworks.ogg | sfx | Periodic sky bursts | `/assets/audio/sfx/fireworks.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |
| whoosh.ogg | sfx | Stage entrance | `/assets/audio/sfx/whoosh.ogg` | Vorbis + PCM WAV | Mapped, decoded, built | Blocked |

## 8. Audio architecture

The [audio guide](AUDIO-SYSTEM.md) describes the manifest-backed registry, scene mapping, local preferences and resource lifecycle. Master, BGM, environment and effects default to 100%, 20%, 30% and 50%. Temporary discussion multipliers are 0.25, one third and 0.30. Master mute wins. End Adventure restores normal configured levels. The same Campfire BGM and ambient players remain active through the completed journal. Crossfade is configured for 2.5 seconds. Sound effects use local state transitions, rate limits, a concurrency cap and bounded event history. No audible balance or seamless loop claim is made.

## 9. Review routes

Start the development rehearsal below. These are application component fixtures, not screenshots. Use a fresh review tab to avoid saved workspace preferences.

| Local route | Review action |
|---|---|
| http://127.0.0.1:5173/visual-review#whispering-cave | Hover, focus or tap Info My Team. Open the activity and check privacy copy. |
| http://127.0.0.1:5173/visual-review#rainy-saved | Check the response preview and bottom Finish Stage. |
| http://127.0.0.1:5173/visual-review#retro-journal | Expand a short category. Show or hide a presentation. |
| http://127.0.0.1:5173/visual-review#long-categories | Expand both knowledge categories to compare bulk rows. |
| http://127.0.0.1:5173/visual-review#dropdown-modal | Open the picker and inspect X and Escape behavior. |
| http://127.0.0.1:5173/visual-review#tree-of-wisdom | Open Knowledge Seed → Kategori and test the info buttons at desktop and 390 px width. |
| http://127.0.0.1:5173/visual-review#campfire-journal | Browse several published stages independently. |
| http://127.0.0.1:5173/visual-review#hidden-stage | Only the remaining publications are available. |
| http://127.0.0.1:5173/visual-review#reopen-available | Open the global selector and inspect the duration and return destination. |
| http://127.0.0.1:5173/visual-review#reopened-stage | Participant temporary stage indicator. |
| http://127.0.0.1:5173/visual-review#reopen-control | Disabled nested control and named return action. |
| http://127.0.0.1:5173/visual-review#restored-stage | Returned activity view. |
| http://127.0.0.1:5173/visual-review#campfire-control | Cam​pfire Game Control and reopen. |
| http://127.0.0.1:5173/visual-review#camp-archive | Inspect both report cards and synthetic preview responses. |
| http://127.0.0.1:5173/visual-review#camp-lobby | Open Settings for sliders and discussion preference. |
| http://127.0.0.1:5173/visual-review#persistent-pair | Two campers. |
| http://127.0.0.1:5173/visual-review#persistent-seven | Seven campers, repeated species, recurring wishes and journal round trip. |
| http://127.0.0.1:5173/visual-review#ending-named | Initial named wish. |
| http://127.0.0.1:5173/visual-review#ending-anonymous | Initial anonymous wish. |
| http://127.0.0.1:5173/visual-review#persistent-empty | No wishes. |
| http://127.0.0.1:5173/visual-review#closing-screen | Completed campsite and journal navigation. |
| http://127.0.0.1:5173/audio-review | Development only. Listen individually, preview stage and weather combinations, compare normal, discussion and ending mixes, demonstrate crossfade and Stop All. |

## 10. Test results

### Verification

| Check | Actual result |
|---|---|
| npm run typecheck | Passed |
| npm run lint | Passed |
| npm test | Passed, 120 tests across 19 files, zero remaining failures |
| npm run build | Passed. Main JS chunk 532.40 kB minified, above Vite's 500 kB advisory threshold |
| HTTP handler, authorization, privacy, state transitions, service persistence | Passed within Vitest using synthetic in-memory rooms and simulated providers |
| Seven-member roster, six reopen pairs, duplicate request, paused and running clocks, late join and post-edit wish filtering | Passed in memory |
| Visual component render | Passed for 54 fixture names. No browser geometry measurement |
| Offline audio decoding, manifest, WAV and production integrity | Passed for all 51 supplied files and all 51 derivatives |
| Howler events, mute, retirement, continuity and multipliers | Passed with mocked playback. No audible output verified |
| Browser script syntax | Passed with node --check |
| npm run review:interactions, npm run review:screens, npm run e2e | Blocked before browser execution |
| node tests/audio.mjs and WEBKIT=1 node tests/audio.mjs | Blocked before playback |
| Actual Safari, Chrome, responsive layout, keyboard, screen reader, animation and audible listening | Not tested |
| Live Realtime, production Supabase, RLS, actual print and downloads | Not tested |

Earlier failures included old journal-only assertions, an export request before the completed deadline in a new test, and a missing wish preview label. They were corrected and rerun. No known failing automated regression remains. The rerun below is for a normal local macOS terminal. The server uses synthetic in-memory rooms and needs an empty VITE_SUPABASE_URL.

```sh
cd /Users/doters/Documents/project/dino-camp
npm run typecheck && npm run lint && npm test && npm run build
npx playwright install chromium webkit
export CAMP_REHEARSAL_PASSWORD="$(openssl rand -hex 20)"
node tools/rehearsal.mjs &
camp_server=$!
sleep 5
npm run review:interactions
npm run review:screens
npm run e2e
NO_WISHES=1 npm run e2e
node tests/audio.mjs
WEBKIT=1 node tests/audio.mjs
CHROME_CHANNEL=chrome node tests/audio.mjs
open -a Safari http://127.0.0.1:5173/audio-review
open -a "Google Chrome" http://127.0.0.1:5173/audio-review
# After manual listening and review
kill "$camp_server"
unset CAMP_REHEARSAL_PASSWORD
```

Use four isolated contexts in the browser journey. Also rehearse with seven independent players, a disconnected member, repeat selections, local mute differences, refresh during map and ending, and a reopened Campfire stage. Check nameplate geometry for 1, 2, 3, 6, 7 and 16 people. Verify real print-to-PDF, XML opening and Markdown privacy. Confirm actual Safari separately from Playwright WebKit. Listen for looping seams, interruption, relative volume and comfort during speech.

## 11. Database and migration changes

No SQL change or production migration. Existing JSON rooms gain optional suspension, event and travel fields, an earned collectible list and a marker for retained editable sources. The server retains source capabilities and ratings privately so that Campfire can reopen. Earlier Phase O rooms that already purged their originals cannot safely reopen from Campfire. The control is disabled for those sessions. Existing snapshots, records, groups, notes and historical decisions remain preserved. Deploy compatible client and server together only after approval.

## 12. Remaining blockers

The managed Chromium headless shell build 1259 and WebKit build 2405 are absent. A writable Playwright cache under /private/tmp/dino-pw still encountered DNS ENOTFOUND for cdn.playwright.dev. Installed Chrome exited with SIGABRT. Its matching crash report for PID 47846 shows _RegisterApplication and TransformProcessType before rendering. Vite failed to bind 127.0.0.1:5173 with EPERM. No OS security changes were made. No actual browser capture, audio recording or listening approval is available. The deployment environment and live Supabase integration have not been exercised.

## 13. Release readiness

- Product owner review is ready at the implementation and fixture level.
- Synthetic rehearsal is ready to run in a browser-capable environment. The multiplayer rehearsal itself is outstanding.
- Actual retrospective use remains on hold pending browser, audio, privacy, Supabase, RLS and Realtime checks and owner acceptance. No deployment was performed.
