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

Exact-head verification is complete on code/test HEAD `7484987ad52fd285c1b7f9c365b3b9eb5c8d83fd`:

- Game CI [51268066739](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066739) completed successfully; both Ubuntu and Windows jobs passed their test steps.
- Godot Native CI [51268066737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737) completed with 54 successful steps, zero failures and one optional diagnostics upload skipped. This includes the native proficiency regression, data/save/combat/pixel suites, Stage 2 checks, beast matchup matrix, atlas export/Allegro validation, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux exports.
- Artifacts: desktop builds [17634903430](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17634903430), frame-budget diagnostics [17634054876](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17634054876), native UI review [17635162874](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17635162874), 1v1/3v3/5v5 reviews [17634304801](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17634304801), [17636540077](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17636540077), [17636121360](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17636121360), and pixel atlas [17636121365](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17636121365).
- Hosted CI evidence does not replace a manual owner-machine playthrough or target-GPU performance certification.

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


## Final P260 verification — 2026-12-23

- Exact branch HEAD: `7484987ad52fd285c1b7f9c365b3b9eb5c8d83fd`; the P260 code/test commit is the exact source tested by both workflows.
- Game CI [51268066739](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066739): success on Ubuntu and Windows.
- Godot Native CI [51268066737](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737): 54 successful steps, zero failures, one optional diagnostics upload skipped. Native proficiency, full data/save/combat/pixel suites, beast matchup, atlas/Allegro validation, captures, frame-budget profile and Windows/Linux exports completed successfully.
- Artifacts: desktop [17634903430](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17634903430); frame budget [17634054876](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17634054876); native UI [17635162874](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17635162874); arena 1v1/3v3/5v5 [17634304801](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17634304801), [17636540077](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17636540077), [17636121360](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17636121360); pixel atlas [17636121365](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51268066737/artifacts/17636121365).
- P260 remains isolated on this branch. No PR, merge, release or main mutation; no combat damage, mastery formula, save schema, sidearm cadence or economy change. P256 specialist action work and Issue #14's chained Beast Hunt lifecycle remain approval-gated.
