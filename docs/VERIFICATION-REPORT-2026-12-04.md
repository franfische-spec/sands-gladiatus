# Verification Report — 2026-12-04

## Scope and provenance

All checks in this report were run against the recovered `Blood-and-Laurel-iteration-07(3).zip` archive after extracting it into a clean temporary directory. They were **not** run against a GitHub checkout because the repository currently contains project documentation and automation only; the 23 game/source files have not yet been imported.

Archive inventory: 23 files (game modules, UI, assets, Electron entry, package manifests, five test files, combat audit script, Windows build script, and project documentation).

## Automated regression tests

Command:

```sh
node --test tests/*.test.cjs
```

Result: **50 passed, 0 failed, 0 skipped**.

Coverage represented by the current suite:
- Combat schools, damage bounds, defense, class passives, arena unlocks and modes.
- Injuries, scars, barracks relationships, rivalry/friendship effects.
- Judgment choices, family reunification, loyalty/fear and legacy save normalization.
- Mythology state, offerings, shrines, favor and divine event cadence.
- Desktop packaging configuration, local assets, and Electron security settings.

## Static checks

- `node --check` passed for every `.js` and `.cjs` file in the archive.
- `package.json` and `package-lock.json` parsed successfully.
- The existing Windows Actions workflow parsed as YAML.
- The combat audit was run twice with identical output, confirming deterministic results for its seeded scenario.

## Combat balance smoke audit

Command:

```sh
node scripts/combat-balance.cjs
```

Scenario: 2,000 seeded runs per school, level 1, no equipment or upgrades, Rome, autonomous combat.

| School | Champion's Circuit clear | Beast Hunt clear |
|---|---:|---:|
| Murmillo | 2.3% | 0.1% |
| Retiarius | 82.2% | 95.2% |
| Thraex | 31.9% | 34.2% |
| Secutor | 4.5% | 3.8% |
| Dimachaerus | 36.4% | 52.5% |
| Hoplomachus | 91.3% | 81.2% |
| Provocator | 17.8% | 8.9% |
| Bestiarius | 48.8% | 100.0% |
| Laquearius | 87.8% | 86.0% |
| Scissor | 72.3% | 17.7% |
| Samurai (optional fantasy) | 44.6% | 53.3% |
| Norse Raider (optional fantasy) | 50.2% | 0.5% |

House Trial clear rate was 100% for all schools in this baseline scenario.

### Interpretation

The advanced-mode spread is a major balance warning, not a final balance verdict. Some class specialization and mode-specific advantages are expected, but near-zero success for several schools alongside 80–100% success for others suggests the autonomous simulation, enemy matchups, or mode scaling may be overfitting class kits. This should be investigated before changing raw stats: inspect enemy profiles, decision priorities, defensive recovery loops, damage mitigation, and the encounter sequence first.

Do not normalize every school to identical performance. Target viable but distinct strategies, with meaningful trade-offs and clear matchup reasons.

## Known environment limitation

The current execution environment cannot resolve external package hosts, and the Electron dependencies are not installed. Therefore no Electron runtime launch, NSIS installer, portable executable, or Windows smoke test is claimed here. The GitHub Windows workflow is intended to perform those checks after the source import.

## Next test priorities

1. Import the exact archive files into GitHub and verify hashes against the archive.
2. Run the same test and syntax commands from a clean GitHub checkout.
3. Add the seeded combat audit to CI as a non-blocking report initially.
4. Add per-mode balance guardrails only after agreed target ranges are defined.
5. Run Electron packaging on the hosted Windows runner and inspect the produced artifacts.
6. Add browser/Electron save round-trip fixtures before expanding fighter identity data.


## Repository import and first identity implementation update

The verified archive was uploaded to `project-source/Blood-and-Laurel-iteration-07.zip`. GitHub Actions run `47256166307` executed the strict importer successfully and committed the 23 recovered source files. The Ubuntu job passed locked dependency installation, JavaScript syntax checks, the regression suite, and the deterministic combat audit. Windows cross-platform tests and Windows packaging were not yet verified at the time of the import report; no Windows installer or portable executable is claimed here.

The first Phase 01 identity implementation was subsequently added:
- deterministic stable identity profile (age, origin, social/legal background, prior experience, recruitment day);
- nine bounded personality dimensions, influenced modestly by class stats and legacy temperament labels;
- two persistent motivations with intensity, progress, status, priority, and start day;
- backward-compatible normalization for legacy fighters and malformed/partial profile data;
- roster display of age, origin, primary motivation, and biography.

Local verification after these changes: `node --test tests/*.test.cjs` — **61 passed, 0 failed**; `node --check game.js` and `node --check game-core.js` passed. The identity changes were committed to GitHub in commit `cd585fc8f15082c619400c558170079a79dbdbd4`. They do not yet affect combat or training behavior.


The initial Windows packaging attempt generated both NSIS and portable executables but failed afterward because electron-builder attempted an implicit GitHub release publish without `GH_TOKEN`. The `package:win` script now explicitly uses `--publish never`; a fresh Windows build is running to verify artifact upload without release publishing.

The roster profile readout was extended to display the three strongest personality dimensions. The focused local regression suite now passes **61/61**.

GitHub Actions on Ubuntu passed **62/62 tests** on the imported checkout after the motivation-pool and roster temperament changes. A Windows packaging run at commit `56c4dcc` successfully produced and uploaded the Windows x64 artifact after disabling implicit publishing; a newer Windows run is in progress for the latest game changes.


## Personality gameplay hooks — 2026-12-04

- Daily training effort is influenced by discipline and ambition; the multiplier is clamped to a narrow range around neutral, and legacy/missing personality data defaults to neutral.
- Autonomous combat preferences respond to courage, self-control, aggression, ambition, patience, and adaptability. Player commands are unchanged.
- Full GitHub Actions regression suite on commit bd268fbf91676f726462846010c370ef344be49f: **64 passed, 0 failed on Ubuntu; 64 passed, 0 failed on Windows**.
- Syntax checks passed on both CI platforms. The fresh Windows packaging workflow is triggered by the new game-source update; the latest completed Windows installer artifact still corresponds to the preceding identity/UI revision.


## Event-driven motivation and personality development — 2026-12-04

- Motivation progress is connected to arena outcomes, training, freedom, family reunification, rewards, medical care, and judgment actions.
- Personality changes only after accumulated milestones, and persistent development counters are normalized and preserved.
- Full GitHub Actions regression suite on commit 9d6011b7f0a0803f1d9353b995e147b806231326: **71 passed, 0 failed on Ubuntu; 71 passed, 0 failed on Windows**.
- The corresponding Windows x64 installer and portable executable build is tracked at https://github.com/franfische-spec/sands-gladiatus/actions/runs/47258856421 and was still running when this report was updated.


## Long-run development stress test — 2026-12-04

- Added a deterministic 500-day progression simulation covering training, victories, defeats, motivation completion, personality milestones, and normalization round-trip.
- Latest regression suite on commit ca7b6d48e5709b883f0d2be17a1f734c955c61af: **72 passed, 0 failed on Ubuntu; 72 passed, 0 failed on Windows**.
- Windows packaging run 47258856421 for the preceding gameplay source revision was still building at the time of this update; installer/portable artifact upload has not yet been confirmed.


## Barracks relationship integration — 2026-12-04

- Added a bounded personality influence to existing reciprocal barracks encounters: sociability and self-control shift the positive-outcome chance within 58–86%.
- Existing affinity, friend/rival thresholds, reciprocity, event count, and discipline effects remain intact.
- Latest regression suite on commit 836ee2931fbe12c3e77855d1afc368da6367f0c5: **75 passed, 0 failed on Ubuntu; 75 passed, 0 failed on Windows**.
- Phase 02 audit and next-slice design are recorded in docs/PHASE-02-RELATIONSHIPS.md.


## Contextual relationship effects — 2026-12-04

- Extended reciprocal bonds with trust, respect, resentment, admiration, obligation, and six-entry event history. Legacy bonds migrate while preserving affinity and partner identity.
- Weekly Doctore mentorship builds relationship dimensions gradually; active strong bonds add 4% daily training effort and severe distrust/resentment applies a 4% drag.
- Current regression suite: **82 passed, 0 failed on Ubuntu; 82 passed, 0 failed on Windows**.
- Windows desktop packaging for the relationship gameplay revision is running at https://github.com/franfische-spec/sands-gladiatus/actions/runs/47260026964; artifact upload is not yet confirmed.


## Arena format and partner-death integration — 2026-12-04

- Added 1v1, 2v2, 3v3, 5v5, and 3v1 champion format definitions with exact-size team validation, eligibility filtering, duplicate prevention, HP/injury checks, and optional Doctore exclusion.
- Respect and resentment influence discipline; a gladiator's death records a reciprocal partner-death event for surviving bonds.
- Latest regression suite: **91 passed, 0 failed on Ubuntu; 91 passed, 0 failed on Windows**.
- Windows desktop packaging for this revision is running at https://github.com/franfische-spec/sands-gladiatus/actions/runs/47260608733; artifact upload is not yet confirmed.
