# P242 — School-specific defensive parry poses

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Implementation base:** `d80c7a7af64b6cf44ca6f4154aba93d0edd752c0`  
**Implementation commit:** `8a23b0972640f90b05181dd3533ca5c35912f372`  
**Exact tested HEAD:** `8dae54cf2f3b2d36726236cc195af2dfda38cb77`

## Goal

Make a successful parry read as a deliberate school-specific defensive action rather than replaying a generic attack pose. Preserve the existing six-frame parry track, pixel grid, pose IDs and combat semantics.

## Implemented

- Added six authored defensive poses per school across all sixteen schools: preparation, cover, contact, redirection, recoil and reset.
- Differentiated shield braces, close shield pressure, curved/twin-blade deflections, spear checks, trident/net and cord catches, low hunter guards, opposed-blade locks, high-angle deflections, ranged chest covers and compact forearm shells.
- Added native renderer descriptor/raster methods. Motion uses bounded whole-pixel offsets on existing 32×40 source frames with nearest-neighbour output.
- PixelFighter pre-renders the six defensive variants and selects them during the existing finite parry phase. Compact Ludus previews use the same descriptor path.
- Added a 16-school native image/profile check, a dedicated six-pose review-atlas exporter and Node source/data contracts.
- Preserved the 24 combat frame IDs, six impact poses, eight advance/retreat frames, combat timers, save schema and gameplay resolution. No combat rules were changed.
- The **32×40 pixel scale** and nearest-neighbour pixel edges remain unchanged.

## Validation — exact-head complete

**Implementation commit:** `8a23b0972640f90b05181dd3533ca5c35912f372`  
**Exact tested HEAD:** `8dae54cf2f3b2d36726236cc195af2dfda38cb77` on `chatgpt/p235-gladiator-design-pass`.

- Game CI [#1049](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613675): **720/720 tests passed on Ubuntu and 720/720 on Windows**.
- Godot Native CI [#1525](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598): **46 successful steps, zero failures**; one optional diagnostics-upload step was skipped. Godot 4.7.2 import/parse/boot, native data/save/combat/pixel-renderer tests, Allegro bitmap/alpha and atlas validation, all production/review atlas exports, Arena/Ludus/UI captures, sustained frame-budget profiling and Windows/Linux desktop exports passed.
- Defensive atlas: [artifact 16987708255](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16987708255). It contains the new 192×640 atlas: sixteen school rows × six defensive poses, each 32×40 pixels.
- Arena captures: [1v1 artifact 16987828438](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16987828438), [3v3 artifact 16987418901](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16987418901), [5v5 artifact 16989116029](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16989116029).
- Frame-budget report: [artifact 16989670131](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16989670131). Windows/Linux desktop exports: [artifact 16989056255](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49778613598/artifacts/16989056255).
- Reviewed the defensive atlas at 4× nearest-neighbour and the 1v1 shield-check sequence. All sixteen school rows retain distinct profiles and the inspected shield-check sequence shows a readable change through the contact/reaction stages. This is CI-rendered visual review, not final target-hardware sign-off.
- Sustained benchmark window 2: 301 samples per scenario; p95/p99/max were **16.67 ms** and zero frames exceeded 16.67 ms in 1v1, 3v3 and 5v5. Window 1 also remains reported: 1v1 p99/max 75.22/147.73 ms (3 over-budget frames); 3v3 max 127.83 ms (1 over-budget); 5v5 max 131.50 ms (1 over-budget). The warmed window is the steady-state result, and the first-window startup spikes are not hidden. CI uses Mesa llvmpipe software rendering; this does not guarantee the same result on the owner's GPU.
- Manual playthrough at normal size on the owner's target PC/GPU remains outstanding.


## Next 1–3 actions

1. Manually review the live game at normal size on the owner's target PC/GPU; CI rendering is not hardware sign-off.
2. Continue with more hand-authored school/weapon-specific defensive and recovery key poses without changing source IDs or combat semantics.
3. Keep the branch isolated; no PR, merge, release or `main` change.

**Boundary:** no combat semantics, save data, Arena staging source, source frame IDs or animation timing changed. CI atlas/capture review is complete; owner-PC/GPU review remains pending.
