# Functional requirements
All gameplay field contracts in GAMEPLAY.md are normative. IDs below are stable feature-level references.

| ID | Requirement |
|---|---|
| FR-01 | Landing participant route `/`; separate facilitator `/facilitator`. |
| FR-02 | Join by unique active four-character case-insensitive alphanumeric code/invite; no participant login form; rate limit. |
| FR-03 | Choose six dinos; nickname; duplicate character allowed; change identity before start only. |
| FR-04 | Lobby optional readiness, public reactions, automatic wandering; facilitator starts anytime. |
| FR-05 | Guided 3D map and seven sequential stages; auto travel on facilitator command; late join map then active phase. |
| FR-06 | My Journal own entries and local drafts; add/edit/delete/visibility before atomic recap lock. |
| FR-07 | Anonymous default per response; random independent dino identity; Share uses actual nickname/character; no private channel. |
| FR-08 | Stage 1 weather, optional reason, enjoyment; conditional required fields; local weather feedback. |
| FR-09 | Stage 2 nine categories, repeatable issues, optional ratings, click/drag rocks. |
| FR-10 | Stage 3 five topics, repeatable stories, three optional safety ratings; letter animation. |
| FR-11 | Stage 4 five achievement categories, repeatable, multi-recipient appreciation, optional draft transfer. |
| FR-12 | Stage 5 three seed types, repeatable contributions, readiness and manual knowledge matching. |
| FR-13 | Stage 6 Keep/Leave/Start, ten categories, optional draft copy and single wish. |
| FR-14 | All input stages permit skip, no penalties; cosmetic collectibles independent of submission count. |
| FR-15 | Stage 7 final review, immutable recap snapshot, six tabs, synchronized follow/revisit. |
| FR-16 | Reveal personal/appreciation/wishes individually; other content grouped; no unrevealed client data. |
| FR-17 | Discussion notes, non-destructive groups, improvement candidates. |
| FR-18 | Optional anonymous voting, max three distinct votes, edit before close, aggregate after close. |
| FR-19 | Action plan with optional PIC/date; no automatic ranking-based decision. |
| FR-20 | Wishes, closing animation and read-only recap while access open. |
| FR-21 | Facilitator email/password, preconfigured accounts, owner-scoped multiple rooms/history. |
| FR-22 | Room config, open/lock join, invitation, participant cap, late join, duration and audio defaults. |
| FR-23 | Stage control Start/Pause/Resume/Extend/Next/Reopen before recap lock; confirmation when incomplete. |
| FR-24 | Timer visible to both roles, server-synced, no auto advance, no alarming effects; pause stops timer not saves. |
| FR-25 | Presence/name/character/connection and lobby ready visible; gameplay completion aggregate only. |
| FR-26 | Announcements via Camp Master dino dialog; nonblocking. |
| FR-27 | Persistent session state, reconnection, retry, idempotent submits, no draft loss on transitions. |
| FR-28 | Archive, duplicate config only, close/reopen post-session access, confirmed deletion. |
| FR-29 | PDF/Markdown/Excel export selected sections, Personal excluded by default, no identity mapping/secrets. |
| FR-30 | Actual 3D assets and design approval; adaptive graphics, audio mute, reduced motion, accessible fallback. |

## Camp configuration
Name required; edition defaults QA Retro 2026; code auto/custom; owner auto; participant limit optional; late join enabled; estimated duration 60 min; background music/SFX enabled (browser user gesture required); post-session recap enabled; description optional. Fixed seven stage/question templates, no builder. Suggested timing: lobby 5, arrival 3, valley 7, cave 5, fossil 5, wisdom 5, river 5, campfire 25 minutes (60 total), not a deadline. 90 minutes may be better for discussions.

## Archive and exports
Reports: full retro, project register, personal reflection, achievements, knowledge inventory, evaluation, discussion, voting, action plan. PDF themed, Markdown repository friendly, Excel structured sheets. Select sections; exclude personal reflection by default and also avoid leaking personal text via discussion notes or linked derivatives unless explicitly included. Archive preserves facilitator access; access toggle controls existing member recap; duplicate copies config only. Delete requires explicit confirmation and cascades associated data according to retention policy. Already downloaded exports cannot be revoked.
