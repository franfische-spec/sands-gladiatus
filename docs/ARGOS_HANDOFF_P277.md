# P277 — arena physique readability

Date: 2026-12-29
Repository: `franfische-spec/sands-gladiatus`
Branch: `opencode/p277-arena-physique-readability`
P276 remote tip base: `a0fa777feda0262cb8917e2c3beed264088a9366`

## Scope

- Isolated follow-up to improve gladiator silhouette and physical readability at real arena scale, starting with the subtle Laquearius lean/athletic pair.
- Preserves the 32x40 native grid, all 24 source pose IDs, weapon grips, foot anchors, equipment layers and body/anatomy identity across all sixteen schools, keeping the lean, athletic, stocky and heavy builds readable in every house.
- No merge, PR, release or `main` change; P271, P272, P273, P274, P275 and P276 branches remain untouched.

## Verified problem on P276

- Laquearius lean vs athletic previously rendered torso 6 vs 7, waist 5 vs 5, arm 2 vs 3, shoulders 8 vs 8, leg 4 vs 4, torso height 11 vs 12 and leg height 17 vs 16. Waist, shoulder and leg width collapsed to the same pixels.
- P276 physique atlas (`SHA-256 2efc1aa540c9a3dc1b9358b1895d0cebc78e869fa9c8c8d2423dd21fe981c6f7`) measured Laquearius lean/athletic at 83 px minimum RGBA difference (pose 5), 87 px at pose 15, average 101.88 px, silhouette XOR minimum 22 px and average 37.38 px. The 2x sand sheet showed only subtle width changes.

## Implementation

- Added `PHYSIQUE_SILHOUETTE_FLOORS` in `scripts/pixel_template_renderer.gd` and applied it after school offsets in `_physique_profile`. Minimum widths (torsoWidth / waistWidth / armWidth / shoulderSpan / legWidth) are lean 8/5/3/13/4, athletic 10/8/4/16/5, stocky 11/9/5/18/6 and heavy 12/10/6/20/7.
- Negative school offsets can still lean a build, but can no longer erase the physical class. Positive offsets remain active so broad or compact school silhouettes keep their identity.
- Lowered `_profile_shoulder_width` floor from 8 to 7 px, allowing lean recruits to stay one pixel narrower than athletic recruits through the shoulders in light schools (athletic starts at 9 px).
- Laquearius lean vs athletic now renders torso 6 vs 8, waist 5 vs 6, arm 2 vs 3, shoulders 7 vs 9, leg 4 vs 5, torso height 11 vs 12 and leg height 17 vs 16: a 2 px torso step, 2 px shoulder step and 1 px waist, arm and leg steps at native scale.
- Added an all-school rendered-progression regression in `tests/godot_native_test.gd` and a Node contract `tests/native-physique-arena-readability.test.cjs`. No pose, grip, foot, equipment or atlas-index code changed.

## Local verification — 2026-12-29 (owner Windows PC, Godot 4.7.2)

- Exported `art/generated/gladiator-physique-review-atlas-32x40.png` (`768x2560`, 1536 cells) exit 0; SHA-256 `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330` (P276 was `2efc1aa5...`).
- Laquearius lean/athletic: minimum RGBA difference 122 px (was 83), average 142.25 px (was 101.88), pose 5 = 122 px (was 83), pose 15 = 128 px (was 87). Silhouette XOR minimum 42 px (was 22), average 57.29 px (was 37.38).
- Global exported-atlas matrix minimum is 115 changed body pixels (was 82 in P276) across all 16 schools x all 24 poses x 6 pair comparisons; every comparison clears the 80-pixel native gate.
- `node --test`: 828/828 passed, 0 failures.
- `godot_native_test.gd` headless: exit 0, all native checks PASS, including all sixteen schools, four physiques, 24 poses and the new rendered-progression guard.
- Godot `capture_team_combat_review.gd` with `--rendering-method gl_compatibility`: exit 0. 1v1, 3v3 and 5v5 real arena screenshots captured and inspected; 1v1 stagger poses `[41,41,43,44,13,15]`; no clipping, detached gear, foot drift or school-identity regression observed.
- Review sheets generated outside the repository in `review-p277`: Laquearius lean/athletic at 1x, 2x, 4x and 8x, diff map, and all sixteen schools x four physiques at 1x, 2x and 4x. Only the 2x/4x/8x Laquearius sheets and 2x/4x all-school sheets were visually inspected; the 1x sheets and full-motion playback were not individually reviewed.
- Not run locally: Allegro (unavailable on this PC), desktop exports, sustained P277 frame-budget profiling and owner GTX 1080 manual playthrough. Hosted P276 performance evidence is not P277 evidence. Exact-head hosted CI is recorded under Checkpoint state below.

## Checkpoint state

- Code SHA `b84f3309f5e4f53cddda701169f6719f413d3539` is committed on `opencode/p277-arena-physique-readability` and pushed for exact-head CI.
- Exact-head CI on `b84f3309f5e4f53cddda701169f6719f413d3539` passed: Game CI run `52598387460` success (https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387460) and Godot Native CI run `52598387513` success (https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513).
- GTX 1080 manual visual/performance review for P277 remains pending.

## Next actions

1. Exact-head Game CI and Godot Native CI for this branch passed on `b84f3309f5e4f53cddda701169f6719f413d3539` (runs `52598387460` and `52598387513`); no contract or native regression to fix.
2. Review the P277 atlas, 1x/2x/4x sheets and true-scale arena captures on the GTX 1080, focusing on Laquearius lean/athletic and one light plus one heavy school.
3. If approved, integrate P277 after P276 verification is closed; do not merge or touch `main` from this isolated branch.

## Exact-head CI and artifact follow-up — 2026-12-29

- Verified code head: `b84f3309f5e4f53cddda701169f6719f413d3539` on `opencode/p277-arena-physique-readability`.
- Exact-head Game CI [52598387460](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387460) completed successfully on both Windows and Ubuntu.
- Exact-head Godot Native CI [52598387513](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513) completed successfully. The Godot job passed import/parse/boot, native pixel/material and gameplay suites, Allegro build/bitmap-alpha validation, Stage 2 checks, production atlas export/validation, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux desktop exports. The optional diagnostics upload was skipped; no required check failed.
- Preserved review artifacts: 1v1 Arena [18176813626](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513/artifacts/18176813626), 3v3 [18177149978](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513/artifacts/18177149978), 5v5 [18178790246](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513/artifacts/18178790246), exported pixel atlas [18177078200](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513/artifacts/18177078200), and frame budget [18178565717](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52598387513/artifacts/18178565717).
- Hosted frame-budget artifact used Mesa llvmpipe, not the owner's GTX 1080. Stable window 2 measured p95/p99 16.67 ms with zero frames over 16.67 ms for 1v1/3v3/5v5. Startup window 1 maxima were 146.58/146.71/132.71 ms respectively; do not represent this hosted run as owner-GPU performance.
- Inspected the CI-generated 1v1/3v3/5v5 arena stills and the exported physique atlas. These confirm real Godot output is present, but the generic arena stills do not isolate physique comparisons; P277's dedicated owner-GTX 1080 physique review and manual playthrough remain pending.
- Prometheor status at this checkpoint: OpenCode is scheduled/manual-pickup and cannot start a new task until its own chat reconnects. Do not claim that a P277 GTX 1080 review has been delegated or completed.
- No PR, merge, release or `main` change. P277 remains isolated; the next gate is exact-head GTX 1080 review of Laquearius lean/athletic plus one light and one heavy school at 1x/2x/4x, followed by sustained 1v1/3v3/5v5 profiling. Integrate only after that review is approved.
