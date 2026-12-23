# P264 — Issue #4 legacy/native Beast Hunt reconciliation

**Date:** 2026-12-23  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p264-issue4-native-beast-reconciliation`  
**Base:** P263 final documentation HEAD `1ba5d0b92ff77d778446f77df4a5e7ea52c77c55`.

## Result

Reconciled Issue #4's P8 legacy three-stage Beast Hunt result with the current Godot standalone one-beast evidence.

- Legacy P8: Murmillo 14.4% chained-card clear rate. The legacy third stage (Old Lion) is where the run usually fails; the old card used 15% between-stage recovery and the legacy `floor(defense × 0.65)` integer breakpoint.
- Native P257 standalone encounter audit: Murmillo 1,940/2,100 = 92.38% across three beast species; 619/700 = 88.43% against Old Lion. This is one fresh fighter-versus-one-beast encounter per sample, not a three-stage campaign run.
- Native P254 mitigation now uses stochastic rounding, `floor(max(0, defense) × 0.65 + rollFraction)`, preserving 65% expected effective defense without the fixed integer-floor dead zone.
- There is no measured native three-stage card clear rate until the full chain lifecycle exists and gets a dedicated deterministic audit.

## Evidence and source verification

- P257 report artifact [17653425550](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653425550), run [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224).
- P257 JSON SHA-256: `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`.
- P257 Markdown SHA-256: `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`.
- `tools/run_native_beast_matchup_audit.gd` makes a fresh fighter copy and invokes `CombatSimulator.start_beast_encounter()` once per sample. `scripts/combat_simulator.gd` requires one fighter and one beast for this path. `scripts/beast_combat_rules.gd` contains the P254 native defense rule.
- Full analysis: [ISSUE-4-NATIVE-BEAST-RECONCILIATION.md](ISSUE-4-NATIVE-BEAST-RECONCILIATION.md).

## Changed files

P264 added `docs/ISSUE-4-NATIVE-BEAST-RECONCILIATION.md` and updated `docs/COMBAT_BALANCE_AUDIT.md`, `ROADMAP.md`, `CHANGELOG.md` and the append-only `docs/ARGOS_HANDOFF.md`. This supplement repairs the Roadmap handoff index target.

## Public issue state

The live Issue #4 body currently contains the P264 migration clarification, native single-bout table and reconciliation link; the issue remains open. Issue #14 remains open and still describes the unported three-stage card, inter-stage recovery, Medicus, rewards/purse, save/resume and watched/quick-resolved parity.

## Verification boundaries

- Inherited exact-code/test-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041): success, 809/809 tests on Ubuntu and Windows.
- Inherited exact-code/test-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224): success, 58 completed steps, zero failures, one optional diagnostics upload skipped.
- P264 changes are documentation-only; no new CI was run. Those CI runs validate code/test HEAD `302c3482e1cb43cce680f75614db1d1e4d186645`, not the later P264 documentation commits.
- `main` remains `aaeae4dc515c66f89a000e526c82d0f3efafb6f1`. No P264 PR or merge was created. No gameplay, balance, Issue #14, P256 approval-gated combat work, PR or artwork was changed.

## Next actions

1. Begin the owner-approved native three-stage Beast Hunt lifecycle on a separate branch from this checkpoint.
2. Preserve all one-bout standalone behavior and add chain-specific tests for stage order, HP carry-over, recovery, Medicus, ammunition, reward settlement, save/resume and exactly-once behavior.
3. Add a separate deterministic chained-card matrix; never use P255/P257 as a proxy for chain clear rates.
