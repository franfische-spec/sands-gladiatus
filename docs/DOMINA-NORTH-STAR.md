# Blood & Laurel — Domina North Star

**Status:** Core product direction. This document is a quality contract for visual, combat, and progression work.

## The central promise

Blood & Laurel should feel recognizably rooted in **Domina**: hand-authored low-resolution pixel-art gladiators, a brutal and immediate arena spectacle, real-time combat that unfolds through continuous movement and decisions, and a management loop centered on the ludus and the lives of its fighters.

The ambition is to expand that experience substantially, not replace its identity with a generic modern RPG, tactics board, or management spreadsheet.

**More depth must amplify the Domina foundation, never dilute it.**

## 1. Visual identity — Domina first

- Gladiators are small, strongly readable pixel-art characters. Their scale, silhouette, detail density, and presentation should evoke the compact fighters of Domina rather than oversized, empty, vector-like figures.
- Character art is authored on a low-resolution pixel grid, with intentional pixel placement, dark contour, controlled three-tone material ramps, and crisp nearest-neighbour enlargement. Vector shapes may support scenery and interface art, but must not become a substitute for the fighters' pixel-art construction.
- Every school must read through silhouette and equipment as well as palette: body proportions, stance, helmet, torso protection, limb protection, shield, and weapon should reinforce its combat identity.
- Equipment changes must be visible on the fighter. Weapon families need recognizable profiles and attack arcs; armor and shields should not collapse into generic recolors.
- Combat animation should communicate weight, anticipation, commitment, contact, recoil, recovery, fatigue, and injury. Motion should be continuous and responsive, not a handful of disconnected poses or a slow slideshow.
- Arena presentation should frame the fighters, not compete with them. Sand, architecture, crowd, banners, lighting, weather, dust, impacts, and blood help sell the spectacle while preserving sprite readability.
- A crowd battle must still read as many individual gladiators, not colored tokens on a tactical board.

## 2. Combat identity — continuous, physical, emergent

- Combat is real-time and continuous. Do not turn the core experience into alternating player/enemy turns or a sequence of menu-selected attacks.
- Attributes and context influence action frequency, timing, control, stamina use, recovery, accuracy, reach, balance, and reactions. These systems should produce observable differences in the arena.
- Fighters can chain pressure while they have stamina, initiative, position, and opportunity; pressure can be interrupted by defense, impact, hesitation, terrain, or exhaustion.
- A meaningful exchange includes approach and spacing, footwork, facing, guard, feints, committed attacks, parries, blocks, evasion, hit reactions, stagger, recovery, pursuit, retreat, and the possibility of a knockdown or finish.
- Weapons must have distinct reach, rhythm, threat, handling, and tactical use. Ranged combat must respect distance, ammunition, reload cadence, and exposure rather than borrowing melee timing.
- Armor and shields should create trade-offs: protection, mobility, fatigue, coverage, and vulnerability. They should influence what happens, not merely add numbers.
- Damage and injury should be legible in animation and persist in the fighter's career. A fighter who is hurt, exhausted, frightened, overconfident, or protecting a trusted ally should not look and behave like a pristine generic unit.
- Team combat scales the same individual combatants into a larger, chaotic encounter. Target changes, rescue attempts, flanking, crowding, temporary openings, partner support, and uneven numbers should emerge without erasing individual health, history, or agency.
- The player should be able to understand why a decisive moment occurred by watching the action and reading concise combat feedback, without needing to inspect hidden calculations.

## 3. Expansion — far more possibility, same core loop

The added depth should extend the original loop across several connected layers:

- **Gladiators:** more schools, body types, fighting styles, temperaments, ambitions, rivalries, friendships, mentors, injuries, scars, careers, freedom, death, adoption, and legacy.
- **Equipment and tactics:** broad weapon and armor families, meaningful loadouts, training specializations, tactical tendencies, counters, and situational choices.
- **Events and opponents:** varied arena formats, asymmetric teams, beasts, champions, rival houses, regional identities, special rules, environmental conditions, and memorable opponents.
- **Ludus management:** meaningful facilities, staff, training schedules, discipline, welfare, finances, rewards, household relationships, and visible spaces that grow with the player's decisions.
- **Progression:** many viable paths with active and passive effects on both attributes and observable behavior. The large skill tree should create different approaches, not one mandatory optimal route.
- **Replayability:** seeded and varied recruits, procedurally changing opportunities, persistent consequences, rival-house evolution, different campaign pressures, emergent fighter stories, and meaningful long-term goals.
- **Legacy:** champions should matter after a bout and after a career. Memorials, statues, family ties, adopted heirs, records, and the history of the ludus should make campaigns feel distinct.

New systems should interlock with existing ones. Do not create duplicate loyalty, injury, relationship, mentorship, or history systems when a persistent implementation already exists.

## 4. Quality gates before calling a slice finished

### Art gate
1. At native sprite scale, a fighter has a clean, recognizable silhouette and does not depend on a nameplate or faction marker to be identifiable.
2. At the intended enlarged display scale, pixels remain crisp; there is no smoothing, vector-clipart appearance, or unnecessary empty body area.
3. School, physique, armor, shield, and weapon differences can be recognized visually in a side-by-side lineup.
4. Important combat poses read clearly at normal play speed, including wind-up, attack, contact, defense, recoil, and recovery.
5. The arena remains visually rich without making the fighters too small or obscuring impacts.

### Combat gate
1. A bout unfolds continuously, with no visible turn-taking cadence.
2. Differences in speed, weapon, reach, fatigue, defense, and injury alter observable action and outcomes.
3. An attack can be continued, interrupted, evaded, parried, blocked, or punished during recovery.
4. Combatants reposition, pursue, retreat, and react to nearby threats instead of remaining on fixed points.
5. Team combat retains individual agency and remains readable as a fight rather than a formation diagram.

### Campaign gate
1. A new option creates a meaningful decision or story, not just another menu entry.
2. Choices have understandable costs, benefits, risks, and consequences over time.
3. Different recruits, builds, events, and rivalries can produce materially different campaigns.
4. New features preserve saves and existing player-facing systems through tested migrations.

## 5. Priority order

1. Make the core gladiators visually excellent and unmistakably pixel-art.
2. Make the 1v1 arena feel physical, continuous, brutal, and satisfying to watch.
3. Carry that same visual and combat quality into team battles without reducing fighters to tokens.
4. Make schools, equipment, physiques, and tactical styles genuinely distinct.
5. Expand the ludus, progression, events, relationships, and legacy around that strong core.
6. Add breadth and replayability without sacrificing clarity, balance, performance, or the original feel.

This order does not prohibit parallel work on systems. It prevents feature volume from being mistaken for a finished game.

## 6. Engineering guardrails

- Godot is the production runtime. Allegro remains a useful auxiliary bitmap/atlas inspection and validation tool, not a competing game runtime.
- Preserve pixel-perfect rendering, deterministic test fixtures where practical, stable fighter identity, and backwards-compatible saves.
- Optimize large battles without merging persistent fighters into anonymous aggregates.
- Every visual or combat change should have focused regression coverage and pass the native Godot/Allegro pipeline before it is treated as integrated.
- A passing build proves integration, not artistic quality. Exported sprites and builds still need visual inspection and playtesting at actual game scale.


## Implementation checkpoint — 2026-12-05

Validated on the native Godot 4.7.2 + Allegro pipeline (CI run #161, commit `901be0bfed6e992dc0d7feb0daef40ea714bb9dd`):

- The native pixel renderer now composes four body profiles — lean, athletic, stocky, and heavy — by changing torso, waist, arm, shoulder-span, and leg widths on the 32×40 pixel grid.
- New recruits receive a deterministic individual physique based on stable fighter identity, with the school's visual build remaining the default bias. This is cosmetic and does not grant raw-stat bonuses. Legacy fighters without the field fall back to their school's kit build.
- Weapon rendering now distinguishes curved and hooked blade families (including falx, sica, katana, falcata, kopis, and khopesh) and gives mace, hammer, and club weapons blunt heads rather than generic sword blades.
- Native combat animation now selects phase-specific tracks for wind-up/strike, recovery, parry, hit, stagger, evasion, reload, and fallen states. Transient actions play finite authored sequences; guard and idle retain loops.
- Defeated fighters visibly rotate into a horizontal knockdown pose; returning to a standing phase restores the upright sprite transform.
- Automated Godot-native tests compare rendered body mass for lean/heavy profiles, verify deterministic physique generation, exercise animation track selection and progression, and check knockdown orientation/recovery.
- CI #161 passed script import, native boot, Allegro bitmap/alpha tests, native data/save/combat/pixel-renderer tests, production atlas export, Allegro atlas validation, and Windows/Linux desktop exports.

**Quality caveat:** passing CI proves that the renderer integrates and exports correctly; it is not a substitute for inspecting the uploaded atlas at actual game scale or watching a representative bout. Manual artistic review and playtesting remain explicit gates.

## Next visual/combat priorities

1. Inspect the exported atlas and correct any body/equipment overlap, unreadable weapon silhouette, or overly noisy pose at native display scale.
2. Add more school-specific body/stance identity without inflating sprites or losing Domina-like compactness.
3. Improve contact readability — especially the distinction between clean parries, glancing blocks, solid hits, stagger, and knockdowns — with sprite motion and restrained impact effects.
4. Validate 1v1 action rhythm first, then carry the same readability into crowded team bouts.


## Implementation checkpoint — contact readability and physical motion (2026-12-05)

Validated on the native Godot 4.7.2 + Allegro pipeline through CI #174:

- Team parry sparks are placed at the midpoint between the source and target weapon-contact positions rather than at the defender's body. Godot-native geometry coverage verifies the exact midpoint.
- Arena contacts have four separate visual profiles: warm impact sparks for damaging hits, brief bright deflection sparks for parries, low slow sand drift for stagger, and a wider ground-level dust burst for knockdowns. Each profile has its own particle count, gravity, lifetime, color family, and draw treatment.
- Contact locations differ by event: chest-height hit, lower stagger, and ground-level fall. Reduced-motion mode suppresses these particles.
- PixelFighter now applies a smooth, short forward lunge on strike/riposte, a backward displacement on evade, and facing-aware recoil on hit/stagger. The sprite returns naturally toward its neutral point during recovery.
- Reconfiguring a fighter between bouts resets transient movement offsets so no prior lunge/recoil leaks into the next bout.
- Native Godot tests verify lunge direction, evade retreat, left-facing recoil, knockdown orientation, return to upright posture, and reset between bouts.
- CI #166, #167, #168, #169, #170, #171, #172, #173, and #174 all completed successfully. The pipeline includes Godot parse/import, native boot, Allegro bitmap/alpha tests, native gameplay/render tests, atlas export and validation, and Windows/Linux desktop exports.

## Preliminary exported-atlas review

The production atlas from the #168 run was downloaded and inspected at enlarged nearest-neighbour scale. The exporter orders school rows alphabetically; the review sheet uses that exact order.

Observed strengths:
- Equipment silhouettes, helmets, shields, palette and armor families already give the schools visible identity.
- The 32×40 source grid stays crisp when enlarged with nearest-neighbour sampling.
- The 24 authored frames contain distinct weapon directions and stance offsets.

Remaining art gaps visible in the atlas:
- Torso, arms and legs still share too much of the same basic anatomy across schools.
- Several animation frames change weapon position more clearly than they change the fighter's weight, torso lean, and foot placement.
- The pose sequences need more readable anticipation, commitment, contact and follow-through at actual play speed.

This is a preliminary sprite-sheet review, not a substitute for viewing a running bout in the actual game window.

## Next implementation focus

1. Increase full-body articulation with whole-pixel torso lean, crouch, and stance changes that stay connected to the feet.
2. Make weapon hand/arm poses follow the weapon's path so the hand does not appear visually detached during a strike.
3. Reinspect the resulting 24-frame sequences at native scale and in motion before adding more cosmetic content.
4. Keep impact effects restrained; fighter silhouettes and weapon contact must remain the dominant read.


## Implementation checkpoint — grounded stance and independent arm articulation (2026-12-05)

Validated through the native Godot 4.7.2 + Allegro pipeline, CI #207–#209:

- The 24 authored poses now include independent rear-knee and lead-knee bend values. The renderer shifts the lower leg and greave rows by whole pixels after the knee line, and moves the foot with the shin so the fighter keeps contact with the sand.
- Weapon arm and support arm now have separate x/y offsets per frame. The weapon hand/grip and weapon follow the attacking arm; the shield and off-hand weapon follow the support arm. Shoulder protection follows its corresponding arm rather than drifting away from it.
- These descriptors are present in the Godot data and mirrored into the legacy sprite metadata. The legacy renderer also applies the separate arm and knee offsets.
- Shield decoration pixels use bounds-safe writes. The first arm-offset integration exposed an edge case where a shifted shield could move a highlight outside the 32×40 cell; this is corrected and covered by the native boot/render pipeline.
- Native test coverage now renders every one of the 24 poses for all 16 schools, compares neutral and leaning torso pixels, compares bent and neutral lower-leg pixels, and verifies that weapon-arm and shield-arm motion are independent.
- The four-physique review atlas is exported separately from production art: 16 schools × 4 physiques × 24 frames. Both production and review atlases are validated with Allegro and uploaded together for inspection.
- CI #207, #208, and #209 passed. The successful jobs cover Godot script import, headless boot, native gameplay/render tests, Allegro bitmap/alpha validation, both atlas exports, Allegro validation of both atlases, and Windows/Linux desktop exports.

## Review findings and next corrections

- The new comparison atlas makes lean, athletic, stocky, and heavy builds easier to evaluate across all schools. Heavy and stocky silhouettes read more clearly on lightly armored fighters; rigid armor still masks some of the underlying physique variation.
- The Murmillo attack strip now changes torso lean, knee bend, weapon-arm position, support-arm/shield position, and weapon angle through the wind-up, strike, thrust, and follow-through.
- Remaining artistic work: strengthen the weight transfer between rear and lead foot, introduce more school-specific stance differences, and inspect real-time 1v1 footage for cadence and contact readability. Sprite-sheet review alone cannot confirm the final in-game feel.


## Implementation checkpoint — planted and lifting footwork (2026-12-05)

Validated on the native Godot 4.7.2 + Allegro pipeline, CI #211–#215:

- Each of the 24 authored frames can now specify separate rear-foot and lead-foot lift values, clamped to a small whole-pixel range.
- The lower-leg pixels rise progressively from the ankle rather than translating the entire leg. The foot sprite follows the same vertical offset, and its horizontal position follows the bent shin.
- Rear and lead feet are independent: a strike can push off the rear foot while the lead foot stays planted; a follow-through can transfer the lift to the lead foot; evasive frames can lift both briefly.
- The browser/legacy sprite renderer mirrors the same foot-lift descriptors so the old and native renderers preserve the same pose metadata.
- Native tests compare pixels in the rear-ankle/foot region and verify that lifting the rear foot leaves the lead-foot region unchanged.
- CI #211–#215 passed, including all 24 poses for all 16 schools, both atlas exports, Allegro validation of production and physique-review atlases, and Windows/Linux desktop exports.

The latest review atlas is from CI #211, run artifact `blood-and-laurel-godot-pixel-atlas`. It confirms that the weight shift is visible in the frame sequence, but it remains deliberately subtle at a 32×40 source resolution. Next improvements should focus on stance-specific planted-foot timing, lateral weight transfer, and clearer school-specific guard/footwork rhythms rather than increasing sprite scale or adding excess particles.


## Implementation checkpoint — school-specific guard and footwork identities (2026-12-05)

Validated on the native Godot 4.7.2 + Allegro pipeline, CI #217–#222:

- All 16 schools now carry an explicit visual stance profile in the shared sprite catalogue: square, pressing, bladed, wide, mobile, hunter, compact, or ranged.
- Profiles alter rear/lead foot spacing, relative foot height, and baseline knee bias using whole-pixel offsets. The 32×40 sprite dimensions and nearest-neighbour scaling remain unchanged.
- Hoplomachus, Norse raider, and Spartan use wider bases; Thraex and Samurai use bladed stances; Retiarius, Dimachaerus, and Laquearius use mobile bases; Sagittarius and Ballistarius use ranged stances. Other schools use square, pressing, hunter, or compact profiles.
- The legacy browser sprite catalogue mirrors the same stance assignments and lower-body composition so the native migration does not create a different-looking fighter in the remaining legacy path.
- Godot-native coverage verifies all schools have valid stance metadata, enough distinct profiles exist, and wide versus compact stances alter the lower-body pixel silhouette. Static coverage checks that the native and legacy catalogs match.
- CI #217–#222 passed, including native renderer tests, all 24 poses across 16 schools, both atlas exports, Allegro validation, and Windows/Linux desktop exports.

The #219 exported lineup shows that the new stances separate the planted base more clearly, although helmet, armor, and weapon silhouettes still carry more of each school's identity than the guard stance alone. The next pass should strengthen school-specific guard and step timing through the actual 24-frame cycle, and should be judged in a running 1v1 bout before applying the same rhythm to teams.


## Implementation checkpoint — stance rhythms and weapon-specific attacks (2026-12-05)

Validated on the native Godot 4.7.2 + Allegro pipeline through CI #227–#235:

- The eight school stance profiles now drive distinct looping guard tracks: square, pressing, bladed, wide, mobile, hunter, compact, and ranged. Each keeps a finite, in-range sequence of authored atlas frames.
- Guard cadence is profile-aware: mobile stances sway more quickly, wide planted stances settle more slowly, and ranged guards remain calmer.
- Strike and riposte tracks now respond to weapon family. Spears and tridents use longer thrust/follow-through sequences; bows use a draw-and-release track; twin blades and daggers use compact rapid cuts; axes, maces, hammers, clubs, and scissors use longer committed swings.
- Attack cadence follows the same identity: rapid dual blades advance faster, heavy weapons commit more slowly, and ranged releases use a measured draw cadence. Existing lunge distance remains weapon-aware.
- Native tests verify the exact frame tracks and compare their cadence multipliers for spear, bow, twin blades, and heavy axe loadouts. School guard tests verify eight distinct looping tracks and valid atlas indices.
- The 32×40 sprite renderer and atlas export were revalidated with Godot and Allegro after these changes. CI #227–#235 passed, including native combat/render tests and Windows/Linux desktop exports.

This improves school and weapon readability in motion, but these are still authored sequences built from the shared 24-frame source atlas. Further bespoke weapon poses and live 1v1 playtesting remain necessary before treating combat animation as finished.


## Implementation checkpoint — authored locomotion cycle (2026-12-05)

Validated on the native Godot 4.7.2 + Allegro pipeline through CI #260 and #264:

- Added four dedicated 32×40 walk-cycle descriptors outside the 24-frame combat pose atlas. Rear and lead feet alternate their lift and landing, knee flex changes with weight transfer, and the arms counter-swing against torso lean.
- The pixel renderer accepts a pose override so locomotion frames are composed from the same hand-authored body, gear, armor, palette, and nearest-neighbour layers without changing combat-frame indexing.
- `approach` now selects a dedicated looping stride track rather than being aliased to idle. Its cadence is deliberately slower and stance-aware; the torso leans in the facing direction while the combat simulator continues to own actual world movement.
- The export pipeline now produces a third art-review atlas: 16 schools × 4 gait frames at 32×40 per cell. CI validates the production atlas, four-physique review atlas, and locomotion review atlas with Allegro, and uploads all three for artistic inspection.
- Native tests compare every pair of rendered gait frames in the lower-body pixel region, check the 28 preloaded textures (24 combat + 4 locomotion), verify looping and facing-aware lean, and confirm the gait advances at its slower frame interval.
- CI #264 passed native import, boot, combat/render tests, Allegro validation, all three atlas exports, and Windows/Linux desktop exports.

This is the first dedicated movement cycle, not the final animation pass. It makes approach readable, but combat still needs live 1v1 playtesting and more bespoke footwork/weapon poses before the animation system can be considered finished.


## Implementation checkpoint — silhouette-first gladiator redesign (2026-12-05)

The previous native bodies were too wide for the 32×40 sprite grid: torso widths reached 17 px, shoulders 25 px, arms 8 px, and leg widths 8 px. This made even the lean profile read as a block. The renderer now uses a narrower range:

- Lean: 9 px torso, 7 px waist, 4 px arms, 15 px shoulder span, 4 px legs; 12 px torso height and 14 px legs.
- Athletic: 10/8/4/16/4 px body widths, 12 px torso, 13 px legs.
- Stocky: 11/9/5/17/5 px body widths, 13 px torso, 12 px legs.
- Heavy: 12/10/5/18/5 px body widths, 14 px torso, 11 px legs.

Sixteen school-specific shape offsets now add identity to the base physique instead of relying only on material colour. The face/hair layer is widened from 8 to 10 pixels, the tunic waist and pteruges are tapered separately, and armour palettes now use distinct three-tone metal, mail, and leather ramps rather than reusing cloth colours.

A pure-black silhouette renderer and a 16-school review atlas now compare guard and strike silhouettes without colour. Native tests reject duplicate school silhouettes and enforce the narrower body, tapered waist, shoulder-to-torso ratio, and longer leg proportions. These visual contract tests are run in CI alongside Godot native tests and Allegro atlas validation.

This pass corrects the main proportion failure, but the silhouette atlas still needs visual review. The next art pass should add selected class-specific equipment silhouettes (for example the Retiarius net and the Bestiarius pelt) and champion-only ceremonial layers, then introduce visible wear, scars, and armour damage.


## Reference-production note — Domina's sprite workflow (2026-12-15)

The developer's public explanations describe gladiator graphics built as hand-drawn pixel art in Photoshop, supported by custom animation-export scripts and a purpose-built atlas compiler for the large character/equipment sheets. An earlier explanation also describes key-frame pixel art with extrapolated in-between frames. Sources: [Domina developer explanation of the sprite pipeline](https://steamcommunity.com/app/535230/discussions/0/1639787494963624348/) and [Domina developer explanation of the art/export/atlas tools](https://steamcommunity.com/app/535230/discussions/0/594030049494187055/).

**Implication for Blood & Laurels:** keep the compact native pixel grid and hand-authored silhouette/detail as the source of truth. Procedural whole-pixel transforms can add gait and weight variation, but must not become a substitute for authored school/weapon key poses or turn into vector interpolation. P239 is a movement-identity foundation; the next step is more authored key poses with clearer anticipation, committed contact, recoil and recovery.

## P239 checkpoint — school-specific gait and weight transfer (2026-12-15)

- Eight school stance profiles now alter approach and retreat through stride width, crouch, torso lean, knee preload, arm counter-swing and foot lift. Lean/heavy/stocky physiques influence the movement profile.
- Arena and Ludus yard previews share the same descriptor path; footfall dust follows transformed foot positions. The 32×40 grid, 8+8 locomotion frames, 24 combat poses, 16 schools, beast movement, saves and combat rules are preserved.
- Native image tests compare all eight school profiles in both directions, plus lean/heavy movement and footfall anchors.
- Game CI #1028 passed 711/711 on Ubuntu/Windows. Godot Native CI #1501 passed 46 successful steps with zero failures, including Allegro, atlas exports, Arena/Ludus captures, frame-budget profiling and Windows/Linux exports.
- Warmed 1v1/3v3/5v5 benchmark window: p95/p99/max 16.67 ms and zero over-budget frames per scenario in CI's software-rendered environment.
- Locomotion atlas: [CI artifact 16945678632](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49682949756/artifacts/16945678632).
- Manual owner-PC/target-GPU review remains pending; CI imagery is not final art approval.


## 2026-12-16 — P246 Stage 2 animation-grid exception

The legacy hand-authored fighter renderer remains 32×40. The separately approved Murmillo/Thraex Stage 2 animation source is intentionally reframed to 64×64 cells (pivot 32,60) with 96×64 Tajo/Estocada cells, no rescaling, and nearest-neighbour 2× arena display. Preserve that source geometry as a distinct animation layer rather than distorting it to fit the legacy atlas. Stage 2 timing and contact are engine data; the simulation remains authoritative.
