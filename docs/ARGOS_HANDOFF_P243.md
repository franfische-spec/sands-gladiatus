# P243 — Weapon-specific parry and recovery poses

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Base HEAD:** `11c1c727095a870111f7b2598db688d759864c68`  
**P243 game-facing implementation HEAD:** `865f7c4e946ccf9cd89d09c798597aa531782e65`  
**Final tested P243 HEAD:** `dbf381d102a48c9d3007a99dca9f554832b1ecb5`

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

## Validation — exact-head complete

**Final P243 branch HEAD:** `dbf381d102a48c9d3007a99dca9f554832b1ecb5`.  
**Game-facing implementation and data head:** `865f7c4e946ccf9cd89d09c798597aa531782e65`. The later `dbf381d` commit only adds an explicit `String` type to the native test fixture so Godot 4.7.2 parses the dynamic renderer result.

- Game CI [#1051](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784030102): **724/724 tests passed on Ubuntu and 724/724 on Windows**. This run covered the P243 game/data/rendering changes and all Node/source contracts; the subsequent `dbf381d` delta only adjusts the native GDScript test declaration.
- Godot Native CI [#1528](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120): **46 successful steps, zero failures**; one optional diagnostics-upload step was skipped. Godot 4.7.2 import/parse/boot, native data/save/combat/renderer tests, Allegro build and bitmap/alpha checks, all production/review atlas exports, Arena/Ludus/UI captures, sustained frame-budget profiling and Windows/Linux desktop exports passed on the final P243 HEAD.
- The native suite confirmed the 16 school recovery profiles, eight weapon-family parry/recovery profiles, timed completion of the existing parry/recovery windows and the 80-texture ordinary human-fighter cache.
- Atlas artifact [16993024596](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16993024596) includes the new **192×640** school recovery atlas (six poses × sixteen schools) and **384×320** combined weapon atlas (eight families; six parry columns followed by six recovery columns). Both new atlases passed Allegro validation and were inspected at 4× nearest-neighbour.
- Arena review artifacts: [1v1 16992683133](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992683133), [3v3 16992079903](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992079903), [5v5 16992153331](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992153331). The 1v1 combat sequence and defensive-contact sequence were inspected.
- Sustained benchmark window 2: 301 samples per 1v1/3v3/5v5; p95/p99/max **16.67 ms** and zero frames over 16.67 ms in all three scenarios. Window 1 remains separately reported: 1v1 p99/max 52.06/150.00 ms (8 over-budget frames), 3v3 max 140.82 ms (1 over-budget), 5v5 p99/max 18.23/149.60 ms (11 over-budget). Startup spikes are not hidden. The CI uses Mesa llvmpipe software rendering, not the owner's GPU.
- Frame budget artifact [16990859629](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16990859629); Windows/Linux desktop exports [16991773757](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16991773757).
- Manual live playthrough at normal size on the owner's target PC/GPU remains outstanding; CI screenshots and software-renderer metrics are not hardware sign-off.


## Next 1–3 actions

1. Manually review the live game at normal size on the owner's target PC/GPU; CI rendering is not hardware sign-off.
2. Continue with further hand-authored school/weapon-specific recovery and defense refinements where the enlarged review shows a meaningful gap.
3. Keep the branch isolated; no PR, merge, release or `main` change.

**Technical note:** the eight weapon families are blade, thrust, heavy, rapid, punch, ranged, scissor and control. The 32×40 pixel scale, original source pose IDs and combat timers are unchanged. Atlas and 1v1 Arena capture review is complete; owner-PC/GPU playthrough remains pending.
