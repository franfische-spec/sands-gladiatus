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
