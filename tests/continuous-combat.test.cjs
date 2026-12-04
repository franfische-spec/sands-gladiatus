'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');

function fighter(id, classId = 'murmillo', overrides = {}) {
  return {
    id, name: id, classId,
    ...Core.getClass(classId).stats,
    hp: 240, maxHp: 240, injured: 0,
    gear: {}, skills: [], proficiencies: {},
    ...overrides
  };
}

function enemy(id, classId = 'secutor', overrides = {}) {
  return {
    id, name: id, classId,
    ...Core.getClass(classId).stats,
    hp: 5000, maxHp: 5000,
    gear: {}, skills: [], proficiencies: {},
    ...overrides
  };
}

function seededTempo(entries) {
  return Object.fromEntries(Object.entries(entries).map(([id, overrides]) => [
    id,
    {
      stamina: 100,
      maxStamina: 100,
      initiative: 1.5,
      recovery: 0,
      balance: 100,
      combo: 0,
      guardTime: 0,
      guardActive: false,
      pressure: 0,
      totalActions: 0,
      ...overrides
    }
  ]));
}

test('continuous arena engine validates combatant lineups', () => {
  const invalid = Core.resolveContinuousCombatFrame([], [enemy('foe')]);
  assert.equal(invalid.ok, false);
  assert.equal(invalid.outcome, 'invalid');
});

test('agility, reflexes and weapon burden change a fighter pace independently', () => {
  const quick = fighter('quick', 'thraex', { gear: { weapon: 'sica' } });
  const heavy = fighter('heavy', 'secutor', { gear: { weapon: 'gladius', chest: 'mailCuirass' } });
  const result = Core.resolveContinuousCombatFrame(
    [quick], [enemy('foe')],
    {}, {}, 0.1, () => 0.99
  );
  assert.equal(result.ok, true);
  assert.ok(result.tempo.quick.pace > result.tempo.foe.pace);
});

test('a persistent attack order can produce consecutive attacks across separate frames', () => {
  const striker = fighter('striker', 'thraex', {
    strength: 18, technique: 7, agility: 10, reflexes: 10,
    gear: { weapon: 'sica' }
  });
  const target = enemy('target', 'secutor', { hp: 50000, maxHp: 50000, strength: 1 });
  let tempo = seededTempo({ striker: {}, target: { initiative: 0 } });
  let actionCount = 0;
  let consecutiveHits = 0;
  let maxCombo = 0;
  for (let frame = 0; frame < 18; frame += 1) {
    const result = Core.resolveContinuousCombatFrame(
      [striker], [target], tempo,
      { striker: { move: 'strike', targetId: 'target' } },
      0.2, () => 0.99
    );
    assert.equal(result.ok, true);
    tempo = result.tempo;
    striker.hp = result.players[0].hp;
    target.hp = result.enemies[0].hp;
    actionCount = tempo.striker.totalActions;
    maxCombo = Math.max(maxCombo, tempo.striker.combo);
    consecutiveHits += result.events.filter((event) => event.actorId === 'striker' && event.type === 'hit').length;
  }
  assert.ok(actionCount >= 3, 'fast attacker should act more than once without a round handoff');
  assert.ok(consecutiveHits >= 3, 'the repeated attack command should remain active');
  assert.ok(maxCombo > 0, 'successive hits should build a combo');
});

test('exhausted fighters are winded and must recover before attacking again', () => {
  const striker = fighter('striker', 'thraex', { strength: 12, agility: 8, reflexes: 8 });
  const target = enemy('target', 'murmillo');
  const tempo = seededTempo({
    striker: { stamina: 1, initiative: 1.5 },
    target: { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [striker], [target], tempo,
    { striker: { move: 'strike', targetId: 'target' } },
    0.1, () => 0.99
  );
  assert.ok(result.events.some((event) => event.type === 'winded' && event.actorId === 'striker'));
  assert.equal(result.tempo.striker.lastAction, 'winded');
  assert.ok(result.tempo.striker.recovery > 0);
});

test('a prepared guard can parry and interrupt the next attack', () => {
  const striker = fighter('striker', 'thraex', {
    strength: 12, technique: 7, agility: 8, reflexes: 8,
    gear: { weapon: 'sica' }
  });
  const defender = fighter('defender', 'murmillo', {
    agility: 0, reflexes: 0, perception: 0,
    gear: { weapon: 'gladius', shield: 'scutum' }
  });
  const tempo = seededTempo({
    striker: { initiative: 1.5 },
    defender: { initiative: 0, guardActive: true, guardTime: 1, balance: 100 }
  });
  const sequence = [0.8, 0.8, 0.0];
  let cursor = 0;
  const result = Core.resolveContinuousCombatFrame(
    [striker], [defender], tempo,
    { striker: { move: 'strike', targetId: 'defender' } },
    0.1, () => sequence[Math.min(cursor++, sequence.length - 1)]
  );
  assert.ok(result.events.some((event) => event.type === 'parry' && event.actorId === 'defender'));
  assert.ok(result.tempo.striker.recovery >= 0.75);
  assert.ok(result.tempo.striker.balance < 100);
});

test('advancing closes distance without waiting for the opponent to finish a round', () => {
  const mover = fighter('mover', 'murmillo', { agility: 8, reflexes: 8, gear: { weapon: 'gladius' } });
  const target = enemy('target', 'secutor', { rangeBand: 3 });
  const tempo = seededTempo({ mover: {}, target: { initiative: 0 } });
  const result = Core.resolveContinuousCombatFrame(
    [mover], [target], tempo,
    { mover: { move: 'advance', targetId: 'target' } },
    0.1, () => 0.99
  );
  assert.ok(result.events.some((event) => event.type === 'advance'));
  const key = ['mover', 'target'].sort().join('::');
  assert.equal(result.tempo.engagements[key].distance, 2);
});

test('a free-for-all combatant only targets another faction, never its own house', () => {
  const player = fighter('player', 'thraex', { strength: 12, agility: 8, reflexes: 8 });
  const houseA = enemy('house-a', 'murmillo', { factionId: 'house-a', strength: 8 });
  const houseB = enemy('house-b', 'secutor', { factionId: 'house-b', strength: 8 });
  const titan = enemy('titan', 'scissor', {
    factionId: 'central_titan', birthright: 'titan', hp: 600, maxHp: 600, strength: 14
  });
  const tempo = seededTempo({
    player: {}, 'house-a': {}, 'house-b': {}, titan: {}
  });
  const result = Core.resolveContinuousCombatFrame(
    [player], [houseA, houseB, titan], tempo,
    { player: { move: 'strike', targetId: 'house-a' } },
    0.1, () => 0.99, { freeForAll: true }
  );
  assert.equal(result.ok, true);
  assert.ok(result.damage.length > 0);
  assert.ok(result.damage.every((hit) => hit.sourceFactionId !== hit.targetFactionId));
});

test('a player final blow on the central Titan is explicitly attributed', () => {
  const champion = fighter('champion', 'scissor', {
    strength: 30, technique: 20, agility: 10, reflexes: 10,
    gear: { weapon: 'scissorBlade' }
  });
  const titan = enemy('grand-crucible-central-titan', 'scissor', {
    factionId: 'central_titan', birthright: 'titan',
    hp: 1, maxHp: 720, strength: 1
  });
  const tempo = seededTempo({ champion: {}, 'grand-crucible-central-titan': { initiative: 0 } });
  const result = Core.resolveContinuousCombatFrame(
    [champion], [titan], tempo,
    { champion: { move: 'strike', targetId: titan.id } },
    0.1, () => 0.99, { freeForAll: true }
  );
  assert.equal(result.outcome, 'players_win');
  assert.equal(result.titanDefeatedByPlayer, true);
});

test('a persistent team order honors its selected target instead of auto-retargeting', () => {
  const player = fighter('player', 'thraex', {
    strength: 18, technique: 7, agility: 10, reflexes: 10,
    gear: { weapon: 'sica' }
  });
  const first = enemy('first', 'murmillo');
  const selected = enemy('selected', 'secutor');
  const tempo = seededTempo({
    player: { initiative: 1.5 },
    first: { initiative: 0 },
    selected: { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [player], [first, selected], tempo,
    { player: { move: 'strike', targetId: 'selected' } },
    0.1, () => 0.99
  );
  assert.ok(
    result.damage.some((hit) => hit.sourceId === 'player' && hit.targetId === 'selected'),
    'the player fighter should strike the selected opponent'
  );
  assert.ok(
    !result.damage.some((hit) => hit.sourceId === 'player' && hit.targetId === 'first'),
    'the engine must not replace a valid manual target with an automatic one'
  );
});


test('spear reach allows a controlled strike from the longer engagement band', () => {
  const lancer = fighter('lancer', 'hoplomachus', {
    strength: 12, technique: 8, agility: 6, reflexes: 6,
    gear: { weapon: 'hasta' }
  });
  const target = enemy('target', 'secutor', { hp: 50000, maxHp: 50000, rangeBand: 2 });
  const tempo = seededTempo({ lancer: {}, target: { initiative: 0 } });
  const result = Core.resolveContinuousCombatFrame(
    [lancer], [target], tempo,
    { lancer: { move: 'strike', targetId: 'target' } },
    0.1, () => 0.99
  );
  assert.equal(result.tempo.engagements[['lancer', 'target'].sort().join('::')].distance, 2);
  assert.ok(result.events.some((event) => event.actorId === 'lancer' && event.type === 'hit'));
});

test('enemy attacks apply guard reduction once, through the shared enemy damage resolver', () => {
  const attacker = enemy('attacker', 'secutor', { strength: 16, factionId: 'opposition' });
  const defender = fighter('defender', 'murmillo', {
    defense: 8, endurance: 9, strength: 8,
    gear: { weapon: 'gladius', shield: 'scutum' }
  });
  const guardBonus = (Core.getClass(defender.classId).guardBonus || 0) + Core.classSkillBonuses(defender).guardBonus;
  const expected = Core.resolveEnemyAttack(attacker, defender, true, 3.96, guardBonus, 1).damage;
  const tempo = seededTempo({
    defender: { initiative: 0, guardActive: true, guardTime: 1 },
    attacker: { initiative: 1.5 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [defender], [attacker], tempo, {},
    0.1, () => 0.99
  );
  const hit = result.damage.find((entry) => entry.sourceId === 'attacker' && entry.targetId === 'defender');
  assert.ok(hit);
  assert.equal(hit.amount, Math.max(0, Math.floor(expected)));
});


test('a successful disarm removes the target weapon and records the interrupted state', () => {
  const disarmer = fighter('disarmer', 'thraex', {
    strength: 12, technique: 10, agility: 10, reflexes: 10,
    gear: { weapon: 'sica' }
  });
  const target = enemy('target', 'secutor', { hp: 50000, maxHp: 50000, gear: { weapon: 'gladius' } });
  const tempo = seededTempo({ disarmer: {}, target: { initiative: 0 } });
  const result = Core.resolveContinuousCombatFrame(
    [disarmer], [target], tempo,
    { disarmer: { move: 'disarm', targetId: 'target' } },
    0.1, () => 0
  );
  assert.ok(result.events.some((event) => event.type === 'disarm' && event.actorId === 'disarmer' && event.targetId === 'target'));
  assert.equal(result.enemies[0].disarmedWeapon, 'gladius');
  assert.equal(result.enemies[0].gear.weapon, undefined);
});


test('manual team orders leave unassigned allies autonomous instead of freezing them in guard', () => {
  const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
  const start = game.indexOf('function advanceContinuousRunFrame()');
  const end = game.indexOf('function scheduleAutoCombat()', start);
  const frame = game.slice(start, end);
  assert.match(frame, /const playerOrders = run\.control === 'manual'[\s\S]*?\{\s*\.\.\.\(run\.playerOrders \|\| \{\}\)\s*\}/);
  assert.doesNotMatch(frame, /if \(!playerOrders\[fighter\.id\]\) playerOrders\[fighter\.id\] = \{ move: 'guard' \}/);
});

test('a disarmed fighter renderer suppresses the school kit fallback weapon', () => {
  const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
  const sprites = fs.readFileSync(path.join(__dirname, '..', 'game-sprites.js'), 'utf8');
  assert.match(game, /gear && gear\.disarmedWeapon \? \{ \.\.\.gear, weapon: '__disarmed__' \}/);
  assert.match(sprites, /gear && gear\.weapon === '__disarmed__' \? 'none'/);
});


test('a chain yank exposes both members of the opposing pair and disrupts their balance', () => {
  const hauler = fighter('hauler', 'retiarius', { strength: 12, technique: 9, agility: 8, reflexes: 8 });
  const partner = fighter('partner', 'murmillo');
  const boundOne = enemy('bound-one', 'secutor', { hp: 50000, maxHp: 50000 });
  const boundTwo = enemy('bound-two', 'thraex', { hp: 50000, maxHp: 50000 });
  const tempo = seededTempo({
    hauler: { initiative: 1.5 },
    partner: { initiative: 0 },
    'bound-one': { initiative: 0 },
    'bound-two': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [hauler, partner], [boundOne, boundTwo], tempo,
    { hauler: { move: 'chain-yank', targetId: 'bound-one' } },
    0.1, () => 0.99, { combatVariant: 'chained' }
  );
  assert.ok(result.events.some((event) =>
    event.type === 'chain-yank' && event.actorId === 'hauler'
      && event.targetId === 'bound-one' && event.linkedTargetId === 'bound-two'
  ));
  assert.ok(result.tempo.chainState.exposedPairs['opponents:0'] > result.clock);
  assert.ok(result.tempo['bound-one'].balance < 100);
  assert.ok(result.tempo['bound-two'].balance < 100);
  assert.equal(result.damage.length, 0, 'a chain yank is a setup action, not a free strike');
});

test('a chain opening grants its bonus to the next allied strike against either linked target', () => {
  const hauler = fighter('hauler', 'retiarius', { strength: 12, technique: 9, agility: 8, reflexes: 8 });
  const partner = fighter('partner', 'murmillo', { strength: 14, technique: 8, agility: 8, reflexes: 8 });
  const boundOne = enemy('bound-one', 'secutor', { hp: 50000, maxHp: 50000 });
  const boundTwo = enemy('bound-two', 'thraex', { hp: 50000, maxHp: 50000 });
  let tempo = seededTempo({
    hauler: { initiative: 1.5 },
    partner: { initiative: 0 },
    'bound-one': { initiative: 0 },
    'bound-two': { initiative: 0 }
  });
  const setup = Core.resolveContinuousCombatFrame(
    [hauler, partner], [boundOne, boundTwo], tempo,
    { hauler: { move: 'chain-yank', targetId: 'bound-one' } },
    0.1, () => 0.99, { combatVariant: 'chained' }
  );
  tempo = setup.tempo;
  tempo.hauler.initiative = 0;
  tempo.partner.initiative = 1.5;
  tempo['bound-one'].initiative = 0;
  tempo['bound-two'].initiative = 0;
  const followUp = Core.resolveContinuousCombatFrame(
    setup.players, setup.enemies, tempo,
    { partner: { move: 'strike', targetId: 'bound-two' } },
    0.1, () => 0.99, { combatVariant: 'chained' }
  );
  assert.ok(followUp.damage.some((hit) =>
    hit.sourceId === 'partner' && hit.targetId === 'bound-two' && hit.chainOpening
  ));
  assert.ok(followUp.events.some((event) =>
    event.type === 'chain-opening' && event.actorId === 'partner' && event.targetId === 'bound-two'
  ));
  assert.equal(followUp.tempo.chainState.exposedPairs['opponents:0'], undefined);
});

test('chained pair attacks spill damage and let the partner coordinate a follow-up', () => {
  const first = fighter('first', 'thraex', {
    strength: 16, technique: 8, agility: 9, reflexes: 9,
    gear: { weapon: 'sica' }
  });
  const second = fighter('second', 'murmillo', {
    strength: 16, technique: 8, agility: 9, reflexes: 9,
    gear: { weapon: 'gladius' }
  });
  const target = enemy('target', 'secutor', { hp: 50000, maxHp: 50000 });
  const linked = enemy('linked', 'thraex', { hp: 50000, maxHp: 50000 });
  const tempo = seededTempo({
    first: { initiative: 1.5 },
    second: { initiative: 0 },
    target: { initiative: 0 },
    linked: { initiative: 0 }
  });
  const opening = Core.resolveContinuousCombatFrame(
    [first, second], [target, linked], tempo,
    { first: { move: 'strike', targetId: 'target' } },
    0.1, () => 0.99, { combatVariant: 'chained' }
  );
  const spill = opening.damage.find((hit) => hit.sourceId === 'first' && hit.targetId === 'linked' && hit.chained);
  assert.ok(spill && spill.amount > 0, 'the linked opponent should absorb a share of the impact');
  assert.ok(opening.events.some((event) => event.type === 'chain-spill' && event.targetId === 'linked'));

  const nextTempo = opening.tempo;
  nextTempo.first.initiative = 0;
  nextTempo.second.initiative = 1.5;
  nextTempo.target.initiative = 0;
  nextTempo.linked.initiative = 0;
  const followUp = Core.resolveContinuousCombatFrame(
    opening.players, opening.enemies, nextTempo,
    { second: { move: 'strike', targetId: 'target' } },
    0.1, () => 0.99, { combatVariant: 'chained' }
  );
  assert.ok(followUp.damage.some((hit) =>
    hit.sourceId === 'second' && hit.targetId === 'target' && hit.chainCoordination
  ));
  assert.ok(followUp.events.some((event) =>
    event.type === 'chain-coordination' && event.actorId === 'second' && event.targetId === 'target'
  ));
});


test('continuous chariot charge advances vehicle momentum and damages the opposing cart', () => {
  const driver = fighter('driver', 'murmillo', { hp: 240, maxHp: 240 });
  const crew = fighter('crew', 'sagittarius', { hp: 220, maxHp: 220 });
  const enemyDriver = enemy('enemy-driver', 'secutor', { hp: 260, maxHp: 260 });
  const enemyCrew = enemy('enemy-crew', 'thraex', { hp: 220, maxHp: 220 });
  const chariots = Core.createChariotState(
    ['driver', 'crew'], ['enemy-driver', 'enemy-crew']
  );
  chariots.players.speed = 3;
  chariots.players.horseStamina = 100;
  chariots.players.handling = 65;
  const tempo = seededTempo({
    driver: { initiative: 1.5 },
    crew: { initiative: 0 },
    'enemy-driver': { initiative: 0 },
    'enemy-crew': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [driver, crew], [enemyDriver, enemyCrew], tempo,
    { driver: { move: 'charge' } },
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: chariots }
  );
  assert.ok(result.events.some((event) => event.type === 'chariot-maneuver' && event.move === 'charge'));
  assert.ok(result.events.some((event) => event.type === 'chariot-collision'));
  assert.ok(result.chariotState.players.speed > 3);
  assert.ok(result.chariotState.players.horseStamina < 100);
  assert.ok(result.chariotState.enemies.integrity < 100);
  assert.ok(result.enemies[0].hp < 260, 'the opposing driver should receive collision damage');
});

test('a continuous chariot driver can right an overturned cart through a timed action', () => {
  const driver = fighter('driver', 'murmillo', { hp: 240, maxHp: 240 });
  const crew = fighter('crew', 'sagittarius', { hp: 220, maxHp: 220 });
  const enemyDriver = enemy('enemy-driver', 'secutor', { hp: 260, maxHp: 260 });
  const enemyCrew = enemy('enemy-crew', 'thraex', { hp: 220, maxHp: 220 });
  const chariots = Core.createChariotState(
    ['driver', 'crew'], ['enemy-driver', 'enemy-crew']
  );
  chariots.players.overturned = true;
  chariots.players.speed = 0;
  const tempo = seededTempo({
    driver: { initiative: 1.5 },
    crew: { initiative: 0 },
    'enemy-driver': { initiative: 0 },
    'enemy-crew': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [driver, crew], [enemyDriver, enemyCrew], tempo,
    { driver: { move: 'right-chariot' } },
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: chariots }
  );
  assert.ok(result.events.some((event) => event.type === 'chariot-right'));
  assert.ok(result.events.some((event) => event.type === 'chariot-maneuver' && event.move === 'right-chariot'));
  assert.equal(result.chariotState.players.overturned, false);
  assert.equal(result.players[0].hp, 236, 'righting the cart should keep its established 4 HP consequence');
});


test('autonomous chained rivals can create a pair opening without a player order', () => {
  const rivalOne = enemy('rival-one', 'secutor', {
    factionId: 'rival-house', intelligence: 1, technique: 1, discipline: 1,
    strength: 12, hp: 5000, maxHp: 5000
  });
  const rivalTwo = enemy('rival-two', 'murmillo', { factionId: 'rival-house', hp: 5000, maxHp: 5000 });
  const playerOne = fighter('player-one', 'thraex');
  const playerTwo = fighter('player-two', 'retiarius');
  const tempo = seededTempo({
    'rival-one': { initiative: 1.5, stamina: 100 },
    'rival-two': { initiative: 0 },
    'player-one': { initiative: 0 },
    'player-two': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [playerOne, playerTwo], [rivalOne, rivalTwo], tempo,
    {}, 0.1, () => 0,
    { combatVariant: 'chained' }
  );
  assert.ok(result.events.some((event) =>
    event.type === 'chain-yank' && event.actorId === 'rival-one'
      && event.targetId.startsWith('player-')
  ));
  assert.ok(result.tempo.chainState.exposedPairs['players:0'] > result.clock);
});


test('an active crew member takes the reins when a chariot driver falls', () => {
  const fallenDriver = fighter('fallen-driver', 'murmillo', { hp: 0, maxHp: 240, fallen: true });
  const reliefDriver = fighter('relief-driver', 'thraex', { hp: 210, maxHp: 220 });
  const enemyDriver = enemy('enemy-driver', 'secutor', { hp: 260, maxHp: 260 });
  const enemyCrew = enemy('enemy-crew', 'thraex', { hp: 220, maxHp: 220 });
  const chariots = Core.createChariotState(
    ['fallen-driver', 'relief-driver'], ['enemy-driver', 'enemy-crew']
  );
  chariots.players.driverId = 'fallen-driver';
  chariots.players.crew.driverId = 'fallen-driver';
  const tempo = seededTempo({
    'fallen-driver': { initiative: 0 },
    'relief-driver': { initiative: 1.5 },
    'enemy-driver': { initiative: 0 },
    'enemy-crew': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [fallenDriver, reliefDriver], [enemyDriver, enemyCrew], tempo, {},
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: chariots }
  );
  assert.equal(result.chariotState.players.driverId, 'relief-driver');
  assert.ok(result.events.some((event) =>
    event.type === 'chariot-driver-change' && event.actorId === 'relief-driver'
  ));
  assert.ok(result.events.some((event) =>
    event.type === 'chariot-maneuver' && event.actorId === 'relief-driver'
  ));
});

test('a spent horse team refuses a charge and starts recovering stamina', () => {
  const driver = fighter('driver', 'murmillo');
  const crew = fighter('crew', 'sagittarius');
  const enemyDriver = enemy('enemy-driver', 'secutor');
  const enemyCrew = enemy('enemy-crew', 'thraex');
  const chariots = Core.createChariotState(['driver', 'crew'], ['enemy-driver', 'enemy-crew']);
  chariots.players.horseStamina = 4;
  chariots.players.speed = 3;
  const tempo = seededTempo({
    driver: { initiative: 1.5 },
    crew: { initiative: 0 },
    'enemy-driver': { initiative: 0 },
    'enemy-crew': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [driver, crew], [enemyDriver, enemyCrew], tempo,
    { driver: { move: 'charge' } },
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: chariots }
  );
  assert.ok(result.events.some((event) => event.type === 'chariot-charge-failed'));
  assert.ok(result.chariotState.players.horseStamina > 4);
  assert.ok(result.chariotState.players.speed < 3.1);
  assert.equal(result.chariotState.players.integrity, 100);
});


test('chariot cart wear, horse fatigue and track identity persist between continuous frames', () => {
  const driver = fighter('driver', 'murmillo');
  const crew = fighter('crew', 'sagittarius');
  const enemyDriver = enemy('enemy-driver', 'secutor');
  const enemyCrew = enemy('enemy-crew', 'thraex');
  const chariots = Core.createChariotState(['driver', 'crew'], ['enemy-driver', 'enemy-crew']);
  chariots.players.speed = 2;
  chariots.players.horseStamina = 82;
  chariots.players.integrity = 73;
  chariots.track = { id: 'rutted-sand', name: 'Rutted sand', grip: 48, firmness: 72, ruts: 86 };
  let tempo = seededTempo({
    driver: { initiative: 1.5 },
    crew: { initiative: 0 },
    'enemy-driver': { initiative: 0 },
    'enemy-crew': { initiative: 0 }
  });
  const first = Core.resolveContinuousCombatFrame(
    [driver, crew], [enemyDriver, enemyCrew], tempo,
    { driver: { move: 'steer' } },
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: chariots }
  );
  assert.equal(first.chariotState.players.integrity, 73);
  assert.equal(first.chariotState.track.id, 'rutted-sand');
  assert.ok(first.chariotState.players.horseStamina < 82);
  const beforeBrake = first.chariotState.players.horseStamina;
  tempo = first.tempo;
  tempo.driver.initiative = 1.5;
  tempo.crew.initiative = 0;
  tempo['enemy-driver'].initiative = 0;
  tempo['enemy-crew'].initiative = 0;
  const second = Core.resolveContinuousCombatFrame(
    first.players, first.enemies, tempo,
    { driver: { move: 'brake' } },
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: first.chariotState }
  );
  assert.equal(second.chariotState.players.integrity, 73);
  assert.equal(second.chariotState.track.id, 'rutted-sand');
  assert.ok(second.chariotState.players.horseStamina > beforeBrake);
  assert.ok(second.chariotState.players.speed < first.chariotState.players.speed);
});


test('a chariot with no surviving support fighter receives no phantom crew bonus', () => {
  const driver = fighter('driver', 'murmillo');
  const fallenCrew = fighter('fallen-crew', 'murmillo', { hp: 0, maxHp: 220, fallen: true });
  const enemyDriver = enemy('enemy-driver', 'secutor');
  const enemyCrew = enemy('enemy-crew', 'thraex');
  const chariots = Core.createChariotState(
    ['driver', 'fallen-crew'], ['enemy-driver', 'enemy-crew']
  );
  chariots.players.crew.supportRole = 'shield-guard';
  const tempo = seededTempo({
    driver: { initiative: 1.5 },
    'fallen-crew': { initiative: 0 },
    'enemy-driver': { initiative: 0 },
    'enemy-crew': { initiative: 0 }
  });
  const result = Core.resolveContinuousCombatFrame(
    [driver, fallenCrew], [enemyDriver, enemyCrew], tempo,
    { driver: { move: 'guard' } },
    0.1, () => 0.99,
    { combatVariant: 'chariots', chariotState: chariots }
  );
  assert.equal(result.chariotState.players.crew.supportId, null);
  assert.equal(result.chariotState.players.crew.supportRole, null);
});


test('combat AI learns repeated strikes and raises a guard on a later initiative', () => {
  let player = fighter('reader-target', 'thraex', {
    hp: 5000, maxHp: 5000, strength: 2, technique: 2, agility: 2, reflexes: 2
  });
  let ai = enemy('adaptive-rival', 'murmillo', {
    hp: 180, maxHp: 240, intelligence: 10, perception: 10, strength: 2
  });
  let tempo = seededTempo({
    'reader-target': { initiative: 1.5 },
    'adaptive-rival': { initiative: 0, recovery: 10 }
  });

  for (let index = 0; index < 4; index += 1) {
    tempo['reader-target'].initiative = 1.5;
    tempo['reader-target'].recovery = 0;
    tempo['adaptive-rival'].initiative = 0;
    tempo['adaptive-rival'].recovery = 10;
    const result = Core.resolveContinuousCombatFrame(
      [player], [ai], tempo,
      { 'reader-target': { move: 'strike', targetId: 'adaptive-rival' } },
      0.1, () => 0.99
    );
    tempo = result.tempo;
    player = result.players[0];
    ai = result.enemies[0];
  }

  assert.ok(tempo.learning['adaptive-rival']['reader-target'].samples >= 3);
  assert.equal(tempo.learning['adaptive-rival']['reader-target'].lastMove, 'strike');

  tempo['reader-target'].initiative = 0;
  tempo['adaptive-rival'].initiative = 1.5;
  tempo['adaptive-rival'].recovery = 0;
  const adapted = Core.resolveContinuousCombatFrame(
    [player], [ai], tempo, {}, 0.1, () => 0.99
  );
  assert.equal(adapted.tempo['adaptive-rival'].lastAction, 'guard');
  assert.ok(adapted.events.some((event) => event.type === 'guard' && event.actorId === 'adaptive-rival'));
});

test('combat AI records repeated guards and answers with a technique', () => {
  let player = fighter('guarding-target', 'murmillo', {
    hp: 5000, maxHp: 5000, strength: 2, technique: 2, agility: 2, reflexes: 2
  });
  let ai = enemy('adaptive-rival', 'secutor', {
    hp: 5000, maxHp: 5000, intelligence: 10, perception: 10, strength: 8
  });
  let tempo = seededTempo({
    'guarding-target': { initiative: 1.5 },
    'adaptive-rival': { initiative: 0, recovery: 10 }
  });

  for (let index = 0; index < 4; index += 1) {
    tempo['guarding-target'].initiative = 1.5;
    tempo['guarding-target'].recovery = 0;
    tempo['adaptive-rival'].initiative = 0;
    tempo['adaptive-rival'].recovery = 10;
    const result = Core.resolveContinuousCombatFrame(
      [player], [ai], tempo,
      { 'guarding-target': { move: 'guard', targetId: 'adaptive-rival' } },
      0.1, () => 0.99
    );
    tempo = result.tempo;
    player = result.players[0];
    ai = result.enemies[0];
  }

  assert.ok(tempo.learning['adaptive-rival']['guarding-target'].samples >= 3);
  assert.equal(tempo.learning['adaptive-rival']['guarding-target'].lastMove, 'guard');

  tempo['guarding-target'].initiative = 0;
  tempo['adaptive-rival'].initiative = 1.5;
  tempo['adaptive-rival'].recovery = 0;
  const adapted = Core.resolveContinuousCombatFrame(
    [player], [ai], tempo, {}, 0.1, () => 0.99
  );
  assert.equal(adapted.tempo['adaptive-rival'].lastAction, 'technique');
});
