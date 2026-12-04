'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

test('sidearm access comparison preserves the ranged main weapon and uses legal secondaries', () => {
  const script = path.join(__dirname, '..', 'scripts', 'solo-sidearm-comparison.cjs');
  const result = spawnSync(process.execPath, [script, '--runs=100', '--profile=baseline'], {
    encoding: 'utf8',
    timeout: 120000
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(result.stderr, '');
  const report = JSON.parse(result.stdout.trim());
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.runsPerSchool, 100);
  assert.deepEqual(report.seedRange, { first: 1, last: 100 });
  assert.deepEqual(report.weatherStates, ['clear', 'heat', 'wind']);
  assert.equal(report.comparisons.length, 3);
  for (const comparison of report.comparisons) {
    assert.equal(comparison.rows.length, 6);
    const archer = comparison.rows.find((row) => row.school === 'sagittarius');
    const crossbowman = comparison.rows.find((row) => row.school === 'ballistarius');
    assert.equal(archer.mainWeapon, 'recurvedBow');
    assert.equal(archer.sidearm, 'shortSword');
    assert.equal(crossbowman.mainWeapon, 'crossbow');
    assert.equal(crossbowman.sidearm, 'parryingDagger');
    for (const row of comparison.rows) {
      assert.ok(row.sidearmActionsPerRun >= 0);
      assert.ok(row.shotsWithSidearm >= 0);
      assert.ok(row.closeStrikesPerRun >= 0);
    }
  }
});
