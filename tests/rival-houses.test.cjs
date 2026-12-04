const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const fs = require('node:fs');
const path = require('node:path');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('rival houses have persistent identities, distinct home regions and personal rosters', () => {
  const rivals = Core.createRivalHouses({ week: 1, year: 1, playerRenown: 0 });
  assert.equal(rivals.houses.length, 4);
  assert.equal(new Set(rivals.houses.map((house) => house.id)).size, 4);
  assert.equal(new Set(rivals.houses.map((house) => house.owner)).size, 4);
  assert.ok(rivals.houses.every((house) => house.roster.length === 5));
  assert.ok(rivals.houses.every((house) => house.roster.every((fighter) => Core.getClass(fighter.classId))));
  assert.equal(rivals.houses.filter((house) => house.unlocked).length, 0);
});

test('reaching a regional renown threshold reveals that city house without erasing its data', () => {
  const rivals = Core.createRivalHouses({ playerRenown: 0 });
  const updated = Core.normalizeRivalHouses(rivals, { playerRenown: 30 });
  assert.equal(updated.houses.find((house) => house.id === 'ashen_gate').unlocked, true);
  assert.equal(updated.houses.find((house) => house.id === 'ashen_gate').roster.length, 5);
  assert.equal(updated.houses.find((house) => house.id === 'iron_ring').unlocked, false);
});

test('rival simulation is deterministic, bounded and advances at most once per campaign week', () => {
  const initial = Core.createRivalHouses({ week: 1, year: 1, playerRenown: 200 });
  const first = Core.advanceRivalHouses(initial, { week: 2, year: 1, playerRenown: 200 });
  const repeat = Core.advanceRivalHouses(first.state, { week: 2, year: 1, playerRenown: 200 });
  const replay = Core.advanceRivalHouses(initial, { week: 2, year: 1, playerRenown: 200 });
  assert.equal(first.advanced, true);
  assert.equal(repeat.advanced, false);
  assert.deepEqual(first.state, replay.state);
  assert.deepEqual(repeat.state, first.state);
  assert.equal(first.events.length, 4);
  assert.ok(first.state.history.length <= 24);
  assert.ok(first.state.houses.every((house) => house.denarii >= 0 && house.morale >= 0 && house.morale <= 100));
  assert.ok(first.state.houses.every((house) => house.history.length <= 8 && house.roster.length <= 7));
});

test('rival relationship values are initialized and neutral zero survives save normalization', () => {
  const initial = Core.createRivalHouses({ playerRenown: 40 });
  assert.equal(initial.houses.find((house) => house.id === 'ashen_gate').relationship, -4);
  const neutral = {
    ...initial,
    houses: initial.houses.map((house) => house.id === 'ashen_gate' ? { ...house, relationship: 0 } : house)
  };
  const normalized = Core.normalizeRivalHouses(neutral, { playerRenown: 40 });
  assert.equal(normalized.houses.find((house) => house.id === 'ashen_gate').relationship, 0);
});

test('legacy or malformed rival saves normalize into known bounded house profiles', () => {
  const initial = Core.createRivalHouses({ week: 5, year: 2, playerRenown: 60 });
  const dirty = { ...initial, houses: [{ id: 'ashen_gate', denarii: -200, morale: 900, rivalry: 999, roster: [{ id:'ashen_gate-fighter-1', level:1000, hp:9999 }] }], history: Array.from({ length: 40 }, (_, i) => ({ weekKey:'2-' + i, houseId:'ashen_gate', text:'event ' + i })) };
  const fixed = Core.normalizeRivalHouses(dirty, { week: 5, year: 2, playerRenown: 60 });
  const house = fixed.houses.find((entry) => entry.id === 'ashen_gate');
  assert.ok(house.denarii >= 0);
  assert.equal(house.morale, 100);
  assert.equal(house.rivalry, 100);
  assert.equal(house.roster[0].level, 30);
  assert.equal(house.roster[0].hp, house.roster[0].maxHp);
  assert.equal(fixed.history.length, 24);
  assert.equal(fixed.houses.length, 4);
});

test('weekly invitations can be hosted by a real unlocked rival house and retain its identity', () => {
  const rivals = Core.createRivalHouses({ playerRenown: 40 });
  const offers = Core.createWeeklyArenaOpportunities({ week: 3, year: 1, renown: 40, rosterCount: 3, rivalHouses: rivals.houses });
  const featured = offers.find((offer) => offer.kind === 'featured');
  assert.equal(featured.rivalHouseId, 'ashen_gate');
  assert.equal(featured.host, 'Sabina Vibia');
  assert.equal(featured.regionId, 'pompeii');
  const locked = Core.createWeeklyArenaOpportunities({ week: 3, year: 1, renown: 10, rosterCount: 3, rivalHouses: rivals.houses });
  assert.equal(locked.find((offer) => offer.kind === 'featured').rivalHouseId, undefined);
});


test('rival arena opponents feed persistent fighter injuries, career records and house morale', () => {
  assert.match(game, /function recordRivalBoutResult\(run, playerWon, encounterKey\)/);
  assert.match(game, /fighter\.losses = Math\.max\(0, Number\(fighter\.losses\) \|\| 0\) \+ 1/);
  assert.match(game, /fighter\.injuredWeeks = Math\.max\(1, Number\(fighter\.injuredWeeks\) \|\| 0\)/);
  assert.match(game, /house\.losses = Math\.max\(0, Number\(house\.losses\) \|\| 0\) \+ 1/);
  assert.match(game, /run\.rivalBoutRecords\.includes\(encounterKey\)/);
  assert.match(game, /recordRivalBoutResult\(run, true, 'single-' \+ run\.wins\)/);
  assert.match(game, /recordRivalBoutResult\(run, true, 'team-' \+ run\.wins\)/);
});


test('rival team lineups preserve distinct named roster slots while injured fighters enter weakened', () => {
  assert.match(game, /const roster = house\.roster;\s*const fighter = roster\[Math\.max\(0, fighterIndex\) % roster\.length\]/);
  assert.match(game, /const injured = Number\(fighter\.injuredWeeks \|\| 0\) > 0/);
  assert.match(game, /const conditionFactor = injured \? 0\.78 : 1/);
  assert.match(game, /Array\.from\(\{ length: format\.enemyCount \}, \(_, enemyIndex\)/);
});


test('rival relationships reshape invitation tone, entry fees and potential rewards', () => {
  const base = Core.createRivalHouses({ playerRenown: 40 });
  const makeOffers = (relationship, rivalry) => Core.createWeeklyArenaOpportunities({
    week: 3, year: 1, renown: 40, rosterCount: 3,
    rivalHouses: base.houses.map((house) => house.id === 'ashen_gate' ? { ...house, relationship, rivalry } : house)
  }).find((offer) => offer.kind === 'featured');
  const wary = makeOffers(-4, 12);
  const feud = makeOffers(-40, 55);
  const friendly = makeOffers(42, 10);
  assert.equal(wary.rivalMood, 'rival');
  assert.equal(feud.rivalMood, 'feud');
  assert.equal(feud.title, 'The Ashen Gate Feud Challenge');
  assert.ok(feud.entryFee > wary.entryFee);
  assert.ok(feud.rewardMultiplier > wary.rewardMultiplier);
  assert.equal(friendly.rivalMood, 'friendly');
  assert.equal(friendly.title, 'The Ashen Gate Joint Exhibition');
  assert.ok(friendly.entryFee < wary.entryFee);
});
