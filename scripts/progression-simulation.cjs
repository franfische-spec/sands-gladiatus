#!/usr/bin/env node
'use strict';

const Core = require('../game-core.js');

const HORIZONS = [52, 104, 260];
const ROSTERS = [2, 6, 12];
const FACILITIES = [
  { id: 'starting', label: 'Starting facilities', upgrades: { trainingYard: 0, doctore: 0 } },
  { id: 'maxed', label: 'Maximum training facilities', upgrades: { trainingYard: 3, doctore: 3 } }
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
      weeksTo18EarnedPoints: weeksToReach(21, 1700)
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

function runMatrix() {
  return HORIZONS.flatMap((weeks) =>
    ROSTERS.flatMap((rosterSize) =>
      FACILITIES.map((facility) => snapshot(weeks, rosterSize, facility))
    )
  );
}

if (require.main === module) {
  process.stdout.write(JSON.stringify({
    assumptions: {
      cadence: 'Seven deterministic daily ticks per campaign week',
      fighterTraining: 'Core.dailyExperience only; neutral personality; no temporary/event bonuses',
      doctore: 'Core.doctoreDailyExperience; no skill-rank XP bonuses and no retired-instructor bonus',
      lanista: '21 XP per week from the existing 3 XP daily award',
      facilityScenarios: 'Starting levels (0/0) and fully upgraded training yard/doctore quarters (3/3)',
      exclusions: 'Combat rewards, mentorship transfers, events, downtime, deaths, recruitment, resource affordability and purchases are not simulated'
    },
    matrix: runMatrix()
  }, null, 2) + '\n');
}

module.exports = { HORIZONS, ROSTERS, FACILITIES, weeksToReach, snapshot, runMatrix };
