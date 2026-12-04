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

## Known baseline (Iteration 07; local archive)
- JavaScript game with `game.js`, `game-core.js`, and `game-mythology.js`; browser UI in `index.html` and `style.css`.
- Electron desktop entry at `desktop/main.cjs`; packaging configured with electron-builder for NSIS and portable Windows targets.
- Existing test suite was reported as 50/50 passing for Iteration 07.
- Windows GitHub Actions workflow was configured, but a Windows executable and real Electron runtime test had not been verified.
- The complete Iteration 07 archive is separate from this repository at the time this context was written. Do not assume source files are already present here.

## Repository status
The repository was initialized with documentation only. Import the actual Iteration 07 source, assets, tests, package files, and workflow before claiming this repository is a complete project checkout.

## Working protocol
- Inspect repository contents before every implementation phase.
- Make focused changes, document them, and add regression tests.
- Run the available test suite and syntax checks; record exact outcomes.
- Do not claim tests, builds, uploads, or packaging succeeded unless verified.
- Keep roadmap and changelog current.
- Treat `docs/PHASE-01-GLADIATOR-IDENTITY.md` as the first planned gameplay-system specification.