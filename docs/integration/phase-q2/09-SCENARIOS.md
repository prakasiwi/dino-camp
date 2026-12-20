# Security scenarios

Local tests use isolated memory stores and mocked HTTP. Live prerequisites are the verified project, CLI session, enabled Anonymous Auth, explicit TEST confirmation and approved migration for the full run. Live IDs correspond to tools/q2-live.mjs. The private result file records each passed check and the first failure. Pending means no live assertion was observed.

| ID / feature | Identity and steps | Expected | Actual / redacted evidence |
|---|---|---|---|
| LOCAL-input | Operator submits invalid email, weak or mismatched password, wrong ref | Abort before mutation | Passed, q2-admin unit suite |
| LOCAL-seed | Operator repeats seed, interrupts role assignment or password change | No duplicate, no password in partial error, reset stays closed | Passed with mocks. Interactive masking pending TTY review |
| Q1-visitor, ordinary, guest | Query raw aggregate and sensitive projections, call valid RPC | Permission denial or hidden RPC | Pending live |
| Q1-invalid, valid, limit | Service sends invalid arguments, then repeated valid one-hit bucket | 400/22023 then true and false | Invalid confirmed by owner base run. Positive pending |
| SEED, DUP | Create two masters, repeat and try ordinary elevation | Idempotent, ordinary rejected | Pending live |
| AUTH | Log in, try bad password, ordinary and guest access, malformed token, disable, re-enable, reset | Only active fresh master sessions, old password rejected | Role mock passed. Live pending |
| OWNER | A and B create and list, B reads, changes and exports A | Own only | Local passed, live pending |
| MEMBER, ROOM | Retry join, supply other ID, cross-room read | Same member, no impersonation | Local passed, live pending |
| ROLE | Guest attempts stage changes, publication and role writes | Denied | Local commands passed, live grants pending |
| PROOF | Second guest copies capability for read, edit and completion | All denied | Local passed, live pending |
| PRIV | Save named and alias answers and private note, compare owner, participant, archive | Alias preserved, no protected fields, no hidden content to guest | Local passed, live pending |
| STAGE | Edit closed response then reopen and edit | Closed denied, eligible owner allowed | Local passed, live pending |
| PUBLIC | Show stage, select one, export, hide stage | Only selected answer available while published | Local passed, live pending |
| SESSION | Refresh token, read progress and original answer | Same member and authorized answer | Mocked reload passed. Hosted refresh pending |
| LOCAL-recovery | Corrupt, expire, disconnect, retry | No automatic new identity or journal loss | Passed with mocked requests. Real expired JWT pending |
| TICK | Guest and foreign guest subscribe, trigger both rooms | Each sees own counter only | Pending live sockets |
| CLEANUP | Match exact IDs and check absence | No remaining synthetic rows | Pending live |

Also verify masked prompts and cancellation in native Terminal, full browser close/reopen, network drop, independent storage and real token expiry with synthetic identities. No browser evidence recorded for these cases.
