# Dino Camp audio system · Phase P

The owner supplied the original synthesized pack in `audio/`. Its README, manifest and LICENSES.md are copied unchanged to `public/assets/audio/`. The provenance statement describes original procedural compositions without imported samples. It makes no universal public domain or third-party CC0 claim. No external music was obtained. Q.0 archived the duplicate source package and retired standalone forest.wav outside the repository. Runtime and review now read the public manifest. tests/audio-sha256.json pins all 54 original files.

## Playback

`src/game/audio/manager.ts` shares one Howler manager across gameplay and the development review page. The supplied manifest defines paths, stage mixes, weather, defaults and reduction factors. Public URLs resolve against Vite BASE_URL. The manager queues scene intent before unlock. Pointer or keyboard interaction starts playback subject to browser policy. The speaker toggles local mute. On failure the game continues, with a diagnostic containing only the asset ID. A failed load is suppressed for the rest of that page session. A blocked player can retry on another gesture.

BGM and ambience are keyed by category and ID. Keep matching loops alive through React updates and journal navigation. Fade different BGM tracks over 2.5 seconds and ambience over 900 ms. Cancel pending disposal when reclaiming a track. Volume changes ramp over 700 ms. Current Howls load on demand with bounded prefetch hints for common cues, likely transitions and the ending. Stop and unload retired tracks and completed effects. Leaving unloads room audio before the lobby mix can resume.

## Mix and local preferences

The Zustand preference store validates saved values under `dino-audio-v1`. Reset affects audio only. Effective gain is master × channel × context multiplier, with simultaneous ambience divided by the square root of the number of layers. Global mute overrides all playback. Neither room records nor Realtime carry preferences, local weather selections for playback, or audio commands.

| Channel | Normal with 100% master | Discussion multiplier | Discussion |
|---|---:|---:|---:|
| Music | 20% | 0.25 | 5% |
| Environment | 30% | 1/3 | 10% before layering |
| Effects | 50% | 0.30 | 15% |

Discussion reduction defaults on in stage seven. Reopening uses the temporary active stage and its normal mix. Returning restores discussion settings. End Adventure restores normal gain without restarting the campfire track. A zero slider stays at zero.

| Scene | Music | Environment |
|---|---|---|
| Landing, Join, Choose, Lobby | Cheerful Adventure | Forest |
| Adventure Map and travel | Fantasy Exploration | Wind |
| Dino Arrival | Cheerful Adventure | Waterfall before selection |
| Volcano Valley | Playful Discovery | Volcano |
| Whispering Cave | Calm Reflection | Cave and waterfall |
| Fossil Hunt | Playful Discovery | Wind |
| Tree of Wisdom | Peaceful Forest | Leaves, forest and birds |
| Crossing the River | Hopeful Campfire | River |
| Discussion, ending, completed campsite and journal | Hopeful Campfire | Campfire and night |

Weather replaces the local arrival ambience. Sunny uses birds, Partly Cloudy uses wind, Rainy uses rain, Stormy uses storm, Foggy uses fog and Rainbow fades rain into birds with a selection sparkle. There is no separate thunder file.

## Effects and recovery

See the [complete event and file table](PHASE-P-REPORT.md#inventory). Save cues require persistence success. The manager caps simultaneous effects at four, spaces matching effects by 220 ms, and retains at most 256 event keys. Timer alerts are scheduled at 30 seconds and expiry, keyed by deadline and cancelled on timer changes. Only a new publication event produces a page turn.

Ending audio uses the authoritative event ID and elapsed time. Gathering footsteps, celebration near four seconds, bursts starting near six seconds, wish pages and the appreciation chime follow the cinematic. The persistent scene continues music and ambience through journal navigation. Recurring firework and wish cues use separate cycle keys. Neither client playback nor decoding controls the room deadline.

## Compatibility and verification

All source OGG Vorbis files were decoded locally using the installed libavcodec and libavformat libraries. The matching fallback in each category is 16-bit stereo PCM WAV at 32 kHz, trimmed to the final Vorbis granule sample count. The original files are untouched. The local AAC encoder was unavailable. Howler selects the first supported extension from OGG and WAV. A browser that advertises support but fails to decode a file may remain silent. Inspect browser decoding and audible playback separately.

In development open http://127.0.0.1:5173/audio-review. Choose a stage, a weather preview, Normal, Discussion Mode, End Adventure or the crossfade demonstration. Individual previews have independent next-play volume and loop controls. Stop All ends the demo. Verify each track on Chrome and Safari, listen through at least two loop boundaries, and check loudness with actual speech. Listening approval is pending.

## Phase P.11

Hover is review-only. Pointer entry, motion and ordinary focus do not trigger effects. The manager rejects gameplay hover cues even if called directly. Reset Audio to Default restores 100% master, 20% music, 30% environment and 50% effects, enables discussion reduction and unmutes. Graphics and Pause Motion are independent.
