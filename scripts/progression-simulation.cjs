#!/usr/bin/env node
'use strict';

const Core = require('../game-core.js');

const HORIZONS = [52, 104, 260];
const ROSTERS = [2, 6, 12]; // active pupils; the instructor is not counted
const FACILITIES = [
  { id: 'starting', label: 'Starting facilities', upgrades: { trainingYard: 0, doctore: 0 } },
  { id: 'maxed', label: 'Maximum training facilities', upgrades: { trainingYard: 3, doctore: 3 } }
];
const DOCTORE_POLICIES = [
  {
    id: 'training_specialist',
    label: 'Training specialist',
    priority: ['patientTeacher', 'schoolmaster'],
    description: 'Invest in Patient Teacher first, then Schoolmaster.'
  },
  {
    id: 'combat_specialist',
    label: 'Combat specialist',
    priority: ['drillmaster', 'tacticalLessons', 'conditioning'],
    description: 'Invest in Drillmaster, Tactical Lessons, then Conditioning.'
  }
];

function weeksToReach(xpPerWeek, targetXp) {
  if (targetXp <= 0) return 0;
  if (xpPerWeek <= 0) return null;
  return Math.ceil(targetXp / xpPerWeek);
}

function snapshot(weeks, rosterSize, facility) {
  const dailyFighterXp = Core.dailyExperience(facility.upgrades);
  const fighterXp = dailyFighterXp * 7 * weeks;
  const doctoreDailyXp = Core.doctoreDailyExperience(rosterSize);
  const doctoreWeeklyXp = doctoreDailyXp * 7;
  const doctoreXp = doctoreWeeklyXp * weeks;
  const lanistaXp = 21 * weeks;
  const levelAt = (xp) => 1 + Math.floor(xp / 100);
  const pointsAt = (xp) => Math.floor(xp / 100);

  return {
    weeks,
    rosterSize,
    facility: facility.id,
    dailyFighterXp,
    fighter: {
      xpPerWeek: dailyFighterXp * 7,
      level: levelAt(fighterXp),
      skillPointsEarned: pointsAt(fighterXp),
      weeksToLevel2: weeksToReach(dailyFighterXp * 7, 100),
      weeksToLevel4: weeksToReach(dailyFighterXp * 7, 300),
      weeksToLevel6: weeksToReach(dailyFighterXp * 7, 500),
      weeksToSchoolMasteryLevel10: weeksToReach(dailyFighterXp * 7, 900)
    },
    lanista: {
      xp: lanistaXp,
      level: levelAt(lanistaXp),
      skillPoints: 1 + pointsAt(lanistaXp),
      weeksTo18TotalPoints: weeksToReach(21, 1700)
    },
    doctore: {
      dailyXp: doctoreDailyXp,
      xpPerWeek: doctoreWeeklyXp,
      xp: doctoreXp,
      level: levelAt(doctoreXp),
      skillPoints: pointsAt(doctoreXp),
      weeksTo18SkillPoints: weeksToReach(doctoreWeeklyXp, 1800)
    }
  };
}

function facilityInvestment(facility, pupils, weeks) {
  const trainingCosts = Core.UPGRADES.trainingYard.costs;
  const doctoreCosts = Core.UPGRADES.doctore.costs;
  const trainingYardCost = facility.id === 'maxed' ? trainingCosts.reduce((sum, value) => sum + value, 0) : 0;
  const doctoreQuartersCost = facility.id === 'maxed' ? doctoreCosts.reduce((sum, value) => sum + value, 0) : 0;
  const totalCost = trainingYardCost + doctoreQuartersCost;
  const startingDaily = Core.dailyExperience(FACILITIES[0].upgrades);
  const dailyGainPerPupil = Core.dailyExperience(facility.upgrades) - startingDaily;
  const extraXp = dailyGainPerPupil * pupils * weeks * 7;
  return {
    trainingYardCost,
    doctoreQuartersCost,
    totalCost,
    dailyGainPerPupil,
    totalExtraXp: extraXp,
    denariiPer1000ExtraXp: extraXp > 0 ? Math.round((totalCost / extraXp) * 100000) / 100 : null
  };
}

function spendDoctoreSkillPoint(skills, priority) {
  for (const skillId of priority) {
    const definition = Core.DOCTORE_SKILLS.find((entry) => entry.id === skillId);
    if (!definition || (skills[skillId] || 0) >= definition.maxRank) continue;
    if (!Core.doctoreSkillUnlock(skillId, skills).available) continue;
    skills[skillId] = (skills[skillId] || 0) + 1;
    return skillId;
  }
  return null;
}

function simulatePolicy(weeks, pupils, facility, policy, schoolMatch = 'same_school') {
  const totalDays = weeks * 7;
  const skills = {};
  const priority = policy.priority;
  const baseDailyXp = Core.dailyExperience(facility.upgrades);
  const dailyDoctoreXp = Core.doctoreDailyExperience(pupils);
  const teacherClass = 'murmillo';
  const pupilClass = schoolMatch === 'same_school' ? teacherClass : 'retiarius';
  const teacher = { id: 'sim-doctore', name: 'Simulated Doctore', classId: teacherClass, level: 10 };
  const masteredSchools = [teacherClass];
  const pupilsMentorship = Array.from({ length: pupils }, (_, index) => ({
    id: 'sim-pupil-' + index,
    classId: pupilClass,
    taughtSchools: [],
    mentorship: null
  }));
  let fighterXp = 0;
  let doctoreXp = 0;
  let lanistaXp = 0;
  let skillPointsEarned = 0;
  let skillPointsSpent = 0;
  const skillRanksAtMilestones = {};
  let mentorshipTransferDay = null;
  let weeksToMastery = null;

  for (let day = 1; day <= totalDays; day += 1) {
    const lesson = Core.doctoreEffects(skills, teacherClass, pupilClass);
    const dailyPupilXp = Core.dailyTrainingExperience(
      { personality: { discipline: 50, ambition: 50 } },
      baseDailyXp + lesson.experience
    );
    fighterXp += dailyPupilXp;
    if (weeksToMastery === null && fighterXp >= 900) weeksToMastery = Math.ceil(day / 7);
    lanistaXp += 3;

    // In the live loop, Doctore XP is awarded after pupil training; new ranks affect tomorrow.
    doctoreXp += dailyDoctoreXp;
    while (doctoreXp >= 100) {
      doctoreXp -= 100;
      skillPointsEarned += 1;
      const spent = spendDoctoreSkillPoint(skills, priority);
      if (spent) skillPointsSpent += 1;
    }

    for (const pupil of pupilsMentorship) {
      const progress = Core.advanceMentorship(
        pupil.mentorship,
        teacher,
        pupil,
        day,
        masteredSchools
      );
      if (progress) {
        pupil.mentorship = progress.mentorship;
        if (progress.transferGranted && mentorshipTransferDay === null) mentorshipTransferDay = day;
        if (progress.transferGranted) pupil.taughtSchools.push(teacherClass);
      }
    }

    if ([52, 104, 260].includes(Math.ceil(day / 7)) && day % 7 === 0) {
      skillRanksAtMilestones[Math.ceil(day / 7)] = { ...skills };
    }
  }

  const finalLesson = Core.doctoreEffects(skills, teacherClass, pupilClass);
  const transferCount = pupilsMentorship.filter((pupil) => pupil.taughtSchools.includes(teacherClass)).length;
  const levelAt = (xp) => 1 + Math.floor(xp / 100);
  return {
    weeks,
    pupils,
    facility: facility.id,
    policy: policy.id,
    schoolMatch,
    fighter: {
      dailyXpAtEnd: Core.dailyTrainingExperience({ personality: { discipline: 50, ambition: 50 } }, baseDailyXp + finalLesson.experience),
      totalXp: fighterXp,
      level: levelAt(fighterXp),
      skillPointsEarned: Math.floor(fighterXp / 100),
      weeksToSchoolMasteryLevel10: weeksToMastery
    },
    doctore: {
      dailyXp: dailyDoctoreXp,
      totalXp: skillPointsEarned * 100 + doctoreXp,
      level: 1 + skillPointsEarned,
      xpPerWeek: dailyDoctoreXp * 7,
      skillPointsEarned,
      skillPointsSpent,
      unspentSkillPoints: skillPointsEarned - skillPointsSpent,
      skills,
      effects: finalLesson,
      skillRanksAtMilestones
    },
    lanista: {
      totalXp: lanistaXp,
      level: levelAt(lanistaXp),
      skillPoints: 1 + Math.floor(lanistaXp / 100)
    },
    mentorship: {
      teacherSchoolMastered: true,
      transferDay: mentorshipTransferDay,
      pupilsTransferred: transferCount,
      daysRequired: 21
    },
    investment: facilityInvestment(facility, pupils, weeks)
  };
}

function runMatrix() {
  return HORIZONS.flatMap((weeks) =>
    ROSTERS.flatMap((rosterSize) =>
      FACILITIES.map((facility) => snapshot(weeks, rosterSize, facility))
    )
  );
}

function runAdvancedMatrix() {
  return HORIZONS.flatMap((weeks) =>
    ROSTERS.flatMap((pupils) =>
      FACILITIES.flatMap((facility) =>
        DOCTORE_POLICIES.flatMap((policy) =>
          ['same_school', 'mixed_school'].map((schoolMatch) =>
            simulatePolicy(weeks, pupils, facility, policy, schoolMatch)
          )
        )
      )
    )
  );
}

const HOUSEHOLD_SCENARIOS = [
  { id: 'bare', upgrades: { granary: 0, kitchen: 0, barracks: 0, trainingYard: 0, doctore: 0 } },
  { id: 'ration', upgrades: { granary: 2, kitchen: 3, barracks: 0, trainingYard: 0, doctore: 0 } },
  { id: 'full', upgrades: { granary: 2, kitchen: 3, barracks: 3, trainingYard: 3, doctore: 3 } }
];

function upgradeInvestment(upgrades) {
  return Object.entries(upgrades).reduce((total, [id, level]) => {
    const definition = Core.UPGRADES[id];
    return total + (definition ? definition.costs.slice(0, Math.max(0, Math.min(definition.maxLevel, level))).reduce((sum, cost) => sum + cost, 0) : 0);
  }, 0);
}

function simulateHousehold({ weeks, rosterSize, upgrades, lanistaSkills = {}, startingFood = 100, familyUpkeep = 0, startingMorale = 100, injuryDays = 0, dailyTrainingXp = null }) {
  const capacity = Core.maxRosterCapacity(upgrades);
  const dailyConsumption = Core.dailyGrain(rosterSize, upgrades, lanistaSkills) + familyUpkeep;
  const dailyProduction = Core.dailyKitchenProvision(upgrades);
  const netFoodPerDay = dailyProduction - dailyConsumption;
  const baselineDailyNetFood = -Core.dailyGrain(rosterSize, {}, lanistaSkills) - familyUpkeep;
  const dailyFoodSavedVsBare = netFoodPerDay - baselineDailyNetFood;
  const marketGrain = Core.MARKET_ITEMS.grain;
  const marketGrainCost = Core.marketCost(marketGrain.cost, {}, 'rome', {});
  const marketGrainPortionCost = marketGrainCost / marketGrain.stock;
  const dailyDenariiSaved = Math.max(0, dailyFoodSavedVsBare * marketGrainPortionCost);
  const foodInfrastructureInvestment = upgradeInvestment({ granary: upgrades.granary || 0, kitchen: upgrades.kitchen || 0 });
  const foodInfrastructurePaybackDays = dailyDenariiSaved > 0 ? Math.ceil(foodInfrastructureInvestment / dailyDenariiSaved) : null;
  const totalDays = weeks * 7;
  const foodAfterCampaign = startingFood + netFoodPerDay * totalDays;
  const daysUntilFoodRunsOut = netFoodPerDay >= 0 ? null : Math.floor(startingFood / -netFoodPerDay);
  const foodShortageDays = daysUntilFoodRunsOut === null ? 0 : Math.max(0, totalDays - daysUntilFoodRunsOut);
  const moraleAfterShortages = Math.max(0, Math.min(100, startingMorale) - foodShortageDays * 12);
  const safeStartingMorale = Math.max(0, Math.min(100, startingMorale));
  const lowMoraleThresholdDays = Math.floor(Math.max(0, safeStartingMorale - 25) / 12);
  const lowMoraleDays = Math.max(0, foodShortageDays - lowMoraleThresholdDays);
  const injuryDaysAfterTreatment = Core.remainingInjuryDays(injuryDays, upgrades);
  return {
    weeks, rosterSize, capacity, capacityValid: rosterSize <= capacity,
    dailyConsumption, dailyProduction, netFoodPerDay, startingFood,
    dailyFoodSavedVsBare, marketGrainCost, marketGrainStock: marketGrain.stock,
    dailyDenariiSaved, foodInfrastructureInvestment, foodInfrastructurePaybackDays,
    foodAfterCampaign, daysUntilFoodRunsOut, foodShortageDays,
    moraleAfterShortages, lowMoraleDays, denariiLostToLowMorale: lowMoraleDays * 3,
    investment: upgradeInvestment(upgrades),
    injury: {
      initialDays: injuryDays,
      daysAfterMedicusTreatment: injuryDaysAfterTreatment,
      xpLost: dailyTrainingXp === null ? null : dailyTrainingXp * injuryDaysAfterTreatment
    }
  };
}

function runHouseholdMatrix() {
  return [52, 104, 260].flatMap((weeks) =>
    [2, 6, 8, 10, 12].flatMap((rosterSize) =>
      HOUSEHOLD_SCENARIOS.map((scenario) => ({
        scenario: scenario.id,
        ...simulateHousehold({
          weeks, rosterSize, upgrades: scenario.upgrades, startingFood: 100,
          injuryDays: 10, dailyTrainingXp: Core.dailyExperience(scenario.upgrades)
        })
      }))
    )
  );
}

if (require.main === module) {
  process.stdout.write(JSON.stringify({
    assumptions: {
      cadence: 'Seven deterministic daily ticks per campaign week',
      fighterTraining: 'Live Core.dailyExperience and Core.dailyTrainingExperience; neutral personality, no bond, weather, event or downtime modifiers',
      doctore: 'Live Core.doctoreDailyExperience using active pupil count; instructor excluded; no retired-instructor bonus',
      doctorePolicies: 'Skill points are spent as soon as earned using prerequisite-aware live Doctore unlock rules',
      mentorship: 'A level-10, mastered Murmillo instructor teaches foreign-school pupils continuously; knowledge transfer is modelled using the live 21-day mentorship helper',
      facilityCosts: 'Full training yard and Doctore quarters upgrade costs are summed from Core.UPGRADES; no market inflation or discounts',
      lanista: '21 XP per week from the existing 3 XP daily award',
      baselineMatrixExclusions: 'Combat rewards, manual drills, recruitment, deaths, resource income, fighter skill purchases, combat outcome and equipment are excluded from XP-only matrices; householdEconomyMatrix separately models food upkeep, shortage morale and low-morale denarii penalties'
    },
    baselineMatrix: runMatrix(),
    policyMatrix: runAdvancedMatrix(),
    householdEconomyMatrix: runHouseholdMatrix()
  }, null, 2) + '\n');
}

module.exports = {
  HORIZONS, ROSTERS, FACILITIES, DOCTORE_POLICIES,
  weeksToReach, snapshot, facilityInvestment, simulatePolicy,
  runMatrix, runAdvancedMatrix, HOUSEHOLD_SCENARIOS, upgradeInvestment, simulateHousehold, runHouseholdMatrix
};
