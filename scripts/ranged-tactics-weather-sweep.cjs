'use strict';

/*
 * Paired seeded sweep for solo ranged spacing, wind bow drift and wind crossbow
 * drift. No production values are changed; only the audit input copy is varied.
 */
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const arg = (prefix, fallback) => {
  const item = process.argv.find((entry) => entry.startsWith(prefix));
  return item ? item.slice(prefix.length) : fallback;
};
const runs = Math.max(100, Math.min(20000, Number(arg('--runs=', 1500)) || 1500));
const profile = arg('--profile=', 'trained');
const bowDrifts = [0.22, 0.18, 0.15, 0.12, 0.10, 0.08];
const crossbowDrifts = [0.08, 0.06, 0.04, 0.02];
const schools = ['sagittarius', 'ballistarius'];
const modes = ['trial', 'circuit', 'beasts'];
const auditScript = path.join(__dirname, 'combat-balance.cjs');

function runAudit({ weather, rangedSpacing, windBowDrift, windCrossbowDrift }) {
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
  if (windCrossbowDrift !== undefined) args.push(`--wind-crossbow-drift=${windCrossbowDrift}`);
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
  if (weather === 'wind') {
    const expectedBow = windBowDrift === undefined ? 0.22 : windBowDrift;
    const expectedCrossbow = windCrossbowDrift === undefined ? 0.08 : windCrossbowDrift;
    if (report.windBowDrift !== expectedBow || report.windCrossbowDrift !== expectedCrossbow) {
      throw new Error('Wind drift override was not applied as requested');
    }
  }
  return report;
}

function summarizeRows(clear, windy, weapon, drift) {
  const rows = [];
  for (const mode of modes) {
    for (const school of schools) {
      const base = clear.modes[mode][school];
      const current = windy.modes[mode][school];
      rows.push({
        mode,
        school,
        drift,
        clearRateClear: base.clearRate,
        clearRateWind: current.clearRate,
        clearRateDeltaPp: Number(((current.clearRate - base.clearRate) * 100).toFixed(2)),
        averageHpClear: base.averageHp,
        averageHpWind: current.averageHp,
        damageTakenClear: base.damage.takenPerRun,
        damageTakenWind: current.damage.takenPerRun,
        shotsPerRun: current.actionCountsPerRun.shoot,
        reloadsPerRun: current.actionCountsPerRun.reload,
        retreatsPerRun: current.actionCountsPerRun.retreat
      });
    }
  }
  return rows.map((row) => ({ weapon, ...row }));
}

const policies = [];
for (const rangedSpacing of [false, true]) {
  const clear = runAudit({ weather: 'clear', rangedSpacing });
  const windBowRows = [];
  for (const drift of bowDrifts) {
    const wind = runAudit({ weather: 'wind', rangedSpacing, windBowDrift: drift });
    windBowRows.push(...summarizeRows(clear, wind, 'bow', drift));
  }
  const windCrossbowRows = [];
  for (const drift of crossbowDrifts) {
    const wind = runAudit({ weather: 'wind', rangedSpacing, windCrossbowDrift: drift });
    windCrossbowRows.push(...summarizeRows(clear, wind, 'crossbow', drift));
  }
  policies.push({ rangedSpacing, windBowRows, windCrossbowRows });
}

const result = {
  schemaVersion: 2,
  purpose: 'same-seed isolation of solo ranged spacing, bow drift and crossbow drift',
  profile,
  runsPerSchool: runs,
  seedRange: { first: 1, last: runs },
  loadout: 'starter',
  schools,
  modes,
  windBowDrifts: bowDrifts,
  windCrossbowDrifts: crossbowDrifts,
  policies
};
console.log(JSON.stringify(result, null, 2));
