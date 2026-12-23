# P258 — Legacy equipment compatibility and combat loadout validation

**Date:** 2026-12-22  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p258-legacy-equipment-compatibility`  
**Base:** P257 exact source/test HEAD `e215f7eb92f798393d5231a3c6ca9d38001b2ee8`.

## Purpose

Audit whether old, imported or malformed campaign saves could allow incompatible equipment modifiers to enter native combat. The audit found a concrete path: the shop validated school compatibility, but save normalization and the combat preparation boundary did not. A known catalogue item in an invalid slot or belonging to another school could still contribute its stat modifiers.

See [Legacy equipment compatibility audit](EQUIPMENT-COMPATIBILITY-AUDIT.md).

## Implementation

- Added `CombatEquipmentRules.normalize_fighter_loadout()` in `scripts/combat_equipment_rules.gd`.
- Validates all supported loadout slots against both the catalogue item's declared slot and the fighter's school. Removes unknown, malformed, wrong-slot and class-incompatible items from the active loadout.
- Preserves the special disarmed sentinel, valid offhand dual/sidearm items, compatible gear IDs, non-item equipment metadata and the original source fighter dictionary.
- Configures CampaignStore with the equipment catalogue during initialization and normalizes native save loads.
- Corrected legacy import ordering so old `fighters` are mapped to `roster` before gear sanitization. The full imported payload remains preserved under `legacyImport.payload`.
- `main.gd::_prepare_combat_fighter()` validates its duplicated combat actor again immediately before applying any equipment modifiers.

## Reproducible before case

A Retiarius legacy loadout containing `offhandWeapon: "twinDagger"` could previously receive the dual dagger's +1 agility/−1 defense even though the item belongs to Dimachaerus/Samurai and is not a valid Retiarius sidearm. A Retiarius primary `weapon: "crossbow"` could also use the Ballistarius weapon instead of its school fallback. P258 tests cover the invalid case alongside valid Retiarius gear, a valid Dimachaerus dual-wield pair and an imported Murmillo save.

## Validation

- Exact-head Game CI [51212319956](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319956) passed all 9 steps on Ubuntu and Windows for code/test HEAD `5d860aa05eaa7673d1eec42f5f8099dae58d971f`.
- Exact-head Godot Native CI [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955) completed successfully: 54 passing steps, zero failures, one optional diagnostics upload skipped. It includes the native import/save tests, the P257 beast matrix, captures, frame-budget profiling and Windows/Linux exports.
- Artifacts: native beast report [17612401883](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17612401883), frame budget [17611778901](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17611778901), desktop builds [17612768187](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955/artifacts/17612768187).

## Boundaries

- No save-schema changes, data catalogue changes, economy/reward changes, stat buffs, damage tuning, animation/art, Arena timing or P257 matchup data.
- No PR, merge, release, `main` update or local-PC/editor access.
- P256 feint/signature actions and Issue #14's three-stage Beast Hunt recovery/Medicus/ammunition/rewards/save lifecycle remain approval-gated.
- P252 owner-machine normal-scale visual approval, manual Windows/Linux playthrough and target-GPU profiling remain open.

## Next actions

1. Keep this branch isolated and preserve P257/P255 diagnostic artifacts unchanged.
2. Continue only with independent read-only audits or owner-authorized gameplay work.
3. Do not begin the approval-gated combat feature ports without their separate owner approval.


## Final continuity-contract rerun — 2026-12-22

- Current branch HEAD includes the P258 code/test implementation at `5d860aa05eaa7673d1eec42f5f8099dae58d971f` plus later documentation/continuity contract commits.
- Exact-head Game CI [51214159945](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51214159945), HEAD `6747b2842abac2a8e54f685506642c49453daf0c`: **success**, 9/9 on Ubuntu and 9/9 on Windows. The final bootstrap contract now treats P258 as latest and P257 as historical.
- Exact-head Godot Native CI [51214160062](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51214160062), same HEAD `6747b2842abac2a8e54f685506642c49453daf0c`: **in progress** at 24/55 steps, zero failures at last check; the 33,600-match school/beast/weather audit is active. It has passed the native all-school equipment tests, legacy import/save/combat tests, Stage 2 checks, progression, injury and beast-rule tests. The earlier exact code/test run [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955) completed the full 55-step native workflow successfully, including the same P258 runtime and legacy import regression, matrix, captures, profiling and Windows/Linux exports.
- No PR, merge or main-branch change. Main remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.



## P259 follow-up — primary weapon mastery order

The next audit found that mastery bonuses were calculated before the P258 loadout normalizer. P259 fixes that second bypass on separate branch `chatgpt/p259-equipment-mastery-order`: it normalizes gear and selects the school-default primary before calculating mastery, and its primary weapon resolver rejects wrong-school items. See [P259 handoff](ARGOS_HANDOFF_P259.md) and [mastery compatibility audit](PRIMARY-WEAPON-MASTERY-COMPATIBILITY-AUDIT.md). P258 remains closed as the legacy loadout sanitization checkpoint; no P258 code was modified.


## P259 verification follow-up

- The P259 code/test HEAD `960f575dd82da67c6763449beeed1930e1564256` passed Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792) 9/9 on Ubuntu and 9/9 on Windows.
- The corresponding Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811) was 24/55 with zero failures at last check; the beast matchup matrix was active. P258 loadout normalization and legacy import tests passed in the same run.


## P259 completed follow-up — 2026-12-22

- P259 also removed the mastery-order bypass described in [P259 handoff](ARGOS_HANDOFF_P259.md): loadout normalization and school-default primary selection now precede mastery bonus calculation, and the primary proficiency resolver checks class compatibility.
- Exact-head Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792) passed Ubuntu/Windows 9/9. Exact-head Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811) passed 55 steps, zero failures, one optional diagnostics upload skipped. The P258 legacy import and loadout tests remain green in the same native workflow.

