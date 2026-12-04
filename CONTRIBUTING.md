# Contributing to Blood & Laurel

Thanks for helping build Blood & Laurel. The project is a systems-heavy gladiator-school simulator; changes should strengthen the ludus and gladiator experience.

## Before changing code
- Read `PROJECT_CONTEXT.md`, `ROADMAP.md`, and the relevant design notes.
- Inspect the current implementation and save format before changing a system.
- Prefer small, reviewable changes over rewrites.
- Preserve old saves or include an explicit, tested migration.

## Gameplay design standards
- Keep gladiators and the ludus at the center of the experience.
- Prefer interacting systems with understandable consequences over isolated stat bonuses.
- Avoid deterministic personality labels: traits should influence tendencies, not remove player agency.
- Use bounded, reproducible randomness where practical.
- Keep historical and alternate-fantasy content clearly distinguished.
- Consider long campaigns, performance, and save growth when adding persistent history.

## Code and tests
- Follow the style of the surrounding code; avoid unrelated formatting churn.
- Add regression tests for bug fixes and behavior changes.
- Test boundary values, older saves, and interactions with existing systems.
- Run `npm test` and any relevant syntax/build checks before submitting.
- Never report a test or build as passing unless it was actually run.

## Pull requests
Include:
1. The player-facing problem or opportunity.
2. The systems/files changed and why this approach fits the existing architecture.
3. Tests run and their exact result.
4. Save compatibility or migration notes.
5. Screenshots or a short recording for visual changes, when practical.
6. Known limitations and follow-up work.

Do not include generated installers, `node_modules`, credentials, private player saves, or unrelated assets in commits.