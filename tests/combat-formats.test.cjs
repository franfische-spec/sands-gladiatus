const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

const fighter = (id, overrides = {}) => ({ id, hp: 100, maxHp: 100, injured: 0, ...overrides });
const enemy = (id, overrides = {}) => ({ id, hp: 80, maxHp: 80, ...overrides });

test('arena formats describe duels, team bouts and a three-versus-one champion hunt', () => {
  assert.deepEqual(
    ['duel', 'pairs', 'triple_melee', 'grand_melee', 'arena_champion'].map((id) => {
      const format = Core.getCombatFormat(id);
      return [format.playerCount, format.enemyCount];
    }),
    [[1, 1], [2, 2], [3, 3], [5, 5], [3, 1]]
  );
  assert.equal(Core.getCombatFormat('arena_champion').boss, true);
});

test('combat side builder accepts exactly the required eligible unique fighters and enemies', () => {
  const result = Core.createCombatSides('pairs', [fighter('a'), fighter('b')], [enemy('x'), enemy('y')]);
  assert.equal(result.ok, true);
  assert.deepEqual(result.activePlayerIds, ['a', 'b']);
  assert.deepEqual(result.activeEnemyIds, ['x', 'y']);
});

test('combat side builder rejects an undersized roster with actionable counts', () => {
  const result = Core.createCombatSides('grand_melee', [fighter('a'), fighter('b')], Array.from({ length: 5 }, (_, i) => enemy('e' + i)));
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'insufficient-fighters');
  assert.equal(result.required, 5);
  assert.equal(result.available, 2);
});

test('combat side builder excludes wounded, fallen, freed, executed, dead and duplicate combatants', () => {
  const result = Core.createCombatSides('pairs', [
    fighter('a'), fighter('a'), fighter('b', { injured: 2 }), fighter('c', { fallen: true }),
    fighter('d', { freed: true }), fighter('e', { executed: true })
  ], [enemy('x'), enemy('y', { hp: 0 }), enemy('z')]);
  assert.equal(result.ok, false);
  assert.equal(result.available, 1);
  assert.equal(result.reason, 'insufficient-fighters');
});

test('unknown combat format safely falls back to the classic duel', () => {
  assert.equal(Core.getCombatFormat('not-a-format').id, 'duel');
});

test('combat side builder excludes the assigned Doctore and fighters with zero health', () => {
  const roster = [fighter('doctore'), fighter('a'), fighter('b'), fighter('dead', { hp: 0 })];
  const result = Core.createCombatSides('pairs', roster, [enemy('x'), enemy('y')], { doctoreId: 'doctore' });
  assert.equal(result.ok, true);
  assert.deepEqual(result.activePlayerIds, ['a', 'b']);
});

test('combat side builder rejects oversized teams rather than silently choosing a subset', () => {
  const result = Core.createCombatSides('pairs', [fighter('a'), fighter('b'), fighter('c')], [enemy('x'), enemy('y')]);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'too-many-fighters');
  assert.equal(result.required, 2);
  assert.equal(result.available, 3);
});
