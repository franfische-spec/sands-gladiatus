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
