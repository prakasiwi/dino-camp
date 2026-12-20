> [Q.3 accepted by the Product Owner](10-ACCEPTANCE.md). The original local run and its blocked checks below predate subsequent owner evidence.

# Q.3 multiplayer reliability

[Q.2 approved](../phase-q2/14-READINESS.md) · [01–07 Reliability](01-RELIABILITY.md) · [08 Performance](08-PERFORMANCE.md) · [09–12 Verification and release gate](09-VERIFICATION.md)

Local implementation is ready for review. No migration, remote fixture creation or deployment occurred here. Use native macOS Terminal from the project root.

```sh
bash tools/q3-native.sh local
bash tools/q3-native.sh live
```

The live profile runs npm run test:security:live then npm run test:multiplayer:live. Each requires separate TEST confirmation after the linked target, local key checks, rollback probes and catalog gates. Inspect and confirm the narrowly scoped cleanup SQL when the CLI prompts. Use the latter npm command independently to repeat only multiplayer. Use a quiet testing window, stop on unexpected target, permission or rate errors, and check the manifest before retrying. Do not run the 30-person profile on hosted infrastructure.

For connected browser review use npm run dev, the exact Local origin printed by Vite and /facilitator. Use an isolated synthetic room, separate browser profiles per identity and another tab of the same profile for MP-14. Preserve the existing room. The automated browser script is separate and uses synthetic local rehearsal only. Close any rehearsal server on 127.0.0.1:5173, install Chromium with npx playwright install chromium if missing and run bash tools/q3-native.sh browser. This starts a temporary server and stops its own process after npm run e2e. It does not establish hosted behavior.

No changes to the public or server credential contract. Existing work on main predates this phase. Review earlier changes separately before checkpointing, particularly the prior Q.1 and Q.2 migrations, evidence and account tools. Do not stage .env.local or .q2-evidence.
