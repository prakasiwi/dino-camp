# 06 Report scopes

| Output | Caller and availability | Content |
|---|---|---|
| Summary | Owner API compatibility scope, published stage or completed room | Group inventory and permitted aggregate or discussion data, excludes personal stories and wishes |
| Published Journal | Owner, published stage or ending event or completion | Requested published sections, ordinary selections, permitted aggregates and notes. Personal stories and eligible ending wishes require explicit inclusion. |
| Facilitator Archive | Room owner with explicit confirmation | All eligible closed-stage sources including hidden answers, notes, aggregate metrics, completion and historical preparation. Treat as confidential. |
| Our 2026 Journal | Authorized participant via room projection | Published content and selected wishes at completion. No direct participant export command. |

Summary is not a third primary UI option. A draft, an unfinished active-stage submission and a closed-stage snapshot have different lifecycles. Reclose the stage before expecting the latest answers in Archive.

## 07 Serialization and safety

The owner API in server/service.ts still checks room ownership, requested scope and confirmation. server/report.ts still filters Journal before transmission. The archive projection now derives publication from the existing visibility predicate, then selection, with revealed as the historical fallback. Published means eligible for disclosure now, Selected means waiting for the stage or closing event, and Hidden means withheld. The Journal omits status badges. A selected wish remains absent from Journal until authorized at closing. No role, membership, response record, migration or disclosure rule changed.

### Q.4.1 structure and ordering

Previously Archive iterated Sources in snapshot ID order. Journal grouped by first encounter, and serializers emitted object keys and empty row collections. Metrics and notes were separate collections. Preview rendered escaped Markdown in a preformatted block, which displayed entity syntax literally. Print used its own flat layout. The preview could also grow stale relative to a fresh download.

Director.tsx now verifies the same owner request again on export. A changed response cancels the download and requires review. src/features/reportDocument.ts normalizes the authorized snapshot into Session Overview and nonempty chapters. The stage registry provides chapter numbers, form tab and configuration order provide activities, and weather order provides subgroups. River wishes use the existing closing tab, with one A Sky Full of Wishes group in chapter 07. Public author, canonical field values and status break ties without sorting source arrays or using private IDs. Repetition is retained. Category values, multiple recipients, references, multiline answers and meaningful historical review and preparation data stay intact. Only aggregate ratings from the server are shown. Weather percentages use the weather rows in the requested scope. Responses exclude wishes, which have their own count. Completion uses stage names in Archive. Private and shared notes appear at their stage.

ReportPreview.tsx and report.css render structured text and original stage art. export.ts uses the same model for Markdown and Excel XML. Markdown escapes formatting at serialization, keeps literal ampersands readable and uses hard line breaks. SpreadsheetML stores values as strings without formulas. Print clones the preview without decorative images or controls. Print CSS sets margins, keeps headings with content where possible and allows long answers to flow across pages. The browser controls print headers, footers, page numbers, paper size, scaling and PDF filename. No CSV, new scope or PDF dependency was introduced.

## 08 Privacy

Server authentication, ownership by room and participant-bound capability proofs remain required. No migration, legacy proof fallback or broadened grant. Random dinosaur aliases are separate from chosen characters. The roster and archive completion list legitimately show names but never join them to anonymous sources through proof or user IDs. Published reports exclude private notes and unreleased responses. The hosted profile checks unexpected Auth UIDs and the local profile checks synthetic participant IDs and capability strings in serialized reports. The tick probe requires positive delivery for two isolated sessions and only room_id and version fields. Neither database administrators nor contextual inference in small teams are covered by absolute anonymity claims.

## 09 Durable ending

Only the authorized owner can initiate End Adventure at Campfire. The persisted ending has a stable ID, start, deadline and roster. Repeating the operation reuses the event. Wish selection gates both the visual sequence and report. Client animation completion is not needed. Existing no-wish tests cover the alternate duration. A warm timeout can finalize early enough for connected clients, but a later authorized dispatch can also commit settlement using the stored deadline. Reopen is rejected after ending. The persistent view and audio code were left unchanged.

## 10 Recovery evidence

The local command and API tests refetch reports and resume the original guest after publication and completion. A separate Node process receives serialized synthetic state, advances its simulated clock past the deadline and checks participant continuation, final settlement, stage selection, answers, wish and report. It uses an isolated memory store, not a real Supabase restart. An actual connected browser refresh, owner logout/login, interrupted transport and browser audio continuity still require review on this build.
