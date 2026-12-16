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

## Validation — exact-head CI complete

**Exact tested code HEAD:** `3e4f68181b73937f38b634de488fe85f1668e0d6`.

- Game CI [#1068](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49789503157): **731/731 tests passed on Ubuntu and 731/731 on Windows**.
- Godot Native CI [#1547](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49789502875): **46 workflow steps completed with zero failures**, including Godot 4.7.2 import/boot, native renderer and combat tests, Allegro validation, review-atlas exports, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux desktop exports.
- Inspected the **352×640** school riposte atlas at 4× nearest-neighbour. It preserves sixteen school rows and eleven weapon-riposte stages per school. The 1v1 arena capture and sequence strip were also inspected; they are not a dedicated deterministic parry-earned riposte capture.
- Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding. CI uses software rendering and is not hardware sign-off.

## Next 1–3 actions

1. Add a deterministic capture that proves a parry-earned riposte visibly plays through its school-specific stages in a real 1v1 bout.
2. Complete a manual normal-scale playthrough on the owner's target PC/GPU.
3. Continue the wider Domina-aligned visual pass without changing existing combat timing or frame contracts.

**Technical note:** the school riposte profiles use existing weapon frames 6–16. The 32×40 pixel scale, weapon family identities, original source pose IDs and combat timers are unchanged.
