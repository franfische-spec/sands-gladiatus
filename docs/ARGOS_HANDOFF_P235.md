# P235 — Gladiator anatomy, physique and silhouette pass

**Date:** 2026-12-15 (Argentina)  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Base:** `14432f79b73943b125cf9c80e2a7df9dd39783d8`

## Owner direction and scope

The owner explicitly resumed gladiator artwork after the P234 Arena/performance work was paused. This reopens human/gladiator anatomy, physique and silhouette work, including the nine previously paused visual contracts.

P235 changes only the native pixel-character renderer, its art regression tests and CI coverage. It does not resume Arena optimization, alter combat rules/balance, change the production runtime, touch `main`, or merge/create a PR.

## Baseline finding

The 32×40 side-profile sprites had several visible weaknesses: the shoulders were not using the authored `shoulderSpan` dimension, the waist-to-thigh transition lacked a clear pelvis plane, and knee bends relied too heavily on shifted lower-leg rows. Some school offsets plus clamping also made Laquearius and Retiarius render lean and athletic recruits identically.

## Implementation

- Made the authored school/recruit shoulder span drive a discrete pixel shoulder yoke, with material-specific finishes for bare skin, plate/segment, scale/mail/lamellar and softer armour families.
- Added a compact pelvis/hip wedge between the tapered waist and separated thighs. Existing belt and pteruges continue to render above it.
- Added whole-pixel kneecap and shin planes to both near and far legs; increased the leg-width floor and adjusted the two side-profile leg anchors. Weapon and shield arms remain two-bone limbs with the weapon hand/grip connected.
- Preserved the four underlying physique categories. Applied a small athletic-build bias after school modifiers (torso, arm, shoulder span and leg width) so extreme school-specific offsets cannot collapse athletic into lean after clamping.
- Kept the 32×40 grid, nearest-neighbour pixel scaling, school equipment/signatures, 24 combat poses, eight forward locomotion poses, eight retreat poses and six impact poses. No frame indices or sprite-data entries were migrated.
- Rewrote stale Node contracts that still asserted the retired JavaScript body renderer to assert the production Godot renderer instead. Added native rendered-image comparisons across every school and all four physiques.

## Visual review and evidence

Downloaded and inspected the actual PNGs exported by the Godot renderer from native CI, including the 32×40 production atlas, all-school/four-physique atlas, locomotion, impact and black-silhouette review sheets. Enlarged comparisons of Murmillo, Pugilist, Laquearius and Retiarius show the new shoulder, hip and limb planes. The 16-school silhouettes remain distinct.

For the final physique atlas, a pixel comparison inside the body review region (x=4..27, y=10..38) produced these minimum pairwise differences across all sixteen schools:

| Physique pair | Minimum differing pixels | School at minimum |
|---|---:|---|
| Lean vs athletic | 35 | Retiarius |
| Lean vs stocky | 115 | Hoplomachus |
| Lean vs heavy | 139 | Hoplomachus |
| Athletic vs stocky | 109 | Hoplomachus |
| Athletic vs heavy | 129 | Murmillo |
| Stocky vs heavy | 56 | Murmillo |

The new native Godot test checks all six pairs for every school and fails when fewer than eight pixels differ in that same region. It passed. The separate school-signature and black-silhouette tests also passed.

## Verification

- **Game CI [49622088728](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088728):** 703/703 tests passed on Ubuntu and 703/703 on Windows.
- **Godot Native CI [49622088595](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088595):** 46 successful steps; no failures. Godot 4.7.2 import/parse/boot, native renderer and gameplay suites, the 16-school/four-physique image comparisons, Allegro bitmap/alpha checks, atlas export/validation, arena captures, Ludus/UI captures and desktop exports completed. The optional diagnostics upload was skipped.
- **Godot pixel atlas artifact [16917958668](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088595/artifacts/16917958668):** production, physique, locomotion, impact and silhouette PNG sheets.
- **Native 3v3 review [16917659125](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088595/artifacts/16917659125)** and **native UI review [16917963588](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49622088595/artifacts/16917963588)** were also uploaded.

These are CI-rendered native captures and atlas comparisons, not a manual playthrough on the owner's PC/GPU.

## Handoff

- Continue visual iteration on `chatgpt/p235-gladiator-design-pass`; fetch its exact HEAD before editing.
- The next useful art review is the actual in-game fighter scale in 1v1/3v3, especially whether the shoulder and pelvis details remain readable at the 3×/4× display scale and under armour/weapon overlap.
- Keep Arena/performance code paused. Do not edit `scripts/arena_stage.gd` or merge P235 into `main` without a new owner request.
- No PR, merge, release or publication was made.
