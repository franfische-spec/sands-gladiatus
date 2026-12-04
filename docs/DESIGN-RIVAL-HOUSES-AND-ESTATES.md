# Design — Rival Houses, Lanistae, and a Multi-City Estate Empire

## Founding premise

The campaign opens with an inheritance, not a ready-made empire. The protagonist receives a modest legacy and a difficult choice: sell the remaining assets or invest the inheritance in purchasing a neglected ludus. The player names the protagonist before the story begins. The first property is run-down, short on funds, poorly equipped, and largely unknown. The first long-term objective is to restore the house and turn its gladiators into legends.

The inheritance should establish relationships and complications rather than provide effortless wealth: outstanding debts, a damaged reputation, an old obligation, a disputed asset, or a former associate can become the opening story hook. The player should be able to define the protagonist's name and, later, shape their values and public identity through decisions.

## Design hierarchy

The core remains the ludus and its gladiators. Rival houses, politics, property ownership, and covert intrigue deepen the management fantasy; they must not displace fighter training, preparation, arena contests, care, and legacy.

## Rival lanistae and houses

Each rival owner is a persistent character rather than a rotating encounter template. A rival profile should include:
- Identity, age, family, origin, public persona, private motives, temperament, and ambition.
- House resources: denarii, grain, equipment, staff, fighters, facilities, debt, property, and reputation.
- A roster with fighter identities, relationships, injuries, careers, specializations, and records.
- Relationships to the player, other lanistae, patrons, magistrates, artisans, and civic factions.
- Memories of specific events: fair dealing, insults, stolen opportunities, shared victories, betrayals, debts, violence, and favors.

Rival houses act between player-facing weekly turns. Their activity should be lightweight and event-driven, with simulation detail proportional to proximity and relevance. They may recruit, train, enter events, suffer casualties, make money, lose money, buy property, form alliances, decline, merge, or disappear. The player should not be the only house whose story advances.

## Visits, negotiations, and intrigue

A visit is a social scene with an identifiable reason and stakes. Owners may arrive to:
- Offer a fighter transfer, loan, contract, exhibition, or joint arena event.
- Negotiate equipment, artisans, training, sponsorship, or property.
- Request repayment, settle a debt, demand satisfaction, propose an alliance, or seek reconciliation.
- Recruit from the player's household, test the player's reputation, threaten, or provoke.

Negotiation should consider reputation, wealth, relationship history, leverage, the owner's personality, and the value of the offer. Agreements should persist with terms, deadlines, witnesses, and breach consequences.

The intrigue layer may include espionage, blackmail, bribery, sabotage, staged accidents, duels, and assassination attempts as fictional strategy-game actions. These are not guaranteed buttons with predictable outcomes. They need costs, evidence, witnesses, suspicion, discovery, legal and political consequences, retaliation, and long-term memory. A failed plot may create a feud, investigation, loss of status, confiscation, or danger to the player's own household. A successful plot may still leave rumors and obligations.

## Real estate and multi-city expansion

The player can gradually build a portfolio beyond the original ludus. Possible asset categories include:
- Ludus compounds: recruit capacity, training specialization, arena access, and local prestige.
- Villas and urban residences: family comfort, hosting, status, and social access.
- Workshops and smithies: equipment supply, repairs, commissions, and artisan employment.
- Stables and transport yards: horses, chariots, logistics, and animal contracts.
- Warehouses, shops, and trading businesses: storage, market access, and income.
- Agricultural estates: grain, livestock, labor, and seasonal yields.

Properties have location, purchase price, condition, capacity, staff, upkeep, income, security, local contacts, history, and upgrade paths. They can be purchased, sold, leased, inherited, repaired, improved, contested, or lost.

Cities should not be cosmetic map labels. Each location needs a distinct economy, arena reputation, local customs and law, political landscape, travel cost, regional events, artisan network, property market, and set of rival houses. A property in Capua should create different opportunities and pressures from one in Rome, Carthage, Alexandria, or another city.

Travel between cities should consume time and resources and create opportunities for encounters, contracts, rumors, and danger. Avoid turning every property into passive income; ownership should add meaningful management choices and reinforce the player's house identity.

## Weekly campaign rhythm

The player-facing campaign cadence is weekly, not a daily click loop. Each turn represents seven in-world days simulated internally. Each season lasts 13 weeks, and a campaign year lasts 52 weeks (364 simulated days). The weekly report should summarize:
- Fighter training, mastery progress, injuries, recovery, morale, relationships, and notable personal events.
- Household food, wages, upkeep, property income, debt, repairs, and market changes.
- Visitor audiences, rival-house moves, offers, rumors, contracts, and civic developments.
- Season, weather, city events, and upcoming arena opportunities.

The player can still inspect individual dates and event timestamps in the chronicle, but the primary decision rhythm is one meaningful week at a time. Major arena events, urgent offers, and time-limited crises may interrupt the cadence when appropriate.

## First implementation order

1. Persist a campaign founder identity and opening inheritance choice.
2. [x] Add named rival lanistae with persistent house resources, rosters, reputation and bounded memory.
3. [x] Advance rival houses each campaign week and allow unlocked rivals to host arena invitations.
4. [x] Connect rival-lanista visitors and arena outcomes to persistent relationships.
5. Add negotiation types with explicit agreement terms.
6. Add city ownership and one purchasable non-ludus asset before expanding the full portfolio.
7. Expand intrigue options with discoverability and consequence systems.
8. Extend to multiple properties, cities, succession disputes, and centuries-long simulation.

## Guardrails

- The player's gladiators and ludus remain the center of the experience.
- Rival owners must have believable goals and limits; they should not exist only to reward or punish the player.
- Do not make all rival interactions hostile. Respect, friendship, trade, patronage, and alliance should be viable.
- Avoid unbounded NPC or property simulation. Use deterministic schedules, bounded histories, and event-driven updates.
- Save migrations must preserve existing campaigns and gracefully initialize new fields.
- The story should allow compassionate, pragmatic, ruthless, and opportunistic play without forcing a single moral route.
