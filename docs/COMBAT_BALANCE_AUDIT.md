
# Combat balance audit — 2026-12-03

## Method

`scripts/combat-balance.cjs` runs deterministic seeded autonomous bouts using the shared `game-core.js` combat rules and autonomous move selector. It models guard and technique healing, weakening, post-bout healing, inter-bout recovery, and weather effects. It does not render animation, model human decision-making, or simulate every campaign/UI modifier. All standard comparisons use Rome.

Profiles:

- **Baseline:** level 1, no skills, gear or lanista bonuses.
- **Early progression:** level 2, eligible class skills, no gear. This approximates the first progression window around the 100-renown Circuit unlock.
- **Trained:** level 4, eligible class skills, no gear.
- **Equipped:** level 4, eligible class skills, and the existing +1 weapon-training damage / +1 armor-training defense fixture.

The standard audit covers House Trial, Champion's Circuit, and Beast Hunt. The original text table reports full-card clears, bouts won, remaining HP and turns. The JSON report (schema version 2) also records:

- action counts and action shares for guard, signature technique, feint, and strike;
- effective damage dealt by action, overkill, incoming damage, and estimated damage prevented by guarding;
- healing actually applied from guard, techniques, bout victories, and inter-bout recovery (including HP-cap losses);
- enemy attacks, evasions, weather slips, guarding turns, and weakened attacks;
- attempts, completed bouts, safety-cap timeouts, fighter deaths, and stage-by-stage progress;
- the exact weather-adjusted enemy HP, strength, defense, beast flag, and sequence for each mode.

Guard mitigation is estimated by resolving a paired unguarded counter with the same enemy and exact same random rolls. This comparison does not consume RNG and does not change the simulated combat outcome. The audit caps an individual bout at 100 turns; a bout that reaches the cap with both fighters alive is now recorded as unresolved and ends that run rather than silently moving to the next opponent.

Use:

```sh
node scripts/combat-balance.cjs --profile=baseline --runs=2000
node scripts/combat-balance.cjs --profile=early --runs=2000 --json
```

The `Combat diagnostics` GitHub Actions workflow runs both 2,000-seed profiles and uploads the text and JSON reports as a build artifact. The regular game CI also runs the deterministic schema and telemetry regression tests. The separate weather-balance workflow continues to exercise the six non-clear weather states.

## Historical early-progression clear rates

The values below are retained as historical audit output from the earlier version of the harness; they are not presented as the fresh P8 measurements. The P8 workflow artifact is the source of truth for the newly instrumented run.

1,000 runs per class, level 2, eligible class skills, no gear, Rome.

| School | Champion's Circuit | Beast Hunt |
|---|---:|---:|
| Murmillo | 72.5% | 0.1% |
| Retiarius | 85.6% | 96.8% |
| Thraex | 64.3% | 69.7% |
| Secutor | 80.3% | 34.2% |
| Dimachaerus | 93.6% | 93.6% |
| Hoplomachus | 95.9% | 89.6% |
| Provocator | 88.0% | 46.4% |
| Bestiarius | 60.0% | 100.0% |
| Laquearius | 94.9% | 96.0% |
| Scissor | 92.0% | 74.7% |
| Samurai | 54.3% | 70.1% |
| Norse Raider | 73.0% | 15.6% |

## Findings and remaining risks

- House Trial was cleared by every level-1 school in the earlier baseline. This remains a low-stakes entry-card reference, not a validated final difficulty target.
- Earlier early-progression Circuit results were much less polarized than the level-1 baseline, but the spread was still wide. New diagnostics should explain the gap through action selection, class technique usage, damage, recovery, and stage attrition before base stats are changed.
- Beast Hunt should retain a clear anti-beast specialist identity. However, near-zero survivability for a school is severe enough to require investigation rather than being dismissed as a matchup.
- The level-4 equipped profile previously cleared the Circuit almost universally. Later progression and gear may flatten challenge; test higher regions, upgraded facilities, and several gear tiers before changing enemy scaling.
- These are autonomous-only figures. Manual Arena Command can produce different results and still needs hands-on playtesting.

## Balance principles

- Do not normalize every school to identical performance.
- Preserve school identity, specialist strengths, and matchup trade-offs.
- Treat any proposed viability floor as a target to validate across multiple progression profiles, weather states, and encounter stages—not as a reason to flatten all results.
- Prefer fixing a demonstrated AI decision or encounter interaction over adjusting raw stats without evidence.

## Related gameplay work

- Cruel judgments affect witnesses as well as the target: confiscation, torture and execution can reduce other fighters' loyalty and increase their fear. The target is not double-penalized.
- The Judgment petition screen shows the selected fighter's physical condition and family status alongside loyalty and fear.
- Save normalization clamps HP and applies corrected class starting HP without resetting a fighter's current wounds.

## Verification

The current authoritative verification for the imported source is maintained by GitHub Actions on the corresponding pull request and main-branch commits. Do not reuse older archive-only test counts as current repository verification. Electron launch and manual visual playtesting must be reported separately from automated tests.
