# Architecture Notes — Godot Production Runtime

> **Current authority for `migration/godot-4-runtime`: Godot 4.7.2 is the only production runtime.**  
> Electron/browser files and the recovered Iteration 07 documentation are retained as historical compatibility/reference material only. They do not define the shipping runtime or override the Godot project configuration, current agent rules, or this document.

## Production runtime

- **Engine and entry point:** Godot 4.7.2; `project.godot` launches `scenes/main.tscn`, which attaches `scripts/main.gd`.
- **Application and views:** `scripts/main.gd` owns the native application shell, view routing, campaign orchestration and presentation controls. Native views and renderers live in `scenes/` and `scripts/`.
- **Campaign persistence:** `scripts/campaign_store.gd` owns the local `user://` campaign save, normalization and backup/recovery behavior. New persistent systems must preserve legacy save compatibility and add regression coverage.
- **Game systems:** combat simulation, battle reports, skill progression, rival simulation, arena staging, roster, training, market, legacy and estate views are native Godot scripts. Data-driven catalogs/layouts live in `data/`; native visual assets and generated review atlases live under `art/`.
- **Visual baseline:** native UI and scene canvases use integer-scaled low-resolution pixel art, nearest-neighbour filtering and authored 32×40 gladiator compositions. Domina is the visual/combat reference; all assets and compositions remain original.
- **Performance target:** project settings configure a 60 FPS cap and 60 Hz physics. Treat these as configuration targets, not proof of sustained frame time; only verified desktop profiling establishes performance.
- **Auxiliary tooling:** Allegro is used only for atlas/bitmap validation. It is not a runtime or alternative renderer for production gameplay.

## Build and verification

The authoritative workflow is `.github/workflows/godot-native.yml`. It imports/parses the project with Godot, runs Node source-contract tests, Godot native tests, builds and runs the Allegro atlas validator, exports/validates pixel atlases, captures actual Godot screens, and exports Windows/Linux desktop builds.

- Node contracts verify source-level architecture and integration expectations; they do not substitute for runtime tests.
- Godot headless tests verify native campaign, save, renderer and combat behavior.
- Screenshot artifacts prove only the rendered views actually captured and inspected.
- Successful exports prove packaging completed; they do not replace a manual interactive playtest on target machines.

## Historical JavaScript/Electron compatibility source

The repository also retains the recovered Iteration 07 implementation: `index.html`, `style.css`, `game.js`, `game-core.js`, `game-mythology.js`, `desktop/main.cjs`, and related Node tests/assets. These files are useful for source comparison, migration audits and parity recovery. **Do not add new production gameplay or visual features to this legacy path, do not switch the application back to Electron, and do not treat old handoffs that call Electron the target runtime as current instructions.** Godot 4.7.2 remains the sole production runtime unless the owner explicitly changes this decision.

## Domain and persistence guardrails

- Keep the ludus and gladiators as the primary domain; politics, economy, family, religion and mythology support that loop.
- Keep transient mood separate from enduring personality and long-term relationships.
- Keep UI rendering separate from rule calculations where practical.
- Prefer explicit dependencies, data-driven definitions and pure functions for balance-sensitive calculations.
- Preserve deterministic simulation behavior where already specified.
- Avoid unbounded event/save growth in endless campaigns; archive or summarize history.
- Preserve offline/local-first play unless a network feature is explicitly designed.

## Recovered Iteration 07 architecture (historical record)

The following describes the imported source before the Godot migration. It is retained to explain the compatibility files above, not to describe the current production execution path.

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