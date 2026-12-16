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

Pending exact-head Game CI and Godot Native CI. The newly added Node/Godot test contracts must pass on the exact pushed HEAD before this checkpoint is considered validated.

## Next 1–3 actions

1. Inspect exact-head Game CI and Godot Native CI logs; repair failures.
2. Import the Stage 2 atlases and connect 64×64/96×64 frame playback with pivot (32,60).
3. Produce and inspect a deterministic 1v1 sequence. Stop before Stage 4 pending the owner's next instruction.

Boundary: Stage 3 only; no balance changes, team/FFA/beast simulation changes, PR, merge, release or main-branch change.
