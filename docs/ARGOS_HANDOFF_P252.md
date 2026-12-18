# P252 — Stage 2 frame geometry and impact alignment

**Date:** 2026-12-17  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p252-stage2-contact-geometry`  
**Base:** P251 `d22e8a92bded32540e9360fad1f808b887816c13`.  
**Status:** implementation and exact-head CI complete; manual owner-hardware review remains open.

## Owner approval and scope

- On 2026-12-17 the owner approved the P251 Murmillo and Thraex animation-sheet direction. This is approval of the curated tracks, not evidence of a normal-scale Windows/Linux owner-PC playthrough or target-GPU profiling.
- Work is limited to the approved Murmillo/Thraex Stage 2 attack tracks, their frame-specific weapon geometry, visible impact placement and review/verification tooling.
- No source PNG is replaced, recoloured, rescaled or regenerated. The 64×64 standard cells, 96×64 extended attack cells, pivot (32,60), nearest-neighbour 2× display and curated frame selection remain unchanged.

## P252 implementation

- `data/stage2_animations.json` adds approximate hand-annotated weapon-base and weapon-tip coordinates for all eight curated Tajo/Estocada output frames in both schools. The source archive does not provide these geometric channels, so the metadata explicitly identifies their approximate provenance.
- Output frame 5 is active at the 280 ms Tajo / 300 ms Estocada boundary. Its coordinates are checked against the existing P246 contact points; the target hurtbox rectangle and radius remain unchanged.
- `CombatAnimationLibrary.frame_contact_geometry()` resolves the base/tip pair for a specific output frame. The deferred simulator contact check requests the frame active at the authored contact timestamp; the existing hit/parry/evade/damage resolver remains authoritative.
- `PixelFighter.stage2_weapon_tip_global()` and `stage2_weapon_base_global()` project frame geometry through the actual Sprite2D pivot, scale and transform. Left-facing fighters mirror the point explicitly because `flip_h` is a draw flag, not a Node2D transform.
- Arena Stage 2 impact feedback uses the current annotated blade tip. Other schools, generic weapons, team/FFA/beast paths and non-Stage-2 effects retain their previous presentation behavior.
- Root motion already existed as cumulative frame offsets applied to the simulator actor position. P252 preserves it and adds native coverage that checks arrival at the contact offset and return to the origin after the attack.
- `tools/capture_stage2_track_review.gd` overlays the annotated base-to-tip segment and cumulative root offset on each selected attack frame. The capture remains read-only.

## Validation

- Bootstrap completed before implementation: fetched the active P251 head and read `AGENTS.md`, `docs/CONTINUITY_PROTOCOL.md`, the newest `docs/ARGOS_HANDOFF.md` section and the P251 supplement linked from `ROADMAP.md`. The existing project-rule and editor-agent contracts were present; no rule repair was required.
- The owner explicitly requested that Prometheor not be used for this continuation. No Prometheor calls, local PC access or owner-side editor integrations were used.
- New Node and Godot native regressions cover all four school/action combinations, coordinate bounds, contact-pose parity, exact timing, Stage 2 weapon-tip mapping and root-motion closure.
- Exact-head Game CI [50408334745](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334745): passed on Ubuntu and Windows.
- Exact-head Godot Native CI [50408334690](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690): passed 51 required steps with zero failures; one optional diagnostics upload was skipped.
- The first mirrored-projection fixture commit `6436f1edd292a4a5968123af9276713304e90d96` exposed a GDScript inferred-type parse error for `expected_global`. Added explicit `Vector2` typing in `be11043226cc5e0ff4246439f5b1613cb2ac9b86`; exact-head CI then passed.
- Reviewed track-sheet artifact [17275534196](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275534196): both Murmillo and Thraex sheets show all six tracks; all attack-frame base/tip overlays and cumulative root-offset labels are present, with contact boundaries after output frame 4.
- Reviewed deterministic contact artifact [17275459737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17275459737): all four school/action combinations pass; Tajo events are at 280 ms and Estocada at 300 ms, defenders progress from `guardia` to `herido`, and attackers continue through the authored follow-through.
- Reviewed Arena frame-budget artifact [17277070274](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50408334690/artifacts/17277070274): warmed window 2 contains 301 samples per 1v1/3v3/5v5 at p95/p99/max 16.67 ms with zero frames over budget. Window 1 records startup spikes; rendering is Mesa llvmpipe software rendering, not owner-GPU validation.
- The full-size contact captures verify deterministic contact timing and tracks, but do not establish final normal-scale art approval or gameplay framing on the owner's target display.
- Manual target-PC/GPU playthrough and frame-time profiling remain open. CI software rendering must not be presented as hardware sign-off.

## Files changed

- `data/stage2_animations.json`
- `scripts/combat_animation_library.gd`
- `scripts/combat_simulator.gd`
- `scripts/pixel_fighter.gd`
- `scripts/arena_stage.gd`
- `tools/capture_stage2_track_review.gd`
- `tests/native-stage2-contact.test.cjs`
- `tests/native-stage2-runtime-atlas-wiring.test.cjs`
- `tests/native-stage2-track-review.test.cjs`
- `tests/stage2_contact_native_test.gd`
- `.github/workflows/ci.yml`, `.github/workflows/godot-native.yml`
- `CHANGELOG.md`, `ROADMAP.md`, `docs/ARGOS_HANDOFF.md` and this supplement.

## Next 1–3 actions

1. Owner-side normal-scale Windows/Linux review of the Murmillo/Thraex tracks and Arena composition; target-GPU p95 profiling remains outstanding.
2. Preserve the branch as an isolated, CI-validated implementation until a separate owner decision authorizes integration; do not open a PR, merge or change `main` as part of this checkpoint.
3. Do not extend Stage 2 to more schools or tracks until the visual review is complete.

**Boundary:** preserve P246 contact timing, 64×64/96×64 atlas frames, pivot, nearest-neighbour scale, damage/balance coefficients, save schema, team/FFA/beast logic and the legacy 32×40 renderer. No PR, merge, release or `main` change.
