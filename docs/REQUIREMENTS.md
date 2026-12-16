# Functional requirements

## Phase O · 15 December 2026

The active workflow is documented in [Retro Journal](RETRO-JOURNAL.md) and [Ending animation](ENDING-ANIMATION.md). Phase O supersedes older review, manual publishing, required voting and closing workflows.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

Use the three-menu facilitator flow and automatic grouping in Retro Journal. Preserve independent navigation, early closed-stage access, content locks and sequential reveals. See the report for superseded form and preparation requirements.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Phase M · 15 December 2026

Project Innovation never offers or creates a Knowledge draft. Independent manual Knowledge on the same topic remains valid. See the Phase M criteria for map, bridge and Campfire rendering.

[Implementation and evidence](PHASE-M-REPORT.md) · [Character and animation guide](ANIMATION.md). This revision supersedes conflicting earlier guidance.


## Decision L · 14 December 2026

The owner must be able to prepare closed stages concurrently with gameplay. Keep private preparation, live publication, voting and report permissions separate. Each stage needs a valid saved activity, including the explicit non-disclosure option for Cave. See [workspace](CAMP-MASTER-WORKSPACE.md) and [presentation](CAMPFIRE-PRESENTATION-FLOW.md).

This revision takes precedence over conflicting earlier text below.

All gameplay field contracts in GAMEPLAY.md are normative. IDs below are stable feature-level references.

| ID | Requirement |
|---|---|
| FR-01 | Landing participant route `/`; separate facilitator `/facilitator`. |
| FR-02 | Join by unique active four-character case-insensitive alphanumeric code/invite; no participant login form; rate limit. |
| FR-03 | Choose six dinos; nickname; duplicate character allowed; change identity before start only. |
| FR-04 | Lobby optional readiness, public reactions, automatic wandering; facilitator starts anytime. |
| FR-05 | Guided layered map and seven sequential stages; auto travel on facilitator command; late join map then active phase. |
| FR-06 | My Journal shows own responses and meaningful local drafts. Writes require an unfinished current stage or an explicit earlier-stage edit grant. Recap locks all writes. |
| FR-07 | New responses default to Share with nickname and selected dino. Explicit Anonymous uses independent random identities. Never change existing visibility automatically. No private channel. |
| FR-08 | Stage 1 weather, optional reason, enjoyment; conditional required fields; local weather feedback. |
| FR-09 | Stage 2 nine categories, repeatable issues, optional ratings, click/drag rocks. |
| FR-10 | Stage 3 five topics, repeatable stories, three optional safety ratings; letter animation. |
| FR-11 | Stage 4 five achievement categories, repeatable, multi-recipient appreciation, optional draft transfer. |
| FR-12 | Stage 5 three seed types, repeatable contributions, readiness and manual knowledge matching. |
| FR-13 | Stage 6 Keep/Leave/Start, ten categories, optional draft copy and single wish. |
| FR-14 | Finish Stage acknowledges stages 1–6 without advancing. No participant Skip. Preserve optional personal disclosure and cosmetic rewards independent of answer count. |
| FR-15 | Stage 7 final review, immutable recap snapshot, six tabs, synchronized follow/revisit. |
| FR-16 | Reveal personal/appreciation/wishes individually; other content grouped; no unrevealed client data. |
| FR-17 | Discussion notes, non-destructive groups, improvement candidates. |
| FR-18 | Optional anonymous voting, max three distinct votes, edit before close, aggregate after close. |
| FR-19 | Action plan with optional PIC/date; no automatic ranking-based decision. |
| FR-20 | Wishes, closing animation and read-only recap while access open. |
| FR-21 | Facilitator email/password, preconfigured accounts, owner-scoped multiple rooms/history. |
| FR-22 | Room config, open/lock join, invitation, participant cap, late join, duration and audio defaults. |
| FR-23 | Start, pause, resume, extend and Next are moderator commands. Confirm incomplete advancement. Reopen and Close editing grant or revoke journal permission only before recap lock. |
| FR-24 | Timer visible to both roles, server-synced, no auto advance, no alarming effects; pause stops timer not saves. |
| FR-25 | Presence, name, character, connection and lobby ready are visible. Only facilitator sees individual Not Started, On Going or Finished for the active input stage plus aggregate completion. Never report disclosure. |
| FR-26 | Announcements via Camp Master dino dialog; nonblocking. |
| FR-27 | Persistent session state, reconnection, retry, idempotent submits, no draft loss on transitions. |
| FR-28 | Archive, duplicate config only, close/reopen post-session access, confirmed deletion. |
| FR-29 | PDF/Markdown/Excel export selected sections, Personal excluded by default, no identity mapping/secrets. |
| FR-30 | Master-derived image assets and design approval; adaptive graphics, audio mute, reduced motion, accessible fallback. |

## Camp configuration
Name required; edition defaults QA Retro 2026; code auto/custom; owner auto; participant limit optional; late join enabled; estimated duration 60 min; background music/SFX enabled (browser user gesture required); post-session recap enabled; description optional. Fixed seven stage/question templates, no builder. Suggested timing: lobby 5, arrival 3, valley 7, cave 5, fossil 5, wisdom 5, river 5, campfire 25 minutes (60 total), not a deadline. 90 minutes may be better for discussions.

## Archive and exports
Reports: full retro, project register, personal reflection, achievements, knowledge inventory, evaluation, discussion, voting, action plan. PDF themed, Markdown repository friendly, Excel structured sheets. Select sections; exclude personal reflection by default and also avoid leaking personal text via discussion notes or linked derivatives unless explicitly included. Archive preserves facilitator access; access toggle controls existing member recap; duplicate copies config only. Delete requires explicit confirmation and cascades associated data according to retention policy. Already downloaded exports cannot be revoked.
