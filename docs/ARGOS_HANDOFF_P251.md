# P251 — Stage 2 track review sheets

**Date:** 2026-12-17  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p251-stage2-track-review`  
**Base:** P250 branch tip `6c26cab01240d0162f1598083233dfc56421a7fa`.  
**Status at checkpoint creation:** implementation and exact-head CI pending.

## Goal and boundaries

Add deterministic, read-only review sheets for the twelve curated Stage 2 runtime tracks across Murmillo and Thraex. The tool reads the existing P250 manifest and the twelve existing PNG strips; it never modifies the source assets, runtime animation library, simulator, combat state, damage, timers, save schema or art data.

P250 provenance is retained: `blood_laurel_stage2_preview.zip` is the curated package and `blood-laurel-sprites.zip` its declared parent; 78/78 selected RGBA frames were verified byte-identical after translation. P250's implementation checkpoint is `43822c844dbadfbd46042b873f846cd18aaf7990`, and the exact runtime/test checkpoint `04599960783881096f24349633701feac6789c0f` passed Game CI and Godot Native CI (49 successful steps, zero failures, one optional diagnostics upload skipped). Its four deterministic combat captures also verify the attacker's post-contact follow-through. The 64×64 standard and 96×64 attack cells remain unchanged.

## P251 implementation

- `tools/capture_stage2_track_review.gd` creates a labelled 2× nearest-neighbour sheet for each school. Each track row includes curated playback order, source-frame index, frame duration and elapsed start time.
- Tajo and Estocada rows show the exact contact boundary after zero-based output frame 4, at 280 ms and 300 ms respectively. The boundary is calculated from manifest durations and checked before drawing.
- `stage2-track-review.json` records all frame-to-source mappings, durations, elapsed boundaries, contact markers and source strip paths for reproducibility.
- `tests/native-stage2-track-review.test.cjs` locks the school/track scope, P250 manifest correspondence, contact values, read-only implementation contract and CI artifact wiring.
- Godot Native CI exports and uploads the two sheets and metadata as `blood-and-laurel-stage2-track-review`.

The generated PNG sheets are inspection aids only; they do not modify production sprites or claim final visual approval.

## Validation and evidence

- Game CI exact-head: pending.
- Godot Native CI exact-head: pending, including Godot 4.7.2 import/boot, Node contracts, deterministic Stage 2 captures, P251 review sheets, Allegro atlas checks, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux desktop exports.
- No owner-PC playthrough or target-GPU profile is claimed. The previous CI frame-budget artifact uses Mesa llvmpipe software rendering: warmed window p95/p99 were 16.67 ms for 1v1/3v3/5v5, while first-window startup spikes were retained in the logs. This is not a target-GPU approval.
- No PR, merge, release, `main` change or owner-PC access.

## Remaining owner-side checks

- Review both school sheets and the full game at normal size on the target Windows/Linux hardware.
- Approve or request changes to the Murmillo/Thraex preview frames before any art-source replacement or extension to other schools.
- Root motion, weapon-tip positions, hitboxes and sound/event mapping remain absent from the source and must be authored separately before a Stage 3 geometry/contact expansion.

**Next 1–3 actions**
1. Run exact-head Game CI and Godot Native CI; inspect the P251 review artifact and correct any rendering or contract failures.
2. Continue visual review of both Stage 2 schools at normal gameplay scale; do not infer target-GPU performance from CI.
3. Keep this branch isolated. No PR, merge, release or `main` change.
