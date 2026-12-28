# P276 — full-track physique pose readability

Date: 2026-12-28  
Repository: `franfische-spec/sands-gladiatus`  
Branch: `chatgpt/p276-physique-pose-readability`

## Base and scope

- P272 source HEAD: `fa502b80c3953c93ecc68b93c3de5eb07bb431ed` (retained in P274 ancestry).
- P273 source HEAD: `4a3dd362afac1e722f02c8ef18454d7b29205c15` (school identity lineage).
- Base P275 HEAD: `7657b7820fa8d45bd865b37a6135bcb6b4c98130`; P275 remains unchanged. This checkpoint covers all sixteen schools and all four physique classes: lean, athletic, stocky and heavy.
- P274 remains `7c2d3c0b811485c2c972f25163075b6f7556b2a6`; `main` remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.
- This isolated follow-up addresses the only measured below-threshold cases in P275's exported physique atlas: Laquearius lean versus athletic at source poses 5 and 15 (76 and 77 changed body-region pixels).

## Implementation

- Add a restrained, Laquearius-only rib-profile shading distinction: the lean form keeps a darker rear oblique, while athletic has a brighter diagonal rib plane.
- No geometry, joints, equipment layers, weapon-hand/grip coordinates, foot baseline, combat contacts or source pose IDs are changed.
- Extend the native renderer contract to compare all six physique pairs for every school across all 24 approved source pose frames; each comparison must differ by at least 80 pixels in the body region.
- Full-track acceptance explicitly covers all 24 pose frames for each of all sixteen schools and all six physique pairs.
- The minimum acceptance gate is 80 body-region pixels per physique-pair comparison.
- Add a Node source contract guarding the all-pose matrix and include this branch in exact-head Game CI and Godot Native CI.

## Verification state

- Exact-head Game CI: pending.
- Exact-head Godot Native CI: pending.
- The P275 Windows and Ubuntu Game CI runs passed 822/822; P275 Godot Native CI passed import/parse, native pixel contracts, boot, native gameplay tests, atlas/Allegro validation and Windows/Linux desktop exports. P276 must re-run the full suites at its own code SHA.
- GTX 1080 visual review remains pending; hosted CI screenshots are not a substitute for an owner-machine playthrough.
- No PR, merge, release or `main` changes.

## Acceptance criteria

1. All 16 schools × 24 pose frames × 6 physique pairs meet the 80-pixel body-region distinction threshold.
2. Godot Native import/parse, boot and full native suite pass.
3. Game CI passes on Ubuntu and Windows.
4. The 32×40 grid, all 24 source pose IDs, weapon grip/contact anchors and planted foot baseline remain unchanged.
5. P274 and `main` remain untouched.
