# P241 — Pelvis-anchored leg anatomy

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** chatgpt/p235-gladiator-design-pass  
**Implementation commit:** d1584865327921c5fcd3440adae0cef948d98cde

## Goal

Make the legs read as anatomically attached to the torso, not as separate pieces. Keep the original 32×40 pixel scale, distinct school/physique silhouettes and planted foot contacts throughout guard, attack, recovery and movement.

## Root cause

The production renderer placed the far and lead legs at fixed screen-space roots. Their X positions did not follow the waist/body translation, and their top Y positions ignored torso lift/crouch. The torso and pelvis therefore moved independently of the upper thighs during several animation poses. The bare-torso rendering branch also omitted the pelvis bridge, leaving the waist-to-leg joint visibly weaker for unarmored fighters.

## Implemented

- Added `_profile_leg_layout`: both thigh roots are anchored to the waist/pelvis, with bounded rear/lead hip sway rather than a fixed detached stance.
- The upper legs follow bodyX/bodyY and the school-specific hip offsets. A compensating lower-leg follow offset keeps the feet at their authored ground-contact positions when the torso rises or crouches.
- Greaves, knees and shin planes use the same calculated leg roots and foot-follow values, so armor details cannot drift away from the underlying limbs.
- Bare-torso fighters now render the same shaped pelvis bridge as armored schools.
- Existing 32×40 pixel grid, 24 combat poses, 8 approach poses, 8 retreat poses, 6 impact poses, frame IDs, track timers, weapon contact, combat rules and save schema remain unchanged.

## Tests

- Native Godot geometry tests cover extreme body lift/crouch and independent rear/lead foot anchors.
- A matrix test covers all 16 schools × 4 physiques × 2 horizontal body offsets × 3 vertical body offsets (384 combinations).
- Existing body-articulation and side-profile contracts now assert pelvis-relative roots instead of the retired fixed screen coordinates.
- The native renderer remains responsible for the production pixel output; source-level checks are not treated as visual approval.

## Validation — pending

Exact-head Game CI and Godot Native CI are running after the checkpoint docs and updated contracts are committed. Results and atlas/capture links will be added here.

## Next 1–3 actions

1. Inspect the refreshed production pixel atlas and Arena captures at normal size.
2. Manually review the live game on the owner's target PC/GPU. CI images do not replace this approval.
3. Continue the isolated branch; no PR, merge, release or `main` change.

**Boundary:** no combat rules, save schema, source pose indices, animation timers or Arena staging/performance logic changed.
