> [Q.2.2 evidence](15-Q22-CLOSURE.md) supersedes prior pending statuses below. Owner confirmed the previous 52/52 live checks, 8/8 catalog assertions and cleanup. The extended runner awaits a separate run.

> **Q.2.1 update** — The owner confirmed all four migrations and the Q.1 foundation checks including cleanup. Earlier pending migration instructions below are historical. Do not replay migrations. [Run the updated security checks](10-LIVE.md). Local baseline now 152 passing tests. Full hosted Q.2 verification is pending.

# Local regression

Node 20.19.5. Q.1 baseline 130 tests. Q.2 passes 143 tests across 22 files. Existing provider coverage now requires rejection of unprivileged email users and a positive protected RPC before master access. Guest signup coverage runs at join instead of list. Added 13 cases for account administration, identity, recovery and ownership. A separate temporary memory harness exercised 27 scenario assertions. These are not additional Vitest tests or live integration results.

```sh
npm run typecheck
npm run lint
npm test
npm run build
node tools/q1-check.mjs --link
git diff --check
```

Local TypeScript, ESLint, Vitest, build, leakage scan and diff checks passed. Vite reports a chunk above 500 kB. The 406 PNG, 51 OGG, 51 WAV and additional reference WebP were byte-identical in public and dist. No artwork changes. Loopback bind returned EPERM and the Playwright Chromium executable was absent. No actual browser or listening verification. Run npm run rehearsal and npm run e2e in separate native terminals with the same local rehearsal password and installed Playwright Chromium. Use npm run dev only for configured connected development after migration. Do not run rehearsal fixtures on production rooms.
