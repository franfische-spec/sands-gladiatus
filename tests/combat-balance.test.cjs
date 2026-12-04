
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const script = path.join(__dirname, '..', 'scripts', 'combat-balance.cjs');

function runAudit(profile = 'baseline') {
  const result = spawnSync(process.execPath, [script, '--runs=100', '--profile=' + profile, '--json'], {
    encoding: 'utf8',
    timeout: 120000
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(result.stderr, '');
  return JSON.parse(result.stdout.trim());
}

test('combat diagnostics are deterministic and expose per-school action and damage telemetry', () => {
  const first = runAudit();
  const second = runAudit();
  assert.deepEqual(first, second);
  assert.equal(first.schemaVersion, 2);
  assert.equal(first.rangedSpacing, false);
  assert.equal(first.runsPerSchool, 100);
  assert.equal(first.fighterLevel, 1);
  assert.equal(first.loadout, 'starter');
  assert.equal(first.schoolLoadouts.sagittarius.weaponType, 'bow');
  assert.equal(first.schoolLoadouts.ballistarius.weaponType, 'crossbow');
  assert.deepEqual(first.schoolSkills.sagittarius, []);
  assert.deepEqual(first.schoolSkills.ballistarius, []);
  const archer = first.modes.trial.sagittarius;
  const crossbowman = first.modes.trial.ballistarius;
  assert.ok(archer.actionCountsPerRun.shoot > 6, 'bow should be resupplied between opponents');
  assert.equal(archer.actionCountsPerRun.reload, 0);
  assert.ok(crossbowman.actionCountsPerRun.shoot > 4, 'crossbow should be resupplied between opponents');
  assert.ok(crossbowman.actionCountsPerRun.reload > 3, 'crossbow reload cadence should repeat after each resupply');
  assert.ok(crossbowman.damage.dealtByActionPerRun.shoot > 0);

  assert.deepEqual(Object.keys(first.modes), ['trial', 'circuit', 'beasts']);

  for (const modeId of Object.keys(first.modes)) {
    assert.ok(Array.isArray(first.enemyProfiles[modeId]));
    assert.ok(first.enemyProfiles[modeId].length > 0);
    for (const row of Object.values(first.modes[modeId])) {
      const actionTotal = Object.values(row.actionCountsPerRun).reduce((sum, value) => sum + value, 0);
      assert.ok(Math.abs(actionTotal - row.averageTurns) < 0.01);
      const shareTotal = Object.values(row.actionShares).reduce((sum, value) => sum + value, 0);
      assert.ok(Math.abs(shareTotal - 1) < 0.001);
      assert.ok(row.damage.dealtPerRun >= 0);
      assert.ok(row.damage.takenPerRun >= 0);
      assert.ok(row.recovery.guardHealingPerRun >= 0);
      assert.ok(row.defense.enemyAttacksPerRun >= row.defense.evasionsPerRun);
      assert.equal(row.progression.stages.length, first.enemyProfiles[modeId].length);
      assert.ok(row.progression.stages.every((stage) => stage.attemptsPerRun >= stage.clearsPerRun));
    }
  }
});

test('ranged-spacing audit policy is explicit and changes deterministic autonomous action counts', () => {
  const spacing = spawnSync(process.execPath, [script, '--runs=100', '--profile=baseline', '--ranged-spacing=true', '--json'], {
    encoding: 'utf8',
    timeout: 120000
  });
  assert.equal(spacing.status, 0, spacing.stderr || spacing.stdout);
  const report = JSON.parse(spacing.stdout.trim());
  assert.equal(report.rangedSpacing, true);
  assert.ok(report.modes.trial.sagittarius.actionCountsPerRun.retreat > 0);
  assert.ok(report.modes.trial.ballistarius.actionCountsPerRun.retreat > 0);
});

test('starter weapons expose the correct early bow and crossbow class skills', () => {
  const early = runAudit('early');
  assert.deepEqual(early.schoolSkills.sagittarius, ['sagittarius-quick-nock']);
  assert.deepEqual(early.schoolSkills.ballistarius, ['ballistarius-heavy-bolt']);
  assert.equal(early.schoolLoadouts.sagittarius.weaponType, 'bow');
  assert.equal(early.schoolLoadouts.ballistarius.weaponType, 'crossbow');
});

test('audit rejects unsupported profiles and weather states', () => {
  for (const argument of ['--profile=unknown', '--weather=monsoon', '--loadout=unknown']) {
    const result = spawnSync(process.execPath, [script, '--runs=100', argument, '--json'], {
      encoding: 'utf8',
      timeout: 120000
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Unknown (profile|weather|loadout)/);
  }
});
