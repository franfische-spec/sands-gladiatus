# P259 — Primary weapon mastery uses compatible equipment

**Date:** 2026-12-22  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p259-equipment-mastery-order`  
**Base:** P258 branch HEAD `76503d86e8308a341e664de37a384dc32c0e1a5e`.

## Purpose

Continue the P258 compatibility audit. A second path remained: mastery bonuses were calculated before the P258 loadout normalizer ran. A wrong-school primary weapon could therefore influence skill category and the damage bonus even though the later combat preparation correctly discarded the item.

See [Primary weapon mastery compatibility audit](PRIMARY-WEAPON-MASTERY-COMPATIBILITY-AUDIT.md).

## Implementation

P258's legacy import ordering remains preserved: old `fighters` are mapped into `roster` before `_normalize_native_state()` sanitizes the loadout; the original `legacyImport.payload` remains available for recovery. The P258 normalizer continues to validate all supported loadout slots against catalogue slot and school compatibility.

The required order is explicit: `normalize_fighter_loadout before calculate_bonuses`. The production call invokes `normalize_fighter_loadout(fighter, equipment)` before `skill_system.calculate_bonuses(fighter, database.catalog, mastered_schools)`. The school-default primary is inserted into the temporary combat actor before mastery is derived, so mastery and damage category match the weapon actually used.

- Reordered `main.gd::_prepare_combat_fighter()` so the copied fighter's equipment is normalized before any skill/mastery bonuses are calculated.
- When a normal primary is absent/invalid, the same first compatible school-default weapon is attached to the temporary combat actor before `SkillSystem.calculate_bonuses()`. This ensures the selected mastery category corresponds to the weapon actually used by that actor.
- Preserved `__disarmed__` as a presentation sentinel and left the source fighter/save untouched.
- Hardened `CombatProficiency._main_weapon()`: an item must occupy the primary weapon slot and explicitly include the fighter's school in its class list before it can influence weapon category, dual-wield eligibility or mastery damage.
- Added a native regression with a Retiarius carrying a Ballistarius-only crossbow and high crossbow proficiency. The invalid crossbow cannot contribute crossbow mastery; after normalization the default trident produces spear mastery at the fighter's existing spear rank.
- Added a Node source contract proving normalization and default-weapon selection happen before skill/mastery calculation.

## Evidence and validation

- The concrete bypass was verified in source: the pre-fix skill calculation populated `weaponMasteryDamage` from `CombatProficiency.damage_mastery_bonus()`; `combat_simulator.gd` adds that bonus into attack damage. P258's later loadout normalization did not recalculate those already-derived bonuses.
- Exact P259 Game CI [51215838849](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51215838849), code/test HEAD `6818cda96190918dc11861c3dbda30fb277e3e95`: **success**, Ubuntu and Windows both passed 9/9.
- The exact P259 Godot Native CI run [51215838848](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51215838848) was still running at the last check; its status is updated after the final tests below.
- Later exact-head workflows were triggered by the P259 continuity-contract updates; their results must be recorded once complete.

## Boundaries

- No skill tree, mastery rank, proficiency point, base stat, weapon damage, combat coefficient or save-schema changes.
- No change to P257/P255 audit data or P258 legacy loadout compatibility semantics.
- P256 native feint/signature actions and Issue #14's three-stage Beast Hunt recovery/economy/save lifecycle remain approval-gated.
- No PR, merge, release, `main` update or local-PC/editor access.

## Next actions

1. Finish the exact-head P259 Game/Godot CI and inspect the native mastery regression.
2. Update the roadmap, changelog, P258 historical handoff and append-only monolithic handoff with final CI evidence.
3. Keep P259 isolated; no merge to `main`.


## Current exact-head verification — 2026-12-22

- Latest code/test source before the final documentation pointer update: `6771fab52cced6dbdf42849f67492c5a8cc68d56`. P259's native mastery regression is wired into `tests/combat_equipment_native_test.gd`; the source contract requires normalize → fallback → `calculate_bonuses` order and a class gate in `CombatProficiency._main_weapon()`.
- Game CI [51216409808](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51216409808) and Godot Native CI [51216409738](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51216409738) exposed stale P258 roadmap-pointer expectations in the continuity tests. The native weapon-proficiency unit test also uses a miniature test catalogue; its sword and bow fixtures were corrected to declare the compatible school lists. Do not claim those exact-head workflows passed; rerun after this documentation/pointer update and fixture correction.
- P258 remains historical under P259; the implementation stays isolated and `main` remains unchanged.


## Exact-head CI update — 2026-12-22

- P259 code/test HEAD: `960f575dd82da67c6763449beeed1930e1564256`.
- Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792): **success**, Ubuntu 9/9 and Windows 9/9.
- Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811): still **in progress**, 24/55 steps, zero failed steps at last check; the modifier-aware native beast matchup matrix was active. The P259 native weapon mastery regression and native data/save/combat/pixel renderer suite had passed; do not mark the entire Godot Native workflow complete until captures, profiling and exports finish.


## Final exact-head verification — 2026-12-22

- Verified P259 code/test HEAD: `960f575dd82da67c6763449beeed1930e1564256`. Subsequent branch commits in this checkpoint are documentation-only.
- Game CI [51217335792](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335792): **success**, Ubuntu 9/9 and Windows 9/9.
- Godot Native CI [51217335811](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811): **success**, 55 successful steps, zero failures, one optional Godot diagnostics upload skipped. The P259 native mastery regression passed, as did the legacy equipment import/load/save/combat suite, all other native gameplay checks, the 33,600-match beast matrix, captures, frame-budget profile and Windows/Linux desktop exports.
- Artifacts: frame budget [17614098261](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614098261), Windows/Linux desktop builds [17614324581](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614324581), native beast matchup report [17614646553](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614646553), UI review [17614906469](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614906469), Arena 1v1 [17614942706](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614942706), 3v3 [17615136050](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17615136050), and 5v5 [17615231732](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17615231732).
- Inspected frame-budget artifact [17614098261](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51217335811/artifacts/17614098261): warmed 301-sample windows for 1v1, 3v3 and 5v5 each measured p95/p99/max **16.67 ms** and zero frames above 16.67 ms. Initial windows contained cold-start spikes (max 143.56 ms in 1v1, 142.07 ms in 3v3 and 133.33 ms in 5v5). Renderer was Mesa llvmpipe; this is hosted software-render evidence, not target-GPU/owner-machine certification.
- Earlier failed CI runs were resolved test/contract issues: the mini proficiency fixture was updated with explicit school lists, the latest handoff pointer was advanced to P259, and P259's handoff now preserves P258's legacy-import/all-slot guarantees. Final exact-head CI above is green.
- P259 remains isolated; no PR, merge, release or `main` change. Main remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`.



## P260 follow-up — offhand resolver

P260 continues the compatibility audit on a separate branch. The primary side of the proficiency resolver is protected by P259; P260 applies the same slot/type/school defensive rule to the offhand resolver, preserving empty-list universal compatibility from P258. See [P260 handoff](ARGOS_HANDOFF_P260.md). P259 itself remains unchanged.
