# P240 — Weapon and school-specific attack poses

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** chatgpt/p235-gladiator-design-pass  
**Validated implementation HEAD:** 5142b5689da51fe7055b16b57b76d41fa70d1468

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

## Exact-head validation — 2026-12-16

- **Game CI #1039:** 716/716 tests passed on Ubuntu and 716/716 on Windows; zero failures.
- **Godot Native CI #1515:** 46 successful steps, zero failures. Godot 4.7.2 import/parse/boot, native image/combat/save tests, all eight weapon-family attack profiles, all sixteen school accents, Allegro, all seven pixel/review atlases, 1v1/3v3/5v5 and Ludus/UI captures, frame-budget profiling, and Windows/Linux desktop exports passed.
- **Sustained benchmark window 2:** each of 1v1, 3v3 and 5v5 recorded 301 samples; p95/p99/max 16.67 ms and zero frames over 16.67 ms in the software-rendered CI environment. Startup-window spikes remain visible in the first-window results and are not presented as sustained performance.
- **Atlas artifact (seven PNGs, including the two P240 attack review atlases):** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980135655
- **1v1 Arena review:** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980180525
- **3v3 Arena review:** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16978413987
- **5v5 Arena review:** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16979359440
- **Frame-budget diagnostics:** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16978946615
- **Windows/Linux desktop builds:** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980130577

The weapon-family atlas is 128×160 native pixels: eight families, each with a strike/riposte pair, row-major in blade/thrust/heavy/rapid/punch/ranged/scissor/control order. The school atlas is 256×160: sixteen schools, same gladius, strike/riposte pairs, row-major. Both were inspected at 4× nearest-neighbour. They show distinct weapon-family and school-specific pose changes, but remain a compact sprite-scale review rather than final character-art approval.

**Manual review on the owner's target PC/GPU remains outstanding.** CI imagery and software-rendered benchmarks are not final artistic approval or a hardware performance guarantee.

## Files in this pass

- data/sprites.json
- scripts/pixel_template_renderer.gd
- scripts/pixel_fighter.gd
- tests/godot_native_test.gd
- tests/native-weapon-pose-identity.test.cjs
- tests/native-weapon-trails.test.cjs
- .github/workflows/godot-native.yml

## Next 1–3 actions

1. Manually inspect strike/riposte choreography at normal live-Arena scale on the owner's target PC/GPU.
2. Next art pass: add more genuinely hand-authored school/weapon key-pose art, richer shield/parry reactions and readable recoil/recovery arcs beyond the current whole-pixel offsets.
3. Keep the branch isolated; no PR, merge, release or main change.

**Boundary:** no combat rules, save schema, Arena staging logic, existing frame IDs, main, PR, merge or release changes.
