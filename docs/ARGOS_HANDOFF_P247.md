# P247 — Stage 2 visual clock bridge (interim)

Date: 2026-12-17  
Repository: franfische-spec/sands-gladiatus  
Branch: chatgpt/p235-gladiator-design-pass  
Code head: 1b272ccd3853a717731f3685b1b68570577fd44f

## Goal

Remove the timing drift between P246's authoritative Stage 2 combat clock and the current procedural PixelFighter playback, while preserving the approved contact boundary and keeping the change isolated to the existing visual path.

## Implemented

- PixelFighter now accepts the current actor state from ArenaStage.
- For Murmillo/Thraex Stage 2 Tajo and Estocada, the sprite reads `stage2AttackElapsedMs` and selects its current attack-track frame through `CombatAnimationLibrary.frame_index()`.
- The generic render-time animation clock is suspended only while this externally timed Stage 2 action is active; visual pose smoothing and other overlays continue.
- ArenaStage passes actor state in both the solo and team rendering paths. The Stage 2 visual override activates only when the corresponding Stage 2 action fields are present for the two supported schools.
- When the Stage 2 action ends or is cancelled, PixelFighter returns to its existing phase-based procedural playback.
- Missing actor-facing fields no longer overwrite the sprite's configured initial facing.
- Added a Node source-contract regression to the existing Stage 2 test.

Commits:
- `fd8113e` — sync solo Stage 2 visuals to combat clock.
- `3e23e17` — pass Stage 2 actor state to arena fighters.
- `f8da4d8` — cover the visual clock bridge in tests.
- `1b272cc` — preserve configured facing if actor state omits it.

## Important limitation

This is an interim clock-synchronization bridge, not the final Stage 2 art import. The branch tree still has no twelve approved Stage 2 PNG sheets or their source manifest. The displayed frames are mapped onto the existing procedural weapon-strike textures; they are not the original approved six-track artwork. No exact source-frame visual equivalence, normal-scale capture, or owner-GPU playthrough is claimed.

## Validation

- Game CI run [50073872295](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50073872295) passed for the first implementation head `f8da4d8`; Godot Native CI [50073872319](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50073872319) was still running at the last check.
- The final facing-preservation fix is `1b272cc`, after those first runs started. A further source-contract test was added at head `37ba910`; exact-head Game CI [50074334700](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50074334700) was queued and Godot Native CI [50074334773](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50074334773) was running at the last check.
- Godot is not installed in this authoring session, so no local native/runtime result is claimed.
- Manual 1v1 frame/contact capture remains outstanding.

## Next 1–3 actions

1. Restore the exact twelve approved PNGs and `stage2_manifest.json`; do not substitute reference GIFs or generated art.
2. Replace the interim procedural frame mapping with the actual 64×64 / 96×64 Stage 2 tracks, pivot (32,60), nearest-neighbour 2×.
3. Capture and inspect a deterministic Murmillo/Thraex 1v1 sequence at normal arena scale and verify the visible weapon tip at the P246 contact boundary.
4. Run Game CI and Godot Native CI against the final P247 head.

Boundary: no balance changes, no changes to team/FFA/beast combat resolution, no save schema changes, no Stage 4 work, no main-branch update, no PR, merge or release.
