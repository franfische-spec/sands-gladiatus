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

## Final verification — 2026-12-28

Exact integrated code SHA: `ff7b8dafcc7e11ec2af4f91d2bcd12fa47069a68`.

**Verification status: completed and accepted.** OpenCode's independent report was submitted through Prometheor (task `e91d1015-b6c0-4dc2-a200-2d10134c7da3`) and accepted/`verified`; this section records the measured results, SHAs and CI run IDs from that report.

### Remote CI

- [Game CI run 52305394357](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52305394357): **success**, Node **820/820** on Ubuntu and Windows.
- [Godot Native CI run 52305394363](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52305394363): **success**. Import/parse, pixel contracts, boot, combined Godot native tests, Stage 2, Arena overlay, progression/equipment/injury/Beast Hunt, 33,600-match single-beast audit, sling audit, beast screenshots, Ludus/UI screenshots, 12 atlas sheets + Allegro validation, Arena 1v1/3v3/5v5 captures, sustained frame-budget profile and Windows/Linux desktop exports all passed.
- CI artefacts: atlas `18055900062`; Arena frame budget `18055695645`; 1v1 `18054792674`; 3v3 `18055405739`; 5v5 `18054837491`; Stage 2 contact `18052719618`; desktop builds `18054254025`.

### Independent GTX 1080 review (OpenCode; no edits)

- Confirmed remote HEAD with `git ls-remote`; import/boot, `godot_native_test.gd`, `stage2_contact_native_test.gd`, `arena_status_overlay_native_test.gd`, full Node `820/820`, atlas export, team capture, Stage 2 capture and frame-budget commands all exited 0.
- Team captures: 1v1 stagger `[41,41,43,44,13,15]`; 3v3 = 140 frames / 18 impacts / 3:3 survivors; 5v5 = 180 frames / 36 impacts / 3:4 survivors.
- Stage 2: 4/4; exact contact times 280/300 ms, defender transition `guardia → herido`.
- Frame-budget (GTX 1080): all 1v1/3v3/5v5 scenarios passed. Second window had zero frames above 16.67 ms in all three sizes. First-window startup spikes were 138.06 ms (1v1), 145.98 ms (3v3) and 130.53 ms (5v5); p95 stayed 16.67 ms. First-window over-budget counts were 3/287, 5/292 and 3/293 respectively.
- Integrated visual review confirmed the P272 and P273 features coexist: white silhouette flash appeared only on the clean-hit cell (9,643 near-white pixels there; zero in subsequent cells), damage values remained visible (3v3: 11/12; 5v5: 10/13), contact smear present, status plates/connectors separated, feet grounded on contact shadows, and no detached limbs. Spartan's gold crest/body remained readable in 3v3.
- No-regression hashes: production atlas `bba373e93b9fc446a770f62c15157d4c19ab05f0170efd4f9d39e82e2ff6f3e2` and physique atlas `fe540c371c1fab279be28e127ad04340edba446c8f94d31abe31621b0c87b972` match P273; Stage 2 review JSON `1447f0539db25db39a7e6806a2f3db5415f52af51d539f88ef4c74482a1d4903` matches P272.
- P274 artefact SHA-256: `arena-combat-review-3v3.png` `90f9c14b7eebf320cf57ae49207a4af4b8321dda350d05c16a9e176964b0c28f`; `arena-combat-review-5v5.png` `036ac15dee42bc52a12f9eecd7d6fbd5a22e29d234c639b34db3d85c59b7c00e`; `arena-combat-sequence-review-1v1.png` `7d7ba556b809b53117d59c6b2cd6e8146771385b150f69591914b9b3e50be41d`; `stage2-contact-review/stage2-contact-thraex-estocada-contact.png` `7c7ba65e95051434b6f4570f68deb8edd6acab30749ce913f2ac65d060f08df2`.
- Local Allegro execution was **not run** on the owner's Windows PC because no CMake/compiler/Allegro headers or WSL distro were available (the attempted command returned exit 1 and is not counted as PASS). Allegro bitmap/alpha validation did pass in the exact-head Godot Native CI above.

### Integration status

P271→P272→P273 source ancestry is preserved; P274 is the single Latest handoff. P271/P272/P273 source branches remain unchanged. No PR, merge, release or `main` changes.

