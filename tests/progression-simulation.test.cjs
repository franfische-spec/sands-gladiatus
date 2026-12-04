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

test('household economy matrix covers 45 long-run roster and infrastructure cohorts', () => {
  const rows = Simulation.runHouseholdMatrix();
  assert.equal(rows.length, 45);
  assert.deepEqual([...new Set(rows.map((row) => row.weeks))], [52, 104, 260]);
  assert.deepEqual([...new Set(rows.map((row) => row.rosterSize))], [2, 6, 8, 10, 12]);
  assert.deepEqual([...new Set(rows.map((row) => row.scenario))], ['bare', 'ration', 'full']);
});

test('food upkeep scales with active roster and exposes bare-house depletion time', () => {
  const upgrades = Simulation.HOUSEHOLD_SCENARIOS[0].upgrades;
  const two = Simulation.simulateHousehold({ weeks: 52, rosterSize: 2, upgrades, startingFood: 100 });
  const six = Simulation.simulateHousehold({ weeks: 52, rosterSize: 6, upgrades, startingFood: 100 });
  assert.equal(two.dailyConsumption, 4);
  assert.equal(six.dailyConsumption, 12);
  assert.equal(two.daysUntilFoodRunsOut, 25);
  assert.equal(six.daysUntilFoodRunsOut, 8);
  assert.equal(six.foodShortageDays, 356);
  assert.equal(six.moraleAfterShortages, 0);
  assert.equal(six.lowMoraleDays, 350);
  assert.equal(six.denariiLostToLowMorale, 1050);
});

test('maximum granary and kitchen eliminate fighter ration costs and create a food surplus', () => {
  const upgrades = Simulation.HOUSEHOLD_SCENARIOS[1].upgrades;
  const result = Simulation.simulateHousehold({ weeks: 52, rosterSize: 6, upgrades, startingFood: 0 });
  assert.equal(result.dailyConsumption, 0);
  assert.equal(result.dailyProduction, 6);
  assert.equal(result.netFoodPerDay, 6);
  assert.equal(result.foodAfterCampaign, 2184);
});

test('barracks capacity and upgrade investment are derived from live core definitions', () => {
  const bare = Simulation.simulateHousehold({ weeks: 52, rosterSize: 12, upgrades: Simulation.HOUSEHOLD_SCENARIOS[0].upgrades });
  const fullUpgrades = Simulation.HOUSEHOLD_SCENARIOS[2].upgrades;
  const full = Simulation.simulateHousehold({ weeks: 52, rosterSize: 12, upgrades: fullUpgrades });
  const expectedInvestment = Object.entries(fullUpgrades).reduce((sum, [id, level]) =>
    sum + Core.UPGRADES[id].costs.slice(0, level).reduce((a, b) => a + b, 0), 0);
  assert.equal(bare.capacity, 6);
  assert.equal(bare.capacityValid, false);
  assert.equal(full.capacity, 12);
  assert.equal(full.capacityValid, true);
  assert.equal(full.investment, expectedInvestment);
});

test('food infrastructure payback uses the live Rome grain market offer and upgrade prices', () => {
  const upgrades = Simulation.HOUSEHOLD_SCENARIOS[1].upgrades;
  const result = Simulation.simulateHousehold({ weeks: 52, rosterSize: 6, upgrades, startingFood: 100 });
  const market = Core.MARKET_ITEMS.grain;
  const marketCost = Core.marketCost(market.cost, {}, 'rome', {});
  const expectedDailySaving = 18 * marketCost / market.stock;
  assert.equal(result.foodInfrastructureInvestment, 555);
  assert.equal(result.marketGrainCost, marketCost);
  assert.equal(result.marketGrainStock, market.stock);
  assert.equal(result.dailyFoodSavedVsBare, 18);
  assert.equal(result.dailyDenariiSaved, expectedDailySaving);
  assert.equal(result.foodInfrastructurePaybackDays, Math.ceil(555 / expectedDailySaving));
  const withFamilyUpkeep = Simulation.simulateHousehold({ weeks: 52, rosterSize: 6, upgrades, familyUpkeep: 3 });
  assert.equal(withFamilyUpkeep.dailyFoodSavedVsBare, 18);
});

test('Medicus treatment reduces injury downtime and estimated lost base training XP', () => {
  const untreated = Simulation.simulateHousehold({ weeks: 52, rosterSize: 6, upgrades: { medicus: 0 }, injuryDays: 10, dailyTrainingXp: 8 });
  const treated = Simulation.simulateHousehold({ weeks: 52, rosterSize: 6, upgrades: { medicus: 2 }, injuryDays: 10, dailyTrainingXp: 8 });
  assert.equal(untreated.injury.daysAfterMedicusTreatment, 9);
  assert.equal(untreated.injury.xpLost, 72);
  assert.equal(treated.injury.daysAfterMedicusTreatment, 8);
  assert.equal(treated.injury.xpLost, 64);
});
