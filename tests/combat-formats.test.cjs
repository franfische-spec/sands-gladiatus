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

test('uneven arena cards include 5v4, 2v3, 3v2 and the full 1-to-5 side matrix', () => {
  for (const [players, opponents] of [[5, 4], [2, 3], [3, 2], [4, 5], [1, 4], [4, 1]]) {
    const format = Core.getCombatFormat('teams_' + players + 'v' + opponents);
    assert.equal(format.playerCount, players);
    assert.equal(format.enemyCount, opponents);
  }
  for (let players = 1; players <= 5; players += 1) {
    for (let opponents = 1; opponents <= 5; opponents += 1) {
      if (players === 1 && opponents === 1) continue;
      assert.equal(Core.getCombatFormat('teams_' + players + 'v' + opponents).playerCount, players);
      assert.equal(Core.getCombatFormat('teams_' + players + 'v' + opponents).enemyCount, opponents);
    }
  }
});

test('custom arena formats are bounded and validate uneven sides', () => {
  const custom = Core.createCustomCombatFormat(5, 4);
  assert.equal(custom.name, '5 vs 4');
  const result = Core.createCombatSides(custom, Array.from({ length: 5 }, (_, i) => fighter('p' + i)), Array.from({ length: 4 }, (_, i) => enemy('e' + i)));
  assert.equal(result.ok, true);
  assert.equal(Core.createCustomCombatFormat(9, 1), null);
  assert.equal(Core.createCustomCombatFormat(0, 2), null);
});

test('boss format explicitly marks a single powerful opponent', () => {
  const boss = Core.createCustomCombatFormat(3, 1, { boss: true, description: 'A named arena champion.' });
  assert.equal(boss.boss, true);
  assert.equal(boss.category, 'boss');
  assert.equal(boss.description, 'A named arena champion.');
});

test('new ludus facilities have bounded, functional effects', () => {
  assert.equal(Core.maxRosterCapacity({}), 6);
  assert.equal(Core.maxRosterCapacity({ barracks: 3 }), 12);
  assert.equal(Core.dailyKitchenProvision({ kitchen: 2 }), 4);
  assert.equal(Core.arenaEntryCost({}), 5);
  assert.equal(Core.arenaEntryCost({ stable: 3 }), 2);
  assert.equal(Core.dailyRecovery({}), 8);
  assert.equal(Core.dailyRecovery({ baths: 2 }), 12);
  assert.equal(Core.dailyRecovery({ medicus: 1, baths: 1 }, { fieldMedic: 1 }), 16);
});
