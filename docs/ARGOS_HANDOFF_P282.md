# P282 — severed forearm and gut wound visibility

Date: 2026-12-31
Repository: `franfische-spec/sands-gladiatus`
Branch: `opencode/p282-severed-gore-visibility`
Base: P281 branch tip `2498ff687bb6538885cbb1cbdeea29fa79763a25` (verified P281 code `c8ede53ec853878b99ea4facea22e1fd0450ca7a`)

## Scope

- Closes the violence item left open by P281 without redoing it: P281 (living arena, hit juice, impact spray, first severed-forearm pixels, exact-head CI green on both workflows) was audited as committed and pushed before any edit here.
- This pass makes the severed limb and guts actually visible in combat presentation: a larger severed forearm on the ground beside the fallen fighter and an exposed gut wound cluster at the waist on fall frames. Presentation only: no combat rules, results or cadence changes; no pose-ID, grip, pivot or silhouette changes across all sixteen schools.
- No merge, PR, release or `main` change.

## Implementation

- `scripts/pixel_template_renderer.gd`, post-fit gore block only: on fall frames (impact indices 4-5) the severed forearm grows from 4 to 6 pixels (K/s/m/m/s/K with a two-pixel red cut end) anchored left of the fitted torso centre at ground level, and a gut wound cluster (skin/flesh pixels with red accents) is drawn at the waist. Hit/stagger spray counts from P281 are unchanged.
- Updated contracts: `native-impact-gore-flecks` now asserts the larger severed segment, its ground anchor and the gut cluster pixels; the native retiarius guard already covers the gore delta and passes with the stronger fall frames.
- Honest limitation: the severed forearm is a ground prop beside the body, not a limb removed from the sprite. Full limb-loss animation (the fighter's own arm disappearing in later frames) remains a possible follow-up if the owner wants it after reviewing the captures.

## Local verification — owner Windows PC, Godot 4.7.2, GTX 1080 (`gl_compatibility`)

- `godot_native_test.gd`: exit 0, `GODOT TESTS PASSED`.
- Node relevant contracts (impact gore, slimmer proportions, locomotion transfer): pass. Full `node --test` result is recorded in the final report for this checkpoint.
- Atlas export exit 0: impact atlas `02ef7de6b1619b9be93aa2a6e6f0941fef021ea79461390f509e0f60775abe6e` (was P281 `55b8cca6...`); gore-colour delta versus P281 is uniform +1 pixel on fall frames 4-5 across all 96 cells (hit/stagger spray unchanged), plus the skin/K severed-forearm and gut pixels that the gore count does not measure. Physique `01783505...`, weapon attack `04a1c87e...`, school recovery `da9e1837...` and locomotion `31049116...` hashes are unchanged from P280/P281.
- Arena captures exit 0 on the GTX 1080; after-stills and the 1v1 fighter crop inspected (torso gore visible in stagger), and before/after impact sheets at 4x inspected (severed forearm and gut cluster visible on retiarius fall frames). Arena lethal-hit and sprite lethal-hit GIFs are handed back as files with the task result.
- Not run: exact-head P282 CI (pending at this checkpoint), human manual playthrough, local Allegro/desktop exports (hosted CI covers them), frame-by-frame playback review, sustained re-profiling.

## Checkpoint state

- Gore visibility changes are committed on `opencode/p282-severed-gore-visibility` and pushed for exact-head CI.
- Exact-head Game CI and Godot Native CI for P282 were not yet available at this checkpoint; record their results in the next append-only update.

## Next actions

1. Observe exact-head Game CI and Godot Native CI for this branch; fix any regression before claiming CI verification.
2. Owner review of the delivered captures and GIFs; decide whether full limb-loss-on-body animation is wanted next.
3. Integrate the P278-P282 stack only after exact-head CI passes per branch and the owner approves; do not merge or touch `main` from these isolated branches.


## Exact-head CI recorded — 2026-12-31

- Verified code head: `dfe8453e7b702633ab0dad0370625e98539e9347` on `opencode/p282-severed-gore-visibility`.
- Exact-head Game CI [52956430470](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52956430470) completed successfully.
- Exact-head Godot Native CI [52956430469](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52956430469) completed successfully, including the severed-forearm and gut-wound guards.
- This documentation-only recording commit does not retrigger CI (Markdown paths are excluded/ignored by both workflows); the verified code head above is unchanged.
- Before/after impact sheets, arena captures and lethal-hit GIFs were handed back as files with the task result.
- No PR, merge, release or `main` change. P282 remains isolated pending the integration decision.
