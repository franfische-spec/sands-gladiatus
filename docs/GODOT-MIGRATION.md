# Blood & Laurel — Godot 4 migration

## Decision

Godot 4.x becomes the target game runtime. Electron is no longer the intended shipping runtime. The existing Electron/browser build is retained temporarily as a compatibility reference while gameplay systems and presentation are ported and validated; it must not be mistaken for the final architecture.

## Starting point

The migration branch is cut from `feat/household-legacy-adoption-honors-07`, preserving the latest 32×40 hand-authored pixel-template renderer and its 24-pose atlas work, as well as the existing gameplay branch history. The first Godot commit adds a runnable project shell and a clearly-labelled boot-stage arena composition. It is not a claim that the full game has already been ported.

## Target architecture

- **Scenes:** `scenes/` for application shell, ludus, roster, training, arena, results, and overlays.
- **Scripts:** GDScript for presentation, orchestration, AI runtime, save coordination, and native game systems.
- **Core domain:** deterministic, engine-independent rules expressed as GDScript resources/classes. Keep combat resolution separate from scene nodes and rendering.
- **Data:** versioned JSON-compatible resources for schools, equipment, skills, events, and campaign records. Existing save identifiers and semantics are compatibility contracts.
- **Rendering:** native 2D renderer, nearest-neighbour pixel atlases, AnimationPlayer/AnimatedSprite2D where appropriate, layered arena environments, particles, CanvasModulate/PointLight2D, and contact shadows. Avoid smoothing that destroys pixel-art edges.
- **UI:** native Control-based interfaces, responsive containers, reusable themes, keyboard/controller navigation, and reduced-motion settings.

## Port order

1. **Runtime shell:** project configuration, boot scene, input map, scene navigation, logging, and test harness.
2. **Data contracts:** document current save schema and create fixtures from real legacy saves before changing persistence.
3. **Pure domain port:** campaign state, fighter identity, equipment, schools, skills, relationships, injuries, economy, and weekly simulation. Port one bounded module at a time with parity fixtures against the existing implementation.
4. **Combat parity:** port continuous time-step combat, range/tempo/stamina/balance, action intents, weapon families, team targeting, bonds, chained bouts, chariots, weather, and champion phases. Preserve deterministic seeded outcomes where possible.
5. **Presentation:** port the 16 school identities, equipment overlays, 24-pose motion language, arena regions, solo/team/chained/chariot staging, and impact choreography into native Godot scenes.
6. **Management UI:** ludus, estate, roster, training, household, Hall of Champions, skill trees, weekly docket, reports, and settings.
7. **Save migration:** bidirectional import/export during transition, explicit schema versions, legacy fixture tests, and recovery on malformed saves.
8. **Release:** Godot export presets and Windows/Linux builds. Remove Electron packaging and dependencies only after feature parity, save migration, and release validation are demonstrated.

## Non-negotiable compatibility rules

- Do not discard or rewrite the active gameplay branch to create the Godot shell.
- Do not merge stacked gameplay PRs out of order.
- Preserve fighter, school, equipment, skill-node, relationship, career, and memorial IDs.
- Keep the existing 350-node progression inventory and all 16 schools.
- Preserve household adoption, champion honours, Hall of Champions, rivalry, bonds, injuries, mentorship, retirement, chariots, and continuous combat.
- Never claim a system is ported based only on a scene placeholder. Track parity and tests per system.
- Do not delete Electron files or dependencies until Godot has replaced their responsibilities and the native build is validated.

## First milestone acceptance

- The repository opens as a Godot 4 project.
- The main scene runs at desktop and resized window dimensions.
- The boot scene clearly identifies itself as migration foundation art, not final gameplay.
- The next milestone adds a data-driven native pixel-sprite renderer and a visual QA scene before replacing existing gameplay screens.


## Implementation checkpoint — 2026-12-05

### Native systems implemented on `migration/godot-4-runtime`

- Godot 4.7.2 project configuration, native scene boot, management navigation, responsive Control-based screens, save/load and a deliberate recovery mode for damaged campaign files.
- Native JSON catalogues extracted from the live source of truth: 16 fighting schools, exactly 350 school skill nodes, equipment catalogue, arena formats, regions, facilities, market goods, four seasons, weather, 15 deities and audio metadata.
- The original hand-authored 32×40 pixel art templates, school-specific materials/equipment layers, and 24 discrete integer-pose descriptors are now composed into Godot Images and ImageTextures. The same renderer is used in arena staging, roster portraits, training-yard figures and estate inhabitants.
- A Godot export script creates a 768×640 atlas containing 16 school rows × 24 frame columns. The Allegro Pixel Atlas Lab verifies frame-grid alignment, alpha coverage and palette size, and provides an integer zoom visual inspector.
- Native arena slice: continuous time-step 1v1 movement and combat, ranged weapon spacing, fatigue, parry, riposte, guard, evasion, combo pressure, stagger/balance, critical hits, skill bonuses and regional weather modifiers.
- Native campaign loop: a 52-week calendar, four seasons, deterministic weekly weather, daily recovery/training approximations, grain/provision consumption, fighter XP, level-ups and skill points.
- Native progression: school selection, prerequisites, mutually exclusive specialization path commitment, skill-point purchases, and calculation of learned passives used during combat.
- Native management transactions: facility upgrades, market goods, salves, training tablets, compatible equipment purchases and equipment-derived combat attributes.
- Native legacy actions: household adoption with loyalty-versus-fear acceptance and formal adoption restricted to freed fighters; one-time champion purse/laurel/retirement honours; Hall of Champions construction; individual plaques, busts and statues; career and win/loss records.
- A safe legacy importer retains the entire old JSON payload and writes a raw backup before translating the currently understood data. Unreadable native campaigns are not overwritten without an explicit recovery action.

### Validation

- GitHub Actions run **47539633992** passed all jobs on Godot **4.7.2 stable**.
- The run performed a headless project import and boot, compiled the Allegro utility, ran its bitmap/alpha self-test, ran the native Godot regression suite, exported the 768×640 atlas, validated its 32×40 cell grid with Allegro, and uploaded the atlas artifact.
- CI atlas report: 384 cells; 97 distinct RGBA colours; 142,338 opaque pixels; 349,182 transparent pixels.
- Artifact: `blood-and-laurel-godot-pixel-atlas` (GitHub Actions run 47539633992).

### Not yet at parity

This checkpoint is a verified native foundation and a growing playable slice, not a complete port of every legacy feature. The following still require implementation and parity tests before Electron can be removed:

- Team-combat domain: basic 2v2, 3v3, 5v5, 3v1 and custom 1–8-per-side starts are now validated in native GDScript, but the current UI/stage remains single-actor-per-side. Still pending: multi-actor arena presentation/selection, free-for-all, chained-pair combat, complete chariot/horse physics and crew roles, multi-bout event cards, champion multi-phase encounters and parity with the full original combat resolver/AI doctrine.
- Rival houses now have a deterministic weekly native simulation and overview. Still pending: full rival diplomacy/interactions, politics/elections/judgment, mythology actions/events/divine effects, Doctore specialization/mentorship, complete relationship history and all bond-driven morale effects.
- Full estate plot/building construction, staffing/upkeep/repairs, all optional facilities and their visual state transitions.
- Complete save-schema conversion and semantic parity for every old save field (the importer currently also retains the raw payload so unported fields are not lost).
- Adaptive procedural soundtrack, complete settings/accessibility behavior, all management screens and comprehensive Windows/Linux/macOS export QA.
- Manual playtesting and visual inspection at normal desktop and compact resolutions. Headless CI proves project/script execution and deterministic checks; it does not certify the artistic quality of the final game.

Electron dependencies and old web files remain as a temporary reference/compatibility layer on this migration branch. Remove them only after these parity items, legacy save fixtures, native export and manual QA are complete.


## Native team-combat increment — 2026-12-05

The GDScript combat domain is being extended in a bounded first step beyond isolated duels:

- Validated team entry point for pairs, 3v3, 5v5 and 3v1 champion bouts, plus generated `teams_XvY` (1–5 per side) and `custom_XvY` (1–8 per side) formats.
- Independent per-fighter initiative, action clocks, stamina, balance, combo state and autonomous target selection.
- Two-dimensional arena approach and retreat positions; dead or unavailable fighters are rejected and eliminated targets are abandoned.
- The original `start_bout()` 1v1 entry point remains as a compatibility wrapper for the current native arena view.

The team-domain increment is not accepted until its new Godot CI run passes. The current arena scene/UI still presents one actor per side. Chained bouts, chariots, free-for-all, horse/crew simulation, ammunition/reload, special move parity, relationship support and adaptive opponent learning remain out of scope for this slice.


## Latest verified build — 2026-12-05

- The native rival-house simulation is integrated and tested. It starts from the four source-authentic rival houses, advances once per campaign week with deterministic seeded outcomes, bounds finances/rosters and persists its history.
- `Rival Houses` now has a native overview showing each house's owner, epithet, region, motto, money, renown, morale, record, doctrine, roster and latest action.
- Godot export presets now create Windows Desktop and Linux/X11 release builds.
- **CI run 47540365264 succeeded end to end** on code head `7db4debab4adfc5006400752487d8c2230ccb0b4`: Godot import/boot, all native regression tests, Allegro utility compile/self-test, native sprite-atlas export, Allegro atlas inspection, Windows release export, Linux release export and uploads.
- Uploaded artifacts: `blood-and-laurel-godot-pixel-atlas` and `blood-and-laurel-godot-desktop`.
- The desktop artifact contains the Windows EXE and Linux x86_64 binary. This validates automated packaging, not manual launch/play QA. That remains an explicit release gate.


## P41 verification — native team-combat domain — 2026-12-05

- Verified code head: `33ee896bbc4ae96c1fe1b81083dd4d7016254c85`.
- GitHub Actions [Godot Native CI run 47540682218](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47540682218) completed successfully on Godot 4.7.2 stable.
- Successful steps: project import/script parse, headless boot, Allegro build/self-test, native data/save/combat/pixel tests, 768×640 atlas export, Allegro atlas validation, Windows Desktop export, Linux/X11 export and artifact uploads.
- Artifact names: `blood-and-laurel-godot-pixel-atlas` (ID `15941550721`) and `blood-and-laurel-godot-desktop` (ID `15940449654`).
- The combat tests exercise 2v2, 3v3, 5v5, 3v1 champion, generated 2v3 and custom 3v1-boss fixtures, deterministic outcomes/positions, lane changes and rejection of invalid/duplicate/unsupported rosters.
- Scope of this pass: domain logic only. The current arena screen still stages one fighter per side; do not equate this with a fully playable team-bout UI. Manual desktop launch/play QA is also still pending.
