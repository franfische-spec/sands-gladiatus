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
