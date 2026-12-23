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
