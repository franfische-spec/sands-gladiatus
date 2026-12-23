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
