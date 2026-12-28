# P273 — gladiator body-model pass

Date: 2026-12-28  
Repository: `franfische-spec/sands-gladiatus`  
Branch: `chatgpt/p273-gladiator-model-pass`  
Base: verified P271 tip `625fce2eec082d154a0b47a7fa3a422372b6ebfa` on `opencode/p271-status-plate-connectors`

## Objective

Continue the remaining character-model art pass. The catalogue already contains sixteen schools, four physiques and twenty-four base poses; the remaining issue is that much of the torso, shoulder, pelvis and lower-leg construction still shares generic geometry. Improve school identity in those anatomical regions without replacing the renderer or rebuilding already-authored helmet/weapon assets.

## Implementation

- Added `templates.schoolBodyProfiles` to `data/sprites.json` with sixteen school-specific four-part profiles: shoulder mass, pelvis/hip bridge, leg planes, and torso surface/anatomy.
- Updated the native `PixelTemplateRenderer` to consume those profiles. The 32×40 integer-raster compositor now gives the schools distinct pixel treatments for blocky/forward/sloped/rounded/layered shoulders, braced/tapered/twisted/compact pelvises, pillar/mobile/spring/runner/locked leg planes, and school-specific chest contours.
- Existing physique dimensions, foot anchors, knee articulation, weapon-grip/contact points, equipped armour overlays, shields, class signatures, personal hair/face/head accents and the 24 base pose IDs are retained.
- Added a native rendered-image regression that composites each school's anatomy profile with a shared palette and checks the sixteen outcomes remain visibly distinct, plus Node contracts for complete/unique profile coverage and renderer wiring.
- This is an anatomical model pass on the existing 32×40 silhouettes, not new animation frames or a save-schema change.

## Verification

- Exact-head Game CI and Godot Native CI are registered for this isolated P273 branch.
- Import/boot, native rendered model tests, all 16×4 physique rows, generated atlas review and exact-head CI are pending.
- Do not call the pass visually approved until the generated 16-school/4-physique atlas and normal-scale Arena captures have been inspected.

## Scope boundary

No combat calculations, event timing, Stage 2 source-frame IDs, equipment data, save schema, P271 connector code, P272 combat-feedback code, `main`, pull request, merge or release changes. Keep this branch isolated.
