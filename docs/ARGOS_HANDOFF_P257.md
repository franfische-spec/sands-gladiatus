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

## Paired P255 comparison results

Exact code/test head: `90d0cf1f86d68ae0bf393d2c0e47b1a8f07a9ac7`. The paired audit used the immutable P255 source/report and repeated the same 336 school/beast/weather cells with the same 100 seed IDs per cell (255000–255099), level-1 starter-equipment profile, and 80-second/1600-step timeout policy.

| Metric | P255 baseline | P257 specialist port | Change |
|---|---:|---:|---:|
| Overall wins | 31,885 / 33,600 (94.90%) | 32,484 / 33,600 (96.68%) | +599 wins (+1.78 pp) |
| Retiarius | 1,594 / 2,100 (75.90%) | 1,970 / 2,100 (93.81%) | +376 wins (+17.90 pp) |
| Laquearius | 1,755 / 2,100 (83.57%) | 1,978 / 2,100 (94.19%) | +223 wins (+10.62 pp) |
| Murmillo control | 1,940 / 2,100 (92.38%) | 1,940 / 2,100 (92.38%) | unchanged |

Aggregated 95% Wilson intervals for the specialist school rates:

- Retiarius: P255 74.03–77.69%; P257 92.70–94.76%.
- Laquearius: P255 81.93–85.09%; P257 93.11–95.11%.

Cell-level comparison of the original P255 JSON against P257 confirms:

- All 21 Retiarius cells improved; none regressed.
- All 21 Laquearius cells improved; none regressed.
- The other 294 cells (14 schools × 3 beasts × 7 weather states) are identical field-by-field to P255. The entire +599 win delta is attributable to the two specialist schools in this matrix.
- P257 had 1,116 losses, zero draws and zero timeouts. P255 had 1,715 losses, zero draws and zero timeouts.

Mean outcomes across each specialist school's 2,100 bouts:

| School | Remaining HP % P255 → P257 | Damage received P255 → P257 | Damage dealt P255 → P257 | Duration P255 → P257 |
|---|---:|---:|---:|---:|
| Retiarius | 38.27 → 59.75 | 24.26 → 15.53 | 36.65 → 40.82 | 9.41 s → 7.53 s |
| Laquearius | 41.49 → 57.99 | 22.21 → 15.69 | 38.49 → 40.71 | 8.58 s → 7.54 s |

These are paired-seed descriptive results with 100 runs per cell. The P255 JSON contains per-cell aggregates, not per-seed outcome pairs, so this is not a formal matched-pairs significance test. Keep P255 immutable and do not use this exploratory matrix alone to justify raw-stat or shared-coefficient buffs.

Source artifacts:
- Immutable [P255 audit JSON/Markdown](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393).
- [P257 paired action audit](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17645009257).

## Exact-head CI and performance

- Exact-head [Game CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597686): success on Ubuntu and Windows.
- Exact-head [Godot Native CI](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603): success, 55/55 steps, including the native specialist test and 33,600-match P257 audit.
- [Windows/Linux desktop export](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17646521498) completed.
- [Arena frame-budget report](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17646900942), Godot 4.7.2 / Mesa llvmpipe: p95 16.67 ms in 1v1, 3v3 and 5v5. In the second 11-second window, 3v3 and 5v5 had zero frames above 16.67 ms; 1v1 had 7/300 above budget, with p99 18.06 ms and max 18.23 ms. The first window contained startup peaks (max 150.00/146.55/131.88 ms for 1v1/3v3/5v5). This is CI software-renderer evidence, not certification on the owner's GTX 1080.

## Regression coverage

- Node source-contract tests cover actor identity transfer, manual/autonomous selection, school isolation, unchanged base weapon/cadence/damage coefficients, one-shot weakening and the separate P255/P257 audit files.
- `tests/native_specialist_actions_native_test.gd` executes deterministic human and beast cases: same-seed Retiarius strike/feint damage comparison, Laquearius feint weakening and next human attack consumption, level-4 signature names/effects, manual order acceptance/rejection, one-use signature consumption, and beast next-attack weakening without source-profile mutation.
- Game CI runs the repository Node suite on Ubuntu/Windows. Godot Native CI runs the dedicated native specialist test and the P257 33,600-match paired audit only on this branch; the historical P255 audit step is skipped on P257 so its old output cannot be regenerated under the new runtime.

## Validation status

<badge color="success">Automated validation complete</badge>

Exact-head Game CI, Godot Native CI, native specialist tests and the full paired P257 audit all passed on `90d0cf1f86d68ae0bf393d2c0e47b1a8f07a9ac7`. The measured outcome is materially better for both intended schools, and the P255 comparison confirms no outcome-field change in any of the other 294 cells. P257 requires no further runtime changes for the measured one-beast specialist scope.

OpenCode has not yet rerun the exact P257 head on the owner's Windows/Godot 4.7.2/GTX 1080 machine. Keep that local verification as an external sign-off item; Prometheor delegation remains unavailable because the OpenCode executor is marked `personal:false`. No PR/merge/release or `main` change has been made.

## Boundaries

No changes to raw catalogue statistics, starter-weapon values, shared damage/defense coefficients, beast base profiles or BeastCombatRules mitigation. No save schema, Stage 2 contact timing/assets, three-stage Beast Hunt lifecycle, campaign rewards or UI command-panel work. P255 source/report remains the historical before checkpoint. No PR, merge, release or `main` change.

## Next 1–3 actions

1. OpenCode: run the exact head `90d0cf1` locally on the owner's Windows/Godot 4.7.2 setup and review its native specialist test and paired-audit artifact. This is a local confirmation, not an unverified claim of work completed.
2. Review whether the measured feint/signature action frequency and balance feel appropriate in manual and autonomous fights; do not change raw stats or global coefficients from this 100-seed-per-cell matrix alone.
3. Keep this branch isolated pending owner review. No PR, merge, release or `main` update has been made.
