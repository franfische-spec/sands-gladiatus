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
  assert.equal(Core.createCustomCombatFormat(2, 1, null).boss, false);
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
  assert.equal(Core.maxRosterCapacity({ barracks: 99 }), 12);
  assert.equal(Core.dailyKitchenProvision({ kitchen: 2 }), 4);
  assert.equal(Core.dailyKitchenProvision({ kitchen: 99 }), 6);
  assert.equal(Core.arenaEntryCost({}), 5);
  assert.equal(Core.arenaEntryCost({ stable: 3 }), 2);
  assert.equal(Core.dailyRecovery({}), 8);
  assert.equal(Core.dailyRecovery({ baths: 2 }), 12);
  assert.equal(Core.dailyRecovery({ medicus: 1, baths: 1 }, { fieldMedic: 1 }), 16);
});

test('team round resolver processes multiple fighters and enemies without mutating source saves', () => {
  const players = [fighter('p1', { name: 'A', strength: 8 }), fighter('p2', { name: 'B', strength: 7 })];
  const enemies = [enemy('e1', { name: 'X', strength: 3 }), enemy('e2', { name: 'Y', strength: 3 })];
  const result = Core.resolveTeamRound(players, enemies, { p1: { move: 'strike', targetId: 'e2' }, p2: { move: 'strike', targetId: 'e1' } }, () => 0.99);
  assert.equal(result.ok, true);
  assert.equal(result.outcome, 'ongoing');
  assert.ok(result.enemies.every((opponent) => Number.isFinite(opponent.hp)));
  assert.ok(result.enemies[0].hp < enemies[0].hp);
  assert.ok(result.enemies[1].hp < enemies[1].hp);
  assert.equal(players[0].hp, 100);
  assert.equal(enemies[0].hp, 80);
  assert.equal(result.damage.filter((entry) => entry.side === 'players').length, 2);
});

test('team round resolver supports guards, autonomous turns and boss outcomes', () => {
  const player = fighter('p1', { name: 'Champion', hp: 5, maxHp: 100, classId: 'murmillo', strength: 10, technique: 5, defense: 10, vitality: 8, agility: 5, reflexes: 5, intelligence: 4, endurance: 6, discipline: 6 });
  const boss = enemy('boss', { name: 'Arena champion', hp: 1, maxHp: 1, strength: 3, defense: 0, classId: 'secutor' });
  const result = Core.resolveTeamRound([player], [boss], { p1: 'strike' }, () => 0.99);
  assert.equal(result.outcome, 'players_win');
  assert.equal(result.enemies[0].hp, 0);
  const invalid = Core.resolveTeamRound([], [boss]);
  assert.equal(invalid.ok, false);
});

test('team coordination gives a bounded contextual bonus for trusted living partners', () => {
  const a = fighter('a', { name: 'A', strength: 6, bonds: [{ partnerId: 'b', trust: 90, respect: 90, resentment: 0 }] });
  const b = fighter('b', { name: 'B', strength: 6 });
  const target = enemy('e', { name: 'Target', hp: 100, maxHp: 100, strength: 1, defense: 0 });
  const coordinated = Core.resolveTeamRound([a, b], [target], { a: 'strike', b: 'strike' }, () => 0.99);
  const solo = Core.resolveTeamRound([{ ...a, bonds: [] }, { ...b }], [{ ...target }], { a: 'strike', b: 'strike' }, () => 0.99);
  assert.ok(coordinated.enemies[0].hp < solo.enemies[0].hp);
});


test('archers fire arrows from a finite quiver and persist ammunition between rounds', () => {
  const archer = fighter('archer', { name: 'Sagittarius', classId: 'sagittarius', strength: 6, technique: 6, gear: { weapon: 'recurvedBow', offhandWeapon: 'shortSword' } });
  const target = enemy('target', { name: 'Target', hp: 100, maxHp: 100, strength: 1, defense: 0 });
  const first = Core.resolveTeamRound([archer], [target], { archer: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(first.players[0].rangedState.weaponType, 'bow');
  assert.equal(first.players[0].rangedState.ammo, 5);
  assert.equal(first.damage.some((hit) => hit.ranged && hit.projectile === 'bow'), true);
  const second = Core.resolveTeamRound(first.players, first.enemies, { archer: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(second.players[0].rangedState.ammo, 4);
});

test('crossbows hit harder but require a separate reload action between bolts', () => {
  const shooter = fighter('shooter', { name: 'Ballistarius', classId: 'ballistarius', strength: 6, technique: 7, gear: { weapon: 'crossbow' } });
  const target = enemy('target', { name: 'Target', hp: 100, maxHp: 100, strength: 1, defense: 0 });
  const shot = Core.resolveTeamRound([shooter], [target], { shooter: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(shot.players[0].rangedState.ammo, 3);
  assert.equal(shot.players[0].rangedState.loaded, false);
  assert.equal(shot.damage.some((hit) => hit.ranged && hit.projectile === 'crossbow'), true);
  const reloaded = Core.resolveTeamRound(shot.players, shot.enemies, { shooter: { move: 'reload', targetId: 'target' } }, () => 0.99);
  assert.equal(reloaded.players[0].rangedState.loaded, true);
  assert.equal(reloaded.players[0].rangedState.ammo, 3);
  const opening = Core.resolveTeamRound(reloaded.players, reloaded.enemies, { shooter: { move: 'retreat', targetId: 'target' } }, () => 0.99);
  assert.equal(opening.enemies[0].rangeBand, 2);
  const nextShot = Core.resolveTeamRound(opening.players, opening.enemies, { shooter: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(nextShot.players[0].rangedState.ammo, 2);
  assert.equal(nextShot.players[0].rangedState.loaded, false);
});

test('ranged actions require a compatible equipped weapon and cannot fire an empty quiver', () => {
  const unarmed = fighter('unarmed', { name: 'Unarmed', strength: 6 });
  const target = enemy('target', { name: 'Target', hp: 100, maxHp: 100, strength: 1 });
  const invalid = Core.resolveTeamRound([unarmed], [target], { unarmed: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(invalid.players[0].rangedState, null);
  const empty = fighter('empty', { classId: 'sagittarius', gear: { weapon: 'recurvedBow' }, rangedState: { ammo: 0 } });
  const noAmmo = Core.resolveTeamRound([empty], [target], { empty: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(noAmmo.players[0].rangedState.ammo, 0);
  assert.equal(noAmmo.damage.some((hit) => hit.ranged), false);
});


test('bow and crossbow weapons use different effective range bands', () => {
  const archer = fighter('archer', { classId: 'sagittarius', strength: 6, technique: 6, gear: { weapon: 'recurvedBow' } });
  const target = enemy('target', { hp: 100, maxHp: 100, strength: 1, rangeBand: 2 });
  const shot = Core.resolveTeamRound([archer], [target], { archer: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(shot.damage.some((hit) => hit.ranged), true);
  assert.equal(shot.enemies[0].rangeBand, 1);
  const closeShot = Core.resolveTeamRound(shot.players, shot.enemies, { archer: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(closeShot.damage.some((hit) => hit.ranged), true);
  const crossbowman = fighter('crossbowman', { classId: 'ballistarius', strength: 6, technique: 7, gear: { weapon: 'crossbow' } });
  const extreme = Core.resolveTeamRound([crossbowman], [enemy('far', { hp: 100, maxHp: 100, strength: 1, rangeBand: 4 })], { crossbowman: { move: 'shoot', targetId: 'far' } }, () => 0.99);
  assert.equal(extreme.damage.some((hit) => hit.ranged && hit.projectile === 'crossbow'), true);
  const autonomous = Core.resolveTeamRound([crossbowman], [enemy('close', { hp: 100, maxHp: 100, strength: 1, rangeBand: 1 })], {}, () => 0.99);
  assert.equal(autonomous.damage.some((hit) => hit.ranged && hit.projectile === 'crossbow'), true);
  const bowman = fighter('bowman', { classId: 'sagittarius', strength: 6, technique: 6, gear: { weapon: 'recurvedBow' } });
  const outOfRange = Core.resolveTeamRound([bowman], [enemy('farther', { hp: 100, maxHp: 100, strength: 1, rangeBand: 4 })], { bowman: { move: 'shoot', targetId: 'farther' } }, () => 0.99);
  assert.equal(outOfRange.damage.some((hit) => hit.ranged), false);
  assert.match(outOfRange.logs.join(' '), /cannot bring the bow to bear/);
});

test('melee fighters must advance before striking at a distance and enemies close in', () => {
  const swordsman = fighter('swordsman', { classId: 'murmillo', strength: 8, gear: { weapon: 'gladius' } });
  const target = enemy('target', { hp: 100, maxHp: 100, strength: 1, rangeBand: 2 });
  const first = Core.resolveTeamRound([swordsman], [target], { swordsman: { move: 'strike', targetId: 'target' } }, () => 0.99);
  assert.equal(first.damage.some((hit) => hit.side === 'players'), false);
  assert.equal(first.enemies[0].rangeBand, 1);
  const second = Core.resolveTeamRound([first.players[0]], first.enemies, { swordsman: { move: 'advance', targetId: 'target' } }, () => 0.99);
  assert.equal(second.enemies[0].rangeBand, 1);
  assert.match(second.logs.join(' '), /advances toward/);
});

test('crossbow users can retreat out of melee range before firing again', () => {
  const crossbowman = fighter('crossbowman', { classId: 'ballistarius', strength: 6, technique: 7, gear: { weapon: 'crossbow' }, rangedState: { ammo: 3, loaded: true } });
  const target = enemy('target', { hp: 100, maxHp: 100, strength: 1, rangeBand: 1 });
  const retreat = Core.resolveTeamRound([crossbowman], [target], { crossbowman: { move: 'retreat', targetId: 'target' } }, () => 0.99);
  assert.equal(retreat.enemies[0].rangeBand, 2);
  const shot = Core.resolveTeamRound(retreat.players, retreat.enemies, { crossbowman: { move: 'shoot', targetId: 'target' } }, () => 0.99);
  assert.equal(shot.damage.some((hit) => hit.ranged), true);
});


test('bow precision scales with perception while crossbow bolts penetrate armor', () => {
  const target = enemy('armored', { hp: 100, maxHp: 100, defense: 5 });
  const noviceArcher = fighter('novice', { classId: 'sagittarius', strength: 7, perception: 4, gear: { weapon: 'recurvedBow' } });
  const keenArcher = fighter('keen', { classId: 'sagittarius', strength: 7, perception: 10, gear: { weapon: 'recurvedBow' } });
  assert.ok(Core.rangedDamage(keenArcher, target, 0, 1).damage > Core.rangedDamage(noviceArcher, target, 0, 1).damage);
  const crossbowman = fighter('bolt', { classId: 'ballistarius', strength: 10, gear: { weapon: 'crossbow' } });
  const armoredShot = Core.rangedDamage(crossbowman, target, 0, 1).damage;
  const ordinaryMelee = Core.playerDamage(crossbowman, target, 'strike', 0);
  assert.ok(armoredShot > ordinaryMelee, 'crossbow shot should retain its heavy hit and armor penetration');
});
