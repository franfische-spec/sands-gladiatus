# Architecture Notes

These notes describe the recovered Iteration 07 layout. Confirm details against source as it is imported; this is not a substitute for source-level API documentation.

## Runtime layers
- **Browser renderer:** `index.html` provides the document shell, `style.css` the visual system, and `game.js` the primary UI and game orchestration layer.
- **Core rules:** `game-core.js` contains reusable game/combat logic and is covered by the core tests.
- **Mythology rules:** `game-mythology.js` holds deity/pantheon logic and is loaded before the game interface.
- **Desktop host:** `desktop/main.cjs` creates the Electron window and applies renderer security controls.
- **Assets:** local SVG, PNG, and ICO files support the arena presentation and desktop identity.

## Module loading
The browser page loads the mythology rules before the main game interface. The desktop package includes the HTML, CSS, JavaScript modules, desktop entry, and local assets. Keep script order and packaging file lists synchronized when adding modules.

## Persistence and compatibility
The game normalizes older saves to provide newly introduced moral, relationship, and mythology fields. Any future system must inspect the existing save schema first, use safe defaults, and add regression tests for older saves. Avoid assuming a save migration is safe merely because a new campaign works.

## Testing boundaries
The recovered tests use Node's built-in test runner and exercise core rules, combat balance, judgment, relationships, mythology integration, and desktop packaging/security configuration. These tests do not execute the full renderer or Electron runtime; add smoke/e2e coverage separately when a reliable runner is available.

## Suggested future separation
As the codebase grows, extract cohesive rule systems behind stable, testable interfaces rather than splitting files solely by size. Good candidates for future boundaries include gladiator identity, training, relationships, injury/recovery, economy, historical simulation, and campaign chronology. Each should own normalization, deterministic test hooks, and migration behavior where it persists state.

## Architectural guardrails
- Keep the ludus/gladiator simulation as the primary domain model.
- Keep transient mood separate from enduring personality and long-term relationships.
- Keep UI rendering separate from rule calculations where practical.
- Prefer explicit dependencies and pure rule functions for balance-sensitive calculations.
- Avoid unbounded event/save growth in endless campaigns; archive or summarize history.
- Preserve offline/local-first play unless a network feature is explicitly designed.