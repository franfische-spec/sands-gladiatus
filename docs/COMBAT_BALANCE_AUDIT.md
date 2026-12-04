# Combat balance audit — 2026-12-03

## Method

`scripts/combat-balance.cjs` runs 1,000 deterministic seeded campaigns per school and mode. It uses the shared `game-core.js` combat rules and autonomous move selector, models healing, weakening, guard actions and between-bout recovery, and reports full-card clears, bouts won, remaining HP and turns.

Profiles:

- **Baseline:** level 1, no skills, no gear or lanista bonuses.
- **Early progression:** level 2, first eligible class skill, no gear. This is the more useful approximation for the 100-renown Circuit unlock.
- **Equipped:** level 4, first two eligible class skills, +1 weapon-training damage and +1 armor-training defense.

The harness is not a replacement for manual playtesting. It does not render animation, model human decision-making, or simulate every UI/campaign modifier. All tests use Rome and autonomous combat to make the comparison repeatable.

## Changes made

- Autonomous fighters cannot repeat `guard` on consecutive turns. The previous behavior could create recovery loops, very long bouts and artificial full-card clears. The previous action is passed into the AI selector and reset between bouts.
- The Champion's Circuit now has 30% recovery between bouts and its veteran opponents have modestly higher health.
- Beast Hunt uses 15% between-bout recovery; its beasts hit harder than the previous baseline and progressively increase in strength (6 / 7 / 8).
- Beasts partially bypass armor, but defensive schools still retain some benefit from their defense stat.
- Murmillo, Thraex, Secutor, Provocator and other class passives now better match their actual combat rules. Secutor's `maxHpBonus` is now applied to new recruits and migrated saves; its pursuit technique is available earlier and has a little more impact.
- Murmillo and Provocator can use their signature techniques earlier when their healing/guard value matters. Secutor and Norse Raider also have class-specific signature timing.
- Samurai and Norse Raider were pulled back from their previous extreme win rates while retaining their optional outsider identities.
- Weapon-training upgrades now add +1 damage per level instead of +2, reducing runaway power from a single early upgrade.
- Existing saves retain their current HP and upgrades; class starting HP is raised where the corrected class baseline is higher, without healing missing HP.

## Early-progression clear rates

1,000 runs per class, level 2, first eligible skill, no gear, Rome.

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

- House Trial is still cleared by every level-1 school in this autonomous test. That is acceptable as a low-stakes entry card for now, but it should be revisited after the manual combat feel is tested.
- The early-progression Circuit is now much less polarized than the level-1 baseline. Most schools fall between roughly 54% and 96%, with each retaining a distinct profile. The level-1/no-gear profile is intentionally weaker and is not the expected state when a house reaches 100 renown.
- Beast Hunt now has a clear specialist identity: Bestiarius is exceptionally strong, and mobile/control schools do well. Murmillo and Norse Raider struggle against the beasts in this early profile. This may be a meaningful matchup distinction, but the Murmillo result (0.1%) is severe enough to warrant further testing and possibly a small anti-beast survival option.
- The level-4 equipped profile still clears the Circuit almost universally. That indicates later progression and gear can flatten challenge; the next balancing pass should test higher regions, upgraded facilities and several gear tiers before deciding whether enemy patterns, armor penetration or late-card scaling need adjustment.
- These are autonomous-only figures. Manual Arena Command may produce different results and needs hands-on playtesting.

## Related gameplay work

- Cruel judgments now affect witnesses as well as the target: confiscation, torture and execution can reduce other fighters' loyalty and increase their fear. The target is not double-penalized.
- The Judgment petition screen now shows the selected fighter's physical condition and family status alongside loyalty and fear.
- Save normalization clamps HP and applies corrected class starting HP without resetting a fighter's current wounds.

## Verification

- `node --check game.js`
- `node --check game-core.js`
- `node --check game-mythology.js`
- `node --check scripts/combat-balance.cjs`
- `npm test`: 40 tests passed.
- The Electron packages declared by `package.json` are not installed in this workspace (`electron` and `electron-builder` are unmet dependencies). Desktop launch, installer packaging and visual browser interaction have therefore not been verified in this pass.
