# P274 — sequential P271→P272→P273 integration

Date: 2026-12-28  
Repository: `franfische-spec/sands-gladiatus`  
Branch: `chatgpt/p274-p271-p272-p273-integration`

This checkpoint records that P271, P272 and P273 were verified sequentially, then integrated on a branch isolated from `main`. It also brings together the accepted GTX 1080 visual review and the exact-head test evidence from both source branches.

## Integration plan and ancestry

- Base: P271 `625fce2eec082d154a0b47a7fa3a422372b6ebfa` (`opencode/p271-status-plate-connectors`).
- First integration commit: P272 combat-impact feedback `3788f73e811fad2418a417876a7f24f3f6a65756`, parented directly to P271.
- Second integration commit: layers the approved P273 body-model pass over P272 as a merge commit whose first parent is the P272 integration commit and whose second parent is P273 source HEAD `4a3dd362afac1e722f02c8ef18454d7b29205c15`.
- P272 source HEAD: `fa502b80c3953c93ecc68b93c3de5eb07bb431ed`; exact-head Game CI `52300385589` and Godot Native CI `52300385581` succeeded. OpenCode independently verified the P272 code HEAD on the GTX 1080: Node 816/816, import/boot/native PASS, stagger sequence `[41,41,43,44,13,15]`, Stage 2 4/4 and frame-budget PASS.
- P273 source HEAD: `4a3dd362afac1e722f02c8ef18454d7b29205c15`; exact-head Game CI `52298993992` and Godot Native CI `52298994031` succeeded. OpenCode visually approved all sixteen school identities at 1×/4×/8×, exported the 12 atlas sheets, and verified 1v1/3v3/5v5 captures on the GTX 1080. The subtle physique-to-physique differences remain a non-blocking art follow-up.

## What is consolidated

- P271: two-pass arena status-plate connectors and the nearest-clear-row native regression.
- P272: sprite-only hitstop, clean-hit flash, active-contact smear, foreground ballistic damage labels, hitstop tests, and hitstop-aware stagger review sampling.
- P273: sixteen authored school body-model profiles consumed by the native 32×40 renderer, plus native rendered-image checks and the four-physique atlas review.
- Resolved the parallel-branch collision by keeping one current Latest pointer (P274), preserving P271/P272/P273 supplements as historical, and updating the five roadmap-pointer tests plus the editor-agent integration contract.
- CI triggers on the integration branch run both the P272 impact contract and P273 anatomy-profile contract. The native Godot test combines both runtime regressions.

## Verification state

- Source-branch CI and visual evidence are recorded above; they are not a substitute for testing this combined tree.
- Exact-head Game CI, Godot Native CI, full Node suite, native rendered tests, Atlas/Allegro, team captures and integrated GTX 1080 smoke review are pending on the P274 SHA.
- Keep this integration branch isolated. No PR, merge to `main`, release or desktop publication is part of this checkpoint.

## Next steps

1. Run exact-head Game CI and Godot Native CI on the final P274 commit.
2. Send the final full SHA to OpenCode on the GTX 1080 for an independent integrated-head check; do not ask it to edit the branch.
3. If clean, leave P274 ready for the owner's integration decision; keep the physique subtlety noted for a later targeted art pass.

