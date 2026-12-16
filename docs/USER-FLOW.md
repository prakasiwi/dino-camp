# User flow

## Phase P · Current rules

Game Control → Reopen Stage → select duration and confirm → map → temporary activity → Next Stage → map → suspended stage. During Campfire use Show Presentation or Hide Presentation. Completed opens the animated campsite. Lihat Hasil Retrospective and Back to Campfire switch views.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

Participants save activities, finish, wait and follow the map. At Campfire they follow the live results without Final Review, I’m Ready or Return to Live Discussion. My Journal remains personal and read-only. End Adventure starts the shared gathering. Completed results allow read-only browsing.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

Participant flow follows activity selection, Save, overview, Finish Stage, waiting and automatic map travel. Facilitators use Game Control, Retro Journal and Reports & Export. Read closed results, explicitly present an eligible stage, then discuss and optionally share a note.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Phase M · 15 December 2026

Finish → wait → Camp Master advances → Adventure Map travel → arrival reaction → gameplay. River adds a bridge crossing and collectible before waiting. Opening Map manually is static. A participant may submit Knowledge independently after Innovation.

[Implementation and evidence](PHASE-M-REPORT.md) · [Character and animation guide](ANIMATION.md). This revision supersedes conflicting earlier guidance.


## Decision L · 14 December 2026

Join → choose dino and nickname → save one or more activities → Finish Stage → wait. Revisit through Map or My Journal. Final Review → lock → guided sections → voting → agreed actions → wishes → closing. The [owner desk](CAMP-MASTER-WORKSPACE.md) has independent navigation.

This revision takes precedence over conflicting earlier text below.

## Participant
`/` → Enter Camp → join with four-character case-insensitive alphanumeric room code or invite link → choose one of six dinos and enter nickname → lobby → Adventure Map → seven guided stages → Final Review → Campfire Journal → optional improvement voting → wishes → closing → read-only recap while access remains open.

Landing follows upper-left master panel; join uses giant egg/room code and hatchling. Character selection uses six illustrated tiles; nickname proposed 2–20 chars; duplicate character selections allowed. Nickname/character editable before start only. Lobby dinos wander automatically; optional ready indicator and realtime contextual reactions. Facilitator can start regardless of readiness. No chat.

Late join when enabled: select identity → map → automatically travel to current stage/phase; prior stages are read-only in My Journal unless a facilitator opens editing. Joining during recap/voting/closing must not reopen locked responses; eligibility and phase state enforced server-side. Reconnect uses existing guest membership, not a new participant. On refresh read authoritative state and restore own journal from locally stored capabilities.

Map: sequential facilitator-controlled stages; locked, active, finished or closed with optional journal access. Progress is not a score. Next stage animates all clients; skip cinematic if reduced motion or user chooses. My Journal permits editing earlier responses until recap begins. No public individual completion indicators during gameplay. Save or preserve local draft on interruption; do not silently discard unsaved input.

## Camp Master
`/facilitator` → email/password → Your Camps → create/configure → open room/invite → lobby → Start Adventure → control stages/timer/announcements → Final Review → Open Recap (atomic lock/snapshot) → reveal and discussion → voting → action plan → wishes → End Adventure → archive/export/access control. No complex game builder. Multiple rooms supported, owner-scoped.

## Recap
Follow facilitator by default; freely revisit previously opened tabs and revealed entries. Return to live view. No unrevealed content sent to participant clients. Read-only snapshot after recap starts, facilitator notes/action plan separate. Post-session access restricted to existing room members while access enabled. Closing does not automatically expose recap publicly.
