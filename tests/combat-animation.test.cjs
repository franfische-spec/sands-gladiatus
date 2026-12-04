const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('single combat records damage direction and marks critical hits for visual feedback', () => {
  assert.match(game, /criticalHit = Boolean\(attack\.critical\)/);
  assert.match(game, /target: 'enemy', value: damageDealt, critical: criticalHit/);
  assert.match(game, /target: 'player', value: enemyDamage/);
  assert.match(game, /const playerHit = result\.damage\.find/);
  assert.match(game, /target: 'enemy', value: playerHit\.amount/);
  assert.match(game, /target: 'player', value: enemyHit\.amount/);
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
  assert.match(game, /clearFightAnimation\(run\)/);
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

test('solo ranged arena exposes ammunition, range, reload, movement and sidearm commands', () => {
  assert.match(game, /LudusCore\.resolveSoloRound/);
  assert.match(game, /data-move="shoot"/);
  assert.match(game, /rangedTechniqueUnavailable/);
  assert.match(game, /rangedType === 'bow' && rangeBand > 3/);
  assert.match(game, /data-move="reload"/);
  assert.match(game, /data-move="advance"/);
  assert.match(game, /data-move="retreat"/);
  assert.match(game, /data-move="sidearm"/);
  assert.match(game, /ranged-readout/);
});

test('solo ranged kits are resupplied between opponents, not during a bout', () => {
  assert.match(game, /const startingWeapon = getEquipment\(fighter\.gear && fighter\.gear\.weapon\)/);
  assert.match(game, /const resuppliedRangedKit = Boolean/);
  assert.match(game, /if \(resuppliedRangedKit\) fighter\.rangedState = null/);
  assert.match(game, /fresh quiver or bolt case/);
});

test('solo ranged signature-technique controls respect ammunition, range and one-use state', () => {
  assert.match(game, /nativeRangedTechnique/);
  assert.match(game, /rangedState\.ammo <= 0/);
  assert.match(game, /rangedType === 'crossbow' && !rangedState\.loaded/);
  assert.match(game, /run\.specialUsed \|\| rangedTechniqueUnavailable/);
});
