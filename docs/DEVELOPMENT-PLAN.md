# Vertical slice implementation plan
No delivery estimate or claim of completed software. Date proximity to planned retro makes scope/asset risk material. Preserve approved functionality and visual gate; if schedule cannot fit, report blockers and seek explicit scope change, never silently swap in generic UI.

| Phase | Scope | Exit gate |
|---|---|---|
| 1 Foundation | repo inspect, tooling, schema skeleton, env, skills, design tokens | runnable project, lint/typecheck, reference intact |
| 2 Image-based visual foundation | six extracted characters, environment, sprite proof, custom controls, asset manifest | screenshot compared to master and owner visual approval before other scenes |
| 3 Multiplayer foundation | facilitator auth, rooms, guest join, six character selection, lobby/presence, state/version | multi-context join, duplicate dinos, reconnect, authorization tested |
| 4 First vertical slice | map, Dino Arrival, capability journal, save/edit, simple recap | complete working end-to-end and privacy tests |
| 5 Core gameplay | valley, cave, fossil, wisdom, river, multi-entry inputs and drafts | all field contracts, animations, repeat entries, skip and visual gates |
| 6 Last Campfire | final lock, six tabs, reveal, notes, groups, matching, votes, actions, wishes | multi-client full recap and privacy tests |
| 7 Camp Master completion | timer both roles, pause/reopen, announcement, archive, access, export | operator flows and all formats verified |
| 8 Release | load, visual, security, accessibility, recovery and full rehearsal | no critical failures; owner release approval |

P0 core flow, layered image foundation, anonymous response, journal, realtime and recap. P1 full contextual animation, reactions, collectibles, voting, action/export. P2 extra cinematic polish/particles/audio variations. Priority is sequencing, not permission to omit approved features from final release. Maintain decision log and phase evidence. Do not develop everything in one giant task; complete visual proof first. Use synthetic test rooms. Keep rollback/migration notes and release checklist.
