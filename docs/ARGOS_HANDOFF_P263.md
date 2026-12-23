# P263 — Native sling/beast matchup audit

## Scope and status

- Repository: `franfische-spec/sands-gladiatus`.
- Isolated branch: `chatgpt/p263-sling-beast-matchup-audit`.
- P263 code/test HEAD: `302c3482e1cb43cce680f75614db1d1e4d186645`; based on the verified P262 integration branch.
- Purpose: measure the two native sling catalogue weapons directly in the combat simulator. The P257/P262 33,600-match school matrix selects each school's normal starter weapon and is not sling-specific.
- Matrix: Sagittarius and Bestiarius × weightedSling and leadSling × three native beasts × seven authored weather states = 84 cells; 100 paired deterministic seeds per cell; 8,400 single-bout encounters.
- Loadout: level 1, Rome scaling, native school attributes and primary-weapon modifiers; no armour, sidearm, learned skills, house upgrades, injuries, bonds or Doctore. Each bout starts with eight stones. Attacks after ammunition exhaustion are measured as unarmed follow-ups. The audit also records confirmed sling hits/damage, stones spent, win/loss/draw/timeout outcomes, remaining HP and duration.
- Timeouts at 1,600 steps / 80 simulated seconds remain explicit non-wins. Per-cell intervals are 95% Wilson intervals. The audit is exploratory, not a chained Beast Hunt balance approval.

## Changes

1. `tools/run_native_sling_beast_audit.gd` — dedicated deterministic simulator runner, verifies each weapon's slot/type/school eligibility, builds a native level-1 fighter and writes JSON/Markdown reports under `art/generated/sling-beast-audit/`.
2. `tests/native-sling-beast-audit.test.cjs` — Node source contracts for the 84-cell dimensions, validated sling loadout, eight-stone and exhaustion metrics, deterministic report and CI upload contract.
3. `.github/workflows/ci.yml` — Game CI branch/path triggers for P263.
4. `.github/workflows/godot-native.yml` — Godot Native CI branch trigger, test contract and P263 report generation/upload.

## Commits and CI

- Runner: `c889dec7365a6a3fd5b75b910d2ded858fdbb433`.
- Initial Node contract: `95c5dcc2e59b584bc6c424acd3bed303cb702928`.
- Game CI trigger/path: `cf759d3fc6873e8ae9fd105158c7faad3a84bd76`.
- Native Godot CI runner/test wiring: `aeaa05b6b20e1ebd75b1ce5592b9b9e66d32d326`.
- Final code/test head and tightened completion contract: `302c3482e1cb43cce680f75614db1d1e4d186645`.
- Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041) passed on exact code/test HEAD: Ubuntu and Windows both passed all 809 Node tests (9/9 workflow steps per platform).
- An earlier intermediate Game CI [51308940595](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51308940595) failed one newly-added contract assertion because its commit preceded the native-workflow wiring commit. The final run above included both workflows and passed 809/809 on both platforms; this transient ordering failure was not a gameplay defect.
- Exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224) was still **in progress** at the last check (24/57 steps). Import/parse, boot, pixel-art contracts, and preceding native tests passed. The P257 33,600-match reference matrix was the active step; the new P263 8,400-match step and its artifact upload had not yet run. No P263 simulator outcome or report artifact is claimed in this checkpoint.
- A first native run [51308970975](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51308970975) on the immediately preceding workflow commit was also in progress at the same P257 reference matrix and is superseded by the exact-head run.

## Boundaries and open work

- No combat code, weapon stats, damage coefficients, weather weights, proficiency rules, fighter base stats, save schema, economy, sprites or animations were modified. Art remains paused.
- No PR was opened, merged or modified; `main` remains untouched.
- P256 specialist-action work and Issue #14 chained Beast Hunt lifecycle remain approval-gated and were not touched.
- Manual owner-machine playthrough and target-GPU performance review remain separate outstanding gates.
- Prometheor plugin was consulted and Auto-Delegate attempted with `auto:true`; it returned `personal_agent_needed` because no personal agent could start. Nothing was queued; work proceeded directly through GitHub.

## Next actions

1. Check exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224), especially the P263 audit step and its JSON/Markdown artifact.
2. Inspect all 84 cells / 8,400 bouts, aggregate totals, weapon/school/beast/weather outliers, stone consumption and unarmed follow-ups. Correct any code or metric defect and rerun exact-head CI.
3. Append final CI/artifact findings here and in `docs/ARGOS_HANDOFF.md`; update this supplement and Prometheor journal. Keep the branch isolated.


## P263 final verification — 2026-12-23

- Exact code/test HEAD: \`302c3482e1cb43cce680f75614db1d1e4d186645\`. The final documentation checkpoint is separate and does not change code/test inputs.
- Exact-head Game CI [51309102041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102041) passed on Ubuntu and Windows: **809/809 tests on each platform**.
- Exact-head Godot Native CI [51309102224](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224) completed successfully: **58 completed steps, zero failures, one optional diagnostics-upload step skipped**. P263 audit step 27 and artifact upload succeeded. Native imports/boot/tests, preceding 33,600-match beast matrix, arena/Ludus/UI captures, atlas/Allegro validation, performance profile and Windows/Linux desktop exports completed.
- P263 report artifact [17653001288](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17653001288) contains \`native-sling-beast-audit.json\` (107,182 bytes) and \`native-sling-beast-audit.md\` (14,643 bytes). JSON SHA-256: \`dcbde3d9b93e63e3e39a15ec1f68fee765398080b7389a8ef28201b580431f9a\`; Markdown SHA-256: \`d2871e700b39e001e6c5ce2fdeeedb36012a5f43407986e8acabf303ae422d36\`.
- Verified report dimensions: 84/84 cells complete, 100 samples each, 8,400 bouts, paired seeds 263000–263099, no setup failures, 8,397 wins / 3 losses / 0 draws / 0 timeouts (99.964% pooled single-bout win rate).
- School totals: Sagittarius 4,197/4,200 (99.93%); Bestiarius 4,200/4,200. Weapon totals: weightedSling 4,197/4,200 (99.93%); leadSling 4,200/4,200. The three losses all occurred with Sagittarius + weightedSling: Numidian Lion/wind (1), Old Lion/clear (1), Old Lion/wind (1). No leadSling or Bestiarius losses were observed in this sample.
- Aggregate usage: 45,727 stones spent; 33,485 confirmed sling hits (73.2% of attempted shots); 2,684 unarmed follow-up attack attempts after ammunition exhaustion. The latter occurred in 71 of 84 cells. Mean stones used was 5.44 of the eight available. Old Lion cells were the most demanding: 6.44 stones used and 2,008 unarmed follow-up attacks pooled across their 2,800 bouts.
- Treat these outcomes as exploratory only: 100 seeds per cell and a level-1 Rome single-beast encounter without armor, sidearm, learned skills, house upgrades, injuries, bonds or Doctore. They are not the chained Beast Hunt or a campaign balance certification. The 100% sample cells do not prove a true 100% win rate; do not retune class/weapon stats from this matrix alone.
- Performance artifact [17652054041](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17652054041): Mesa 25.2.8 llvmpipe software rendering. Warmed window 2 recorded p95/p99/max = 16.67 ms and zero over-budget frames for 1v1, 3v3 and 5v5. First-window startup maxima were 149.39/142.86/131.37 ms with 6/3/2 frames over 16.67 ms. The driver could not set V-Sync and used dummy audio. This is not owner-GPU 60 FPS certification.
- Windows/Linux desktop build artifact [17652892377](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51309102224/artifacts/17652892377). Native 1v1/3v3/5v5, Beast Arena, UI and pixel-atlas review artifacts were also uploaded in the same run.
- No combat runtime, weapon stats, weather weights, damage coefficients, proficiency rules, save schema, economy, art or animation was changed. No PR was opened or modified. \`main\` remained at \`aaeae4dc515c66f89a000e526c82d0f3efafb6f1\`; existing open PRs were left untouched. P256 specialist actions and Issue #14 chained Beast Hunt remain approval-gated.
- Prometheor plugin: the final live list again showed no personal agent available. Automatic delegation returned \`personal_agent_needed\`; nothing was queued. The code/review work was completed directly through GitHub and the final result was saved in the Prometheor journal.

## Next actions

1. Owner-side manual Windows/Linux sling playthrough: verify ranged orders, eight-stone exhaustion and solo unarmed fallback in the rendered game.
2. Profile the desktop builds on the target GPU; the hosted llvmpipe profile does not replace that gate.
3. Keep P263 isolated. Do not change weapon/class balance without a larger comparative sample and a separately scoped balance review.
