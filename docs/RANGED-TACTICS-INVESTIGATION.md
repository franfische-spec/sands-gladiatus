# Ranged tactics and weather investigation

Status: research only. No policy in this document is enabled in the shipped game.

## Question

The first valid solo-ranged audit shows Sagittarius underperforming sharply on Circuit and Beasts, while Ballistarius completes the same cards more often. The first six-weather matrix also shows a concentrated weather sensitivity in Sagittarius: heat improves its measured clear rate relative to clear skies while wind reduces it. This investigation isolates two possible causes before proposing any live tuning:

1. Wind's bow drift probability.
2. An optional autonomous spacing policy that retreats rather than taking a bow shot at close range, or retreats while an unloaded crossbow is under close pressure.

The spacing policy is deliberately a simulation-only switch. Arena Command and normal autonomous play in PR #18 keep the default decision policy.

## Controlled experiment

The research script `scripts/ranged-tactics-weather-sweep.cjs` runs two policy arms:

- Default ranged autonomy (`rangedSpacing=false`).
- Experimental ranged spacing (`rangedSpacing=true`).

For each arm, it runs one clear-weather baseline and four wind variants with bow drift set to 22%, 18%, 15%, and 12%. Crossbow drift remains fixed at 8%. Each report uses the same seed sequence, school identities, Trial/Circuit/Beasts enemy cards, Rome venue, starter loadout, and character progression profile. Only the wind bow drift input and the optional autonomy policy are varied.

The CI workflow runs 1,500 seeds per school in both level-1 baseline and level-2 early progression profiles. Only Sagittarius and Ballistarius are included in this targeted sweep; broad full-school audits remain in the main combat diagnostics workflow.

## Metrics

Each row reports:

- Clear rate in clear weather and wind, plus the paired percentage-point delta.
- Average remaining HP and damage received.
- Shots, reload turns, and retreats per run.

Because the two weather conditions use the same seed numbers for the same school and encounter sequence, the comparison reduces seed-noise when looking at the weather delta. Policy arms are compared separately; do not interpret a difference between the two arms as a pure drift effect.

## Decision rules

- Do not change bow damage, arrow count, enemy defense, class stats, or global weather values as part of this investigation.
- Check whether reducing bow drift improves wind outcomes without changing Ballistarius, and whether the resulting delta remains within the project's ±15 percentage-point worst-school weather guardrail.
- Treat a lower incoming-damage figure from retreating as a tradeoff, not automatically an improvement: compare clear rate, HP remaining, timeouts, damage dealt, shot count, and retreat frequency.
- If spacing helps survival but produces degenerate stalls or materially worse card completion, do not enable it.
- Review both progression profiles before proposing any permanent change.
- Manual Arena Command playtesting remains a separate acceptance requirement.

## Running locally

```sh
node scripts/ranged-tactics-weather-sweep.cjs --runs=1500 --profile=baseline
node scripts/ranged-tactics-weather-sweep.cjs --runs=1500 --profile=early
```

The commands print JSON. The paired CI workflow stores both outputs as a 30-day artifact.

## Current status

The research branch contains the isolated policy switch, deterministic sweep runner, regression test, and CI workflow. No results should be considered accepted until the paired baseline and early-profile artifacts complete and are reviewed. The shipped PR #18 branch is intentionally kept free of the experimental policy and any weather modifier changes.

## Preliminary paired sweep — 1,500 seeds (superseded)

The first research workflow completed successfully on commit `59823acccded079e91df5ed75f5fe01327b69c00`. It used the previous solo-ranged implementation, before native Piercing Volley / Crushing Bolt were routed through ranged ammo and range rules. These measurements are useful for identifying structural effects, but are **not the final tuning baseline** and must be repeated on the updated core.

### Default autonomy: wind bow drift

Sagittarius level-1 Trial clear rate was 51.9% in clear weather, 28.3% at 22% wind bow drift, and 36.9% at 12% drift. The paired wind delta therefore improved from -23.54 pp to -15.00 pp. At level 2, Trial moved from 94.5% clear in clear weather to 74.5% at 22% drift and 84.9% at 12% drift (-20.06 pp to -9.66 pp).

On level-1 Beasts, Sagittarius moved from 1.8% clear in clear weather to 0.3% at 22% drift and 0.5% at 12%. Circuit remained at 0% clear in both clear and wind in the level-1 profile, so that card cannot diagnose the drift change at this progression point.

### Ballistarius: a separate wind sensitivity

Changing bow drift left every Ballistarius result unchanged, as expected. At default 8% crossbow drift, wind deltas were:
- Level 1 Circuit: 50.7% clear in clear weather to 36.1% in wind (-14.66 pp).
- Level 1 Beasts: 81.7% to 62.3% (-19.46 pp).
- Level 2 Circuit: 98.0% to 82.4% (-15.60 pp).
- Level 2 Beasts: 100.0% to 90.1% (-9.87 pp).

This means an archery-only weather change cannot clear the entire ranged weather guardrail. Wind crossbow drift must be swept separately from bow drift.

### Reject the current spacing policy

The current experimental retreat rule caused a degenerate loop. At level 1, with the spacing switch enabled, both Sagittarius and Ballistarius reached 100% clear rate on Trial, Circuit and Beasts in clear weather. Sagittarius still cleared 99.3% of Circuit in wind at 22% drift; Ballistarius remained at 100% in every card. The fighters retreated roughly 14–25 times per card, while incoming damage fell to near zero in several matchups.

This is not acceptable as a live AI policy: retreat currently gives up an action but prevents the opponent from closing or attacking, and there is no stamina, arena boundary, pursuit pressure, or retreat limit to price repeated kiting. **Do not enable this policy in the game.** Any future ranged-spacing AI needs a meaningful counterplay/cost model before it can be reconsidered.

## Updated sweep in progress

The sweep now isolates both weapons:
- Bow drift: 22%, 18%, 15%, 12%, 10%, 8%, with crossbow drift fixed at 8%.
- Crossbow drift: 8%, 6%, 4%, 2%, with bow drift fixed at 22%.
- Both default and experimental spacing arms are retained for diagnostic comparison only.

The next reports must be rerun after the native ranged signature-technique correction. Until then, the figures above remain preliminary evidence, not a recommendation to change shipped values.

## Current signature-enabled baseline — 2,000 seeds

The current PR #18 core now routes Piercing Volley and Crushing Bolt through the actual ranged shot rules. The baseline after this correction is:

| Profile | Card | Sagittarius | Ballistarius |
|---|---|---:|---:|
| Level 1 | Trial | 67.60% | 100.00% |
| Level 1 | Circuit | 0.10% | 78.65% |
| Level 1 | Beasts | 0.85% | 99.40% |
| Level 2 | Trial | 97.70% | 100.00% |
| Level 2 | Circuit | 2.25% | 99.90% |
| Level 2 | Beasts | 14.75% | 99.95% |

This changes the diagnosis materially: Ballistarius benefits strongly from the native Crushing Bolt, while Sagittarius remains the dominant weak school on Circuit and Beasts. The pre-signature sweep above is retained only as evidence of the no-cost retreat exploit and first-order wind sensitivity; its drift percentages are not the final basis for tuning.

## Current-core paired sweep

The research-v2 branch is based on the signature-enabled solo combat implementation. It varies:
- bow drift independently at 22%, 18%, 15%, 12%, 10% and 8%;
- crossbow drift independently at 8%, 6%, 4% and 2%;
- default autonomy versus the diagnostic-only spacing experiment.

The paired workflow uses identical seed numbers for each comparison and runs both level-1 baseline and level-2 early progression. The latest workflow is `47401518779`; it includes the newest CLI validation tests and will upload both JSON reports as a 30-day artifact. The earlier v2 attempt `47400880946` is still running on its earlier test revision and should not be used as the final report.

No live drift values or AI tactics have been changed. The repeated-retreat policy remains explicitly rejected: its apparent high clear rate is a no-cost exploit under the current distance model. The next decision must be based on default-autonomy results from this current-core sweep, and must account for both Sagittarius and Ballistarius independently.
