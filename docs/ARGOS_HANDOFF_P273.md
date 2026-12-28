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

## Visual verification follow-up — OpenCode, GTX 1080, 2026-12-28

Exact reviewed source HEAD: `4a3dd362afac1e722f02c8ef18454d7b29205c15`.

- Remote branch HEAD confirmed with `git ls-remote`; Godot 4.7.2 import/boot exit 0, Node suite 818/818, `godot_native_test.gd`, Stage 2 contact and Arena overlay native tests PASS.
- Atlas export exit 0: 12 review sheets including production atlas, physique atlas (16 schools × 4 physiques × 24 poses), school head identity, silhouette, locomotion, impact, attack, defense, recovery and related review sheets.
- Team Arena capture exit 0: 1v1 stagger `[41,43,44,44,13,15]`; 3v3 140 frames / 18 impacts / 3:3 survivors; 5v5 180 frames / 36 impacts / 3:4 survivors.
- Manual inspection at 1×/4×/8× found all sixteen school silhouettes recognisable; six target pairs were distinct, foot baselines held, and no detached limbs or cell-edge clipping were visible in the inspected cells. Spartan's fortress/gold identity reads separately from Provocator's darker/slender profile.
- Important residual art note: physique deltas inside a school remain subtle (a few pixels in shoulder/leg mass at 32×40). This is an improvement opportunity, not a rendering or test failure; identity separation is strongest by school.
- The Prometheor journal accepted OpenCode's verification report. Evidence hashes: main atlas `bba373e93b9fc446a770f62c15157d4c19ab05f0170efd4f9d39e82e2ff6f3e2`; physique atlas `fe540c371c1fab279be28e127ad04340edba446c8f94d31abe31621b0c87b972`; school-head atlas `7500d66dd3be0c18d59cee932270c71ee01f62dfd7fcc723efb20b7dc8c229d6`; 3v3 capture `da9feead3abd64b1634fb4e674e5293ad9149fb1e66db9090bcc8925cadfd353`; 5v5 capture `42bb26834b2a09827d06cf5bbcefd322349da5a1c008815f975f03e1a6afbe83`.
- Exact-head Game CI `52298993992` and Godot Native CI `52298994031` both succeeded on this HEAD. This records approval of the P273 visual pass; the later P274 combined-tree CI remains a separate verification requirement.

