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

