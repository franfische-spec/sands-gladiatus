# Design — Cross-System Progression, Specializations, and Balance

## Audit baseline

The current implementation has **16 fighting schools and 80 school nodes** (five per school), not the 15 trees / 75 nodes stated in an older roadmap note. Each school currently has one root node and two mutually exclusive paths, with the final existing nodes gated at fighter level 6.

The current progression layers are:
- **Fighter school trees:** one skill point per fighter level; one root technique followed by a permanent choice between two school paths. Existing learned skill IDs and schoolPath are persistent save data and must remain stable.
- **Class mastery:** fighter levels advance a four-rank mastery tier, with rank IV beginning at level 10. Mastery is distinct from weapon proficiency and cross-school study.
- **Weapon proficiency:** weapon families progress through use and contribute to attack handling and the scaling of learned school techniques.
- **Cross-school study:** mastered schools can teach selected techniques to another fighter, using the existing manual/skill-point and mentorship foundations. This must remain a limited transfer of selected knowledge, not a second full tree.
- **Lanista disciplines:** eight management/command skills across command, influence, and household branches. Most currently provide passive percentage or flat bonuses.
- **Doctore specializations:** six rankable teaching skills affecting experience, drills, recovery, technique instruction, school matching, and morale.
- **Mentorship and veteran instructors:** persistent teaching relationships, milestones, transferred knowledge, and veteran service posts already exist and should be integrated rather than duplicated.

## What is working and should be preserved

- Skill unlocks validate school, fighter level, prerequisites, path commitment, and available skill points.
- A fighter commits to a path when learning its first branch skill; the existing schoolPath field records that commitment.
- Learned skills apply through classSkillBonuses, and class mastery scales their current effects.
- School trees are school-specific and cross-school learning is constrained by mastered schools and existing transfer rules.
- Lanista and Doctore skills have separate state and purchase flows.
- The four-rank class mastery milestone is already connected to house renown and mastered-school access.

## Current gaps

1. **The school trees end too early.** Once the fighter reaches level 6 and completes the chosen two-node branch, later levels offer no deeper school-tree choices. The 80 nodes are a useful foundation but not a complete long-campaign build.
2. **Too many nodes are static arithmetic.** Most bonuses are flat damage, defense, signature damage, healing, weakening, or accuracy. Few skills create a distinct tactical decision, conditional opening, defensive response, positioning advantage, or resource trade-off.
3. **Branches need sharper identities.** The two paths should create different rhythms and responses, not simply distribute similar stat bonuses.
4. **The cost of commitment is opaque.** The permanent path choice is meaningful, but the player needs to see the full path and its future strengths before spending the first branch point. A limited retraining route may be justified, but should cost time, denarii, and lost momentum.
5. **Progression pacing is not fully audited.** XP income, skill-point supply, prerequisites, fighter level, weapon mastery, mentorship, and cross-school study must be evaluated together.
6. **Lanista progression is narrow.** It should offer distinct leadership approaches: direct command, tactical planning, personnel management, finance, recruitment, patronage, and political leverage. Avoid making one branch improve every arena and economic outcome simultaneously.
7. **Doctore progression is mostly passive.** Instructors should have recognizable teaching doctrines and conditions for transferring knowledge, preparing teams, or improving school-specific practice.
8. **Balance is not yet matrix-driven.** We need comparable builds across all 16 schools, each path, representative weapon sets, experience levels, team formats, and weather/arena contexts.

## Target school-tree architecture

Retain the current node IDs, effects, order, and save semantics. Extend each school from five nodes to nine as the first deepening pass:
- One foundational node at level 2.
- Two distinct paths, each containing four nodes at levels 4, 6, 8, and 10.
- Each branch should contain a recognizable martial doctrine, with situational strengths and deliberate weaknesses.
- Level 8 should deepen the chosen doctrine; level 10 should be a signature capstone that rewards specialization without making the school universally dominant.
- Keep exactly one path commitment per fighter unless a later, explicitly designed retraining system is purchased.
- Make each node description explain its actual mechanical effect and, where useful, the situation in which it matters.
- Do not use identical bonus packages across schools. Similar tactical roles are acceptable, but their conditions, counters, and trade-offs should differ.

Possible doctrine patterns include shield endurance versus counter-pressure; net control versus mobile harassment; measured duelling versus relentless pursuit; spear spacing versus formation anchoring; beast control versus tracking; heavy crossbow discipline versus mobile crew coordination; grappling control versus evasive boxing; and Spartan formation discipline versus counter-march pressure. These are examples, not mandatory labels.

## Tactical passive-effect framework

A deeper tree should not consist only of adding more damage and defense. Add a small, bounded vocabulary of conditional combat modifiers only when a complete trigger, effect, counter, and UI explanation can be specified. Candidate categories:
- **Tempo:** a modest recovery discount after a specific successful action, or an initiative gain after a clean evade.
- **Stamina doctrine:** lower cost for a school-defining action, offset by a weakness such as slower recovery after a failed attempt.
- **Counter doctrine:** limited bonuses after a parry, evade, stagger, or enemy overcommitment; never trigger on every attack.
- **Control:** stronger balance/pressure effects against an exposed or retreating target, with clear resistance and duration limits.
- **Range and footwork:** improved approach, retreat, or ranged repositioning under specific conditions rather than a universal speed increase.
- **Weapon handling:** conditional bonuses for a matching family or loadout; avoid stacking with cross-school and proficiency bonuses without a cap.
- **Team doctrine:** modest screening, coordinated openings, or protection effects that only apply with a living ally in the relevant role/formation.

The first tactical modifiers should use simple, deterministic predicates and remain visible in combat feedback. Do not add hidden attribute multipliers or unbounded memory. A passive that triggers should be attributable in events/logs for QA.

## Lanista progression direction

Expand the existing three branches without replacing skill IDs:
- **Command and battlefield doctrine:** orders, target calls, formation planning, tactical preparation, and command flexibility.
- **Household and personnel:** contracts, staff efficiency, food/storage resilience, recovery planning, recruitment and retention.
- **Influence and patronage:** better event opportunities, negotiated sponsorship, visitor outcomes, political audiences, and reputation management.

Trade-offs should be real. A lanista who dominates tactical command should not automatically receive the best market, staff, and political results. Add clear unlock thresholds and cap cumulative economic discounts/reward multipliers.

## Doctore specialization direction

Keep the Doctore as a person with one primary school and a teaching identity. Deepen the existing six skills through:
- Teaching style choices that trade breadth for school-specific depth.
- Focused weekly lesson plans (tempo, defense, weapon handling, formations, recovery) that consume instructor time.
- Better transfer of a limited number of techniques to a pupil when mentorship milestones and school mastery requirements are met.
- Veteran instructors who preserve knowledge, teach selected techniques, or prepare a team role.
- Clear capacity limits: the same instructor cannot personally specialize every fighter at once.

Avoid another generic training XP multiplier stack.

## Respecialization and player agency

A path choice should be informed and consequential:
- Preview all four future nodes on each branch before committing.
- Show the exact prerequisites, level gates, skill-point cost, mastery scaling, weapon compatibility, and tactical trigger.
- Consider a rare paid retraining service through a senior instructor, with a campaign-time cost, denarii fee, and partial loss of branch momentum. Never silently rewrite a fighter's career history.
- A fighter's personality, mentorship, background, and relationships may influence training opportunities, but should not silently override player-selected builds.

## Progression balance validation

Build a deterministic matrix with:
- All 16 schools and both paths.
- Novice, mid-career, and level-10+ builds.
- Minimal, typical, and optimized weapon proficiency.
- Representative matching and mismatching equipment.
- Solo duels, team encounters, chained pairs, chariots, and long multi-bout cards.
- Weather and footing variation.
- Mentor-supported and unsupported development.
- Equal campaign time and equal spending assumptions.

Track win rate, average fight duration, damage dealt/taken, stamina spent, knockdowns, parries, evasions, disarms, range control, recovery cost, and AI adaptability. Investigate matchup outliers instead of flattening every school toward identical performance. Ensure both paths have a meaningful reason to exist.

## Implementation sequence

1. Correct the inventory/count and document the baseline without changing existing skill identifiers.
2. Add the first level-8 and level-10 branch nodes to a representative set of contrasting schools; verify UI, saving, unlock logic, and combat effects.
3. Add a bounded conditional-modifier framework with deterministic unit tests and event/log attribution.
4. Complete the same expansion across the remaining schools, using school-specific effects and matchup counterplay.
5. Deepen Lanista and Doctore branches with distinct active choices and operational trade-offs.
6. Add a clear path preview and evaluate a costly respecialization service.
7. Build and run the repeatable progression/balance matrix; tune XP and skill point pacing only from those results.
8. Document migration, balance results, known outliers, and browser/Electron QA.

## Non-negotiable compatibility

- Preserve all existing skill IDs and learned fighter.skills values.
- Preserve current schoolPath and only infer it from old learned skills when safe and unambiguous.
- Keep masteredSchools, weapon proficiencies, cross-school discipline, mentorship, Doctore skills, and Lanista skills as separate systems.
- Migrate saves by adding new optional data only; never reset skill points or erase learned techniques.
- Every new mechanical effect must have bounded inputs, deterministic tests, and visible feedback.
