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

## Solo ranged integration follow-up — 2026-12-04

The single-fighter arena now delegates each round to `Core.resolveSoloRound`, which wraps the same range/ammunition/reload/weather logic used by `resolveTeamRound`. The P8 seeded audit now uses this shared resolver for Sagittarius and Ballistarius rather than the old custom melee-only simulation. The other schools retain their existing audit path in this change to keep the investigation focused.

Ranged telemetry includes shot, reload, advance, retreat, and sidearm action counts; per-action damage; incoming damage; enemy attacks and evasions; stage completion; and full-card clear rates. The audit still uses 2,000 deterministic seeds per school/profile and the same Trial, Circuit, and Beasts cards.

The audit is now complete on the clean PR #18 integration head, using 2,000 deterministic seeds per school in both level-1 and level-2 profiles. Do not compare its new ranged numbers directly to the old P8 Sagittarius/Ballistarius rates as if they were a balance-only change: those old rates omitted the ranged cadence and range rules entirely. This is the first valid measurement of those schools under the actual solo ranged rules.

A solo card is a sequence of separate bouts, so the armory now restores the bow's six-arrow magazine or the crossbow's four-bolt magazine **between opponents**, alongside the existing between-bout recovery. Ammunition remains finite within each bout; a fighter who exhausts it must use an equipped sidearm at close range or fall back to close combat. This resupply rule is deliberately solo-only in this PR; team-wave ammunition behavior is unchanged.

### Initial ranged-only baseline before native signature shots — 2,000 seeds (superseded)

The updated P8 audit completed in PR #18's `Combat diagnostics` workflow run `47398274909` for the final scoped integration head. Full-card clear rates under the shared solo ranged resolver:

| Profile | Card | Sagittarius | Ballistarius |
|---|---|---:|---:|
| Level 1 | Trial | 50.70% | 100.00% |
| Level 1 | Circuit | 0.00% | 49.85% |
| Level 1 | Beasts | 1.45% | 81.45% |
| Level 2 | Trial | 94.30% | 100.00% |
| Level 2 | Circuit | 2.20% | 96.65% |
| Level 2 | Beasts | 18.90% | 100.00% |

The audit confirms the new cadence is actually being exercised: Sagittarius averaged 16.82 bow shots per level-1 Trial card (no reload action), with 5.89 HP remaining on average; Ballistarius averaged 7.44 crossbow shots and 4.44 reload turns, with 28.84 HP remaining. On the level-1 Beast card, Sagittarius averaged 12.19 shots and 71.35 damage per run, versus 7.03 shots, 4.21 reloads, and 108.27 damage for Ballistarius. The same cards are run with a fresh magazine between opponents, while ammunition remains finite within each bout.

This table is the initial measurement after ordinary solo bow/crossbow cadence was integrated but before native ranged signature techniques were correctly routed through ammunition and range rules. The earlier P8 melee-only rates are still invalid, but these values are now historical and must not be treated as the final post-integration balance baseline. It exposed substantial Sagittarius underperformance in Circuit and Beasts and motivated issue #19. No bow damage, arrow capacity, enemy defense, or class stat values were changed. A new 2,000-seed baseline is required after signature-shot support.

### Six-weather ranged sensitivity — 1,500 seeded runs

The first weather matrix using the real solo ranged path passed rain, snow, frost, and mud. It failed the existing worst-school ±15 percentage-point guardrail for heat and wind, concentrated in Sagittarius:
- Heat: Sagittarius +15.07 pp in Circuit and +11.34 pp in Beasts.
- Wind: Sagittarius -16.60 pp in Circuit and -25.60 pp in Beasts.
- Mean absolute school deltas remained 1.05 pp (heat Circuit) and 1.93 pp (wind Beasts), so this is a concentrated ranged-school sensitivity, not a broad system-wide shift.

The current world definition applies 22% bow drift and 8% crossbow drift in wind; heat adds evasion to light schools and slip to opponents. The wind result is consistent with the bow's lower per-shot damage being especially sensitive to drift. Do not change these modifiers in the solo-integration patch: issue #19 tracks the required same-seed parameter sweep and tactics isolation. The weather audit remains a failed acceptance check until that investigation is complete.

### Ranged signature techniques

Sagittarius' Piercing Volley and Ballistarius' Crushing Bolt now use the ranged combat path in solo bouts rather than being rejected as melee attacks at range. Each technique consumes one arrow or bolt, respects the bow/crossbow range band and weather drift, and preserves the existing once-per-bout signature-use limit. A crossbow must be loaded before Crushing Bolt can be used; it then enters the normal reload cycle. The solo autonomy policy may choose the native ranged technique once per bout when the existing tactical chooser selects a signature move. The Arena Command control is disabled when the signature shot is out of range, out of ammunition, unloaded, or already used. Borrowed melee techniques remain close-range attacks.

### Post-signature solo-ranged baseline — 2,000 seeds

After Piercing Volley and Crushing Bolt were routed through the actual ranged shot rules, the seeded combat audit was rerun on the scoped integration head. The new clear rates are:

| Profile | Card | Sagittarius | Ballistarius |
|---|---|---:|---:|
| Level 1 | Trial | 67.60% | 100.00% |
| Level 1 | Circuit | 0.10% | 78.65% |
| Level 1 | Beasts | 0.85% | 99.40% |
| Level 2 | Trial | 97.70% | 100.00% |
| Level 2 | Circuit | 2.25% | 99.90% |
| Level 2 | Beasts | 14.75% | 99.95% |

The new action telemetry confirms signature-use and ammunition costs. In the level-1 Trial, each school used its signature technique 3 times on average (once per eligible opponent). Ballistarius averaged 3.55 ordinary shots and 3.55 reload actions in addition to those special bolts; Sagittarius averaged 13.63 ordinary arrows. The level-1 Beast card showed the contrast clearly: Ballistarius dealt 109.98 damage per run and took 42.57, while Sagittarius dealt 66.06 and took 60.10.

The previous pre-signature baseline above remains as a historical comparison only. This is the correct baseline for issue #19's further tactics and weather experiments. The result suggests that the native ranged signature technique strongly improves Ballistarius, while Sagittarius remains severely underpowered in Circuit and Beast cards. No core damage, class attributes, ammo capacity, enemy defense, or weather modifiers were changed to obtain these results.

### Post-signature weather sensitivity — 1,500 seeds, trained profile

The latest six-weather audit on PR #18 head `673623e4077f9990843e6669b825fc1dcaac8578` confirms that the weather guardrail failure remains concentrated in Sagittarius:
- Heat: Circuit mean absolute school delta 1.22 pp; worst school Sagittarius +18.20 pp. Beasts mean absolute delta 0.67 pp; Sagittarius +9.07 pp.
- Wind: Circuit mean absolute delta 2.05 pp; worst school Sagittarius -20.14 pp. Beasts mean absolute delta 1.86 pp; Sagittarius -26.33 pp.
- Trial remains effectively neutral (within 0.27 pp for wind and exactly neutral for heat at the reported precision).
- Rain, snow, frost and mud pass the current guardrail.

The old pre-signature heat/wind deltas earlier in this document are historical and superseded. The global weather modifier values have not been changed. The isolated causes and candidate bow/crossbow drift adjustments are investigated under issue #19.
