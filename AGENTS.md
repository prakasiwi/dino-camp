# Coding agent instructions

Use immutable `dino-assets/` as the primary artwork source and `public/references/master-design.webp` as visual authority. Run `npm run assets` to rebuild the PNG library and manifest. Flag missing artwork for review. The product owner approved Landing. Preserve its presentation. Continue the journey and verify later screens before release.

- Read README, DESIGN, MASTER-PROMPT and docs/DECISION-LOG first; all 14 decisions are approved. Do not reopen them unnecessarily.
- Follow the complete requirements and acceptance criteria. Resolve technical ambiguities with safe defaults documented in the decision log; ask for approval for material scope/design changes.
- Extract PNG layers from dino-assets. Document missing pixels in docs/design/MISSING-ASSETS.md, Motion for transitions and sprite frames for expressions. Never display the full screenshot as the application. Keep legacy rendering archived. Record acceptance evidence in docs/DEVELOPMENT-STATUS.md.
- Use TypeScript strict mode, feature-based modules, reusable validation schemas, database migrations and server-side authorization. Never ship service role credentials.
- Do not use actual team data for tests. Preserve privacy and no-competition principles.
- Use Impeccable to critique, not redesign. Check reference screenshots at each visual gate. Use accessible custom controls and reduced motion.
- Run lint, typecheck, unit, integration and E2E as applicable. State exact test commands/results; never fabricate results. Record blockers and untested conditions.
- No destructive operations, external publication, paid asset purchases or deployment without appropriate authorization.
