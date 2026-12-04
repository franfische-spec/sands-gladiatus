# Phase 01 — Gladiator Identity, Personality, and Motivation

**Status:** Specification drafted; not yet implemented in game code.
**Dependency:** Import and inspect the Iteration 07 source before implementation.

## Goal
Make gladiators distinct, persistent people whose backgrounds, temperaments, and goals produce observable differences in training, discipline, tactical tendencies, and long-term development. This system must strengthen the ludus gameplay loop, not displace it.

## Data model proposal
Keep the model compact and serializable. Exact field names and integration points must be adapted after inspecting the existing fighter model and save format.

- `identity`: stable ID, name, age/birth year, origin, social/legal background, prior occupation or experience.
- `personality`: bounded traits (0–100), generated with archetype-informed distributions rather than independent uniform rolls.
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
- Loyalty: tendency to honor bonds and commitments (relationship system will later refine this).
- Sociability: ease of forming and maintaining social bonds.
- Self-control: resistance to provocation and impulsive decisions.
- Adaptability: ability to adjust tactics and training to new conditions.

Traits should be tendencies, not deterministic labels. Situational context, training, injuries, morale, and player orders can override them.

## Motivation model
Possible goals include survival, freedom, wealth, glory, revenge, protecting another person, recognition, defeating a rival, authority, and leaving a legacy. Motivations need progress signals and should change only after meaningful events or sustained unmet/fulfilled goals. Do not reroll motivations every day or month.

## Generation rules
- Generate coherent combinations using weighted archetypes/backgrounds and bounded variation.
- Ensure backgrounds are historically and world-state appropriate to the campaign setting.
- Keep exceptional individuals rare and explain their distinction through background, capability, or history.
- Avoid hidden permanent power inflation: personality should primarily alter choices and preferences, not grant free raw-stat superiority.
- Use seeded randomness where the existing architecture permits reproducible tests.

## Evolution rules
Personality changes gradually, with caps and resistance to single-event swings. Significant experiences can shift traits: repeated humiliation may increase resentment-related responses; surviving danger may increase confidence; bereavement may reduce sociability; sustained acclaim may increase pride. Relationship-specific emotions belong in Phase 02 and should not be conflated with stable personality.

## Gameplay integration
- Training: discipline and ambition influence consistency and effort; patience and adaptability affect learning preferences.
- Combat AI: courage, aggression, patience, and adaptability influence risk and tactical selection within the combat system's existing constraints.
- Management: motivations influence reactions to conditions, rewards, punishments, and opportunities.
- Morale and events: personality shapes the response to events but does not replace the morale system.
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
10. Run the full existing regression suite.

## Implementation sequence
1. Audit existing fighter objects, combat decision code, training logic, save/load, and UI.
2. Write a concise integration plan naming exact existing files/functions.
3. Implement identity generation and normalization first.
4. Add personality hooks to one existing gameplay loop at a time.
5. Add motivation progress and event-driven evolution.
6. Add persistence migration and UI presentation.
7. Add tests, run the full suite, and document measured results.

## Out of scope for Phase 01
Relationships and rivalries, full event chronology, injury consequences, mentorship, retirement, and dynastic legacy are later phases. Phase 01 should expose clean extension points without implementing those systems prematurely.