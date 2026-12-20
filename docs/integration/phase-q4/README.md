# Q.4 — Journal, reports, publication and ending integrity

[01–05 Audit and data rules](01-AUDIT.md) · [06–10 Reports, privacy and recovery](06-REPORTS.md) · [11–13 Results, operator steps and acceptance](11-VERIFICATION.md) · [Q.3 acceptance](../phase-q3/10-ACCEPTANCE.md)

The owner confirmed the Q.4 security, catalog, journal, privacy, ending, persistence and seven-participant multiplayer runs, build and functional review. Q.4 remains open only for the Q.4.1 refinement and sign-off. No migration or deployment. [Synthetic Archive](samples/Facilitator-Archive.md) · [Synthetic Journal](samples/Published-Journal.md)

Q.4 changes touch server/report.ts, server/service.ts, src/features/export.ts, package.json, tools/q2-security.sh, tools/q2-live.mjs, tests/journey.mjs and tests/unit/q2-runner.test.mjs. New code is in tests/unit/q4.test.ts and tools/q4-{api.ts,cold.mjs,fixture.mjs,journal.ts}. The README, development status and Q.3 acceptance records distinguish prior from current evidence. Earlier Q.1–Q.3 changes were already present on main. Review them separately before a checkpoint such as "Record accepted Supabase foundation, identity and multiplayer reliability through Q.3". Do not stage environment files, local sessions, browser captures or .q2-evidence.
