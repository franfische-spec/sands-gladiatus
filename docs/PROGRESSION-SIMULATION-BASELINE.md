# Progression simulation — deterministic baseline

Generated from the live progression helpers in `game-core.js` by `scripts/progression-simulation.cjs`.

## Scope and assumptions

- 52, 104, and 260 campaign weeks; 2, 6, and 12 pupils; starting and maximum training facilities (18 cohorts).
- Seven daily ticks per campaign week.
- Fighter XP uses `dailyExperience` at neutral personality and excludes events, mentorship, combat rewards, downtime, and deaths.
- Lanista receives the existing 3 XP per day (21 per week).
- Doctore XP uses `doctoreDailyExperience`, with no Doctore skill-rank XP bonus or retired-instructor bonus. The helper caps counted pupils at 11.
- This is an XP-economy ceiling/floor model, not a campaign survival or affordability simulation. It does not model purchases, recruitment, injuries, school transfers, or player allocation decisions.

## Key findings

| System | Starting facilities | Maximum training facilities |
|---|---:|---:|
| Fighter XP per week | 56 | 182 |
| Fighter weeks to level 10 / school mastery | 17 | 5 |
| Lanista XP per week | 21 | 21 |
| Lanista weeks to reach 18 total points (including the starting point) | 81 | 81 |

Doctore teaching pace is roster-sensitive and independent of facility upgrades:

| Pupils | Daily XP | Weekly XP | Weeks to 18 points |
|---:|---:|---:|---:|
| 2 | 2 | 14 | 129 |
| 6 | 3 | 21 | 86 |
| 12 (11 counted) | 4 | 28 | 65 |

At 52 weeks, the model yields 11 Lanista points including the starting point. Doctore earns 7, 10, or 14 points with 2, 6, or 12 pupils respectively. Fighter skill points vary sharply with facility investment: 29 per fighter at starting facilities and 94 at maximum training facilities.

## Interpretation and next balance questions

1. **Training facilities dominate fighter mastery timing.** Moving from no upgrades to both level 3 facilities cuts the modelled time to level 10 from 17 to 5 weeks. This is a large acceleration and should be evaluated against the cost curve and campaign resource economy before changing XP values.
2. **Doctore progression is slower in small houses.** At two pupils, full 18-point specialization takes about 129 weeks; at 12 pupils it takes 65 weeks. The roster scaling is meaningful, but a small-house campaign may not reach deep specialization in a 52-week run.
3. **Lanista growth is linear and roster-independent.** At 21 XP per week, 17 additional points take 81 weeks. The starting point means 18 total available points arrive earlier than 18 new points.
4. **This model intentionally excludes Doctore skill investment feedback.** Patient Teacher and Schoolmaster add pupil XP; their value compounds with roster size and school match. A second pass should model rank allocation as an explicit policy, not assume maximum ranks from day one.
5. **No skill values were changed.** This is a reproducible baseline to compare against a later economy-aware simulation and combat build results.

## Reproduction

Run:

```sh
node scripts/progression-simulation.cjs
node --test tests/progression-simulation.test.cjs
```

The script emits the full 18-cohort JSON matrix. The tests assert that its inputs remain tied to the current core progression functions.
