const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const styles = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

test('Roman social visitors recur on a spaced schedule and remain available through a full weekly turn', () => {
  assert.match(game, /visitors: \{ nextVisitDay: 6, active: null, history: \[\], visitsHosted: 0, standing:/);
  assert.match(game, /state\.visitors\.nextVisitDay = state\.day \+ 7 \+ Math\.floor\(Math\.random\(\) \* 6\)/);
  assert.match(game, /expiresDay: state\.day \+ 13/);
  assert.match(game, /if \(!state\.visitors\.active && state\.day >= state\.visitors\.nextVisitDay\) createSocialVisitor\(\)/);
  assert.match(game, /processSocialVisitors\(\);/);
  assert.match(game, /expiresDay: Math\.max\(saved\.day \+ 7/);
});

test('visitor audience includes varied Roman social roles and dilemmas', () => {
  for (const visitor of ['grain_merchant', 'senator', 'centurion', 'augur', 'magistrate', 'rival_lanista', 'matron']) {
    assert.ok(game.includes(`id:'${visitor}'`), 'missing visitor: ' + visitor);
  }
  assert.match(game, /A Senator’s Emissary/);
  assert.match(game, /The Augur’s Warning/);
  assert.match(game, /A Rival Lanista’s Challenge/);
  assert.match(game, /Patroness of the Esquiline/);
});

test('visitor decisions are validated and affect economy, politics, morale and household', () => {
  assert.match(game, /visitor\.id !== visitorId/);
  assert.match(game, /template\.choices\.find\(\(entry\) => entry\.id === choiceId\)/);
  assert.match(game, /state\.denarii = Math\.max\(0, state\.denarii \+ \(Number\(effects\.denarii\)/);
  assert.match(game, /state\.politics\.influence = Math\.max\(0/);
  assert.match(game, /state\.morale = Math\.max\(0, Math\.min\(100/);
  assert.match(game, /availableFighters\(\)\.forEach\(\(fighter\) => grantFighterXp/);
  assert.match(game, /state\.visitors\.visitsHosted \+= 1/);
});

test('visitor save migration preserves only known visitor archetypes and bounded history', () => {
  assert.match(game, /saved\.visitors = \{ \.\.\.defaults\.visitors, \.\.\.\(saved\.visitors \|\| \{\}\) \}/);
  assert.match(game, /SOCIAL_VISITORS\.find\(\(entry\) => entry\.id === activeVisitor\.templateId\)/);
  assert.ok(game.includes('saved.visitors.history = Array.isArray(saved.visitors.history)') && game.includes('.slice(0, 8) : []'));
});

test('estate renders audience choices and the visitor panel is responsive', () => {
  assert.match(game, /\$\{renderSocialVisitors\(\)\}/);
  assert.match(game, /data-action="visitor-decision"/);
  assert.match(game, /data-visitor=/);
  assert.match(styles, /\.visitor-panel/);
  assert.match(styles, /\.visitor-choices/);
  assert.match(styles, /@media \(max-width: 680px\)/);
});

test('social choices build persistent group standing that influences future audiences', () => {
  for (const group of ['merchants', 'senate', 'veterans', 'cult', 'civic', 'arena', 'plebs']) {
    assert.ok(game.includes(`group:'${group}'`), 'missing social group: ' + group);
  }
  assert.match(game, /standing: \{ merchants: 0, senate: 0, veterans: 0, cult: 0, civic: 0, arena: 0, plebs: 0 \}/);
  assert.match(game, /state\.visitors\.standing\[template\.group\] = Math\.max\(-100, Math\.min\(100/);
  assert.match(game, /if \(previousStanding >= 25\) state\.politics\.influence \+= 2/);
  assert.match(game, /if \(previousStanding <= -25\) state\.morale = Math\.max\(0, state\.morale - 2\)/);
  assert.ok(game.includes('social-standing-list'));
});
