const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('the browser loads the mythology rules before the game interface', () => {
  const core = html.indexOf('game-core.js');
  const mythology = html.indexOf('game-mythology.js');
  const gameScript = html.indexOf('game.js');
  assert.ok(core >= 0 && mythology > core && gameScript > mythology);
});

test('mythology state is initialized and normalized when loading old saves', () => {
  assert.match(game, /mythology:\s*Mythology\.defaultState\(\)/);
  assert.match(game, /saved\.mythology\s*=\s*Mythology\.normalize\(saved\.mythology\)/);
});

test('training, arena victories and fallen fighters influence cult favor', () => {
  assert.match(game, /recordActions\(state\.mythology, \[.*?\]\.includes\(focus\) \? 'train_combat'/);
  assert.match(game, /recordActions\(state\.mythology, 'honorable_victory'/);
  assert.match(game, /recordActions\(state\.mythology, \['honor_fallen'\]/);
});

test('cult offerings and shrine construction have explicit costs and state updates', () => {
  assert.match(game, /state\.denarii\s*-=?\s*5/);
  assert.match(game, /state\.denarii\s*-=?\s*result\.cost/);
  assert.match(game, /Mythology\.offer\(/);
  assert.match(game, /Mythology\.buildShrine\(/);
});

test('active cult effects are connected to upkeep, training, recovery, markets and combat discipline', () => {
  assert.match(game, /Mythology\.getActiveEffects\(state\.mythology\)/);
  assert.match(game, /divineEffects\.recovery/);
  assert.match(game, /divineEffects\.trainingXp/);
  assert.match(game, /divineEffects\.grainUse/);
  assert.match(game, /divine\.marketDiscount/);
  assert.match(game, /divineEffects\.fighterDiscipline/);
});

test('the desktop package includes the new rules module and has a real main-process entry', () => {
  const packageJson = require('../package.json');
  const mainFile = path.join(__dirname, '..', 'desktop', 'main.cjs');
  assert.equal(packageJson.main, 'desktop/main.cjs');
  assert.ok(fs.existsSync(mainFile));
  assert.ok(packageJson.build.files.includes('game-mythology.js'));
  assert.ok(packageJson.build.files.includes('desktop/**/*'));
});


test('rare anachronistic recruits are offered as optional market encounters and persist in saves', () => {
  const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
  const core = fs.readFileSync(path.join(__dirname, '..', 'game-core.js'), 'utf8');
  assert.match(game, /rollWandererEncounter\(state\.day, Math\.random\(\)\)/);
  assert.match(game, /rareRecruitOffer/);
  assert.match(game, /data-action=\"recruit-wanderer\"/);
  assert.match(game, /function recruitWanderer\(\)/);
  assert.match(game, /function declineWanderer\(\)/);
  assert.match(core, /id: 'samurai'/);
  assert.match(core, /id: 'norse_raider'/);
});


test('continuous autonomous combat carries last action into independent AI tempo and resets between bouts', () => {
  const game = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'game.js'), 'utf8');
  const core = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'game-core.js'), 'utf8');
  assert.match(core, /chooseAutonomousMove\\(actor, target, specialAlreadyUsed, actorTempo\\.lastAction, opponentRead\\)/);
  assert.match(core, /actorTempo\.lastAction = move/);
  assert.match(game, /run\.lastMove = null/);
  assert.match(game, /run\.lastMove = move/);
  assert.match(game, /resolveContinuousCombatFrame\(/);
});
