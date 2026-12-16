> [Phase P.11](PHASE-P11-REPORT.md) supersedes earlier hover audio, tooltip scope, settings, cleanup and ending composition descriptions.

# Collective ending · Phase O

## Phase P · Current rules

The deadline changes business state while the full-screen campsite persists. The original campfire art receives masked foliage, lantern glows, waterfall highlights, twinkling particles, fire and embers. The two banks use larger optical sprites with nameplates. Bursts repeat every ten seconds. Authorized wishes cycle with a ten-second appreciation interval, including an empty-wish path. Reduced motion disables decorative movement. Medium and Low reduce density. Re-entry uses server time and skips gathering after completion. The journal is opt-in, with Back to Campfire.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Trigger and recovery

The authenticated owner confirms Akhiri Petualangan? once. Pending local notes must save or be resolved. The server checks room ownership, stage seven, confirmation and room version. A single room commit freezes the roster, selected wishes and preceding publication, stops timers and records an event ID, start and expiry in server milliseconds. Repeated requests return the same event. Membership is closed and controls are frozen.

| State | Trigger | Result |
|---|---|---|
| arrival | Enter stage seven | Collection and reopen permissions close. Participants wait |
| recap | Explicit presentation | Selected non-wishes and shared notes for presented stages become accessible |
| ending | Confirm End Adventure from Campfire, including arrival | Everyone sees one gathering, followed by the authorized wishes and appreciation |
| ended | Server deadline | Completed. Read-only journal and authorized reports remain available |

A Realtime version tick causes an authorized fetch. Polling and reconnect also recover the state. No content is in the tick. The view uses server time, an elapsed clock and the stable event ID. Joining the scene late seeks to the current wish. The client requests a refresh at the deadline. Neither browser acknowledgements nor successful artwork downloads control completion. A warm server attempts a conditional commit at expiry. If the process has been suspended, listing computes the completed state and the next room request persists it with the existing compare-and-swap revision. No durable background worker is assumed.

## Artwork and placement

| Element | Source and behavior |
|---|---|
| Night camp | late-environments-campfire from the existing manifest. The original artwork already has a centered fire |
| Fire | props-fire with a feathered mask, amber glow and up to nine embers over the illustrated flame |
| Dinosaurs | SceneDino with Phase M campfire geometry, alpha bounds and the 0.72 scene multiplier. Ptero retains its flying offset. Sitting changes to happy |
| Nameplates | One plate directly above each sprite. Two inward-facing banks wrap to rows. Smaller screens reduce spacing. Larger rosters use a denser layout |
| Fireworks | Four staggered radial bursts with 18 rays each, expanding and fading over 2.1 seconds with rest intervals. Low quality uses two bursts with eight rays each |
| Wish sky | props-star and a warm parchment letter. The latest fourteen star icons remain visible to bound the layout |

The roster comes from room members, including disconnected members and repeated species. The owner is not added as a player. Only nickname and species are copied into the roster. Its order is independent of wishes. Wishes use submitted My Wish for 2027 answers selected in Crossing the River. The letter uses the saved display author only. An anonymous wish never points to a roster slot or displays an author character.

## Timeline

| Elapsed time | Scene |
|---|---|
| 0–1 s | Soft night entrance |
| About 0.55–4 s | Varied entrance delays and settling beside the fire |
| 4–6 s | Gentle idle and campfire light |
| From 6 s | Fireworks and stars. Each wish is divided into approximately 145-character pages at word boundaries. Each page receives at least 4.6 s, extended by text length |
| Last 4 s | Thank You for the Adventure! and the QA 2026 appreciation |

Without wishes, fireworks run for 3.2 seconds before appreciation. Total duration is 13.2 seconds. Reduced motion suppresses travel, particles and bouncing while preserving readable timed letters. The original full wishes remain available under Crossing the River in the completed journal, even when no discussion stage was presented. Never infer an author's identity from the gathering.

See [review routes and verification limits](PHASE-O-REPORT.md). Browser playback and exact sprite placement still require device checks.
