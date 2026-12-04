# Progression simulation — economy-aware baseline

The reproducible model lives in `scripts/progression-simulation.cjs`. Run it with:

```sh
node scripts/progression-simulation.cjs
node --test tests/progression-simulation.test.cjs
```

The output contains two matrices:
- **Baseline matrix:** 18 cohorts covering 52, 104, and 260 weeks; 2, 6, and 12 active pupils; starting and maximum training facilities.
- **Policy matrix:** 72 cohorts adding two Doctore skill-investment policies and same-school versus mixed-school pupils.

## Rules taken from the game

The simulator calls the live functions in `game-core.js`, rather than reimplementing balance constants:
- Fighter XP: `dailyExperience` and `dailyTrainingExperience`.
- Doctore XP: `doctoreDailyExperience`, using active pupils (the instructor is excluded).
- Doctore skill ranks: `doctoreSkillUnlock` and `doctoreEffects`.
- Foreign-school instruction: `advanceMentorship`.
- Facility prices: `UPGRADES` cost arrays.

It models seven daily ticks per week. Personality is neutral, bonds are absent, and no weather, temporary events, manual drills, combat rewards, injuries, downtime, deaths, recruitment, or cash-flow constraints are applied. Doctore XP is awarded after pupil training each day, so a newly earned skill rank affects the next day's lesson, matching the live daily loop.

## Facility investment

The maximum training package costs **805 denarii** before discounts:
- Training yard III: 305 denarii total.
- Doctore quarters III: 500 denarii total.

Together they add **18 daily XP per pupil** (12 from the training yard and 6 from Doctore quarters). At six pupils, that is 108 extra XP per day or 39,312 extra XP over 52 weeks. This is a gross XP comparison, not a return-on-investment forecast: campaign income, food costs, recruitment, and alternative uses of denarii are deliberately excluded.

| Pupils | Extra XP / day | Extra XP / 52 weeks | Denarii per 1,000 extra XP |
|---:|---:|---:|---:|
| 2 | 36 | 13,104 | 61.43 |
| 6 | 108 | 39,312 | 20.48 |
| 12 | 216 | 78,624 | 10.24 |

The larger house receives much more XP from the same fixed facility investment. That is an economy-scale effect worth checking against how quickly a player can afford barracks and training upgrades.

## Doctore specialization policies

The model compares two explicit spending priorities:

1. **Training specialist:** Patient Teacher ranks I–III, then Schoolmaster ranks I–III. This costs six Doctore skill points. At full investment, Patient Teacher adds +6 daily XP to every pupil; Schoolmaster adds another +6 daily XP only to pupils in the instructor's school.
2. **Combat specialist:** Drillmaster I–III, Tactical Lessons I–III, then Conditioning I–III. This costs nine points and yields +3 signature-technique damage, +6 daily recovery, and daily precision practice. It deliberately adds no training XP.

The 52-week Doctore XP economy is:
| Pupils | Doctore XP / week | Skill points earned in 52 weeks | Training package complete |
|---:|---:|---:|---|
| 2 | 14 | 7 | Around week 43 |
| 6 | 21 | 10 | Around week 29 |
| 12 | 28 | 14 | Around week 22 |

This exposes a real trade-off: a small school can complete the six-point training package within a year, but cannot fully fund the nine-point combat package in the same period. Larger schools can fund either path sooner. The Doctore does not earn skill points from pupil XP; their own teaching XP is a separate progression track.

## School match and mentorship

Schoolmaster's XP bonus is conditional, not universal. The policy matrix reports both:
- **Same-school:** every pupil matches the instructor and receives the Schoolmaster bonus.
- **Mixed-school:** pupils do not match and receive only Patient Teacher's universal bonus.

The mixed-school mentorship cohort assumes a level-10 instructor whose school is already mastered. The live `advanceMentorship` helper transfers that foreign-school knowledge after 21 daily mentorship ticks; same-school cohorts complete native-school instruction without a foreign-school transfer. The transfer is reported separately from XP: it does not grant free class skill points, and each pupil still needs to spend a point to equip a foreign passive.

## Balance implications — do not change values yet

1. **Training facilities compound quickly.** Their fixed cost benefits every pupil every day. Test the actual campaign cash-flow and roster-capacity path before reducing XP or increasing prices.
2. **Schoolmaster is powerful but conditional.** Its value depends on how many pupils share the Doctore's school. A single-school roster and a mixed roster should not be balanced as if they receive the same bonus.
3. **Doctore skill investment creates a meaningful fork.** Training-first accelerates levels and class-skill points; combat-first improves technique damage, recovery, and focused practice. The two packages should be compared in seeded combat and long-run roster simulations before tuning.
4. **Mentorship is a knowledge unlock, not an XP multiplier.** Its main value is access to foreign-school passives and a long-term identity choice.
5. **No live skill or XP values were changed.** This model establishes comparable, deterministic evidence before balance edits.

## Next simulation pass

Add cash-flow and roster survival, including grain upkeep, recruitment and barracks capacity, arena income, manual training costs, injuries/downtime, Doctore retirement/legacy bonuses, bond modifiers, and a realistic school distribution. Then compare native specializations and borrowed passives across seeded combat contexts.

## Household upkeep and injury stress matrix

The JSON output now includes `householdEconomyMatrix`: 45 cohorts across 52/104/260 weeks, 2/6/8/10/12 active fighters, and three infrastructure profiles. This uses live `dailyGrain`, `dailyKitchenProvision`, `maxRosterCapacity`, `remainingInjuryDays`, and `UPGRADES` costs.

- **Bare:** no Granary, Kitchen, Barracks, or training upgrades.
- **Ration:** Granary II and Kitchen III, isolating food infrastructure.
- **Full:** the ration package plus Barracks III and maximum training facilities.

The model starts with 100 food, excludes arena income and family upkeep, and treats a 10-day injury as a single illustrative interruption. It reports daily consumption/production, net food flow, food-stock exhaustion, roster-capacity validity, total upgrade investment, and estimated base XP lost to injury. It deliberately does not claim a cash-flow forecast because the campaign's bout rewards and market prices are event-dependent.

### New balance finding

At Granary II, ordinary fighter upkeep is zero. Kitchen III then adds six food per day, so the combined package produces a surplus before family upkeep. A bare six-fighter house with 100 food exhausts that stock in eight days. This is a significant economic breakpoint and deserves seeded campaign testing before changing prices or effects.

### Injury downtime

A 10-day injury becomes 9 daily ticks at Medicus 0 and 8 ticks at Medicus II. At a base 8 XP per day, that is 72 versus 64 base XP lost. Actual losses vary with Doctore, weather, personality, bonds, and the fighter's schedule.

The next pass should ingest representative denarii and grain-market outcomes from real seeded campaign runs. Until then, treat this as an operating-pressure model, not a full profitability model.

The household matrix also models the campaign's deterministic shortage feedback: each day without sufficient food costs 12 morale; once morale falls below 25, the house loses 3 denarii per day. For a bare six-fighter house starting with 100 food and 100 morale, the model finds eight fully supplied days, then 356 shortage days over the first year, morale falling to zero, and 350 days of the low-morale treasury penalty (1,050 denarii). This is a stress-test projection with no market purchases or arena income, not a prediction that a normal player should starve for a year.

### Market-based payback estimate

The simulator now reads the grain offer and regional price from `Core.MARKET_ITEMS.grain` and `Core.marketCost`, then compares the food infrastructure with a bare ludus. In Rome, with no market discounts, the offer is 24 portions for 10 denarii. Granary II + Kitchen III costs 555 denarii and changes the daily food balance by:
- 2 active fighters: 10 portions saved per day; approximately 134 days to recover the upgrade cost.
- 6 active fighters: 18 portions saved per day; approximately 74 days to recover the upgrade cost.
- 12 active fighters: 30 portions saved per day; approximately 45 days to recover the food-upgrade cost, **excluding Barracks III**, which is required to house twelve active fighters.

These are gross avoided-purchase estimates assuming every saved portion would otherwise be bought at the current Rome baseline price, with no discounts, family upkeep, or market access constraints. The result strongly suggests the ration infrastructure may pay for itself within a season, especially in larger houses. It is now a measurable balance question rather than a guess.
