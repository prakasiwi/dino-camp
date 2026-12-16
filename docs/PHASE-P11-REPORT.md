# Phase P.11 — UI, audio and animation refinement

Implemented locally for owner review. Browser acceptance remains open. No new artwork, data migration, cleanup or deployment.

## Findings and changes

| Scope | Cause and implementation | Evidence |
| --- | --- | --- |
| AC-01–03 | Controls.tsx inherited toolbar geometry for a text action, general dialog spacing and text input styles for ranges. settings.css and adventure.css now isolate the compact scrollable dialog. Four 0–100 ranges use a 7px track inset by half the 20px thumb so the endpoints align with its center. Checkbox text wraps independently. Reset Audio to Default restores 100/20/30/50%, discussion reduction on and mute off. Graphics and Pause Motion stay separate. | Render tests and code inspection. Browser dimensions pending. |
| AC-04–05 | useCampSound.ts registered global pointerover audio. Removed it and restricted keyboard unlock to deliberate Enter or Space activation. manager.ts rejects hover requests and usage.ts retains the supplied file for development review. Visual hover remains. | Mocked cue regression covers hover suppression and retained click, selection, save and achievement events. No listening test. |
| AC-06–10 | The shared trigger sat at the border and Journal.tsx and camp-select.tsx supplied it too broadly. The 19px icon now sits centrally in a 40px target, 44px on coarse pointers. Activity hints remain in stages 2–6 and on the six weather choices only. The arrival activity and ordinary dropdowns omit them. Category data and form schemas remain intact. | Component checks. Keyboard, tap and optical alignment pending. |
| AC-11 | The fire overlay included a second stone base. Standalone alternatives also contain static objects. Ending.tsx uses the campsite itself with a flame silhouette clip in its 686 by 510 coordinate system. The overlay uses the same centered cover geometry as the stationary background. Glow and embers follow that source region. Logs and stones remain in the background. | Source images inspected. Live flame registration pending. |
| AC-12–13 | The old nameplate was outside the animated sprite and included extra spacing. SceneDino.tsx now anchors the label inside the moving artwork, 10px above its measured alpha bounds, centered with facing direction accounted for. Finale sizing balances opaque area with height and width limits and retains Ptero lift. ending.css sizes the banks by roster and viewport. | Remeasured sprites with tools/measure-characters.mjs into a temporary file. Measurements matched the checked-in bounds exactly. Geometry tests cover all six species. Live overlap checks including long mobile names remain open. |
| AC-14–16 | Removed the participant completion cleanup control and inline handler in src/app/App.tsx. No separate development utility retained. | Render checks and storage audit below. |
| AC-17 | No changes to room progression, reopen, publication, authorization, report generation or persistence contracts. | Automated suite passed. Live multiplayer, Supabase and browser audio continuity were not retested. |

## Clear Local Data audit

This was an ordinary completed participant action behind a confirmation, unavailable to facilitators. It was not restricted to local rehearsal. It called removeItem on the injected device storage or browser localStorage for only three keys derived from shelf in src/features/Journal.tsx.

- `camp-journal:<room ID>:<participant ID>`
- `camp-journal:<room ID>:<participant ID>:ballot`
- `camp-journal:<room ID>:<participant ID>:ballot:key`

The journal contains local answer copies, pending work, drafts and response editing capabilities. Removing it could lose unsynced work and local proof of ownership. The other keys hold local ballot state if present. Visual review can inject memory storage. The handler never called localStorage.clear(), touched IndexedDB or sessionStorage (including the separate Recap selection), removed authentication or room references, deleted rehearsal rooms, or changed Supabase records or submitted server answers. Audio preferences (dino-audio-v1), graphics and motion settings were unaffected. Leave Camp and reconnect remain separate. The handler was inspected without executing it.

## Review with original assets

These development fixtures use application components. They are not screenshots. Compare 390 by 740 and 1440 by 900.

- http://127.0.0.1:5173/visual-review#camp-lobby — open Settings, check the four endpoints and percentages, toggle Pause Motion and reset audio.
- http://127.0.0.1:5173/visual-review#volcano-valley — hover, focus or tap an activity info icon.
- http://127.0.0.1:5173/visual-review#dino-arrival — inspect the plain activity, then open Weather of Our Journey for six hints.
- http://127.0.0.1:5173/visual-review#dropdown-modal — open the selector and check plain options.
- http://127.0.0.1:5173/visual-review#persistent-pair
- http://127.0.0.1:5173/visual-review#persistent-trio
- http://127.0.0.1:5173/visual-review#persistent-seven — check the original ring, moving flames, duplicate species, labels and completed controls. Open Lihat Hasil Retrospective and return.
- http://127.0.0.1:5173/visual-review#persistent-empty — repeat without wishes.

## Verification

TypeScript, ESLint, 122 Vitest tests across 19 files and Vite production build passed. Vite warned about chunks over 500 kB. The 55 review fixtures are render coverage only. No test assertion failures in the executed unit suite.

Blocked before rendering were tests/p11.mjs, review:interactions and review:screens. Playwright Chromium shell 1259 was missing, installation hit ENOTFOUND for cdn.playwright.dev, installed Chrome aborted in macOS application registration and Vite bind failed with EPERM on 127.0.0.1 port 5173. No browser screenshots, responsive verification, animation playback or audible playback obtained. Run in a normal macOS terminal with network access.

```sh
cd /Users/doters/Documents/project/dino-camp
npx playwright install chromium
npm run dev -- --host 127.0.0.1
```

In another terminal run the browser checks.

```sh
cd /Users/doters/Documents/project/dino-camp
node tests/p11.mjs
npm run review:interactions
npm run review:screens
```
