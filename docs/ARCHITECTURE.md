# Technical architecture

## Phase O · 15 December 2026

Private navigation stays local. Server selection, presented stages, published IDs and immutable ending metadata are distinct. Participants follow the current section. The server deadline completes the room independently of animation playback.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

The shared journal derives groups from already authorized snapshots. Navigation and pending note text are local. Presentation, reveal membership, note revisions and rating aggregation are server controlled. Existing room persistence and invalidation channels remain in place.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Decision L · 14 December 2026

The server projects separate member and owner views from one room aggregate. Revision protects storage writes, version protects public controls and prep.revision protects private material. Workspace selection is local. Realtime ticks invalidate authorized reads. Private preparation uses no public tick. See [review lifecycle](RETRO-WORKSPACE.md).

This revision takes precedence over conflicting earlier text below.


Use immutable `dino-assets/` as the primary artwork source and `public/references/master-design.webp` as visual authority. Run `npm run assets` to rebuild the PNG library and manifest. Flag missing artwork for review. The product owner approved Landing. Preserve its presentation. Continue the journey and verify later screens before release.


Approved rendering decision · Image-Based Animated Game. React, strict TypeScript, Vite, Tailwind CSS, customized shadcn/ui controls, Motion, Zustand and Howler.js. React Hook Form and Zod remain planned for forms. The current backend runs in api/camp.ts on Node with the same command handler in Vite middleware. See DEVELOPMENT-STATUS.md for integration gates. Test with Vitest and Playwright.

A scene reads public/assets/asset-manifest.json, decodes its PNG/WebP layers and applies src/game/scenes/layout.ts in a shared design coordinate system. Use named HTML buttons and a native settings dialog. Motion handles entry, ambient movement, parallax and interactions. Complex movements require consistent sprite frames. Reduced motion and pause suppress idle, blink, reactions and scene transitions. Low quality removes environmental effects. Keep state local to the renderer and sync future semantic events only. Reuse images across scenes, preload the next scene and clean up timers and audio on unmount. No GPU-specific rendering dependency, Blender, GLB or skeletal rigging is required.

Authoritative state lives in PostgreSQL. Realtime private channels notify version changes; reconnect fetches fresh state, ignores stale version, deduplicates events. Presence ephemeral; membership persisted. Commands validate role, room membership and transition server-side in transactions. Optimistic version check on facilitator mutations; idempotency keys on retried writes. Timer represented by deadline/server time or remaining duration while paused; visible both roles, expiry not a transition. Pause permits saving. The room JSONB stores reopened stage numbers separately from stage and deadline. New member started and completed arrays feed facilitator progress. Existing JSONB rows without started or reopened use empty defaults. No schema change is required. Model authoritative stage and phase separately so revisiting does not destroy prior progress. Recap snapshot atomic with final lock. Public recap only includes released entries, never sends entire snapshot to participant clients prematurely.

State: database authoritative; guest membership session persisted; IndexedDB or equivalent local store for response capabilities/drafts; Zustand rendering state only. No secrets in VITE_* variables. Supabase project service keys server only. Vercel static SPA routing fallback for /facilitator and join URLs; backend migrations and functions deployed separately.

Suggested project layout: src/app, components/ui, components/game-ui, features/{participant,facilitator,journal,recap,voting,export}, game/{engine,cameras,characters,animations,environments,interactions,lighting,particles,audio,scenes,shared}, stores, schemas, services, hooks, lib, types; public/assets/{characters,environments,props,textures,audio}; supabase/{migrations,functions,seed.sql}; tests/{unit,integration,e2e,visual}. Keep original master reference.

Performance targets (proposed not measured): desktop 60 FPS target, minimum 30 FPS; mobile 30 FPS; initial interactive ≤5s on defined test network/device; stage transition 2–4s after assets available; realtime and save target <1s; 30 simultaneous participants. Define reproducible device/network profiles before release, record p95 latency and FPS, asset payload, failures. Support modern Chrome/Edge/Safari/Firefox, responsive layout. No claim these targets are achieved until measured.

## Current data path

The SPA posts authenticated JSON commands to `/api/camp`. The adapter verifies Supabase Auth via the user endpoint and reads the server-managed camp_master app metadata. Access to the database uses server credentials. RLS denies raw records to both browser roles. The service projects the member or owner view before returning. A separate membership-protected tick table carries room ID and public version. Browser clients listen to Supabase Postgres Changes, periodically refresh and recheck authority on reconnect. Private answer and ballot writes leave the public counter unchanged.

The rehearsal path is restricted to Vite development on loopback with a configured rehearsal password and no Supabase URL. It uses the same state machine with an in-process store. It cannot validate database security, production authentication or Realtime.
