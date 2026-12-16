# Cleanup, recovery and verification

## Scope

No Git metadata available. Counts refer to regular-file logical bytes, excluding symlinks and directory overhead. Project root /Users/doters/Documents/project/dino-camp. External private recovery directory /Users/doters/Documents/project/dino-q0-recovery contains before.tar (pre-check tree excluding installed node_modules), archive/ with removed files in original relative paths and baseline verification logs. Do not publish the recovery directory. Restore a selected file into a separate folder for comparison, never extract over working changes. Example from the project root.

```sh
mkdir -p ../dino-q0-compare
tar -xf ../dino-q0-recovery/before.tar -C ../dino-q0-compare ./tools/portable.mjs
```

[ledger.csv](ledger.csv) records paths, baseline bytes, reason and recovery. For edits the size is the original file, not a deletion. The reproducible dist/ tree is treated as one generated directory. Vite replaced 521 files (151,747,111 bytes), recoverable in before.tar or via npm run build for current sources. 520 files after. Identical static files are not counted twice as source deletions.

| Area | Before | Archived or removed | After |
|---|---:|---:|---:|
| src + server + api | 60 | 0 whole files | 60 |
| Runtime artwork | 406 | 0 | 406 |
| Runtime recordings | 103 | 1 retired standalone WAV | 102 |
| Runtime audio including documentation | 106 | 1 | 105 |
| Direct packages | 25 | 0 | 25 |
| docs tree including assets | 88 | 30 historical artifacts, 14 audit files added | 72 |
| tests | 25 | 0, one fingerprint fixture added | 26 |
| tools | 8 | 1 | 7 |
| prototypes | 70 | 47 | 23 |
| audio source | 55 | 55 including metadata | 0 |
| Finder metadata across tree | 5 | 5 | 0 |
| .vite and .vitest-cache | 44 | 44 cache files moved, one regenerated | 1 |

Rows overlap. Overall 133 archive files, 5 metadata items and 44 cache files. Original source audio 54 files excluding Finder metadata matched public/assets/audio by SHA-256. Runtime has 6 BGM, 13 ambient, 32 effects in OGG (4,543,980 bytes), 51 PCM WAV fallbacks (75,694,956 bytes) and README, LICENSES and manifest. No substitution or new license claim. Source fingerprint fixture preserves byte-level regression checks. Manager and browser review test use runtime manifest. hover remains manual review only.

Archived areas include audio/, prototypes/legacy, prototypes/phase-01, superseded image-based-v1 implementation/tests/tools, docs/design/visual-review/phase-01-recovery and phase-01-image-based except required sources/landing.png, phase-01-local/Dino-Camp.html, tools/sound.py and public/assets/audio/forest.wav. Removed stale audio pointer from public/assets/asset-manifest.json and extractor. Archived Finder files and caches only by explicit paths. Preserved credentials, migrations, live data, current tests, original sheets, design references, historical reports and active source art. No browser storage touched. No dependency updates.

## Verification

| Check | Baseline | Cleaned |
|---|---|---|
| npm run typecheck, npm run lint | Passed | Passed including extra tsc unused checks |
| npm test | 122/122, 19 files | 122/122, 19 files |
| HTTP, authorization, state transitions, disclosure and export filters | Local suite passed | Local suite passed |
| npm run build | Passed | Passed, Vite >500 kB JS warning remains |
| Asset manifests, static output comparison and font URLs | Passed | Passed |
| node tools/portable.mjs | Failed on stale sound assertion | Passed after removing retired binding and embedding CSS campfire image. Generation only |
| npm run e2e | Blocked | Blocked |
| npm run review:screens, node tests/audio.mjs | Not tested | Blocked before rendering |
| npm audit | Blocked by registry DNS | No dependency changes, advisory status unknown |
| Production smoke, playback, real multiplayer, Supabase/RLS | Not tested | Browser/server blocked, live DB not tested |

The E2E preflight initially needed a rehearsal password. Repeating with an ephemeral environment password reached missing Playwright Chromium shell 1259 before and after. Vite dev and preview returned EPERM on loopback 5173 and 4173. No assertion failure in the executed Vitest suites. Provider tests mock HTTP and local multiplayer uses an in-process store. No visual acceptance, sound or database evidence inferred. The external extraction test initially exposed a missing welcome output folder. tools/extract.mjs now creates output parents. All 406 extracted PNGs and the manifest matched byte for byte without writing over application artwork.

On a browser-capable machine use npm ci, npx playwright install chromium, npm run rehearsal with a private CAMP_REHEARSAL_PASSWORD shared with the test shell, then npm run e2e, npm run review:screens, node tests/p11.mjs and node tests/audio.mjs. For static smoke run npm run build and npx vite preview --host 127.0.0.1 separately. Use a dedicated test project for database and API checks.

## Measurements

The cache total fell from 9,315,880 to 1,471 bytes. The separate Vitest local token was preserved. Vite transformed the development audio manager and JSON import in middleware mode even though its WebSocket listener was blocked.

Fixed-width values in bytes. The working tree excludes node_modules and dist, includes audit documentation. Cache is a subset of dependencies. Deployment payload means dist only, not server packaging or installed packages.

| Scope | Before | After | Net reduction |
|---|---:|---:|---:|
| All files | 691051157 | 606275143 |  84776014 |
| Working tree | 323529703 | 248324490 |  75205213 |
| node_modules | 215774343 | 206459934 |   9314409 |
| dist | 151747111 | 151490719 | 256392 |
| JavaScript | 533149 | 533149 | 0 |
| Runtime artwork | 69882793 | 69882793 | 0 |
| Runtime audio including docs | 80513061 | 80257017 | 256044 |
| docs | 97821273 |  28635795 |  69185478 |

Git-tracked sizes and counts are unavailable. No simulated savings for changing artwork or dropping fallbacks.
