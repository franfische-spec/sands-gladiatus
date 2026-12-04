'use strict';

/*
 * Same-seed sidearm access comparison for solo ranged schools.
 * The enabled arm equips only the legal secondary sidearm already supported
 * by each school; ammunition and the ranged main weapon remain unchanged.
 */
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const arg = (prefix, fallback) => {
  const item = process.argv.find((entry) => entry.startsWith(prefix));
  return item ? item.slice(prefix.length) : fallback;
};
const runs = Math.max(100, Math.min(10000, Number(arg('--runs=', 500)) || 500));
const profile = arg('--profile=', 'baseline');
const weatherStates = ['clear', 'heat', 'wind'];
const schools = ['sagittarius', 'ballistarius'];
const modes = ['trial', 'circuit', 'beasts'];
const auditScript = path.join(__dirname, 'combat-balance.cjs');

function runAudit({ weather, sidearmsEnabled }) {
  const args = [
    auditScript,
    `--runs=${runs}`,
    `--profile=${profile}`,
    '--loadout=starter',
    `--weather=${weather}`,
    `--schools=${schools.join(',')}`,
    `--sidearms=${sidearmsEnabled}`,
    '--json'
  ];
  const output = execFileSync(process.execPath, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    maxBuffer: 8 * 1024 * 1024
  });
  const report = JSON.parse(output.trim());
  if (report.weather !== weather || report.runsPerSchool !== runs
      || report.profile !== profile || report.sidearmsEnabled !== sidearmsEnabled
      || JSON.stringify(report.schoolIds) !== JSON.stringify(schools)) {
    throw new Error('Unexpected sidearm audit metadata: ' + JSON.stringify({
      weather: report.weather, runs: report.runsPerSchool,
      profile: report.profile, sidearmsEnabled: report.sidearmsEnabled,
      schools: report.schoolIds
    }));
  }
  return report;
}

const comparisons = [];
for (const weather of weatherStates) {
  const withoutSidearms = runAudit({ weather, sidearmsEnabled: false });
  const withSidearms = runAudit({ weather, sidearmsEnabled: true });
  const rows = [];
  for (const mode of modes) {
    for (const school of schools) {
      const before = withoutSidearms.modes[mode][school];
      const after = withSidearms.modes[mode][school];
      rows.push({
        mode,
        school,
        mainWeapon: withSidearms.schoolLoadouts[school].id,
        sidearm: withSidearms.schoolLoadouts[school].offhandId,
        clearRateWithoutSidearm: before.clearRate,
        clearRateWithSidearm: after.clearRate,
        clearRateDeltaPp: Number(((after.clearRate - before.clearRate) * 100).toFixed(2)),
        averageHpWithoutSidearm: before.averageHp,
        averageHpWithSidearm: after.averageHp,
        damageTakenWithoutSidearm: before.damage.takenPerRun,
        damageTakenWithSidearm: after.damage.takenPerRun,
        shotsWithoutSidearm: before.actionCountsPerRun.shoot,
        shotsWithSidearm: after.actionCountsPerRun.shoot,
        reloadsWithSidearm: after.actionCountsPerRun.reload,
        sidearmActionsPerRun: after.actionCountsPerRun.sidearm,
        closeStrikesPerRun: after.actionCountsPerRun.strike,
        techniquesPerRun: after.actionCountsPerRun.technique
      });
    }
  }
  comparisons.push({ weather, rows });
}

console.log(JSON.stringify({
  schemaVersion: 1,
  purpose: 'same-seed comparison of legal secondary sidearm access in solo ranged bouts',
  profile,
  runsPerSchool: runs,
  seedRange: { first: 1, last: runs },
  loadout: 'starter',
  schools,
  weatherStates,
  comparisons
}, null, 2));
