# Cross-system progression — restart plan

**Status:** active design/validation pass, 2026-12-04  
**Baseline:** existing progression audit in `docs/SKILL-PROGRESSION-AUDIT.md`; this plan adds a repeatable balance framework before changing live skill values.

## Preserve the existing progression architecture

The current implementation already has:
- 8 Lanista abilities / 21 ranks, with three connected branches and prerequisite checks shared by UI and purchase handlers.
- 15 school trees / 75 nodes. Each school has a shared foundation and two mutually exclusive specialization paths.
- 6 Doctore specializations / 18 ranks, arranged as three two-step paths.
- 7 weapon-proficiency families, each with 10 ranks.
- One borrowed foreign signature technique and one selected passive, unlocked through either school mastery or individual master-Doctore teaching.

Do not add another parallel skill currency, instructor tree, or cross-school unlock layer. First measure the choices already present.

## Balance matrix

Every balance pass should include the following cohorts:

| Dimension | Required cases |
|---|---|
| Campaign horizon | 52, 104, and 260 weekly turns |
| Roster size | 2, 6, and 12 living pupils |
| Fighter stage | recruit / level 1, mid-career / level 5, mastered school / level 10+ |
| School identity | all 15 native schools |
| Build shape | shared root only, first specialization rank, completed specialization, hybrid cross-school |
| Equipment | school-native weapon, off-family weapon, dual wield, bow, crossbow, unarmed |
| Combat context | solo duel, team combat, multi-bout card, beast encounter |
| Instructor | no Doctore, active Doctore, retired veteran instructor |
| Relationship context | no active bond, reciprocal trusted bond, strained/rival bond |

## Measurements

Record these values per cohort rather than relying on a single win-rate score:

1. Week each system reaches its first meaningful choice and full mastery.
2. Unspent skill points and points that cannot be spent because of level/prerequisite gates.
3. Damage, damage prevented, healing, control/utility uptime, and survival by school/build.
4. Performance against each encounter family, not only aggregate arena win rate.
5. Value of native versus borrowed passives under compatible and incompatible equipment.
6. Marginal value of Doctore ranks at small, medium, and full roster sizes.
7. Whether relationship bonuses change outcomes only in the intended context (e.g. protective Guard when a trusted companion is wounded).

## Acceptance rules

- No school should be best in every encounter family; situational strengths are intentional.
- A specialization must change a decision, tactic, or matchup—not only add a small generic stat.
- A borrowed passive must be explicit about weapon compatibility and must not bypass its native school's opportunity cost.
- Doctore teaching must accelerate or individualize access without making house mastery redundant or granting free loadout slots.
- A point spent in an advanced rank must have a measurable marginal effect over the prior rank.
- Relationship effects must remain conditional and bounded; they must not become a universal damage multiplier.
- Any tuning change must add a regression test for the specific outlier it addresses and rerun the full matrix.

## Implementation sequence

1. **Baseline capture:** run existing combat diagnostics and add deterministic progression snapshots for 52/104/260 weeks with 2/6/12 pupils.
2. **Identity pass:** compare the two specialization paths for every school; flag duplicate effects, dead nodes, and dominant paths.
3. **Economy pass:** measure fighter, Lanista, and Doctore point income against unlock timing and point sinks.
4. **Cross-system pass:** test weapon compatibility, borrowed passives, Doctore transfer, and relationship context as separate factors before combined builds.
5. **Tuning pass:** change only evidenced outliers, one system at a time, and preserve legacy save ranks.
6. **Verification:** rerun all 15 schools and the long-run progression matrix on Ubuntu and Windows CI.

## First scope boundary

This restart does not immediately increase skill-tree size or raise rank caps. The first implementation target is instrumentation and a baseline matrix. This avoids making a balance problem harder to diagnose by adding more progression content before measuring the current 15-school ecosystem.
