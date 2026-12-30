# P278 — combat articulation weight transfer

Date: 2026-12-29/30
Repository: `franfische-spec/sands-gladiatus`
Branch: `opencode/p278-animation-articulation`
Base: P277 branch tip `65aa0a0c4183d081df77656c4a2b3c085c81970b` (verified P277 code `b84f3309f5e4f53cddda701169f6719f413d3539`)

## Scope

- Isolated follow-up to improve gladiator articulation and weight transfer in approach/retreat locomotion, inspected in motion before editing.
- Preserves all pose IDs and order (24 combat poses, 8 approach, 8 retreat), weapon grips, pivots, armor layers and the P277 silhouettes across all sixteen schools (lean, athletic, stocky and heavy; the Laquearius lean vs athletic physique atlas is unchanged).
- No combat-simulation change, no merge, PR, release or `main` change. Strike/recoil/recovery were inspected and deliberately left untouched in this pass.

## Verified baseline problem

- In `locomotion_frame_descriptor`, the gait profile applied `footLift` to **both** feet at stride extremes (phases 2 and 6) and `kneeBias` to both knees at every phase.
- Baseline descriptors (temporary gait tool, deleted after use) showed the planted support foot leaving the ground for footLift gaits: approach phase 2 front foot authored 0 rendered -1, phase 6 back foot 0 rendered -1; retreat phase 2 back foot 0 rendered -1, phase 6 front foot 0 rendered -1 (mobile dimachaerus/retiarius and hunter bestiarius). Hunter/compact/wide also bent the planted knee (authored 0 rendered 1) at the extremes.
- Rendered baseline sprites at those extremes floated 1 px above their neighbours (bounding box y 5..36 versus 6..37 on adjacent gait phases), so body weight never visibly settled onto the support leg.
- Strike/recoil/recovery already use authored per-weapon and per-school phase offsets; their exported atlases are byte-identical after this change (below), confirming no collateral change there.

## Implementation

- `scripts/pixel_template_renderer.gd`, `locomotion_frame_descriptor` only: a leg is swinging when its authored `FootY` is already raised (< 0). At stride extremes (lift phases 2 and 6) only the swinging leg gains profile `footLift` and `kneeBias`; the planted support foot and knee keep their authored ground contact. Non-extreme phases, `bodyY`, `torsoLean`, stride and arm swing are unchanged.
- Native regression in `tests/godot_native_test.gd` over mobile/hunter descriptors (approach and retreat, phases 2 and 6) plus updated footfall-dust anchors for the now-straighter support knee (compact lean pugilist fixture: advance 25.0 to 24.0, mirrored 7.0 to 8.0, second advance 13.0 to 14.0, retreat 14.0 to 15.0, second retreat 24.0 to 23.0). The first native run failed only those five dust anchors; the recalculated anchors pass.
- Node contract `tests/native-locomotion-weight-transfer.test.cjs` simulates the descriptor for mobile/hunter gaits and guards the native tokens. No `data/sprites.json`, combat simulator or atlas-index code changed.

## Local verification — owner Windows PC, Godot 4.7.2, GTX 1080 (`gl_compatibility`)

- Temporary gait review tool (deleted uncommitted) rendered dimachaerus/retiarius (mobile), bestiarius (hunter) and murmillo (square control) approach+retreat cycles before and after. After: planted FootY stays 0 and planted knee stays authored in all 16 extreme cases; pixel diffs are confined to approach/retreat phases 2 and 6 in the mobile/hunter schools (167-234 changed pixels per cell, including the whole-sprite 1 px settle onto the support foot; internal grips move together with the body), murmillo is unchanged, and extreme-phase bounding boxes align with neighbours at y 6..37 instead of floating at 5..36. Baseline and after sheets at 2x/4x were inspected (outside repo, `review-p278/`).
- Atlas export exit 0. Hashes unchanged where this pass must not change anything: physique review atlas `ed714265ad71bcaf6744e1b21eedff683f0a2f34eec805779430cc8ec71ba330`, weapon attack review atlas `632ca4bd496d2592c7b5deb251706d8a0dcf5a641d0c2a099d052593564a8c63`, school recovery review atlas `ce49f95066f2781311497af5d226d88282e4c7296dfa6056a3f2d8bee053495f`.
- `godot_native_test.gd` headless: exit 0, `GODOT TESTS PASSED` (16 schools, 350 nodes, all native suites including the new P278 support-transfer guard).
- Arena captures (`capture_team_combat_review.gd`, `--rendering-method gl_compatibility` on the GTX 1080): exit 0; 1v1/3v3/5v5 stills and sequence strips regenerated and inspected (1v1 stagger poses `[41, 41, 43, 44, 13, 15]` recovering); no clipping, detached gear or foot-drift regression observed.
- `node --test`: 832/832 passed, 0 failures.
- Not run: exact-head P278 CI (pending at this checkpoint), human manual playthrough, local Allegro and local desktop exports on this PC (hosted CI covers them), and frame-by-frame motion playback review (evidence is sampled sequence strips, inspected stills and numeric descriptor/pixel comparisons).

## Checkpoint state

- Renderer, native test and Node contract are committed on `opencode/p278-animation-articulation` and pushed for exact-head CI.
- Exact-head Game CI and Godot Native CI for P278 were not yet available at this checkpoint; record their results in the next append-only update.
- GTX 1080 arena captures from the local verification runs above are evidence for this pass; a human manual playthrough remains pending if the owner wants one.

## Next actions

1. Observe exact-head Game CI and Godot Native CI for this branch; fix any contract or native regression before claiming CI verification.
2. Review the gait baseline/after sheets and true-scale arena captures on the GTX 1080, focusing on mobile/hunter stride extremes in approach and retreat.
3. If approved, integrate P278 after the P277 integration path is decided; do not merge or touch `main` from this isolated branch.


## Exact-head CI recorded — 2026-12-30

- Verified code head: `5a8d965579ba0b3898685502e9d90ca476b6f1bf` on `opencode/p278-animation-articulation`.
- Exact-head Game CI [52818885470](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52818885470) completed successfully.
- Exact-head Godot Native CI [52818885509](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52818885509) completed successfully, including the new locomotion weight-transfer contracts and native gait guards.
- No PR, merge, release or `main` change. P278 remains isolated pending the integration decision.
