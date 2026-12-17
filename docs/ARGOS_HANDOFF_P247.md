# P247 — Stage 2 atlas runtime integration

Date: 2026-12-17  
Repository: franfische-spec/sands-gladiatus  
Branch: `chatgpt/p247-stage2-runtime-atlas-integration`  
Asset source branch: `opencode/p246-stage2-derived-atlases` @ `2dec2998fa24389e0355883efc9125ff3f599281`  
Code base: `chatgpt/p235-gladiator-design-pass` @ `5f0041777550c4726a1b857ae662b325d05a5fd4`  
Exact code/test head validated by Game CI and Godot Native CI: `d0e34431f063ff01ac9b8e27e6d8b7172982f833`

## Goal

Replace the interim P247 procedural attack-frame bridge with the derived Murmillo/Thraex Stage 2 strips, using the P246 combat clock as the source of truth. Keep non-Murmillo/Thraex rendering and all combat rules unchanged.

## Source provenance and limits

- Source ZIP on the owner's PC: `blood-laurel-sprites.zip`; SHA-256 `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`.
- This is **not** the missing `blood_laurel_stage2_preview.zip` described in the original P246 specification. The source ZIP has 112×96 cells and different timing; the delivered PNGs are deterministic crops of this source, not the original P246 sheets and not newly drawn artwork.
- Cropping is origin (16,28) from source pivot (48,88) to destination pivot (32,60), no rescale/recolour. Standard 64×64 cells for guardia/correr/bloqueo/herido; extended 96×64 cells for tajo/estocada. Death/victory/esquive are not imported.
- OpenCode's isolated asset commit is `2dec2998fa24389e0355883efc9125ff3f599281`; all 12 PNGs, `data/stage2_atlases.json`, deterministic generator, derivation contract test and provenance documentation are present there and are the parent of this integration branch.

## Runtime integration

- Added `scripts/stage2_atlas_library.gd` to read the manifest, load/cache texture strips, validate expected texture dimensions, expose cell/pivot/frame metadata, and map elapsed time onto source frames.
- `PixelFighter` now uses the six atlas tracks for Murmillo/Thraex only:
  - idle/guard/recover → guardia;
  - approach/retreat/evade → correr;
  - Tajo/Estocada → source track driven by `stage2AttackElapsedMs`;
  - parry → bloqueo;
  - hit/stagger → herido.
- The piecewise time-warp uses per-frame source durations and P246's target engine clock. The frame boundary after source contact frame 6 lands exactly at 280 ms for Tajo and 300 ms for Estocada; Bloqueo's boundary lands at 40 ms. The combat simulator and hit resolution were not changed.
- Atlas regions use nearest-neighbour filtering, mirrored `flip_h`, pivot (32,60), and an effective 2× display scale in both solo (node scale 6) and team (node scale 4) arenas.
- A visual review found the legacy weapon-trail and footfall-dust overlays still used the old 32×40 coordinate space over the new atlas. `PixelFighter._draw()` now returns immediately while a Stage 2 atlas is active, leaving the arcs authored into the source PNGs intact and suppressing the misaligned legacy trail/dust. Other schools retain their existing overlays.

## Automated and owner-PC verification

OpenCode's local verification on commit `95efdee7b45830c56b38eaf4d4df1fdfc8f847e5` (Godot 4.7.2, Node 22.14):

- headless import and boot: exit 0, no errors;
- focused Node tests: 25/25;
- `stage2_contact_native_test.gd`: PASS;
- `stage2_atlas_runtime_native_test.gd`: PASS, 12 strips and 280/300/40 ms boundaries;
- deterministic capture: 4/4 Murmillo/Thraex × Tajo/Estocada; pre-contact source frame 6 → impact frame 7 and hit event at exactly 280.000/300.000 ms;
- left/right probe: flip, sword direction and common ground baseline verified for standard and extended cells.

A later owner-PC visual inspection found the legacy floating arc; the fix is included in `d0e3443` and is covered by the Node source-contract regression. `PixelFighter._draw()` now returns before legacy weapon-trail/footfall drawing while a Stage 2 atlas is active. The exact-head CI reran the capture after this fix; the reviewed overview no longer shows the floating arc.

- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50083908167): passed on Ubuntu and Windows.
- Exact-head [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50083908040): completed successfully, 50/50 steps.
- Clean post-fix [Stage 2 contact captures](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50083908040/artifacts/17129717946): four cases, before/contact/sequence PNGs and JSON with exact hit timestamps.
- [Arena frame-budget report](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50083908040/artifacts/17131002776): p95 was 16.67 ms in both windows for 1v1, 3v3 and 5v5. Window 1 recorded 3/4/5 frames above 16.67 ms and startup p99 spikes (up to 55.48 ms); window 2 recorded zero over-budget frames in all three scenarios.
- [Windows/Linux desktop build artifact](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50083908040/artifacts/17130737547) exported successfully.

The CI capture used Godot 4.7.2 with Mesa llvmpipe software rendering. OpenCode previously verified left/right mirroring, pivot and baseline on the owner's PC before the overlay-only fix; a final owner-GPU review after `d0e3443` remains useful.

## Scale/readability decision

Keep effective 2× for this pass because it is the current P246/AGENTS contract and the contact captures assert it. OpenCode measured the Stage 2 fighter at roughly 112 px high versus roughly 160 px for the legacy Secutor at solo display scale. This is recorded as a readability difference, not silently changed here; any larger scale requires an explicit owner decision and an update to the rule/test.

## Scope boundaries

No changes to combat resolution, balance, team/FFA/beast paths, save schema, campaign progression or Stage 4. No changes to `main`; no PR, merge or release has been created.

## Next 1–3 actions

1. OpenCode: complete the full Node/native suite and owner-PC/GPU inspection on exact code head `d0e3443`, including a left-facing attack after the overlay-only fix.
2. Owner review of 2× solo scale versus the larger legacy Secutor remains a separate visual decision; do not alter scale in this pass.
3. The original P246 `blood_laurel_stage2_preview.zip` is still distinct from this documented derived source; replace the derived strips only if the original approved package is recovered and reviewed.
