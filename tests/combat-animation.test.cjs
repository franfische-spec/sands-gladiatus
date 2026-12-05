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


test('side-profile arena pass adds continuous guard footwork and visible attack slash feedback', () => {
  for (const fragment of [
    '@keyframes profile-footwork-player',
    '@keyframes profile-footwork-enemy',
    '@keyframes profile-slash-flash',
    '.fight-scene.idle .player-sprite',
    '.fight-scene.idle .enemy-sprite',
    '.fight-scene.player-strike .player-sprite::after',
    '.fight-scene.enemy-strike .enemy-sprite::after',
    'prefers-reduced-motion:reduce'
  ]) assert.ok(styles.includes(fragment), 'missing profile combat motion: ' + fragment);
});


test('live duel and team events select discrete integer-pixel action compositions', () => {
  assert.match(game, /pose = null/);
  assert.match(game, /poseForTeamMember/);
  assert.match(game, /run\.animation === 'player-technique' \? 'technique'/);
  assert.match(game, /run\.animation && run\.animation\.includes\('enemy-strike'\) \? 'attack'/);
  assert.match(game, /run\.animation === 'enemy-strike evaded' \? 'dodge'/);
  assert.match(game, /run\.animation === 'enemy-strike guarded' \? 'guard'/);
  const spriteSource = fs.readFileSync(path.join(__dirname, '..', 'game-side-sprites.js'), 'utf8');
  assert.match(spriteSource, /poseCompositions=Object\.freeze/);
  assert.match(spriteSource, /frame<FRAME_COUNT/);
  assert.match(spriteSource, /24-frame-integer-pose-atlas-v2/);
  assert.doesNotMatch(spriteSource, /\.rotate\(/);
});
test('team combatant pose states animate the actual sprite, not only its card', () => {
  for (const fragment of [
    '.team-combatant.combatant-striking .fighter-sprite.pixel-sprite',
    '.team-combatant.combatant-hit .fighter-sprite.pixel-sprite',
    '.team-combatant.combatant-evading .fighter-sprite.pixel-sprite',
    '.team-combatant.fallen .fighter-sprite.pixel-sprite'
  ]) assert.ok(styles.includes(fragment), 'missing sprite-level team pose: ' + fragment);
});

test('combatants animate three-frame clips from the shared 24-frame raster sheet', () => {
  assert.match(game, /renderSheet\(spriteOptions\)/);
  for (const pose of ['idle','guard','attack','feint','technique','hit','dodge','fall']) {
    assert.ok(styles.includes('.animated-combat-sprite.pose-' + pose + ' .sprite-sheet-art'), 'missing 24-frame clip: ' + pose);
  }
  assert.match(styles, /background-size:2400% 100%/);
  assert.match(styles, /steps\(2,end\)/);
});

test('arena selection sparring preview uses live idle frame strips', () => {
  assert.match(game, /fighterSprite\('player', sparringFighter\.classId[\s\S]{0,180}'idle'\)/);
  assert.match(game, /fighterSprite\('enemy', sparringEnemy\.classId[\s\S]{0,180}'idle'\)/);
  assert.match(game, /const fallen = players\.some/);
  assert.match(game, /if \(fallen\) return 'fall'/);
});

test('player feints select their own three-frame integer-pose clip', () => {
  assert.match(game, /run\.animation === 'player-feint' \? 'feint'/);
  const spriteSource = fs.readFileSync(path.join(__dirname, '..', 'game-side-sprites.js'), 'utf8');
  assert.match(spriteSource, /poseClips=Object\.freeze/);
  assert.match(spriteSource, /24-frame-integer-pose-atlas-v2/);
  assert.ok(styles.includes('.animated-combat-sprite.pose-feint .sprite-sheet-art'));
});

test('team fights render a shared spatial arena with individually positioned gladiators', () => {
  assert.match(game, /const stageFighter = \(fighter, index, side, count\)/);
  assert.match(game, /const teamArenaStage =/);
  assert.match(game, /\$\{teamArenaStage\}<div class="team-side">/);
  for (const fragment of ['.team-arena-stage {','.team-stage-fighter {','.team-stage-ground {','.team-stage-health {']) {
    assert.ok(styles.includes(fragment), 'missing spatial team-stage layer: ' + fragment);
  }
});

test('team arena enemy positions respond to live combat range bands', () => {
  assert.match(game, /const rangeBand = Math\.max\(1, Math\.min\(4, Math\.floor\(Number\(fighter\.rangeBand\)/);
  assert.match(game, /const rangeShift = side === 'enemy'/);
  assert.match(game, /team-stage-range/);
  assert.ok(styles.includes('.team-stage-range'));
  assert.doesNotMatch(styles, /\.team-stage-fighter\.enemy \.fighter-sprite \{ transform:scaleX\(-1\); \}/);
});

test('team battlefield records and visualizes player advance and retreat orders', () => {
  assert.match(game, /run\.lastActions = \{ \...\(run\.playerActions \|\| \{\}\) \}/);
  assert.match(game, /lastMove === 'advance' \? 9 : lastMove === 'retreat' \? -8/);
  assert.match(game, /moved-forward/);
  assert.match(game, /moved-back/);
  assert.ok(styles.includes('@keyframes team-stage-step-forward'));
  assert.ok(styles.includes('@keyframes team-stage-step-back'));
});

test('all ten schools use the native 32x40 raster compositor and discrete 24-pose sheets', () => {
  assert.match(game, /renderSheet\(spriteOptions\)/);
  assert.doesNotMatch(game, /premiumArt\.classCells/);
  const spriteSource = fs.readFileSync(path.join(__dirname, '..', 'game-side-sprites.js'), 'utf8');
  assert.match(spriteSource, /W = 32, H = 40, FRAME_COUNT = 24/);
  assert.match(spriteSource, /24-frame-integer-pose-atlas-v2/);
  for (const pose of ['idle','attack','feint','technique','guard','hit','dodge','fall']) {
    assert.ok(styles.includes('.animated-combat-sprite.pose-' + pose + ' .sprite-sheet-art'), 'missing raster animation clip: ' + pose);
  }
  assert.match(styles, /background-size:2400% 100%/);
  assert.match(styles, /steps\(2,end\)/);
});

test('additional schools keep their weapon treatment and event-driven action cues', () => {
  assert.match(game, /trail-' \+ fighterClass/);
  for (const school of ['provocator','dimachaerus','scissor','bestiarius','laquearius']) {
    assert.ok(styles.includes('.trail-' + school + '::before'), 'missing weapon overlay for ' + school);
  }
  for (const frame of ['@keyframes premium-double-cut','@keyframes premium-scissor-sweep','@keyframes premium-beast-lunge','@keyframes premium-lasso-cast']) {
    assert.ok(styles.includes(frame), 'missing school choreography ' + frame);
  }
  assert.ok(game.includes('--action-delay:\${actionDelay}ms'));
  assert.match(game, /run\.animating = true;[\s\S]{0,180}window\.setTimeout/);
});

test('team combat uses the chosen guard, feint and signature technique poses', () => {
  assert.match(game, /lastMove === 'guard'\) return 'guard'/);
  assert.match(game, /lastMove === 'feint'\) return 'feint'/);
  assert.match(game, /lastMove === 'technique'\) return 'technique'/);
  assert.match(game, /run\.lastActions && run\.lastActions\[id\]/);
  assert.ok(styles.includes('.team-stage-fighter.pose-guard .fighter-sprite'));
  assert.ok(styles.includes('.team-stage-fighter.pose-feint .fighter-sprite'));
});

test('arena reacts to impacts with a brief camera jolt and moving environmental layers', () => {
  assert.match(game, /const stageHasImpact = impactRecords\.some/);
  assert.match(game, /team-arena-stage \$\{stageArenaMotion\}/);
  for (const animation of ['@keyframes team-impact-camera','@keyframes team-sand-impact','@keyframes team-sun-drift','@keyframes solo-arena-jolt']) {
    assert.ok(styles.includes(animation), 'missing impact atmosphere animation: ' + animation);
  }
  assert.ok(styles.includes('.team-arena-stage.stage-impact'));
  assert.ok(styles.includes('prefers-reduced-motion:reduce'));
});

test('team fighters keep independent ambient footwork and all ten schools use the raster archive', () => {
  assert.match(game, /--footwork-phase:\$\{\-index \* 0\.53\}s/);
  assert.ok(styles.includes('@keyframes team-combat-footwork'));
  const gallery = fs.readFileSync(path.join(__dirname, '..', 'sprite-gallery.html'), 'utf8');
  assert.match(gallery, /LudusSprites\.render\(\{classId:item\.classId,seed:item\.seed\}\)/);
  assert.doesNotMatch(gallery, /premium-gallery-sprite/);
  assert.match(gallery, /gallery\(1500\)/);
});

test('independent team footwork selector remains a single fighter compound selector', () => {
  assert.ok(styles.includes('.team-stage-fighter:not(.pose-attack):not(.pose-technique):not(.pose-feint):not(.pose-hit)'));
  assert.doesNotMatch(styles, /\.team-stage-fighter:not\([^\n]+\)\s+:not\(/);
  assert.ok(styles.includes('.team-arena-stage.stage-impact'));
});
