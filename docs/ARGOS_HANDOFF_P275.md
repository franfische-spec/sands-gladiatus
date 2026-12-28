# P275 — four-physique gladiator silhouette readability

Date: 2026-12-28  
Repository: `franfische-spec/sands-gladiatus`  
Branch: `chatgpt/p275-physique-readability-pass`

## Prior integration and visual-review lineage

- P272 source HEAD: `fa502b80c3953c93ecc68b93c3de5eb07bb431ed` (verified in P274 integration; source handoff: `docs/ARGOS_HANDOFF_P272.md`).
- P273 source HEAD: `4a3dd362afac1e722f02c8ef18454d7b29205c15` (visual atlas review accepted on the GTX 1080; source handoff: `docs/ARGOS_HANDOFF_P273.md`).
- P274 integrated baseline: `ff7b8dafcc7e11ec2af4f91d2bcd12fa47069a68`; its exact-head CI and independent GTX 1080 visual review passed before this physique-readability change.
- GTX 1080 visual review for P275 itself is pending; it must verify the four physique silhouettes at 1×/4×/8× and Arena 1v1/3v3/5v5 before P275 can be approved.


## Objective

P273 visually approved all sixteen schools but identified a residual art issue: the differences among lean, athletic, stocky and heavy physiques within the same school were subtle at the native 32×40 scale. P275 makes those four build profiles easier to read without weakening school identity.

## Implementation

- Widened the allowed native silhouette range for torso, waist, shoulders, arms and leg planes while retaining the 32×40 integer-pixel compositor.
- The four canonical profiles now have visibly different proportions: lean = narrower torso/hip and longer legs; athletic = balanced definition; stocky = compact torso with broader hips; heavy = strongest shoulder/torso/arm mass and shorter legs.
- Added discrete whole-pixel physique accents to shoulder masses, pelvis/hip bridge, torso contours, knee and shin planes. School-specific anatomy is still authored independently through `schoolBodyProfiles`.
- Passed normalized `physiqueId` into anatomy helpers; preserved armor/equipment layering, weapon hand and grip anchors, foot baseline, contact points and all 24 approved pose IDs.
- Strengthened native image regressions: each school must retain at least 80 different body-region pixels between every physique pair (up from 8); exported-atlas measurements show a minimum observed pairwise difference of 96 pixels across the sixteen schools, and the base profile metrics must order shoulder span and hip width from lean to heavy while leg length decreases.

## Verification state

- Exact-head Game CI and Godot Native CI are pending; the independent GTX 1080 visual review is also pending.
- The target-PC review must inspect the full 16-school × 4-physique atlas at 1×/4×/8×, plus 1v1/3v3/5v5 captures. Particular care: equipment shouldn't hide the new physique shapes; heavy builds shouldn't collide with the weapon hand; the feet and grip/contact anchors must remain fixed.
- The prior P274 integration is the verified base: Node 820/820, Game/Godot Native CI success and OpenCode GTX1080 review. P275 does not rewrite P274.
- No PR, merge to `main`, release, gameplay-balance or save-schema changes.

## Next

1. Run exact-head Game CI and Godot Native CI.
2. Send the resulting SHA to OpenCode executor `d0905700-b992-46f4-99d4-57ae5d18ba89` for an independent GTX 1080 review.
3. If any physique distinction remains occluded by school equipment, adjust only its silhouette/material cue without moving feet, grips or source-frame IDs.
