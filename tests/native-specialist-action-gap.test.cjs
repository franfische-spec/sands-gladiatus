'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const catalog = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
const database = fs.readFileSync('scripts/game_database.gd', 'utf8').replace(/\r\n/g, '\n');
const simulator = fs.readFileSync('scripts/combat_simulator.gd', 'utf8').replace(/\r\n/g, '\n');
const legacy = fs.readFileSync('game-core.js', 'utf8').replace(/\r\n/g, '\n');
const p255Audit = fs.readFileSync('tools/run_native_beast_matchup_audit.gd', 'utf8').replace(/\r\n/g, '\n');
const p255Report = fs.readFileSync('docs/ARGOS_HANDOFF_P255.md', 'utf8');
const p256Report = fs.readFileSync('docs/NATIVE-SPECIALIST-ACTION-GAP-AUDIT.md', 'utf8');
const nativeWorkflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8').replace(/\r\n/g, '\n');
const gameWorkflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8').replace(/\r\n/g, '\n');

function functionBlock(source, signature) {
  const start = source.indexOf(signature);
  assert.notEqual(start, -1, `missing ${signature}`);
  const next = source.indexOf('\nfunc ', start + signature.length);
  return source.slice(start, next === -1 ? source.length : next);
}

test('Retiarius and Laquearius catalogue identities and level-one P255 stats remain unchanged', () => {
  const retiarius = catalog.schools.retiarius;
  const laquearius = catalog.schools.laquearius;
  assert.equal(retiarius.feintBonus, 3);
  assert.match(retiarius.passive, /feints deal \+3 damage/i);
  assert.equal(laquearius.feintBonus, 2);
  assert.match(laquearius.passive, /feints weaken opponents/i);
  assert.equal(retiarius.technique, 'Entangling Net');
  assert.equal(laquearius.technique, 'Noose and Draw');
  assert.deepEqual(
    [retiarius.stats.strength, retiarius.stats.technique, retiarius.stats.defense, retiarius.stats.agility, retiarius.stats.maxHp],
    [3, 7, 2, 7, 38]
  );
  assert.deepEqual(
    [laquearius.stats.strength, laquearius.stats.technique, laquearius.stats.defense, laquearius.stats.agility, laquearius.stats.maxHp],
    [3, 7, 2, 7, 37]
  );
});

test('specialist starter weapon families and native cadence/cost coefficients remain unchanged', () => {
  const firstWeapon = (schoolId) => Object.entries(catalog.equipment).find(([, item]) =>
    item.slot === 'weapon' && Array.isArray(item.classes) && item.classes.includes(schoolId)
  );
  const retiariusWeapon = firstWeapon('retiarius');
  const laqueariusWeapon = firstWeapon('laquearius');
  assert.ok(retiariusWeapon);
  assert.ok(laqueariusWeapon);
  assert.equal(retiariusWeapon[0], 'trident');
  assert.equal(retiariusWeapon[1].weaponType, 'spear');
  assert.equal(retiariusWeapon[1].modifiers.damage, 1);
  assert.equal(laqueariusWeapon[0], 'sica');
  assert.equal(laqueariusWeapon[1].modifiers.damage, 2);
  assert.equal(laqueariusWeapon[1].weaponType, undefined);
  assert.match(simulator, /"minimum": 42\.0, "maximum": 82\.0, "reach": 82\.0, "interval": 1\.15/);
  assert.match(simulator, /"minimum": 35\.0, "maximum": BASE_MELEE_RANGE, "reach": BASE_MELEE_RANGE, "interval": 1\.02/);
  assert.match(simulator, /"staminaCost": 11\.5, "damageScale": 1\.12/);
  assert.match(simulator, /"staminaCost": 9\.0, "damageScale": 1\.0/);
  assert.match(simulator, /const BASE_MELEE_RANGE := 58\.0/);
});

test('native fighter construction now carries school passive/feint identity without replacing catalog stats', () => {
  const makeFighter = functionBlock(database, 'func make_fighter(');
  assert.match(makeFighter, /"techniqueName": str\(school\.get\("technique"/);
  assert.match(makeFighter, /"schoolPassive": str\(school\.get\("passive"/);
  assert.match(makeFighter, /"feintBonus": maxi\(0, int\(school\.get\("feintBonus"/);
  assert.match(makeFighter, /"strength": int\(stats\.get\("strength"/);
  assert.match(makeFighter, /"technique": int\(stats\.get\("technique"/);
  assert.match(makeFighter, /"maxHp": max_hp/);
});

test('native continuous combat selects and resolves specialist feints and one-use signatures', () => {
  const orderHandler = functionBlock(simulator, 'func set_actor_order(');
  assert.match(orderHandler, /"signature", "feint", "technique"/);
  assert.match(orderHandler, /order == "feint" and \(not specialist_actor or found_side != "players"\)/);
  assert.match(orderHandler, /order in \["signature", "technique"\] and specialist_actor/);
  assert.match(simulator, /func _is_specialist_action_actor\(actor: Dictionary\)/);
  assert.match(simulator, /in \["retiarius", "laquearius"\]/);
  assert.match(simulator, /func _choose_specialist_action\(actor: Dictionary, target: Dictionary, profile: Dictionary\)/);
  assert.match(simulator, /var specialist_feint := _is_specialist_action_actor\(attacker\) and attack_action == "feint"/);
  assert.match(simulator, /var specialist_technique := _is_specialist_action_actor\(attacker\) and attack_action == "technique"/);
  assert.match(simulator, /base_damage \+= maxf\(0\.0, float\(attacker\.get\("feintBonus", 0\)\)\)/);
  assert.match(simulator, /specialist_weaken = \(3 if class_id == "retiarius" else 4\) \+ specialist_mastery/);
  assert.match(simulator, /specialist_feint and class_id == "laquearius"/);
  assert.match(simulator, /attacker\["signatureTechniqueUsed"\] = true/);
  assert.match(simulator, /impact_details\["weakenApplied"\] = specialist_weaken/);
});

test('weakening affects only the target next attack and retains BeastCombatRules resolution', () => {
  const attack = functionBlock(simulator, 'func _perform_attack(');
  const beastAttack = functionBlock(simulator, 'func _resolve_beast_attack(');
  assert.match(attack, /var strength_penalty := maxi\(0, int\(attacker\.get\("enemyWeakening", 0\)\)\)/);
  assert.match(attack, /strength = maxf\(1\.0, strength - float\(strength_penalty\)\)/);
  assert.match(attack, /attacker\["enemyWeakening"\] = 0/);
  assert.match(attack, /"strengthPenalty": strength_penalty/);
  assert.match(beastAttack, /var attacking_beast: Dictionary = beast/);
  assert.match(beastAttack, /attacking_beast = beast\.duplicate\(true\)/);
  assert.match(beastAttack, /BEAST_RULES_SCRIPT\.resolve_beast_attack\(\s*attacking_beast/);
  assert.match(beastAttack, /beast\["enemyWeakening"\] = 0/);
  assert.match(beastAttack, /"strengthPenalty": strength_penalty/);
});

test('legacy combat remains the reference for school identities and the P255 baseline stays immutable', () => {
  assert.match(legacy, /function chooseAutonomousMove\(/);
  assert.match(legacy, /\(combatClass\.feintBonus \|\| 0\) > 0 \|\| feint >= strike \+ 1/);
  assert.match(legacy, /if \(move === 'feint'\) \{/);
  assert.match(legacy, /result\.name = 'Entangling Net';\s*result\.damage \+= mastery;\s*result\.weaken = 3 \+ mastery;/);
  assert.match(legacy, /result\.name = 'Noose and Draw';\s*result\.damage \+= mastery;\s*result\.weaken = 4 \+ mastery;/);
  assert.match(p255Audit, /const SAMPLES_PER_CELL := 100/);
  assert.match(p255Audit, /const SEED_START := 255000/);
  assert.match(p255Audit, /var matrix_cells := school_ids\\.size\\(\\) \\* stages\\.size\\(\\) \\* WEATHER_IDS\\.size\\(\\)/);
  assert.match(p255Audit, /total_matches != matrix_cells \\* SAMPLES_PER_CELL/);
  assert.match(p255Report, /33,600 single-bout simulations/);
  assert.match(p255Report, /Retiarius 75\.90%/);
  assert.match(p255Report, /Laquearius 83\.57%/);
  assert.match(p256Report, /source-level migration gap/);
  assert.match(p256Report, /Do not compensate by raising raw stats/);
});

test('P257 specialist action checks are wired into Game CI and Godot Native CI', () => {
  assert.ok(gameWorkflow.includes('chatgpt/p257-native-specialist-action-port'));
  assert.ok(nativeWorkflow.includes('chatgpt/p257-native-specialist-action-port'));
  assert.ok(nativeWorkflow.includes('tests/native-specialist-actions.test.cjs'));
  assert.ok(nativeWorkflow.includes('tests/native_specialist_actions_native_test.gd'));
  assert.ok(nativeWorkflow.includes('tools/run_native_specialist_action_audit.gd'));
});
