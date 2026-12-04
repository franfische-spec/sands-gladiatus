'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

test('wind drift and ranged spacing sweep isolates bow and crossbow effects on identical seeds', () => {
  const script = path.join(__dirname, '..', 'scripts', 'ranged-tactics-weather-sweep.cjs');
  const result = spawnSync(process.execPath, [script, '--runs=100', '--profile=baseline'], {
    encoding: 'utf8',
    timeout: 120000
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(result.stderr, '');
  const report = JSON.parse(result.stdout.trim());
  assert.equal(report.schemaVersion, 2);
  assert.equal(report.runsPerSchool, 100);
  assert.deepEqual(report.seedRange, { first: 1, last: 100 });
  assert.deepEqual(report.windBowDrifts, [0.22, 0.18, 0.15, 0.12, 0.10, 0.08]);
  assert.deepEqual(report.windCrossbowDrifts, [0.08, 0.06, 0.04, 0.02]);
  assert.deepEqual(report.schools, ['sagittarius', 'ballistarius']);
  assert.equal(report.policies.length, 2);

  for (const policy of report.policies) {
    assert.equal(policy.windBowRows.length, 36);
    assert.equal(policy.windCrossbowRows.length, 24);
    assert.equal(policy.windBowRows.filter((row) => row.school === 'sagittarius').length, 18);
    assert.equal(policy.windBowRows.filter((row) => row.school === 'ballistarius').length, 18);
    assert.equal(policy.windCrossbowRows.filter((row) => row.school === 'sagittarius').length, 12);
    assert.equal(policy.windCrossbowRows.filter((row) => row.school === 'ballistarius').length, 12);
  }

  const defaultPolicy = report.policies.find((policy) => policy.rangedSpacing === false);
  const spacingPolicy = report.policies.find((policy) => policy.rangedSpacing === true);
  assert.ok(defaultPolicy);
  assert.ok(spacingPolicy);
  assert.ok(spacingPolicy.windBowRows.some((row) => row.school === 'sagittarius' && row.retreatsPerRun > 0));
  assert.ok(spacingPolicy.windCrossbowRows.some((row) => row.school === 'ballistarius' && row.retreatsPerRun > 0));

  for (const policy of report.policies) {
    for (const mode of report.modes) {
      const bowRowsForCrossbow = policy.windBowRows.filter((row) => row.mode === mode && row.school === 'ballistarius');
      assert.equal(new Set(bowRowsForCrossbow.map((row) => row.clearRateDeltaPp)).size, 1,
        'changing bow drift must not alter crossbow results');
      const crossbowRowsForArcher = policy.windCrossbowRows.filter((row) => row.mode === mode && row.school === 'sagittarius');
      assert.equal(new Set(crossbowRowsForArcher.map((row) => row.clearRateDeltaPp)).size, 1,
        'changing crossbow drift must not alter bow results');
    }
  }
});
