'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const beastData = JSON.parse(fs.readFileSync('data/beasts.json', 'utf8'));
const database = fs.readFileSync('scripts/game_database.gd', 'utf8');
const rules = fs.readFileSync('scripts/beast_combat_rules.gd', 'utf8');
const store = fs.readFileSync('scripts/campaign_store.gd', 'utf8');
const simulator = fs.readFileSync('scripts/combat_simulator.gd', 'utf8');
const main = fs.readFileSync('scripts/main.gd', 'utf8');
const nativeTest = fs.readFileSync('tests/beast_combat_rules_native_test.gd', 'utf8');
const workflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8');

test('native beast catalogue contains the exact three legacy encounter profiles', () => {
  assert.equal(beastData.schemaVersion, 2);
  assert.equal(beastData.modeId, 'beasts');
  assert.equal(beastData.requiredRenown, 160);
  assert.deepEqual(beastData.stages.map(x => [x.id, x.name, x.hp, x.strength, x.defense, x.actorKind]), [
    ['syrian-wolf', 'Syrian Wolf', 28, 6, 1, 'beast'],
    ['numidian-lion', 'Numidian Lion', 36, 7, 2, 'beast'],
    ['old-lion', 'The Old Lion', 46, 8, 2, 'beast']
  ]);
  assert.deepEqual(beastData.legacyRules, {
    betweenStageRecoveryFraction: 0.15,
    rewardMultiplier: 1.6,
    renownMultiplier: 1.5,
    championPurse: 85
  });
});

test('beast actor identity is separated from gladiator classes, weapon loadouts and career identity', () => {
  assert.ok(rules.includes('func normalize_profile'));
  assert.ok(rules.includes('"actorKind": "beast"'));
  assert.ok(rules.includes('"beast": true'));
  assert.ok(rules.includes('func scale_profile'));
  assert.ok(database.includes('beasts = _read_json("res://data/beasts.json")'));
  assert.ok(simulator.includes('BEAST_RULES_SCRIPT.is_beast_actor(source)'));
  assert.ok(simulator.includes('beast-rules-primitive-only'));
});

test('each beast has a distinct deterministic movement and attack cadence profile', () => {
  assert.deepEqual(beastData.stages.map(x => [x.movement, x.attack]), [
    [{ style: 'pursuit', speed: 82, preferredRange: 30, attackReach: 40 }, { style: 'pounce', interval: 0.94, windup: 0.16, recovery: 0.28 }],
    [{ style: 'stalk', speed: 64, preferredRange: 38, attackReach: 48 }, { style: 'maul', interval: 1.2, windup: 0.28, recovery: 0.38 }],
    [{ style: 'heavy-lunge', speed: 50, preferredRange: 44, attackReach: 58 }, { style: 'heavy-lunge', interval: 1.52, windup: 0.42, recovery: 0.56 }]
  ]);
  assert.ok(rules.includes('func movement_profile'));
  assert.ok(rules.includes('func attack_profile'));
  assert.ok(rules.includes('func movement_step_distance'));
  assert.ok(rules.includes('func can_attack'));
  assert.ok(database.includes('schema version 2'));
  assert.ok(nativeTest.includes('movement=true cadence=true'));
});

test('beast armor mitigation uses bounded unbiased stochastic rounding without changing guard or weather rules', () => {
  assert.ok(rules.includes('func effective_beast_defense'));
  assert.ok(rules.includes('safe_defense * 0.65 + safe_fraction'));
  assert.ok(rules.includes('var roll_fraction: float = safe_roll - roll_floor'));
  assert.ok(rules.includes('var effective_defense: int = effective_beast_defense(fighter_defense, roll_fraction)'));
  assert.ok(rules.includes('guard_value = 1 + maxi(0, guard_bonus) + endurance_bonus'));
  assert.ok(rules.includes('var beast_row'));
  assert.ok(rules.includes('func target_damage_bonus'));
  assert.ok(rules.includes('func bestiarius_technique_bonus'));
  assert.ok(store.includes('BEAST_RULES_SCRIPT.weather_modifiers(weather)'));
  assert.ok(main.includes('beastClassBonus'));
  const mitigationTest = fs.readFileSync('tests/beast_defense_mitigation_native_test.gd', 'utf8');
  assert.ok(mitigationTest.includes('range(2000)'));
  assert.ok(mitigationTest.includes('monotonic'));
  assert.ok(workflow.includes('tests/beast_defense_mitigation_native_test.gd'));
});

test('P265 adds a solo card controller without replacing the standalone one-beast simulator', () => {
  assert.ok(main.includes('_on_start_beast_hunt_card'));
  assert.ok(main.includes('_start_beast_hunt_stage'));
  assert.ok(main.includes('_apply_beast_hunt_bout_result'));
  assert.ok(!simulator.includes('betweenStageRecovery'));
  assert.ok(!simulator.includes('championPurse'));
  assert.ok(nativeTest.includes('genericCombatGate=true'));
  assert.ok(workflow.includes('tests/beast_combat_rules_native_test.gd'));
  assert.ok(workflow.includes('tests/beast_hunt_card_native_test.gd'));
});

test('single-beast controller uses the native creature movement and attack pipeline', () => {
  const simulator = fs.readFileSync('scripts/combat_simulator.gd', 'utf8');
  assert.ok(simulator.includes('func start_beast_encounter'));
  assert.ok(simulator.includes('func _step_beast_encounter'));
  assert.ok(simulator.includes('func _advance_beast_actor'));
  assert.ok(simulator.includes('func _resolve_beast_attack'));
  assert.ok(simulator.includes('BEAST_RULES_SCRIPT.resolve_beast_attack'));
  assert.ok(simulator.includes('beast-telegraph'));
  assert.ok(simulator.includes('if bool(battle.get("beastEncounter", false))'));
  assert.ok(nativeTest.includes('singleBeastController=true'));
});

test('standalone Beast Hunt Arena flow is renown-gated, region-scaled and uses one-bout settlement', () => {
  assert.ok(main.includes('func _on_start_beast_encounter'));
  assert.ok(main.includes('func _scaled_selected_beast'));
  assert.ok(main.includes('func _refresh_arena_beast_controls'));
  assert.ok(main.includes('database.beasts.get("requiredRenown", 160)'));
  assert.ok(main.includes('BEAST_RULES_SCRIPT.scale_profile'));
  assert.ok(main.includes('campaign.combat_weather_modifiers(beast, arena_weather)'));
  assert.ok(main.includes('combat.start_beast_encounter(fighter, beast, seed_value, beast_weather)'));
  assert.ok(main.includes('arena_stage.setup_fighters(players[0], beasts[0], database.sprites)'));
  assert.ok(main.includes('var reward := _arena_reward(outcome)'));
  assert.ok(simulator.includes('beast["weatherEvasion"] = clampf(float(beast_weather.get("evasion", 0.0))'));
  assert.ok(!main.includes('1.6'));
  assert.ok(!main.includes('championPurse'));
});

test('beasts render as original classless pixel animals with species-specific animation, not gladiators', () => {
  const renderer = fs.readFileSync('scripts/pixel_template_renderer.gd', 'utf8');
  const fighter = fs.readFileSync('scripts/pixel_fighter.gd', 'utf8');
  const arenaStage = fs.readFileSync('scripts/arena_stage.gd', 'utf8');
  assert.ok(renderer.includes('BEAST_RULES_SCRIPT.is_beast_actor(fighter)'));
  assert.ok(renderer.includes('func _render_beast_frame'));
  assert.ok(renderer.includes('var is_wolf := beast_id == "syrian-wolf"'));
  assert.ok(renderer.includes('var is_old_lion := beast_id == "old-lion"'));
  assert.ok(fighter.includes('func _track_for_phase'));
  assert.ok(fighter.includes('BEAST_RULES_SCRIPT.is_beast_actor(fighter_data)'));
  assert.match(fighter.replace(/\r\n/g, '\n'), /if BEAST_RULES_SCRIPT\.is_beast_actor\(fighter_data\):\n\t\treturn/);
  assert.ok(arenaStage.includes('BEAST_RULES_SCRIPT.is_beast_actor(fighter.fighter_data)'));
  assert.ok(workflow.includes('tests/beast_visual_native_test.gd'));
});

test('native CI includes the deterministic beast-combat source contract', () => {
  assert.ok(workflow.includes('tests/native-beast-combat-rules.test.cjs'));
});

test('native beast Arena visual review captures the three telegraphed encounters and uploads rendered screenshots', () => {
  const capture = fs.readFileSync('tools/capture_beast_arena_review.gd', 'utf8');
  assert.ok(capture.includes('func _capture_beast_reviews'));
  assert.ok(capture.includes('simulator.start_beast_encounter'));
  assert.ok(capture.includes('beastActionState'));
  assert.ok(capture.includes('RenderingServer.frame_post_draw'));
  assert.ok(capture.includes('root.get_texture().get_image()'));
  assert.ok(capture.includes('beast-arena-review-%s.png'));
  assert.ok(capture.includes('beast-arena-sequence-%s.png'));
  assert.ok(capture.includes('MAX_APPROACH_STEPS'));
  assert.ok(workflow.includes('res://tools/capture_beast_arena_review.gd'));
  assert.ok(workflow.includes('blood-and-laurel-beast-arena-review'));
  assert.ok(workflow.includes('art/generated/beast-review/*.png'));
});

test('Old Lion silhouette and palette are deliberately heavier and more weathered than the Numidian Lion', () => {
  const renderer = fs.readFileSync('scripts/pixel_template_renderer.gd', 'utf8');
  const nativeVisual = fs.readFileSync('tests/beast_visual_native_test.gd', 'utf8');
  assert.ok(renderer.includes('var mane_rx := 10 if is_old_lion else 7'));
  assert.ok(renderer.includes('var mane_ry := 11 if is_old_lion else 8'));
  assert.ok(renderer.includes('var body_rx := 7 if is_wolf else 9 if is_old_lion else 7'));
  assert.ok(renderer.includes('var tuft_count := 6 if is_old_lion else 4'));
  assert.ok(renderer.includes('A heavier lower mane, pale scar and worn muzzle'));
  assert.ok(nativeVisual.includes('The Old Lion must have a heavier, more distinct mane silhouette'));
  assert.ok(nativeVisual.includes('opaque_counts[2] < opaque_counts[1] + 30'));
});

test('beast animation cadence follows movement speed and Old Lion holds heavy gait and lunge frames', () => {
  const fighter = fs.readFileSync('scripts/pixel_fighter.gd', 'utf8');
  const renderer = fs.readFileSync('scripts/pixel_template_renderer.gd', 'utf8');
  const nativeVisual = fs.readFileSync('tests/beast_visual_native_test.gd', 'utf8');
  assert.ok(fighter.includes('return clampf(movement_speed * 0.28, 12.0, 24.0)'));
  assert.ok(fighter.includes('return [24, 25, 26, 26, 28, 29, 30, 30]'));
  assert.ok(fighter.includes('return [6, 7, 8, 8, 9, 10, 10, 11]'));
  assert.ok(renderer.includes('The wolf uses a springing pursuit gait'));
  assert.ok(renderer.includes('The Numidian Lion stalks with a low shoulder line'));
  assert.ok(renderer.includes('A heavy retreat braces the shoulders'));
  assert.ok(renderer.includes('The wolf drops and springs through a fast pounce'));
  assert.ok(nativeVisual.includes('animation cadence must follow their movement speeds'));
  assert.ok(nativeVisual.includes('hold its planted approach steps'));
});
