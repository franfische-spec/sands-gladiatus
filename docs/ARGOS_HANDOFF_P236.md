# P236 — Gladiator art review and CI continuity hardening

**Date:** 2026-12-15 (Argentina)  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p235-gladiator-design-pass`  
**P235 baseline:** `f44c7d13069377219ffa75c54827d75e8c4c9834`

## Scope and project boundaries

This checkpoint continues the owner's request to resume gladiator visual work after pausing P234 Arena/performance work. It does not change combat rules, runtime, Arena-stage code, `main`, release state or publishing state. There is no PR or merge.

## Art review — verified result

- Inspected the P235 native Godot production, physique, locomotion, impact and silhouette atlases (artifact `16917958668`) and native 3v3 capture/sequence (artifact `16917659125`).
- The 32×40 pixel edges and sixteen school silhouettes remain crisp/distinct in the atlas. In the 3v3 scene, fighter anatomy details are much less legible at normal arena scale than in enlarged atlas review. Improving that presentation would require a separate, evidence-led art/staging task; Arena code was deliberately left untouched.
- Tested a proposed extra pelvis draw in the bare-torso branch, then compared the output atlas from the exact CI tree that contained it against P235. The full 768×2560 physique-review atlas was pixel-identical (SHA-256 `8b2a24faaa1f4fded59b192e7ba9fb08809aa0838254df477fe69a9dc757ccdd` for both). The proposed call therefore produced no rendered change and was removed, along with its no-op static test. **No P236 renderer/art change is claimed.**
- The retained P235 renderer still contains its existing shoulders, pelvis, knee/shin planes and four-physique comparisons. The next visual art change must be driven by a measurable improvement in a new rendered capture, not by a redundant drawing call.

## Retained test/continuity hardening

- `tests/editor-agent-integrations.test.cjs` now discovers the newest numbered handoff supplement from the current `ROADMAP.md` link and loads that file, rather than hard-coding P234. This keeps the mandatory bootstrap test aligned as the checkpoint advances.
- `tests/native-physique-profiles.test.cjs` normalizes CRLF to LF before source-pattern checks, preventing Windows checkout line endings from causing a false negative.
- Removed the unproductive bare-torso renderer call and corresponding static assertion after pixel comparison proved the call had no visible effect.

## Verification

- Earlier exact-head Game CI `49626106692`: **704/704 tests passed on Ubuntu and 704/704 on Windows**.
- Earlier exact-head Godot Native CI `49626106663`: **46 successful workflow steps, zero failures**. Godot 4.7.2 import/parse/boot, native renderer/gameplay suites, Allegro validation, atlas exports, Arena/Ludus/UI captures, 1v1/3v3/5v5 benchmark and Windows/Linux desktop exports passed. This run contained the now-removed no-op call, so it is historical pipeline evidence, not the final verification of the cleaned tree.
- Cleaned-tree verification is running on exact commit `212e735a01b3404722587bd355f060c718cc048d`: Game CI `49627655621`, Godot Native CI `49627655334`. Record their final outcomes before closing this checkpoint.
- CI-rendered software output is not a manual playthrough on the owner's PC/GPU and is not a target-hardware 60 FPS sign-off.

## Coordination and owner-side blockers

- The Prometheor plugin returned `not_authorized`; the agent list and Prometheor journal could not be read, and no delegation was made. Work continued directly against the remote GitHub repository using the connected GitHub integration.
- No live Ziva/GDAI editor companion or owner-PC input was available in this session. Manual 1v1/3v3 visual review on the owner's target PC/GPU remains open.
- No local PC work, install, paid generation or credit use was performed.

## Next 1–3 actions

1. Fetch the final exact-head outcomes for Game CI `49627655621` and Godot Native CI `49627655334`; repair any failing contract on this same branch.
2. Perform the outstanding normal-scale 1v1/3v3 review on the owner's PC/GPU. Keep Arena-stage changes separate and only make a renderer/staging change if a new capture demonstrates a measurable issue.
3. Keep the visual identity task open: the atlas-level anatomy pass is an incremental foundation, not final art approval.

**Boundary:** stay on `chatgpt/p235-gladiator-design-pass`; do not modify `main`, `scripts/arena_stage.gd`, PR/merge/release state, or publish.
