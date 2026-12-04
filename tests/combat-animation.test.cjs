const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('continuous solo combat records live damage direction and critical-hit feedback', () => {
  assert.match(game, /critical: Boolean\(hit\.critical\)/);
  assert.match(game, /target: hit\.targetId === playerId \? 'player' : 'enemy'/);
  assert.match(game, /const fightImpact = run\.damage/);
  assert.match(game, /class="fight-impact \$\{run\.damage\.target\}/);
  assert.match(game, /run\.combatEvents = \(Array\.isArray\(result\.events\)/);
});

test('combat choreography keeps the existing weapon silhouettes and adds continuous movement reactions', () => {
  for (const fragment of [
    '@keyframes lunge-right', '@keyframes target-hit', '@keyframes recoil',
    '@keyframes evade-step', '@keyframes arena-camera-hit', '@keyframes impact-ring',
    '@keyframes sand-puff', '@keyframes target-flare',
    '.fight-scene.player-strike .enemy-sprite',
    '.fight-scene.enemy-strike .player-sprite',
    '.fight-scene.player-technique .arena-sand-dust',
    '@keyframes continuous-disarm',
    '@keyframes continuous-stagger'
  ]) assert.ok(styles.includes(fragment), 'missing choreography layer: ' + fragment);
  assert.match(game, /run\.clock \? run\.clock\.toFixed\(1\)/);
});

test('team combat animation follows continuous attacker, target, parry and evasion events', () => {
  assert.match(game, /const impactRecords = Array\.isArray\(run\.lastDamage\)/);
  assert.match(game, /const combatMoments = Array\.isArray\(run\.combatEvents\)/);
  assert.match(game, /combatantImpactClass\(fighter\.id\)/);
  assert.match(game, /combatantImpactClass\(enemy\.id\)/);
  assert.match(styles, /\.team-combatant\.combatant-striking \.team-combatant-art/);
  assert.match(styles, /\.team-combatant\.combatant-hit \.team-combatant-art/);
  assert.match(styles, /\.team-combatant\.combatant-evading \.team-combatant-art/);
  assert.match(styles, /\.team-combatant\.combatant-parrying/);
});

test('team action selection stores a persistent intent while continuous event frames drive reactions', () => {
  assert.match(game, /run\.playerOrders\[fighterId\] = \{ \.\.\.\(run\.playerOrders\[fighterId\] \|\| \{\}\), move \}/);
  assert.match(game, /run\.combatEvents = \(Array\.isArray\(result\.events\)/);
  assert.match(game, /advanceContinuousRunFrame\(\)/);
});
