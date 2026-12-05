# Side-profile character art — 2026-12-05

## Native pixel compositor

The active combat renderer is a hand-authored 32×40 raster compositor. It paints one-pixel clusters onto an integer grid and scales that grid with nearest-neighbour rendering. Character silhouettes are built from discrete anatomy, cloth, leather, skin, metal and equipment layers; no SVG polygons, antialiased paths, gradients or fractional joint transforms are used for fighter artwork.

The palette uses compact three-tone material ramps, a near-black outline and strong negative space. Each school keeps its own helmet profile, armor weight, shield shape and weapon family. The same renderer covers all ten Roman gladiator schools and the larger character archive. Equipped head, chest, shoulder, waist, leg, shield and weapon slots override the corresponding school layer, so the roster loadout is visible in the arena.

## Twenty-four discrete combat compositions

The renderer owns one master 24-frame strip at 768×40 pixels. It is arranged as eight combat clips, each with three authored frames: idle, attack, feint, signature technique, guard, hit reaction, dodge and fall. The frames are composed from whole-pixel translations of the body, head, lead leg, rear leg, shield, arm and weapon. Weapons use discrete pixel shapes and integer raster strokes; they do not rotate through fractional angles.

The browser selects the relevant three-frame range from the shared sheet using stepped background positions. Idle and guard loop; attacks, feints, techniques, impacts, dodges and falls play once. Reduced-motion settings stop frame changes while retaining the selected raster artwork.

## Integration and archive

Single duels, team combat, the sparring preview, roster portraits and the 1,500-entry character archive all use the same renderer. Player and opponent sprites face one another by mirroring the complete raster sheet; the underlying source artwork always faces right. The original combat simulation, timing, equipment data, saves and progression rules are unchanged.

## Verification still required

Automated tests cover native dimensions, all 24 integer-pose compositions, school-specific outputs, equipment-driven differences, 1×1 pixel paint operations, animation clip ranges and desktop packaging. Browser and packaged Electron playtesting remains necessary to tune character scale, silhouettes, frame timing and combat readability across display sizes.


## School-specific protection pass — 2026-12-05

Each Roman school now selects a dedicated pixel armor profile rather than only a generic heavy/light toggle. The compositor distinguishes segmented and scale chest pieces, leather and padded protection, Thraex/Hoplomachus chest profiles, the Provocator breastplate, Retiarius shoulder-and-arm manica, Dimachaerus wraps and the Scissor's arm guard. Greave coverage is configured by school and can still be overridden by equipped leg armor. Custom chest equipment replaces the class base layer without changing pose or identity.
