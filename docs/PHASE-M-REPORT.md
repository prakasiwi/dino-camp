# Phase M · owner review · 15 December 2026

Scope is limited to adventure animation, character proportions and separation of Innovation from Knowledge. No server schema, moderator progression, presentation permissions, Landing, artwork or audio changes.

## Findings and changes

| Revision | Confirmed in source | Change |
|---|---|---|
| M-01 | The map used a 3.7% square for every sprite. Transparent margins and silhouette density differed. | Use a 38/540 map unit, about 1.90 times the former container. Scale by visible area, bottom anchor and flight lift. Reposition destinations and status pins. |
| M-02 | Travel depended on component mount and a sessionStorage flag. It recorded the stage even when Auto/Low suppressed display. The keyed scene remounted on progression and the next form rendered underneath. | Keep the room mounted. Compare adjacent authoritative observations, run a local map sequence, then mount the form. No history replay at initial load or resynchronization. |
| M-03 | Both save branches called offerSeed after Project Innovation. Accepting the confirmation wrote a linked local Knowledge draft. The schema, retro source stage and recap tab were already distinct. No automatic server conversion was found. | Removed both offers and the copy function. Older linked drafts stay accessible for explicit review in My Journal and are excluded from normal activity and bulk finish. New Knowledge requires independent submission. |
| M-04 | Waiting and rewards followed the completion flag. A separate timer hid waiting with CSS. Low or adaptive low quality bypassed crossing, and a newly mounted River with completion already true started on the far bank. | Track submitting, authoritative confirmation, crossing, reward and waiting. Motion completion releases the reward. Failure, interruption and reduced motion have separate paths. |
| M-05 | All Campfire sprites were fitted into 72 × 78 boxes. Ptero has no sit asset and falls back to the wide default sprite. Measured alpha occupancy is about 26% of its longest-side square, compared with 58% and 60% for sitting Trico and Stego. | Use shared measured geometry in the lobby, map, river, Campfire circle, story cards and closing. Preserve aspect ratio and give Ptero an elevated flight line. |

These are reproducible code paths. There is no client telemetry identifying the exact branch taken on each previously affected device. No evidence implicated browser cache.

## Inspection evidence

[Original sizing on the left and revised sizing on the right](design/phase-m/comparison.png). The top compares Ptero at Campfire on the map. The bottom compares seated species on a common baseline.

[All 42 destination checks](design/phase-m/destinations.png). Columns follow stages 1–7. Rows show Baby Dino, Brachio, Rex, Trico, Stego and Ptero. The circles mark status locations. These are static diagnostic composites made from the registered PNGs. They are not browser screenshots and omit the surrounding UI and animated effects.

The first geometric sweep found conflicts near Fossil Hunt and the last bridge. Pin positions and the route were adjusted. The final sweep samples each segment 40 times plus endpoints against label rectangles, pin bounds and map edges, including arrival clearance. See [animation and character configuration](ANIMATION.md).

## Verification

| Result | Evidence |
|---|---|
| Passed | npm run typecheck, npm run lint, npm test with 96 tests in 16 files, npm run build |
| Passed in Node | Actual Motion numeric playback on a synthetic frame clock, both midpoints, completion and cancellation. No browser pixels measured |
| Passed in memory | Three independent guest actors complete River and receive Campfire during crossing. The stored completion survives. Duplicate events, failure, resync, stale callbacks and stage jumps have state tests |
| Passed in memory | Separate submissions on the same topic, stage projections, recap and export split, and historical linked draft classification |
| Blocked | npm run e2e, npm run review:interactions and npm run review:screens. Playwright shell build 1259 is missing. CHROME_CHANNEL=chrome npm run e2e stopped at SIGABRT. A local Vite listen probe returned EPERM on 127.0.0.1 port 5173 |
| Not verified | Actual device frame delivery, all six bridge playbacks, three simultaneous browsers, live Supabase reconnect, reduced-motion playback, desktop and phone scrolling, focus, asset failure fallback and precise foreground occlusion |

The build emits Vite’s bundle size warning. The increased numeric animation code is in the main bundle. No unrelated build configuration was changed.

## Historical data

No records were deleted and no migration was applied. A device journal entry with a source marker, an unsaved Knowledge draft and no saved record is a legacy copy candidate. Review it only on the participant device. Existing submitted seeds stay intact. The server has no reliable provenance for already submitted duplicates. Never infer duplication or an anonymous author from matching text. No actual user records were inspected.

## Owner review

Run npm run rehearsal in an environment with loopback permission. Use /facilitator and separate participant browser contexts. Inspect all six transitions at normal and Low graphics, then reduced motion. During stage 6 verify one crossing, one reward and only then waiting. Advance during another crossing, refresh during a map trip and check that the newest stage wins. Review /visual-review#crossing-the-river, /visual-review#adventure-map and /visual-review#the-last-campfire for isolated scenes.
