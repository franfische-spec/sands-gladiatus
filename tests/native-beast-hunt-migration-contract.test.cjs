'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const core = fs.readFileSync('game-core.js', 'utf8');
const world = fs.readFileSync('game-world.js', 'utf8');
const database = fs.readFileSync('scripts/game_database.gd', 'utf8');
const nativeSimulator = fs.readFileSync('scripts/combat_simulator.gd', 'utf8');
const nativeMain = fs.readFileSync('scripts/main.gd', 'utf8');
const catalog = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
const contract = fs.readFileSync('docs/BEAST-HUNT-GODOT-MIGRATION.md', 'utf8');
const workflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8');

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.ok(from >= 0, 'missing source marker: ' + start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(to > from, 'missing source end marker: ' + end);
  return source.slice(from, to);
}

test('legacy Beast Hunt contract preserves its exact gate, ordered profiles and reward data', () => {
  const mode = block(core, '    beasts: {', '\n    }\n  };');
  assert.match(mode, /requiredRenown: 160/);
  assert.match(mode, /recovery: 0\\.15/);
  assert.match(mode, /rewardMultiplier: 1\\.6/);
  assert.match(mode, /renownMultiplier: 1\\.5/);
  assert.match(mode, /championPurse: 85/);
  assert.match(mode, /name: 'Syrian Wolf',[\\s\\S]*?hp: 28, strength: 6, defense: 1, beast: true/);
  assert.match(mode, /name: 'Numidian Lion',[\\s\\S]*?hp: 36, strength: 7, defense: 2, beast: true/);
  assert.match(mode, /name: 'The Old Lion',[\\s\\S]*?hp: 46, strength: 8, defense: 2, beast: true/);
});

test('legacy beast damage and Bestiarius-specific bonuses remain traceable', () => {
  const attack = block(core, '  function enemyDamage(', '  function resolveEnemyAttack(');
  assert.match(attack, /Math\\.floor\\(defense \\* 0\\.65\\)/);
  assert.match(attack, /enemy\\.beast \\? 1 : 3/);
  assert.match(attack, /const beastBonus = enemy\\.beast \\? 1 : 0/);
  const player = block(core, '  function playerDamage(', '  function resolvePlayerAttack(');
  assert.match(player, /enemy\\.beast \\? \\(combatClass\\.beastBonus \\|\\| 0\\) \\+ classSkills\\.beastDamage : 0/);
  const bestiarius = block(core, '    bestiarius: {', '\n    },\n    laquearius: {');
  assert.match(bestiarius, /beastBonus: 3/);
  assert.match(core, /result\\.damage \\+= 3 \\+ mastery \\+ \\(enemy\\.beast \\? 4 : 0\\)/);
});

test('legacy beast encounters retain their region and dedicated weather modifiers', () => {
  assert.match(core, /hp: Math\\.round\\(enemy\\.hp \\* region\\.enemyHealth\\)/);
  assert.match(core, /strength: Math\\.round\\(enemy\\.strength \\* region\\.enemyStrength\\)/);
  assert.match(world, /combatant&&combatant\\.beast/);
  assert.match(world, /applyWeatherToCombatant/);
});

test('native migration boundary is documented and no Beast Hunt event is silently claimed as implemented', () => {
  assert.match(database, /catalog = _read_json\\("res:\\/\\/catalog\\.json"\\)/);
  assert.equal(catalog.arenaModes, undefined);
  assert.doesNotMatch(nativeSimulator, /beast/i);
  assert.doesNotMatch(nativeMain, /beast|beasts/i);
  assert.match(contract, /P202 contract complete; gameplay is not yet ported/);
  assert.match(contract, /explicit owner approval/);
  assert.match(contract, /15% recovery/);
  assert.match(contract, /no native Beast Hunt gameplay, save schema, recovery tuning/);
});

test('native CI runs the Beast Hunt migration-contract regression', () => {
  assert.match(workflow, /tests\\/native-beast-hunt-migration-contract\\.test\\.cjs/);
});
