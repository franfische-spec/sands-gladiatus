/*
 * Paired seeded comparison of a weather state against clear skies.
 * Thresholds are mean absolute school clear-rate delta <= 5 pp per mode
 * and no individual school delta greater than 15 pp.
 */
'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const World = require('../game-world.js');

const arg = (prefix, fallback) => {
  const value = process.argv.find((entry) => entry.startsWith(prefix));
  return value ? value.slice(prefix.length) : fallback;
};
const weather = arg('--weather=', '');
const runs = Math.max(100, Math.min(20000, Number(arg('--runs=', 1500)) || 1500));
const profile = arg('--profile=', 'trained');
const meanLimit = Math.max(0, Number(arg('--mean-limit=', 5)) || 5);
const schoolLimit = Math.max(0, Number(arg('--school-limit=', 15)) || 15);
if (!weather || !World.WEATHER[weather] || weather === 'clear') {
  throw new Error('Choose a non-clear weather from: ' + Object.keys(World.WEATHER).filter((id) => id !== 'clear').join(', '));
}

const auditScript = path.join(__dirname, 'combat-balance.cjs');
function runScenario(weatherId) {
  const output = execFileSync(process.execPath, [
    auditScript,
    `--runs=${runs}`,
    `--profile=${profile}`,
    `--weather=${weatherId}`,
    '--json'
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 8 * 1024 * 1024 });
  const report = JSON.parse(output.trim());
  if (report.weather !== weatherId || report.runsPerSchool !== runs || report.profile !== profile) {
    throw new Error('Unexpected audit report metadata for ' + weatherId);
  }
  return report;
}

const baseline = runScenario('clear');
const comparison = runScenario(weather);
const failures = [];
const modes = [];

for (const modeId of Object.keys(baseline.modes)) {
  const baselineSchools = baseline.modes[modeId];
  const weatherSchools = comparison.modes[modeId];
  const schools = Object.keys(baselineSchools);
  const deltas = schools.map((school) => ({
    school,
    baseline: baselineSchools[school].clearRate * 100,
    weather: weatherSchools[school].clearRate * 100,
    delta: (weatherSchools[school].clearRate - baselineSchools[school].clearRate) * 100
  }));
  const meanSigned = deltas.reduce((sum, item) => sum + item.delta, 0) / Math.max(1, deltas.length);
  const meanAbsolute = deltas.reduce((sum, item) => sum + Math.abs(item.delta), 0) / Math.max(1, deltas.length);
  const worst = deltas.reduce((current, item) => Math.abs(item.delta) > Math.abs(current.delta) ? item : current, deltas[0]);
  const mode = { mode: modeId, meanSignedPp: meanSigned, meanAbsolutePp: meanAbsolute, worstSchool: worst.school, worstDeltaPp: worst.delta };
  modes.push(mode);
  if (meanAbsolute > meanLimit || Math.abs(worst.delta) > schoolLimit) {
    failures.push(mode);
  }
}

console.log(`Weather balance audit · ${weather} vs clear · ${profile} profile · ${runs.toLocaleString('en-US')} seeded runs per school/mode`);
for (const mode of modes) {
  console.log(
    `${mode.mode.padEnd(9)} mean signed ${mode.meanSignedPp >= 0 ? '+' : ''}${mode.meanSignedPp.toFixed(2)} pp · mean |delta| ${mode.meanAbsolutePp.toFixed(2)} pp · worst ${mode.worstSchool} ${mode.worstDeltaPp >= 0 ? '+' : ''}${mode.worstDeltaPp.toFixed(2)} pp`
  );
}
console.log(`Acceptance: mean absolute delta ≤ ${meanLimit} pp and worst school delta ≤ ${schoolLimit} pp in every mode.`);
if (failures.length) {
  console.error('Weather balance thresholds were not met. Inspect the school/mode matchup data before changing the modifiers.');
  process.exitCode = 1;
} else {
  console.log('Weather balance thresholds met.');
}
