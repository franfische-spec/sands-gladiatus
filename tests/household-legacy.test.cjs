'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('household adoption is persistent, consent-gated and preserves active fighter status', () => {
  assert.match(game, /family: \[\], honors: \[\], hall: \{ built: false/);
  assert.match(game, /saved\.legacy\.family = Array\.isArray/);
  assert.match(game, /acceptance < 55/);
  assert.match(game, /fighter\.freed \? 'formal' : 'household'/);
  assert.match(game, /legal status and arena career remain unchanged/);
  assert.match(game, /recordCareerEvent\(fighter, 'adoption'/);
  assert.match(game, /data-action="offer-adoption"/);
});

test('champion rewards are one-time career honours without combat-stat inflation', () => {
  assert.match(game, /function isChampionCandidate\(fighter\)/);
  assert.match(game, /championRecordWins\(fighter\) >= 3/);
  assert.match(game, /const rewards = \{ purse:/);
  assert.match(game, /\['purse', 'laurel', 'retirement'\]/);
  assert.match(game, /entry\.fighterId === fighter\.id && entry\.kind === rewardKind/);
  assert.match(game, /fighter\.personalSavings/);
  assert.match(game, /fighter\.retirementFund/);
  assert.match(game, /data-action="champion-reward"/);
});

test('Hall of Champions is optional, save-safe and can memorialize living or fallen champions', () => {
  assert.match(game, /saved\.legacy\.hall = \{/);
  assert.match(game, /state\.renown < 100 \|\| state\.denarii < 300/);
  assert.match(game, /function commissionChampionMonument\(fighterId, kind\)/);
  assert.match(game, /\{ plaque: 45, bust: 110, statue: 240 \}/);
  assert.match(game, /const fate = fighter\.fallen \? 'fallen'/);
  assert.match(game, /siteNames\.hall = 'Hall of Champions'/);
  assert.match(game, /data-action="commission-monument"/);
  assert.match(game, /state\.legacy\.hall\.monuments\.slice\(0, 80\)/);
});

test('legacy actions are wired through the central action handler', () => {
  assert.match(game, /if \(action === 'offer-adoption'\) return offerAdoption/);
  assert.match(game, /if \(action === 'champion-reward'\) return grantChampionReward/);
  assert.match(game, /if \(action === 'build-champion-hall'\) return buildChampionHall/);
  assert.match(game, /if \(action === 'commission-monument'\) return commissionChampionMonument/);
});

test('roster relationship history exposes all five bond dimensions and recent event provenance', () => {
  assert.match(game, /function renderRelationshipHistory\(fighter\)/);
  for (const dimension of ['TRUST', 'RESPECT', 'RESENTMENT', 'ADMIRATION', 'OBLIGATION']) {
    assert.ok(game.includes("'" + dimension + "'"), 'missing relationship dimension ' + dimension);
  }
  assert.match(game, /eventNames\[event\.type\]/);
  assert.match(game, /slice\(0, 4\)/);
  assert.match(game, /RELATIONSHIP HISTORY/);
  assert.match(game, /renderRelationshipHistory\(fighter\)/);
});
