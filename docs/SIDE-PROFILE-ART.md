# Side-profile character art — 2026-12-04

- Added `game-side-sprites.js`, loaded after the original equipment-aware renderer. It preserves the existing `LudusSprites` API and equipment catalogue while replacing the fighter silhouette with a right-facing side profile.
- Combatant images are oriented toward one another: the player faces right and the opponent is mirrored to face left. This is a true profile drawing, not a frontal sprite rotated in CSS.
- The new `LudusSprites.gallery(1500)` catalog provides 1,500 stable, deterministic character entries across gladiator schools, civilians, soldiers, guards, attendants, doctors, merchants, politicians and nobles. Variants are rendered lazily from their stable seeds to avoid shipping 1,500 redundant PNG files.
- Added `sprite-gallery.html`, a paginated in-app archive (30/50/100 entries per page) with category filtering.
- Desktop packaging includes the new renderer and archive.
- Art direction: modern detailed pixel art, Roman materials and silhouettes, clear profile readability, equipment-specific shapes, distinct civic clothing and political regalia.
- Verification: automated tests are added for gallery count, unique IDs/seeds, category coverage, API compatibility and determinism. Runtime visual QA remains necessary to tune proportions and animation frames.


## Combat animation pass

The arena uses distinct looping footwork for each fighter between exchanges, then the existing strike, feint, technique, guard, dodge and fall choreography takes over. Profile sprites are larger in the duel scene, grounded by shadows, and produce a brief directional blade-trail flash on attacks. Reduced-motion settings disable the new looping movement.


## Articulated action poses

The side-profile renderer now bakes distinct arm/weapon and leading-leg articulation into cached images for idle, attack, technique, guard, hit, dodge and fall poses. Individual duels map the current combat animation to those poses; team bouts derive them from the actual source/target/evasion records. Team fighters also animate at sprite level for strikes, hits, evades and falls rather than moving only their surrounding card.


## Six-frame combat sequences

Combat rendering now uses procedural six-frame strips generated on demand from separate arm/weapon and lead-leg joint angles. Distinct strips cover idle footwork, guard, attack, special technique, hit reaction, dodge and fall. The browser animates them with stepped background frames; the enemy's strip is mirrored so both fighters face inward. Non-combat portraits and roster cards retain the lighter still renderer.


## Arena preview and team falls

The live sparring preview on the arena selection screen now uses the looping idle sprite strip for both champions, rather than a still illustration. Team combat pose selection explicitly switches defeated fighters to the six-frame fall sequence, in addition to the existing hit, strike and dodge reactions.


## Dedicated feint sequence

Feints now have their own six-frame pose strip: a short deceptive arm extension, a changed lead-foot angle, then a visible recovery. It is not reusing the direct-strike frames, so the move reads differently in both single and team visual language where explicitly selected.


## Spatial team arena and distance

Team bouts now place both formations on a shared arena stage above the tactical command cards. Every fighter is positioned independently, carries a live health bar and action pose, and remains visible after falling. Enemy placement reacts to the simulation's four real range bands (close, engaged, long and extreme), so advancing and retreating are reflected spatially rather than only in the combat log.


## Formation movement

Team arena presentation also retains each completed player order. A fighter ordered to advance shifts forward on the stage; a retreat order shifts them back and leaves a visible movement cue. These presentation changes use the same resolved orders as the combat simulator and do not add or remove gameplay movement on their own.


## Detailed school-specific sprite atlas

A new transparent five-cell, 640×160 atlas supplies higher-detail, hand-rendered side profiles for Murmillo, Thraex, Retiarius, Secutor and Hoplomachus. The five main schools now render from this atlas in combat, roster previews and the character archive; other character types retain the procedural renderer while the art library expands. The source is packaged from `assets/gladiators/roman-gladiator-atlas.png`.

## Continuous action choreography

The premium school sprites use continuous CSS choreography for guarding, strikes, feints, signature techniques, impacts, dodges and falls. The single-duel fighters lunge toward each other and the shared team stage animates approach and recoil independently of the underlying sprite. These are smooth transform curves rather than a stepped six-frame strip; the reduced-motion preference still disables the continuous movement.


## Ten supported school identities

The premium atlas retains five authored base silhouettes. Five additional schools now share the closest matching base anatomy while adding their own weapon treatment and motion language: Provocator (shield-and-riposte), Dimachaerus (dual blades), Scissor (crescent gauntlet), Bestiarius (beast spear) and Laquearius (lasso-and-dagger). Their distinctive trails are event-driven, appear only during active actions, and are suppressed by reduced-motion preferences.


## Arena atmosphere and asynchronous team motion

The shared arena now has ambient heat shimmer, drifting sand, subtle per-fighter idle footwork with phase offsets, and a short camera/sand reaction when a team hit resolves. Team actions are staggered from the ordered impact records and remain locked for the exchange animation window; the scene also honors reduced-motion preferences.


## Authored arena panorama

The solo duel and shared team battlefield now use the same independent 640×240 colosseum panorama as their deep background layer. The image contains only the arena architecture, banners, crowd and sand; fighters, HUD, lighting overlays, torches, impact dust and combat state remain live game elements above it.
