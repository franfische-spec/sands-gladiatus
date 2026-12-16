# P246 — Stage 2 contact-timing engine pass

Date: 2026-12-16  
Repository: franfische-spec/sands-gladiatus  
Branch: chatgpt/p235-gladiator-design-pass

## Goal

Connect the approved Stage 2 timing markers to the authoritative 1v1 combat simulation. Damage and defense must resolve at the weapon/target contact moment, not when a strike is initiated.

## Implemented in this checkpoint

- Exact Tajo timing: 8 frames, 470 ms total, 280 ms contact (after zero-based frame 4).
- Exact Estocada timing: 8 frames, 490 ms total, 300 ms contact (after zero-based frame 4).
- Stage 2 action metadata and a timing/contact library for Murmillo and Thraex.
- Solo Murmillo/Thraex melee attacks now begin as wind-ups. The existing hit/parry/evade/damage resolver is called only when the pending contact boundary is reached.
- The 50 ms combat step is subdivided at a pending contact boundary. All active actors receive the same sub-step, preserving event chronology.
- Approximate root-motion deltas and weapon geometry are explicitly labelled as hand-derived annotations. The delivered manifest contains no weapon-tip coordinates, hurtboxes or root offsets.
- Team battles, FFA, beasts and other schools stay on the existing attack resolver. Damage/speed/defense coefficients, campaign rules and save schema are unchanged.

## Important visual limitation

The twelve P246 atlas PNGs have not yet been added to the runtime tree in this checkpoint. This implementation changes engine timing and collision resolution; PixelFighter still uses its legacy visual playback. Importing the original sheets and connecting the six animation tracks remains the next task. No normal-scale rendered capture or owner-PC/GPU playthrough is claimed.

## Validation

- Exact-head Game CI [49925310118](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49925310118) passed on Ubuntu and Windows. Godot Native CI [49925310081](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49925310081) passed all Node contracts, Godot 4.7.2 import/boot, native combat/save/render suites, Allegro self-test and atlas checks, Arena/Ludus/UI review captures, sustained 1v1/3v3/5v5 frame-budget profiling, and Windows/Linux desktop exports. The deterministic 1v1 outcome regression is fixed and included in that exact-head run.

The exact-head validation covers the contact-timing engine and deterministic duel simulation. The P246 PNG sheets are still not referenced by the runtime renderer; final visual playback review remains outstanding.

## Next 1–3 actions

1. Import the twelve Stage 2 atlas PNGs and connect their six frame tracks to PixelFighter/ArenaStage using the preserved 64×64/96×64 cells, pivot (32,60), and nearest-neighbour 2× display.
2. Capture and inspect a deterministic P246 1v1 sequence, checking the visible weapon tip against the approved contact timing.
3. Keep this visual pass limited to Murmillo/Thraex 1v1; do not advance to Stage 4 before the sequence review.

Boundary: Stage 3 only; no balance changes, team/FFA/beast simulation changes, PR, merge, release or main-branch change.
