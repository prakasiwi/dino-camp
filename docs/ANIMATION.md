# Adventure presentation and character configuration

## Phase P · Current rules

Reverse and multi-stage reopen travel follows the existing waypoint segments in a single map transition. The completed room retains the ambient layers described in ENDING-ANIMATION.md.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

[Ending animation](ENDING-ANIMATION.md) specifies the collective closing scene. A Sky Full of Wishes is now part of the automatic ending. Existing map, bridge and optical scaling rules remain. A saved mood drives a single animation on the personal stage.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

WeatherScene composes existing arrival, weather, cloud and character images with Motion. Low quality reduces particles. Reduced motion keeps static feedback. The announcement greeting and progress use a server expiry and independent cleanup. Phase M travel and river transitions remain authoritative-stage driven.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Local journey

The server owns stage, completion, reopening and time. The participant reducer in src/features/journeyState.ts stores a stage stamp only to reject stale callbacks. src/features/useJourney.ts owns presentation effects.

| Input | Result |
|---|---|
| Initial view, late join, restored session, nonadjacent advance | Show current gameplay or restored waiting without playback |
| Adjacent advance from stages 1–6 | Cancel the old path and show the participant map. Enter for 500 ms, move for 2500 ms, react for 500 ms and fade into gameplay for 500 ms |
| Repeated observation, manual map, review navigation, edit grant | No progression event |
| Stage 6 Finish | Resolve drafts, send once and wait for authoritative success |
| Successful response or matching completed membership while submitting | Run the 3500 ms bridge path once, reveal collectible for 650 ms, then show waiting |
| Failure without confirmed completion | Return to the activity without success playback |
| New stage during crossing | Stop playback, discard stale callbacks and follow the new route |

Motion numeric cursors drive foot positions in src/features/playPath.ts. The map is measured on a 540 × 304 grid and River on 540 × 395. Each trail begins at the prior endpoint. Two discontinuities in the illustration use a short raised arc. The upper passage scales down temporarily for label clearance. On narrow viewports the map follows the moving anchor. The bridge reuses a clipped foreground post.

Adaptive Low reduces background motion but leaves essential paths active. Reduced motion and the explicit pause preference use a short stationary sequence. Timer fallbacks prevent a lost completion callback from holding the participant. Development diagnostics contain only stage number and lifecycle event. The completion remains persisted if rendering fails.

## Character geometry

Run `node tools/measure-characters.mjs` after approved sprite changes. It measures existing PNGs without modifying them. src/game/characters/measurements.ts records width, height, left, top, exclusive right and bottom, and pixel count with alpha above 24. Runtime geometry uses the same resolved pose or fallback as the game.

src/game/characters/SceneDino.tsx divides target optical area by measured area and takes the square root for proportional scaling. A species cap limits wingspan and height. Scene factors are 1 for map, 0.86 for bridge and 0.72 for lobby and Campfire. Visible bounds are horizontally centered and the lowest visible pixel rests on the ground line. Ptero lifts 0.21 scene units with a softer shadow. The map and bridge mirror the original artwork when the direction changes.

Run `node_modules/.bin/vite-node tools/check-m-scenes.ts` to recreate the static [comparison](design/phase-m/comparison.png) and [destination sheet](design/phase-m/destinations.png). See [Phase M verification](PHASE-M-REPORT.md) for browser limitations.
