# Primary weapon mastery compatibility audit — P259

**Date:** 2026-12-22  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p259-equipment-mastery-order`

## Finding

P258 correctly sanitized incompatible equipment on save load/import and again at the combat preparation boundary, but it did not cover the order in which mastery bonuses were derived.

Before P259, `main.gd::_prepare_combat_fighter()` called `SkillSystem.calculate_bonuses()` before `CombatEquipmentRules.normalize_fighter_loadout()`. The skill calculation asks `CombatProficiency.skill_mastery_category()` and `damage_mastery_bonus()` to inspect the fighter's current primary weapon.

The old `CombatProficiency._main_weapon()` accepted any catalogue item whose slot was `weapon`; it did not verify that the item's `classes` list included that fighter's school. Therefore a Retiarius carrying a legacy/injected `crossbow` could be assigned the `crossbow` mastery category and receive the corresponding `weaponMasteryDamage` bonus before the loadout normalizer removed the Ballistarius-only crossbow. The combat actor then correctly fell back to the Retiarius trident, but its already-calculated `skillBonuses.weaponMasteryDamage` still reflected crossbow proficiency. `CombatSimulator` adds that field to the attack damage calculation, so this was an actual combat-stat leak, not just incorrect UI metadata.

## Fix

- `_prepare_combat_fighter()` now normalizes the duplicated fighter's loadout before any skill/mastery bonus calculation.
- If the normalized actor has no usable primary weapon, the existing school-default weapon is inserted into the temporary combat actor before mastery is calculated. This keeps the derived mastery category aligned with the same weapon used for combat. The original roster/save object remains untouched.
- The explicit `__disarmed__` presentation sentinel is preserved; the existing combat fallback behavior remains unchanged.
- `CombatProficiency._main_weapon()` now requires both `slot == "weapon"` and an Array of allowed classes that explicitly contains the fighter's school. Direct callers can no longer derive weapon category or mastery from a wrong-school primary item, even if they bypass the loadout normalizer.
- No skill-tree nodes, proficiency points, mastery ranks, base attributes, weapon damage values, damage coefficients or save-schema fields were changed.

## Regression

- `tests/combat_equipment_native_test.gd` creates a Retiarius with a Ballistarius-only crossbow and high crossbow proficiency. It proves that the incompatible weapon is not accepted by the primary mastery resolver, then normalizes the loadout, equips the existing school-default trident on the temporary actor and verifies that the calculated category is `spear` with the Retiarius' spear proficiency rank.
- `tests/native-equipment-compatibility.test.cjs` asserts the production order: normalize loadout, select and assign school-default weapon when necessary, then calculate skill/mastery bonuses. It also checks the primary proficiency resolver's explicit class gate.
- Existing P258 import/save/loadout regressions remain intact.
- Exact P259 Game/Godot workflow results are recorded in the P259 handoff and roadmap after completion.

## Scope boundaries

P259 only fixes the source and ordering of primary-weapon mastery. It does not rebalance proficiency progression, retune weapons, change the P257/P255 matchup report, touch the legacy three-stage Beast Hunt, or implement the P256 Retiarius/Laquearius signature-action work. No PR, merge, release or `main` change is part of this checkpoint.


## Validation — 2026-12-22

- Exact-head Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792): Ubuntu/Windows 9/9.
- Exact-head Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811): 55 successful steps, zero failures, one optional diagnostics upload skipped. The incompatible-primary mastery regression passed in the native suite.
- Frame budget artifact [17614098261](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614098261): warmed 301-sample windows have p95/p99/max 16.67 ms across 1v1, 3v3 and 5v5; initial windows have cold-start spikes. Device was Mesa llvmpipe, not the owner's target GPU.
- Windows/Linux desktop builds artifact [17614324581](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614324581).
- Code/test HEAD: `960f575dd82da67c6763449beeed1930e1564256`. No runtime or data changes followed it in this P259 branch; later commits update continuity docs only.

