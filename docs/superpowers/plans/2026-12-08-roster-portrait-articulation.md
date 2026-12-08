# Plan — roster portrait articulation

**Design:** docs/superpowers/specs/2026-12-08-roster-portrait-articulation-design.md  
**Base:** 759729e616d32979f85fc96d564cb56fe7778acc  
**Scope:** dedicated 64×64 authored roster bust portraits; preserve full-body combat art.

## Task 1 — Red tests and durable requirements

- Add ten focused Node contracts in tests/native-roster-portrait-art.test.cjs.
- Update tests/native-roster-presentation.test.cjs so it requires a purpose-authored portrait view rather than asserting the old 32×40 combat sprite.
- Add the new test file to the Node contract step in .github/workflows/godot-native.yml.
- Add the native 16-school connected-component and expression checks in tests/godot_native_test.gd after the renderer is implemented (keep the test-first order: this is the next RED contract).
- Expected RED: the new portrait script, portrait API, capture contract and renderer checks are not implemented yet.

## Task 2 — Native 64×64 portrait renderer

- Add PORTRAIT_SIZE = 64 and render_portrait(fighter, expression) to scripts/pixel_template_renderer.gd.
- Build a connected bust silhouette with head, neck, shoulders, torso and integrated arms before drawing details.
- Reuse material ramps, deterministic identity seed and school kit data; author helmet, shoulder, shield/weapon accents as attached layers.
- Add four expression states and preserve scars, injuries and champion honours.
- Do not call render_frame or scale the combat sprite. Do not change GRID_W/GRID_H, pose data or atlas indices.
- Expected: each school/expression yields a non-empty 64×64 image; native connectivity check counts one opaque component.

## Task 3 — Roster portrait view

- Add scripts/fighter_portrait_view.gd as a TextureRect, nearest-neighbour filter, render_portrait-backed ImageTexture.
- In scripts/main.gd, swap only the roster dossier portrait creation to PORTRAIT_VIEW_SCRIPT. Keep FighterSpriteView use in all other screens.
- Add stable node names RosterPortraitImage_<fighter-id> for capture and tests.
- Expected: roster dossier keeps its existing layout and metadata, with three authored bust portraits.

## Task 4 — Visual evidence, audit and checkpoint

- Update tools/capture_ui_review.gd to assert and save the three real 64×64 roster portrait textures.
- Run all Node contracts in the Godot Native CI step, Godot native suites, production atlas export, Allegro validation and review screenshot capture.
- Inspect gladiator-roster.png at native scale and nearest-neighbour enlargement.
- Document the ten historical Node failures separately from current HEAD failures; do not reintroduce already-corrected assertions.
- Update CHANGELOG.md, docs/DEVELOPMENT_LOG.md and docs/ARGOS_HANDOFF.md with exact commit and CI evidence.
- Expected: complete CI green; 32×40 combat atlas unchanged.
