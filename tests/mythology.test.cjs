const test = require('node:test');
const assert = require('node:assert/strict');
const Myth = require('../game-mythology.js');

test('normalization creates a complete, bounded pantheon state', () => {
  const state = Myth.normalize({ favor: { mars: 999, jupiter: -999, unknown: 40 }, shrines: { mars: 9 } });
  assert.equal(state.favor.mars, 100);
  assert.equal(state.favor.jupiter, -100);
  assert.equal(state.favor.venus, 0);
  assert.equal(state.shrines.mars, 3);
  assert.equal(state.shrines.unknown, undefined);
});

test('actions shift the relevant gods without exceeding bounds', () => {
  const state = Myth.recordActions(Myth.defaultState(), ['train_combat', 'honorable_victory'], 4);
  assert.equal(state.favor.mars, 5);
  assert.equal(state.favor.minerva, 1);
  assert.equal(state.favor.jupiter, 1);
});

test('an offering is limited to once per day and does not exceed favor cap', () => {
  const first = Myth.offer(Myth.defaultState(), 'mars', 1, 8);
  assert.equal(first.ok, true);
  assert.equal(first.gain, 3);
  const second = Myth.offer(first.state, 'mars', 1, 8);
  assert.equal(second.ok, false);
  assert.equal(second.reason, 'already_offered_today');
});

test('shrine levels unlock a modest blessing threshold', () => {
  let state = Myth.defaultState();
  state = Myth.normalize({ ...state, favor: { ...state.favor, mars: 20 }, shrines: { mars: 2 } });
  assert.equal(Myth.blessingFor(state, 'mars').tier, 'favored');
  assert.equal(Myth.getActiveEffects(state).effects.fighterDiscipline, 1);
});

test('divine event rolls are deterministic and only occur on five-day boundaries', () => {
  const state = Myth.normalize({ eventSeed: 7 });
  assert.equal(Myth.rollDivineEvent(state, 4).event, null);
  const first = Myth.rollDivineEvent(state, 5);
  const second = Myth.rollDivineEvent(state, 5);
  assert.equal(first.event.id, second.event.id);
  assert.equal(first.state.eventSeed, second.state.eventSeed);
});

test('legend choices record their moral actions and do not silently charge currency', () => {
  const result = Myth.applyChoice(Myth.defaultState(), 'aeneas_guest-right', 'shelter', 12);
  assert.equal(result.ok, true);
  assert.equal(result.cost, 8);
  assert.equal(result.state.favor.venus, 2);
  assert.equal(result.state.favor.juno, 3);
});

test('dishonorable actions reduce the relevant deity affinity', () => {
  const state = Myth.recordActions(Myth.defaultState(), ['perjury', 'deny_funeral'], 9);
  assert.equal(state.favor.jupiter, -5);
  assert.equal(state.favor.pluto, -6);
});

test('displeased gods apply their burden as a penalty rather than reversing it', () => {
  const state = Myth.normalize({ favor: { ...Myth.defaultState().favor, mercury: -40 } });
  assert.equal(Myth.getActiveEffects(state).effects.marketSurcharge, 0.04);
});
