# P243 — Weapon-specific parry and recovery poses

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Base HEAD:** `11c1c727095a870111f7b2598db688d759864c68`

## Goal

Make defensive contact and the return-to-guard visibly reflect the weapon being handled, while retaining P242's sixteen school identities and all existing combat timing/semantics.

## Implemented

- Added six authored defensive accents for eight weapon families: blade, thrust, heavy, rapid, punch, ranged, scissor and control. They are composed over the six existing school-specific parry poses, rather than replacing school identity.
- Added six-stage recovery/return-to-guard profiles for all sixteen schools and six-stage accents for all eight weapon families.
- Added native renderer descriptors and `render_weapon_recovery_frame`. Live combat and compact Ludus previews use the same school-plus-weapon recovery composition.
- PixelFighter pre-renders six extra recovery textures per human fighter. The ordinary human-fighter cache grows from 74 to 80 textures.
- Human parry/recovery visual cadence fits the existing 0.22s and 0.24s phase windows. Beast cadence is not changed.
- Added a native 16-school recovery matrix, eight weapon-family parry/recovery comparisons, timing-window checks, Node data/source contracts, two review-atlas exports and Allegro validation wiring.

## Preserved contracts

- Native 32×40 pixel scale and nearest-neighbour rendering.
- Existing 24 combat source frame IDs, eight advance frames, eight retreat frames and six impact frames.
- Existing 0.22s parry and 0.24s recovery phase timers, combat resolution, combat rules, save schema and Arena staging.
- No changes to `main`, PRs, release or live services.

## Validation

Exact-head Game CI and Godot Native CI are pending. Do not mark source contracts, Godot parsing, image comparisons, Allegro, screenshots or build exports as passed until their exact-HEAD workflow runs complete. No visual/runtime sign-off is claimed before artifact inspection.

## Next 1–3 actions

1. Verify the exact pushed branch HEAD, then run Game CI and Godot Native CI to completion.
2. Inspect the school recovery atlas (six columns × sixteen schools) and the combined weapon atlas (eight rows × twelve cells) at 4× nearest-neighbour.
3. Fix any renderer/data/test regressions. Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding.

**Technical note:** the eight weapon families are blade, thrust, heavy, rapid, punch, ranged, scissor and control. The 32×40 pixel scale, original source pose IDs and combat timers are unchanged.
