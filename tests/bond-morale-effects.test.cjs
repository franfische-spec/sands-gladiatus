'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

function fighter(id, overrides = {}) {
  return { id, name: id, bonds: [], ...overrides };
}

function connect(first, second, values = {}) {
  const dimensions = {
    affinity: 35,
    kind: 'acquaintance',
    trust: 78,
    respect: 72,
    resentment: 12,
    admiration: 65,
    obligation: 20,
    ...values
  };
  first.bonds.push({ partnerId: second.id, ...dimensions });
  second.bonds.push({ partnerId: first.id, ...dimensions });
}

test('one strong reciprocal relationship is not enough to move household morale', () => {
  const first = fighter('first');
  const second = fighter('second');
  connect(first, second);
  assert.equal(Core.bondMoraleAdjustment([first, second]), 0);
});

test('two or more strong reciprocal relationships lift daily household morale by one point', () => {
  const roster = Array.from({ length: 4 }, (_, index) => fighter('fighter-' + index));
  connect(roster[0], roster[1]);
  connect(roster[2], roster[3]);
  assert.equal(Core.bondMoraleAdjustment(roster), 1);
});

test('several severe reciprocal grievances lower daily household morale by one point', () => {
  const roster = Array.from({ length: 4 }, (_, index) => fighter('fighter-' + index));
  const strained = { trust: 18, respect: 30, resentment: 82, affinity: -65, kind: 'rival' };
  connect(roster[0], roster[1], strained);
  connect(roster[2], roster[3], strained);
  assert.equal(Core.bondMoraleAdjustment(roster), -1);
});

test('one-sided bonds and inactive partners do not affect the household atmosphere', () => {
  const owner = fighter('owner', { bonds: [{
    partnerId: 'missing', trust: 95, respect: 95, resentment: 0
  }] });
  const retired = fighter('retired', { retired: true });
  const active = fighter('active');
  connect(active, retired);
  assert.equal(Core.bondMoraleAdjustment([owner, active, retired]), 0);
});

test('supportive and strained pairs are compared without allowing either side to dominate by duplication', () => {
  const roster = Array.from({ length: 6 }, (_, index) => fighter('fighter-' + index));
  connect(roster[0], roster[1]);
  connect(roster[2], roster[3]);
  connect(roster[4], roster[5], { trust: 15, resentment: 88, affinity: -70, kind: 'rival' });
  assert.equal(Core.bondMoraleAdjustment(roster), 1);
});

test('household morale adjustment is capped at one point even with many bonds', () => {
  const roster = Array.from({ length: 12 }, (_, index) => fighter('fighter-' + index));
  for (let index = 0; index < roster.length; index += 2) connect(roster[index], roster[index + 1]);
  assert.equal(Core.bondMoraleAdjustment(roster), 1);
});

test('legacy neutral bonds remain morale-neutral until trust and respect are earned', () => {
  const first = fighter('first', { bonds: [{ partnerId: 'second', affinity: 0 }] });
  const second = fighter('second', { bonds: [{ partnerId: 'first', affinity: 0 }] });
  assert.equal(Core.bondMoraleAdjustment([first, second]), 0);
});
