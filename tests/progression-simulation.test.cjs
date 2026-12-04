const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const Simulation = require('../scripts/progression-simulation.cjs');

test('progression matrix covers every required horizon, roster and facility cohort', () => {
  const rows = Simulation.runMatrix();
  assert.equal(rows.length, 18);
  assert.deepEqual([...new Set(rows.map((row) => row.weeks))], [52, 104, 260]);
  assert.deepEqual([...new Set(rows.map((row) => row.rosterSize))], [2, 6, 12]);
  assert.deepEqual([...new Set(rows.map((row) => row.facility))], ['starting', 'maxed']);
});

test('simulator uses the live core XP rules rather than duplicated tuning constants', () => {
  const starting = Simulation.snapshot(52, 2, Simulation.FACILITIES[0]);
  const maxed = Simulation.snapshot(52, 2, Simulation.FACILITIES[1]);
  assert.equal(starting.fighter.dailyFighterXp, undefined);
  assert.equal(starting.dailyFighterXp, Core.dailyExperience({ trainingYard: 0, doctore: 0 }));
  assert.equal(maxed.dailyFighterXp, Core.dailyExperience({ trainingYard: 3, doctore: 3 }));
  assert.equal(starting.doctore.dailyXp, Core.doctoreDailyExperience(2));
  assert.equal(Simulation.snapshot(52, 12, Simulation.FACILITIES[0]).doctore.dailyXp, Core.doctoreDailyExperience(11));
});

test('Doctore growth reflects roster scaling and the 11-pupil cap', () => {
  const small = Simulation.snapshot(52, 2, Simulation.FACILITIES[0]);
  const medium = Simulation.snapshot(52, 6, Simulation.FACILITIES[0]);
  const full = Simulation.snapshot(52, 12, Simulation.FACILITIES[0]);
  assert.equal(small.doctore.xpPerWeek, 14);
  assert.equal(medium.doctore.xpPerWeek, 21);
  assert.equal(full.doctore.xpPerWeek, 28);
  assert.equal(full.doctore.weeksTo18SkillPoints, 65);
});

test('fighter mastery and Lanista/Doctore point thresholds are explicit and deterministic', () => {
  const starting = Simulation.snapshot(52, 6, Simulation.FACILITIES[0]);
  const maxed = Simulation.snapshot(52, 6, Simulation.FACILITIES[1]);
  assert.equal(starting.fighter.weeksToSchoolMasteryLevel10, 17);
  assert.equal(maxed.fighter.weeksToSchoolMasteryLevel10, 5);
  assert.equal(starting.lanista.skillPoints, 11);
  assert.equal(starting.doctore.skillPoints, 10);
  assert.equal(Simulation.weeksToReach(0, 100), null);
});
