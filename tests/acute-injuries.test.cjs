const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

function fighter(overrides = {}) {
  return {
    classId: 'murmillo',
    ...Core.getClass('murmillo').stats,
    gear: {},
    loyalty: 50,
    fear: 0,
    scars: [],
    ...overrides
  };
}

test('acute wounds are named, severity-scaled, and affect the relevant temporary stat', () => {
  const wound = Core.createAcuteInjury(6, 4, 0.45, 0.9, 0.2, 12);
  assert.equal(wound.typeId, 'sprain');
  assert.equal(wound.severity, 2);
  assert.equal(wound.daysRemaining, 2);
  const unit = fighter({ acuteInjury: wound });
  assert.equal(Core.statValue(unit, 'agility'), unit.agility - 1);
  assert.equal(Core.statValue(unit, 'strength'), unit.strength);
});

test('repeated trauma aggravates recovery without exceeding the bounded timer', () => {
  const first = Core.createAcuteInjury(5, 3, 0.45, 0.8, 0.2, 4);
  const second = Core.createAcuteInjury(8, 3, 0.45, 0.1, 0.7, 4);
  const merged = Core.mergeAcuteInjuries(first, second);
  assert.equal(merged.severity, 3);
  assert.equal(merged.daysRemaining, 4);
  assert.equal(merged.typeId, 'sprain');
  const aggravated = Core.mergeAcuteInjuries(merged, second);
  assert.equal(aggravated.daysRemaining, 5);
  assert.ok(aggravated.daysRemaining <= 6);
});

test('matching specialist treatment shortens the wound and prevents a chronic scar', () => {
  const wound = Core.createAcuteInjury(12, 3, 0.45, 0, 0.25, 9);
  assert.equal(Core.treatAcuteInjury(wound, 'dress'), null);
  const treated = Core.treatAcuteInjury(wound, 'splint');
  assert.equal(treated.treated, true);
  assert.equal(treated.daysRemaining, 1);
  const recovered = Core.recoverAcuteInjury(treated, 1);
  assert.equal(recovered.injury, null);
  assert.equal(recovered.recovered, true);
  assert.equal(recovered.scar, null);
});

test('untreated severe trauma may become a scar only after recovery', () => {
  const wound = Core.createAcuteInjury(12, 3, 0.05, 0, 0.2, 2);
  const firstDays = Core.recoverAcuteInjury(wound, 2);
  assert.equal(firstDays.injury.daysRemaining, 1);
  assert.equal(firstDays.scar, null);
  const finalDay = Core.recoverAcuteInjury(firstDays.injury, 1);
  assert.equal(finalDay.recovered, true);
  assert.ok(finalDay.scar);
  assert.equal(finalDay.scar.day, 2);
});

test('legacy saves without acute injury metadata remain valid', () => {
  assert.equal(Core.normalizeAcuteInjury(null), null);
  assert.equal(Core.normalizeAcuteInjury({ typeId: 'unknown', daysRemaining: 2 }), null);
  assert.match(game, /normalizeAcuteInjury\(fighter\.acuteInjury\)/);
  assert.ok(game.includes('injured: Math.max(0, Math.floor(Number(fighter.injured) || 0), acuteInjury ? acuteInjury.daysRemaining : 0),'));
  assert.match(game, /data-action="treat-injury"/);
  assert.match(game, /recoverFighterInjury\(fighter, recoverInjuryDays/);
});
