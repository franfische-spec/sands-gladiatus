const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');
const fs = require('node:fs');
const path = require('node:path');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('Lanista roots open each branch and descendants require their stated discipline', () => {
  assert.equal(Core.lanistaSkillUnlock('mindControl', 1, {}).available, true);
  assert.equal(Core.lanistaSkillUnlock('patronage', 1, {}).reason, 'level');
  assert.equal(Core.lanistaSkillUnlock('patronage', 2, {}).available, true);
  assert.equal(Core.lanistaSkillUnlock('quartermaster', 1, {}).available, true);
  assert.equal(Core.lanistaSkillUnlock('tactician', 1, {}).reason, 'prerequisite');
  assert.equal(Core.lanistaSkillUnlock('fieldcraft', 2, {}).available, false);
  assert.equal(Core.lanistaSkillUnlock('fieldMedic', 2, { mindControl: 1, fieldcraft: 0 }).available, false);
  assert.equal(Core.lanistaSkillUnlock('oratory', 3, { patronage: 1 }).available, true);
  assert.equal(Core.lanistaSkillUnlock('stewardship', 3, { quartermaster: 1 }).available, true);
});

test('Lanista unlocks honor level and exact prerequisite ranks', () => {
  assert.deepEqual(Core.lanistaSkillUnlock('oratory', 2, { patronage: 3 }), { available: false, reason: 'level', requiredLevel: 3, missing: [] });
  assert.equal(Core.lanistaSkillUnlock('fieldMedic', 3, { fieldcraft: 1 }).available, true);
  assert.deepEqual(Core.lanistaSkillUnlock('fieldMedic', 3, { fieldcraft: 0 }).missing, [{ id: 'fieldcraft', rank: 1 }]);
  assert.equal(Core.lanistaSkillUnlock('unknown', 99, {}).reason, 'unknown');
});

test('Lanista branches have connected prerequisite chains', () => {
  const skills = Core.LANISTA_SKILLS;
  assert.ok(skills.find((skill) => skill.id === 'tactician').requiresSkills.some((r) => r.id === 'mindControl'));
  assert.ok(skills.find((skill) => skill.id === 'fieldcraft').requiresSkills.some((r) => r.id === 'mindControl'));
  assert.ok(skills.find((skill) => skill.id === 'fieldMedic').requiresSkills.some((r) => r.id === 'fieldcraft'));
  assert.ok(skills.find((skill) => skill.id === 'oratory').requiresSkills.some((r) => r.id === 'patronage'));
  assert.ok(skills.find((skill) => skill.id === 'stewardship').requiresSkills.some((r) => r.id === 'quartermaster'));
});

test('purchase handler and UI share unlock rules while old save ranks stay intact', () => {
  assert.match(game, /lanistaSkillUnlock\(id, state\.lanista\.level, state\.lanista\.skills\)/);
  assert.match(game, /lanistaSkillUnlock\(skill\.id, state\.lanista\.level, state\.lanista\.skills\)/);
  assert.match(game, /saved\.lanista\.skills\[skill\.id\] = Math\.max\(0, Math\.min\(skill\.maxRank/);
  assert.match(game, /REQUIRES ' \+ missingText/);
});
