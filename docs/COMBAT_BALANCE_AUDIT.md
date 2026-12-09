# Combat balance audit — 2026-12-04

## Method

\`scripts/combat-balance.cjs\` runs deterministic seeded autonomous bouts using the shared \`game-core.js\` combat rules and move selector. It models guard and technique healing, weakening, post-bout healing, inter-bout recovery, weather effects, and the school's primary starting weapon. Starting weapons are selected using the same rule as the game's new-recruit \`baseGear\` helper: the first weapon in \`Core.EQUIPMENT\` whose class list includes the school. No armor items, sidearm, upgrades, traits, injuries, personality modifiers, or lanista bonuses are applied.

Profiles:

- **Baseline:** level 1, no class skills, school starting weapon only.
- **Early progression:** level 2, class skills with \`requiredLevel <= 2\`, school starting weapon only.
- **Trained:** level 4, eligible class skills, school starting weapon only.
- **Equipped:** level 4, eligible class skills, school starting weapon plus the +1 weapon-training / +1 armor-training fixture.

The optional \`--loadout=unarmed\` switch remains available for controlled intrinsic comparisons; it must not be mixed with the authoritative starting-weapon report. All reported comparisons use Rome and clear weather, with deterministic seeds 1 through 2,000 for each school.

The standard audit covers House Trial (\`trial\`), Champion's Circuit (\`circuit\`), and Beast Hunt (\`beasts\`). A clear rate is the percentage of runs in which the fighter defeats every opponent in that mode's card, not the win rate of a single bout.

The JSON report (schema version 2) records:

- action counts and shares for guard, signature technique, feint, and strike;
- effective damage dealt by action, overkill, incoming damage, and estimated damage prevented by guarding;
- HP actually restored by guard, techniques, bout victories, and inter-bout recovery;
- enemy attacks, evasions, weather slips, guarding turns, weakened attacks, and signature-technique frequency;
- bouts attempted/completed, 100-turn safety-cap timeouts, deaths, and stage-by-stage attrition;
- the exact weather-adjusted enemy HP, strength, defense, beast flag, and order;
- the actual school starting weapon ID, name, and weapon type;
- the class-skill IDs available in each standardized progression profile, so weapon-family bonuses can be audited explicitly.

Guard mitigation is estimated by resolving a paired unguarded counter with the same enemy and exact same random rolls. This comparison does not consume RNG and does not change the simulated combat outcome. The harness caps a bout at 100 turns; if both combatants remain alive at the cap, it records an unresolved bout and ends that run rather than advancing to the next opponent.

Run locally:

\`\`\`sh
node scripts/combat-balance.cjs --profile=baseline --loadout=starter --runs=2000
node scripts/combat-balance.cjs --profile=early --loadout=starter --runs=2000 --json
\`\`\`

The \`Combat diagnostics\` GitHub Actions workflow runs baseline and early progression once each at 2,000 seeds per school, then uploads the JSON telemetry artifact. The regular game CI runs the deterministic schema and telemetry regression tests. The weather-balance workflow separately exercises the six non-clear weather states.

## Fresh P8 results



2,000 runs per school, Rome, clear weather, class starting weapon only.

| School | Circuit L1 | Circuit L2 | Beast Hunt L1 | Beast Hunt L2 |
|---|---:|---:|---:|---:|
| Murmillo | 69.2% | 100.0% | 14.4% | 14.4% |
| Retiarius | 91.8% | 96.8% | 98.3% | 99.7% |
| Thraex | 89.3% | 98.9% | 88.9% | 97.0% |
| Secutor | 95.7% | 100.0% | 74.5% | 99.0% |
| Dimachaerus | 77.8% | 99.8% | 90.6% | 100.0% |
| Hoplomachus | 99.8% | 100.0% | 99.9% | 100.0% |
| Provocator | 85.8% | 99.9% | 76.2% | 97.7% |
| Bestiarius | 99.6% | 100.0% | 100.0% | 100.0% |
| Laquearius | 98.3% | 99.9% | 99.8% | 100.0% |
| Scissor | 98.3% | 100.0% | 94.8% | 100.0% |
| Samurai | 99.2% | 99.5% | 90.2% | 95.4% |
| Norse Raider | 92.7% | 99.9% | 92.0% | 99.3% |
| Sagittarius | 18.6% | 49.5% | 30.8% | 69.8% |
| Ballistarius | 99.9% | 100.0% | 100.0% | 100.0% |
| Pugilist | 100.0% | 100.0% | 99.9% | 100.0% |

House Trial cleared at 100.0% by all 15 schools in both profiles.

## Findings

### 1. Beast Hunt has a severe defensive-school breakpoint

Murmillo is the only school with a sustained near-zero result in Beast Hunt under the corrected starting-weapon fixture: 14.4% at both level 1 and level 2. The issue is concentrated in the third encounter, the Old Lion:

- The first two beasts are cleared in virtually every run; the third is cleared in only 14.45% of all runs.
- On the third stage, Murmillo averages 17.31 turns when the stage is attempted and takes 87.52 damage per run from that stage.
- Across a run, it restores 53.19 HP from guard, 8.99 from its technique, 8.51 from bout victories, and 11.75 between bouts, yet still averages 126.37 incoming damage and a 2.33 final HP result.
- The level-2 \`Iron Wall\` skill adds +1 defense, but it does not change the effective-defense integer against beasts at this breakpoint: Murmillo's effective defense changes from \`floor(5 × 0.65) = 3\` to \`floor(6 × 0.65) = 3\`. The skill therefore adds no damage reduction against these beast attacks.

This indicates a quantization problem in the partial-armor-bypass formula, compounded by low Beast Hunt between-bout recovery (15%). Test a more granular beast-defense formula or recovery tuning before changing Murmillo's raw stats.

### 2. Sagittarius is the main Champion's Circuit outlier

With its actual starting recurved bow, Sagittarius clears the Circuit in 18.6% of level-1 runs and 49.5% of level-2 runs. The fourth opponent is cleared in 79.9% of level-1 runs and 96.45% of level-2 runs, but the fifth opponent is cleared in only 18.6% and 49.55% respectively.

Its action profile in the level-1 Circuit averages 15.35 feints, 4.80 signature techniques, and 3.34 guards per run; it does not use strike. The model's enemy-evasion rate is about 22.9%, so the deficit is not explained by a total absence of defensive reactions. The single-fighter combat path exposes only strike, feint, guard, and technique; it does not invoke the team-round ranged range-band and ammunition state. The bow is equipped and its weapon-family bonuses are active, but solo bouts do not model the full ranged play pattern. Do not solve this solely by increasing Sagittarius stats.

### 3. Ballistarius is a possible overperformer in solo modes

Ballistarius clears the Circuit in 99.9% of level-1 runs and Beast Hunt in 100%. Its starting crossbow's damage modifier is active in the single-fighter path, but team-round range-band and reload behavior are not. The disparity between a crossbow school and Sagittarius suggests the solo combat path may apply ranged weapon damage without its intended reload/range cadence. Validate the single-combat implementation before using these win rates as final class-balance evidence.

### 4. Other school gaps are mostly progression-sensitive

Secutor, Dimachaerus, Provocator, Thraex, and Murmillo improve substantially with the first level-2 skill. Most schools then clear the later cards at 95% or more. The remaining standouts are Murmillo in Beast Hunt and Sagittarius across both later modes. Specialist identity should remain meaningful; identical win rates are not the goal.

## Important scope limits

- These figures are autonomous-only and use standardized, healthy, uninjured fighters in Rome. They do not include armor pieces, sidearms, house upgrades, Doctore bonuses, personality, bonds, scars, campaign wounds, or manually chosen actions.
- Solo House Trial/Circuit/Beast Hunt use the single-fighter \`fight()\` action path (strike, feint, guard, technique). Team combat uses \`resolveTeamRound()\` with ranged state, range bands, and ammunition/reload behavior. The report does not claim to evaluate ranged team-combat performance.
- The weather-balance matrix verifies the weather system's six non-clear states but is not a full 15-school × 3-mode × 6-weather balance grid.
- The 100-turn safety cap is an audit safeguard, not a game combat change.
- Electron launch and manual visual playtesting are not part of these automated results.

## Historical archive evidence (not directly comparable)

The recovered Iteration 07 archive reported:

- Champion's Circuit: Murmillo 2.3%, Secutor 4.5%, Hoplomachus 91.3%, Laquearius 87.8%.
- Beast Hunt: Murmillo 0.1%, Norse Raider 0.5%, Bestiarius 100%, Retiarius 95.2%.
- House Trial: 100% for every school.

These historical values predate the current source import and do not use the corrected current P8 starting-weapon fixture. They are preserved for traceability, not blended with the fresh P8 results.

## Balance principles

- Do not normalize every school to identical performance.
- Preserve school identity, specialist strengths, and matchup trade-offs.
- Fix demonstrated AI, equipment, or damage-breakpoint issues before adjusting raw stats.
- Validate any balance proposal across multiple progression profiles, encounter stages, and weather states.
- Keep autonomous results separate from manual Arena Command playtesting.

## Related gameplay work

- Cruel judgments affect witnesses as well as the target: confiscation, torture and execution can reduce other fighters' loyalty and increase their fear. The target is not double-penalized.
- The Judgment petition screen shows the selected fighter's physical condition and family status alongside loyalty and fear.
- Save normalization clamps HP and applies corrected class starting HP without resetting a fighter's current wounds.

## Verification

At P8 head \`7581366ff905f7c582a822701bfab5c2f003c1d6\`:
- full Game CI passed on Ubuntu and Windows;
- all six weather-balance jobs passed;
- the starter-weapon combat diagnostics completed successfully for two 2,000-seed profiles and uploaded the JSON reports.

The audit validates the harness and reproducibility. It does not certify final class balance or replace manual game testing.

## Beast armor mitigation breakpoint follow-up — 2026-12-04

Issue #14 identified a floor dead zone: with the former `floor(defense * 0.65)` rule, beast mitigation treated defense 5 and 6 identically. That erased the defensive value of Murmillo's level-2 Iron Wall upgrade at the Old Lion stage.

The focused fix keeps the 65% beast armor factor and the existing smaller beast guard value, but replaces systematic flooring with **unbiased stochastic rounding**. The integer part of the random attack roll still determines 0–3 attack variance; its independent fractional part determines whether the fractional effective-defense point rounds up. Because the fractional part is uniform, expected effective defense remains exactly 65% of defense, without a systematic downward bias. For any fixed fractional roll, effective defense is monotonic as defense rises.

Regression tests cover:
- the defense 5 → 6 breakpoint;
- monotonic incoming damage across defense 0–20 and multiple fixed roll fractions;
- beast versus human armor factors;
- guarded and unguarded beast damage.

No raw class defense, beast strength, guard value, or Beast Hunt between-bout recovery has been changed. The seeded 2,000-run school audit and weather matrix must confirm the matchup effects before this is accepted. Manual Arena Command testing remains separate.

### Apples-to-apples verification

The standard audit's `baseline` and `early` profiles are two progression levels on the same code revision; they are not a before/after code comparison. To avoid treating those profile differences as evidence for this fix, the combat-diagnostics workflow now checks out the pull request's exact base commit and runs both base and candidate code at identical baseline and level-2 early profiles, with the same 2,000 seeds and starter loadouts.

The comparison script requires the human-only Trial and Circuit results to remain bit-for-bit identical, and requires Murmillo's overall beast clear rate and third-beast clear rate not to regress in either profile. It uploads all four raw reports so the size and distribution of any beast-matchup changes can be reviewed. This is the relevant seeded comparison for the defense-floor change; the ordinary CI suite and weather matrix remain separate checks.

### Controlled beast-mitigation results — 2,000 identical seeds

The base-versus-candidate workflow completed on head `602716335e2de77698503ac4f10ea754c9d41d33`. Both revisions used the same 2,000 seeds, starter loadout, region, weather, enemy definitions, and fighter profiles. Trial and Circuit summaries were bit-for-bit identical in both profiles, as expected for a beast-only mitigation change.

| Profile | School | Beast-card clear rate before | After | Change |
|---|---|---:|---:|---:|
| Level 1 | Murmillo | 14.45% | 33.50% | +19.05 pp |
| Level 2 | Murmillo | 14.45% | 97.65% | +83.20 pp |
| Level 1 | Secutor | 74.50% | 83.35% | +8.85 pp |
| Level 2 | Secutor | 98.95% | 100.00% | +1.05 pp |
| Level 1 | Sagittarius | 30.75% | 37.10% | +6.35 pp |
| Level 2 | Sagittarius | 69.80% | 75.50% | +5.70 pp |

Murmillo's level-2 result is the key finding: the Iron Wall defense breakpoint now matters against beasts instead of being erased by flooring. At level 2, average remaining HP for Murmillo rose from 2.33 to 16.44 across the full card. At level 1, damage taken per run rose slightly (126.37 to 132.51) because more runs survived long enough to complete later exchanges; the higher clear rate and remaining HP are the more useful outcomes here.

All 2,000-seed candidate diagnostics, Game CI, six weather jobs, and Windows desktop packaging completed successfully. This validates automated regression and the measured matchup direction, not the final player experience. Manual Arena Command playtesting is still required before the change is accepted.
