const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

const fighter = (id, classId = 'murmillo', overrides = {}) => ({
  id, name: id, classId, ...Core.getClass(classId).stats,
  hp: 44, maxHp: 44, level: 1, gear: {}, skills: [], personality: { adaptability: 75, courage: 55, selfControl: 55 },
  ...overrides
});

test('arena state creates a bounded, multi-lane battlefield with stable fighter identities', () => {
  const players = [fighter('p1'), fighter('p2', 'retiarius')];
  const enemies = [fighter('e1', 'secutor')];
  const arena = Core.createArenaState(players, enemies, 'rome');
  assert.deepEqual(Object.keys(arena.positions).sort(), ['e1', 'p1', 'p2']);
  assert.ok(arena.positions.p1.x < arena.positions.e1.x);
  assert.notEqual(arena.positions.p1.y, arena.positions.p2.y);
  assert.equal(arena.terrain.filter((feature) => feature.type === 'cover').length, 2);
  const normalized = Core.normalizeArenaState({ positions: { p1: { x: 999, y: -50 }, unknown: { x: 1, y: 1 } }, round: 0 }, players, enemies, 'rome');
  assert.equal(normalized.positions.p1.x, 94);
  assert.equal(normalized.positions.p1.y, 24);
  assert.equal(normalized.positions.unknown, undefined);
  assert.equal(normalized.round, 1);
});

test('fighters traverse the arena with distinct advance, retreat, circle, flank and cover actions', () => {
  const player = fighter('p1', 'murmillo', { agility: 12 });
  const enemy = fighter('e1', 'secutor');
  const arena = Core.createArenaState([player], [enemy], 'rome');
  const initial = { ...arena.positions.p1 };
  const advance = Core.moveArenaCombatant(arena, player, enemy, 'advance', 1);
  assert.equal(advance.changed, true);
  assert.ok(arena.positions.p1.x > initial.x);
  assert.deepEqual(arena.previousPositions.p1, { x: initial.x, y: initial.y });
  const afterAdvance = { ...arena.positions.p1 };
  const retreat = Core.moveArenaCombatant(arena, player, enemy, 'retreat', 2);
  assert.equal(retreat.changed, true);
  assert.ok(arena.positions.p1.x < afterAdvance.x);
  const circle = Core.moveArenaCombatant(arena, player, enemy, 'circle', 3);
  assert.equal(circle.changed, true);
  assert.notEqual(arena.positions.p1.y, afterAdvance.y);
  const flank = Core.moveArenaCombatant(arena, player, enemy, 'flank', 4);
  assert.equal(flank.changed, true);
  const archer = fighter('archer', 'sagittarius', { gear: { weapon: 'recurvedBow' } });
  const archerArena = Core.createArenaState([archer], [enemy], 'rome');
  const cover = Core.moveArenaCombatant(archerArena, archer, enemy, 'cover', 1);
  assert.equal(cover.changed, true);
  assert.ok(['west-colonnade', 'east-colonnade'].includes(cover.terrain && cover.terrain.id));
});

test('arena geometry creates tactical advantages for firm footing, rear angles and cover', () => {
  const arena = {
    positions: {
      attacker: { x: 50, y: 61, facing: 1 },
      target: { x: 15, y: 43, facing: 1 }
    },
    terrain: [
      { id: 'west-colonnade', type: 'cover', x: 15, y: 43, radius: 10, label: 'West colonnade' },
      { id: 'firm-circle', type: 'firm-ground', x: 50, y: 61, radius: 16, label: 'Firm central sand' }
    ]
  };
  const ranged = Core.arenaCombatModifier(arena, 'attacker', 'target', true);
  assert.equal(ranged.damageReduction, 2);
  const melee = Core.arenaCombatModifier(arena, 'attacker', 'target', false);
  assert.equal(melee.damageBonus, 1);
  arena.positions.attacker.x = 7;
  const rearAngle = Core.arenaCombatModifier(arena, 'attacker', 'target', false);
  assert.ok(rearAngle.damageBonus >= 1);
  assert.match(rearAngle.note, /rear angle/i);
});

test('combat memory is bounded, accumulates experience and adapts against repeated patterns', () => {
  const student = fighter('student', 'murmillo', {
    hp: 25, maxHp: 44,
    combatBrain: { experience: 0, opponents: [{ id: 'rival-1', rounds: 3, moves: { strike: 3, guard: 0 } }] }
  });
  const opponent = fighter('rival-1', 'secutor');
  Core.recordArenaObservation(student, opponent.id, 'strike');
  assert.equal(student.combatBrain.experience, 1);
  assert.equal(student.combatBrain.opponents[0].moves.strike, 4);
  assert.equal(Core.chooseAutonomousMove(student, opponent, true, null), 'guard');

  student.hp = student.maxHp;
  student.combatBrain.opponents[0].rounds = 4;
  student.combatBrain.opponents[0].moves = { guard: 3 };
  assert.equal(Core.chooseAutonomousMove(student, opponent, true, null), 'feint');

  for (let i = 0; i < 7; i += 1) Core.recordArenaObservation(student, 'opponent-' + i, 'strike');
  assert.ok(student.combatBrain.opponents.length <= 4);
  assert.ok(student.combatBrain.experience <= 10000);
});

test('team combat moves both sides in physical space and returns the evolved arena state', () => {
  const player = fighter('p1', 'murmillo');
  const enemy = fighter('e1', 'secutor');
  const arena = Core.createArenaState([player], [enemy], 'rome');
  const playerStart = { ...arena.positions.p1 };
  const enemyStart = { ...arena.positions.e1 };
  const result = Core.resolveTeamRound([player], [enemy], {}, () => 0.99, {}, { arenaState: arena, regionId: 'rome', round: 1 });
  assert.equal(result.ok, true);
  assert.ok(result.arenaState);
  assert.ok(result.arenaState.round >= 2);
  assert.notDeepEqual(result.arenaState.positions.p1, playerStart);
  assert.notDeepEqual(result.arenaState.positions.e1, enemyStart);
  assert.ok(result.logs.some((entry) => /advances|closes|presses forward/i.test(entry)));
  assert.ok(result.players[0].combatBrain.experience >= 1);
});

test('melee fighters do not strike across the full arena and must close distance first', () => {
  const player = fighter('p1', 'murmillo');
  const enemy = fighter('e1', 'secutor');
  const arena = Core.createArenaState([player], [enemy], 'rome');
  const beforeHp = enemy.hp;
  const result = Core.resolveTeamRound([player], [enemy], { p1: { move: 'strike', targetId: 'e1' } }, () => 0.99, {}, { arenaState: arena, regionId: 'rome' });
  assert.equal(result.ok, true);
  assert.equal(result.enemies[0].hp, beforeHp);
  assert.ok(result.logs.some((entry) => /cannot reach|advances|closes/i.test(entry)));
});
