# P251 — Stage 2 track review sheets

**Date:** 2026-12-17  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p251-stage2-track-review`  
**Base:** P250 branch tip `6c26cab01240d0162f1598083233dfc56421a7fa`.  
**Status:** implementation and final exact-head CI passed; owner-side visual approval and target-GPU playthrough remain open.

## Goal and boundaries

Add deterministic, read-only review sheets for the twelve curated Stage 2 runtime tracks across Murmillo and Thraex. The tool reads the existing P250 manifest and the twelve existing PNG strips; it never modifies the source assets, runtime animation library, simulator, combat state, damage, timers, save schema or art data.

P250 provenance is retained: `blood_laurel_stage2_preview.zip` is the curated package and `blood-laurel-sprites.zip` its declared parent; 78/78 selected RGBA frames were verified byte-identical after translation. P250's implementation checkpoint is `43822c844dbadfbd46042b873f846cd18aaf7990`, and the exact runtime/test checkpoint `04599960783881096f24349633701feac6789c0f` passed Game CI and Godot Native CI (49 successful steps, zero failures, one optional diagnostics upload skipped). Its four deterministic combat captures also verify the attacker's post-contact follow-through. The 64×64 standard and 96×64 attack cells remain unchanged.

## P251 implementation

- `tools/capture_stage2_track_review.gd` creates a labelled 2× nearest-neighbour sheet for each school. Each track row includes curated playback order, source-frame index, frame duration and elapsed start time.
- Tajo and Estocada rows show the exact contact boundary after zero-based output frame 4, at 280 ms and 300 ms respectively. The boundary is calculated from manifest durations and checked before drawing.
- `stage2-track-review.json` records all frame-to-source mappings, durations, elapsed boundaries, contact markers and source strip paths for reproducibility. Selected source indices are normalized to JSON integers.
- `tests/native-stage2-track-review.test.cjs` locks the school/track scope, P250 manifest correspondence, contact values, read-only implementation contract and CI artifact wiring.
- Godot Native CI exports and uploads the two sheets and metadata as `blood-and-laurel-stage2-track-review`.

The generated PNG sheets are inspection aids only; they do not modify production sprites or claim final visual approval.

## Validation and evidence

- Game CI and Godot Native CI both passed on the final code/test HEAD below. The completed pipeline includes Godot 4.7.2 import/boot, all Node contracts, native gameplay/rendering tests, deterministic Stage 2 captures, P251 review sheets, Allegro atlas checks, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux desktop exports.

- Final exact-head validation at `69d02ce924edac0def302c08d3846c1debb6d545`:
  - Game CI [50144515352](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515352): **success** on Ubuntu and Windows.
  - Godot Native CI [50144515343](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343): **success**, 52 workflow steps completed, zero failed steps; the optional diagnostics upload was skipped.
  - Review-sheet artifact [17158153268](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158153268); Stage 2 contact captures [17158073383](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158073383); production atlas [17158817669](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158817669); Arena frame-budget data [17158568688](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158568688); Windows/Linux builds [17158723180](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158723180).
- Reopened the final review artifact and validated its JSON locally: both schools × six tracks; every selected source index serializes as an integer; Tajo/Estocada contact markers remain 280/300 ms; both PNG sheets render at 2× nearest-neighbour.
- Arena frame-budget artifact [17158568688](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50144515343/artifacts/17158568688): the warmed second 11-second window recorded 301 samples per 1v1/3v3/5v5 with p95/p99/max all 16.67 ms and zero frames over budget. The first window retains startup spikes (max 150.00/144.13/133.33 ms respectively). CI uses Mesa llvmpipe software rendering, not the owner's GPU; this is not target-hardware sign-off.
- No owner-PC playthrough or target-GPU profile is claimed. The previous CI frame-budget artifact uses Mesa llvmpipe software rendering: warmed window p95/p99 were 16.67 ms for 1v1/3v3/5v5, while first-window startup spikes were retained in the logs. This is not a target-GPU approval.
- No PR, merge, release, `main` change or owner-PC access.

## Remaining owner-side checks

- Review both school sheets and the full game at normal size on the target Windows/Linux hardware.
- Approve or request changes to the Murmillo/Thraex preview frames before any art-source replacement or extension to other schools.
- Root motion, weapon-tip positions, hitboxes and sound/event mapping remain absent from the source and must be authored separately before a Stage 3 geometry/contact expansion.

**Next 1–3 actions**
1. Review both P251 sheets and the live game at normal gameplay scale on the target Windows/Linux hardware; approve or request art changes.
2. Measure p95 frame time on the owner's target GPU. CI software-rendering metrics are not a hardware guarantee.
3. Only after owner review, decide whether to author Stage 3 geometry annotations or extend the curated animation set. Keep the branch isolated; no PR, merge, release or `main` change.
