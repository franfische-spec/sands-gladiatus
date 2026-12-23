# P260 — Validate offhand equipment before proficiency categories

**Date:** 2026-12-23  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p260-offhand-proficiency-validation`  
**Base:** P259 branch HEAD `6bdf83f58a20ad74383694ac6105938b30d583d9`.

## Purpose

Continue the P259 equipment/mastery audit across secondary weapons, sidearms and paired-weapon eligibility. See [P260 offhand compatibility audit](OFFHAND-PROFICIENCY-COMPATIBILITY-AUDIT.md).

P259's rule remains in force: normalize_fighter_loadout before calculate_bonuses, so weaponMasteryDamage is derived only after the primary equipment has been normalized and the compatible school fallback selected. P258's legacy import ordering remains preserved, and its validator continues to check all supported loadout slots.


Before this guard, a wrong-school offhand, a primary-slot item stored under the offhand key, or a non-weapon offhand entry could be mistaken for a usable sword by `action_category()` when no primary was equipped. Normal combat preparation already normalized the loadout, so this is a resolver-boundary gap, not a claim of an observed normalized-combat damage leak.

## Implementation

- Hardened `CombatProficiency._offhand_weapon()`: a candidate must be a catalogue dictionary in the `offhandWeapon` slot, have `weaponType` `dual` or `sidearm`, and have an Array of allowed schools.
- A populated class list must contain the fighter's school. An empty list remains universal, matching the established P258 offhand rule.
- Dual-wield eligibility consumes this validated helper instead of reimplementing a weaker school check.
- A valid compatible offhand-only fighter still resolves to the existing `sword` action category; invalid class, wrong-slot and non-weapon items are treated as absent, preserving `unarmed`.
- Corrected the old native proficiency fixture that tested a Murmillo with a Dimachaerus/Samurai-only sidearm as if it were compatible.
- Added native and Node source-contract regressions for valid, universal, incompatible-school, wrong-slot and invalid-type offhand entries.

## Finding boundaries

P258 already normalizes persisted loadouts and P259 normalizes the combat copy before calculating skill/mastery bonuses. Therefore P260 closes a resolver-level defensive gap and a direct/pre-normalization category misclassification; it does not claim that current normalized production combat was leaking an incompatible offhand. No damage or mastery formula was changed.

## Validation

Exact-head P260 Game CI and Godot Native CI are pending at initial checkpoint. Results and artifacts are appended below after they complete.

## Boundaries

- No combat damage formula, offhand damage rebalance, dual-wield mastery rank/value, sidearm fallback, attack animation/cadence, save-schema or economy changes.
- P256 specialist signature actions and Issue #14 chained Beast Hunt lifecycle remain approval-gated.
- No PR, merge, release, `main` mutation or local-PC/editor access.

## Next actions

1. Finish exact-head Game/Godot CI, inspect offhand regressions and confirm Windows/Linux exports.
2. Advance ROADMAP, CHANGELOG and append-only handoffs once CI is green.
3. Continue read-only equipment compatibility auditing; separate balance or new combat behavior from compatibility fixes.


## Continuity and tests

- The roadmap now links P260 as the latest numbered handoff, with P259/P258/P257/P256 preserved as historical entries. Agent bootstrap, scar identity, school-head identity, specialist-action checkpoint and weapon-pose continuity tests were advanced together.
- P260's Node contract asserts the shared _offhand_weapon() helper checks catalogue slot, dual/sidearm type and class list, with empty class lists treated as universal. The native test validates compatible, universal, wrong-school, wrong-slot, invalid-type and paired-blade cases.
- The first CI attempts caught stale P259 roadmap pointers in continuity tests; no parser/runtime failure was reported. Rerun after the pointer update; exact final IDs are appended here.
