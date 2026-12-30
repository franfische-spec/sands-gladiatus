# P279 — impact gore flecks

Date: 2026-12-30
Repository: `franfische-spec/sands-gladiatus`
Branch: `opencode/p279-impact-gore-flecks`
Base: P278 branch tip `5a8d965579ba0b3898685502e9d90ca476b6f1bf` (P278 code, itself on verified P277 code `b84f3309f5e4f53cddda701169f6719f413d3539`)

## Scope

- Smallest visual step toward the owner's current preferences (more detail and violence in the fight, existing colours kept): deterministic blood flecks on the struck torso during the six authored impact poses only.
- Deliberately not attempted in this pass: body/head proportion changes (would undo the approved P277 silhouettes), arena rescaling, cadence changes, or severed-limb/gore assets. Those remain possible future passes; this pass proves the impact-only hook safely.
- Preserves all pose IDs and order (24 combat, 8 approach, 8 retreat, 6 impact), grips, pivots, foot anchors, armor layers, P278 gait transfer and P277 silhouettes across all sixteen schools. No combat-simulation change, no merge, PR, release or `main` change.

## Verified baseline

- Impact poses (hit/stagger/knockdown) had no sprite-level wound detail: the exported impact atlas (SHA-256 `b4abaa370e0234bf74d64d31e3c737bf658f736ed2e676b42c83c9b9779e684d`) shows clean torsos, and the arena already carries blood only as persistent ground stains between bouts.
- Retiarius baseline impact cells contain zero pixels of the existing blood palette entries (`#7e292c` / `#c34a3e`) in the torso region, giving a clean before/after measure.

## Implementation

- `scripts/pixel_template_renderer.gd`: `render_frame` detects the authored impact descriptor (`templates.impactFrames.find(pose_override)`) and, after `_fit_silhouette`, draws deterministic flecks anchored to the fitted torso centre (bounding-box centre, 45% height): hit frames 0-2 three flecks, stagger frames 3-4 two, knockdown frame 5 one, alternating the existing blood palette entries `r`/`R`. Drawing after fitting is required because an earlier pre-fit placement was merged away by silhouette scaling for some seeds (measured first, then fixed).
- Attack, recovery, defence, locomotion and combat poses never enter the branch: their exported atlas hashes are unchanged (below).
- Native regression in `tests/godot_native_test.gd` (retiarius fixture: impact frames carry at least the tapered fleck count above the same fighter's clean guard frame) and Node contract `tests/native-impact-gore-flecks.test.cjs`.

## Local verification — owner Windows PC, Godot 4.7.2, GTX 1080 (`gl_compatibility`)

- Native suite: first run failed only impact frame 1 of the new guard (pre-fit flecks merged by scaling for that seed); after moving the flecks post-fit, `godot_native_test.gd` exit 0, `GODOT TESTS PASSED`.
- Node relevant contracts (impact gore, locomotion weight transfer, locomotion cycle): 15/15 pass. Full `node --test` result is recorded in the checkpoint commit message and final report.
- Atlas export exit 0. Impact atlas changes as intended (`e7ede5bfc60eb9d909ee3e1b55f483c3ddc6492bc246c21aff6a0de5f241191e`, was `b4abaa370e0234bf74d64d31e3c737bf658f736ed2e676b42c83c9b9779e684d`); measured gore-colour delta versus baseline is uniformly +2 pixels on hit frames 0-2, +1 on stagger frames 3-4 and +1 on knockdown across all 96 school/frame cells (one drawn fleck can land on an already blood-coloured pixel). Physique (`ed714265...`), weapon attack (`632ca4bd...`), school recovery (`ce49f950...`) and locomotion (`344db004...`) atlas hashes are unchanged.
- Arena captures exit 0 on the GTX 1080: 1v1/3v3/5v5 stills and sequence strips regenerated and inspected; the staggered 1v1 fighter shows red flecks on the torso in crop, with no clipping, detached gear or grip regression. Before/after impact sheets at 2x/4x are outside the repo in `review-p279/`.
- Not run: exact-head P279 CI (pending at this checkpoint), human manual playthrough, local Allegro/desktop exports (hosted CI covers them), and frame-by-frame playback review.

## Checkpoint state

- Renderer, native guard and Node contract are committed on `opencode/p279-impact-gore-flecks` and pushed for exact-head CI.
- Exact-head Game CI and Godot Native CI for P279 were not yet available at this checkpoint; record their results in the next append-only update.
- P278 exact-head CI: Game CI passed on `5a8d965...`; see the P278 supplement for the recorded outcome once both runs complete.

## Next actions

1. Observe exact-head Game CI and Godot Native CI for this branch, and the outstanding P278 Godot Native run; fix any regression before claiming CI verification.
2. Review impact flecks in motion on the GTX 1080 (arena stagger/recover sequences) and decide whether a stronger gore pass is wanted.
3. Integrate P278/P279 only after their exact-head CI and manual review gates are closed; do not merge or touch `main` from these isolated branches.


## Exact-head CI recorded — 2026-12-30

- Verified code head: `883e5ed02b912c8aecf6ad95fd009d775cb0b176` on `opencode/p279-impact-gore-flecks`.
- Exact-head Game CI [52820921560](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52820921560) completed successfully.
- Exact-head Godot Native CI [52820921559](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52820921559) completed successfully, including the new impact-gore contracts and native guard.
- This documentation-only recording commit does not retrigger CI (Markdown paths are excluded/ignored by both workflows); the verified code head above is unchanged.
- No PR, merge, release or `main` change. P279 remains isolated pending the integration decision.
