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

## Final verification — 2026-12-28

**Verified code SHA:** `53e0b4f8f530773c0519f559c33b3511120b0c23`.

- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283502) passed on Ubuntu and Windows: **824/824 tests on each platform**, zero failures.
- Exact-head [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478) completed successfully: all 58 required steps passed, zero failed; one optional diagnostics upload was skipped. Import/parse, boot, pixel/material contracts, full native suite, Stage 2, beast audits, Ludus/progression/relationships, atlas export and Allegro validation, screenshots, sustained Arena profile, and Windows/Linux desktop builds all passed.
- The rendered-image matrix passed for all **16 schools × 24 pose frames × 6 physique pairs**: every comparison meets the minimum **80 changed body-region pixels**. This includes the Laquearius lean/athletic pair that was below threshold in P275's source poses 5 and 15.
- The exported [Godot pixel-atlas artifact](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478/artifacts/18066237551) contains the physique review atlas (`768×2560` px), plus the production and other review atlases. The [Arena frame-budget diagnostics](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478/artifacts/18065324356), [desktop builds](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478/artifacts/18066197721), [1v1](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478/artifacts/18067575594), [3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478/artifacts/18067391332) and [5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/52334283478/artifacts/18067575602) review captures were uploaded.

### Performance qualification

The hosted Linux runner used Godot 4.7.2 with Mesa **llvmpipe software rendering**, not a physical GPU. All 1v1/3v3/5v5 windows reported p95 **16.67 ms**. Warm window 2 had zero over-budget frames for 1v1 and 3v3; 5v5 had two frames above 16.67 ms (maximum 18.06 ms). The first measurement windows contained startup spikes of 142.51–145.07 ms. This is useful CI evidence, not certification of the owner's GTX 1080.

### Non-blocking runner diagnostics

- The headless Linux runner has no ALSA default PCM device. Godot logged `ERR_CANT_OPEN` and explicitly fell back to the dummy audio driver; audio playback is therefore not validated by this run.
- The Combat Proficiency native test printed its PASS marker but Godot logged four ObjectDB instances and one resource still in use at process exit. The job remained successful. Track this as a separate test-cleanup follow-up; it did not fail the P276 verification.

## Verification state

- Code and required CI verification: **complete** on `53e0b4f8f530773c0519f559c33b3511120b0c23`.
- GTX 1080 visual review remains pending; manual normal-scale visual and performance review on the owner's GTX 1080 is still outstanding. Hosted llvmpipe screenshots and timing are not a substitute for the owner-machine playthrough.
- P276 remains isolated on `chatgpt/p276-physique-pose-readability`. No PR, merge, release or `main` changes.

## Acceptance criteria

1. **Passed:** all 16 schools × 24 pose frames × 6 physique pairs meet the 80-pixel body-region distinction threshold.
2. **Passed:** Godot Native import/parse, boot and full native suite.
3. **Passed:** Game CI on Ubuntu and Windows (824/824 each).
4. **Passed:** the 32×40 grid, all 24 source pose IDs, weapon grip/contact anchors and planted foot baseline remain unchanged.
5. **Passed:** P274, P275 and `main` remain untouched.
6. **Pending owner-side gate:** normal-scale GTX 1080 visual/performance review.
