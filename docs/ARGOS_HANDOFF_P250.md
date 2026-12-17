# P250 — Curated Stage 2 preview alignment

**Date:** 2026-12-17  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p250-stage2-preview-alignment`  
**Implementation HEAD:** `43822c844dbadfbd46042b873f846cd18aaf7990`  
**CI-validated runtime/test HEAD:** `04599960783881096f24349633701feac6789c0f`  
**Base:** P249 `ee9293de0675c400dfd8b630d9a371b5d2206e95`.

## Outcome

P250 aligns the live Murmillo/Thraex Stage 2 playback with the curated selections in `blood_laurel_stage2_preview.zip`. It reuses the twelve full P249 runtime strips and maps each preview frame index to its corresponding frame in the existing PNG strip at load time. No composite sheet or duplicate runtime PNGs are added.

The six tracks are `guardia`, `correr`, `tajo`, `estocada`, `bloqueo` and `herido`. The preview timings are now played directly:
- Guardia: 6 × 110 ms (660 ms); Correr: 8 × 70 ms (560 ms).
- Tajo: 470 ms total, contact at 280 ms.
- Estocada: 490 ms total, contact at 300 ms.
- Bloqueo: 250 ms; Herido: 360 ms.

The separate grid remains 64×64 standard frames and 96×64 extended Tajo/Estocada frames, pivot (32,60), integer nearest-neighbour 2× arena display. The 32×40 legacy renderer and all unrelated schools remain unchanged. P246's actual combat event/damage boundary is unchanged.

## Provenance and pixel verification

The Library copy of `blood_laurel_stage2_preview.zip` is 1,159,688 bytes; SHA-256:
`f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98`.

Its embedded `stage2_manifest.json` SHA-256 is `041c21733d78d3453cbbaa16617464123cc02ba5be43826535f1081877ddb0d1`. The preview README identifies `blood-laurel-sprites.zip` as its parent source; parent archive SHA-256:
`b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`.

A deterministic importer verifies both archive hashes and compared all 78 curated preview RGBA frames against the corresponding parent-sheet crops after translation (-16,-28). **78/78 are byte-identical.** Thus the preview is a curated frame selection from the already-integrated source art, not an independent asset set. The preview package's README still requires owner visual approval; provenance verification is not licensing advice or final art approval.

## Runtime and tests

- `CombatAnimationLibrary.atlas_frame_texture()` now maps `selected_source_indices_zero_based` to source frame regions in the original full-width strips. It validates source frame count, frame-list length, bounds and cell dimensions; legacy profiles without a selection list continue to use sequential frames.
- The Stage 2 manifest is schema v3 and stores the preview/parent hashes, source/target grids, the exact 78-frame match count, frame indices, direct durations, contact frame/time and a digest of each curated RGBA strip.
- Node contracts inspect all twelve actual runtime PNGs, their dimensions, silhouettes, crop-edge integrity, extended weapon reach, exact curated pixel hashes and direct timing.
- The P250 branch runs Game CI and Godot Native CI.

Exact implementation HEAD `43822c844dbadfbd46042b873f846cd18aaf7990`:
- Game CI [50124962281](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962281): Ubuntu and Windows passed.
- Godot Native CI [50124962219](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219): 49 successful steps, 0 failures, 1 optional diagnostic upload skipped. Import/parse/boot, Node/Godot native suites, Stage 2 contact capture, Allegro checks, production pixel atlas, Arena captures, sustained Arena profiling and Windows/Linux desktop exports passed.
- Stage 2 three-phase artifact [17149027269](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149027269). All four school/action cases report exact hit events at 280/300 ms, transition the defender from `guardia` to `herido`, and progress the attacker into follow-through.
- Production pixel atlas [17149353363](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149353363); desktop builds [17150155780](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17150155780); Arena frame-budget artifact [17149301738](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50124962219/artifacts/17149301738).


## Final branch-tip validation — 2026-12-17

The P250 implementation checkpoint remains `43822c844dbadfbd46042b873f846cd18aaf7990`. The branch then received documentation and continuity-test updates; no P250 runtime implementation files changed after the implementation checkpoint. The exact runtime/test HEAD validated by CI was `04599960783881096f24349633701feac6789c0f` (10 commits after the implementation checkpoint; 24 commits ahead of P249 base `ee9293de0675c400dfd8b630d9a371b5d2206e95`, 0 behind at validation time). Documentation-only synchronization commits were added afterward; no runtime or test code changed after that CI run.

- Final exact-head Game CI [50126622582](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622582): **success** on Ubuntu and Windows.
- Final exact-head Godot Native CI [50126622583](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583): **success**, 49 successful steps, 0 failures; the optional diagnostics upload was skipped.
- Final-run Stage 2 contact review [17149849368](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17149849368), production pixel atlas [17149904520](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17149904520), desktop builds [17151185655](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17151185655), and Arena frame-budget data [17150996085](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50126622583/artifacts/17150996085).

The exact branch tip is therefore CI-validated. This does not replace owner-side normal-scale visual approval or target-GPU profiling. No PR, merge, release, or `main` change was made.

The four three-phase captures were inspected enlarged with nearest-neighbour. Murmillo and Thraex remain distinguishable; the extended sica/gladius reach remains visible; attack, contact and follow-through are distinct. This is deterministic CI visual evidence, not owner-PC playtesting, target-GPU profiling, or final art approval.

## Known gaps and boundaries

The source has no authored per-frame root displacement, weapon-tip coordinates, hitbox rectangles or sound/event channel map. These must be authored/validated separately before advancing the contact/geometry layer. The 35+35 ms Tajo pair is represented in the source GIF at 30+40 ms because GIF delays are 10 ms units; the preview JSON and runtime keep the exact 35+35 ms values.

Owner-side normal-scale Windows/Linux playthrough and manual art approval remain outstanding. Do not claim sustained 60 FPS on the owner's GPU from CI software rendering. Do not extend the Stage 2 exception beyond Murmillo/Thraex or change combat balance, save schema, team/FFA/beast logic, or main gameplay flows.

**Next 1–3 actions**
1. Obtain owner approval after a normal-scale manual visual check of the two schools and their extended attack frames.
2. Separately author/verify root motion, weapon tips and hitboxes; do not infer these from the preview's source frames.
3. Only after approval, decide whether to extend this curated runtime selection to other schools/tracks; preserve the current P250 branch isolated meanwhile.

**Boundary:** Stage 2 Murmillo/Thraex only. No PR, merge, release or `main` change.
