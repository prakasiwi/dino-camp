# User flow
## Participant
`/` → Enter Camp → join with four-character case-insensitive alphanumeric room code or invite link → choose one of six dinos and enter nickname → lobby → Adventure Map → seven guided stages → Final Review → Campfire Journal → optional improvement voting → wishes → closing → read-only recap while access remains open.

Landing follows upper-left master panel; join uses giant egg/room code and hatchling. Character selection uses six illustrated tiles; nickname proposed 2–20 chars; duplicate character selections allowed. Nickname/character editable before start only. Lobby dinos wander automatically; optional ready indicator and realtime contextual reactions. Facilitator can start regardless of readiness. No chat.

Late join when enabled: select identity → map → automatically travel to current stage/phase; prior open-answer stages available in My Journal until recap lock. Joining during recap/voting/closing must not reopen locked responses; eligibility and phase state enforced server-side. Reconnect uses existing guest membership, not a new participant. On refresh read authoritative state and restore own journal from locally stored capabilities.

Map: sequential facilitator-controlled stages; locked, available, active, completed or skipped. Progress is not a score. Next stage animates all clients; skip cinematic if reduced motion or user chooses. My Journal permits editing earlier responses until recap begins. No public individual completion indicators during gameplay. Save or preserve local draft on interruption; do not silently discard unsaved input.

## Camp Master
`/facilitator` → email/password → Your Camps → create/configure → open room/invite → lobby → Start Adventure → control stages/timer/announcements → Final Review → Open Recap (atomic lock/snapshot) → reveal and discussion → voting → action plan → wishes → End Adventure → archive/export/access control. No complex game builder. Multiple rooms supported, owner-scoped.

## Recap
Follow facilitator by default; freely revisit previously opened tabs and revealed entries. Return to live view. No unrevealed content sent to participant clients. Read-only snapshot after recap starts, facilitator notes/action plan separate. Post-session access restricted to existing room members while access enabled. Closing does not automatically expose recap publicly.
