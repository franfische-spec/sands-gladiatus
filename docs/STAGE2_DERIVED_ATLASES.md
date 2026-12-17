# Stage 2 derived atlases (Murmillo / Thraex)

**Date:** 2026-12-17
**Branch:** `opencode/p246-stage2-derived-atlases`
**Base:** `chatgpt/p235-gladiator-design-pass` @ `5f0041777550c4726a1b857ae662b325d05a5fd4`

## Purpose

Deliver the twelve runtime-ready PNG strips and the derived manifest for the six approved
Stage 2 tracks of Murmillo and Thraex, so `PixelFighter`/`ArenaStage` can play real Stage 2
artwork on the P246 combat clock. This branch does **not** touch runtime code, combat
timing, balance, saves, CI workflows for deployment, `main`, or the source package.

## Provenance and honesty note

- Source package found on the owner's PC: `C:\Users\Frank\Downloads\blood-laurel-sprites.zip`
  (11,611,715 bytes, downloaded 2026-12-16 09:09).
- SHA-256: `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`
  (the generator refuses any package with a different hash).
- Package contents used: `hojas/murmillo.png`, `hojas/thraex.png` (112x96 cells, pivot
  (48,88), facing right), `animaciones.json` (per-frame durations, loop flags, contact
  markers). Unused package material: 14 other schools, `gifs/`, `generador/`, and the
  `esquive`/`muerte`/`victoria` tracks.
- This is **not** the missing `blood_laurel_stage2_preview.zip` referenced by P246; its
  grid (112x96) and timings differ from P246's metadata. These strips are deterministic
  crops of the package above, not newly drawn art, and are delivered for visual review
  and runtime integration on an isolated branch. No original file is modified.

## Derivation (crop only, no rescale, no recolour)

- Source cell 112x96, pivot (48,88).
- Crop origin `(16, 28) = (48 - 32, 88 - 60)`, so the source pivot lands on target
  pivot `(32, 60)`.
- Standard tracks (`guardia`, `correr`, `bloqueo`, `herido`): 64x64 cells.
- Extended attack tracks (`tajo`, `estocada`): 96x64 cells. Five to six frames per attack
  extend past target x=64 in the source silhouette.
- Frame order, frame counts, per-frame durations, loop flags and contact markers are
  preserved unchanged from the package's `animaciones.json`.

| Track | Frames | Cell | Source total | Contact frame (zero-based) | Source contact time | Loop |
| --- | --- | --- | --- | --- | --- | --- |
| guardia | 12 | 64x64 | 480 ms | - | - | yes |
| correr | 16 | 64x64 | 640 ms | - | - | yes |
| tajo | 15 | 96x64 | 571 ms | 6 | 268 ms | no |
| estocada | 15 | 96x64 | 580 ms | 6 | 268 ms | no |
| bloqueo | 10 | 64x64 | 399 ms | 2 | 105 ms | no |
| herido | 10 | 64x64 | 421 ms | - | - | no |

## Engine target on the P246 clock

`data/stage2_atlases.json` stores, per strip, the unmodified source timing plus an
`engine_target` block copied from `data/stage2_animations.json` and the piecewise
time-warp factors needed to play the source frames on the engine timeline:

| Track | Engine total | Engine contact | Wind-up scale | Follow-through scale | Total scale |
| --- | --- | --- | --- | --- | --- |
| guardia | 660 ms | - | - | - | 1.375 |
| correr | 560 ms | - | - | - | 0.875 |
| tajo | 470 ms | 280 ms | 1.044776 | 0.627063 | - |
| estocada | 490 ms | 300 ms | 1.119403 | 0.608974 | - |
| bloqueo | 250 ms | 40 ms | 0.380952 | 0.714286 | - |
| herido | 360 ms | - | - | - | 0.855107 |

For contact tracks, visual frames are mapped so the contact frame boundary (end of source
frame 6 for Tajo/Estocada, frame 2 for Bloqueo) lands exactly on the simulator's contact
timestamp, and the remaining source frames fill the rest of the engine action. The
simulator stays authoritative and untouched.

## Files

- `art/gladiators/stage2/<school>/<track>.png`: 12 RGBA strips (nearest-neighbour, 2x
  arena display, matching the P246 grid exception).
- `data/stage2_atlases.json`: schema v1 manifest with paths, cell/pivot, frame counts,
  durations, contact markers, engine targets, and per-file SHA-256.
- `tools/derive_stage2_atlases.py`: deterministic generator. Requires Python 3 + Pillow
  and the source zip; not run in CI. Usage:
  `python tools/derive_stage2_atlases.py --zip <path-to-blood-laurel-sprites.zip> --root <repo>`.
- `tests/native-stage2-derived-atlases.test.cjs`: Node contract test. Verifies manifest
  grid/provenance, PNG SHA-256 and dimensions, decodes each RGBA strip to check every
  frame is non-empty and no frame touches a cell border (no clipping at the crop edge),
  confirms the extended attack cells are actually used, and verifies the engine target
  factors keep contact on 280/300 ms.

## Verification (run locally on 2026-12-17)

Toolchain: portable Node 22.14.0 and Godot 4.7.2 stable console on Windows.

- `python tools/derive_stage2_atlases.py --zip C:\Users\Frank\Downloads\blood-laurel-sprites.zip`:
  exit 0, 12 strips + manifest regenerated.
- `Godot_v4.7.2-stable_win64_console.exe --headless --path . --import`: exit 0, no errors;
  all 12 PNGs import as textures.
- `Godot_v4.7.2-stable_win64_console.exe --headless --path . --quit-after 2`: exit 0, no
  script/parse errors.
- `node --test tests/native-stage2-derived-atlases.test.cjs`: 14/14 pass.
- Full Node suite and the existing Godot Stage 2 test: results recorded in the handoff
  section of the commit message and handoff doc.
- Visual inspection: derived strips composited at 2x over arena sand and reviewed frame
  by frame (Murmillo and Thraex, six tracks). Frame silhouettes are complete, the attack
  arc stays inside the 96x64 cells, and no crop edge cuts the fighter.
- Not run / not claimed: in-engine playback (no runtime wiring on this branch), 1v1
  deterministic capture, frame-budget profile, owner-PC/GPU review, GitHub CI (the
  branch is isolated and not in the workflow trigger list; a PR from ChatGPT's side
  would run it).

## Next steps for the runtime integration

1. Load the strips in `PixelFighter` (Murmillo/Thraex only, six tracks) using
   `art/gladiators/stage2/<school>/<track>.png`, cells and pivot from
   `data/stage2_atlases.json`, nearest-neighbour filtering and 2x display. Keep the
   legacy 32x40 path for every other school/action and preserve atlas indices.
2. Drive the six tracks from actor state: `guardia` idle/guard, `correr` approach/retreat,
   `tajo`/`estocada` via `stage2AttackElapsedMs` through the `engine_target` time-warp in
   `CombatAnimationLibrary` (contact still resolved at 280/300 ms), `bloqueo` on defense,
   `herido` on stagger. Mirror by `flip_h` for left-facing fighters; anchor feet at
   pivot (32,60).
3. Capture and inspect a deterministic Murmillo/Thraex 1v1 sequence at normal arena
   scale (before/at/after contact), run both suites and the frame-budget profiler, and
   keep the branch isolated until reviewed.
