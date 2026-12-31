# P281 — lethal-hit violence and living arena

Date: 2026-12-30
Repository: `franfische-spec/sands-gladiatus`
Branch: `opencode/p281-lethal-gore-effects`
Base: P280 branch tip `a963103d0ff7956e728522390ecd6079c170a671` (verified P280 code `b24d31b6d0cc4827fd32d6e1b443a1797a1e2f38`)

## Scope (owner priority change, 2026-12-30)

- After reviewing the current look, the owner asked to stop 1 px tweaks and make an obvious visible jump, in this order: (1) living arena, (2) impactful hits, (3) severed limbs and guts, (4) zoom back in if fighters became illegible. This pass delivers 1 + 2 fully, point 3 as the P279/P281 impact presentation, and point 4 by restoring the pre-P280 display scales.
- Presentation only: no combat rules, results or cadence changes. Isolated branch on P280; no merge, PR, release or `main` change. Pose IDs/order, grips, pivots and P280 slim proportions/head are preserved across all sixteen schools.

## Implementation

- Living arena (`scripts/arena_crowd_overlay.gd`, `scripts/arena_stage.gd`): crowd spectators are larger (4 px bodies, 3 px heads) so the stands read at arena distance; torches grow from 2 small flames to 4 larger flickering flames with layered warm glow; the sun gains a stronger halo; sand contrast rises (rake bands/lines, scuffs, patches and 360 grain points strengthened); a warm light strip and soft shadow sit under the far wall and corner vignettes darken the frame edges. Contact shadows are larger/darker.
- Impact hits: heavy/critical impacts now trigger camera shake (decaying arena offset) and a warm impact flash wash, plus a dedicated directional blood jet (8-12 large dark/bright red particles, gravity-fed) on top of the existing sparks; persistent ground stains grow on criticals (radius 26 ground / 15 impact). Light hits are unchanged, and reduced-motion still suppresses effects entirely via the existing `_spawn_impact_at` guard.
- Severed/gore presentation (P279 hook, escalated): impact frames draw a larger deterministic spray (7 flecks on hit frames, 5 on stagger, 3 on knockdown, existing blood palette, post-fit) and fall frames (4-5) also drop a severed forearm on the ground beside the fighter (skin/forearm pixels with a red cut end). A fuller limb-severing animation (limb disappearing from the body in later frames) is NOT included; the detached forearm and spray are the visible violence step in this pass.
- Camera legibility: display scales restored to solo 6x, 3v3 5x, 5v5 3x (default 4x, enlargement threshold 5.0), reversing only the P280 scale step; slim bodies and the smaller head from P280 stay. Scale contracts in Node/native tests were updated back with this rationale.

## Local verification — owner Windows PC, Godot 4.7.2, GTX 1080 (`gl_compatibility`)

- `godot_native_test.gd`: exit 0, `GODOT TESTS PASSED`, after restoring the scale expectations (6x/5x/3x) in the suite.
- Node relevant contracts (gore flecks, slimmer proportions, side-profile, team capture/separation, arena surface): pass after updating grain/scuff/scale expectations. Full `node --test` result is recorded in the final report for this checkpoint.
- Atlas export exit 0: impact atlas `55b8cca61ab06dbcda9504e34c8b2e82f1e8d499c1fc540665efa1b42d8e97be` (was P280 `41b3c0da...`); gore delta versus the P280 baseline is uniform +2 pixels on hit/stagger frames and +1 on knockdown across all 96 cells. Physique `01783505...`, weapon attack `04a1c87e...`, school recovery `da9e1837...` and locomotion `31049116...` hashes are unchanged from P280.
- Arena captures exit 0 on the GTX 1080; after-stills inspected against the saved P280 before-stills: torches and crowd read clearly, sand/wall contrast is warmer, fighters are legible again at 6x/5x/3x, and the staggered fighter carries visible torso gore. Before/after capture files and GIFs (arena lethal-hit sequence and retiarius impact sequence) are handed back with the task result.
- Not run: exact-head P281 CI (pending at this checkpoint), human manual playthrough, local Allegro/desktop exports (hosted CI covers them), frame-by-frame playback review, and sustained frame-budget re-profiling.

## Checkpoint state

- Arena, hit-juice and gore changes are committed on `opencode/p281-lethal-gore-effects` and pushed for exact-head CI.
- Exact-head Game CI and Godot Native CI for P281 were not yet available at this checkpoint; record their results in the next append-only update.

## Next actions

1. Observe exact-head Game CI and Godot Native CI for this branch; fix any regression before claiming CI verification.
2. Owner review of the delivered arena captures and lethal-hit GIFs; decide whether fuller severed-limb animation (limb loss on the body) is wanted as a follow-up.
3. Integrate the P278/P279/P280/P281 stack only after exact-head CI passes per branch and the owner approves; do not merge or touch `main` from these isolated branches.


## Exact-head CI recorded — 2026-12-31

- Verified code head: `c8ede53ec853878b99ea4facea22e1fd0450ca7a` on `opencode/p281-lethal-gore-effects`.
- Exact-head Game CI [52829507971](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52829507971) completed successfully.
- Exact-head Godot Native CI [52829507640](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52829507640) completed successfully, including the living-arena, hit-juice and gore contracts.
- This documentation-only recording commit does not retrigger CI (Markdown paths are excluded/ignored by both workflows); the verified code head above is unchanged.
- Before/after arena captures and lethal-hit GIFs were presented to the owner in chat after the Prometheor task lease expired during a server restart; the follow-up queue entry was never delivered. No PR, merge, release or `main` change. P281 remains isolated pending the integration decision.
