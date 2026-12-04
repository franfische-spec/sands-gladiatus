# Blood & Laurel

A gladiator-school management and simulation game focused on the ludus, its fighters, emergent stories, and a changing Roman world.

## Project status

This repository is being established as the canonical home for the project. The original working source currently exists in a separate local project archive (Iteration 07); **the full game source has not yet been imported into this repository**. Do not treat this repository as a complete playable build until the source files, assets, tests, and build configuration have been committed and verified.

## Design pillars

1. **The ludus and gladiators are the core.** Management, training, combat, injuries, morale, reputation, and fighter development must remain central.
2. **Emergent lives, not disposable stats.** Gladiators should have individual identities, motivations, relationships, histories, and long-term consequences.
3. **Combat with meaningful choices.** Automatic simulation and direct player control should coexist.
4. **A living historical world.** Politics, economy, religion, rival schools, and changing eras should affect the player's school without displacing its core loop.
5. **Generational continuity.** The school and its legacy should remain playable across centuries, with an endless mode that evolves over time.
6. **Consequences and replayability.** Systems should interact to produce varied, understandable outcomes rather than isolated bonuses.

## Development approach

- Preserve the existing implementation; inspect before changing and prefer incremental integration over rewrites.
- Work in small, documented phases.
- Add tests for new behavior and run the existing suite after changes.
- Never claim a build or test passed unless it was actually run.
- Keep PROJECT_CONTEXT.md, ROADMAP.md, and CHANGELOG.md current so future contributors and AI assistants can resume work reliably.

## Current implementation baseline

The last known delivered local baseline is **Iteration 07**. Its recorded state included 50 passing tests, a Windows packaging configuration and workflow, and initial visual polish. The Windows executable had **not** been built or verified at that point. These are historical project notes, not a claim that this repository currently contains those files.

## Documentation

- [Project context](PROJECT_CONTEXT.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Phase 01 — Gladiator identity and personality](docs/PHASE-01-GLADIATOR-IDENTITY.md)