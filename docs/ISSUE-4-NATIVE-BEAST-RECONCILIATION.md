# P264 — Issue #4 legacy/native Beast Hunt reconciliation

**Date:** 2026-12-23  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p264-issue4-native-beast-reconciliation`  
**Base:** P263 final documentation HEAD `1ba5d0b92ff77d778446f77df4a5e7ea52c77c55`  
**Scope:** read-only source/result audit and documentation. No gameplay or balance edits.

## Executive finding

Issue #4's **14.4% Murmillo Beast Hunt clear rate** is a measurement of the legacy JavaScript **three-stage chained card**. The current native Godot data measures a different flow: **one fighter versus one beast in one standalone encounter**. P257 reports Murmillo at **92.38% overall (1,940/2,100)** in that native single-bout matrix and **88.43% (619/700) specifically against the Old Lion**.

These percentages are not comparable and must not be subtracted or used as replacement estimates for each other. The current native three-stage Beast Hunt clear rate is **not measured**, because the chained card and its stage-to-stage lifecycle are still not ported.

## What Issue #4 measures

The current Issue #4 body is dated 2026-12-09 and labels its P8 table as the corrected legacy JavaScript audit: 2,000 deterministic seeds per school, with level-1 and level-2 profiles. It records Murmillo at 14.4% for both Beast Hunt profiles.

The issue's detailed diagnosis says the first two legacy stages are defeated in virtually all attempts, while only 14.45% of runs clear the third stage (Old Lion). It also records the legacy defense breakpoint:

- Level 1: `floor(5 × 0.65) = 3`.
- Level 2 with `Iron Wall`: `floor(6 × 0.65) = 3`.
- The old chained card applies only 15% between-bout recovery.

That evidence remains valid as a historical result for the legacy chained implementation. It is not a current Godot one-beast measurement.

## Current native evidence

### P206 and P254: a distinct native combat path

Issue #14's current body (updated 2026-12-19) supersedes Issue #4's older statement that no native beast combat existed:

- P206 added a standalone native one-fighter/one-beast Arena encounter with region scaling, beast weather, movement/cadence, guard/evasion/slip and normal one-bout settlement.
- P254 replaced the native defense-floor dead zone with stochastic rounding:
  `floor(max(0, defense) × 0.65 + rollFraction)`.
  The fractional part comes from the same 0–3.999 attack roll whose integer part remains the existing 0–3 attack variance. This preserves 65% expected armor mitigation while making effective defense monotonic.

The implementation is in `scripts/beast_combat_rules.gd:110-122`. It is a native runtime change; it does not rewrite the legacy JavaScript chain.

### P255/P257: native one-beast measurement

The P257 artifact used in this reconciliation is from Godot Native CI run [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224), artifact [17653425550](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653425550).

- Audit ID: `P257-native-single-beast-primary-weapon-modifiers`.
- Scope: one fighter versus one beast; explicitly not the legacy chained three-stage Beast Hunt.
- Matrix: 16 schools × 3 beast species × 7 weather states = 336 cells / 33,600 bouts, 100 deterministic paired seeds per cell.
- Baseline: level 1, Rome, normal native school identity and first compatible primary weapon, no armor, sidearm, learned skills, injuries, bonds, house upgrades or Doctore. The P257 fixture applies supported non-damage primary-weapon modifiers exactly once.
- Outcomes: 32,088 wins, 1,512 losses, zero draws, zero timeouts; all 336 cells completed.

Murmillo's breakdown from the downloaded JSON is:

| Native single-beast matchup | Wins | Samples | Win rate |
|---|---:|---:|---:|
| Syrian Wolf | 681 | 700 | 97.29% |
| Numidian Lion | 640 | 700 | 91.43% |
| Old Lion | 619 | 700 | 88.43% |
| **All three beasts** | **1,940** | **2,100** | **92.38%** |

For Murmillo versus Old Lion, the seven weather cells each contain 100 bouts and range from 88% to 89% wins; average fighter HP remaining is 46.99%, and average damage received is 24.65. The Old Lion result is therefore a useful standalone difficulty signal, but it says nothing directly about carry-over damage and recovery across three successive fights.

P257 also corrected the native loadout fixture's non-damage weapon attributes. Murmillo's default primary weapon is the gladius and has no such modifiers, so Murmillo remains at 92.38% in both P255 and P257. The P257 correction does not explain the gap from the legacy 14.4% chained result.

Artifact integrity checked locally:
- JSON SHA-256: `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`.
- Markdown SHA-256: `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`.

## Source-path verification

- `tools/run_native_beast_matchup_audit.gd:203-225` duplicates the baseline fighter for each sample, creates a new `CombatSimulator`, and calls `start_beast_encounter()` for one beast/weather/seed tuple.
- `scripts/combat_simulator.gd:21` starts the dedicated `beast_encounter` path. `_step_beast_encounter()` checks for exactly one player and one beast; it has no three-stage card settlement or between-bout recovery loop.
- `scripts/beast_combat_rules.gd:110-122` contains the native stochastic-rounding defense implementation.

This confirms that P257 is a fresh standalone bout, not a partial simulation of the full chained card.

## Reconciled status and boundaries

1. Preserve the P8 14.4% figure as a **legacy chained-card historical result**.
2. Use P255/P257 only as evidence about the current **native standalone one-beast encounter**.
3. Do not claim the native chained card has a 92.38% or 88.43% clear rate; that rate does not exist yet.
4. Do not change Murmillo's base stats, Old Lion damage, recovery or other balance constants on the basis of this cross-mode comparison.
5. Issue #14 remains open: the three-stage card, inter-stage recovery, Medicus, chained reward/purse settlement and watched/quick-resolved parity are still separate migration work.

The umbrella Issue #4 public body was **not edited or commented on** in this task. Its 2026-12-09 migration paragraph and table need a carefully scoped clarification, but changing a public issue is a publishing action and was left for owner approval. Issue #14, PRs and `main` were left untouched.

## Verification

- P257 JSON and Markdown were downloaded from artifact 17653425550; both SHA-256 hashes above match the existing P257 audit record.
- Inherited exact-code/test-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041): success, 809/809 Node tests on Ubuntu and Windows.
- Inherited exact-code/test-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224): success, 58 completed steps, zero failures, one optional diagnostics upload skipped.
- P264 changes documentation only. No new Game CI or Godot Native CI run was started; the tested code/test HEAD remains `302c3482e1cb43cce680f75614db1d1e4d186645`.
- `main` remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`. No PR, merge, release, issue edit, gameplay change or balance adjustment was made.

## Next actions

1. Obtain owner approval before refreshing the public Issue #4 description.
2. Keep the full three-stage Beast Hunt migration and its recovery/reward lifecycle behind the existing Issue #14 approval gate.
3. Once separately authorized and implemented, add a dedicated chained-event deterministic matrix that records stage entry HP, inter-stage recovery, Medicus actions, rewards and final clear rate; do not repeat the already-complete standalone matrix as a substitute.
