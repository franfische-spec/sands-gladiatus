# P257 — Native Retiarius/Laquearius feint and signature action port

**Date:** 2026-12-23  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p257-native-specialist-action-port`  
**Base:** P256 diagnostic `0d04dc2aaca012ad7b62f5772b126a73f40a5a24`.

## Purpose

Close the P256 source-level migration gap by restoring the catalogue-defined Retiarius and Laquearius feint/control identity in the continuous Godot combat simulator. Keep the P255 33,600-bout report immutable and rerun the exact same level-1 school/beast/weather matrix and seed IDs after the port. Do not change raw school statistics, starting-weapon values, shared damage coefficients or BeastCombatRules mitigation.

## Implemented in the P257 branch

- `GameDatabase.make_fighter()` transfers `schoolPassive` and `feintBonus` as actor identity fields. It continues to take the underlying strength, technique, defense, agility and HP values directly from the catalog.
- Native manual orders now accept `feint` for player-controlled Retiarius/Laquearius and `technique`/`signature` for their one-use melee signature. Non-specialist classes reject these orders; ranged signatures retain their existing path. Specialist melee signatures can be ordered in solo and team combat.
- The autonomous specialist selector chooses between strike, feint and signature using the actual native weapon profile, expected strike/feint output, school feint bonus, target health/guard state, stamina and observed action patterns. The legacy intent that classes with a feint bonus make use of feints is retained; it is not a universal rule for other schools.
- Retiarius:
  - Feint adds the catalogued +3 damage.
  - Entangling Net uses the native feint damage path plus current class mastery and applies a one-attack strength weaken of `3 + mastery` to a surviving target.
- Laquearius:
  - Feint adds the catalogued +2 damage and applies a one-attack strength weaken of 1 to a surviving target.
  - Noose and Draw uses the native strike damage path plus mastery and applies a one-attack strength weaken of `4 + mastery`.
- A specialist signature is consumed once per bout, including a parried/evaded attempt. The existing native weapon-profile stamina cost and cooldown formulas are used; only the visual action-phase duration is differentiated (feint 0.82×, signature 1.15× the normal strike phase duration).
- The target's weakening is consumed on its next outgoing attack. Human combat subtracts the penalty from that attack's local strength value and clears the one-shot marker. Beast attacks use a temporary copy of the beast profile through the existing `BeastCombatRules.resolve_beast_attack()` route (guard, evasion and weather still apply); the stored beast strength is never mutated.

## Baseline and paired audit

P255 remains the historical before result. Its source and output are not modified:

- P255 baseline commit: `ef59c55223e549aa2005d86f935a5428b72f5cde`.
- 16 schools × 3 beast species × 7 weather states = 336 cells.
- 100 paired seeds per cell, 255000–255099 = 33,600 matches.
- P255 overall: 31,885 wins, 1,715 losses, no draws/timeouts (94.8958%).
- Retiarius: 1,594/2,100 (75.9048%); Laquearius: 1,755/2,100 (83.5714%); Murmillo: 1,940/2,100 (92.3810%).

P257 adds `tools/run_native_specialist_action_audit.gd`, which repeats the same matrix, seed IDs, starter-weapon selection, level-1/no-upgrade/no-learned-skill profile and step limits. It writes separately to `art/generated/specialist-action-audit/` and embeds the P255 source commit and per-school reference rates in its report. It must not overwrite the original P255 artefact. The P257 comparison is paired/descriptive evidence; small changes must be read with the per-cell Wilson intervals and are not by themselves grounds for raw-stat changes.

## Regression coverage

- Node source-contract tests cover actor identity transfer, manual/autonomous selection, school isolation, unchanged base weapon/cadence/damage coefficients, one-shot weakening and the separate P255/P257 audit files.
- `tests/native_specialist_actions_native_test.gd` executes deterministic human and beast cases: same-seed Retiarius strike/feint damage comparison, Laquearius feint weakening and next human attack consumption, level-4 signature names/effects, manual order acceptance/rejection, one-use signature consumption, and beast next-attack weakening without source-profile mutation.
- Game CI runs the repository Node suite on Ubuntu/Windows. Godot Native CI runs the dedicated native specialist test and the P257 33,600-match paired audit only on this branch; the historical P255 audit step is skipped on P257 so its old output cannot be regenerated under the new runtime.

## Validation status

P257 validation pending: this is the implementation checkpoint. Exact-head Game CI, Godot Native CI, the 33,600-match P257 report and OpenCode's owner-PC verification are pending. Do not call the P257 port complete or change school balance until those results are reviewed.

## Boundaries

No changes to raw catalogue statistics, starter-weapon values, shared damage/defense coefficients, beast base profiles or BeastCombatRules mitigation. No save schema, Stage 2 contact timing/assets, three-stage Beast Hunt lifecycle, campaign rewards or UI command-panel work. P255 source/report remains the historical before checkpoint. No PR, merge, release or `main` change.

## Next 1–3 actions

1. Pass Game CI on Ubuntu/Windows and Godot Native import, native action tests and exact 336-cell/33,600-match paired P257 audit.
2. Compare Retiarius/Laquearius rates, outcomes, average damage and survival against P255 using identical seed IDs; inspect timeouts and any school-specific regressions.
3. Have OpenCode run the exact branch head on the owner's Godot 4.7.2 machine and review any balance decision separately from this action port.
