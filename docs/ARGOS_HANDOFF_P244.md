# P244 — School-specific riposte counterattacks

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** chatgpt/p235-gladiator-design-pass  
**Base HEAD:** 11c1c727095a870111f7b2598db688d759864c68

## Goal

Make a parry-earned counterattack read as the identity of the gladiator's school without replacing the existing weapon-family riposte choreography or affecting ordinary strikes and beasts.

## Implemented

- Added eleven authored whole-pixel riposte-stage offsets for each of the sixteen schools. The stage mapping follows existing weapon attack frames 6–16.
- The descriptor composes the school riposte profile after the existing weapon-family riposte offsets and school attack accents, and exposes the resolved profile style and stage.
- The new layer is gated to riposte being true and non-beast actors. The original weapon attack profiles, ordinary strike poses, beast cadence, combat timers, combat rules and save schema remain unchanged.
- Full combat and compact Ludus previews already share render_weapon_attack_frame, so the new profile is applied consistently wherever a human riposte is rendered.
- Added a native sixteen-school image/profile matrix, comparison against a renderer with school riposte profiles removed, ordinary-strike isolation checks, Node source/data contracts and a dedicated review-atlas exporter.

## Preserved contracts

- Native 32×40 grid and nearest-neighbour rendering.
- Original 24 base combat frames, 8 advance, 8 retreat and 6 impact frames.
- Existing weapon-family strike/riposte offsets and all combat timers.
- No change to combat resolution, save schema, Arena staging, beast animation or main.

## Validation

Exact-head Game CI and Godot Native CI are pending. Do not mark source contracts, Godot parsing, image comparisons, Allegro, screenshots or builds as passed until the final exact-head workflow runs complete. No visual sign-off is claimed before artifact inspection.

## Next 1–3 actions

1. Verify the exact pushed branch HEAD and complete Game CI and Godot Native CI.
2. Inspect the 352×640 riposte atlas (eleven stages × sixteen schools) and the parry-earned 1v1 counterattack sequence at 4× nearest-neighbour.
3. Fix any renderer/data/test regressions. Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding.

**Technical note:** the school riposte profiles use existing weapon frames 6–16. The 32×40 pixel scale, weapon family identities, original source pose IDs and combat timers are unchanged.
