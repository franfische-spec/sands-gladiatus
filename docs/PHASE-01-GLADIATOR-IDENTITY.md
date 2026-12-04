# Phase 01 — Gladiator Identity, Personality, and Motivation

**Status:** In progress. Initial persistent profile layer implemented; behavior integration and long-term evolution remain pending.
**Dependency:** Iteration 07 source is imported and inspected.

## Goal
Make gladiators distinct, persistent people whose backgrounds, temperaments, and goals produce observable differences in training, discipline, tactical tendencies, and long-term development. This system must strengthen the ludus gameplay loop, not displace it.

## Existing systems to preserve
The recovered Iteration 07 baseline already contains several systems that Phase 01 must extend rather than duplicate:
- Persistent barracks friendships and rivalries, including discipline effects.
- Individual loyalty and fear values, including moral-event consequences.
- Persistent scars and a short injury chronicle.
- A Doctore career with teaching specializations and pupil development.
- A house chronicle that retains fighters who leave or die.

Before implementation, map these fields and their update paths. Do not create a second loyalty meter, duplicate relationship graph, duplicate injury log, or competing mentorship model. Personality should explain stable tendencies; existing loyalty/fear and relationship values should continue to represent their own game states.

## Data model proposal
Keep the model compact and serializable. Exact field names and integration points must be adapted after inspecting the existing fighter model and save format.

- `identity`: stable ID, name, age/birth year, origin, social/legal background, prior occupation or experience.
- `personality`: bounded enduring traits (0–100), generated with archetype-informed distributions rather than independent uniform rolls.
- `motivations`: one primary and optionally one secondary goal, each with intensity, progress signals, and current status.
- `temperamentState`: short-lived emotional/context state kept separate from enduring personality.
- `biography`: concise background plus references to significant events; avoid duplicating the full event log.

## Initial personality dimensions
Use a small set of interpretable dimensions, each with gameplay hooks:
- Courage: willingness to hold position or accept danger.
- Ambition: effort toward advancement and status-seeking.
- Pride: response to public humiliation and perceived disrespect.
- Discipline: consistency in following training and orders.
- Aggression: preference for initiative and high-risk opportunities.
- Patience: willingness to wait, conserve energy, and follow a plan.
- Sociability: ease of forming and maintaining social bonds.
- Self-control: resistance to provocation and impulsive decisions.
- Adaptability: ability to adjust tactics and training to new conditions.

**Loyalty is intentionally not listed as a new personality meter:** integrate with the existing loyalty state and relationship system. Personality may influence how loyalty changes or how commitments are interpreted, but must not create a competing value.

Traits should be tendencies, not deterministic labels. Situational context, training, injuries, morale, existing relationships, and player orders can override them.

## Motivation model
Possible goals include survival, freedom, wealth, glory, revenge, protecting another person, recognition, defeating a rival, authority, and leaving a legacy. Motivations need progress signals and should change only after meaningful events or sustained unmet/fulfilled goals. Do not reroll motivations every day or month.

## Generation rules
- Generate coherent combinations using weighted archetypes/backgrounds and bounded variation.
- Ensure backgrounds are historically and world-state appropriate to the campaign setting.
- Keep exceptional individuals rare and explain their distinction through background, capability, or history.
- Avoid hidden permanent power inflation: personality should primarily alter choices and preferences, not grant free raw-stat superiority.
- Use seeded randomness where the existing architecture permits reproducible tests.

## Evolution rules
Personality changes gradually, with caps and resistance to single-event swings. Significant experiences can shift traits: repeated humiliation may increase resentment-related responses; surviving danger may increase confidence; bereavement may reduce sociability; sustained acclaim may increase pride. Relationship-specific emotions belong to the existing bond system and must not be conflated with stable personality.

## Gameplay integration
- Training: discipline and ambition influence consistency and effort; patience and adaptability affect learning preferences.
- Combat AI: courage, aggression, patience, and adaptability influence risk and tactical selection within the combat system's existing constraints.
- Management: motivations influence reactions to conditions, rewards, punishments, and opportunities.
- Morale and events: personality shapes the response to events but does not replace morale, loyalty, fear, or relationship systems.
- Doctore/mentorship: use existing teaching progression as a source of meaningful experience; do not build a parallel instructor system.
- UI: show a readable profile and motivations; keep exact hidden values optional if uncertainty is part of the intended design.

## Persistence and compatibility
Inspect the actual save structure first. Add defaults/migration for older saves. Use stable IDs. Never rely on array positions as identity. Validate imported data and clamp trait values to 0–100. Keep event history bounded or summarized; this phase stores only identity and concise biography fields.

## Acceptance tests
1. Generate at least 100 fighters and verify valid, non-identical identities and bounded trait values.
2. Verify generated backgrounds and traits are coherent with supported campaign contexts.
3. Verify personality changes training/combat tendencies without bypassing player orders or core rules.
4. Verify motivations influence behavior and do not churn without meaningful causes.
5. Verify a single ordinary event cannot cause an extreme personality swing.
6. Verify deterministic seeded generation where supported.
7. Verify save/load round-trip preserves identity, traits, and motivations.
8. Verify legacy saves receive safe defaults and remain loadable.
9. Verify no systematic free-stat advantage is granted by a personality archetype.
10. Verify existing loyalty, fear, friendship, rivalry, scars, chronicle, and Doctore progression remain intact and are not duplicated.
11. Run the full existing regression suite.

## Implementation sequence
1. Audit existing fighter objects, combat decision code, training logic, save/load, UI, and the systems listed above.
2. Write a concise integration plan naming exact existing files/functions and existing fields to reuse.
3. Implement identity generation and normalization first.
4. Add personality hooks to one existing gameplay loop at a time.
5. Add motivation progress and event-driven evolution.
6. Add persistence migration and UI presentation.
7. Add tests, run the full suite, and document measured results.

## Out of scope for Phase 01
A complete expanded relationship model, full event chronology, new injury model, new mentorship model, retirement, and dynastic legacy are later phases. Existing baseline implementations of relationships, injuries/scars, and Doctore mentorship must be preserved and can be extended in their respective phases.

## Implementation log — first slice

Implemented after the Iteration 07 source import:
- `LudusCore.createGladiatorProfile` creates a stable profile from a fighter's stable ID, name, school, background, and existing legacy trait. The same fighter input produces the same generated profile.
- Identity records age, origin, social/legal background, prior experience, and recruitment day. Uncertain historical details are marked as uncertain rather than fabricated.
- Nine bounded personality dimensions are generated with small class/stat and legacy-trait influences. They are descriptive tendencies only at this stage; no free combat-stat bonuses are granted.
- Two distinct motivations are assigned from ten possible goals, with intensity, progress, status, priority, and start day fields.
- Existing profiles are normalized and retained; legacy fighters receive profiles during save loading. New standard and rare recruits receive profiles immediately.
- The roster surfaces age, origin, primary motivation, and a concise biography.
- Added focused deterministic, bounds, migration, malformed-data, and no-stat-inflation tests.

Verification on the recovered source workspace: `node --test tests/*.test.cjs` passed **61/61**; `node --check` passed for changed JavaScript files. This does not verify a real browser session or Windows package.

Still pending: event-driven motivation progress, gradual personality change, training/combat AI hooks, richer historical background generation, real campaign save fixtures, and browser UI inspection. Existing loyalty, fear, bonds, scars, injury history, and Doctore systems remain separate and are not duplicated.


Additional generation check: a 120-fighter same-school sample confirms stable unique identities, varied primary motivations, and a spread of personality values. Motivation selection is class-informed but randomized deterministically per fighter, avoiding identical goal pairs for every member of a school.

The roster now also displays the three strongest personality dimensions as a concise temperament readout, alongside age, origin, and the primary motivation.

GitHub Actions verification on the imported checkout: **62/62 tests passed on Ubuntu** (including the packaging no-auto-publish guard and the 120-fighter generation sample). Windows test and packaging jobs are being rerun against the latest profile changes.


## Implementation log — first gameplay hooks (2026-12-04)

- Daily training effort now responds to discipline and ambition, with neutral defaults for legacy fighters and a strict ±10% ceiling. Existing Doctore lessons, divine effects, and practice cadence remain intact.
- Autonomous combat now considers courage and self-control when deciding when to guard, aggression and ambition when deciding when to spend a signature technique, and patience/adaptability when choosing a feint over a strike.
- These hooks change preferences and effort, not base combat attributes. Direct player commands remain authoritative.
- Added focused regression coverage for distinct autonomous choices, neutral/missing personality fallbacks, and bounded training effort.
- GitHub Actions on Ubuntu and Windows passed **64/64 tests** on commit bd268fbf91676f726462846010c370ef344be49f.
- Windows installer packaging still needs to be rerun against this newer gameplay-hook commit; the previously successful hosted build predates these hooks.


## Implementation log — event-driven motivation and gradual development (2026-12-04)

- Motivation progress now responds to arena victories/defeats, daily training, freedom, family reunification, fair bonuses, medical care, shared winnings, confiscation, torture, and execution.
- Progress applies only to matching active goals, is capped at 100, and marks a goal fulfilled without rerolling it.
- Stable personality changes require accumulated experience: every 14 training days can improve discipline; every three arena victories can improve pride/ambition; every three defeats can reduce courage and improve patience. All traits remain clamped to 0–100.
- Added persistent, normalized development counters so progression survives legacy save migration and reloads.
- The roster now displays progress for the primary motivation.
- GitHub Actions on commit 9d6011b7f0a0803f1d9353b995e147b806231326: **71/71 passed on Ubuntu and 71/71 on Windows**.
- Browser visual inspection and long-run campaign save/load stress tests remain outstanding.

- Added a 500-day simulated campaign stress test; personality, motivations, and development counters remain bounded and survive profile normalization.


## Implementation log — social temperament hook (2026-12-04)

- Existing reciprocal barracks bonds now use both fighters’ sociability and self-control to shape the chance that a shared drill becomes respect or conflict.
- The effect is bounded and affects only the encounter outcome; bond affinity values, relationship persistence, and the existing social-event trigger remain unchanged.
- Added a deterministic regression test for high- and low-sociability pairs.
- Verification on this newest commit is pending; do not treat the previous 71/71 result as covering this change.
