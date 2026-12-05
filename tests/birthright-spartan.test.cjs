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
  assert.match(sprites, /if \(options\.birthright === 'titan'\)/);
  assert.match(sprites, /data=scaleSilhouette\(data,1\.15,1\.14\)/);
  assert.match(sprites, /function scaleSilhouette\(data,scaleX=1\.15,scaleY=1\.14\)/);
  const renderedMap = new Array(32 * 40).fill(null);
  for (let y=22;y<38;y+=1) for (let x=11;x<21;x+=1) renderedMap[y*32+x]='#ffffff';
  const enlarged = require('../game-sprites.js').templates.scaleSilhouette(renderedMap,1.15,1.14);
  const bounds = (pixels) => {
    const coords=[];
    pixels.forEach((value,index)=>{if(value)coords.push([index%32,Math.floor(index/32)]);});
    return {minX:Math.min(...coords.map(p=>p[0])),maxX:Math.max(...coords.map(p=>p[0])),minY:Math.min(...coords.map(p=>p[1])),maxY:Math.max(...coords.map(p=>p[1]))};
  };
  const before=bounds(renderedMap),after=bounds(enlarged);
  assert.ok(after.maxX-after.minX > before.maxX-before.minX);
  assert.ok(after.maxY-after.minY > before.maxY-before.minY);
  assert.match(css, /\.ffa-titan-center \.birthright-titan-sprite/);
});
