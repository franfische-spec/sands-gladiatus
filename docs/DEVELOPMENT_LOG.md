## P230 — Native Doctore instruction and weekly lesson plans — 2026-12-10

- Added `scripts/doctore_progression.gd` with teacher eligibility, teaching styles, pupil capacity, lesson-plan definitions, save normalization and bounded weekly Doctore XP.
- Appointed instructor options include available fighters and retired veterans only when their retirement role is `instructor`. The appointed teacher is never selected as a pupil.
- Itinerant Master teaches across schools with one extra pupil slot. Schoolmaster accepts only same-school pupils at reduced capacity and grants an extra point to matching pupils on stat lessons.
- Added five weekly plans: Agility, Defence, Technique, group morale and physical recovery/injury treatment.
- Wired appointment, pupil configuration, weekly effects and reports into CampaignStore; persisted the assignment through save/load and added safe defaults for pre-P230 saves.
- Added the Training Yard dossier with instructor, style, capacity, lesson plan, pupil selection and last-week report. The UI clearly marks the Doctore as teaching the household and disables pupil drills/stations.
- Enforced teacher exclusion from pupil facility stations, focused drills, regular training XP and Arena deployment, while retaining private-chamber eligibility.
- Exact-head Godot Native CI [48441409488](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409488) passed on `9691555c5b543dc9a29679a41e5a613eaa5c253a`: 42 successful steps, 239/239 Node contracts, native Doctore progression/save tests, Godot import/boot, Allegro, production atlas, review captures and Windows/Linux desktop exports. No manual playtest or p95 60 FPS measurement is claimed.
- Game CI [48441409441](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48441409441) remains red: Ubuntu and Windows both report 663/667 tests passing. Normalizing CRLF/LF source reads in ten test files removed the Windows-only false failures; the four residual failures are the paused articulated-pose and physique/silhouette visual contracts.



## Arena presentation pass — 2026-12-10

- Prepared isolated branch `chatgpt/p234-arena-visual-pass` from PR #31 head `797d3ee7142f0592d23a6be839456d1cda7f1f81`; latest code/test commit before this log entry: `93a5c19e7848c3e7b47efd051a9378891326d560`. No merge or PR opened.
- Added pixel-scale audience silhouette detail and restrained sway, deterministic rectangular sand wear, and bounded event-linked blood marks. Removed all generic fallen-body/gear props; the existing fallen fighter sprite remains authoritative.
- Updated crowd-motion and arena-surface source-contract tests. 39/39 static pattern checks matched; Node, Godot runtime and GitHub Actions were not executed for this branch, so runtime/CI validation remains pending.
- Next: run Node/Godot suites and capture 1v1/3v3/5v5 before considering a PR. Human/gladiator atlas and anatomy work remains paused.


## Arena visual pass — review correction — 2026-12-10

- OpenCode's independent read-only audit found a P0 GDScript indentation/scope error in the team-mode aftermath hook. Corrected it to remain inside `if team_mode` before the impact fallback, and added a regression assertion for the nesting.
- Restored sparse crowd cheering threshold `0.88`. Final source/test head for this correction: `465bb8e074f5fa3b55e477faa38685835aefe4f9`.
- 8/8 targeted static source-contract checks passed after the correction. This does not replace Node, Godot import/parse/boot, runtime captures or GitHub Actions; none of those have run for this branch.
- OpenCode audit accepted and recorded in the Prometheor journal. Argos handoff expired without delivery; Argos remains scheduled. PR #31 remains unchanged.


## Arena visual pass — runtime validation — 2026-12-10

- Remote head revalidated: `9568f5736386d242b683a969d5f00c4de8eff102`. Runtime execution found a second P0: Parse Error at `scripts/arena_stage.gd:746` (`var skin :=` type inference from the untyped `skin_palette` array), breaking `main.gd` compilation on import/boot. Fixed in commit `197e73f2be8be4a3aa5cf5a04b15e49275b7cbed` (`var skin: Color`), pushed to `chatgpt/p234-arena-visual-pass`.
- On the corrected tree (portable Node 22.14.0, Godot 4.7.2.stable): import exit 0 / 0 error matches; boot exit 0 / 0 error matches; full `godot_native_test.gd` exit 0; focused arena Node contracts 26/27 (the 1 failure is a CRLF-checkout artifact against an LF regex, verified by LF normalization); full `node --test` 689/699 with failures limited to the 9 known paused-art contracts plus that CRLF artifact.
- Captures 1v1/3v3/5v5 generated via `capture_team_combat_review.gd` (`gl_compatibility`, exit 0) and visually inspected: subtle crowd detail, light sand wear, bounded blood marks by fallen fighters, no fabricated props. PNGs stay uncommitted under `art/generated/`.
- Still pending: GitHub Actions on this standalone branch, p95 frame-time measurement, manual playthrough. PR #31 untouched/draft; human/gladiator art pause intact; no merge.


## Arena follow-up — 2026-12-10

- Fixed the one focused-Node failure: `native-arena-surface-detail.test.cjs` now applies the repo's established `normalizeSourceText` CRLF-to-LF pattern to its source reads. Focused arena contracts: 27/27 pass.
- CI checked via the GitHub API: 0 workflow runs exist for `chatgpt/p234-arena-visual-pass`; no trigger fires on this standalone branch and dispatch would require `main`/PR changes, so no CI result is claimed.
- Frame budget: the stock capture never completes the probe's 5 s report window (140-180 frames/scenario). A temporary 420-frame copy (removed afterwards) reached one 3v3 window — `samples=287 p95=16.67ms p99=16.67ms max=143.43ms over=2` — then exited 1 on the script's own terminal pile-up check. Vsync-quantized, editor binary, single scenario: indicative only, not a 60 FPS claim. Rendered-build p95 under 1v1/3v3/5v5 load remains pending.


## P237 — Gladiator personal head identity — 2026-12-15

- Added deterministic eight-way hair and facial identity plus four helmet-detail variants to the Godot 32×40 production renderer. Hair remains within the approved head-to-body bounds.
- Added pixel-level native image regressions and a Node contract connecting the identity variants to those rendered tests.
- Game CI [49675872942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872942) passed 706/706 on Ubuntu and Windows. Godot Native CI [49675872815](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49675872815) passed all required stages, including renderer tests, Allegro atlas validation, captures, profiling and Windows/Linux exports.
- Reviewed the generated 32×40 atlas and 1v1/3v3/5v5 arena captures. Manual owner-PC/target-GPU art review remains pending; no Arena stage, `main`, PR or merge was changed.


## P238 — Semantic persistent-scar rendering — 2026-12-15

- Corrected `_draw_wear_and_scars` to draw each of the five CampaignStore scar IDs at the relevant anatomical pixel region rather than selecting one of four generic marks based on list position.
- Preserved legacy string-entry fallback, unknown typed-ID behavior and the current acute-injury bandage overlay. No change to campaign save data, stat penalties, injury timing, frame indexes, 32×40 grid or combat logic.
- Added five real pixel-region comparisons to `tests/godot_native_test.gd` and the new source/wiring contract `tests/native-scar-identity.test.cjs`.
- Initial exact-head CI surfaced a bootstrap continuity assertion requiring the literal `preserve the historical docs/ARGOS_HANDOFF.md` in ROADMAP.md. Game CI 49678323011 had 708/709 tests passing; Godot Native CI 49678322934 stopped at that same bootstrap check before the pixel-renderer suite. Restored the append-only roadmap rule, retained P235/P237 as historical supplements, and made P238 the sole current supplement.
- Prometheor Auto-Delegate could not queue the audit because no personal agent was connected/ready. No false delegation claim; work continued through remote GitHub. Manual owner-PC/target-GPU review remains open from P237.
- Final exact-head Game CI [49678894099](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894099) passed 710/710 on Ubuntu and Windows. Godot Native CI [49678894094](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49678894094) passed all 46 steps: native pixel renderer and injury/scar/save suites, import/boot, Allegro atlas, Arena/Ludus/UI captures, frame-budget diagnostics and Windows/Linux builds. Artifacts: atlas 16945445591, Arena 1v1/3v3/5v5 16944962278/16943439352/16943104911, frame-budget 16944193504, desktop builds 16946055590.
- Manual owner-PC/target-GPU review remains pending; no hardware 60 FPS or final art sign-off is claimed.
- No Arena-stage/performance code, campaign semantics, `main`, PR, merge or release was changed.


## 2026-12-15 — P239 school-specific gait and weight transfer

- Added stance-specific whole-pixel gait profiles for square, pressing, bladed, wide, mobile, hunter, compact and ranged schools. Gait also responds to lean/heavy/stocky physique without changing combat stats.
- Connected the same approach/retreat descriptors to Arena sprites and Ludus yard previews. Footfall dust now reads the transformed descriptor, so it stays with the actual planted foot; beast movement is unchanged.
- Added native image comparisons for all eight school gait profiles in both directions, physique-driven movement differences and the updated footfall anchors.
- Exact-head Game CI #1028, commit `935472a62b71fbcb0a618d571a7afd68bed9daa9`: 711/711 on Ubuntu and Windows. Godot Native CI #1501: 46 successful steps, zero failures, including parse/boot, native gameplay/render tests, Allegro, atlas export, Arena/Ludus screenshots, frame-budget profiling and Windows/Linux exports.
- Warmed frame-budget window 2 reported 16.67 ms p95/p99/max with zero over-budget frames for 1v1, 3v3 and 5v5 in CI's software-rendered environment.
- Exported and inspected the 4× nearest-neighbour locomotion atlas: [artifact 16945678632](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49682949756/artifacts/16945678632).
- The atlas confirms better school/physique movement separation, but all gaits still build on shared authored key poses. Next: add stronger school/weapon-specific key poses and clearer anticipation, contact, recoil and recovery.
- Manual review on the owner's target PC/GPU remains pending. No Arena-stage/performance code, combat rules, save schema, `main`, PR, merge or release changed.


## 2026-12-16 — P240 weapon- and school-specific attack poses

- Added eight data-authored weapon attack profiles (blade, thrust, heavy, rapid, punch, ranged, scissor, control), each with eleven integer-pixel key-pose offsets for source frames 6–16 and a separate riposte offset.
- Added sixteen school-specific attack accents. The native renderer composes these offsets with existing combat pose descriptors and exposes a weapon contact-tip calculation from the exact generated pose.
- PixelFighter preloads strike and riposte variants, uses them in continuous Arena combat and Ludus previews, and keeps the original source-frame sequences/timers intact. Weapon trails now follow the generated pose contact tip.
- Native image coverage compares all eight weapon families and all sixteen school accents with the shared pose path; Node contracts verify the data, frame counts and CI wiring.
- Validation is underway on exact-head Game and Godot Native CI. Final results and the exported attack atlas will be recorded in the P240 handoff.
- No combat rules, save schema, existing frame indices, Arena staging logic, main, PR, merge or release changed.


### P240 exact-head validation and art review — 2026-12-16

- Final validated branch HEAD: 5142b5689da51fe7055b16b57b76d41fa70d1468.
- Game CI #1039: 716/716 tests passed on Ubuntu and Windows.
- Godot Native CI #1515: 46 successful steps, zero failures. Godot 4.7.2 import/parse/boot, native renderer/combat/save tests, Allegro validation, all seven production/review atlases, arena and Ludus/UI captures, frame-budget benchmark and Windows/Linux desktop exports passed.
- Sustained benchmark window 2: 1v1, 3v3 and 5v5 each recorded 301 samples with p95/p99/max 16.67 ms and zero frames over 16.67 ms in CI software rendering. The first-window startup spikes remain reported separately.
- New attack art artifacts: [weapon-family strike/riposte and production atlases](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980135655). The weapon atlas is 128×160 native pixels (eight weapon families); the school atlas is 256×160 (sixteen schools, same gladius). Both were inspected at 4× nearest-neighbour.
- Arena review artifacts: [1v1](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980180525), [3v3](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16978413987), [5v5](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16979359440); [frame budget](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16978946615); [Windows/Linux desktop builds](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49757238850/artifacts/16980130577).
- Manual normal-scale review on the owner's target PC/GPU remains outstanding. The renderer profiles are a meaningful step, not the final Domina-level hand-authored animation art. No combat rules, save schema, existing source frame IDs, Arena-stage source, main, PR, merge or release changed.


## 2026-12-16 — P241 pelvis-anchored leg anatomy

- Root cause: the far and lead upper legs used fixed screen-space roots and ignored torso bodyX/bodyY movement. During attack, recovery and locomotion, the waist moved while the upper thighs remained behind; bare-torso fighters also skipped the pelvis bridge entirely.
- Added `_profile_leg_layout` to derive both thigh roots from the waist, bound the rear/lead hip sway, and keep them overlapping the pelvis. Torso lift/crouch moves the thigh roots with the hip, while a compensating lower-leg offset preserves each authored foot contact.
- Updated greave and knee/shin detail placement to use the same leg roots. Added the shaped pelvis bridge to the bare-torso rendering branch.
- Added native geometry checks spanning sixteen schools, four physiques and 384 torso X/Y configurations, plus updated Node contracts for the new layout.
- Exact-head Game CI #1047 passed 717/717 on Ubuntu and Windows. Godot Native CI #1523 passed all 47 workflow steps with zero failures, including Godot import/parse/boot, native pixel renderer tests, Allegro bitmap/alpha and atlas validation, production atlas export, Arena/Ludus/UI captures, frame-budget profiling and Windows/Linux exports.
- Reviewed the produced 32×40 atlas and the 1v1 Arena sequence at enlarged scale. The waist/pelvis bridge and thigh roots stay contiguous in the inspected guard and attack poses. Manual live review on the owner's target PC/GPU remains outstanding.
- No changes to combat semantics, frame IDs, animation timing, save data, Arena-stage logic, `main`, PR, merge or release.



## P242 — School-specific defensive parry poses — 2026-12-16

- Added six authored defensive stages per school (preparation, cover, contact, redirection, recoil and reset) across all sixteen schools. The source sequence remains `[3, 4, 5, 7, 10, 11]`.
- School identities now shape defensive arm placement, shield position, torso weight and weapon direction: shield braces, blade deflections, spear checks, net/cord catches, low hunter guards, ranged chest covers and forearm shells.
- Added `defensive_frame_descriptor` and `render_defensive_frame` to the native pixel renderer. PixelFighter pre-renders six defensive variants and uses them during the existing parry track; compact Ludus previews share the same path.
- Added the six-pose-per-school native review atlas and source/data tests. The native gladiator texture inventory grows from 68 to 74 with no source frame/timer, combat-rule or save-schema changes.
- Exact-head Game CI #1049 passed 720/720 on Ubuntu and Windows. Godot Native CI #1525 passed 46 steps with zero failures (one optional diagnostics-upload step skipped), including Godot import/boot, native renderer/combat/save tests, Allegro validation, all production/review atlases, Arena/Ludus/UI captures, Windows/Linux exports and the sustained frame-budget profile.
- The new 192×640 school-defense atlas and 1v1 shield-check sequence were reviewed at 4× nearest-neighbour. Warmed window 2 reported 301 samples per 1v1/3v3/5v5 scenario, p95/p99/max 16.67 ms and zero over-budget frames; startup-window spikes are also recorded in the P242 handoff. CI uses software rendering, so manual target-PC/GPU review remains outstanding.


## P243 — Weapon-specific parry and return-to-guard poses — 2026-12-16

- Added six authored defensive offsets for each of eight weapon families and composed them over the existing school defensive profiles. School identity and weapon handling remain independently inspectable in the renderer descriptor metadata.
- Added six school-specific recovery descriptors for all sixteen schools and six weapon-family return-to-guard accents for blade, thrust, heavy, rapid, punch, ranged, scissor and control weapons.
- Added `weapon_recovery_frame_descriptor` and `render_weapon_recovery_frame`. PixelFighter now pre-renders six recovery textures per human gladiator and routes live combat/Ludus preview recovery through the same 32×40 renderer.
- The recovery cache grows from 74 to 80 human-fighter textures. Original 24 combat source IDs, 8+8 locomotion frames, six impact frames, combat rules, save schema and phase timers remain unchanged. Human parry/recovery frame cadence is fitted to the existing 0.22s/0.24s phase windows; beast cadence is deliberately unchanged.
- Added eight-family/sixteen-school native comparisons, phase-window progression tests, Node source/data contracts and two dedicated review atlases. Exact-head CI is pending.


### P243 exact-head validation and art review — 2026-12-16

- Final branch HEAD: `dbf381d102a48c9d3007a99dca9f554832b1ecb5`; P243 game-facing implementation/data HEAD: `865f7c4e946ccf9cd89d09c798597aa531782e65`.
- Game CI #1051: 724/724 on Ubuntu and 724/724 on Windows. The last commit after this Game CI run only adds an explicit String type to a native GDScript test fixture; game-facing source/data was unchanged.
- Godot Native CI #1528: 46 successful workflow steps, zero failures; the optional Godot diagnostics-upload step was skipped. Godot 4.7.2 import/parse/boot, native data/save/combat/renderer tests, Allegro, all ten production/review atlases, Arena/Ludus/UI captures, sustained frame-budget profile and Windows/Linux builds passed on final P243 HEAD.
- Exported and inspected the 192×640 sixteen-school recovery atlas and 384×320 eight-family parry/recovery atlas at 4× nearest-neighbour. Both new atlases passed Allegro validation. The 1v1 Arena and defensive-contact sequences were also inspected.
- Warmed benchmark window 2: 301 samples each for 1v1/3v3/5v5; p95/p99/max 16.67 ms and zero frames over 16.67 ms. Window 1 startup spikes remain separately reported in the P243 handoff. CI uses Mesa llvmpipe software rendering, not the owner's GPU.
- Artifacts: [new and production atlases 16993024596](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16993024596); [1v1 Arena 16992683133](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992683133); [3v3 Arena 16992079903](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992079903); [5v5 Arena 16992153331](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16992153331); [frame budget 16990859629](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16990859629); [Windows/Linux builds 16991773757](https://github.com/franfische-spec/sands-gladiatus/actions/runs/49784443120/artifacts/16991773757).
- Manual normal-scale playthrough on the owner's target PC/GPU remains outstanding. No PR, merge, release or `main` change.


## P244 — School-specific riposte counterattacks — 2026-12-16

- Added templates.schoolRiposteProfiles with sixteen distinct eleven-stage whole-pixel tracks, aligned to weapon frames 6–16.
- Updated weapon_attack_frame_descriptor to compose the resolved school riposte offsets after the existing weapon-family riposte offsets and school attack accents. The descriptor exposes schoolRiposteProfile and schoolRiposteStage.
- Applied only when riposte is true and the actor is not a beast. Ordinary attacks and beast animation remain untouched. Existing PixelFighter riposte pre-rendering and Ludus preview paths use the shared descriptor automatically.
- Added native comparison against a renderer with the school-riposte table removed, image/profile uniqueness checks, ordinary-strike isolation checks, Node data/source contracts and an eleven-column × sixteen-school review atlas. Exact-head CI is pending.


## P245 — School-specific head and helmet silhouettes — 2026-12-16

- Added sixteen authored whole-pixel head accents so schools that share a helmet family, or fight bareheaded, retain a distinct head/helmet contour and readable identity.
- Layered the accents after the existing helmet, personal hair and face details in the native 32×40 pixel renderer; accents mirror through the existing fighter sprite transform.
- Added native head-crop comparisons for all sixteen schools against a renderer with the new layer removed, plus unique profile/data contracts and a dedicated 32×640 review atlas.
- Added the new head atlas to Allegro validation and the native CI artistic-review artifact. Exact-head Game CI #1068 passed 731/731 on Ubuntu and Windows; Godot Native CI #1547 completed 46 steps with zero failures.
- Inspected the 32×640 school head atlas at 8× nearest-neighbour and the companion 1v1 Arena capture/sequence. The atlas is structurally correct, but normal-scale fighter readability and Arena composition still need a broader art pass.
- No combat rules, animation source-frame IDs, timers, campaign/save schema or Arena staging code changed. Manual target-PC/GPU review remains outstanding.


### P247 — Stage 2 visual clock bridge — 2026-12-17

- PixelFighter now consumes Stage 2 actor action/elapsed state from ArenaStage and maps the simulator's authored Stage 2 frame index onto the existing procedural weapon-strike texture track. The generic visual clock is paused only during active Stage 2 Tajo/Estocada playback; it resumes when the simulator clears the action.
- Solo and team ArenaStage presentation both pass actor state to PixelFighter. Activation remains constrained to the Murmillo/Thraex Stage 2 action keys; no combat resolution, balance, save data or campaign behavior changed.
- Commits: `fd8113e`, `3e23e17`, `f8da4d8`, `1b272cc` on `chatgpt/p235-gladiator-design-pass`.
- This is an interim timing bridge only. The twelve approved Stage 2 PNG sheets and source manifest are still absent; current textures remain procedural and are not the approved original artwork.
- Game CI #1082 passed for `f8da4d8`; Godot Native CI #1561 was still running at last check. After the `1b272cc` facing-preservation fix and source-contract test, current head `37ba910` has Game CI #1083 queued and Godot Native CI #1562 running. Manual normal-scale 1v1/GPU review remains outstanding. See [P247 handoff](ARGOS_HANDOFF_P247.md).

### P257 — Port nativo de feint y signature para Retiarius/Laquearius — 2026-12-23

- Se abrió `chatgpt/p257-native-specialist-action-port` desde el diagnóstico P256. `GameDatabase.make_fighter()` ahora conserva `schoolPassive` y `feintBonus` para ambas escuelas sin alterar estadísticas base.
- `CombatSimulator` acepta las órdenes manuales `feint` y `technique`/`signature` solo para especialistas; añade selector autónomo de strike/feint/signature y limita la firma melee a un uso por combate.
- Retiarius: +3 a feint; Entangling Net usa el camino de daño feint + mastery y aplica weaken de 3+mastery al siguiente ataque del objetivo. Laquearius: +2 a feint, feint aplica weaken1; Noose and Draw usa strike + mastery y weaken4+mastery.
- El weaken se consume una sola vez en el próximo ataque humano o de bestia. En bestias se pasa una copia temporal por `BeastCombatRules.resolve_beast_attack()`; el perfil base no se muta.
- Se mantiene el cálculo base de daño, los perfiles de armas, los costes de stamina/cooldown y las estadísticas originales; solo la duración de fase visual distingue feint/signature.
- Añadidos `tests/native_specialist_actions_native_test.gd`, contratos Node y `tools/run_native_specialist_action_audit.gd`, que repite la matriz/semillas P255 en salida separada para comparar 33.600 combates sin sobrescribir el baseline histórico.
- Exact-head `90d0cf1f86d68ae0bf393d2c0e47b1a8f07a9ac7`: Game CI [51294597686](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597686) pasó Ubuntu/Windows; Godot Native CI [51294597603](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603) completó 55/55 pasos, incluido el test nativo de especialistas y la auditoría pareada de 33.600 combates.
- P255 vs P257: total 31,885→32,484 victorias (+599, +1.78 pp). Retiarius 1,594→1,970 (+376, +17.90 pp; 75.90→93.81%); Laquearius 1,755→1,978 (+223, +10.62 pp; 83.57→94.19%). Murmillo permanece 1,940/2,100.
- Comparación directa de los 336 registros P255/P257: las 21 celdas de Retiarius y las 21 de Laquearius mejoran, sin regresiones; las otras 294 celdas quedan idénticas campo por campo. P257: 1,116 pérdidas, 0 draws, 0 timeouts. P255 baseline/artifact permanece intacto.
- Medias specialist: HP restante Retiarius 38.27→59.75%, Laquearius 41.49→57.99%; daño recibido 24.26→15.53 y 22.21→15.69; daño infligido 36.65→40.82 y 38.49→40.71; duración media 9.41→7.53s y 8.58→7.54s.
- Frame budget CI [17646900942](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17646900942), Mesa llvmpipe: p95 16.67 ms para 1v1/3v3/5v5. Segunda ventana: 3v3/5v5 0 frames >16.67 ms; 1v1 7/300, p99 18.06 ms, max18.23 ms. Primera ventana tuvo picos de arranque (máximos 150.00/146.55/131.88 ms). No es validación de hardware GTX 1080.
- Artefactos: [auditoría P257](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17645009257), [baseline inmutable P255](https://github.com/franfische-spec/sands-gladiatus/actions/runs/50455542278/artifacts/17296801393), [build Windows/Linux](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51294597603/artifacts/17646521498).
- OpenCode no verificó todavía el exact-head P257 en el PC del propietario; la confirmación local queda pendiente. Ver [handoff P257](ARGOS_HANDOFF_P257.md).
