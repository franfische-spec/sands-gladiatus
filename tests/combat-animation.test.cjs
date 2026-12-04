const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const sprites = require('../game-sprites.js');

test('single combat records damage direction and marks critical hits for visual feedback', () => {
  assert.match(game, /criticalHit = Boolean\(attack\.critical\)/);
  assert.match(game, /target: 'enemy', value: damageDealt, critical: criticalHit/);
  assert.match(game, /target: 'player', value: enemyDamage/);
  assert.match(game, /const fightImpact = run\.damage/);
  assert.match(game, /class="fight-impact \$\{run\.damage\.target\}/);
});

test('single-combat animation choreography has wind-up, impact, dodge, recovery and floor dust', () => {
  for (const fragment of [
    '@keyframes lunge-right', '@keyframes target-hit', '@keyframes recoil',
    '@keyframes evade-step', '@keyframes arena-camera-hit', '@keyframes impact-ring',
    '@keyframes sand-puff', '@keyframes target-flare',
    '.fight-scene.player-strike .enemy-sprite',
    '.fight-scene.enemy-strike .player-sprite',
    '.fight-scene.player-technique .arena-sand-dust'
  ]) assert.ok(styles.includes(fragment), 'missing choreography layer: ' + fragment);
  assert.match(game, /motionDelay\(520, 260\)/);
});

test('team combat animation follows real attacker, target and evasion events', () => {
  assert.match(game, /const impactRecords = Array\.isArray\(run\.lastDamage\)/);
  assert.match(game, /combatantImpactClass\(fighter\.id\)/);
  assert.match(game, /combatantImpactClass\(enemy\.id\)/);
  assert.match(styles, /\.team-combatant\.combatant-striking \.team-combatant-art/);
  assert.match(styles, /\.team-combatant\.combatant-hit \.team-combatant-art/);
  assert.match(styles, /\.team-combatant\.combatant-evading \.team-combatant-art/);
});

test('team action selection clears old hit reactions before the next exchange', () => {
  assert.match(game, /run\.lastDamage = \[\];\s*run\.playerActions\[fighterId\] =/);
  assert.match(game, /run\.lastDamage = \[\];\s*const recovered = \[\];/);
});


test('arena pixel sprites use deterministic four-pose breathing sheets without changing management portraits', () => {
  assert.equal(sprites.animationPoses.length, 4);
  assert.ok(sprites.animationPoses.every((pose) =>
    Number.isFinite(pose.scaleX) && Number.isFinite(pose.scaleY) &&
    Number.isFinite(pose.rotation) && Number.isFinite(pose.offsetY)
  ));
  assert.equal(sprites.animationPhase('champion-17'), sprites.animationPhase('champion-17'));
  assert.ok(sprites.animationPhase('champion-17') >= 0 && sprites.animationPhase('champion-17') < 1300);
  assert.equal(sprites.renderSheet({ seed: 'node-test' }), '', 'sheet rendering must remain safe without a browser canvas');
  assert.match(game, /LudusSprites\.renderSheet/);
  assert.match(game, /class="sprite-art pixel-art sprite-sheet-art"/);
  assert.match(game, /fighterSprite\('player', fighter\.classId, fighter\.injured > 0 \|\| fighter\.hp < fighter\.maxHp, fighter\.gear, fighter\.id, true\)/);
  assert.match(styles, /\.sprite-sheet-art\s*\{/);
  assert.match(styles, /background-size:\s*400% 100%/);
  assert.match(styles, /@keyframes sprite-sheet-breathe/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce[\s\S]*\.sprite-sheet-art/);
});
