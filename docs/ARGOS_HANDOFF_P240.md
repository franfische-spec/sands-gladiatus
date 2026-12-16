# P240 — Weapon and school-specific attack poses

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** chatgpt/p235-gladiator-design-pass  
**Implementation checkpoint:** 5bee84158cb37f6f93d2723707fa767844f6efd8 (validation in progress)

## Goal

Move beyond weapon-specific track timing and give each attack a visibly different loaded pose, committed action, follow-through and riposte. A second layer of school-specific offsets should keep two gladiators with the same weapon from looking identical in motion.

## Domina reference and boundary

Domina's developer has described a production process built around hand-authored low-resolution pixel-art keyframes, custom animation tooling and generated in-between frames. Blood & Laurel follows the same broad principle—authored key-pose intent and crisp pixel-aware rendering—but uses original silhouettes, palettes, compositions and code. The cited developer posts are recorded in docs/DOMINA-NORTH-STAR.md.

## Implemented

- Added eight data-authored attack pose profiles in data/sprites.json: blade, thrust, heavy, rapid, punch, ranged, scissor and control.
- Each profile supplies eleven whole-pixel key-pose descriptors for existing combat source frames 6–16, plus a distinct riposte offset.
- Added sixteen school-specific attack accents, one for every current school.
- The native renderer composes weapon-family and school offsets into the existing 32×40 pose, clamps all offsets to safe integer-pixel ranges, and exposes the matching weapon contact-tip calculation.
- Arena fighters preload eleven strike and eleven riposte image variants. Existing attack/riposte frame-ID sequences, timings, continuous combat rules, save fields, and the original 24-pose/8+8+6 atlas sections remain unchanged.
- Ludus yard previews use the same pose renderer. Weapon trails and impact contact use the matching variant's weapon tip rather than falling back to the shared base pose.

## Validation added

- Node data/source contracts verify all eight families, all sixteen schools, eleven key-pose entries per family, integer-pixel offsets, and CI wiring.
- Native Godot image tests compare each representative weapon family with the shared pose, compare strike and riposte images, verify the exact 32×40 contact endpoint, and check all sixteen school accents against a no-accent renderer.
- Existing tests continue to enforce the base atlas length, contact geometry, weapon trail families, animation timing and combat rules.

**Current status:** exact-head Game CI and Godot Native CI are running on the branch. Their final results will be recorded here after they finish. Manual visual approval on the owner's target PC/GPU remains outstanding; a passing CI is not final art sign-off or a hardware performance guarantee.

## Files in this pass

- data/sprites.json
- scripts/pixel_template_renderer.gd
- scripts/pixel_fighter.gd
- tests/godot_native_test.gd
- tests/native-weapon-pose-identity.test.cjs
- tests/native-weapon-trails.test.cjs
- .github/workflows/godot-native.yml

## Next 1–3 actions

1. Complete exact-head Game CI on Ubuntu/Windows and Godot Native CI; fix any real renderer or geometry regression without weakening image comparisons.
2. Inspect the exported attack/recovery review atlas at native 32×40 scale and nearest-neighbour enlargement.
3. Keep the branch isolated; no PR, merge, release or main change.

**Boundary:** no combat rules, save schema, Arena staging logic, existing frame IDs, main, PR, merge or release changes.
