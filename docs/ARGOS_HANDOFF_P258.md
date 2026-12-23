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
