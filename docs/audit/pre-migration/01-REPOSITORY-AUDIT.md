# Phase Q.0 — Pre-Migration Audit & Repository Cleanup

## Baseline and scope

15 December 2026, /Users/doters/Documents/project/dino-camp. No Git worktree detected at or above root. Branch, log, index, tracked bytes, ignored/untracked split, modifications and historical secrets cannot be established. Do not interpret this as an empty history. Snapshot and ledger in [02](02-CLEANUP-REPORT.md). No browser state or database changes.

| Classification | Paths and disposition |
|---|---|
| Runtime | index.html, src except review fixtures, public/assets, api/camp.ts and server except rehearsal. vercel.json and package files support deployment. |
| Development | tools, tests, src/review, server/rehearsal.ts, TS/Vite/Vitest/ESLint configuration and hidden ignore/example files. node_modules is regenerated installation state, dist generated payload. |
| Design inputs | dino-assets contains 28 PNGs, manifest and README. tools/extract.mjs reads these and the archived v1 manifest and welcome pixels under prototypes/image-based-v1/public. Keep that coherent source set. public/references/master-design.webp feeds tools/preview.mjs and is mandated by AGENTS. tests/review.mjs reads phase-01-image-based/sources/landing.png. |
| Database | supabase/migrations and tests, server/supabase.ts. No destructive changes. |
| Documentation | Root instructions, design, prompt, README, requirements package and docs. Preserve source decisions and historical traceability. P.11 overrides P hover, cleanup and tooltip scope. P overrides O single presentation, journal-only reopening and ending navigation. Earlier Phase I–O verification reports describe their own versions. Current schema and safety gates are in 05–10. |
| Archive/remove | See ledger.csv. Remaining original references have active consumers or retained design evidence. |
| Review required | 86 check-edge manifest entries excluded by scene registration. Keep for visual QA and extraction reproducibility. Do not infer missing demand from literal searches. |

[inventory.csv](inventory.csv) lists retained non-generated files outside this audit, formats, bytes, classification, fingerprints and reference clues. [modules.tsv](modules.tsv) tracks application imports including lazy imports. Identifier substring matches are clues only. Dynamic paths include character pose/species, weather, rewards, form registries, late environments, CSS campfire and the Howler stage/codec selector. Landing preloads 13 images. The library supplies 393 other candidates. No duplicate hash in public/assets or dist. Largest PNGs are map 3,004,841 bytes, clearing 2,846,333 and valley 2,577,823. No artwork re-encoded. Consider separating review-only sources in a later validated generator change.

## Code and dependencies

All active TS modules had incoming references except the HTML entry. Extra TypeScript unused-local/parameter check passed. Removed the orphan CampMasterDialogue export and its .speech rules. Notification delivery uses Announcement.tsx. The active application has no Clear Local Data, Privacy Information navigation, manual grouping, review checklist, manual lock, sequential reveal, Campfire ready prompt, live-return action, mandatory voting/action/matching, nested reopen, journal-only reopen, automatic completed journal switch or dropdown hints. Hover is blocked by manager.cue and is still manually auditionable. tab tracks latest publication alongside opened. Review/ready, legacy record preparation, votes/actions, matching, withheld, Summary and ballots still have schema, command, projection or test consumers (server/camp, prepare, report and decision-l tests). Some commands are directly callable by authorized clients even without UI. Keep historical readers. Restrict future writers through an explicit command allowlist after compatibility tests.

App.tsx (512 lines), Journal.tsx (760), game.ts schemas (484) and server/camp.ts (462) concentrate recovery, UI and branching. Separate command validation from rendering incrementally. Stage/tab offsets, timer defaults and content-specific display mappings need parity fixtures. Dispatch owns authorization and revision retries. readRoom and scopedReport are different projections and need differential privacy tests. Auth JSON parsing can fail on corrupt storage. Timed-out operations need idempotent retry. App coalesces refreshes and cleans up subscriptions and polling. No evidence of a second normal audio manager. Realtime join acknowledgement and errors need instrumentation. No claim of long-run leak testing. Console output found includes development journey state and audio asset IDs. Rehearsal now avoids echoing a supplied password. Temporary randomly generated loopback passwords still appear locally.

Installed Node 20.19.5, npm 10.8.2. npm ls --depth=0 resolved all 11 runtime and 14 development dependencies. See [dependencies.txt](dependencies.txt). React, slot/CVA, Fredoka, icons, Motion, Zustand, RHF, Zod and Howler have active imports. Tailwind, Vite, Vitest, ESLint, TS, Playwright, Sharp and type packages support styles, tooling or validation. Supabase uses fetch/WebSocket. Export uses browser APIs. No removable direct dependencies or lock changes. Nested copies include minimatch, brace-expansion, semver, ignore, magic-string, eslint-visitor-keys and native/WASM helpers. Preserve lock resolution until tested. Zod is pinned by tarball URL. npm audit blocked by registry DNS. Severity unknown. Re-run npm audit and npm audit --omit=dev, triage production reachability and patch individually before release.

## Evidence index

[03 state](03-CURRENT-DATA-INVENTORY.md) · [04 browser storage](04-LOCAL-STORAGE-AUDIT.md) · [05 database](05-SUPABASE-READINESS.md) · [06 mapping](06-DATA-MIGRATION-MAPPING.md) · [07 ERD](07-TARGET-DATABASE-DESIGN.md) · [08 access](08-AUTHORIZATION-AND-PRIVACY.md) · [09 Vercel](09-VERCEL-READINESS.md) · [10 cutover](10-MIGRATION-EXECUTION-PLAN.md)

## Decision

Ready for Phase Q integration work with documented issues. Production remains gated on real authentication, cross-room RLS, concurrency, browser and recovery tests. No Supabase migration, production operation or Vercel deployment was executed. Independent browser profiles and synthetic data remain required for rehearsal. The Git baseline must be established before relying on tracked-file or historical secret checks.
