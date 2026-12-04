const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');
const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const coreSource = fs.readFileSync(path.join(__dirname, '..', 'game-core.js'), 'utf8');

function fighter(overrides = {}) {
  return {
    id: 'doctore-pupil',
    name: 'Training Pupil',
    classId: 'murmillo',
    level: 4,
    strength: 5,
    technique: 5,
    defense: 4,
    agility: 4,
    luck: 3,
    reflexes: 4,
    intelligence: 3,
    endurance: 3,
    vitality: 3,
    perception: 3,
    discipline: 3,
    gear: { weapon: null, offhandWeapon: null },
    proficiencies: Core.normalizeCombatProficiencies(),
    skills: [],
    ...overrides
  };
}

test('Patient Teacher remains training XP while Tactical Lessons grants combat technique damage', () => {
  const effects = Core.doctoreEffects({
    patientTeacher: 2,
    tacticalLessons: 3,
    schoolmaster: 1
  }, 'murmillo', 'murmillo');
  assert.equal(effects.experience, 6);
  assert.equal(effects.techniqueDamage, 3);
  const otherSchool = Core.doctoreEffects({ patientTeacher: 2, schoolmaster: 3, tacticalLessons: 1 }, 'murmillo', 'retiarius');
  assert.equal(otherSchool.experience, 4);
  assert.equal(otherSchool.techniqueDamage, 1);
});

test('Tactical Lessons strengthens an active pupil but does not apply to an unassigned fighter', () => {
  const pupil = fighter({ doctoreSkills: { tacticalLessons: 2 } });
  const unassigned = fighter();
  assert.equal(Core.classSkillBonuses(pupil).techniqueDamage, 2);
  assert.equal(Core.classSkillBonuses(unassigned).techniqueDamage, 0);
  const enemy = { id: 'test-enemy', hp: 40, maxHp: 40, strength: 3, defense: 2, beast: false };
  const taughtTechnique = Core.techniqueResult(pupil, enemy, 1, 1);
  const normalTechnique = Core.techniqueResult(unassigned, enemy, 1, 1);
  assert.equal(taughtTechnique.damage - normalTechnique.damage, 2);
});

test('the Doctore cannot teach their own combatant a pupil-only tactical bonus', () => {
  assert.match(game, /doctoreSkills: teacher && teacher\.id !== fighter\.id \? state\.doctore\.skills : \{\}/);
  assert.match(coreSource, /id: 'tacticalLessons'[\s\S]*?signature technique while this Doctore is assigned/);
});


test('Drillmaster ranks have distinct cadence and precision milestones', () => {
  const untrained = Core.doctoreEffects({ drillmaster: 0 });
  const rankOne = Core.doctoreEffects({ drillmaster: 1 });
  const rankTwo = Core.doctoreEffects({ drillmaster: 2 });
  const rankThree = Core.doctoreEffects({ drillmaster: 3 });
  assert.equal(untrained.practiceInterval, 3);
  assert.equal(untrained.practiceBonusEvery, 0);
  assert.equal(rankOne.practiceInterval, 2);
  assert.equal(rankOne.practiceBonusEvery, 3);
  assert.equal(rankTwo.practiceInterval, 2);
  assert.equal(rankTwo.practiceBonusEvery, 2);
  assert.equal(rankThree.practiceInterval, 1);
  assert.equal(rankThree.practiceBonusEvery, 2);
});

test('focused practice persists its session counter and applies bounded precision gains', () => {
  assert.match(game, /practiceSessions: Math\.max\(0, Math\.floor\(Number\(fighter\.practiceSessions\) \|\| 0\)\)/);
  assert.match(game, /fighter\.practiceSessions = Math\.max\(0, Math\.floor\(Number\(fighter\.practiceSessions\) \|\| 0\)\) \+ 1/);
  assert.match(game, /fighter\.practiceSessions % precisionEvery === 0 \? 1 : 0/);
  assert.match(game, /function improveFighterStat\(fighter, stat, amount = 1\)/);
  assert.match(game, /const gain = Math\.min\(requested, Math\.max\(0, 30 - current\)\)/);
  assert.match(game, /fighter\.maxHp \+= gain \* 2/);
});


test('Doctore specializations form three connected teaching, combat, and care paths', () => {
  assert.equal(Core.doctoreSkillUnlock('patientTeacher', {}).available, true);
  assert.equal(Core.doctoreSkillUnlock('drillmaster', {}).available, true);
  assert.equal(Core.doctoreSkillUnlock('conditioning', {}).available, true);
  assert.equal(Core.doctoreSkillUnlock('schoolmaster', {}).reason, 'prerequisite');
  assert.equal(Core.doctoreSkillUnlock('tacticalLessons', {}).reason, 'prerequisite');
  assert.equal(Core.doctoreSkillUnlock('inspiration', {}).reason, 'prerequisite');
  assert.equal(Core.doctoreSkillUnlock('schoolmaster', { patientTeacher: 1 }).available, true);
  assert.equal(Core.doctoreSkillUnlock('tacticalLessons', { drillmaster: 1 }).available, true);
  assert.equal(Core.doctoreSkillUnlock('inspiration', { conditioning: 1 }).available, true);
});

test('Doctore purchase and training page share unlock validation while save ranks remain normalized', () => {
  assert.match(game, /doctoreSkillUnlock\(skillId, state\.doctore\.skills\)/);
  assert.match(game, /doctoreSkillUnlock\(skill\.id, state\.doctore\.skills\)/);
  assert.match(game, /saved\.doctore\.skills\[skill\.id\] = Math\.max\(0, Math\.min\(skill\.maxRank/);
  assert.match(game, /REQUIRES \\?\$\{esc\(missingText\)\\?\}/);
});
