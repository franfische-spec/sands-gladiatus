'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

function fighter(id, classId = 'murmillo', overrides = {}) {
  return { id, name: id, classId, ...Core.getClass(classId).stats,
    hp: 240, maxHp: 240, gear: {}, skills: [], proficiencies: {}, ...overrides };
}
function enemy(id) {
  return { id, name: id, classId: 'secutor', ...Core.getClass('secutor').stats,
    hp: 50000, maxHp: 50000, gear: {}, skills: [] };
}
function bond(partnerId, overrides = {}) {
  return { partnerId, affinity: 65, kind: 'friend', trust: 82, respect: 80,
    resentment: 12, admiration: 82, obligation: 45, events: 8, history: [], ...overrides };
}
function tempo(entries) {
  return Object.fromEntries(Object.entries(entries).map(([id, extra]) => [id, {
    stamina: 100, maxStamina: 100, initiative: 0, recovery: 0, balance: 100,
    combo: 0, guardTime: 0, guardActive: false, pressure: 0, totalActions: 0, ...extra
  }]));
}

test('bond combat support requires reciprocal trust, respect and low resentment', () => {
  assert.equal(Core.bondCombatSupportBonus(bond('ally'), bond('leader')), 2);
  assert.equal(Core.bondCombatSupportBonus(bond('ally', { trust: 30 }), bond('leader')), 0);
  assert.equal(Core.bondCombatSupportBonus(bond('ally'), bond('leader', { resentment: 85 })), 0);
  assert.equal(Core.bondCombatSupportBonus(bond('ally'), null), 0);
});

test('high obligation creates a clutch assist when the trusted partner is badly wounded', () => {
  const first = bond('ally', { admiration: 55, obligation: 90 });
  const second = bond('leader', { admiration: 55, obligation: 90 });
  assert.equal(Core.bondCombatSupportBonus(first, second, 0.3), 2);
  assert.equal(Core.bondCombatSupportBonus(first, second, 0.8), 1);
});

test('continuous combat grants a small assist when a bonded ally has already pressured the same target', () => {
  const leader = fighter('leader', 'thraex', { strength: 18, agility: 10, reflexes: 10,
    technique: 10, bonds: [bond('ally')] });
  const ally = fighter('ally', 'murmillo', { bonds: [bond('leader')] });
  const foe = enemy('foe');
  const result = Core.resolveContinuousCombatFrame(
    [leader, ally], [foe],
    tempo({ leader: { initiative: 1.5 }, ally: { lastTargetId: 'foe' }, foe: {} }),
    { leader: { move: 'strike', targetId: 'foe' } },
    0.1, () => 0.99
  );
  assert.equal(result.ok, true);
  const assist = result.events.find((event) => event.type === 'bond-assist' && event.actorId === 'leader');
  assert.ok(assist, 'the attack should expose its relationship-driven assist event');
  assert.equal(assist.amount, 2);
  assert.ok(result.logs.some((line) => line.includes('trusted ally')));
});

test('bond support is not granted merely because a friend is alive', () => {
  const leader = fighter('leader', 'thraex', { strength: 18, agility: 10, reflexes: 10,
    technique: 10, bonds: [bond('ally')] });
  const ally = fighter('ally', 'murmillo', { bonds: [bond('leader')] });
  const foe = enemy('foe');
  const result = Core.resolveContinuousCombatFrame(
    [leader, ally], [foe],
    tempo({ leader: { initiative: 1.5 }, ally: {}, foe: {} }),
    { leader: { move: 'strike', targetId: 'foe' } },
    0.1, () => 0.99
  );
  assert.equal(result.ok, true);
  assert.equal(result.events.some((event) => event.type === 'bond-assist'), false);
});

test('continuous combat expires a partner opening after four seconds', () => {
  const leader = fighter('leader', 'thraex', { strength: 18, agility: 10, reflexes: 10,
    technique: 10, bonds: [bond('ally')] });
  const ally = fighter('ally', 'murmillo', { bonds: [bond('leader')] });
  const foe = enemy('foe');
  const result = Core.resolveContinuousCombatFrame(
    [leader, ally], [foe],
    { ...tempo({ leader: { initiative: 1.5 }, ally: { lastTargetId: 'foe', lastTargetClock: 0 }, foe: {} }), clock: 5 },
    { leader: { move: 'strike', targetId: 'foe' } },
    0.1, () => 0.99
  );
  assert.equal(result.events.some((event) => event.type === 'bond-assist'), false);
});

test('autonomous bonded combatants follow a trusted ally target when no target is ordered', () => {
  const leader = fighter('leader', 'thraex', { strength: 18, agility: 10, reflexes: 10,
    technique: 10, bonds: [bond('ally')] });
  const ally = fighter('ally', 'murmillo', { bonds: [bond('leader')] });
  const marked = enemy('marked');
  const other = enemy('other');
  const result = Core.resolveContinuousCombatFrame(
    [leader, ally], [marked, other],
    tempo({ leader: { initiative: 1.5 }, ally: { lastTargetId: 'marked' }, marked: {}, other: {} }),
    { leader: { move: 'strike' } },
    0.1, () => 0.99
  );
  assert.equal(result.ok, true);
  assert.ok(result.events.some((event) => event.type === 'bond-assist' && event.actorId === 'leader' && event.targetId === 'marked'));
  assert.ok(result.damage.some((hit) => hit.sourceId === 'leader' && hit.targetId === 'marked'));
});

test('a single ally pressure opening can be consumed only once', () => {
  const first = fighter('first', 'thraex', { strength: 18, agility: 10, reflexes: 10,
    technique: 10, bonds: [bond('supporter')] });
  const second = fighter('second', 'murmillo', { strength: 18, agility: 10, reflexes: 10,
    technique: 10, bonds: [bond('supporter')] });
  const supporter = fighter('supporter', 'secutor', {
    bonds: [bond('first'), bond('second')]
  });
  const foe = enemy('foe');
  const result = Core.resolveContinuousCombatFrame(
    [first, second, supporter], [foe],
    tempo({ first: { initiative: 1.5 }, second: { initiative: 1.4 },
      supporter: { lastTargetId: 'foe' }, foe: {} }),
    { first: { move: 'strike' }, second: { move: 'strike' } },
    0.1, () => 0.99
  );
  assert.equal(result.ok, true);
  assert.equal(result.events.filter((event) => event.type === 'bond-assist').length, 1);
});
