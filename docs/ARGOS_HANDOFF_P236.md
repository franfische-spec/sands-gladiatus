# P236 — Bare-torso pelvis bridge integration

**Date:** 2026-12-15 (Argentina)  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**Parent visual checkpoint:** P235, branch HEAD `f44c7d13069377219ffa75c54827d75e8c4c9834`

## Scope

A narrow native-renderer correction found during the P235 art review. This does not reopen P234 Arena performance work, alter combat rules, change production runtime, modify `main`, create a PR, or merge/publish anything.

## Review evidence and finding

- Downloaded and inspected the P235 Godot-rendered 32×40 production, physique, locomotion, impact and silhouette review atlases (workflow artifact `16917958668`).
- Inspected enlarged body comparisons and the native 3v3 review image/sequence (workflow artifact `16917659125`). Pixel edges remained crisp. The additional shoulder/hip anatomy was more legible in enlarged atlas review than in the full arena capture where the fighters are much smaller; arena framing is deliberately outside this renderer-only patch.
- Source inspection found that `_draw_profile_pelvis` was called only from the clothed/tunic branch. Bare-torso schools, especially Pugilist (whose kit uses `armor: none`), drew their abdominal finish but skipped the pelvis bridge, leaving the P235 waist-to-thigh correction incomplete for that body path.

## Change

- `scripts/pixel_template_renderer.gd`: draw the same material-aware pelvis wedge immediately after the bare-torso finish, using the existing waist anchor and 32×40 pixel geometry.
- `tests/native-physique-profiles.test.cjs`: add a regression contract isolating the bare-torso production branch and requiring the pelvis bridge after the abdominal finish.
- Existing clothed-body path, physique values, school offsets, armor/equipment layers, sprite data, atlas indices, combat and locomotion tracks remain unchanged.

## Verification

- First CI attempt — Game CI **49625470829** and Godot Native CI **49625470796** — exposed two test-contract issues, not a Godot parse failure: the bootstrap contract still hard-coded P234 after the roadmap advanced to P236, and the new source contract did not normalize CRLF on Windows.
- Fixed the bootstrap test to resolve the newest numbered supplement from the Roadmap link and normalized the renderer source line endings in the art contract.
- Exact-head Game CI **49626106692**: **704/704 tests passed on Ubuntu and 704/704 on Windows**.
- Exact-head Godot Native CI **49626106663**: import/parse passed; the run is still progressing through the native renderer, atlas, captures and desktop-export pipeline. Do not call the patch fully verified until its final result is fetched.
- CI captures are remote software-rendered review evidence, not a manual playthrough on the owner's PC/GPU.

## External blockers and boundaries

- The Prometheor plugin returned `not_authorized` in this session. No agent list or journal could be read and no task was delegated; work continued directly through the authorized GitHub integration.
- No Ziva or GDAI live-editor companion is available in this session. The owner-PC/target-GPU playthrough remains outstanding.
- Do not edit `scripts/arena_stage.gd` or widen arena fighters as part of this renderer-only slice. The 3v3 scale/readability observation should remain a separate review item.
- No PR, merge, release, publication or change to `main`.

## Next 1–3 actions

1. Fetch final statuses and logs for Game CI `49625470829` and Godot Native CI `49625470796`; fix any failures on this same branch.
2. Inspect the new Pugilist/bare-torso atlas output from the passing native run and confirm the hip transition is visible without obscuring the leg overlap.
3. Keep the manual 1v1/3v3 owner-PC review open; only make another art pass from actual normal-scale evidence.
