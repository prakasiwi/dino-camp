# Local image library

[Manifest](../public/assets/asset-manifest.json) separates the 13 Landing layers in `assets` from 393 review candidates in `library`. Runtime preloads only Landing images. Each image has a source, pixel dimensions, crop, SHA-256 and approval status. Source sheet crops use x, y, width and height. The older welcome crop uses original master pixels. Positions use a 1092 × 960 layout with normalized anchors. The eyelid uses Rex pixels. Controls follow the safe area. The background covers the viewport.

Run `npm run assets` from the root. Keep the archived master lettering under prototypes/image-based-v1. Inspect [inventory](design/visual-review/phase-01-local/inventory.json) and [edge cases](design/MISSING-ASSETS.md) before selecting later sprites. The existing synthesized audio remains separate. No external license grant is recorded in the pack.

## Later inventory, outside the current gate

Character sprite families: rex, brachio, trico, stego, ptero, anky. Common scale conventions, anchors, palette, sprite sequences and animations species-appropriate. Actions: idle, walk, run, sit, sleep, wake, happy, sad, confused, tired, excited, calm, wave, laugh, dance, love, celebrate, pick up, put down, look at, hold, wear/remove backpack, unpack, dig, discover, collect, plant, water, campfire sit/warm/listen, cheer/wave goodbye. Reuse approved frames as suitable; no impossible anatomical gestures. Accessories backpack, explorer hat, tools, Camp Master gear.

Environments: landing camp, join egg/hatchling, character selection, lobby, island map (connected stone paths, volcano, waterfalls, bridges), morning arrival, valley, purple crystal cave, fossil excavation, giant tree forest, sunset river/bridge, night campfire. Shared rocks, trees, ferns, leaves, terrain, water, sky, wood/stone panels, fossils and signage. Props: six weather objects, nine category rocks, backpack, five crystals, letters, dig spots, brush/shovel/chest, five treasure types, three seed types, pots/watering can, Keep backpack/Leave basket/Start sprout, Golden Leaf, journal, vote footprints, wish stars. Collectibles: arrival weather token (exact shape proposed), Backpack Charm, Purple Crystal, Golden Fossil, Wisdom Seed, Golden Leaf, Campfire Journal. No collectible tied to count.

Audio: ambient camp/forest/cave/river/night/fire, birds/wind/water, footstep, rock, dig, discovery, planting, UI feedback and closing; no startling sounds. Mute controls and reduced motion. Assets compressed for browser; record size, pixel dimensions, transparency, layer order and licenses. Visual acceptance screenshot for each character and scene, plus mobile/low quality. 

