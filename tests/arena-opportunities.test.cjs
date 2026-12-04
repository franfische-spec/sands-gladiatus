const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

test('every campaign week offers three distinct invitations including a single-bout Pit fight', () => {
  const offers = Core.createWeeklyArenaOpportunities({ week: 4, year: 2, renown: 0, rosterCount: 3 });
  assert.equal(offers.length, 3);
  assert.deepEqual(offers.map((offer) => offer.kind), ['pits', 'public', 'featured']);
  assert.equal(offers[0].formatId, 'duel');
  assert.equal(offers[0].modeId, 'pit');
  assert.equal(offers[0].bouts, 1);
  assert.equal(offers[1].modeId, 'trial');
  assert.equal(offers[1].bouts, 3);
  assert.equal(offers[2].modeId, 'exhibition');
  assert.equal(offers[2].bouts, 2);
  assert.ok(offers.every((offer) => offer.status === 'open' && offer.weekKey === '2-4'));
  assert.equal(new Set(offers.map((offer) => offer.id)).size, 3);
});

test('team invitations scale with renown and the healthy gladiator roster', () => {
  const early = Core.createWeeklyArenaOpportunities({ week: 1, year: 1, renown: 10, rosterCount: 1 });
  assert.ok(early.every((offer) => offer.playerCount === 1));
  const pairs = Core.createWeeklyArenaOpportunities({ week: 2, year: 1, renown: 25, rosterCount: 2 });
  assert.ok(pairs.some((offer) => offer.playerCount === 2 && offer.enemyCount === 2));
  const champion = Core.createWeeklyArenaOpportunities({ week: 3, year: 1, renown: 140, rosterCount: 3 });
  assert.ok(champion.some((offer) => offer.formatId === 'arena_champion' && offer.playerCount === 3 && offer.enemyCount === 1));
});

test('weekly invitations never expose locked cities or events and stable levels reduce fees safely', () => {
  const offers = Core.createWeeklyArenaOpportunities({ week: 9, year: 3, renown: 35, rosterCount: 3, stableLevel: 5 });
  for (const offer of offers) {
    assert.ok(Core.getRegion(offer.regionId).requiredRenown <= 35);
    assert.ok(Core.getCombatFormat(offer.formatId).requiredRenown <= 35);
    assert.ok(Core.getMode(offer.modeId).requiredRenown <= 35);
    assert.ok(offer.entryFee >= 1);
  }
});

test('weekly invitation IDs are stable for the same campaign week', () => {
  const options = { week: 12, year: 7, renown: 180, rosterCount: 5 };
  assert.deepEqual(
    Core.createWeeklyArenaOpportunities(options).map((offer) => offer.id),
    Core.createWeeklyArenaOpportunities(options).map((offer) => offer.id)
  );
});
