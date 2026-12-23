'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const simulator = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
const database = fs.readFileSync(path.join(root, 'scripts/game_database.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const proficiencyNative = fs.readFileSync(path.join(root, 'tests/combat_proficiency_native_test.gd'), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog.json'), 'utf8'));
const world = JSON.parse(fs.readFileSync(path.join(root, 'data/world.json'), 'utf8'));
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const equipmentRules = fs.readFileSync(path.join(root, 'scripts/combat_equipment_rules.gd'), 'utf8');
const gameWorkflow = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');

function block(source, declaration) {
  const start = source.indexOf(declaration);
  assert.ok(start >= 0, 'missing ' + declaration);
  const end = source.indexOf('\nfunc ', start + declaration.length);
  return source.slice(start, end < 0 ? source.length : end);
}

test('combat preparation carries a compatible offhand sidearm into the native actor', () => {
  const prepare = block(main, 'func _prepare_combat_fighter(');
  assert.match(prepare, /offhandWeapon/);
  assert.match(prepare, /sidearmWeaponType/);
  assert.match(prepare, /sidearmWeaponDamage/);
  assert.match(prepare, /sidearmWeaponId/);
  assert.match(prepare, /weaponType.*sidearm/);
});

test('primary weapon attribute modifiers enter combat once without becoming weapon damage stats', () => {
  const prepare = block(main, 'func _prepare_combat_fighter(');
  assert.ok(main.includes('const COMBAT_EQUIPMENT_RULES_SCRIPT = preload("res://scripts/combat_equipment_rules.gd")'));
  assert.ok(prepare.includes('apply_primary_weapon_modifiers(fighter, weapon)'));
  assert.match(equipmentRules, /static func apply_primary_weapon_modifiers/);
  assert.match(equipmentRules, /if modifiers\.has\(stat_name\)/);
  assert.doesNotMatch(equipmentRules, /"damage"/);
  assert.ok(workflow.includes('res://tests/combat_equipment_native_test.gd'));
  assert.ok(gameWorkflow.includes('chatgpt/p257-primary-weapon-modifiers'));
});

test('native actor tracks the primary ranged weapon and active close-combat weapon independently', () => {
  const prepare = block(simulator, 'func _prepare_actor(');
  assert.match(prepare, /activeWeaponType/);
  assert.match(prepare, /activeWeaponDamage/);
  assert.match(prepare, /sidearmWeaponType/);
  assert.match(prepare, /hasSidearm/);
  assert.match(prepare, /ammoCapacity/);
});

test('solo weapon profiles distinguish bow, crossbow, sidearm and unarmed fallback', () => {
  const profile = block(simulator, 'func _weapon_profile(');
  assert.match(profile, /activeWeaponType/);
  assert.match(profile, /"sidearm"/);
  assert.match(profile, /"unarmed"/);
  assert.match(profile, /"crossbow"/);
  assert.match(profile, /"bow"/);
  assert.match(profile, /weapon_type == "sling"/);
});

test('solo command validation allows ranged, sidearm and reload intentions without changing team combat', () => {
  const orders = block(simulator, 'func set_actor_order(');
  assert.match(orders, /"sidearm"/);
  assert.match(orders, /"ranged"/);
  assert.match(orders, /"reload"/);
  assert.match(orders, /teamBattle/);
  assert.match(orders, /hasSidearm/);
});

test('continuous combat automatically changes to sidearm or unarmed when projectiles are exhausted', () => {
  const advance = block(simulator, 'func _advance_actor(');
  assert.match(advance, /manual_order == "sidearm"/);
  assert.match(advance, /ammo/);
  assert.match(advance, /hasSidearm/);
  assert.match(advance, /activeWeaponType/);
  assert.match(advance, /"bow", "crossbow", "sling"/);
  assert.match(advance, /reload/);
});

test('melee damage and event payloads use the active weapon, while sidearm use leaves ammunition untouched', () => {
  const attack = block(simulator, 'func _perform_attack(');
  assert.match(attack, /activeWeaponType/);
  assert.match(attack, /activeWeaponDamage/);
  assert.match(attack, /weaponType/);
  assert.match(attack, /"weaponType": active_weapon_type/);
  assert.match(attack, /"weaponDamage": active_weapon_damage/);
  assert.match(attack, /ranged/);
  assert.match(native, /sidearm order fired a ranged projectile/i);
  assert.match(native, /sidearm fallback did not preserve the remaining ammunition/i);
});

test('Arena Command exposes ranged mode, sidearm and crossbow reload intentions and shows the active weapon', () => {
  assert.match(main, /\["DRAW SIDEARM", "sidearm"\]/);
  assert.match(main, /\["RANGED MODE", "ranged"\]/);
  assert.match(main, /\["RELOAD CROSSBOW", "reload"\]/);
  assert.match(main, /activeWeaponType/);
  assert.match(main, /SIDEARM/);
});

test('the native Godot suite verifies manual sidearm, exhausted-ammo fallback and team isolation', () => {
  assert.match(native, /Native sidearm command did not activate the equipped sidearm/);
  assert.match(native, /Exhausted bow did not switch to its sidearm/);
  assert.match(native, /Ranged fallback without a sidearm did not switch to unarmed combat/);
  assert.match(native, /Team combat accepted a solo-only sidearm command/);
  assert.match(native, /Melee fighter with an offhand blade accepted the ranged sidearm transition/);
  assert.match(native, /Manual crossbow reload command did not begin the loading phase/);
  assert.match(native, /Manual crossbow reload did not return the actor to ranged mode/);
  assert.match(workflow, /tests\/native-ranged-sidearm\.test\.cjs/);
});

test('Godot remains the sole production runtime for the solo ranged command path', () => {
  assert.match(main, /const COMBAT_SCRIPT = preload\("res:\/\/scripts\/combat_simulator\.gd"\)/);
  assert.match(workflow, /godot --headless --path \. --script res:\/\/tests\/godot_native_test\.gd/);
  assert.doesNotMatch(workflow, /electron-builder/);
});

test('Arena Command disables weapon orders that are invalid for the selected fighter or bout', () => {
  const validation = block(main, 'func _update_arena_command_apply_state()');
  assert.match(validation, /is_solo_duel/);
  assert.match(validation, /weapon_type not in \["bow", "crossbow", "sling"\]/);
  assert.match(validation, /hasSidearm/);
  assert.match(validation, /loaded/);
  assert.match(validation, /ammo/);
});

test('Arena HUD reports real target distance and a readable combat range band', () => {
  const hud = block(main, 'func _arena_side_hud(');
  assert.match(hud, /distance_to/);
  assert.match(hud, /"CLOSE" if distance <= 58\.0/);
  assert.match(hud, /"RANGE %s · %.0f"/);
  assert.match(hud, /ENGAGED/);
  assert.match(hud, /LONG/);
  assert.match(hud, /EXTREME/);
  assert.match(hud, /active_weapon_type/);
  assert.match(hud, /AMMO/);
});


test('weighted and lead slings form a distinct ranged family with bounded ammo and weather', () => {
  for (const id of ['weightedSling', 'leadSling']) {
    const weapon = catalog.equipment[id];
    assert.ok(weapon, 'missing native catalogue item ' + id);
    assert.equal(weapon.slot, 'weapon');
    assert.equal(weapon.weaponType, 'sling');
    assert.deepEqual(weapon.classes, ['sagittarius', 'bestiarius']);
  }
  const actorPreparation = block(simulator, 'func _prepare_actor(');
  assert.match(actorPreparation, /8 if actor\["weaponType"\] == "sling"/);
  const orders = block(simulator, 'func set_actor_order(');
  assert.match(orders, /"bow", "crossbow", "sling"/);
  const attack = block(simulator, 'func _perform_attack(');
  assert.match(attack, /"stone" if str\(attacker\.get\("weaponType", ""\)\) == "sling"/);
  for (const [weatherId, row] of Object.entries(world.weather)) {
    assert.equal(typeof row.ranged.sling, 'number', weatherId + ' is missing sling drift');
    assert.ok(row.ranged.sling >= 0 && row.ranged.sling <= 0.3, weatherId + ' sling drift is out of bounds');
  }
  assert.match(proficiencyNative, /Sling did not start a bout with its eight-stone allowance/);
  assert.match(proficiencyNative, /A sling attack did not award its dedicated proficiency point/);
  assert.match(proficiencyNative, /An exhausted sling did not draw its compatible sidearm/);
});
