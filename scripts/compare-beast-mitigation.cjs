'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const [baselineBasePath, candidateBasePath, baselineEarlyPath, candidateEarlyPath] = process.argv.slice(2);
if (![baselineBasePath, candidateBasePath, baselineEarlyPath, candidateEarlyPath].every(Boolean)) {
  throw new Error('Usage: node scripts/compare-beast-mitigation.cjs <base-baseline.json> <candidate-baseline.json> <base-early.json> <candidate-early.json>');
}
const read = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));
const profiles = [
  { name: 'baseline', before: read(baselineBasePath), after: read(candidateBasePath) },
  { name: 'early', before: read(baselineEarlyPath), after: read(candidateEarlyPath) }
];

for (const profile of profiles) {
  assert.equal(profile.before.profile, profile.name, 'base profile mismatch');
  assert.equal(profile.after.profile, profile.name, 'candidate profile mismatch');
  assert.equal(profile.before.runsPerSchool, profile.after.runsPerSchool, 'run count mismatch');
  assert.deepEqual(profile.before.seedRange, profile.after.seedRange, 'seed range mismatch');
  assert.equal(profile.before.fighterLevel, profile.after.fighterLevel, 'fighter level mismatch');
  assert.equal(profile.before.loadout, profile.after.loadout, 'loadout mismatch');
  assert.equal(profile.before.weather, profile.after.weather, 'weather mismatch');

  // This patch is beast-only: human-opponent modes must remain bit-for-bit identical.
  for (const mode of ['trial', 'circuit']) {
    assert.deepEqual(
      profile.after.modes[mode],
      profile.before.modes[mode],
      profile.name + ' profile unexpectedly changed non-beast mode ' + mode
    );
  }
}

const rows = [];
for (const profile of profiles) {
  const beforeSchools = profile.before.modes.beasts;
  const afterSchools = profile.after.modes.beasts;
  for (const [school, after] of Object.entries(afterSchools)) {
    const before = beforeSchools[school];
    const beforeThird = before.progression.stages[2];
    const afterThird = after.progression.stages[2];
    rows.push({
      profile: profile.name,
      school,
      clearRateDelta: Number((after.clearRate - before.clearRate).toFixed(4)),
      thirdBeastClearDelta: Number((afterThird.clearsPerRun - beforeThird.clearsPerRun).toFixed(4)),
      averageHpDelta: Number((after.averageHp - before.averageHp).toFixed(3)),
      damageTakenDelta: Number((after.damage.takenPerRun - before.damage.takenPerRun).toFixed(3))
    });
  }
}

for (const profileName of ['baseline', 'early']) {
  const target = rows.find((row) => row.profile === profileName && row.school === 'murmillo');
  assert.ok(target, 'missing Murmillo beast comparison for ' + profileName);
  assert.ok(target.clearRateDelta >= 0, profileName + ': Murmillo beast clear rate regressed');
  assert.ok(target.thirdBeastClearDelta >= 0, profileName + ': Murmillo third-beast clear rate regressed');
}
console.log(JSON.stringify({
  comparison: 'base branch vs candidate, identical seeds and profile settings',
  nonBeastModes: 'trial and circuit are bit-for-bit identical',
  murmillloGuardrail: 'beast clear rate and third-beast clears do not regress in either profile',
  beastDeltas: rows
}, null, 2));
