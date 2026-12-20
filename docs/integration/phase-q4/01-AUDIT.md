# 01 Initial audit

The current sources remain authoritative. Scope includes api/camp.ts, server/service.ts, camp, room, journal, publication and report modules, game and journal schemas, Retro, JournalResults, Recap, Director, Ending, browser exports, four existing SQL migrations and prior acceptance and test evidence. The approved aggregate, per-room membership, capability plus participant proof, revision guards, early snapshots, stage selections and deadline recovery already support this phase.

Four red tests reproduced concrete defects before fixes.

| Observation | Cause and change |
|---|---|
| Published story appeared twice in Archive | Public rows were generated before all Sources. Archive now emits one copy per source plus its own aggregate metrics. Stage, identity mode and selection are explicit. |
| Restricted Journal indicated omitted wishes | The summary counted the entire authorized snapshot. Counts now come from returned response rows and stage names respect section and personal scope. |
| Wish-only Journal refused during ending | The UI enabled preview for an ending but the server required open stages or completed status. Journal now also accepts an existing ending event. |
| CRLF and CR survived Markdown escaping inconsistently | Normalize line endings before encoding Markdown and XML. |

Additional hardening validates report section arrays, excludes personal discussion notes from unconfirmed personal sections and strips generated source-ID suffixes from archive review changes. These are defensive changes, not evidence of a historical breach. The scope recheck and equality guard before downloading were preserved.

## 02 Active response inventory

| Stage | Active activities |
|---|---|
| Dino Arrival | Weather of Our Journey |
| Volcano Valley | Workload, Requirement, Communication, Deadline, Testing Process, Technical, Project Pressure, Support, Others |
| Whispering Cave | My Feelings, My Unspoken Stories, My Team, My Camp Leader, My Safe Space, Safety, Tidak ada yang ingin saya bagikan |
| Fossil Hunt | Personal Achievement, Skill Growth, Project Innovation, Team Achievement, Dino Appreciation |
| Tree of Wisdom | Knowledge Seed, Learning Seed, Growth Seed |
| Crossing the River | Keep, Leave, Start, My Wish for 2027 |
| The Last Campfire | Presentation and ending only |

There are 29 active templates. Historical Workload & Support remains readable but is not a new submission type. Safety contributes aggregates. The non-disclosure acknowledgment satisfies completion without publishing a story. The remaining 27 types contribute stories. The profile creates 32 eligible narrative sources across these types with repeat weather, requirement and wish records across authorized identities. Multiple Dino Appreciation recipients are validated against the configured list and resolved into display names. No new response or conversion links innovation to knowledge.

## 03 Grouping, count and recap

The server snapshots committed, non-deleted answers from closed stages. Only draft tokens already submitted can be recovered from the server. Local unsent edits cannot populate the snapshot. Single fields are validated by template. Token and revision distinguish repeated saves from separate answers. The profile checks two distinct Requirement records and retries the same edit. Early recap is available to the owner after advancement. During reopen the active source set is excluded until reclosure. A material edit invalidates its selection.

groups deduplicates by source ID. Weather uses the submitted option, including two Rainy answers in the fixture. Tree knowledge groups use category labels. Other groups use activity names and retain categories in structured fields. Ratings and acknowledgments do not become group cards. Protected numeric averages require three measurements. The profile verifies 3.33 and 4.00 aggregates and no individual rating fields in Sources.

## 04 Publication matrix

| State | Guest projection and Journal |
|---|---|
| Hidden stage, selected ordinary answer | Absent, selection retained |
| Published stage, hidden answer | Absent |
| Published stage, selected ordinary answer | Current authorized entry only |
| Published River with reserved selected wishes | Non-sensitive placeholder flag before ending, no wish text |
| End Adventure started or completed | Selected wishes in the dedicated section, independently of River publication |
| Reopened stage | Its public result is suspended, other stages retain their publication state |

Server-side group selection filters by stage and exact group name. Cave bulk selection remains prohibited. Existing regenerated snapshots preserve unchanged choices. No stage publication hides another stage automatically.

## 05 Notes

Notes are versioned per stage within the owner's room. A private note stays in owner views and the private archive. A shared note requires a published stage and authorized section. Removing sharing excludes it on the next authorized read. Guest projections are filtered before transport and API responses are private/no-store. Visibility changes cannot revoke files already downloaded.
