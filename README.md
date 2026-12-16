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
