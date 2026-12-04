'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const World = require('../game-world.js');
const Core = require('../game-core.js');

test('campaign seasons span thirteen complete weeks and roll into a new year', () => {
  assert.equal(World.campaignDate(1).weekOfSeason, 1);
  assert.equal(World.campaignDate(91).season, 'spring');
  assert.equal(World.campaignDate(91).weekOfSeason, 13);
  assert.equal(World.campaignDate(92).season, 'summer');
  assert.equal(World.campaignDate(92).weekOfSeason, 1);
  assert.equal(World.campaignDate(274).season, 'winter');
  assert.equal(World.campaignDate(274).weekOfSeason, 1);
  assert.equal(World.campaignDate(364).weekOfSeason, 13);
  assert.deepEqual(
    [World.campaignDate(365).year, World.campaignDate(365).weekOfYear, World.campaignDate(365).season],
    [2, 1, 'spring']
  );
});

test('weekly weather and forecasts are deterministic and year-sensitive', () => {
  const first = World.forecast(1, 13).map((entry) => entry.weather.id);
  const repeat = World.forecast(1, 13).map((entry) => entry.weather.id);
  const nextYear = World.forecast(365, 13).map((entry) => entry.weather.id);
  assert.deepEqual(first, repeat);
  assert.ok(first.every((id) => Object.hasOwn(World.WEATHER, id)));
  assert.ok(first.some((id, index) => id !== nextYear[index]), 'a later campaign year should change at least one forecast state');
});

test('mud is a spring or autumn ground state caused by consecutive rain', () => {
  let found = false;
  for (let year = 1; year <= 100 && !found; year += 1) {
    for (let week = 2; week <= 52; week += 1) {
      const day = (year - 1) * World.DAYS_PER_YEAR + (week - 1) * World.DAYS_PER_WEEK + 1;
      const date = World.campaignDate(day);
      if (![0, 2].includes(date.seasonIndex)) continue;
      const previousDate = World.campaignDate(day - World.DAYS_PER_WEEK);
      const previous = World.weatherForWeek(previousDate.weekOfYear, previousDate.seasonIndex, previousDate.year);
      const current = World.weatherForWeek(date.weekOfYear, date.seasonIndex, date.year);
      if (current.id === 'mud') {
        assert.ok(['rain', 'mud'].includes(previous.id), 'a wet run can remain mud for consecutive weeks');
        found = true;
      }
    }
  }
  assert.equal(found, true, 'the deterministic calendar should produce at least one mud week');
});

test('regional climates bend the same ludus weather without separate random rolls', () => {
  assert.equal(World.weatherForArena('snow', 'carthage', 3).id, 'rain');
  assert.equal(World.weatherForArena('frost', 'alexandria', 3).id, 'clear');
  assert.equal(World.weatherForArena('rain', 'ravenna', 2).id, 'mud');
  assert.equal(World.weatherForArena('rain', 'rome', 2).id, 'rain');
  assert.equal(World.weatherForArena('wind', 'unknown-region', 1).id, 'wind');
});

test('school weight and combat modifiers remain bounded and symmetrical', () => {
  assert.equal(World.schoolWeight('murmillo'), 'heavy');
  assert.equal(World.schoolWeight('retiarius'), 'light');
  assert.equal(World.schoolWeight('bestiarius'), 'medium');

  assert.equal(World.combatModifiers('mud', { classId: 'murmillo' }).slip, 0.03);
  assert.equal(World.combatModifiers('mud', { classId: 'retiarius' }).slip, 0.09);
  assert.equal(World.combatModifiers('mud', { classId: 'retiarius' }).evasion, -0.04);
  assert.equal(World.combatModifiers('heat', { defense: 4 }).slip, 0.08);
  assert.equal(World.combatModifiers('heat', { defense: 2 }).slip, 0);
  assert.equal(World.combatModifiers('heat', { beast: true }).slip, 0.05);
  assert.equal(World.combatModifiers('heat', { classId: 'sagittarius' }).evasion, 0.01);
  assert.equal(World.combatModifiers('heat', { classId: 'secutor' }).slip, 0.07);
  assert.equal(World.combatModifiers('mud', { classId: 'secutor' }).slip, 0.03);
  assert.equal(World.combatModifiers('rain', { beast: true }).slip, 0.06);
});

test('combat tags are copies, and bow and crossbow drift use separate channels', () => {
  const fighter = { id: 'weather-test', classId: 'sagittarius', strength: 5 };
  const tagged = World.applyWeatherToCombatant(fighter, 'wind');
  assert.notEqual(tagged, fighter);
  assert.equal(fighter.weatherSlip, undefined);
  assert.equal(tagged.weatherId, 'wind');
  assert.equal(tagged.weatherRanged.bow, 0.12);
  assert.equal(tagged.weatherRanged.crossbow, 0.08);
  assert.equal(World.rangedModifier('rain', 'bow'), 0.12);
  assert.equal(World.rangedModifier('clear', 'bow'), 0);
});

test('weekly weather changes training and recovery with facility countermeasures', () => {
  assert.deepEqual(World.weeklyConditions('clear', {}), {
    training: 1, recovery: 0, mitigatedBy: null, mitigated: false
  });
  assert.equal(World.weeklyConditions('rain', {}).training, 0.95);
  assert.equal(World.weeklyConditions('mud', {}).training, 0.9);
  assert.equal(World.weeklyConditions('heat', {}).recovery, -1);
  assert.equal(World.weeklyConditions('heat', { medicus: 1 }).recovery, 0);
  assert.equal(World.weeklyConditions('heat', { medicus: 1 }).mitigated, true);
  assert.equal(World.weeklyConditions('snow', {}).recovery, -1);
  assert.equal(World.weeklyConditions('snow', { baths: 1 }).recovery, 0);
});

test('weather descriptions expose understandable, stable effect chips', () => {
  const mud = World.describeWeather('mud');
  assert.ok(mud.some((chip) => chip.group === 'light' && chip.kind === 'slip'));
  assert.ok(mud.some((chip) => chip.group === 'week' && chip.kind === 'training'));
  const wind = World.describeWeather('wind');
  assert.ok(wind.some((chip) => chip.kind === 'bow' && chip.value === 0.12));
});

test('weather slip reuses the top of an existing attack roll without altering clear combat', () => {
  const fighter = { classId: 'murmillo', strength: 7, technique: 4, defense: 4, agility: 3, reflexes: 4, luck: 3, intelligence: 4, endurance: 6, vitality: 6, maxHp: 46, weatherSlip: 0.2 };
  const enemy = { defense: 0, beast: false };
  const baseDamage = Core.playerDamage({ ...fighter, weatherSlip: 0 }, enemy, 'strike', 0);
  const clear = Core.resolvePlayerAttack({ ...fighter, weatherSlip: 0 }, enemy, 'strike', 0, 0.9);
  const wet = Core.resolvePlayerAttack(fighter, enemy, 'strike', 0, 0.9);
  assert.equal(clear.damage, baseDamage);
  assert.equal(clear.slipped, undefined);
  assert.equal(wet.slipped, true);
  assert.equal(wet.damage, Math.max(1, Math.floor(baseDamage / 2)));
  assert.equal(Core.weatherEvasionChance({ ...fighter, weatherEvasion: 0.1 }), Math.min(0.3, Core.evasionChance(fighter) + 0.1));
});
