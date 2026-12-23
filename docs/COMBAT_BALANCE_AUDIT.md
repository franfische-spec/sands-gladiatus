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


## Native beast defense mitigation follow-up — P254 (2026-12-18)

P206 added a standalone native one-fighter/one-beast encounter. The old note that Beast Hunt was not in Godot described the pre-P206 migration state; the full legacy three-stage card and its inter-stage recovery/reward lifecycle remain unported.

The legacy JavaScript three-stage P8 percentages are not native balance evidence. The native P254 formula uses `floor(max(0, defense) × 0.65 + rollFraction)`, taking the fraction from the same random attack roll whose integer part remains the existing 0–3 attack variance. This preserves exactly 65% expected armor mitigation under a uniform fraction while avoiding systematic floor dead zones. Guard strength, guard bonuses, endurance, weather evasion/slip, Bestiarius class/skill bonuses and minimum-one damage remain separate rules.

Dedicated Godot coverage checks the 5→6 breakpoint, non-increasing incoming damage over defense 0–20 for multiple fixed fractions, guarded and unguarded hits, and 2,000 stratified fractional samples for each defense value. This is a deterministic arithmetic/controller regression, **not** a 2,000-run chained Beast Hunt school-balance audit. Do not infer full-mode clear rates from it. The native three-stage card, Medicus/recovery decisions, full school/weather seeded matrix and manual Arena playtest remain outstanding.

## P255 native single-beast school/weather matchup audit — final results (2026-12-19)

P255 audits the current Godot one-fighter/one-beast Arena flow, **not** the legacy chained three-stage Beast Hunt. It covers 16 schools × 3 beast species × 7 weather states, with 100 paired seeds per cell: 336 cells and 33,600 native single-bout simulations.

### Controlled baseline

- Level 1 school stats and native combat AI.
- First compatible `slot=weapon` catalogue item for each school, following the current default weapon selection order.
- No armor, sidearm, learned skills, injuries, bonds, house upgrades or Doctore bonus. Bestiarius' beast-target passive remains active.
- Rome region scaling and the authored weather profiles; fighter and beast weather modifiers are applied through their distinct native systems.
- Paired seed range 255000–255099 is reused across all cells. Godot steps each bout at 50ms and caps it at 1,600 steps / 80 simulated seconds. A cap hit would be counted as a timeout/non-win.

### Exact result and verification

Final exact-head checkpoint `ef59c55223e549aa2005d86f935a5428b72f5cde`:
- Game CI [50455542291](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542291): Ubuntu/Windows both passed 784/784.
- Godot Native CI [50455542278](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278): 54 successful steps, one optional diagnostics upload skipped, zero failures.
- Raw JSON/Markdown artifact [17296801393](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393) was downloaded and inspected. All 336 cells have exactly 100 records, seeds pair correctly, no setup failures and zero timeouts. JSON SHA-256 `614e7a12e7474af731df69339bdbde5541bf710c48d2c7b87c5c2bcf6b92cb40`.

Overall: **31,885 wins / 1,715 losses / 0 draws / 0 timeouts = 94.90%**.

| School | Wins | Native single-bout win rate |
|---|---:|---:|
| Spartan | 2,094 / 2,100 | 99.71% |
| Dimachaerus | 2,093 / 2,100 | 99.67% |
| Ballistarius | 2,088 / 2,100 | 99.43% |
| Pugilist | 2,086 / 2,100 | 99.33% |
| Bestiarius | 2,068 / 2,100 | 98.48% |
| Sagittarius | 2,053 / 2,100 | 97.76% |
| Samurai | 2,047 / 2,100 | 97.48% |
| Thraex | 2,042 / 2,100 | 97.24% |
| Norse Raider | 2,033 / 2,100 | 96.81% |
| Secutor | 2,017 / 2,100 | 96.05% |
| Provocator | 2,005 / 2,100 | 95.48% |
| Scissor | 1,999 / 2,100 | 95.19% |
| Hoplomachus | 1,971 / 2,100 | 93.86% |
| Murmillo | 1,940 / 2,100 | 92.38% |
| Laquearius | 1,755 / 2,100 | 83.57% |
| Retiarius | 1,594 / 2,100 | 75.90% |

By beast, gladiator wins were 96.85% against Syrian Wolf, 95.29% against Numidian Lion and 92.54% against Old Lion. Weather totals ranged narrowly from 94.73% in rain to 95.27% in mud across 4,800 bouts per state.

The lowest observed individual cells were Retiarius versus the Numidian Lion/Old Lion at 71–74% wins with n=100; the report gives a 95% Wilson interval per cell. Those cells indicate a follow-up target, not automatic approval for changing class statistics. Weapon range/cadence, native AI decision quality and progression should be checked first. Preserve school identity rather than normalizing all win rates.

Arena frame-budget artifact [17297051477](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17297051477): warmed windows each have 301 samples, p95/p99/max 16.67ms and zero over-budget frames for 1v1/3v3/5v5. Cold-start windows still have spikes up to 150ms. CI rendering is Mesa llvmpipe, not the target GPU. Windows/Linux desktop builds are in [artifact 17296862076](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296862076).

**Interpretation limits:** n=100 per cell, healthy level-1 fighter, single beast only, no armor/sidearm/learned skills/progression. These numbers do not replace the chained-card 2,000-seed balance audit, cannot be compared directly to old P8 three-stage percentages, and do not certify manual player-controlled Arena behavior.


## P257 primary weapon attribute parity — native follow-up (2026-12-22)

P257 corrected the native starter-loadout fixture and live combat preparation to apply each primary weapon's supported non-damage attribute modifiers exactly once. The modifier helper works on a temporary fighter copy; damage remains on the existing weapon-damage path. The P255 seed set and matrix dimensions were held constant, so this is a controlled fixture correction, not a stat rebalance.

### Controlled comparison

- 16 schools × 3 beasts × 7 weather states = 336 cells and 33,600 native single-bout simulations.
- Same paired seeds 255000–255099, Rome region scaling, level-1 school profiles, normal Godot CombatSimulator, 100 samples per cell and 80-second cap.
- No armor, sidearm, learned skills, injuries, bonds, house upgrades or Doctore. The only intended fixture difference is that P257 applies the first compatible primary weapon's non-damage attributes, matching live combat.
- P255 baseline: 31,885 wins, 1,715 losses, 0 draws, 0 timeouts (94.8958%).
- P257 corrected fixture: 32,088 wins, 1,512 losses, 0 draws, 0 timeouts (95.50%): **+203 wins / +0.60 percentage points**. The paired audit completed all 336 cells with exactly 100 samples each and no setup failures/timeouts.

### School-level paired result

| School | Default primary weapon | Non-damage modifiers applied | P255 | P257 | Change |
|---|---|---|---:|---:|---:|
| Ballistarius | crossbow | +1 STR, −2 AGI | 99.43% | 99.81% | +0.38 pp |
| Bestiarius | venabulum | +1 INT | 98.48% | 98.48% | +0.00 pp |
| Dimachaerus | twinBlades | −1 DEF | 99.67% | 99.52% | −0.14 pp |
| Hoplomachus | hasta | +1 REF | 93.86% | 93.86% | +0.00 pp |
| Laquearius | sica | +1 AGI | 83.57% | 86.62% | +3.05 pp |
| Murmillo | gladius | none | 92.38% | 92.38% | +0.00 pp |
| Norse Raider | northernAxe | −1 AGI | 96.81% | 96.86% | +0.05 pp |
| Provocator | gladius | none | 95.48% | 95.48% | +0.00 pp |
| Pugilist | leatherCestus | +2 TEC, +1 AGI | 99.33% | 99.00% | −0.33 pp |
| Retiarius | trident | +1 AGI | 75.90% | 77.95% | +2.05 pp |
| Sagittarius | recurvedBow | +1 AGI, +1 PER | 97.76% | 98.90% | +1.14 pp |
| Samurai | foreignKatana | +1 TEC, −1 DEF | 97.48% | 98.14% | +0.67 pp |
| Scissor | scissorBlade | −1 AGI | 95.19% | 96.86% | +1.67 pp |
| Secutor | gladius | none | 96.05% | 96.05% | +0.00 pp |
| Spartan | pilum | +1 TEC, +1 PER | 99.71% | 100.00% | +0.29 pp |
| Thraex | sica | +1 AGI | 97.24% | 98.10% | +0.86 pp |

Retiarius gained 43 wins and Laquearius 64 wins across their 2,100 bouts each. The pooled improvement is descriptive evidence for a more faithful starter-weapon fixture; it is not proof that every school needs a balance buff. Dimachaerus and Pugilist declined slightly under their corrected weapon attributes. Keep the pre-fix P255 report immutable and preserve school-specific identity.

### Verification and artifacts

- P257 exact-head Game CI [51208828288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828288): Ubuntu and Windows both passed all 9 steps.
- P257 exact-head Godot Native CI [51208828336](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336): **success**, 55 successful steps, zero failed steps, one optional diagnostics upload skipped. This includes the modifier-aware 33,600-bout matrix, pixel/renderer checks, captures, frame-budget profile and Windows/Linux exports.
- P257 modifier-aware native matchup artifact [17611795598](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51208828336/artifacts/17611795598). JSON SHA-256: `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`. The JSON auditId is `P257-native-single-beast-primary-weapon-modifiers`; it reports all 336 cells, 100 samples per cell and no failures.
- A further native regression now checks the selected primary weapon modifier path across all 16 school defaults. Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) passed all 9 steps on Ubuntu and Windows. The exact-head Godot rerun including this full 16-school native regression is pending separately; report-title consistency is also being verified on that rerun.

**Interpretation limits:** single fighter versus one beast only; level-1 and no armor/sidearm/progression. This does not port or measure the legacy three-stage Beast Hunt, does not quantify native feint/technique actions, and does not replace manual Arena Command playtesting. Do not adjust raw school statistics from this matrix alone.


### Full 16-school regression and report identity follow-up

- The dedicated Godot primary-weapon test now enumerates all 16 schools, selects the first compatible `slot=weapon` catalogue item in the same order as the live Arena fallback, checks each supported attribute modifier (including negative trade-offs), verifies weapon damage remains separate, and proves the source fighter dictionary is unchanged.
- Exact-head Game CI [51209830762](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209830762) passed Ubuntu/Windows 9/9. Exact-head Godot Native CI [51209831548](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548) passed 55 steps, zero failed steps, one optional diagnostics upload skipped; it included that 16-school test, the P257 matrix, atlas validation, visual captures, frame-budget profile and Windows/Linux exports.
- All-school report artifact [17612210837](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51209831548/artifacts/17612210837); JSON SHA-256 remains `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`.
- A separate report-generator patch corrected the Markdown heading/summary from the historical P255 label to P257. Exact-head Game CI [51210098342](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098342) passed 9/9 on Ubuntu and Windows. Godot Native CI [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359) is still running its full corrected-report rerun; do not claim that artifact header has been inspected until it uploads.



### Corrected P257 report identity and final artifact

The exact-head corrected-report run [51210098359](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359) produced artifact [17612201954](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51210098359/artifacts/17612201954). Both files were downloaded and inspected: the Markdown heading is now `# P257 — Native single-beast primary-weapon modifier audit`, and the summary explicitly records the non-damage weapon attributes and separate damage path. JSON auditId is `P257-native-single-beast-primary-weapon-modifiers`; all 336 cells/33,600 matches remain unchanged, with 32,088 wins, 1,512 losses, zero draws, zero timeouts and no failures. JSON SHA-256 `9a15ab653cd6e9bac4829b6337946e203c7d8b9f33a11ab0ebf21572fd934c03`; Markdown SHA-256 `d84e8c856552399f8627555135972615e305aa750b621d26b4f66d682a06bec4`.



## P264 — Issue #4 legacy/native Beast Hunt reconciliation (2026-12-23)

Issue #4's P8 Murmillo result of **14.4%** is the legacy JavaScript three-stage chained Beast Hunt clear rate, not a current native one-beast rate. The old report describes the Old Lion as the final stage, the legacy defense breakpoint `floor(5 × 0.65) = floor(6 × 0.65) = 3`, and only 15% between-bout recovery. Preserve it as historical evidence for that legacy event.

The current Godot implementation is a different scope:
- P206 added a standalone one-fighter/one-beast Arena encounter.
- P254 changed native beast defense to stochastic rounding, `floor(max(0, defense) × 0.65 + rollFraction)`, retaining 65% expected armor mitigation while removing the integer-floor dead zone.
- P255/P257 audited 16 schools × 3 beasts × 7 weather states (336 cells / 33,600 standalone bouts). P257 reported Murmillo at **1,940/2,100 = 92.38%** overall. Against Old Lion specifically it was **619/700 = 88.43%**; Syrian Wolf 681/700 = 97.29%, Numidian Lion 640/700 = 91.43%.

P257's audit runner creates a fresh fighter copy and calls `CombatSimulator.start_beast_encounter()` for one beast per sample; the native controller enforces one fighter and one beast. It does not simulate a card, carry HP between stages or apply three-stage between-bout recovery. Murmillo uses a gladius with no non-damage primary-weapon modifiers, so its 92.38% result is unchanged between P255 and P257.

**Interpretation:** the 14.4% legacy chained completion rate and 92.38% native standalone rate (88.43% vs Old Lion) are not like-for-like. There is no measured current-native three-stage clear rate because that card's recovery, Medicus, reward and settlement lifecycle remains unported. Do not subtract the percentages, infer a native chain rate or tune Murmillo/Old Lion constants from this comparison.

Source verification and artifact hashes are recorded in [P264 reconciliation](ISSUE-4-NATIVE-BEAST-RECONCILIATION.md). Public Issue #4 and Issue #14 were not edited; no runtime or balance code changed.

## P265 — Native solo chained Beast Hunt first-slice boundary (2026-12-23)

P265 adds a native solo three-stage card that composes three fresh P206 one-beast encounters. It does not change the P255/P257 one-bout data or convert those results into chained clear rates.

- One selected gladiator faces Syrian Wolf → Numidian Lion → Old Lion. Regional profiles and weather are snapshotted at card acceptance.
- Each stage victory grants the legacy +4 HP heal. Before stages 2 and 3, apply 15% max-HP recovery plus 5 percentage points per Medicus level, capped at 50%. An existing salve can optionally be consumed at intermission.
- Per-stage reward settlement is idempotent. Partial stage rewards persist after a later failure or forfeit; the 85-denarii champion purse is completion-only.
- Watched and quick resolution use the same native one-beast CombatSimulator and 80-second cap. The card stores deterministic seeds, battle/RNG checkpoints, manual order history and ranged ammunition state.
- This is not a balance audit. Team cards, legacy politics/patronage/oratory/crowd reward modifiers, the chained clear-rate matrix and owner-machine playthrough remain open. P255/P257 standalone win rates are not chained-card win rates.

No base fighter statistics, weapon damage, weather weights, beast strength/HP, class balance coefficients or character art were changed. See `docs/ARGOS_HANDOFF_P265.md`.

