# Authorization target and findings

A guest Auth account establishes a session. Anonymous sharing chooses an unrelated public alias and random species. The server stores a SHA-256 digest of a random 256-bit local capability as response map key. The private member map separately holds Auth UID, public member id, issued kinds and progress. Changes in attribution rotate public source ID. Role views omit raw responses and member UID. Notes require both sharing and opened stage. Aggregate threshold is three values, not proof of three distinct authors across all legacy data. Weather counts in participant projection use visible entries. Ending roster has nickname/species independently of selected wish identity. No author-linked audio events found.

## Target access

F means verified room owner, P the acting member, O a different same-room member, X another room only, U authenticated without entitlement. D deny, R scoped read, W scoped write. All rows require direct-table denial except tick SELECT. New room creation applies to a provisioned master independently of any other room role.

| Operation | Visitor | F | P | O | X | U | Server enforcement |
|---|---|---|---|---|---|---|---|
| Create | D | W | D | D | D | D | trusted claim, confirmed user |
| Check/join | D | D | self | self | D | guest only | validate code, capacity, open, late, rate. Other-room guest must independently join |
| Read room/roster | D | R | R | R | D | D | access, archive, current membership |
| Identity/ready/presence | D | D | W | D | D | D | self, stage rules |
| Control room, timer, reopen, publication, announce, end | D | W | D | D | D | D | owner, phase, version, no nested suspension |
| Save/edit/withdraw, own read | D | D | RW | D | D | D | active unfinished stage, proof for existing, revision, no locks |
| Anonymous body | D | closed alias | own proof | published alias | D | D | no owner linkage |
| Individual rating | D | D | own only | D | D | D | approved aggregates only otherwise |
| Finish | D | D | W | D | D | D | same stage, valid submission proof |
| Review hidden responses | D | closed only | own only | D | D | D | filter before delivery |
| Notes | D | RW | shared R | shared R | D | D | shared and published |
| Ending wishes | D | closed R | selected R | selected R | D | D | ending started, original identity choice |
| Published Journal | D | R | R | R | D | D | published and selected, permitted completion access |
| Facilitator Archive and export request | D | owner only | D | D | D | D | confirm internal archive, validate scope, redact fields |
| Ticks/transient events | D | R | room only | room only | D | D | membership plus current authorization |

## Risk register

- Critical — no confirmed credential leak or cross-room bypass in inspected application files. Unknown Git history and actual role grants remain release gates. Treat any leaked server credential as critical and request rotation.
- High — privileged REST key bypasses table RLS. A server projection error can expose whole rooms. Check cross-room reads, actor revocation and export scopes using real role tokens. Raw local answers, capabilities and session tokens coexist in plaintext origin storage. A copied capability plus membership can permit own, write and completion operations without separate author binding. Storage loss can orphan ownership. Preserve proof checks, compartmentalize local secrets and design recovery before changing identifiers. Never create a public author join.
- High — administrators with aggregate access can correlate issued types, timestamps, small groups or deterministic rating slots derived from room/member/metric. The rating source derives separately from token. Historical references and free text may identify someone. No absolute unlinkability claim. Separate protected ratings, limit staff projections, require distinct-member thresholds, avoid user-linked event logs, compare archive and participant output on synthetic canaries. Never infer anonymous authors from nickname, species, insertion order or timing.
- Medium — private channel join policy absent, legacy authenticated commands still callable, guest type is broad, no durable background settlement guarantee, read-modify-write hot room, shared browser sessions and refresh-token race. Pin command allowlists, use authorized private topics, test expired/revoked sessions, multi-tab refresh and idempotent scheduling. Owner delete is a real physical operation, not exercised here. Establish recovery and retention policy.
- Low — stored JSON parse failures and stale room pointers can disrupt recovery. Rehearsal no longer echoes supplied password. Protect locally generated ephemeral terminal output.
- Informational — no app cookie or IndexedDB persistence found. Production guards block silent rehearsal fallback. Log only redacted operation metadata. Verify CSP, service-key isolation, private archive handling and dependency advisories before real use.
