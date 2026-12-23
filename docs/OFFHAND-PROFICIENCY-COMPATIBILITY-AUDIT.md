# Offhand proficiency compatibility audit — P260

**Date:** 2026-12-23  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p260-offhand-proficiency-validation`  
**Base:** P259 verified branch HEAD `6bdf83f58a20ad74383694ac6105938b30d583d9`.

## Finding

P258's save/combat loadout normalizer already rejects wrong-slot and wrong-school offhand items. P259 also made the primary-weapon mastery resolver independently require a valid primary slot and explicit school membership. The secondary helper did not have the same defensive contract:

- `CombatProficiency._offhand_weapon()` returned any dictionary found under `gear.offhandWeapon`, without checking the catalogue slot, `weaponType`, or `classes`.
- `is_dual_wield_eligible()` separately checked some of those conditions, so the regular dual-wield gate was guarded, but `action_category()` also calls `_offhand_weapon()` for fighters without a main weapon.
- In that offhand-only path, a wrong-school item, a primary-slot item stored under the offhand key, or a non-weapon catalogue entry could make an otherwise unarmed fighter resolve to the legacy `sword` action category.
- The normal production preparation path calls `normalize_fighter_loadout()` before assigning the actor category, so this audit does not claim an observed live-save combat leak. It closes an inconsistent resolver boundary and a future/direct-caller bypass before mastery/proficiency categories are derived.
- The existing native unit fixture had used a Dimachaerus/Samurai-only sidearm for a Murmillo while expecting the sidearm-only `sword` category. The fixture contradicted the catalogue's school compatibility and masked the helper's missing guard.

## Fix

- `_offhand_weapon()` now requires a dictionary item in the `offhandWeapon` catalogue slot, with `weaponType` equal to `dual` or `sidearm`, and a valid Array of allowed schools.
- A non-empty school list must contain the fighter's school. An empty Array remains universal, preserving P258's explicitly documented offhand compatibility rule.
- `is_dual_wield_eligible()` now relies on the shared validated helper after checking that the fighter belongs to a dual-wield school and has a valid primary.
- Offhand-only `sword` action category remains supported for a genuinely compatible sidearm; invalid/incompatible offhands are treated as absent and therefore remain `unarmed`.

## Regression

- `tests/combat_proficiency_native_test.gd` now distinguishes a valid Murmillo sidearm, a deliberately universal sidearm, a sidearm belonging to another school, a primary weapon placed in the offhand slot, and an offhand catalogue item with a non-weapon type.
- `tests/native-combat-proficiency.test.cjs` enforces the helper's slot/type/class checks and the native regressions.
- The existing ranged-sidearm suite remains unchanged; it continues to cover the actual primary-ranged fallback path.

## Scope and validation

- No combat damage, equipment modifiers, mastery points/ranks, dual-wield attack cadence, passive coefficients, market costs, save schema or class roster was changed.
- P256 Retiarius/Laquearius signature-action work and Issue #14's chained Beast Hunt recovery/economy/save lifecycle remain approval-gated.
- Exact-head Game/Godot CI is recorded in this P260 handoff after it completes. No PR, merge, release or `main` mutation is included.
