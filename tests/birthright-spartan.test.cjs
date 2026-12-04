'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('Duelist birthright is extraordinarily rare and remains independent from class identity', () => {
  assert.equal(Core.rollBirthright(() => 0.001, false), 'duelist');
  assert.equal(Core.rollBirthright(() => 0.01, false), null);
  assert.equal(Core.getBirthright('duelist').name, 'Duelist');
  assert.equal(Core.startingMaxHp('thraex', 'duelist'), Core.startingMaxHp('thraex'));
  const duelist = { classId: 'thraex', birthright: 'duelist', technique: 5, intelligence: 4, agility: 6, reflexes: 6, perception: 6, gear: {} };
  assert.equal(Core.statValue(duelist, 'intelligence'), 6);
  assert.equal(Core.statValue(duelist, 'agility'), 7);
});

test('Titan birthright cannot roll before the Grand Crucible is conquered', () => {
  assert.equal(Core.rollBirthright(() => 0.003, false), null);
  assert.equal(Core.rollBirthright(() => 0.003, true), 'titan');
  assert.equal(Core.rollBirthright(() => 0.004, true), null);
  assert.equal(Core.startingMaxHp('scissor', 'titan'), Core.startingMaxHp('scissor') + 70);
});

test('the Spartan is a special sealed fighting school, not an ordinary contract option', () => {
  assert.equal(Core.CLASSES.spartan.special, true);
  assert.equal(Core.CLASSES.spartan.recruitable, false);
  assert.equal(Core.CLASS_SKILL_TREES.spartan.length, 21);
  assert.ok(Core.getEquipment('pilum').classes.includes('spartan'));
  assert.ok(Core.getEquipment('hoplon').classes.includes('spartan'));
  assert.match(game, /Unlock conditions to be defined/);
  assert.match(game, /!combatClass\.anachronistic && !combatClass\.special/);
  assert.equal(game.includes("classId: 'spartan'"), false);
});

test('the Grand Crucible is a three-versus-nine independent-faction event', () => {
  const format = Core.getCombatFormat('free_for_all');
  assert.equal(format.playerCount, 3);
  assert.equal(format.enemyCount, 9);
  assert.equal(format.category, 'special');
  assert.match(game, /function startTitanCrucible\(\)/);
  assert.match(game, /state\.titanCrucible\.status = 'defeated'/);
  assert.match(game, /state\.titanCrucible\.status === 'defeated'/);
});


test('birthright remains separate from class and Titan has a larger visual silhouette', () => {
  const game = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'game.js'), 'utf8');
  const sprites = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'game-sprites.js'), 'utf8');
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'style.css'), 'utf8');
  assert.match(game, /birthright: birthrightId/);
  assert.ok(game.includes("'birthright-' + birthrightId + '-sprite"));
  assert.match(sprites, /options\.birthright === 'titan'/);
  assert.match(sprites, /c\.scale\(1\.15, 1\.14\)/);
  assert.match(css, /\.ffa-titan-center \.birthright-titan-sprite/);
});
