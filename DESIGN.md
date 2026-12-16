# Locked master design

## Phase P · Current rules

Keep the approved landing, original backgrounds and sprites. Use a dedicated centered 40 px close target, a separate information button on each applicable option and a second row for bulk controls. The ending occupies the scene viewport.

The [Phase P report](docs/PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](docs/AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

Use one cream ResponseCard with a compact icon, identity, divider and vertically spaced short labels. Only authorized private editing shows a pencil. Use the original six weather icons for summaries and one animated scene on the personal page. Keep End Adventure outside the long response list.

[Phase O report](docs/PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

Keep the existing landing composition, rounded character artwork, wood, cream and green/gold hierarchy. Use compact neutral navigation, one announcement surface, labelled left-aligned answers and a separate modal header. Both roles share the same journal presentation.

[Phase N implementation and review](docs/PHASE-N-REPORT.md) supersedes conflicting instructions below.


Use immutable `dino-assets/` as the primary artwork source and `public/references/master-design.webp` as visual authority. Run `npm run assets` to rebuild the PNG library and manifest. Flag missing artwork for review. The product owner approved Landing. Preserve its presentation. Continue the journey and verify later screens before release.

Reference: `public/references/master-design.webp` (original approved collage). It overrides previous alternative generated visuals and HTML mockups. Do not alter or recreate this file. Existing prototypes were functional demonstrations only.

The six panels guide landing/join, character selection, Adventure Map, Dino Arrival/weather, Volcano Valley/backpack, and Campfire Journal. Maintain cute rounded toy-like baby dinosaurs, expressive eyes, warm saturated colors, organic prehistoric scenery, wood/stone/leaf/egg/fossil panels, playful readable typography, soft shadows, dimensional material and consistent composition. Fullscreen game scene with integrated HTML panels, not admin cards on a generic gradient. No stock system emoji in final gameplay. New scenes not shown directly in the collage (including facilitator) extend the same language; they need visual approval, not a new art direction.

Characters: Rex green Tyrannosaurus, Brachio blue Brachiosaurus, Trico purple Triceratops, Stego orange Stegosaurus, Ptero yellow Pteranodon, Anky coral/red Ankylosaurus. The last is an agreed character proposal whose distinct final model must be validated against the art direction. Reuse approved character artwork and sprite sheets throughout, including reactions. Accessories may vary. Character model, proportions, eye shape and colors remain consistent. Different species use appropriate motion.

Guided layered image scenes, Motion transitions, parallax, illustrated lighting, object interactions, ambient audio with independent mute, keyboard-accessible HTML controls, focus management, reduced motion and adaptive graphics. No penalty, ranking, leaderboard, competitive reward or anxiety-inducing timer. Time progression: morning → afternoon → golden hour → sunset → night. Each stage has its own environment with coherent island geography. Preserve visual hierarchy and master panel compositions. Low graphics keeps all image layers and reduces secondary motion. WebGL is unnecessary.

Visual gate: inspect original reference, create one production-style scene, capture fixed-frame browser screenshot, compare silhouette/materials/color/composition/type/lighting, run Impeccable critique and fix defects, obtain owner approval before multiplying scenes. No placeholder assets accepted as finished. Impeccable guidance cannot override the master without explicit approval.

## Panel mapping

Upper left → Landing Page. Upper middle → Choose Your Dino. Upper right → Adventure Map. Lower left → Dino Arrival. Lower middle → Volcano Valley. Lower right → The Last Campfire. Extend only from locked visual elements for other scenes.

The Landing Page features the red hatchling in its shell alongside Brachio, Rex, Stego, Trico and Ptero. The hatchling is scene artwork. The playable roster remains unchanged. Preserve original logo, CTA and greeting. The master remains immutable. Keep the reference separate from runtime layers. Camera-like motion means layer translation. Expressions use discrete frames.
