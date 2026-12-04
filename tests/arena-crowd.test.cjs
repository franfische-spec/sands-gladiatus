const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('arena crowd reacts to live combat phases and fight animations', () => {
  for (const fragment of [
    "if (run.phase === 'between') mood = 'roaring'",
    "run.phase === 'death' || run.animation === 'player-fall'",
    "run.animation.includes('enemy-strike')",
    "run.animation === 'player-strike' || run.animation === 'player-technique'",
    "else if (run.phase === 'combat') mood = 'tense'"
  ]) assert.ok(game.includes(fragment), 'missing crowd reaction: ' + fragment);
});

test('crowd fervor is grounded in fighter charisma, bout scale and regional prestige', () => {
  assert.match(game, /crowdFavor\(activeFighter\)/);
  assert.match(game, /Math\.min\(2, Math\.floor\(Math\.max\(0, \(mode\.enemies \|\| \[\]\)\.length - 1\) \/ 2\)\)/);
  assert.match(game, /Math\.max\(0, \(region\.reward \|\| 1\) - 1\)/);
  assert.match(game, /crowd-fervor-\$\{fervor\}/);
});

test('arena preview and active duel pass the correct gladiator context to the crowd', () => {
  assert.ok(game.includes('renderArenaCrowd(sparringFighter, null)'));
  assert.ok(game.includes('function renderArenaStage(run, players, enemies, team = false)'));
  assert.ok(game.includes('renderArenaCrowd((players || [])[0] || fighterById(run.fighterId), run)'));
  assert.ok(game.includes('renderArenaStage(run, [fighter], [enemy], false)'));
});

test('crowd moods have distinct visible animation states and respect reduced motion', () => {
  for (const selector of [
    '.crowd-cheering .spectator', '.crowd-roaring .spectator',
    '.crowd-anxious .spectator', '.crowd-tense .spectator',
    '.crowd-stunned .spectator', '.crowd-disappointed .spectator'
  ]) assert.ok(styles.includes(selector), 'missing visual mood: ' + selector);
  assert.match(styles, /@media \(prefers-reduced-motion:reduce\) \{ \.spectator,\.arena-banner \{ animation:none !important; \} \}/);
  assert.match(styles, /@keyframes banner-celebrate/);
});

test('team battles share the animated crowd backdrop without covering combat controls', () => {
  assert.ok(game.includes('renderArenaStage(run, players, run.enemies, true)'));
  assert.ok(styles.includes('.team-battlefield { position:relative; isolation:isolate; overflow:hidden;'));
  assert.ok(styles.includes('.team-side,.team-versus { position:relative; z-index:3; }'));
});


test('team arena crowd reacts to which side landed damage in the last exchange', () => {
  assert.match(game, /const impacts = Array\.isArray\(run\.lastDamage\)/);
  assert.match(game, /run\.teamBattle && playerPressure\) mood = 'cheering'/);
  assert.match(game, /run\.teamBattle && enemyPressure\) mood = 'anxious'/);
});
