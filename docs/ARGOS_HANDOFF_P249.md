# P249 — Stage 2 atlas playback and contact verification

**Date:** 2026-12-17  
**Repository:** `franfische-spec/sands-gladiatus`  
**Working branch:** `chatgpt/p248-stage2-atlas-fix`  
**Implementation checkpoint:** `3feef4f049290e2a59935e2acf7b361ec6e336cb`  
**Base:** P248 `d7579b2d72f5ac6acb1c7aa000d2ccb59fe55be5`, whose merge base is the P235 head `f163951957cd4fe6d022899b72b311d0a09fb6c5`.

## Outcome

P248's twelve Stage 2 PNG strips are now connected to the live `PixelFighter` presentation path for Murmillo and Thraex. The six supported tracks are `guardia`, `correr`, `tajo`, `estocada`, `bloqueo` and `herido`. Arena solo and team presentation consume the same actor visual-state method; beast actors remain excluded from the human Stage 2 atlas path.

The exported atlas layout preserves the separate 64×64 standard cells and 96×64 extended attack cells with pivot (32,60), displayed with nearest-neighbour 2× scaling. The P246 combat clock remains authoritative: Tajo contact occurs at 280 ms and Estocada at 300 ms. Contact is still resolved by the combat simulator at its authored boundary; this pass does not alter damage, attack coefficients, hit probability, stamina costs, school balance, save schema, team/FFA/beast resolution or the 32×40 legacy renderer.

## Runtime and regression fixes

- Fixed a GDScript indentation defect in `scripts/pixel_fighter.gd` that left an `elif` without its matching `if` and prevented project script parsing.
- Made `CombatAnimationLibrary.atlas_frame_index()` handle nullable `contact_time_ms` values explicitly. Non-contact tracks such as guardia/correr/bloqueo/herido use total-track scaling instead of attempting `int(null)`.
- Reworked `tools/capture_stage2_contact_review.gd` to inspect the actual atlas frame state (`stage2_visual_track`, `stage2_visual_frame`) rather than retired procedural `frame_cursor` values.
- The deterministic capture now checks the attacker before contact, at contact and 120 ms into follow-through, while verifying the defender transitions from `guardia` to `herido` and continues through its injury track.
- Aligned the Node contracts and CI artifact checks with the atlas frame contract and the added follow-through captures.

## Evidence

Exact implementation HEAD `3feef4f049290e2a59935e2acf7b361ec6e336cb`:

- Game CI run [50098071582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098071582): Ubuntu and Windows jobs both passed.
- Godot Native CI run [50098072210](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210): 49 successful steps, zero failures; one optional diagnostics upload was skipped. Godot 4.7.2 import/parse/boot, native suites, Stage 2 timing/contact tests, deterministic capture, atlas export/Allegro validation and desktop exports completed successfully.
- Stage 2 runtime evidence: artifact [17137636673 — blood-and-laurel-stage2-contact-review](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17137636673). The four cases all passed: Murmillo/Thraex × Tajo/Estocada. The manifest records exact hit-event times of 280/300 ms and attacker atlas frame progression 6→7→12 for Tajo and 6→7→11 for Estocada, with the defender on `herido` through follow-through.
- Production pixel atlas: artifact [17138196820](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17138196820).
- Godot desktop exports: artifact [17137727545](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50098072210/artifacts/17137727545).

The four three-phase runtime captures were inspected enlarged with nearest-neighbour scaling. The two schools remain visually distinguishable and the attack/contact/follow-through changes are visible. This is a deterministic CI capture review, not a manual playthrough on the owner's target PC/GPU and not final art approval.

## Asset provenance boundary

The imported P248 strips are **derived** from `blood-laurel-sprites.zip` (documented source size 11,611,715 bytes; SHA-256 `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`), using source sheets `hojas/murmillo.png`, `hojas/thraex.png` and `animaciones.json`. The derivation and crop/pivot rules are documented in `docs/STAGE2_DERIVED_ATLASES.md`.

This is **not** the `blood_laurel_stage2_preview.zip` package P246 had requested as the approved source. Do not describe these derived strips as that missing package, do not infer licensing or approval from their presence in the repository, and do not extend this exception to other schools or tracks. Preserve provenance while the source/approval question remains open.

## Changed paths

- `.github/workflows/ci.yml`
- `.github/workflows/godot-native.yml`
- `art/gladiators/stage2/murmillo/*.png`
- `art/gladiators/stage2/thraex/*.png`
- `data/stage2_atlases.json`
- `docs/STAGE2_DERIVED_ATLASES.md`
- `scripts/combat_animation_library.gd`
- `scripts/pixel_fighter.gd`
- `tests/editor-agent-integrations.test.cjs`
- `tests/native-stage2-contact.test.cjs`
- `tests/native-stage2-runtime-atlas-wiring.test.cjs`
- `tools/capture_stage2_contact_review.gd`
- `tools/diagnose_stage2_pixel_fighter_parse.gd`

## Agent routing

The Prometheor plugin was checked before implementation. OpenCode appeared online, but Prometheor rejected the task because the currently connected coding app was not an eligible personal agent; no successful delegation occurred. Work therefore continued directly against the remote GitHub repository. No owner PC checkout or local runtime was used.

## Next 1–3 actions

1. Obtain/confirm the intended `blood_laurel_stage2_preview.zip` source package and reconcile it with the derived P248 strips before treating the assets as the approved art source.
2. Perform a normal-scale manual Windows/Linux playthrough on the owner's target hardware; inspect scale, foot contact, weapon direction, frame pacing and hit readability. Do not claim target-GPU 60 FPS until measured there.
3. Only after the source/visual review, decide whether to keep, replace or revise the derived Stage 2 strips; keep the current branch isolated meanwhile.

**Boundary:** preserve the P246 contact engine and current combat semantics. Murmillo/Thraex Stage 2 only. No PR, merge, release or change to `main`.
