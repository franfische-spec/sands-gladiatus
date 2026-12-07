# Integration Status — Blood & Laurel (2026-12-05)

> **Every AI agent or contributor: read this file before starting work.**
> Add your claim to the "Active work" table before you touch a system, and remove it when your PR is merged or closed.

## Why this file exists

As of 2026-12-05, several agents are working on the repository in parallel, and most of their work is not reaching `main`:

- 6 feature PRs are open (#16, #17, #18, #20, #24, #25), plus 4 Dependabot PRs (#1, #2, #3, #8).
- 4 of the 6 feature PRs conflict with `main` (`mergeable_state: dirty`): #16, #18, #20, #24.
- **Two PRs rebuild the same combat system in incompatible ways:**
  - **#20** (visual atmosphere pass 01) adds a spatial battlefield: two-axis positions, reach, flanking, cover, terrain and combat memory, added to the team resolver.
  - **#24** (Birthright / Grand Crucible) replaces the round resolver with a continuous time-step engine for *all* arena formats: solo, team, chained, chariot and FFA.
- **#18** (solo ranged cadence) routes solo bouts *through the round resolver*, which #24 removes as the active path. If #24 lands, #18 has to be reworked on top of the time-step engine.
- **#25** (household adoption / Hall of Champions) is stacked on #24's branch, so it cannot merge before #24.
- **#16** (relationships) adds an `arena_rescue` hook inside the team round resolver. That hook has to be ported to whichever combat engine wins.

## PR snapshot

| PR | Topic | Base | Mergeable | CI (as reported in PR) | Depends on / conflicts with |
|---|---|---|---|---|---|
| #17 | Beast defense-floor fix | main | **clean** | Ubuntu + Windows tests, seeded audit, six weather jobs and Windows build passed | Independent. Needs a manual Murmillo beast test |
| #24 | Continuous combat engine, Birthright, Grand Crucible | main | dirty | Was queued | Conflicts with #20 and #18 (combat engine) |
| #25 | Adoption, honours, Hall of Champions | #24 branch | unstable (CI running) | Tests passed on Ubuntu + Windows; balance and build were running | Requires #24 |
| #20 | Spatial battlefield and terrain | main | dirty | 303/303 on Ubuntu + Windows | Conflicts with #24 (combat engine) |
| #18 | Solo ranged cadence | main | dirty | Passed; Sagittarius failed the heat/wind weather threshold | Superseded in approach by #24's engine |
| #16 | Relationship history and bond hooks | main | dirty | Game CI passed | Its team-combat hook must follow the chosen engine |
| #1, #2, #3, #8 | Dependabot action bumps | main | — | Check before merging | Independent |

## Recommended merge order (owner decides)

1. **Dependabot #1, #2, #3, #8.** Merge these if their CI is green. The risk is low because they only change workflows.
2. **#17.** Merge after a manual Arena Command beast run with Murmillo. It is independent of the other PRs.
3. **Combat-engine direction: DECIDED by the owner on 2026-12-05. #24 is the base.**
   - **#24's continuous time-step engine is the only active combat engine.** Do not add new features to the old round resolver.
   - Do **not** merge #20 as-is. Port its *spatial layer* (positions, reach, flanking, cover, terrain and combat memory) as a follow-up PR on top of #24's resolver. Keep #20's purely visual parts (pose cues, dust, regional palettes, formations) if they still apply.
4. **#24.** Rebase on `main`, resolve the conflicts and re-run CI.
5. **#25.** Rebase onto `main` once #24 has landed.
6. **#16.** Rebase, and port the `arena_rescue` protective-guard hook into the time-step engine.
7. **#18.** Re-implement solo ranged cadence (ammo, reload, signature shots) inside the time-step engine, or close it if #24 already covers it. Track the Sagittarius balance problem in #19.

## Rules to avoid duplicate work

1. **One owner per system at a time.** Before you touch any of the systems below, claim it in the "Active work" table:
   - Combat engine: `resolve*` and combat code in `game-core.js`
   - Arena presentation in `game.js` and `style.css`
   - Save format
   - Economy
   - Relationships
   - Sprites and art
2. **Branch from the latest `main`, and rebase at least once a day.** Do not let a branch drift for more than about 24 hours.
3. **Open at most one feature PR per agent at a time.** Get it merged or closed before you start the next one.
4. **Don't stack PRs on unmerged branches** unless there is no alternative. If you must, say so in the PR title.
5. **Big rewrites need a short design note in `docs/` and the owner's approval first.** A big rewrite is any change that replaces a resolver, the save format or the UI architecture.
6. **When your PR merges, update this file**, along with `ROADMAP.md` and `CHANGELOG.md`.

## Active work

| System | Agent / session | Branch / PR | Since |
|---|---|---|---|
| Household legacy | (agent working on #25) | `feat/household-legacy-adoption-honors-07` | 2026-12-05 |
| Sprites and arena presentation | Argos (P151 defensive parry overlays implemented; shield/Scissor foreground marks reviewed; final Retiarius geometry CI/artifact sign-off pending) | `migration/godot-4-runtime` | 2026-12-07 |
| Godot native combat/runtime | Argos | `migration/godot-4-runtime` | 2026-12-05 |

## Open technical debt worth scheduling

- **File size.** `game.js` is about 287 KB, `game-core.js` about 252 KB and `style.css` about 237 KB. Splitting them by system would cut merge conflicts dramatically: for example `combat/`, `economy/`, `relationships/`, `ui/arena/`, `ui/ludus/`. Do this **after** the open PRs are merged, as one coordinated PR with no behavior changes.
- **Balance.** Issue #4 (win-rate spread) and #19 (Sagittarius) remain open. Re-run the seeded audit once the combat engine is settled, because numbers measured on the old resolver will no longer apply.
- **Manual smoke test.** Browser and Electron startup, plus the Windows installer and portable build, are still unchecked in ROADMAP P0.

## Argos acknowledgement — 2026-12-05

- This file was read and integrated into the repository during the current session.
- P38 and the P39 raster experiment are superseded visually by P40 on the existing #25 branch. No additional feature PR is being opened while #25 is active.
- P40 replaces the active renderer with hand-authored 32 × 40 pixel layers, a ~32-pixel character silhouette and 24 discrete pose frames, enlarged 4× without smoothing. Off-hand weapons, the Laquearius lasso and Titan pixel scaling are preserved. Combat logic, saves, fighter stats and equipment definitions remain untouched. Runtime visual inspection is still required.
- The #24 continuous time-step engine remains the sole combat-engine base. No work should be added to the superseded round resolver; any spatial-combat follow-up must be designed on top of #24.
- The PR list and CI summary above are the supplied snapshot, not a live status feed. Verify current PR/workflow state before any merge or rebase decision.


### Argos — Godot team-combat migration slice — 2026-12-05

- Active scope: native GDScript team combat. The JavaScript resolver, balance rules, economy, progression values and save schema are untouched.
- Added a validated continuous-combat entry point for pairs, 3v3, 5v5, 3v1 champion bouts, generated teams and custom team sizes.
- Added per-fighter target selection, two-dimensional approach/retreat, initiative ordering and independent combat clocks.
- Added seeded native regression fixtures for supported formats, lane movement, duplicate IDs, undersized rosters and explicit rejection of unported chariot combat.
- The Godot arena screen still presents one actor per side. Chained bouts, chariots, multi-faction FFA and the full combat-intelligence parity port remain pending.


### P41 — Godot native team-combat domain verification

- Code head: `33ee896bbc4ae96c1fe1b81083dd4d7016254c85`.
- CI: [run 47540682218 — success](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47540682218).
- Passed: Godot import/parse, headless boot, native regression suite (including team formats), Allegro build/self-test, 384-cell atlas export and validation, Windows and Linux release exports, uploads.
- Artifacts: atlas ID `15941550721`; desktop builds ID `15940449654`.
- P41 is accepted as a **combat-domain** increment only. Multi-actor arena stage and roster selector are P42; chained/chariot/FFA combat remain unported.
- Manual desktop launch/play QA remains outstanding.


## Live integration checkpoint — 2026-12-07 17:33 UTC

- Current Godot runtime branch: migration/godot-4-runtime; P132 work is active there. Latest recorded checkpoint: grounded arena shadows and faction pips; CI run 47900882955 was queued for the P132 code/test/docs head at the time of this note.
- PR #26 (team target retention) is closed unmerged as superseded; the 24-point retention behavior and regression coverage already exist on the migration branch. Do not reopen it.
- PR #25 remains open against the unmerged continuous-combat branch; do not assume it is integrated into the Godot migration branch.
- PRs #16, #18 and #20 remain open/draft and non-mergeable against main; PR #24 remains open and is the base of #25. The migration branch is the active Godot runtime line; reconcile legacy PRs only after checking their exact diffs against this branch.
- This snapshot is a dated integration note, not a live feed. Re-fetch branch, PR and workflow state before the next integration decision.


### P133 validation / CI gate
- Added tests/arena-faction-markers.test.cjs to the explicit Node contract list in .github/workflows/godot-native.yml; P132's faction-shadow test had existed but was not actually invoked by the Godot Native workflow.
- P132 run 47900882955 ended startup_failure without creating any jobs. Run 47900958307 is still queued at earlier commit 95337009d87e5767852b2deb4bf2c67e23c68f80 and has no jobs yet; it does not validate P133.
- P133 renderer/test and updated workflow are on migration/godot-4-runtime. Obtain a new successful run on the current branch head before treating this visual pass as verified.
