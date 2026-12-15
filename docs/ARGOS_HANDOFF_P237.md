# P237 — Gladiator personal head identity pass

**Date:** 2026-12-15  
**Repository:** `franfische-spec/sands-gladiatus`  
**Active branch:** `chatgpt/p235-gladiator-design-pass`  
**Implementation HEAD:** `4074f947a19fe0a46cefe05db4299f173bcc76b8`

## Objective

Continue the owner-requested gladiator visual redesign by improving individual fighter identity at the native 32×40 pixel scale without changing school silhouettes, animation indexing or Arena staging.

## Implemented

- Eight deterministic personal hair silhouettes for helmetless fighters.
- Eight exposed-face treatments, including beard, moustache, stubble and scar variations.
- Four restrained helmet trim variants, driven by the existing stable fighter identity seed.
- All details reuse the existing authored three-tone material ramps.
- Hair variants remain inside the established compact head contour. The native test checks all eight complete head images against the existing 12×10 bound.
- The renderer retains the native 32×40 grid, sixteen schools and twenty-four pose frames. No new save data, animation frames or identity fields were introduced.

## Files

- `scripts/pixel_template_renderer.gd` — production head, hair, face and helmet detail rendering.
- `tests/godot_native_test.gd` — native pixel comparisons and per-variant head-bound regression checks.
- `tests/native-head-identity.test.cjs` — Node source and native-test wiring contract.
- `ROADMAP.md`, `CHANGELOG.md`, `docs/DEVELOPMENT_LOG.md` and `docs/ARGOS_HANDOFF.md` — checkpoint records.

## Verification

**Game CI:** [Run 49675872942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872942), exact implementation HEAD. Completed successfully; 706/706 tests passed on Ubuntu and 706/706 on Windows.

**Godot Native CI:** [Run 49675872815](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815), exact implementation HEAD. Completed successfully. Godot 4.7.2 import/parse/boot, native renderer/gameplay suites, Allegro bitmap/alpha and atlas validation, production atlas export, Arena/Ludus/UI captures, Arena frame-budget diagnostics and Windows/Linux desktop exports passed. No failed steps; the optional diagnostic-log upload was skipped.

**Visual artifacts**
- Production 32×40 atlas: [artifact 16943890987](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16943890987)
- Arena 1v1 review: [artifact 16944150711](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944150711)
- Arena 3v3 review: [artifact 16944865808](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944865808)
- Arena 5v5 review: [artifact 16944376224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16944376224)
- Windows/Linux desktop exports: [artifact 16943333422](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815/artifacts/16943333422)

The atlas and native Arena captures were reviewed. The sixteen school silhouettes remain distinct and the head proportions remain compact. CI-rendered capture review does not replace owner-PC/target-GPU approval.

## P236 status correction

The two cleaned-tree P236 runs previously marked pending in the roadmap later completed successfully: Game CI [49627655621](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49627655621) and Godot Native CI [49627655334](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49627655334). The roadmap marker has been reconciled.

## History and failed iteration

The first hair iteration exceeded the compact head contour. It was replaced with eight variants constrained to the established volume, and the native image test now checks each full variant. A first CI run also exposed a missing continuity phrase in the roadmap; that historical handoff reference was restored before the successful exact-head runs.

## Pending / next actions

1. Owner review of the Windows/Linux build on the target PC/GPU at normal 1v1 and 3v3 live-combat scale.
2. Record whether the individual head details remain legible in live combat; adjust only if the actual hardware review identifies a reproducible issue.
3. Consider opening a PR only after owner approval. Do not merge, release or modify `main` without the separate approval required by project rules.

## Branch boundary

No PR was opened, no merge or release was performed, and `main` was not changed. P237 did not modify `scripts/arena_stage.gd`, Arena staging, combat rules or performance code.
