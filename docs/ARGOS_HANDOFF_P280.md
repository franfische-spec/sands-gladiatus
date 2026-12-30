# P280 — slimmer proportions and wider arena

Date: 2026-12-30
Repository: `franfische-spec/sands-gladiatus`
Branch: `opencode/p280-slimmer-proportions`
Base: P279 branch tip `883e5ed02b912c8aecf6ad95fd009d775cb0b176` (documentation tip `7f2fd0312d3c564185909f9880e64f888c140ef2` on top of the same code)

## Scope

- Owner-requested visible proportion change, explicitly allowed to update the P277/P278 contracts in this new isolated branch: slimmer bodies, a smaller head, and smaller gladiators in a wider-reading arena, keeping colours, the Domina-like pixel style and per-school identity across all sixteen schools.
- Not included (per brief): cadence changes and severed-limb/gore assets beyond the P279 impact flecks, which are preserved.
- No combat-simulation change, no merge, PR, release or `main` change. Pose IDs/order (24 combat, 8 approach, 8 retreat, 6 impact), grips, pivots and foot anchors are preserved.

## Implementation

- Slimmer bodies (`scripts/pixel_template_renderer.gd`): base physique profiles lose 1 px of torsoWidth/waistWidth/shoulderSpan (lean 8/5/13, athletic 10/7/16, stocky 11/9/18, heavy 12/10/20 before school offsets); `PHYSIQUE_SILHOUETTE_FLOORS` drop one step (lean 7/6/3/13/3, athletic 9/7/4/15/4, stocky 10/8/5/17/5, heavy 11/9/6/19/6 for torso/waist/arm/shoulder/leg); rendered clamps follow (torso 5..11, waist 4..10, leg 3..7, shoulder floor 6). The lean/athletic/stocky/heavy rendered progression (strict waist, 2 px lean-athletic torso/shoulder steps, 1 px steps elsewhere) was re-simulated for all sixteen schools before editing and is re-guarded by the updated P277 readability contracts in Node and native tests.
- Smaller head: the face crown row is removed and the face is stamped one pixel lower (chin/jaw anchoring unchanged), and the helmet stamp drops its top row (height 7 to 6 at body_y+1). Plume/eye/accent offsets relative to `head_y` are unchanged, so school head identity is preserved.
- Wider-reading arena (`scripts/arena_stage.gd`): display scales drop one integer step (solo 6.0 to 5.0, 3v3 5.0 to 4.0, 5v5 3.0 to 2.0; default 4.0 to 3.0) and the lane-depth enlargement threshold follows the 3v3 scale (4.0). Arena floor geometry is unchanged; fighters simply occupy less of it.
- Weapon-arm guard robustness: during this pass the pugilist cestus-wrap guard became invisible after silhouette fitting (its band rows were dropped by the vertical fit resample once the head top moved). The weapon-arm guard is now drawn after `_fit_silhouette`, remapping elbow/wrist through the same fit formula, so the band survives at any seed; the native guard test caught this and passes again (4 differing pixels on the pugilist fixture).
- Updated contracts, each explained here: P277 floors/clamps and Laquearius rendered expectations in `native-physique-arena-readability` (new lean 5/4/2/6/3, athletic 7/5/3/8/4, stocky 8/6/4/10/5, heavy 9/7/5/12/6), base-profile strings in `native-physique-profiles`, rendered clamp lines in `native-side-profile-art`, arena scale lines/messages in `native-arena-surface-detail`, `native-team-arena-capture`, `native-team-separation` and the native suite (5v5 2x, 3v3 4x, 1v1 5x), plus new `native-slimmer-proportions` contract. No other test intent was removed.

## Local verification — owner Windows PC, Godot 4.7.2, GTX 1080 (`gl_compatibility`)

- Simulation before editing: new floors/bases keep the rendered progression in all sixteen schools (no collapsed lean/athletic or athletic/stocky steps).
- Node relevant contracts: 47/47 pass after updates (physique readability/profiles/silhouettes, side-profile, arena surface, team capture/separation, head identity, locomotion transfer, impact gore). Full `node --test` result is recorded in the final report for this checkpoint.
- `godot_native_test.gd`: first run failed only the expected old-contract items (rendered clamp expectations in the P277 guard, old arena scales, and the pugilist forearm guard described above); after updating those contracts and the post-fit guard draw, exit 0, `GODOT TESTS PASSED`.
- Atlas export exit 0. New hashes (all atlases move with the slimmer bodies/head): physique `01783505ab8a028d09e54a1f57f340587c775efb0fcbb4ef8d2d694e1c89da5d` (was `ed714265...`), weapon attack `04a1c87e816ce48a7dc0aa3330556fe0993f5cfff1fa10988d76b12c81a2ef46`, school recovery `da9e18374ccec330d167ecfde751633119d27468dd0adb4ee6ac8bc471547777`, locomotion `31049116af718355830df89bb1e154cd812fcef01c0ca046953ae61abdf45892`, impact `41b3c0daec1d0000c51d75179ebaed662b7d35340f43af31fea75a3105eb8ec9`.
- Before/after sheets at 1x/2x/4x (Laquearius and Murmillo, frame 0) inspected: after bodies are visibly slimmer (Laquearius opaque pixels 276/318/335/363 to 265/294/319/346; Murmillo 322/367/376/391 to 318/360/370/389) with school identity, grips and equipment intact.
- Arena captures exit 0 on the GTX 1080; 1v1/3v3/5v5 after-stills inspected against the saved P279 before-stills: fighters read one step smaller in the same arena frame (5v5 especially), foot contact and shadows intact, no clipping or grip regression. Before/after capture files are delivered with the task report.
- Not run: exact-head P280 CI (pending at this checkpoint), human manual playthrough, local Allegro/desktop exports (hosted CI covers them), frame-by-frame playback review, and sustained frame-budget re-profiling (display-scale reduction cannot increase load; the P277 GTX profile remains the performance evidence).

## Checkpoint state

- Renderer, arena scales, tests and handoff are committed on `opencode/p280-slimmer-proportions` and pushed for exact-head CI.
- Exact-head Game CI and Godot Native CI for P280 were not yet available at this checkpoint; record their results in the next append-only update.
- Before/after arena captures (1v1, 3v3, 5v5) are handed back as files with the task result for the owner to view.

## Next actions

1. Observe exact-head Game CI and Godot Native CI for this branch; fix any contract or native regression before claiming CI verification.
2. Owner review of the delivered before/after captures, especially 5v5 readability at the new 2x scale.
3. Integrate the P278/P279/P280 stack only after exact-head CI passes for each branch and the owner approves the proportion change; do not merge or touch `main` from these isolated branches.


## Exact-head CI recorded — 2026-12-30

- Verified code head: `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38` on `opencode/p280-slimmer-proportions`.
- Exact-head Game CI [52824785126](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52824785126) completed successfully.
- Exact-head Godot Native CI [52824785174](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52824785174) completed successfully, including the updated slimming contracts and native guards.
- This documentation-only recording commit does not retrigger CI (Markdown paths are excluded/ignored by both workflows); the verified code head above is unchanged.
- Before/after arena captures (1v1, 3v3, 5v5) were handed back as files with the task result.
- No PR, merge, release or `main` change. P280 remains isolated pending the integration decision.
