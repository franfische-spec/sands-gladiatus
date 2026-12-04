const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

const SCHOOL_IDS = Object.keys(Core.CLASS_SKILL_TREES);
const PROFICIENCY_MAX = Object.fromEntries(Core.COMBAT_PROFICIENCIES.map((key) => [key, 100]));

function build(classId, overrides = {}) {
  const archetype = Core.getClass(classId);
  const tree = Core.CLASS_SKILL_TREES[classId] || [];
  const selectedPath = tree.find((skill) => skill.path)?.path || null;
  return {
    id: 'matrix-' + classId,
    name: 'Matrix ' + classId,
    classId,
    level: 13,
    xp: 0,
    hp: 80,
    maxHp: 80,
    ...archetype.stats,
    loyalty: 70,
    fear: 0,
    gear: { weapon: null, offhandWeapon: null, armor: null, shield: null },
    proficiencies: { ...PROFICIENCY_MAX },
    skills: tree.filter((skill) => !skill.path || skill.path === selectedPath).map((skill) => skill.id),
    schoolPath: selectedPath,
    skillPoints: 10,
    crossSchool: null,
    ...overrides
  };
}

const enemy = {
  id: 'matrix-enemy',
  name: 'Practice Opponent',
  hp: 80,
  maxHp: 80,
  strength: 5,
  defense: 4,
  beast: false
};

test('all 16 schools expose 350 unique level-gated nodes with supported effects', () => {
  assert.equal(SCHOOL_IDS.length, 16);
  const ids = new Set();
  for (const schoolId of SCHOOL_IDS) {
    const nodes = Core.CLASS_SKILL_TREES[schoolId];
    assert.ok([21, 23].includes(nodes.length), schoolId);
    assert.equal(nodes.filter((node) => !node.path).length, 1, schoolId + ' root');
    const branches = [...new Set(nodes.filter((node) => node.path).map((node) => node.path))];
    assert.equal(branches.length, 2, schoolId + ' branches');
    for (const branch of branches) {
      const branchNodes = nodes.filter((node) => node.path === branch).sort((a, b) => a.requiredLevel - b.requiredLevel);
      assert.ok([10, 11].includes(branchNodes.length), schoolId + '/' + branch);
      assert.deepEqual(branchNodes.map((node) => node.requiredLevel),
        branchNodes.length === 10 ? [4, 6, 8, 10, 12, 14, 16, 18, 20, 22] : [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]);
      for (let index = 1; index < branchNodes.length; index += 1) {
        assert.equal(branchNodes[index].requiresSkills[0].id, branchNodes[index - 1].id, schoolId + '/' + branch + ' chain');
      }
    }
    for (const node of nodes) {
      assert.ok(!ids.has(node.id), 'duplicate school skill id: ' + node.id);
      ids.add(node.id);
      for (const effect of Object.keys(node.bonus)) {
        assert.ok(Object.hasOwn(Core.classSkillBonuses(build(schoolId)), effect), schoolId + '/' + node.id + ' uses unsupported effect ' + effect);
      }
    }
  }
  assert.equal(ids.size, 350);
  assert.equal(Core.SCHOOL_TREE_NODE_COUNT, 350);
  const extendedNodes = SCHOOL_IDS.flatMap((schoolId) => Core.CLASS_SKILL_TREES[schoolId].filter((node) => node.requiredLevel >= 12));
  assert.equal(extendedNodes.length, 206);
  for (const node of extendedNodes) {
    assert.ok(Object.keys(node.bonus).length >= 3, node.id + ' must combine at least three effects');
    assert.ok(node.description.includes(';'), node.id + ' must explain multiple effects');
  }
});

test('fully trained native builds produce finite attacks, techniques, defence and evasion', () => {
  for (const schoolId of SCHOOL_IDS) {
    const fighter = build(schoolId);
    const attack = Core.playerDamage(fighter, enemy, 'strike', 1);
    const technique = Core.techniqueResult(fighter, enemy, 1, 1);
    assert.ok(Number.isFinite(attack) && attack > 0, schoolId + ' attack');
    assert.ok(Number.isFinite(technique.damage) && technique.damage > 0, schoolId + ' signature');
    assert.ok(typeof technique.name === 'string' && technique.name.length > 0, schoolId + ' technique label');
    assert.ok(Number.isFinite(Core.fighterDefense(fighter)), schoolId + ' defence');
    assert.ok(Number.isFinite(Core.evasionChance(fighter)), schoolId + ' evasion');
  }
});

test('every valid foreign-school passive pairing resolves without changing native school identity', () => {
  let tested = 0;
  for (const nativeSchool of SCHOOL_IDS) {
    for (const foreignSchool of SCHOOL_IDS) {
      if (nativeSchool === foreignSchool) continue;
      for (const passive of Core.CLASS_SKILL_TREES[foreignSchool]) {
        const fighter = build(nativeSchool, {
          crossSchool: { schoolId: foreignSchool, passiveSkillId: passive.id }
        });
        const resolved = Core.crossSchoolDiscipline(fighter);
        const technique = Core.techniqueResult(fighter, enemy, 1, 1);
        assert.ok(resolved, nativeSchool + ' borrowing ' + foreignSchool + '/' + passive.id);
        assert.equal(resolved.skill.id, passive.id);
        assert.equal(fighter.classId, nativeSchool);
        assert.ok(Number.isFinite(technique.damage) && technique.damage > 0, nativeSchool + ' / ' + foreignSchool + ' / ' + passive.id);
        tested += 1;
      }
    }
  }
  assert.equal(tested, (SCHOOL_IDS.length - 1) * 350);
});

test('maximum Doctore specializations keep each effect in its intended channel', () => {
  const sameSchool = Core.doctoreEffects({
    patientTeacher: 3,
    tacticalLessons: 3,
    schoolmaster: 3,
    conditioning: 3,
    drillmaster: 3,
    inspiration: 3
  }, 'murmillo', 'murmillo');
  assert.equal(sameSchool.experience, 12);
  assert.equal(sameSchool.techniqueDamage, 3);
  assert.equal(sameSchool.recovery, 6);
  assert.equal(sameSchool.practiceInterval, 1);
  assert.equal(sameSchool.morale, 3);
  const differentSchool = Core.doctoreEffects({ patientTeacher: 3, schoolmaster: 3 }, 'murmillo', 'retiarius');
  assert.equal(differentSchool.experience, 6);
});

test('maximum facility training yields are bounded and visible to the progression model', () => {
  assert.equal(Core.dailyExperience({ trainingYard: 3, doctore: 3 }), 26);
  assert.equal(Core.classMasteryRank(10), 4);
  assert.equal(Core.classMasteryRank(13), 4);
});


test('dual-wielding schools scale passive techniques with dual-wield mastery, not sword mastery', () => {
  const matchedBlades = {
    weapon: 'twinBlades',
    offhandWeapon: 'twinDagger',
    armor: null,
    shield: null
  };
  const lowDual = build('dimachaerus', {
    gear: matchedBlades,
    skills: ['dimachaerus-crosscut','dimachaerus-flow'],
    proficiencies: { ...PROFICIENCY_MAX, sword: 0, dualWield: 0 }
  });
  const masteredDual = build('dimachaerus', {
    gear: matchedBlades,
    skills: ['dimachaerus-crosscut','dimachaerus-flow'],
    proficiencies: { ...PROFICIENCY_MAX, sword: 0, dualWield: 100 }
  });
  const swordOnly = build('dimachaerus', {
    gear: matchedBlades,
    skills: ['dimachaerus-crosscut','dimachaerus-flow'],
    proficiencies: { ...PROFICIENCY_MAX, sword: 100, dualWield: 0 }
  });
  assert.equal(Core.classSkillBonuses(lowDual).damage, 2);
  assert.equal(Core.classSkillBonuses(masteredDual).damage, 4);
  assert.equal(Core.classSkillBonuses(masteredDual).techniqueDamage, 4);
  assert.equal(Core.classSkillBonuses(swordOnly).damage, 2);
});


test('paired-weapon passive scaling does not double-count the direct Dual Wield attack bonus', () => {
  const gear = { weapon: 'twinBlades', offhandWeapon: 'twinDagger', armor: null, shield: null };
  const untrained = build('dimachaerus', {
    gear, skills: ['dimachaerus-crosscut'],
    proficiencies: { ...PROFICIENCY_MAX, sword: 0, dualWield: 0 }
  });
  const trained = build('dimachaerus', {
    gear, skills: ['dimachaerus-crosscut'],
    proficiencies: { ...PROFICIENCY_MAX, sword: 0, dualWield: 100 }
  });
  const damageGain = Core.playerDamage(trained, { ...enemy }, 'strike', 1)
    - Core.playerDamage(untrained, { ...enemy }, 'strike', 1);
  // Ten points from the direct Dual Wield mastery rank plus two from the doubled school passive.
  assert.equal(damageGain, 12);
});


test('Doctore teaching XP uses weekly-aware diminishing returns across roster sizes', () => {
  assert.equal(Core.doctoreDailyExperience(0), 0);
  assert.equal(Core.doctoreDailyExperience(1), 2);
  assert.equal(Core.doctoreDailyExperience(2), 2);
  assert.equal(Core.doctoreDailyExperience(4), 2);
  assert.equal(Core.doctoreDailyExperience(5), 3);
  assert.equal(Core.doctoreDailyExperience(8), 3);
  assert.equal(Core.doctoreDailyExperience(9), 4);
  assert.equal(Core.doctoreDailyExperience(11), 4);
  assert.equal(Core.doctoreDailyExperience(11, 1), 5);
  assert.equal(Math.ceil(1800 / (Core.doctoreDailyExperience(11) * 7)), 65);
  assert.equal(Math.ceil(1800 / (Core.doctoreDailyExperience(11, 1) * 7)), 52);
  assert.equal(Math.ceil(1800 / (Core.doctoreDailyExperience(2) * 7)), 129);
});


test('bow, crossbow and unarmed class passives only affect their matching weapon family', () => {
  const opponent = { ...enemy, defense: 0 };
  const bowBase = build('sagittarius', { gear: { weapon: 'recurvedBow', offhandWeapon: null, armor: null, shield: null }, skills: ['sagittarius-quick-nock'] });
  const bowAdvanced = build('sagittarius', { gear: { weapon: 'recurvedBow', offhandWeapon: null, armor: null, shield: null }, skills: ['sagittarius-quick-nock','sagittarius-retreating-shot','sagittarius-range-finder'], schoolPath: 'skirmisher' });
  assert.equal(Core.playerDamage(bowAdvanced, opponent, 'strike', 0) - Core.playerDamage(bowBase, opponent, 'strike', 0), 4);
  const crossbowBase = build('ballistarius', { gear: { weapon: 'crossbow', offhandWeapon: null, armor: null, shield: null }, skills: ['ballistarius-heavy-bolt'] });
  const crossbowAdvanced = build('ballistarius', { gear: { weapon: 'crossbow', offhandWeapon: null, armor: null, shield: null }, skills: ['ballistarius-heavy-bolt','ballistarius-anchored-frame','ballistarius-splintering-bolt'], schoolPath: 'crewmaster' });
  assert.equal(Core.playerDamage(crossbowAdvanced, opponent, 'strike', 0) - Core.playerDamage(crossbowBase, opponent, 'strike', 0), 4);
  const unarmedBase = build('pugilist', { gear: { weapon: null, offhandWeapon: null, armor: null, shield: null }, skills: [] });
  const unarmedFist = build('pugilist', { gear: { weapon: null, offhandWeapon: null, armor: null, shield: null }, skills: ['pugilist-iron-fist'] });
  assert.equal(Core.playerDamage(unarmedFist, opponent, 'strike', 0) - Core.playerDamage(unarmedBase, opponent, 'strike', 0), 4);
  const wrongFamily = build('murmillo', { gear: { weapon: null, offhandWeapon: null, armor: null, shield: null }, skills: [], crossSchool: null });
  const borrowedBowBonus = build('murmillo', { gear: { weapon: null, offhandWeapon: null, armor: null, shield: null }, skills: [], crossSchool: { schoolId: 'sagittarius', passiveSkillId: 'sagittarius-quick-nock' } });
  assert.equal(Core.playerDamage(borrowedBowBonus, opponent, 'strike', 0), Core.playerDamage(wrongFamily, opponent, 'strike', 0));
});


test('deep school doctrines apply passive and live combat modifiers', () => {
  const tree = Core.CLASS_SKILL_TREES.murmillo;
  const counterPath = [...new Set(tree.filter((node) => node.path).map((node) => node.path))][1];
  const specialistNodes = tree.filter((node) => node.path === counterPath);
  const defender = build('murmillo', {
    id: 'riposte-defender',
    name: 'Riposte Defender',
    level: 24,
    hp: 1000,
    maxHp: 1000,
    skills: specialistNodes.map((node) => node.id),
    schoolPath: counterPath,
    agility: 1,
    reflexes: 20,
    perception: 1,
    technique: 20,
    endurance: 5
  });
  const doctrine = Core.classSkillBonuses(defender);
  assert.ok(doctrine.tempo > 0);
  assert.ok(doctrine.parry > 0);
  assert.ok(doctrine.riposte > 0);
  assert.ok(doctrine.critChance > 0);
  assert.ok(doctrine.staminaEfficiency > 0);
  assert.ok(doctrine.balanceDamage > 0);

  const attacker = build('retiarius', {
    id: 'riposte-attacker',
    name: 'Practice Attacker',
    level: 10,
    hp: 1000,
    maxHp: 1000,
    strength: 3,
    technique: 3,
    agility: 3,
    reflexes: 3,
    perception: 3,
    gear: { weapon: null, offhandWeapon: null, armor: null, shield: null }
  });
  const tempo = {
    'riposte-attacker': { initiative: 1.5, recovery: 0, stamina: 100 },
    'riposte-defender': { initiative: 0, recovery: 10, stamina: 100, balance: 100, guardActive: true, guardTime: 1 }
  };
  const result = Core.resolveContinuousCombatFrame(
    [attacker], [defender], tempo,
    { 'riposte-attacker': { move: 'strike', targetId: 'riposte-defender' } },
    0.1, () => 0.39
  );
  assert.ok(result.events.some((event) => event.type === 'parry' && event.actorId === 'riposte-defender'));
  assert.ok(result.events.some((event) => event.type === 'school-riposte' && event.actorId === 'riposte-defender'));
  assert.ok(result.damage.some((hit) => hit.riposte && hit.sourceId === 'riposte-defender' && hit.amount > 0));
});

test('school tempo doctrines alter continuous initiative accumulation', () => {
  const tree = Core.CLASS_SKILL_TREES.sagittarius;
  const skirmisherPath = [...new Set(tree.filter((node) => node.path).map((node) => node.path))][1];
  const nodes = tree.filter((node) => node.path === skirmisherPath);
  const base = build('sagittarius', {
    id: 'tempo-base', level: 24, skills: [], schoolPath: null, hp: 1000, maxHp: 1000,
    agility: 5, reflexes: 5, technique: 5
  });
  const trained = build('sagittarius', {
    ...base, id: 'tempo-trained', level: 24,
    skills: nodes.map((node) => node.id), schoolPath: skirmisherPath
  });
  const opponent = { ...enemy, id: 'tempo-opponent', hp: 1000, maxHp: 1000 };
  const baseFrame = Core.resolveContinuousCombatFrame([base], [opponent], {}, {}, 0.2, () => 0.99);
  const trainedFrame = Core.resolveContinuousCombatFrame([trained], [opponent], {}, {}, 0.2, () => 0.99);
  assert.ok(trainedFrame.tempo['tempo-trained'].initiative > baseFrame.tempo['tempo-base'].initiative);
});
