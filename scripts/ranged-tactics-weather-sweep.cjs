'use strict';

/*
 * Paired seeded sweep for ranged spacing tactics and wind-only bow drift.
 * No balance values are changed by this script; it compares alternate inputs
 * using the same school, mode, seed range, profile and loadout.
 */
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const arg = (prefix, fallback) => {
  const item = process.argv.find((entry) => entry.startsWith(prefix));
  return item ? item.slice(prefix.length) : fallback;
};
const runs = Math.max(100, Math.min(20000, Number(arg('--runs=', 1500)) || 1500));
const profile = arg('--profile=', 'trained');
const drifts = [0.22, 0.18, 0.15, 0.12];
const schools = ['sagittarius', 'ballistarius'];
const modes = ['trial', 'circuit', 'beasts'];
const auditScript = path.join(__dirname, 'combat-balance.cjs');

function runAudit({ weather, rangedSpacing, windBowDrift }) {
  const args = [
    auditScript,
    `--runs=${runs}`,
    `--profile=${profile}`,
    '--loadout=starter',
    `--weather=${weather}`,
    `--schools=${schools.join(',')}`,
    `--ranged-spacing=${rangedSpacing}`,
    '--json'
  ];
  if (windBowDrift !== undefined) args.push(`--wind-bow-drift=${windBowDrift}`);
  const output = execFileSync(process.execPath, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    maxBuffer: 8 * 1024 * 1024
  });
  const report = JSON.parse(output.trim());
  if (report.weather !== weather || report.runsPerSchool !== runs
      || report.profile !== profile || report.rangedSpacing !== rangedSpacing
      || JSON.stringify(report.schoolIds) !== JSON.stringify(schools)) {
    throw new Error('Unexpected audit metadata: ' + JSON.stringify({
      weather: report.weather, runs: report.runsPerSchool, profile: report.profile,
      rangedSpacing: report.rangedSpacing, schools: report.schoolIds
    }));
  }
  return report;
}

const policies = [];
for (const rangedSpacing of [false, true]) {
  const clear = runAudit({ weather: 'clear', rangedSpacing });
  const driftRows = [];
  for (const windBowDrift of drifts) {
    const wind = runAudit({ weather: 'wind', rangedSpacing, windBowDrift });
    for (const mode of modes) {
      for (const school of schools) {
        const base = clear.modes[mode][school];
        const windy = wind.modes[mode][school];
        driftRows.push({
          drift: windBowDrift,
          mode,
          school,
          clearRateClear: base.clearRate,
          clearRateWind: windy.clearRate,
          clearRateDeltaPp: Number(((windy.clearRate - base.clearRate) * 100).toFixed(2)),
          averageHpClear: base.averageHp,
          averageHpWind: windy.averageHp,
          damageTakenClear: base.damage.takenPerRun,
          damageTakenWind: windy.damage.takenPerRun,
          shotsPerRun: windy.actionCountsPerRun.shoot,
          reloadsPerRun: windy.actionCountsPerRun.reload,
          retreatsPerRun: windy.actionCountsPerRun.retreat
        });
      }
    }
  }
  policies.push({ rangedSpacing, rows: driftRows });
}

const result = {
  schemaVersion: 1,
  purpose: 'same-seed wind bow-drift and solo ranged-spacing isolation',
  profile,
  runsPerSchool: runs,
  seedRange: { first: 1, last: runs },
  loadout: 'starter',
  schools,
  modes,
  windBowDrifts: drifts,
  policies
};
console.log(JSON.stringify(result, null, 2));
