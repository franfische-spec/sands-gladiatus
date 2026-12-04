'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

const routine = (fighterName, overrides = {}) => ({
  fighterId: fighterName.toLowerCase().replace(/\s+/g, '-'),
  fighterName,
  routine: 'forms_drill',
  label: 'Disciplined forms',
  detail: 'Repeating measured forms.',
  location: 'yard',
  ...overrides
});

test('the four-part timetable is deterministic and does not mutate its inputs', () => {
  const routines = [
    routine('Gaius', { routine: 'teaching', label: 'Leading the drill' }),
    routine('Marcus'),
    routine('Livia')
  ];
  const before = structuredClone(routines);
  const options = { upgrades: { kitchen: 1, stable: 1, medicus: 1, armory: 1, baths: 1 }, doctoreName: 'Gaius', veteranMedicusName: '' };
  const first = Core.resolveCourtyardDaySchedule(routines, options);
  const second = Core.resolveCourtyardDaySchedule(routines, options);
  assert.deepEqual(first, second);
  assert.deepEqual(routines, before);
  assert.deepEqual(first.map((part) => part.id), ['dawn', 'morning', 'afternoon', 'evening']);
  assert.equal(first[1].entries[0].role, 'Doctore · Gaius');
  assert.equal(first[1].entries[1].role, 'Marcus');
  assert.equal(first[1].entries[2].role, 'Livia');
});

test('facility upgrades expose only the staff routines they can support', () => {
  const parts = Core.resolveCourtyardDaySchedule([], { upgrades: { kitchen: 1, stable: 1, medicus: 1, armory: 1, baths: 1 } });
  const roles = parts.flatMap((part) => part.entries.map((entry) => entry.role));
  assert.ok(roles.includes('Kitchen hands'));
  assert.ok(roles.includes('Stable hands'));
  assert.ok(roles.includes('Medicus staff'));
  assert.ok(roles.includes('Armory hands'));
  assert.ok(roles.includes('Thermae attendants'));
  assert.ok(!roles.includes('Doctore'));
});

test('a veteran Medicus appears by name even without an upgraded Medicus facility', () => {
  const parts = Core.resolveCourtyardDaySchedule([], { upgrades: {}, veteranMedicusName: 'Aulus Varro' });
  assert.ok(parts[2].entries.some((entry) => entry.role === 'Veteran Medicus · Aulus Varro'));
});

test('unbuilt facilities do not create fictional staff posts', () => {
  const parts = Core.resolveCourtyardDaySchedule([], { upgrades: {} });
  const roles = parts.flatMap((part) => part.entries.map((entry) => entry.role));
  assert.ok(!roles.includes('Kitchen hands'));
  assert.ok(!roles.includes('Stable hands'));
  assert.ok(!roles.includes('Medicus staff'));
  assert.ok(!roles.includes('Armory hands'));
  assert.ok(!roles.includes('Thermae attendants'));
});

test('morning timetable entries inherit each fighter’s current routine and weather-adjusted place', () => {
  const entries = [routine('Dacian Ox', { label: 'Weapon practice', detail: 'Checks balance.', location: 'armory' })];
  const parts = Core.resolveCourtyardDaySchedule(entries);
  assert.equal(parts[1].entries[0].role, 'Dacian Ox');
  assert.match(parts[1].entries[0].detail, /Weapon practice/);
  assert.equal(parts[1].entries[0].location, 'armory');
});

test('empty and legacy arguments still produce a readable four-part schedule', () => {
  const empty = Core.resolveCourtyardDaySchedule(null);
  assert.equal(empty.length, 4);
  assert.ok(empty.every((part) => Array.isArray(part.entries)));
  assert.ok(empty[0].entries.length > 0);
  assert.ok(empty[3].entries.length > 0);
});

test('weekly agenda normalization always returns seven valid orders', () => {
  assert.deepEqual(Core.normalizeWeeklyAgenda(null), Array(7).fill('none'));
  assert.deepEqual(Core.normalizeWeeklyAgenda(['supervised_drill', 'invalid', 'household_supper']), [
    'supervised_drill', 'none', 'household_supper', 'none', 'none', 'none', 'none'
  ]);
  assert.equal(Core.normalizeWeeklyAgenda(['recovery_watch', 'none', 'none', 'none', 'none', 'none', 'none', 'supervised_drill']).length, 7);
});

test('daily order definitions expose bounded, non-random campaign effects', () => {
  assert.deepEqual(Core.resolveDailyHouseOrder('none'), {
    id: 'none', label: 'Ordinary rhythm', effect: 'No special intervention.',
    experienceMultiplier: 1, recoveryBonus: 0, moraleBonus: 0, extraFood: 0,
    result: 'The household followed its ordinary daily rhythm.'
  });
  assert.equal(Core.resolveDailyHouseOrder('supervised_drill').experienceMultiplier, 1.15);
  assert.equal(Core.resolveDailyHouseOrder('recovery_watch').recoveryBonus, 3);
  assert.equal(Core.resolveDailyHouseOrder('household_supper').extraFood, 2);
  assert.equal(Core.resolveDailyHouseOrder('household_supper').moraleBonus, 5);
  assert.deepEqual(Core.resolveDailyHouseOrder('unknown'), Core.resolveDailyHouseOrder('none'));
});

test('daily order cycling wraps through the four available choices', () => {
  assert.equal(Core.nextDailyHouseOrder('none'), 'supervised_drill');
  assert.equal(Core.nextDailyHouseOrder('supervised_drill'), 'recovery_watch');
  assert.equal(Core.nextDailyHouseOrder('recovery_watch'), 'household_supper');
  assert.equal(Core.nextDailyHouseOrder('household_supper'), 'none');
  assert.equal(Core.nextDailyHouseOrder('invalid'), 'none');
});
