# P241 — Pelvis-anchored leg anatomy

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** chatgpt/p235-gladiator-design-pass  
**Exact-head validated:** 3938da6420a64ba04bf8e6b3bc6fd2effc3570a5  
**Branch:** `chatgpt/p235-gladiator-design-pass`

## Goal

Make the legs read as anatomically attached to the torso, not as separate pieces. Keep the original 32×40 pixel scale, distinct school/physique silhouettes and planted foot contacts throughout guard, attack, recovery and movement.

## Root cause

The production renderer placed the far and lead legs at fixed screen-space roots. Their X positions did not follow the waist/body translation, and their top Y positions ignored torso lift/crouch. The torso and pelvis therefore moved independently of the upper thighs during several animation poses. The bare-torso rendering branch also omitted the pelvis bridge, leaving the waist-to-leg joint visibly weaker for unarmored fighters.

## Implemented

- Added `_profile_leg_layout`: both thigh roots are anchored to the waist/pelvis with bounded rear/lead hip sway. The upper roots follow bodyX/bodyY and are capped at the pelvis bridge, preventing the short-leg heavy physique from starting below the hip.
- The lower-leg/greave follow offset compensates both torso movement and the pelvis cap delta, preserving the authored ankle/ground-contact coordinates exactly.
- Greaves, knees and shin planes use the same calculated leg roots and foot-follow values, so armor details cannot drift away from the underlying limbs.
- Bare-torso fighters now render the same shaped pelvis bridge as armored schools.
- Existing 32×40 pixel grid, 24 combat poses, 8 approach poses, 8 retreat poses, 6 impact poses, frame IDs, track timers, weapon contact, combat rules and save schema remain unchanged.

## Tests

- Native Godot geometry tests cover extreme body lift/crouch and independent rear/lead foot anchors.
- A matrix test covers all 16 schools × 4 physiques × 2 horizontal body offsets × 3 vertical body offsets (384 combinations).
- Existing body-articulation and side-profile contracts now assert pelvis-relative roots instead of the retired fixed screen coordinates.
- The native renderer remains responsible for the production pixel output; source-level checks are not treated as visual approval.

## Validation — complete

- Game CI [#1047](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935676): 717/717 tests passed on Ubuntu and 717/717 on Windows.
- Godot Native CI [#1523](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647): all 47 workflow steps passed, zero failed. This includes Godot 4.7.2 import/parse/boot, native data/save/combat/pixel renderer tests, Allegro bitmap/alpha and atlas validation, production atlas export, Arena/Ludus/UI capture generation, sustained Arena frame-budget profiling and Windows/Linux desktop exports.
- Production atlas: [artifact 16982401522](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16982401522).
- Arena reviews: [1v1 artifact 16981378193](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981378193), [3v3 artifact 16981747500](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981747500), [5v5 artifact 16981757467](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16981757467).
- Desktop builds: [Windows/Linux artifact 16980644450](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49763935647/artifacts/16980644450).
- Reviewed the full production atlas at enlarged nearest-neighbour scale, representative school strips and the 1v1 runtime sequence plus an enlarged fighter crop. The waist/pelvis/thigh connection is continuous in inspected guard and attack samples. No runtime frame IDs or gameplay rules were changed.
- Manual playthrough on the owner's target PC/GPU remains outstanding; CI renders do not replace that sign-off.

## Next 1–3 actions

1. Manually review the live game on the owner's target PC/GPU at normal 1v1/3v3 scale; CI images do not replace this approval.
2. Continue any further anatomy/animation polish as a separate focused pass without changing combat semantics or animation IDs.
3. Keep this branch isolated; do not open a PR, merge, release or modify `main` without the owner's instruction.

**Boundary:** no combat rules, save schema, source pose indices, animation timers or Arena staging/performance logic changed.
