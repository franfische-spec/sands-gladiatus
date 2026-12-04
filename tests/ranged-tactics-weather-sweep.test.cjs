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
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.runsPerSchool, 100);
  assert.deepEqual(report.seedRange, { first: 1, last: 100 });
  assert.deepEqual(report.windBowDrifts, [0.22, 0.18, 0.15, 0.12]);
  assert.deepEqual(report.schools, ['sagittarius', 'ballistarius']);
  assert.equal(report.policies.length, 2);

  for (const policy of report.policies) {
    assert.equal(policy.rows.length, 24);
    assert.ok(policy.rows.filter((row) => row.school === 'sagittarius').length === 12);
    assert.ok(policy.rows.filter((row) => row.school === 'ballistarius').length === 12);
  }

  const defaultPolicy = report.policies.find((policy) => policy.rangedSpacing === false);
  const spacingPolicy = report.policies.find((policy) => policy.rangedSpacing === true);
  assert.ok(defaultPolicy);
  assert.ok(spacingPolicy);
  assert.ok(spacingPolicy.rows.some((row) => row.school === 'sagittarius' && row.retreatsPerRun > 0));
  assert.ok(spacingPolicy.rows.some((row) => row.school === 'ballistarius' && row.retreatsPerRun > 0));

  for (const policy of report.policies) {
    for (const mode of report.modes) {
      const crossbowRows = policy.rows.filter((row) => row.mode === mode && row.school === 'ballistarius');
      assert.equal(new Set(crossbowRows.map((row) => row.clearRateDeltaPp)).size, 1,
        'changing bow drift must not alter crossbow results');
    }
  }
});
