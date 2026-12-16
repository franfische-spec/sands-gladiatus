# P245 — School-specific head and helmet silhouettes

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** `chatgpt/p235-gladiator-design-pass`

## Goal

Improve character readability at normal gameplay scale by giving each school an authored head/helmet identity. Several schools shared the same helmet family, while Retiarius, Dimachaerus and Sagittarius fought bareheaded; the previous renderer therefore depended too heavily on equipment colour and body/weapon pose to distinguish them.

## Implemented

- Added sixteen data-driven `schoolHeadAccents` profiles in `data/sprites.json`, with unique whole-pixel patterns for all sixteen schools.
- Added a native renderer layer after existing helmet, personal hair and face details. The accents include helmet crests, brow wraps, head ties, cheek flanges, rear braids and rivet clusters.
- The renderer uses the existing school id and palette, retains the 32×40 grid, and relies on the existing sprite mirror for facing direction.
- Added a native 16-school head-crop comparison against a renderer with the new layer disabled.
- Added Node data/source contracts and a dedicated 32×640 review-atlas export.
- Added the atlas to Allegro validation and the native CI artistic-review artifact.

## Preserved contracts

- Existing head anatomy, helmet and armour equipment mappings, personal hair/face identity and class signatures.
- The native **32×40 pixel scale** and nearest-neighbour output remain unchanged.
- Source pose IDs, attack/parry/recovery timers, combat resolution and save schema.
- No Arena-stage/performance source changes.

## Validation — exact-head CI and atlas inspection complete

**Exact tested code HEAD:** `3e4f68181b73937f38b634de488fe85f1668e0d6`.

- Game CI [#1068](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49789503157): **731/731 tests passed on Ubuntu and 731/731 on Windows**.
- Godot Native CI [#1547](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49789502875): **46 workflow steps completed with zero failures**, including import/parse/boot, native renderer and combat tests, Allegro atlas validation, review exports, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux desktop exports.
- Inspected the new **32×640** school head identity atlas at 8× nearest-neighbour. All sixteen school rows are present and the authored accents render on the native 32×40 grid.
- Also inspected the **352×640** P244 school riposte atlas at 4× nearest-neighbour and the associated 1v1 arena capture/sequence strip.
- These CI/artifact checks are not final art approval: the 1v1 capture still shows a lot of unused sand around relatively small fighters. The next visual slice should improve scene scale, fighter prominence and arena composition rather than add isolated micro-details.
- Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding. CI software rendering is not hardware sign-off.

## Next 1–3 actions

1. Verify the exact pushed branch HEAD and complete Game CI and Godot Native CI.
2. Inspect the 32×640 head identity atlas at 4× nearest-neighbour and verify the contours remain distinct in the 1v1 and 3v3 captures.
3. Continue the visual roadmap with the next meaningful school/weapon-specific art gap, preserving the existing frame IDs and simulation behaviour.

**Boundary:** Stay on `chatgpt/p235-gladiator-design-pass`; no PR, merge, release or `main` change.
