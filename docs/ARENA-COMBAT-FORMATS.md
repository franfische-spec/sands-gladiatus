# Arena combat formats

## Design intent

Arena formats are part of the same ludus simulation as recruitment, training, injuries, relationships, morale, finances, reputation, and long-term gladiator development. They are not cosmetic variants of the current duel.

## Planned formats

| Format | Sides | Tactical identity |
|---|---:|---|
| Single combat | 1 vs 1 | Classic champion duel and baseline balance |
| Paired combat | 2 vs 2 | Protection, focus fire, partner trust, rivalry |
| Three against three | 3 vs 3 | Role coverage, target selection, team cohesion |
| Five against five | 5 vs 5 | Roster depth, formations, fatigue, coordinated pressure |
| Champion hunt | 3 vs 1 | A single arena boss with superior durability, threat and special behavior |

Additional future event rules can combine with these formats: uneven teams, beasts, waves, survival, escort/protection, rival-house teams, and special arena hazards.

## Combat design requirements

- Each gladiator remains an individual persistent fighter. HP, injuries, scars, experience, motivations, relationships, and career history must not be collapsed into a team health bar.
- The player chooses the participating gladiators. Fighters who are fallen, freed, executed, Doctore-assigned, or still injured cannot be fielded.
- Manual control and autonomous behavior must both support multiple friendly fighters.
- Target selection must be explicit and meaningful. Team AI should consider threats, vulnerable opponents, class matchups, ally pressure, and rescue opportunities.
- Bonds should matter contextually: trusted partners may coordinate or protect one another; resentment and rivalry can create hesitation, reckless challenges, or refusal to assist.
- Boss encounters need bespoke behavior and phases rather than merely multiplying HP.
- Rewards and renown should account for format difficulty without making large teams an automatic economic exploit.
- Wounds, deaths, records, and shared events must be recorded for every participant.
- Existing saves must migrate safely; an active legacy 1v1 run must remain resumable.

## Implementation status

The first foundation is committed:
- Five data-driven format definitions: 1v1, 2v2, 3v3, 5v5, and 3v1 boss.
- A shared roster-validation helper that filters ineligible or duplicate fighters and validates both sides.
- Automated tests for format definitions, roster sizing, eligibility filtering, duplicate prevention, and safe fallback behavior.

This is **not yet a playable multi-combatant system**. The current arena loop still resolves one player fighter against one enemy. The next implementation step is the team combat engine and its UI integration; the format definitions must not be presented as completed gameplay until that work lands and is tested.
