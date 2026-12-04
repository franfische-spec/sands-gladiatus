# Arena combat formats

## Format catalogue

The data model now covers every pairing from 1v1 through 5v5, including unequal sides. This includes 5v4, 4v5, 2v3, 3v2, 1v4, 4v1, and all other combinations in that range. Named aliases remain available for the classic duel, paired combat, three-a-side melee, five-a-side melee, and three-against-one champion hunt.

Custom formats can be constructed up to 8 combatants per side, with an optional boss designation when the opposing side contains one fighter. The roster validator requires the exact number of eligible participants and rejects duplicates, injured or dead fighters, freed/executed fighters, and the currently assigned Doctore.

## Tactical identity

| Format | Intended gameplay |
|---|---|
| 1v1 | Classic champion duel and baseline balance |
| 2v2 / 2v3 / 3v2 | Partner support, focus fire, outnumbered survival |
| 3v3 / 3v1 | Role coverage or a boss hunt |
| 4v1 / 4v5 / 5v4 | Uneven pressure, protection and coordinated target selection |
| 5v5 | Full roster engagement and formation play |
| Custom up to 8 per side | Future event cards, rival-house battles and special scenarios |

## Design requirements for the live combat engine

- Every gladiator remains an individual persistent fighter. HP, injuries, scars, experience, motivations, relationships, and career history are never collapsed into a team health bar.
- The player chooses the participating gladiators. Fighters who are fallen, freed, executed, Doctore-assigned, dead, or still injured cannot be fielded.
- Manual control and autonomous behavior must both support multiple friendly fighters.
- Target selection must be explicit and meaningful. Team AI should consider threats, vulnerable opponents, class matchups, ally pressure, and rescue opportunities.
- Bonds should matter contextually: trusted partners may coordinate or protect one another; resentment and rivalry can create hesitation, reckless challenges, or refusal to assist.
- Boss encounters need bespoke behavior and phases rather than merely multiplying HP.
- Rewards and renown should account for format difficulty without making large teams an automatic economic exploit.
- Wounds, deaths, records, and shared events must be recorded for every participant.
- Existing saves must migrate safely; an active legacy 1v1 run must remain resumable.

## Ludus construction

The estate now presents every existing facility as a visible building within the property view. Four additional buildings have functional effects:

- **Thermae:** adds 2 HP to daily recovery per level.
- **Expanded barracks:** increases active gladiator capacity by two per level, starting from six.
- **Communal kitchen:** prepares two additional food portions each day per level.
- **Stables:** reduces arena entry costs by one denarius per level, to a minimum of two.

The original medicus, training yard, granary, armory, and Doctore quarters remain in place. Facility levels are normalized during legacy save loading.

## Implementation status

Implemented and committed:
- Data-driven format catalogue for all 1v1–5v5 pairings, including asymmetrical teams.
- Bounded custom format creation up to 8v8.
- Exact team-roster validation and eligibility checks.
- A pure multi-combatant round resolver that handles player actions, autonomous actions, target choice, guard, signature techniques, enemy retaliation, victory/defeat states, and a small trusted-partner coordination bonus.
- Visible estate building grid with facility levels, descriptions, and direct expansion actions.
- Four new functional facilities and legacy-save defaults.
- Automated tests for uneven formats, custom formats, boss designation, and facility effects.

Not yet implemented:
- Wiring the team round resolver into the live arena state machine and animations.
- Multi-select team lineup and target selection UI.
- Ally/enemy AI, team formations, boss phases, per-combatant injuries/deaths, and team rewards.
- Long-run multi-team save/load testing.

The existing arena run loop is still single-fighter versus single-enemy. The format catalogue and estate buildings are real code changes, but they must not be described as completed team combat until the engine integration lands.
