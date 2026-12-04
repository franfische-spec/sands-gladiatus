const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const Simulation = require('../scripts/progression-simulation.cjs');

test('baseline matrix covers every required horizon, pupil count and facility cohort', () => {
  const rows = Simulation.runMatrix();
  assert.equal(rows.length, 18);
  assert.deepEqual([...new Set(rows.map((row) => row.weeks))], [52, 104, 260]);
  assert.deepEqual([...new Set(rows.map((row) => row.rosterSize))], [2, 6, 12]);
  assert.deepEqual([...new Set(rows.map((row) => row.facility))], ['starting', 'maxed']);
});

test('advanced matrix covers both Doctore policies and school-match conditions', () => {
  const rows = Simulation.runAdvancedMatrix();
  assert.equal(rows.length, 72);
  assert.deepEqual([...new Set(rows.map((row) => row.policy))], ['training_specialist', 'combat_specialist']);
  assert.deepEqual([...new Set(rows.map((row) => row.schoolMatch))], ['same_school', 'mixed_school']);
  assert.deepEqual([...new Set(rows.map((row) => row.weeks))], [52, 104, 260]);
});

test('baseline simulator uses live core XP rules rather than duplicated tuning constants', () => {
  const starting = Simulation.snapshot(52, 2, Simulation.FACILITIES[0]);
  const maxed = Simulation.snapshot(52, 2, Simulation.FACILITIES[1]);
  assert.equal(starting.dailyFighterXp, Core.dailyExperience({ trainingYard: 0, doctore: 0 }));
  assert.equal(maxed.dailyFighterXp, Core.dailyExperience({ trainingYard: 3, doctore: 3 }));
  assert.equal(starting.doctore.dailyXp, Core.doctoreDailyExperience(2));
  assert.equal(Simulation.snapshot(52, 12, Simulation.FACILITIES[0]).doctore.dailyXp, Core.doctoreDailyExperience(12));
});

test('Doctore growth reflects pupil scaling and the 11-pupil cap', () => {
  const small = Simulation.snapshot(52, 2, Simulation.FACILITIES[0]);
  const medium = Simulation.snapshot(52, 6, Simulation.FACILITIES[0]);
  const full = Simulation.snapshot(52, 12, Simulation.FACILITIES[0]);
  assert.equal(small.doctore.xpPerWeek, 14);
  assert.equal(medium.doctore.xpPerWeek, 21);
  assert.equal(full.doctore.xpPerWeek, 28);
  assert.equal(full.doctore.weeksTo18SkillPoints, 65);
});

test('facility investment uses the real upgrade price lists and XP yield', () => {
  const result = Simulation.facilityInvestment(Simulation.FACILITIES[1], 6, 52);
  assert.equal(result.trainingYardCost, 305);
  assert.equal(result.doctoreQuartersCost, 500);
  assert.equal(result.totalCost, 805);
  assert.equal(result.dailyGainPerPupil, 18);
  assert.equal(Simulation.facilityInvestment(Simulation.FACILITIES[0], 6, 52).totalCost, 0);
});

test('training-specialist policy spends Doctore points through real prerequisites and increases pupil XP', () => {
  const baseline = Simulation.simulatePolicy(52, 6, Simulation.FACILITIES[0], Simulation.DOCTORE_POLICIES[0], 'same_school');
  const mixed = Simulation.simulatePolicy(52, 6, Simulation.FACILITIES[0], Simulation.DOCTORE_POLICIES[0], 'mixed_school');
  assert.equal(baseline.doctore.skills.patientTeacher, 3);
  assert.equal(baseline.doctore.skills.schoolmaster, 3);
  assert.equal(baseline.doctore.effects.experience, 12);
  assert.equal(mixed.doctore.effects.experience, 6);
  assert.ok(baseline.fighter.totalXp > mixed.fighter.totalXp);
});

test('combat-specialist policy invests in combat channels without inventing training XP', () => {
  const result = Simulation.simulatePolicy(52, 6, Simulation.FACILITIES[0], Simulation.DOCTORE_POLICIES[1], 'same_school');
  assert.equal(result.doctore.skills.drillmaster, 3);
  assert.equal(result.doctore.skills.tacticalLessons, 3);
  assert.equal(result.doctore.skills.conditioning, 3);
  assert.equal(result.doctore.effects.techniqueDamage, 3);
  assert.equal(result.doctore.effects.recovery, 6);
  assert.equal(result.doctore.effects.experience, 0);
});

test('Schoolmaster only accelerates matching-school pupils and mastery timing uses earned ranks', () => {
  const policy = Simulation.DOCTORE_POLICIES[0];
  const sameSchool = Simulation.simulatePolicy(52, 6, Simulation.FACILITIES[0], policy, 'same_school');
  const mixedSchool = Simulation.simulatePolicy(52, 6, Simulation.FACILITIES[0], policy, 'mixed_school');
  assert.ok(sameSchool.fighter.totalXp > mixedSchool.fighter.totalXp);
  assert.ok(sameSchool.fighter.weeksToSchoolMasteryLevel10 <= mixedSchool.fighter.weeksToSchoolMasteryLevel10);
  assert.equal(sameSchool.fighter.dailyXpAtEnd, 20);
  assert.equal(mixedSchool.fighter.dailyXpAtEnd, 14);
});

test('mastered Doctore transfers foreign-school knowledge after 21 daily mentorship ticks', () => {
  const result = Simulation.simulatePolicy(52, 6, Simulation.FACILITIES[0], Simulation.DOCTORE_POLICIES[0], 'mixed_school');
  assert.equal(result.mentorship.transferDay, 21);
  assert.equal(result.mentorship.pupilsTransferred, 6);
});

test('fighter mastery and Lanista/Doctore point thresholds remain deterministic', () => {
  const starting = Simulation.snapshot(52, 6, Simulation.FACILITIES[0]);
  const maxed = Simulation.snapshot(52, 6, Simulation.FACILITIES[1]);
  assert.equal(starting.fighter.weeksToSchoolMasteryLevel10, 17);
  assert.equal(maxed.fighter.weeksToSchoolMasteryLevel10, 5);
  assert.equal(starting.lanista.skillPoints, 11);
  assert.equal(starting.doctore.skillPoints, 10);
  assert.equal(Simulation.weeksToReach(0, 100), null);
});
