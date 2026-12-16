# P239 — School-specific gait and weight transfer

**Date:** 2026-12-15  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Code/test checkpoint:** `935472a62b71fbcb0a618d571a7afd68bed9daa9`

## Goal

Move beyond one shared locomotion rhythm: each school should communicate its stance and physical character while preserving the compact 32×40 pixel-art construction and continuous combat.

## Domina reference

The developer's public explanations describe hand-drawn pixel art, custom animation-export scripts and a purpose-built atlas compiler for large character/equipment sheets. An earlier explanation describes hand-drawn key poses with extrapolated in-between frames. Links:
- https://steamcommunity.com/app/535230/discussions/0/1639787494963624348/
- https://steamcommunity.com/app/535230/discussions/0/594030049494187055/

The implementation direction is therefore hand-authored pixel silhouettes/key poses plus pixel-aware animation. Procedural whole-pixel transforms can add variation but are not the final substitute for authored school/weapon animation.

## Implemented

- Eight gait profiles: square, pressing, bladed, wide, mobile, hunter, compact and ranged.
- Each profile changes stride, centre height, torso lean, knee preload, arm counter-swing and foot lift using integer pixel offsets.
- Lean, heavy and stocky physiques affect stride and crouch so movement reflects body mass without adding mechanical stat bonuses.
- Arena and Ludus yard previews use the same `render_locomotion_frame` path for approach and retreat.
- Footfall dust uses `locomotion_frame_descriptor` so the effect follows the transformed planted-foot anchor.
- Beast locomotion returns the original descriptor unchanged.
- Existing 32×40 grid, eight approach frames, eight retreat frames, 24 combat poses, 16 schools, save data, combat rules and Arena staging remain unchanged.

## Files

- `scripts/pixel_template_renderer.gd`
- `scripts/pixel_fighter.gd`
- `tests/godot_native_test.gd`
- `tests/native-locomotion-cycle.test.cjs`
- `tests/native-footfall-dust.test.cjs`
- `ROADMAP.md`
- `CHANGELOG.md`
- `docs/DEVELOPMENT_LOG.md`
- `docs/DOMINA-NORTH-STAR.md`
- `docs/ARGOS_HANDOFF.md`

## Validation

- **Game CI #1028:** 711/711 tests pass on Ubuntu and Windows.
- **Godot Native CI #1501:** 46 successful steps, zero failures; import/parse/boot, native gameplay and pixel-renderer tests, Allegro, atlas export/validation, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux exports passed.
- **Sustained frame-budget window:** 1v1, 3v3 and 5v5 each recorded 301 samples; p95/p99/max 16.67 ms and zero over-budget frames in the warmed software-rendered CI window.
- **Locomotion review atlas:** https://github.com/franfische-spec/sands-gladiatus/actions/runs/49682949756/artifacts/16945678632 (reviewed at 4× nearest-neighbour).

The CI log also retains the existing headless audio-device fallback and one pre-existing resource-leak warning in a separate combat-proficiency test; neither failed the workflow. They are outside P239's touched code.

## Remaining and next

1. Manual review on the owner's target PC/GPU remains pending; CI imagery is not final art approval or a hardware performance guarantee.
2. Next pass: add authored school/weapon-specific movement and strike key poses with clearer anticipation, committed contact, recoil and recovery.
3. Keep the work isolated on this branch. No PR, merge, release or `main` change.

