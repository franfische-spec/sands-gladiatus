# P242 — School-specific defensive parry poses

**Date:** 2026-12-16  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Implementation base:** `d80c7a7af64b6cf44ca6f4154aba93d0edd752c0`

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

## Validation

Exact-head Game CI and Godot Native CI are pending for this implementation. Do not treat a queued workflow as a pass. The new native suite checks the 74-texture full gladiator inventory (24 base + 8 advance + 8 retreat + 6 impact + 11 strike + 11 riposte + 6 parry).

## Next 1–3 actions

1. Verify exact-head Game CI and Godot Native CI after the implementation commit.
2. Inspect the six-pose defensive atlas and confirm each school's parry remains readable at normal size and mirrored facing.
3. Continue from the next visual gap only after native captures and CI evidence are reviewed; keep the branch isolated with no PR, merge, release or `main` change.

**Boundary:** no combat semantics, save data, Arena staging source, source frame IDs or animation timing changed.
