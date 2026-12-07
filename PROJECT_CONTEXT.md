# Project Context — Blood & Laurel

## Vision
Build a deep, replayable gladiator-school management simulator. The ludus and gladiators remain the center; family, politics, economy, religion, and historical change are supporting systems that create pressure and opportunity around the school.

## Current production runtime — authoritative (2026-12-07)

- **Godot 4.7.2 is the only production runtime.** The canonical implementation is on branch `migration/godot-4-runtime`.
- `project.godot` launches `scenes/main.tscn`; the native application/view controller is `scripts/main.gd`.
- Campaign saves are managed by `scripts/campaign_store.gd`; additions must normalize safely and retain backward compatibility.
- Godot Native CI covers import/parse, Node contracts, Godot native tests, Allegro atlas validation, actual UI/combat captures, and Windows/Linux desktop exports.
- Allegro remains an auxiliary atlas-validation tool, never a gameplay runtime.
- The imported JavaScript/browser/Electron code and Iteration 07 docs remain historical compatibility/reference material. Do not treat Electron-target instructions in older handoffs as current or migrate production work back to Electron. This is confirmed by the owner on 2026-12-07.
- The project aims for 60 FPS and uses a 60 Hz physics configuration; sustained performance must still be established by measured desktop profiling.

## Core experience
- Manage a ludus: recruit, house, train, equip, heal, discipline, promote, sell, free, and retire fighters.
- Experience both automated combat simulation and direct player control.
- Build a school reputation through fighters, events, rivalries, and decisions.
- Generate emergent stories from interacting systems, not only scripted events.
- Support long-running and endless campaigns, including dynastic succession and a world that changes across centuries.

## Design principles
1. Gladiators and the ludus are never secondary to meta-systems.
2. Character traits and relationships must have observable gameplay consequences.
3. Long-term outcomes should emerge from understandable rules and player choices.
4. Prefer data-driven, testable modules over tightly coupled features.
5. Preserve existing code and save compatibility wherever practical; avoid rewrites without evidence.
6. Keep historical plausibility while allowing alternate histories and mythology where the game supports it.

## Recovered implementation baseline (Iteration 07 — historical pre-Godot snapshot)
- Archive recovered from the project library on 2026-12-04; it contains 23 files.
- JavaScript game modules: `game.js`, `game-core.js`, and `game-mythology.js`; browser UI in `index.html` and `style.css`.
- Electron desktop entry at `desktop/main.cjs`; electron-builder configuration for NSIS and portable Windows x64 targets.
- Local artwork and application icon are bundled under `assets/`.
- Five Node test files cover core/combat, judgment, mythology, integration, and desktop packaging/security.
- The extracted archive's test suite was executed on 2026-12-04: **50 passed, 0 failed**.
- The archive is committed to `project-source/`, and the verified importer committed the recovered source files to `main`.
- GitHub Actions on Ubuntu has passed dependency installation, syntax checks, regression tests, and deterministic combat audit for the imported checkout.
- A deterministic combat audit found substantial class disparities in advanced arena modes; see the verification report and issue #4.
- Windows cross-platform tests and installer/portable packaging are tracked by GitHub Actions; do not claim a Windows artifact until verified.
- Phase 01 now gives new and legacy gladiators persistent, deterministic identity, personality, and motivation profiles with a roster readout. First bounded hooks connect personality to daily training effort and autonomous combat decisions; event-driven motivation progress and gradual personality evolution now respond to campaign events and accumulated experience; a 500-day stress test is in place. Phase 02 now extends the existing reciprocal bond model with trust, respect, resentment, admiration, obligation, and bounded event history. Sociability/self-control shape barracks outcomes; sustained Doctore mentorship builds bonds; strong or strained ties modestly influence daily training effort. The recruit-to-arena-to-recovery-to-management loop has been audited; combat outcomes feed rewards, renown, injuries, scars, household morale, and relationship history. Data-driven arena format definitions now cover 1v1, 2v2, 3v3, 5v5, and 3v1 champion encounters, but the live team-combat engine is still pending. A 500-day development simulation now verifies bounded traits and persistent progression.

## Repository and source-import status (historical import record; not the current runtime)
The 23-file source archive is committed at `project-source/Blood-and-Laurel-iteration-07.zip`. The importer verified its archive hash and all 23 file hashes, then committed the recovered source into the repository root while preserving repository documentation and workflows. Ubuntu CI has passed on the imported checkout. Windows tests and packaging must be checked separately before claiming a verified desktop build. See `docs/SOURCE-IMPORT.md` and the latest GitHub Actions run.

## Working protocol
- Inspect repository contents before every implementation phase.
- Make focused changes, document them, and add regression tests.
- Run the available test suite and syntax checks; record exact outcomes.
- Do not claim tests, builds, uploads, or packaging succeeded unless verified.
- Keep roadmap and changelog current.
- Treat `docs/PHASE-01-GLADIATOR-IDENTITY.md` as the first planned gameplay-system specification.