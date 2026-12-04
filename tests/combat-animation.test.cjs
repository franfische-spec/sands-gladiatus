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
  assert.match(game, /const sprite = fighterSprite\(side === 'enemies' \? 'enemy' : 'player', fighter\.classId \|\| 'secutor', wounded, fighter\.gear \|\| \{\}, fighter\.id \|\| fighter\.name, true\)/);
  assert.match(styles, /\.sprite-sheet-art\s*\{/);
  assert.match(styles, /background-size:\s*400% 100%/);
  assert.match(styles, /@keyframes sprite-sheet-breathe/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce[\s\S]*\.sprite-sheet-art/);
});


test('solo and team combat render a shared arena stage with terrain and live tactical pieces', () => {
  for (const fragment of [
    'function ensureRunArenaState',
    'function renderArenaStage',
    'arenaDistance(arenaState, fighter.id, enemy.id)',
    'moveArenaCombatant(arenaState, fighter, enemy, move, arenaRound)',
    'chooseArenaMovement(weakenedEnemy, combatFighter, arenaState,',
    'recordArenaObservation(fighter, enemy.id, enemyMove ===',
    'createArenaState(players, sides.enemies, region.id)'
  ]) assert.ok(game.includes(fragment), 'missing arena integration: ' + fragment);
  assert.match(game, /arena-tactical-stage/);
  assert.match(game, /team-arena-stage/);
  assert.match(styles, /\.arena-tactical-stage\s*\{/);
  assert.match(styles, /\.arena-feature\.feature-cover/);
  assert.match(styles, /@keyframes arena-piece-travel/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce[\s\S]*\.arena-piece\.is-travelling/);
});

test('solo combat offers space-control and ranged decisions to the autonomous opponent', () => {
  assert.match(game, /movementButtons = \['advance', 'retreat', 'circle', 'flank', 'cover'\]/);
  assert.match(game, /enemyMove = enemyProfile\.ranged/);
  assert.match(game, /chooseAutonomousMove\(weakenedEnemy, combatFighter/);
  assert.match(game, /fighter\.combatBrain = normalizeCombatBrain\(updated\.combatBrain/);
});


test('spatial combat offers full movement orders without silently arming unarmed player fighters', () => {
  assert.match(game, /function prepareArenaCombatant\(fighter, ensureWeapon = false\)/);
  assert.match(game, /if \(ensureWeapon && !fighter\.gear\.weapon\)/);
  assert.match(game, /prepareArenaCombatant\(fighter, false\)/);
  assert.match(game, /prepareArenaCombatant\(enemy, true\)/);
  assert.match(game, /'advance', 'retreat', 'circle', 'flank', 'cover'/);
  assert.match(game, /movement\.action !== 'hold' \? movement\.action/);
  assert.match(game, /run\.soloRound = Math\.min\(10000, arenaRound \+ 1\)/);
  assert.match(game, /TACTICAL XP/);
});


test('arena stances and action-specific movement cues follow the resolved combat action', () => {
  const core = fs.readFileSync(path.join(__dirname, '..', 'game-core.js'), 'utf8');
  for (const fragment of [
    'arenaState.lastActions[fighter.id] = move',
    'arenaState.lastActions[enemy.id] = enemyMove'
  ]) assert.ok(core.includes(fragment), 'missing resolved arena action state: ' + fragment);
  for (const selector of [
    '.arena-piece.action-strike .arena-piece-sprite',
    '.arena-piece.action-feint .arena-piece-sprite',
    '.arena-piece.action-technique .arena-piece-sprite',
    '.arena-piece.action-shoot .arena-piece-sprite',
    '.arena-piece.action-guard .arena-piece-sprite',
    '.arena-piece.is-travelling .arena-piece-sprite::after'
  ]) assert.ok(styles.includes(selector), 'missing action pose: ' + selector);
  assert.match(styles, /@keyframes arena-piece-strike/);
  assert.match(styles, /@keyframes arena-piece-technique/);
  assert.match(styles, /@keyframes arena-foot-dust/);
  assert.match(styles, /user-reduced-motion \.arena-piece-sprite/);
});


test('arena stage inherits its region identity and palette without changing spatial rules', () => {
  assert.match(game, /const regionId = arena\.regionId \|\| run\.regionId \|\| 'rome'/);
  assert.match(game, /--arena-stage-sky:\$\{regionPalette\.sky\}/);
  assert.match(game, /const stageClasses = \[team \? 'arena-tactical-stage team-arena-stage' : 'arena-tactical-stage', regionClass, largeRoster \? 'large-arena-rosters' : ''\]/);
  assert.match(game, /class="\$\{stageClasses\}"/);
  for (const region of ['rome', 'capua', 'carthage', 'alexandria', 'pompeii', 'ravenna', 'nemausus', 'tarraco', 'antioch', 'pergamum']) {
    assert.ok(styles.includes('.arena-tactical-stage.arena-' + region), 'missing regional stage palette: ' + region);
  }
  assert.match(styles, /\.arena-tactical-stage\.arena-carthage \.arena-arches/);
});


test('the live arena stage announces its active venue to assistive technology', () => {
  assert.match(game, /aria-label="\$\{esc\(region\.name\)\} arena · \$\{formationLabel\} · live fighter positions"/);
});


test('arena pieces use depth-based perspective and face the current opponent', () => {
  assert.match(game, /point\.facing < 0 \? 'faces-left' : 'faces-right'/);
  assert.match(game, /const depthScale = Math\.max\(\.78, Math\.min\(1\.2/);
  assert.match(game, /--arena-scale:\$\{depthScale\.toFixed\(3\)\}/);
  assert.match(styles, /transform:translate\(-50%,-100%\) scale\(var\(--arena-scale,1\)\)/);
  assert.match(styles, /scale\(calc\(var\(--arena-scale,1\) \* \.92\)\)/);
  assert.match(styles, /\.arena-piece\.faces-left\.player \.fighter-sprite \.sprite-art/);
  assert.match(styles, /\.arena-piece\.faces-right\.enemy \.fighter-sprite \.sprite-art/);
});


test('the tactical arena exposes a semantic group and stable region metadata', () => {
  assert.match(game, /data-arena-region="\$\{esc\(regionId\)\}" data-arena-formation="\$\{formation\}" role="group"/);
});


test('large team arenas compact their actor scale and preserve a taller battlefield', () => {
  assert.match(game, /const rosterSize = Math\.max\(\(players \|\| \[\]\)\.length, \(enemies \|\| \[\]\)\.length\)/);
  assert.match(game, /const largeRoster = rosterSize >= 4/);
  assert.match(game, /largeRoster \? 'large-arena-rosters'/);
  assert.match(styles, /\.team-arena-stage\.large-arena-rosters\s*\{\s*min-height:366px/);
  assert.match(styles, /\.team-arena-stage\.large-arena-rosters \.arena-piece\s*\{\s*width:clamp\(72px,10\.5%,112px\)/);
  assert.match(styles, /@media\(max-width:700px\)[\s\S]*\.team-arena-stage\.large-arena-rosters/);
});


test('arena stage identifies the deployment formation for future tactical presentation', () => {
  assert.match(game, /const formation = rosterSize >= 5 \? 'vanguard-reserve'/);
  assert.match(game, /rosterSize === 4 \? 'diamond'/);
  assert.match(game, /rosterSize === 3 \? 'triangle'/);
  assert.match(game, /data-arena-formation="\$\{formation\}"/);
});


test('the tactical stage displays a concise formation marker for players and spectators', () => {
  assert.match(game, /const formationStamp = \(\{/);
  assert.match(game, /'vanguard-reserve': 'CENTRAL RESERVE'/);
  assert.match(game, /class="arena-stage-formation" aria-hidden="true"/);
  assert.match(game, /\$\{formationStamp\}/);
  assert.match(styles, /\.arena-stage-formation\s*\{/);
});


test('arena formation marker and axis labels remain compact on narrow screens', () => {
  assert.match(styles, /@media\(max-width:420px\)[\s\S]*\.arena-stage-formation/);
  assert.match(styles, /@media\(max-width:420px\)[\s\S]*\.arena-stage-axis-note/);
  assert.match(styles, /\.arena-stage-formation\s*\{/);
});
