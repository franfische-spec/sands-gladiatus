# P7B — A day inside the ludus

This slice extends the living courtyard without changing the campaign's weekly turn.

## Daily timetable

The estate now presents four descriptive periods: dawn, morning, afternoon and evening. Gladiator entries are derived from the current P7 routine snapshot, so injuries, Doctore instruction, apprenticeships, bonds, personality, motivations and weather still determine what appears in the yard.

Facility and veteran appointments surface matching household roles:
- Kitchen hands prepare the ration when the kitchen is built.
- Stable hands tend and exercise horses when the stables are available.
- Medicus staff or a named Veteran Medicus handle care.
- Armory hands maintain the school's equipment when the armory is available.
- Thermae attendants prepare the baths when the baths are built.
- The appointed Doctore leads instruction.

These are role-level schedule entries, not individually persistent servant NPCs. No new characters, pathfinding, clock ticks or random simulation are introduced. The timetable is presentation-only and does not grant extra training, healing or resources.

## Lanista's seven-day agenda

Before closing the week, the player may cycle the order for each of the seven daily simulation steps:
- **Ordinary rhythm:** leave the normal daily simulation unchanged.
- **Supervised drill:** increase that day's training experience by 15%.
- **Recovery watch:** add 3 HP to that day's normal recovery.
- **Household supper:** gain 5 morale if the stores can cover 2 additional food portions; otherwise the supper is postponed and the normal ration remains authoritative.

Each planned order is used once, in its selected day slot, then the plan resets. Older saves receive seven ordinary days. Orders use the existing seven-step weekly simulation, and the campaign never asks the player to advance one day at a time.

## Verification and guardrails

The new core helpers are deterministic, validate malformed agendas, avoid random calls, and do not mutate the presentation inputs. The food-consuming supper cannot bypass the existing grain shortage rules. The schedule reports generic staff roles from actual facility/veteran availability rather than inventing named employees.
