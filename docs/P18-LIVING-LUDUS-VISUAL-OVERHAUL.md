# P18 — Illustrated Ludus and living estate presentation

## Visual problem addressed

The estate's first impression still relied on a gradient banner, CSS pseudo-buildings and compact fighter sprites. The result communicated management panels more than a place the player could inhabit.

## Delivered in this slice

- Added `assets/ludus-vista.svg`, an original wide Roman scene with porticoes, tiled roofs, skyline, central sand court, bathwater, standards and olive trees.
- The Estate hero now uses the local panorama and stages up to two actual gladiators from the deterministic courtyard routines. Current school, equipment, wound state, birthright, names and routine labels come from live save data.
- Added `assets/ludus-plan.svg`, an illustrated bird's-eye compound plan with all eight service buildings around the palaestra, connecting paths, garden beds, roofs and a south gate.
- Facility names and levels remain live HTML overlays; the artwork does not duplicate building progression or game logic.
- Both SVGs are self-contained and bundled by the existing Electron `assets/**/*` rule.
- No campaign RNG, progression, save schema, combat resolution or economy changed. Hero motion respects reduced-motion preference and mobile layouts keep one featured fighter.

## Remaining visual work

This is the first visible art slice, not a claim that the whole game is graphically complete. Next priorities are the roster, training yard and arena, followed by visual spaces for remaining text-heavy management views. Manual browser/Electron inspection remains outstanding.


## Follow-up — roster and training scenes
- Active roster cards now use a taller school-specific portrait plate with the live pixel sprite, name, school, level, equipment silhouette, and a small condition label.
- Retired and memorial entries keep their original character portrait and identity rather than showing empty grey rectangles.
- Training begins with a wide palaestra tableau containing up to three actual fighters from the current deterministic courtyard schedule; the Doctore and daily weather/season are reflected in the live scene.
- No fighter attributes, XP, routine selection, or training costs change in this presentation slice.

- Added `assets/training-yard.svg`: an original covered palaestra with a perspective sand floor, training posts, weapon rack, shield wall, water trough, rear colonnade and sunlight through the roof. The training banner now uses this dedicated scene.


## P20 — Continuous arena environment
- Added `assets/arena-colosseum.svg`, a dedicated environment showing the amphitheatre tiers, crowd rows, arches, vomitoria, standards, arena wall, gates and fighting sand.
- Applied it behind the existing solo continuous-combat stage. Existing event choreography, animation classes, combatant nodes, damage/tempo telemetry and the continuous resolver remain untouched.
- Added contrast treatment for combatant silhouettes and their labels. The environment is local SVG, so browser and Electron use the same asset.
