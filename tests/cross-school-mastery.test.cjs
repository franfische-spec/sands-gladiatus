const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Core = require('../game-core.js');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

function makeFighter(overrides = {}) {
  return {
    id: 'cross-school-test',
    name: 'Test Gladiator',
    classId: 'murmillo',
    level: 10,
    strength: 6,
    technique: 6,
    defense: 5,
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
    skillPoints: 1,
    ...overrides
  };
}

test('a foreign school loadout resolves only a valid passive from another mastered school', () => {
  const fighter = makeFighter({
    crossSchool: { schoolId: 'retiarius', passiveSkillId: 'retiarius-entangle' }
  });
  const borrowed = Core.crossSchoolDiscipline(fighter);
  assert.equal(borrowed.schoolId, 'retiarius');
  assert.equal(borrowed.skill.id, 'retiarius-entangle');
  assert.equal(Core.crossSchoolDiscipline({ ...fighter, crossSchool: { schoolId: 'murmillo', passiveSkillId: 'murmillo-iron-wall' } }), null);
  assert.equal(Core.crossSchoolDiscipline({ ...fighter, crossSchool: { schoolId: 'retiarius', passiveSkillId: 'not-a-real-skill' } }), null);
});

test('the borrowed passive contributes while the gladiator retains their native combat class', () => {
  const native = makeFighter();
  const borrowed = makeFighter({ crossSchool: { schoolId: 'retiarius', passiveSkillId: 'retiarius-entangle' } });
  assert.equal(Core.getClass(borrowed.classId).id, 'murmillo');
  assert.ok(Core.classSkillBonuses(borrowed).weaken > Core.classSkillBonuses(native).weaken);
});

test('the signature technique comes from the borrowed school while native class identity remains intact', () => {
  const fighter = makeFighter({ crossSchool: { schoolId: 'retiarius', passiveSkillId: 'retiarius-entangle' } });
  const enemy = { id: 'target', hp: 60, maxHp: 60, strength: 3, defense: 2, beast: false };
  const result = Core.techniqueResult(fighter, enemy, 1, 1);
  const nativeResult = Core.techniqueResult({ ...fighter, crossSchool: null }, enemy, 1, 1);
  assert.equal(result.name, 'Entangling Net');
  assert.equal(nativeResult.name, 'Shield Rush');
  assert.equal(fighter.classId, 'murmillo');
});

test('school mastery is earned at rank IV and foreign disciplines have persistent barracks controls', () => {
  assert.match(game, /classMasteryRank\(fighter\.level\) === 4/);
  assert.match(game, /state\.masteredSchools\.push\(fighter\.classId\)/);
  assert.match(game, /saved\.masteredSchools = \[\.\.\.new Set/);
  assert.match(game, /data-action="equip-cross-school"/);
  assert.match(game, /data-action="clear-cross-school"/);
  assert.match(game, /fighter\.crossSchool = \{ schoolId, passiveSkillId \}/);
  assert.match(game, /activeTechniqueSchool\(fighter\)/);
});

test('legacy fighter levels restore mastered schools and invalid borrowed loadouts are cleared', () => {
  assert.match(game, /const earnedMasteries = saved\.fighters\.filter\(\(fighter\) => classMasteryRank\(fighter\.level\) >= 4\)/);
  assert.match(game, /saved\.masteredSchools\.includes\(schoolId\)/);
  assert.match(game, /crossSchool: valid \? \{ schoolId, passiveSkillId \} : null/);
});

test('Sagittarius perception and Ballistarius reflex passives affect real attributes and evasion', () => {
  const keenEye = makeFighter({ classId: 'sagittarius', skills: ['sagittarius-keen-eye'] });
  const steadyStock = makeFighter({ classId: 'ballistarius', skills: ['ballistarius-steady-stock'] });
  assert.equal(Core.classSkillBonuses(keenEye).perception, 1);
  assert.equal(Core.statValue(keenEye, 'perception'), keenEye.perception + 1);
  assert.equal(Core.classSkillBonuses(steadyStock).reflexes, 1);
  assert.equal(Core.statValue(steadyStock, 'reflexes'), steadyStock.reflexes + 1);
  assert.ok(Core.evasionChance(keenEye) > Core.evasionChance(makeFighter({ classId: 'sagittarius' })));
  assert.ok(Core.evasionChance(steadyStock) > Core.evasionChance(makeFighter({ classId: 'ballistarius' })));
});

test('borrowed perception and reflex passives use the same effective-stat pipeline', () => {
  const borrowedPerception = makeFighter({
    classId: 'murmillo',
    crossSchool: { schoolId: 'sagittarius', passiveSkillId: 'sagittarius-keen-eye' }
  });
  const borrowedReflexes = makeFighter({
    classId: 'murmillo',
    crossSchool: { schoolId: 'ballistarius', passiveSkillId: 'ballistarius-steady-stock' }
  });
  assert.equal(Core.statValue(borrowedPerception, 'perception'), borrowedPerception.perception + 1);
  assert.equal(Core.statValue(borrowedReflexes, 'reflexes'), borrowedReflexes.reflexes + 1);
});

test('every skill-tree bonus key is represented by the shared class-skill accumulator', () => {
  const supported = new Set(Object.keys(Core.classSkillBonuses(makeFighter())));
  for (const [schoolId, skills] of Object.entries(Core.CLASS_SKILL_TREES)) {
    for (const skill of skills) {
      for (const key of Object.keys(skill.bonus)) {
        assert.ok(supported.has(key), schoolId + ' / ' + skill.id + ' has an unhandled bonus: ' + key);
      }
    }
  }
});
