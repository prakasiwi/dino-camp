## Q.5 — Vercel Deployment & Final Acceptance

[Release gates and handover](docs/integration/phase-q5/IMPLEMENTATION-REPORT.md). Owner accepted Q.4.1 UI and report content. Local Node 22 release checks passed. Hosted verification, eligible Hobby use, custom DNS and Production acceptance remain pending. The owner selected main directly without Preview. Target https://dino-camp.prakasiwi.com is unverified. Prior entries below are historical.

## Q.4.1 — Reports and export review

[Audit, evidence and review steps](docs/integration/phase-q4/README.md) · [Q.3 owner acceptance](docs/integration/phase-q3/10-ACCEPTANCE.md)

Q.4 hosted and functional results were accepted by the Product Owner. Q.4.1 passed 217 local tests. Hosted regression and print review remain open. With npm run dev, open /report-review?scope=archive or /report-review?scope=journal for synthetic examples. The next phase after acceptance is Q.5 — Vercel Deployment & Final Acceptance. Earlier status entries are historical.

## Phase Q.3 — Local verification passed, hosted and browser review pending

[Audit and reproduction](docs/integration/phase-q3/README.md) · [Product Owner closure of Q.2](docs/integration/phase-q2/14-READINESS.md)

Q.2 including Q.2.2 was accepted with 59/59 live scenarios, 8/8 catalog checks, synthetic cleanup, build and manual testing. Q.3 preserves the four applied migrations. Local tests passed 179/179. Run npm run dev for configured Supabase and bash tools/q3-native.sh live for confirmed synthetic checks. Prior status entries below are historical.

## Phase Q.2.2 — Ready for owner review

[River presentation, rejoin and verification](docs/integration/phase-q2/15-Q22-CLOSURE.md). The owner confirmed the previous live suite and four migrations. Do not reapply migrations. Guest departure keeps the session. Selected wishes remain private until End Adventure. Earlier status entries below are historical.

## Phase Q.2 — Authentication and privacy · partial

[Implementation and evidence](docs/integration/phase-q2/01-IMPLEMENTATION.md) · [Account CLI](docs/integration/phase-q2/03-ACCOUNTS.md) · [Migration approval gate](docs/integration/phase-q2/11-MIGRATION.md). The owner confirmed Q.1 base probes. Authenticated checks remain open. Q.2 requires a reviewed migration before connected use. No deployment.

## Phase Q.1 — Foundation applied, live access checks pending

[Implementation report](docs/integration/phase-q1/01-IMPLEMENTATION.md) · [Environment](docs/integration/phase-q1/03-ENVIRONMENT.md) · [Guarded migration runbook](docs/integration/phase-q1/06-MIGRATION.md). Use VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and server-only SUPABASE_SECRET_KEY. Legacy key names in earlier phase notes are superseded. Run npm run rehearsal for isolated synthetic data, npm run dev for configured Supabase. The owner confirmed all three migrations and RLS enablement on the linked project. Run the verification-only procedure in the [connection report](docs/integration/phase-q1/08-CONNECTION.md). No deployment performed. Keep real data out.

> [Phase Q.0 audit](docs/audit/pre-migration/01-REPOSITORY-AUDIT.md) · [Cleanup and verification](docs/audit/pre-migration/02-CLEANUP-REPORT.md). Supabase implementation is present but live authorization and browser checks remain open. Synthetic data only.

# Dino Camp — QA Retro 2026

**Phase O** · [Implementation report](docs/PHASE-O-REPORT.md) · [Retro Journal](docs/RETRO-JOURNAL.md) · [Closing scene](docs/ENDING-ANIMATION.md)

**Phase N · historical** · [Implementation, testing and visual review routes](docs/PHASE-N-REPORT.md) · [Retro Journal](docs/RETRO-WORKSPACE.md). Use synthetic data pending browser and Supabase verification.

**Phase L · synthetic rehearsal only** — [Report and release gates](docs/PHASE-L-REPORT.md) · [Camp Master guide](docs/CAMP-MASTER-WORKSPACE.md) · [Guided Campfire](docs/CAMPFIRE-PRESENTATION-FLOW.md). Decision L supersedes conflicting older instructions.

**Phase J · historical** — [Refinements, regression results and visual checks](docs/design/visual-review/phase-j/REPORT.md). 73 local tests passed.

**Phase I · historical audit** — [Implementation audit, test ledger, Supabase and local instructions](docs/phase-i/README.md). Visual review is available in development at `/visual-review`. 61 local tests passed. Browser and Supabase validation remain open. Earlier figures below refer to A–H.

Use immutable `dino-assets/` as the primary artwork source and `public/references/master-design.webp` as visual authority. Run `npm run assets` to rebuild the PNG library and manifest. Flag missing artwork for review. The product owner approved Landing. Preserve its presentation. Continue the journey and verify later screens before release.

Requirement baseline 1.0 — 13 December 2026. All 14 decision groups approved. Track implementation, remaining checks and operational constraints in [development status](docs/DEVELOPMENT-STATUS.md).

Start with MASTER-PROMPT.md, AGENTS.md, DESIGN.md and public/references/master-design.webp. Read the remaining docs before coding. Preserve the reference image unchanged. Product language: casual Indonesian prompts, English game labels. The 2026/2027 edition labels are configurable for reuse.

- PRD and USER-FLOW: product and user journeys.
- GAMEPLAY, REQUIREMENTS and ACCEPTANCE-CRITERIA: feature contract.
- ARCHITECTURE, DATABASE, API-SPEC and PRIVACY: proposed engineering contracts consistent with approved architecture; exact implementation details can be refined without changing product decisions.
- ASSET-MANIFEST: required assets, not supplied 3D models.
- DEVELOPMENT-PLAN, TEST-PLAN: implementation and release gates.
- DECISION-LOG: approved baseline and explicit engineering assumptions.

No existing HTML prototype is authoritative. The actual reference collage is the visual source of truth. Do not deploy with real personal stories until privacy and multiplayer tests pass.

## Running the game

Use Node 20.19.5 and npm ci. Run `npm run rehearsal` for synthetic loopback play. Open `/facilitator` for Camp Master and `/` in a separate browser profile for each participant. The terminal prints a temporary rehearsal password. Rehearsal data resets with the server. For Supabase use `npm run dev` after configuring the environment and database in [the setup and test guide](docs/DEVELOPMENT-STATUS.md).

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` verify the local implementation. Browser checks use `npm run review` and `npm run e2e`. The approved [Landing evidence](docs/design/visual-review/phase-01-local/REPORT.md) remains historical. The portable file is for Landing preview only.
