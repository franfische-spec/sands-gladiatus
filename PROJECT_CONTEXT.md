# Project Context — Blood & Laurel

## Vision
Build a deep, replayable gladiator-school management simulator. The ludus and gladiators remain the center; family, politics, economy, religion, and historical change are supporting systems that create pressure and opportunity around the school.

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

## Recovered implementation baseline (Iteration 07)
- Archive recovered from the project library on 2026-12-04; it contains 23 files.
- JavaScript game modules: `game.js`, `game-core.js`, and `game-mythology.js`; browser UI in `index.html` and `style.css`.
- Electron desktop entry at `desktop/main.cjs`; electron-builder configuration for NSIS and portable Windows x64 targets.
- Local artwork and application icon are bundled under `assets/`.
- Five Node test files cover core/combat, judgment, mythology, integration, and desktop packaging/security.
- The extracted archive's test suite was executed on 2026-12-04: **50 passed, 0 failed**.
- A Windows Actions workflow is configured in the archive, but no Windows executable or real Electron runtime test has been verified.

## Repository status
The GitHub repository currently contains project documentation, issue/PR templates, a security policy, and contributor/release guidance. **The 23 source/archive files have not yet been imported into the GitHub repository.** Do not call the GitHub checkout playable until the source, assets, tests, package files, and workflow are present and verified from a clean checkout. See `docs/ITERATION-07-BASELINE.md`.

## Working protocol
- Inspect repository contents before every implementation phase.
- Make focused changes, document them, and add regression tests.
- Run the available test suite and syntax checks; record exact outcomes.
- Do not claim tests, builds, uploads, or packaging succeeded unless verified.
- Keep roadmap and changelog current.
- Treat `docs/PHASE-01-GLADIATOR-IDENTITY.md` as the first planned gameplay-system specification.