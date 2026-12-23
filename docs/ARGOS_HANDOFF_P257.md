# P257 — Primary weapon attribute modifiers and matchup parity

**Date:** 2026-12-22  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p257-primary-weapon-modifiers`  
**Base:** P256 exact-head `0d04dc2aaca012ad7b62f5772b126a73f40a5a24`.

## Purpose

P257 closes a discrepancy between the equipment catalogue and native combat preparation. Primary weapons define attribute modifiers (for example, Retiarius' trident and Laquearius' sica grant +1 agility; the crossbow grants +1 strength and -2 agility), but `main.gd::_prepare_combat_fighter()` previously applied only the primary weapon's damage and weapon type. Armour and offhand modifiers already followed a separate preparation loop.

The fix applies only non-damage attributes from the selected primary weapon to the temporary combat actor. The saved roster fighter remains unchanged; damage still follows the existing `weaponDamage` path and Lanista damage bonus. Unknown modifier keys are ignored.

## Implementation

- Added `scripts/combat_equipment_rules.gd` with a pure, non-mutating `apply_primary_weapon_modifiers()` helper and an explicit allow-list of combat attributes.
- Wired the helper into `scripts/main.gd::_prepare_combat_fighter()` after resolving the equipped/default primary weapon and before creating the combat actor.
- Updated `tools/run_native_beast_matchup_audit.gd` to call the same helper, so its starter-weapon fixture follows actual native combat preparation rather than omitting primary weapon attribute modifiers.
- Added native Godot regression cases for trident/sica +1 agility, crossbow +1 strength/-2 agility, hasta +1 reflexes, scissor -1 agility, damage separation, malformed/empty modifiers and source-dictionary immutability.
- Extended the weapon preparation source-contract test and beast matchup audit contract. Added exact P257 push triggers and the dedicated native helper test to Godot Native CI.

## Validation

- Exact-head Game CI [51207865459](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207865459), HEAD `2f389be94f1cfc5f9a9dc3b7014d3a93aa2d932b`: **passed** on Ubuntu and Windows.
- Exact-head Godot Native CI [51207865413](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207865413), same HEAD: **in progress** at the time of this checkpoint. The dedicated native equipment test, full beast matchup matrix, renderer/atlas checks, captures, frame-budget profile and desktop exports have not yet been claimed as passed.
- P255's original 33,600-match report remains the immutable pre-fix baseline. The P257 audit reruns the same 336 cells, 100 paired seeds per cell, Rome region, level-1 school profiles and exclusions with the corrected primary-weapon modifiers. Record any outcome delta only after the exact-head report artifact has been inspected.
- The P256 exact-head Game CI [51207176694](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207176694) passed Ubuntu and Windows. Its exact-head Godot Native run [51207184099](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207184099) was still executing the same 33,600-match audit at last check.

## Boundaries

- No raw class statistics, damage coefficients, beast profiles, save schema, rewards, injury/recovery rules, Arena UI, Stage 2 animation assets or contact timing changed.
- The modifier helper works on a temporary duplicate and does not rewrite campaign roster/save data.
- P252 owner-side normal-scale Windows/Linux visual review and target-GPU performance sign-off remain open.
- P256's Retiarius/Laquearius native feint/signature port remains a separate implementation task; this checkpoint does not implement or rebalance those actions.
- Issue #14's chained three-stage Beast Hunt/recovery/Medicus/ammunition/reward/save lifecycle remains approval-gated and untouched.
- No PR, merge, release or `main` change. No local-PC access.

## Next 1–3 actions

1. Confirm exact-head Godot Native CI, inspect the P257 equipment regression result and review the new school/weather matchup report against the immutable P255 baseline.
2. If green, append the exact final CI/artifact metrics here and mark P257 complete in the Roadmap/Changelog. Fix any exact-head regression before claiming success.
3. Keep P257 isolated; the separate P256 specialist-action and owner-side visual/performance gates remain explicit.

**Boundary:** primary-weapon attribute application and a combat-equivalent diagnostic fixture only; no broad balance tuning or approval-gated Beast Hunt migration.


## Historical P256 verification update — 2026-12-22

The P256 exact-head rerun completed after this P257 checkpoint began: Game CI [51207176694](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207176694) passed Ubuntu/Windows, and Godot Native CI [51207184099](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207184099) passed 54 steps with zero failures (one optional diagnostics upload skipped). The full P256 report is artifact [17609263934](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51207184099/artifacts/17609263934). P256 is therefore complete as a source-level diagnostic; this does not implement its separately gated Retiarius/Laquearius feint/signature actions.


## Exact-head CI progress update — 2026-12-22

- P257 code/test HEAD under validation: `583f33a103010b25dde45775be51cda6e534d6b7`.
- Exact-head Game CI [51208828288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828288): **success**, Ubuntu and Windows both passed all 9 steps.
- Exact-head Godot Native CI [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336): still in progress. The job has passed 24/55 steps, including project import/parse, native boot, Allegro build/bitmap tests, the new primary-weapon modifier test, all native data/save/combat/pixel-renderer tests, Stage 2 checks/captures, Lanista/Doctore/mentorship and weapon proficiency, Arena status overlays, acute injury/save compatibility, native beast setup and stochastic mitigation regression. The 33,600-match school/weather matrix is the active step; no P257 outcome delta is claimed until the report is uploaded and inspected.
- This is a progress checkpoint, not final P257 validation. Keep the branch isolated and do not open or merge a PR.



## P257 matchup results — 2026-12-22

This section supersedes the earlier pending-result wording above.

- Modifier-aware native report artifact: [17611795598](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336/artifacts/17611795598), produced by exact P257 run [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336) on code/test HEAD `583f33a103010b25dde45775be51cda6e534d6b7`.
- JSON identifies itself as `P257-native-single-beast-primary-weapon-modifiers`; `primaryWeaponModifiers` explicitly says that supported non-damage primary-weapon combat attributes are applied exactly once, while weapon damage remains separate.
- All 336 cells and 33,600 bouts completed: 16 schools × 3 beasts × 7 weather states, exactly 100 samples per cell, paired seeds 255000–255099, zero setup failures, zero draws and zero timeouts.
- P257 result: 32,088 wins / 1,512 losses (95.50%), compared with P255's 31,885 / 1,715 (94.90%): net +203 wins and +0.60 percentage points on the same matrix and seed set.
- School-level changes: Retiarius 75.90% → 77.95% (+2.05 pp, +43 wins); Laquearius 83.57% → 86.62% (+3.05 pp, +64 wins). Scissor +1.67 pp, Sagittarius +1.14 pp, Thraex +0.86 pp. Small regressions remain for Dimachaerus (−0.14 pp) and Pugilist (−0.33 pp); this is not a blanket school buff or a reason to normalize all rates.
- JSON SHA-256: `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`. Detailed 16-school weapon/modifier table and P255 comparison are appended to `docs/COMBAT_BALANCE_AUDIT.md`.
- Exact P257 run [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336) completed **55 successful steps, zero failures, one optional diagnostics upload skipped**. It included the full modifier-aware matrix, native renderer tests, captures, frame-budget profile and Windows/Linux exports. Game CI [51208828288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828288) passed all 9 steps on Ubuntu and Windows.
- Added `_test_all_school_default_weapons()` to `tests/combat_equipment_native_test.gd`, checking all 16 catalogue-selected default weapons, their supported positive/negative stat modifiers, damage separation and source-dictionary immutability. Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) also passed all 9 steps on Ubuntu and Windows.
- The Markdown report header was still labelled P255 in the first P257 artifact despite the JSON's correct P257 audit ID. The source generator and its regression assertion were corrected on commits `5693f16febdeecb828c2f76ef727ada7ca20fb4b` and `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`; exact-head CI [51210089106](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210089106) (Game) and [51210089275](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210089275) (Godot Native) were running at the time of this note. The all-school native regression is included in that rerun; do not claim its result until the step is complete.

## Current next actions

1. Verify exact-head Game CI and Godot Native CI for the current branch HEAD; inspect the regenerated Markdown header and all-16-school native regression.
2. Refresh this handoff, `docs/ARGOS_HANDOFF.md`, ROADMAP and CHANGELOG with the final exact HEAD/run IDs. Keep the pre-fix P255 JSON as an immutable comparison.
3. Keep P257 isolated without PR/merge. P256 feint/signature actions, Issue #14 three-stage Beast Hunt economy/recovery/save migration and P252 owner-machine visual/target-GPU sign-off remain separate gates.



## Latest exact-head rerun — 2026-12-22

- Latest source/test commit under CI: `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`. The next commit(s) after it are documentation-only.
- Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342): **success**, 9/9 on Ubuntu and 9/9 on Windows.
- Godot Native CI [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359): **in progress**, 24/55 steps, zero failures at last check. The dedicated native primary-weapon test, full game/save/combat suite, injury/beast rules and mitigation tests have passed; the 33,600-match matrix is active. The current matrix artifact must be inspected after upload to verify the corrected P257 Markdown title and the full 16-school test.
- Current branch remains isolated, with no PR. Main SHA remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.



## Full native 16-school verification — 2026-12-22

- Exact-head Godot Native CI [51209831548](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548), code/test HEAD `be2e98ffab85609833c565d55c0207c4e76d746b`: **success**, 55 successful steps, zero failed steps, one optional diagnostics upload skipped. It includes the 16-school primary-weapon modifier test, full 33,600-match audit, pixel/renderer tests, atlas validation, Arena/Ludus captures, frame-budget profiling and Windows/Linux desktop exports.
- The native modifier matrix passed for all 16 schools and their first compatible catalogue primary weapon. The exact-head Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) passed all 9 steps on Ubuntu and Windows.
- The all-school report artifact is [17612210837](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548/artifacts/17612210837); its JSON hash matches `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`, and its JSON correctly identifies P257. The Markdown heading is still the pre-fix title in this artifact; the generator fix is in the next commit.
- Markdown report heading/summary was corrected on commit `5693f16febdeecb828c2f76ef727ada7ca20fb4b`; its exact-head Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342) passed Ubuntu/Windows 9/9. The exact-head Godot Native rerun [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359), code/test SHA `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`, remains in progress at the audit step. No failure is reported; this rerun verifies the corrected Markdown artifact.



## Corrected P257 report artifact — 2026-12-22

- Exact-head corrected-report run [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359), source/test HEAD `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`, uploaded and the JSON/Markdown were downloaded and inspected.
- Corrected artifact: [17612201954](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17612201954). Markdown title is now `P257 — Native single-beast primary-weapon modifier audit`, and its profile explicitly says supported non-damage weapon attributes are applied through CombatEquipmentRules while weapon damage remains separate.
- JSON confirms P257 auditId, 16 schools, 3 beasts, 7 weather states, 336 cells, 33,600 matches, 100 samples per cell, zero failures/timeouts, 32,088 wins and 1,512 losses. JSON SHA-256 `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`. Markdown SHA-256: `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`.
- At this checkpoint the corrected-report exact-head Godot Native run had passed 49/55 steps with zero failures. Frame-budget profiling was active; Windows/Linux desktop exports and final post-checkout were not yet complete. A prior exact-head run including the 16-school regression, P257 matrix, captures, frame-budget profile and Windows/Linux exports had already completed 55/56 steps successfully in [51209831548](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548).



## P257 final exact-head verification — 2026-12-22

- Verified source/test HEAD: `e8d465a6980e3ae5d35d9c81dae889c7a06e8f96`. Subsequent branch commits in this checkpoint are documentation-only.
- Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342): **success**, Ubuntu and Windows both passed 9/9.
- Godot Native CI [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359): **success**, 55 successful steps, zero failures, one optional diagnostics upload skipped. Passed the all-16-school primary-weapon regression, the corrected P257 33,600-bout audit, native data/save/combat/render tests, Stage 2 tests, atlas/Allegro validation, Arena/Ludus/UI captures, frame-budget profile and Windows/Linux desktop exports.
- Final corrected P257 report artifact [17612201954](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17612201954) was downloaded and inspected. JSON auditId is `P257-native-single-beast-primary-weapon-modifiers`; Markdown heading is `P257 — Native single-beast primary-weapon modifier audit`. All 336 cells / 33,600 matches completed, exactly 100 samples per cell, 32,088 wins, 1,512 losses, zero draws/timeouts/setup failures. JSON SHA-256 `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`; Markdown SHA-256 `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`.
- Native Arena frame-budget artifact [17611648577](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17611648577): warmed 301-sample windows for 1v1, 3v3 and 5v5 each report p95/p99/max 16.67 ms and zero frames over 16.67 ms. Cold-start windows report spikes (up to 150 ms). Runtime: Mesa llvmpipe, not the owner's target GPU. This is CI frame-budget evidence, not owner-machine 60 FPS certification.
- Windows/Linux desktop build artifact [17611412648](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17611412648). 1v1, 3v3, 5v5, pixel-atlas, Stage 2, Beast Arena, Ludus and UI review artifacts were uploaded by the same exact-head run.
- P257 is complete as a primary-weapon attribute correction and modifier-aware native matchup diagnostic. It remains isolated; no PR, merge, release or `main` change. Manual owner-machine Windows/Linux playthrough, normal-scale Arena visual approval and target-GPU profiling remain open. P256 feint/signature runtime actions and the chained three-stage Beast Hunt economy/recovery/save migration remain separate approval-gated work.

## Next unblocked work

1. Keep the P257 report and P255 pre-fix baseline immutable; don't infer new raw-stat changes from pooled win rates.
2. Continue with a separate read-only audit of compatibility validation for legacy/invalid saved equipment, focusing on whether the non-primary gear and sidearm modifier path can apply stats from an incompatible item. Only implement a fix if a concrete reproducible path is found; keep it on a new branch.
3. Do not begin the approval-gated P256 feint/signature port or three-stage Beast Hunt recovery/economy/save migration without the owner's explicit feature approval.



## Follow-up completed by P258

The next unblocked task recorded above has been completed on separate branch `chatgpt/p258-legacy-equipment-compatibility`: incompatible legacy gear can no longer contribute attributes to the native combat actor. See [P258 handoff](ARGOS_HANDOFF_P258.md) and [equipment compatibility audit](EQUIPMENT-COMPATIBILITY-AUDIT.md). The original P257 report and P255 pre-fix baseline remain unchanged.
