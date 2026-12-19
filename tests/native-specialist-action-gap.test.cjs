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

test('Retiarius and Laquearius catalogue entries retain distinct feint and control identity', () => {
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

test('specialist starter weapons feed the native spear and generic-melee profiles', () => {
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
  assert.match(simulator, /if weapon_type == "spear" or class_id in \["hoplomachus", "retiarius", "bestiarius", "spartan"\]:/);
  assert.match(simulator, /"minimum": 42\.0, "maximum": 82\.0, "reach": 82\.0, "interval": 1\.15/);
  assert.match(simulator, /"minimum": 35\.0, "maximum": BASE_MELEE_RANGE, "reach": BASE_MELEE_RANGE, "interval": 1\.02/);
  assert.match(simulator, /const BASE_MELEE_RANGE := 58\.0/);
});

test('native fighter construction drops school passive and class-feint fields', () => {
  const makeFighter = functionBlock(database, 'func make_fighter(');
  assert.match(makeFighter, /"techniqueName": str\(school\.get\("technique"/);
  assert.doesNotMatch(makeFighter, /school\.get\("passive"/);
  assert.doesNotMatch(makeFighter, /school\.get\("feintBonus"/);
  assert.doesNotMatch(makeFighter, /school\.get\("attackBonus"/);
  assert.doesNotMatch(makeFighter, /school\.get\("defenseBonus"/);
  assert.doesNotMatch(makeFighter, /school\.get\("guardBonus"/);
});

test('native combat simulator has no feint or melee signature implementation yet', () => {
  assert.equal(simulator.toLowerCase().includes('feint'), false);
  const orderHandler = functionBlock(simulator, 'func set_actor_order(');
  assert.match(orderHandler, /if order not in \["autonomous", "advance", "retreat", "guard", "hold", "sidearm", "ranged", "reload", "signature"\]/);
  assert.doesNotMatch(orderHandler, /"feint"|"technique"/);
  const fighterAdvance = functionBlock(simulator, 'func _advance_actor(');
  assert.match(fighterAdvance, /_perform_attack\(actor, target, profile, gap\)/);
  assert.doesNotMatch(fighterAdvance, /feint|techniqueResult|signatureTechnique/);
  assert.match(simulator, /var base_damage := 2\.0 \+ strength \* 0\.72 \+ technique \* 0\.22 \+ float\(active_weapon_damage\)/);
  assert.match(simulator, /base_damage \*= float\(profile\.get\("damageScale", 1\.0\)\)/);
});

test('legacy combat still has the intended feint selector, damage bonuses and signature weaken effects', () => {
  assert.match(legacy, /function chooseAutonomousMove\(/);
  assert.match(legacy, /\(combatClass\.feintBonus \|\| 0\) > 0 \|\| feint >= strike \+ 1/);
  assert.match(legacy, /if \(move === 'feint'\) \{/);
  assert.match(legacy, /\+ \(combatClass\.feintBonus \|\| 0\)/);
  assert.match(legacy, /result\.name = 'Entangling Net';\s*result\.damage \+= mastery;\s*result\.weaken = 3 \+ mastery;/);
  assert.match(legacy, /result\.name = 'Noose and Draw';\s*result\.damage \+= mastery;\s*result\.weaken = 4 \+ mastery;/);
});

test('P255 audit actually measured the current native one-beast controller and is not re-labelled as a legacy multi-stage result', () => {
  assert.match(p255Audit, /COMBAT_SCRIPT\.new\(\)/);
  assert.match(p255Audit, /start_beast_encounter/);
  assert.match(p255Report, /336 cells and 33,600 single-bout simulations/);
  assert.match(p255Report, /does not claim to measure the legacy chained three-stage Beast Hunt/);
  assert.match(p256Report, /source-level migration gap/);
  assert.match(p256Report, /Do not compensate by raising raw stats/);
});

test('P256 specialist-action diagnostic is included in Game CI and Godot Native CI', () => {
  assert.ok(gameWorkflow.includes('chatgpt/p256-native-beast-specialist-diagnostics'));
  assert.ok(nativeWorkflow.includes('chatgpt/p256-native-beast-specialist-diagnostics'));
  assert.ok(nativeWorkflow.includes('tests/native-specialist-action-gap.test.cjs'));
});

test('reported starter-profile weapon math is labelled as pre-fatigue and before mitigation', () => {
  const retiariusInterval = 1.15 - 7 * 0.032;
  const laqueariusInterval = 1.02 - 7 * 0.032;
  const retiariusStamina = 11.5 + 3 * 0.22;
  const laqueariusStamina = 9.0 + 3 * 0.22;
  const sharedBase = 2 + 3 * 0.72 + 7 * 0.22;
  const retiariusDamage = (sharedBase + 1) * 1.12;
  const laqueariusDamage = (sharedBase + 2) * 1.0;
  assert.equal(Number(retiariusInterval.toFixed(3)), 0.926);
  assert.equal(Number(laqueariusInterval.toFixed(3)), 0.796);
  assert.equal(Number(retiariusStamina.toFixed(2)), 12.16);
  assert.equal(Number(laqueariusStamina.toFixed(2)), 9.66);
  assert.equal(Number(retiariusDamage.toFixed(3)), 7.504);
  assert.equal(Number(laqueariusDamage.toFixed(2)), 7.7);
  assert.match(p256Report, /before the runtime fatigue multiplier and timing jitter/);
  assert.match(p256Report, /pre-variance base damage/);
});
