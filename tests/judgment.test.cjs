const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../game-core.js');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('judgment has a dedicated navigation view and eight distinct player choices', () => {
  assert.match(html, /data-view="judgment"/);
  assert.match(game, /function renderJudgment\(\)/);
  for (const action of ['reunite-family', 'free-fighter', 'fair-bonus', 'medicus-care', 'share-purse', 'confiscate-savings', 'torture-fighter', 'execute-fighter']) {
    assert.ok(game.includes(`data-action="${action}"`), `missing ${action}`);
    assert.ok(game.includes(`action === '${action}'`), `missing handler for ${action}`);
  }
});

test('family reunification has an upfront cost, recurring upkeep, and villa income', () => {
  assert.match(game, /state\.denarii\s*-=?\s*55/);
  assert.match(game, /familyUpkeep\s*=\s*\(state\.judgment\.familyUpkeep\s*\|\|\s*0\)\s*\+\s*1/);
  assert.match(game, /state\.judgment\.familyHouseholds\s*\*\s*2/);
  assert.match(game, /saved\.judgment\.familyUpkeep/);
});

test('freed, retired and executed fighters leave the active roster but remain in the chronicle', () => {
  assert.match(game, /filter\(\(fighter\) => !fighter\.fallen && !fighter\.freed(?: && !fighter\.[a-zA-Z]+)*\)/);
  assert.match(game, /!fighter\.retired/);
  assert.match(game, /fighter\.retired && fighter\.retirement/);
  assert.match(game, /fighter\.freed \? 'FREED' : fighter\.executed \? 'EXECUTED'/);
  assert.match(game, /fighter\.executed = true/);
});

test('fighter loyalty and fear affect combat attributes while neutral saves remain unchanged', () => {
  const fighter = { classId: 'murmillo', strength: 6, technique: 3, discipline: 6, loyalty: 50, fear: 0 };
  assert.equal(core.statValue(fighter, 'strength'), 6);
  assert.equal(core.statValue({ ...fighter, loyalty: 100 }, 'strength'), 8);
  assert.equal(core.statValue({ ...fighter, fear: 100 }, 'strength'), 4);
});

test('old saves receive bounded moral state and fighter relationship fields', () => {
  assert.match(game, /saved\.judgment\s*=\s*\{\s*\.\.\.defaults\.judgment/);
  assert.match(game, /const birthrightId = getBirthright\(fighter\.birthright\)/);
  assert.match(game, /const normalizedBaseHp = startingMaxHp\(classId, birthrightId\)/);
  assert.match(game, /const maxHp = Math\.max\(normalizedBaseHp/);
  assert.match(game, /loyalty:\s*Math\.max\(0, Math\.min\(100/);
  assert.match(game, /familyReunited:\s*Boolean/);
});


test('care, fair shares and confiscation have distinct persistent consequences', () => {
  for (const action of ['medicus-care', 'share-purse', 'confiscate-savings']) {
    assert.ok(game.includes(`action === '${action}'`));
    assert.ok(game.includes(`data-action="${action}"`));
  }
  assert.match(game, /shortenFighterInjury\(fighter, 1\)/);
  assert.match(game, /fighter\.loyalty\s*=\s*Math\.min\(100, \(fighter\.loyalty \?\? 50\) \+ 15\)/);
  assert.match(game, /fighter\.fear\s*=\s*Math\.min\(100, \(fighter\.fear \|\| 0\) \+ 8\)/);
});


test('cruel judgments ripple through the household instead of affecting only one fighter', () => {
  assert.match(game, /function affectWitnesses\(loyaltyDelta, fearDelta, excludedId = null\)/);
  assert.match(game, /affectWitnesses\(-2, 2, fighter\.id\)/);
  assert.match(game, /affectWitnesses\(-5, 8, fighter\.id\)/);
  assert.match(game, /affectWitnesses\(-8, 12, fighter\.id\)/);
  assert.match(game, /CONDITION <b>\$\{fighter\.injured/);
  assert.match(game, /FAMILY <b>\$\{fighter\.familyReunited/);
});
