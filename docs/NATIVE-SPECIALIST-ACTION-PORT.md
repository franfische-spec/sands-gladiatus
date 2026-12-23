# P257 — Native specialist action contract

This note defines the bounded Retiarius/Laquearius port. P256's source audit remains historical evidence.

## Actor identity

Only `retiarius` and `laquearius` are specialist action actors. `GameDatabase.make_fighter()` copies their school passive and feint bonus to the actor. Raw stats remain catalog-backed.

## Action effects

| School | Feint | Melee signature |
|---|---|---|
| Retiarius | Existing native attack pipeline +3 damage | Entangling Net: feint-based native damage + mastery; weaken next outgoing attack by 3 + mastery |
| Laquearius | Existing native attack pipeline +2 damage; weaken next outgoing attack by 1 | Noose and Draw: strike-based native damage + mastery; weaken next outgoing attack by 4 + mastery |

Mastery is `clamp(floor((level - 1) / 3), 0, 3)`, aligned to the existing native class-mastery tier progression.

Weakening is a one-attack marker, not a timed stat mutation. The affected attack consumes the marker and uses a local reduced strength value. Beast resolution passes a duplicated temporary profile into BeastCombatRules and preserves the original profile.

## Control and AI

- Player manual orders: `feint`, `technique`, and alias `signature` (one use per bout for a melee specialist).
- Non-specialist actors cannot receive `feint` or melee `technique`.
- Autonomous selection prioritizes a ready signature for a guarded/low-health/critical target; otherwise it evaluates native strike and feint output with the school's feint bonus and the actor's tactical context.
- Action execution remains continuous and uses the existing native weapon profile, stamina cost and cooldown. No turn-based queue or shared combat coefficient is introduced.

## P255 comparison discipline

P255 source and report are immutable. P257 reruns all 336 cells with the same 100 paired seed IDs per cell, same level-1 actor/equipment/no-progression profile and same integration step/time limit. The P257 report is stored separately and records the P255 commit and reference school rates. These exploratory 100-seed cell results must not be converted directly into raw-stat buffs without a longer paired confirmation.


## Measured validation — 2026-12-23

Exact code/test head `90d0cf1f86d68ae0bf393d2c0e47b1a8f07a9ac7`:

- Game CI [51294597686](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597686): passed Ubuntu and Windows.
- Godot Native CI [51294597603](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603): 55/55 steps passed, including `native_specialist_actions_native_test.gd` and the P257 paired audit.
- P257 report [artifact 17645009257](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17645009257); immutable P255 report [artifact 17296801393](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393).

| School | P255 | P257 | Delta |
|---|---:|---:|---:|
| Overall | 31,885/33,600 (94.90%) | 32,484/33,600 (96.68%) | +599 wins (+1.78 pp) |
| Retiarius | 1,594/2,100 (75.90%) | 1,970/2,100 (93.81%) | +376 wins (+17.90 pp) |
| Laquearius | 1,755/2,100 (83.57%) | 1,978/2,100 (94.19%) | +223 wins (+10.62 pp) |
| Murmillo control | 1,940/2,100 (92.38%) | 1,940/2,100 (92.38%) | 0 |

The raw 336-cell JSON comparison found 21/21 improved cells for each specialist with zero regressions. All 294 non-specialist cells are identical to P255 across every reported field. P257 had no draws or timeouts. These are same-seed-ID paired descriptive reruns; P255 contains cell aggregates rather than per-match outcome pairs, so do not describe this as a formal paired significance test.

The benchmark artifact [17646900942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17646900942) used Mesa llvmpipe software rendering. p95 was 16.67 ms for 1v1/3v3/5v5. In the second 11-second window, 3v3 and 5v5 had zero over-budget frames; 1v1 had 7/300 above 16.67 ms (p99 18.06 ms, max 18.23 ms). The first window included startup peaks. This is not a substitute for owner-GPU verification.

OpenCode has not yet rerun the exact P257 head on the owner's Windows/Godot 4.7.2 machine; the local verification remains pending. The branch remains isolated with no PR/merge/main change.
