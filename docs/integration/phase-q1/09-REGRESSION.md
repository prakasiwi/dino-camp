# Regression record

| Check | Result |
|---|---|
| Pre-Q.1 npm test | Passed 122 tests in 19 files |
| Closure baseline and rerun npm test | Passed 130 tests in 20 files |
| npm run typecheck, npm run lint, git diff --check | Passed after correcting a test-only lint error |
| npm run build | Passed with existing large chunk warning. No source maps produced |
| Local asset comparison | All 406 images, 51 OGG and 51 WAV files identical in public and dist |
| Local rehearsal | In-memory HTTP/authorization suite passed. Vite isolated mode resolved without public project variables |
| Browser and listening | Blocked. npm run rehearsal hit EPERM on loopback 5173 and npm run e2e lacked Playwright Chromium shell 1259 |
| SQL execution, live Auth, REST, RLS and Realtime | Blocked or not run. See 08 |

The original provider test for legacy credential headers was adapted to require rejection of the retired legacy path. Existing role assertions and modern apikey-only RPC checks remain. Eight additional cases cover server REST and session rejection, config guards, provider denial and transient failures, guest signup, socket credentials and cleanup, wrong host rejection and browser Auth unavailability. HTTP handler, rehearsal, privacy, projections and state-machine results remain local evidence only.

```sh
npm run typecheck
npm run lint
npm test
npm run build
node tools/q1-check.mjs
git diff --check
```

Browser-capable follow-up uses npx playwright install chromium and two terminals with the same private CAMP_REHEARSAL_PASSWORD set locally. Run npm run rehearsal in one and npm run e2e in the other. Keep real credentials out of logs and do not run synthetic E2E against a connected project.

## Closure pass

Typecheck, ESLint, 130/130 Vitest tests, production build and 508 byte comparisons passed. No tracked artwork or audio diff. Local q1-check passed the secret scan, linked project marker and 762 reachable non-tree Git objects including the commit. The public-key request stopped at DNS resolution. CLI catalog request could not obtain the authenticated session. SQL role probes were not sent after that prerequisite failed. Previous browser restrictions were not retried. No new listening, socket or multiplayer evidence.

Offline mocked HTTP checks accepted expected base, ordinary and guest results and rejected unexpected public HTTP 200 on camp_ticks. These are separate from Vitest and hosted verification.
