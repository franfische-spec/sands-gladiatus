'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const core = normalizeSourceText(fs.readFileSync('game-core.js', 'utf8'));
const world = normalizeSourceText(fs.readFileSync('game-world.js', 'utf8'));
const database = normalizeSourceText(fs.readFileSync('scripts/game_database.gd', 'utf8'));
const nativeSimulator = normalizeSourceText(fs.readFileSync('scripts/combat_simulator.gd', 'utf8'));
const nativeMain = normalizeSourceText(fs.readFileSync('scripts/main.gd', 'utf8'));
const catalog = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
const contract = normalizeSourceText(fs.readFileSync('docs/BEAST-HUNT-GODOT-MIGRATION.md', 'utf8'));
const workflow = normalizeSourceText(fs.readFileSync('.github/workflows/godot-native.yml', 'utf8'));

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.ok(from >= 0, 'missing source marker: ' + start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(to > from, 'missing source end marker: ' + end);
  return source.slice(from, to);
}

test('legacy Beast Hunt contract preserves its exact gate, ordered profiles and reward data', () => {
  const mode = block(core, '    beasts: {', '\n    }\n  };');
  for (const fact of [
    'requiredRenown: 160',
    'recovery: 0.15',
    'rewardMultiplier: 1.6',
    'renownMultiplier: 1.5',
    'championPurse: 85',
    "name: 'Syrian Wolf'",
    'hp: 28, strength: 6, defense: 1, beast: true',
    "name: 'Numidian Lion'",
    'hp: 36, strength: 7, defense: 2, beast: true',
    "name: 'The Old Lion'",
    'hp: 46, strength: 8, defense: 2, beast: true'
  ]) assert.ok(mode.includes(fact), 'missing legacy Beast Hunt fact: ' + fact);
});

test('legacy beast damage and Bestiarius-specific bonuses remain traceable', () => {
  const attack = block(core, '  function enemyDamage(', '  function resolveEnemyAttack(');
  assert.ok(attack.includes('Math.floor(defense * 0.65)'));
  assert.ok(attack.includes('enemy.beast ? 1 : 3'));
  assert.ok(attack.includes('const beastBonus = enemy.beast ? 1 : 0'));
  const player = block(core, '  function playerDamage(', '  function resolvePlayerAttack(');
  assert.ok(player.includes('enemy.beast ? (combatClass.beastBonus || 0) + classSkills.beastDamage : 0'));
  const bestiarius = block(core, '    bestiarius: {', '\n    },\n    laquearius: {');
  assert.ok(bestiarius.includes('beastBonus: 3'));
  assert.ok(core.includes('result.damage += 3 + mastery + (enemy.beast ? 4 : 0)'));
});

test('legacy beast encounters retain their region and dedicated weather modifiers', () => {
  assert.ok(core.includes('hp: Math.round(enemy.hp * region.enemyHealth)'));
  assert.ok(core.includes('strength: Math.round(enemy.strength * region.enemyStrength)'));
  assert.ok(world.includes('combatant&&combatant.beast'));
  assert.ok(world.includes('applyWeatherToCombatant'));
});

test('native migration boundary is documented and no Beast Hunt event is silently claimed as implemented', () => {
  assert.ok(database.includes('catalog = _read_json("res://data/catalog.json")'));
  assert.equal(catalog.arenaModes, undefined);
  assert.ok(nativeSimulator.includes("beast-rules-primitive-only"));
  assert.equal(nativeMain.includes("start_beast_hunt"), false);
  assert.ok(contract.includes('P206 standalone single-beast challenge implemented; legacy three-stage card not ported'));
  assert.ok(contract.includes('P202 documented the pre-port state'));
  assert.ok(contract.includes('explicit owner approval'));
  assert.ok(contract.includes('15% recovery'));
  assert.ok(contract.includes('P203 now adds classless beast identity and pure legacy combat/weather/Bestiarius rule primitives.'));
});

test('native CI runs the Beast Hunt migration-contract regression', () => {
  assert.ok(workflow.includes('tests/native-beast-hunt-migration-contract.test.cjs'));
});
