# Privacy and security contract

## Phase P · Current rules

The author alias and publication toggle are independent. API views and shared reports require published closed stages, selected answers and separately shared notes. Hiding cuts off future access without revoking copies. Private capability records remain server-side. Anonymous wishes carry no roster link. Local sound cues transmit no weather or author metadata.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

Removing Privacy Information from the toolbar changes navigation only. Reflection forms retain concise guidance. Owner-only selection cannot alter submission identity. Filter publication before returning counts, entries and exports. Individual ratings and disclosure acknowledgements are excluded. The ending roster has no wish linkage. Hidden wishes and private notes remain server-side. Unsharing cannot retract prior copies. Keep testing synthetic until real database and Realtime checks pass.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

Owner access stops at closed submissions. Participant reads filter entries by reveal before grouping. Only a shared note for an opened section is projected. Private note writes do not advance public ticks. Anonymous weather uses the response alias. Sensitive ratings require three contributors. Unsharing affects subsequent reads and exports only. Never put identifying detail in a shared note.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Decision L · 14 December 2026

Closed results are owner-only until authorized reveal. No individual ratings, response capabilities or anonymous account links in projections. Sensitive aggregates require three values. Visibility changes rotate source references. Review changes can reveal timing indirectly in small teams. Never use production data until RLS, auth, realtime and export checks pass. [Output scopes](RETROSPECTIVE-OUTPUTS.md) supersede broad export permissions.

This revision takes precedence over conflicting earlier text below.

Threat model: participants and normal facilitator must not identify anonymous authors through app, API, export or realtime. Not absolute anonymity against privileged infrastructure operators, network/timing correlation or identifying text in a small team. Tell participants clearly before submitting. Share explicitly identifies author via nickname/dino. Share is the default for new responses. Anonymous is explicit and persists an independent alias per entry without a consistent pseudonym. Existing anonymous responses stay anonymous unless their holder changes them. Do not suggest guessing author. No private one-on-one function.

Capability ownership: random high-entropy token per response, digest server-only, local journal holds tokens/IDs/drafts. Never store participant ID in anonymous response record. Do not return token to other clients. Use server-only access and carefully scoped RLS; verify room membership and capability for mutation. Local storage loss means anonymous edit access can be lost; no facilitator recovery mapping. Browser refresh/reconnect on same storage supported; cross-device recovery not promised. Clear local private data with user-controlled action after session; do not wipe before final review without warning. Use CSP, plain-text rendering, strict validation, HTTPS, no secrets in frontend, avoid third-party analytics on sensitive pages. URLs only HTTP/HTTPS, no automatic fetch or preview; warn about identifying links. Rate limit four-character code attempts and token attempts. Facilitator auth email/password with provisioned accounts, strong password, secure session; no public signup.

Ratings/votes: enforce single active submission per member/question or ballot via entitlement issuance separate from anonymous records; use capability to edit. Proposed one-time opaque entitlement may be correlatable by privileged operators, so do not claim cryptographic anonymity. Separate issuance and redemption, minimize logs, no persistent entitlement-to-response mapping, test replay/concurrency. Suppress sensitive aggregate values for fewer than three valid respondents as proposed safe default (owner review if different threshold needed); no individual raw rating exposure. No live partial voting results. Do not combine ratings with authored text in export in a way that identifies respondents. The room owner alone receives individual phase acknowledgments for stages 1–6. Begin and Finish are independent of save, withdrawal and disclosure. No per-person answer counts, topic, draft, visibility or anonymous identity may appear in this channel.

Final review permits withdrawal only with an active stage edit grant. Atomic recap lock clears all grants. Server filters unrevealed stories (not CSS hiding), current room scope and post-session access. Facilitator can reveal but cannot obtain identity mapping. Archived room closed to participant access by default; reopening explicit. Notes/groups/candidates/action items must avoid quoting sensitive personal stories in default general exports. Personal Reflection excluded by default; explicit include warning. No raw IDs, capability digests, IP, submission timestamps or author mappings exported. Export files private; downloaded copies cannot be revoked. Deletion requires confirmation; remove related rows and generated exports; backup/provider retention documented, do not promise instantaneous removal from backups. No actual user data in tests. Audit log only sanitized operational commands, no content or tokens. Assess provider access logs and redact where configurable.

Security tests: direct table access denial, RLS role forgery, cross-room membership, token guessing/replay, entitlement duplicate/race, visibility changes, recap lock races, unrevealed network payloads, XSS/unsafe URLs, export leakage including derivatives, session expiry/reconnect, revoke access, delete cascade. Review privacy boundary before any real retro data.
