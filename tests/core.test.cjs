const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../game-core.js');

const fighter = (classId = 'murmillo', overrides = {}) => ({
  classId, ...Core.getClass(classId).stats, level: 1, hp: 40, maxHp: 40,
  gear: {}, skills: [], ...overrides
});

test('all twelve combat schools expose complete identities and valid starting stats', () => {
  assert.equal(Object.keys(Core.CLASSES).length, 15);
  for (const [id, school] of Object.entries(Core.CLASSES)) {
    assert.equal(school.id, id);
    assert.ok(school.name && school.style && school.technique);
    for (const stat of Core.FIGHTER_STAT_FIELDS) {
      assert.ok(Number.isFinite(school.stats[stat]), `${id} missing ${stat}`);
      assert.ok(school.stats[stat] >= 0 && school.stats[stat] <= 30, `${id} invalid ${stat}`);
    }
    assert.ok(school.stats.maxHp > 0);
  }
});

test('the Thraex is represented by the curved sica and parmula rather than twin blades', () => {
  const thraex = Core.getClass('thraex');
  assert.match(thraex.style, /sica/i);
  assert.match(thraex.style, /parmula/i);
  assert.doesNotMatch(thraex.style, /twin-blade/i);
  assert.match(Core.techniqueResult(fighter('thraex'), { defense: 2 }, 1, 1).name, /sica/i);
});

test('combat damage remains bounded and positive across all schools and moves', () => {
  const enemy = { hp: 50, maxHp: 50, strength: 8, defense: 4 };
  for (const id of Object.keys(Core.CLASSES)) {
    const unit = fighter(id);
    for (const move of ['strike', 'feint']) {
      for (const roll of [-10, 0, 1.9, 3, 99]) {
        const result = Core.resolvePlayerAttack(unit, enemy, move, roll, 1);
        assert.ok(Number.isFinite(result.damage));
        assert.ok(result.damage >= 1, `${id} ${move} generated non-positive damage`);
      }
    }
    const technique = Core.techniqueResult(unit, enemy, 1, 1);
    assert.ok(technique.damage >= 1);
    assert.ok(technique.healing >= 0);
    assert.ok(technique.guardBonus >= 0);
    assert.ok(technique.weaken >= 0);
  }
});

test('enemy attacks cannot deal zero or negative damage unless evaded', () => {
  const unit = fighter('retiarius');
  const enemy = { strength: 1, beast: false };
  const hit = Core.resolveEnemyAttack(enemy, unit, false, 0, 0, 1);
  assert.equal(hit.evaded, false);
  assert.ok(hit.damage >= 1);
  const evaded = Core.resolveEnemyAttack(enemy, unit, false, 0, 0, 0);
  if (Core.evasionChance(unit) > 0) assert.deepEqual(evaded, { damage: 0, evaded: true });
});

test('regional unlocks and enemy scaling preserve valid encounter data', () => {
  assert.equal(Core.isRegionUnlocked('rome', 0), true);
  assert.equal(Core.isRegionUnlocked('capua', 0), false);
  assert.equal(Core.isRegionUnlocked('capua', 60), true);
  for (const mode of Object.keys(Core.MODES)) {
    for (const [index, spec] of Core.MODES[mode].enemies.entries()) {
      const enemy = Core.createEnemy(mode, index, 'rome');
      assert.ok(enemy && enemy.hp > 0 && enemy.maxHp === enemy.hp);
      assert.ok(enemy.strength > 0);
      assert.equal(Boolean(enemy.beast), Boolean(spec.beast));
    }
  }
});

test('facility progression has finite costs and bounded upkeep/recovery', () => {
  const levels = { medicus: 0, trainingYard: 0, granary: 0, armory: 0, doctore: 0 };
  assert.equal(Core.dailyRecovery(levels), 8);
  assert.equal(Core.dailyExperience(levels), 8);
  assert.equal(Core.dailyGrain(3, levels), 6);
  assert.equal(Core.upgradeCost(levels, 'medicus'), 55);
  assert.equal(Core.upgradeCost({ ...levels, medicus: 3 }, 'medicus'), null);
  assert.equal(Core.dailyGrain(3, { ...levels, granary: 2 }), 0);
});

test('manual arena control is unlocked only by Arena Command progression', () => {
  assert.equal(Core.hasManualControl({}), false);
  assert.equal(Core.hasManualControl({ mindControl: 1 }), true);
  assert.equal(Core.hasManualControl({ mindControl: -1 }), false);
});


test('two optional fantasy outsider schools have distinct, bounded combat identities', () => {
  const samurai = Core.getClass('samurai');
  const norse = Core.getClass('norse_raider');
  assert.equal(samurai.anachronistic, true);
  assert.equal(norse.anachronistic, true);
  assert.match(samurai.technique, /Iaijutsu/i);
  assert.match(norse.style, /axe-and-shield/i);
  assert.ok(samurai.stats.technique > samurai.stats.defense);
  assert.ok(norse.stats.strength > norse.stats.agility);
  assert.equal(Core.CLASS_SKILL_TREES.samurai.length, 5);
  assert.equal(Core.CLASS_SKILL_TREES.norse_raider.length, 5);
  assert.equal(Core.getEquipment('foreignKatana').classes.includes('samurai'), true);
  assert.equal(Core.getEquipment('northernAxe').classes.includes('norse_raider'), true);
  assert.equal(Core.canEquip(fighter('samurai'), 'foreignKatana'), true);
  assert.equal(Core.canEquip(fighter('norse_raider'), 'northernAxe'), true);
  assert.equal(Core.classSkillBonuses({ classId: 'samurai', skills: ['samurai-quick-draw'] }).techniqueDamage, 2);
  assert.equal(Core.classSkillBonuses({ classId: 'norse_raider', skills: ['norse-raider-berserk'] }).techniqueDamage, 3);
  const samuraiFighter = fighter('samurai', { ...samurai.stats, level: 1, gear: { weapon: 'foreignKatana' } });
  const norseFighter = fighter('norse_raider', { ...norse.stats, level: 1, gear: { weapon: 'northernAxe' } });
  assert.equal(Core.techniqueResult(samuraiFighter, { hp: 50, maxHp: 50, defense: 3 }, 1, 1).name, 'Iaijutsu Draw');
  assert.equal(Core.techniqueResult(norseFighter, { hp: 50, maxHp: 50, defense: 3 }, 1, 1).name, 'Shield-Breaking Hew');
  for (const school of [samurai, norse]) {
    for (const stat of Core.FIGHTER_STAT_FIELDS) {
      assert.ok(Number.isFinite(school.stats[stat]));
      assert.ok(school.stats[stat] >= 0 && school.stats[stat] <= 30);
    }
  }
});

test('rare wanderer encounter chance is bounded and deterministic for a supplied roll', () => {
  assert.equal(Core.rollWandererEncounter(2, 0.034).classId, 'samurai');
  assert.equal(Core.rollWandererEncounter(3, 0.001).classId, 'norse_raider');
  assert.equal(Core.rollWandererEncounter(2, 0.035), null);
  assert.equal(Core.rollWandererEncounter(2, 0.8), null);
  assert.equal(Core.rollWandererEncounter(2, -0.1), null);
  assert.equal(Core.rollWandererEncounter(2, Number.NaN), null);
});


test('autonomous fighters use signature feints and guard before a fatal sliver of health', () => {
  const retiarius = fighter('retiarius', { hp: 30 });
  const laquearius = fighter('laquearius', { hp: 30 });
  const enemy = { hp: 50, maxHp: 50, strength: 7, defense: 3 };
  assert.equal(Core.chooseAutonomousMove(retiarius, enemy, true), 'feint');
  assert.equal(Core.chooseAutonomousMove(laquearius, enemy, true), 'feint');
  const wounded = fighter('dimachaerus', { hp: 14 });
  assert.equal(Core.chooseAutonomousMove(wounded, enemy, true), 'guard');
});

test('armor has diminishing returns instead of making heavily defended fighters nearly invulnerable', () => {
  const enemy = { strength: 8, beast: false };
  const lightlyArmored = Core.enemyDamage(enemy, 3, false, 2, 0);
  const heavilyArmored = Core.enemyDamage(enemy, 10, false, 2, 0);
  assert.ok(heavilyArmored < lightlyArmored);
  assert.ok(heavilyArmored >= 1);
  assert.ok(lightlyArmored - heavilyArmored < 7);
});


test('advanced arena cards unlock only after the house has earned enough renown', () => {
  assert.equal(Core.getMode('trial').requiredRenown || 0, 0);
  assert.equal(Core.getMode('circuit').requiredRenown, 100);
  assert.equal(Core.getMode('beasts').requiredRenown, 160);
});


test('autonomous fighters cannot chain defensive recovery into a stalemate', () => {
  const unit = fighter('murmillo', { hp: 12, maxHp: 42 });
  const enemy = { hp: 40, maxHp: 40, strength: 3, defense: 1 };
  assert.equal(Core.chooseAutonomousMove(unit, enemy, true, null), 'guard');
  assert.notEqual(Core.chooseAutonomousMove(unit, enemy, true, 'guard'), 'guard');
});


test('class passives match their actual combat effects and starting health', () => {
  const shield = fighter('murmillo');
  const thraex = fighter('thraex');
  assert.equal(Core.fighterDefense(shield), shield.defense + 1);
  assert.equal(Core.getClass('murmillo').guardHealing, 1);
  assert.equal(Core.getClass('secutor').attackBonus, 1);
  assert.equal(Core.getClass('provocator').guardHealing, 2);
  assert.equal(Core.playerDamage(thraex, { defense: 0 }, 'strike', 0), thraex.strength + 1);
  assert.equal(Core.startingMaxHp('secutor'), Core.getClass('secutor').stats.maxHp + 2);
  assert.equal(Core.startingMaxHp('murmillo'), Core.getClass('murmillo').stats.maxHp);
});


test('Secutor signature pressure is available earlier to support its pursuit identity', () => {
  const secutor = Core.getClass('secutor');
  assert.equal(secutor.techniqueEarlyThreshold, 0.9);
  const result = Core.techniqueResult(fighter('secutor', { level: 2 }), { defense: 2, hp: 30, maxHp: 30 }, 1, 1);
  assert.ok(result.damage >= Core.playerDamage(fighter('secutor', { level: 2 }), { defense: 2 }, 'strike', 1) + 2);
});


test('weapon training progression adds one damage per level, not a runaway two-point jump', () => {
  const bonuses = Core.equipmentBonuses({ classId: 'murmillo', gear: { weaponLevel: 1, armorLevel: 1 } });
  assert.equal(bonuses.damage, 1);
  assert.equal(bonuses.defense, 1);
});


test('arena modes preserve distinct recovery and the Beast Hunt has escalating threat', () => {
  assert.equal(Core.getMode('trial').recovery, 0.2);
  assert.equal(Core.getMode('circuit').recovery, 0.3);
  assert.equal(Core.getMode('beasts').recovery, 0.15);
  assert.deepEqual(Core.getMode('beasts').enemies.map((enemy) => enemy.strength), [6, 7, 8]);
});


test('severe arena trauma can create a permanent scar with a bounded attribute penalty', () => {
  const unit = fighter('murmillo', { scars: [] });
  assert.equal(Core.createScar(7, 3, 0, 0), null);
  assert.equal(Core.createScar(12, 3, 0.99, 0), null);
  const scar = Core.createScar(12, 3, 0, 0.2);
  assert.ok(scar);
  assert.equal(scar.stat, 'agility');
  unit.scars.push(scar);
  assert.equal(Core.statValue(unit, 'agility'), unit.agility - 1);
  assert.equal(Core.statValue(unit, 'strength'), unit.strength);
});

test('scar penalties do not stack when a fighter suffers the same lasting injury twice', () => {
  const unit = fighter('retiarius', {
    scars: [
      { id: 'damaged-knee', name: 'Damaged knee', stat: 'agility' },
      { id: 'second-knee-wound', name: 'Old knee wound', stat: 'agility' }
    ]
  });
  assert.equal(Core.statValue(unit, 'agility'), unit.agility - 1);
  assert.equal(Core.createScar(20, 20, 0.9, 0), null);
});


test('daily barracks encounters create reciprocal persistent bonds between living fighters', () => {
  const marcus = fighter('murmillo', { id: 'marcus', name: 'Marcus', bonds: [] });
  const lucius = fighter('retiarius', { id: 'lucius', name: 'Lucius', bonds: [] });
  const fallen = fighter('thraex', { id: 'fallen', name: 'Fallen', fallen: true, bonds: [] });
  const event = Core.resolveDailyBond([marcus, lucius, fallen], 12, 0.1, 0.1, 0.1, 0.1);
  assert.ok(event);
  assert.equal(marcus.bonds[0].partnerId, 'lucius');
  assert.equal(lucius.bonds[0].partnerId, 'marcus');
  assert.equal(marcus.bonds[0].affinity, 8);
  assert.equal(lucius.bonds[0].affinity, 8);
  assert.equal(fallen.bonds.length, 0);
});

test('strong friendships and rivalries affect discipline without stacking beyond one point', () => {
  const friend = fighter('murmillo', { bonds: [{ partnerId: 'ally', affinity: 70 }] });
  const rival = fighter('murmillo', { bonds: [{ partnerId: 'enemy', affinity: -70 }] });
  const neutral = fighter('murmillo');
  assert.equal(Core.statValue(friend, 'discipline'), friend.discipline + 1);
  assert.equal(Core.statValue(rival, 'discipline'), rival.discipline - 1);
  assert.equal(Core.statValue(neutral, 'discipline'), neutral.discipline);
});

test('bonds fade from the active roster when their partner dies or leaves the ludus', () => {
  const fighterA = fighter('murmillo', { id: 'a', bonds: [{ partnerId: 'b', affinity: 80 }] });
  const fighterB = fighter('retiarius', { id: 'b', fallen: true, bonds: [{ partnerId: 'a', affinity: 80 }] });
  Core.resolveDailyBond([fighterA, fighterB], 20, 0.99, 0.2, 0.2, 0.2);
  assert.equal(fighterA.bonds.length, 0);
});

test('repeated barracks encounters deepen the same relationship into a lasting rivalry', () => {
  const first = fighter('murmillo', { id: 'first', name: 'First', bonds: [] });
  const second = fighter('thraex', { id: 'second', name: 'Second', bonds: [] });
  for (let day = 1; day <= 6; day += 1) {
    Core.resolveDailyBond([first, second], day, 0.01, 0.01, 0.01, 0.95);
  }
  assert.equal(first.bonds[0].affinity, -48);
  assert.equal(first.bonds[0].kind, 'rival');
  assert.equal(Core.statValue(first, 'discipline'), first.discipline - 1);
});

test('ranged schools can equip bows or crossbows with a legal secondary sidearm', () => {
  const archer = fighter('sagittarius', { gear: { weapon: 'recurvedBow', offhandWeapon: 'shortSword' } });
  const crossbowman = fighter('ballistarius', { gear: { weapon: 'crossbow', offhandWeapon: 'parryingDagger' } });
  assert.equal(Core.canEquip(archer, 'recurvedBow'), true);
  assert.equal(Core.canEquip(archer, 'shortSword'), true);
  assert.equal(Core.canEquip(crossbowman, 'crossbow'), true);
  assert.equal(Core.canEquip(crossbowman, 'parryingDagger'), true);
  assert.equal(Core.canEquip(fighter('murmillo', { gear: { weapon: 'gladius' } }), 'parryingDagger'), false);
  assert.ok(Core.equipmentBonuses(archer).damage > Core.equipmentBonuses(fighter('sagittarius', { gear: { weapon: 'recurvedBow' } })).damage);
});

test('dual-wield schools can equip a paired offhand weapon while other schools cannot', () => {
  const dimachaerus = fighter('dimachaerus', { gear: { weapon: 'twinBlades', offhandWeapon: 'twinDagger' } });
  const samurai = fighter('samurai', { gear: { weapon: 'foreignKatana', offhandWeapon: 'katanaOffhand' } });
  assert.equal(Core.canEquip(dimachaerus, 'twinDagger'), true);
  assert.equal(Core.canEquip(samurai, 'katanaOffhand'), true);
  assert.equal(Core.canEquip(fighter('murmillo', { gear: { weapon: 'gladius' } }), 'twinDagger'), false);
  assert.ok(Core.equipmentBonuses(dimachaerus).damage > Core.equipmentBonuses(fighter('dimachaerus', { gear: { weapon: 'twinBlades' } })).damage);
});

test('combat proficiencies normalize safely, improve with practice, and remain capped', () => {
  assert.deepEqual(Core.normalizeCombatProficiencies({ bow: 130, unarmed: -4, sword: '12', unknown: 99 }), {
    sword: 12, spear: 0, bow: 100, crossbow: 0, dualWield: 0, unarmed: 0, disarm: 0
  });
  const unit = fighter('pugilist');
  assert.equal(Core.gainCombatProficiency(unit, 'unarmed', 7), 5);
  assert.equal(Core.gainCombatProficiency(unit, 'unarmed', 100), 10);
  assert.equal(Core.gainCombatProficiency(unit, 'unknown', 2), null);
});

test('pugilist disarm attempt is deterministic, bounded, and transfers weapon to disarmed state', () => {
  const attacker = fighter('pugilist', { proficiencies: { unarmed: 100, disarm: 100 }, skills: ['pugilist-wrist-control'] });
  const defender = fighter('murmillo', { gear: { weapon: 'gladius' }, proficiencies: { sword: 0 } });
  const result = Core.disarmAttempt(attacker, defender, 0);
  assert.equal(result.success, true);
  assert.equal(result.weaponId, 'gladius');
  assert.equal(defender.gear.weapon, undefined);
  assert.equal(defender.disarmedWeapon, 'gladius');
  assert.equal(Core.disarmAttempt(attacker, defender, 0).reason, 'no-weapon');
});


test('team combat disarm orders can strip an armed opponent and train unarmed disciplines', () => {
  const attacker = fighter('pugilist', { hp: 40, maxHp: 40, strength: 5, technique: 8, agility: 7, gear: {}, proficiencies: Core.normalizeCombatProficiencies() });
  const defender = { id: 'armed-foe', name: 'Armed foe', classId: 'murmillo', hp: 40, maxHp: 40, strength: 3, defense: 1 };
  const result = Core.resolveTeamRound([attacker], [defender], { [attacker.id]: { move: 'disarm', targetId: defender.id } }, () => 0);
  assert.equal(result.ok, true);
  assert.equal(result.enemies[0].gear.weapon, undefined);
  assert.equal(result.enemies[0].disarmedWeapon, 'gladius');
  assert.equal(result.players[0].proficiencies.unarmed, 1);
  assert.equal(result.players[0].proficiencies.disarm, 1);
  assert.ok(result.logs.some((entry) => /wrenches the gladius/i.test(entry)));
});

test('unarmed proficiency improves empty-hand damage and is trained by pugilist strikes', () => {
  const untrained = fighter('pugilist', { gear: {}, proficiencies: Core.normalizeCombatProficiencies() });
  const veteran = fighter('pugilist', { gear: {}, proficiencies: { unarmed: 100 } });
  const target = { hp: 50, maxHp: 50, defense: 0 };
  assert.equal(Core.playerDamage(veteran, target, 'strike', 0) - Core.playerDamage(untrained, target, 'strike', 0), 10);
  const result = Core.resolveTeamRound([untrained], [{ ...target, id: 'dummy', name: 'Training dummy', strength: 1 }], { [untrained.id]: 'strike' }, () => 0.99);
  assert.equal(result.players[0].proficiencies.unarmed, 1);
});

test('bow, crossbow, spear, sword and dual-wield mastery improve their matching attacks', () => {
  const target = { hp: 80, maxHp: 80, defense: 0 };
  const cases = [
    ['sagittarius', { weapon: 'recurvedBow' }, 'bow'],
    ['ballistarius', { weapon: 'crossbow' }, 'crossbow'],
    ['hoplomachus', { weapon: 'hasta' }, 'spear'],
    ['murmillo', { weapon: 'gladius' }, 'sword']
  ];
  for (const [classId, gear, category] of cases) {
    const novice = fighter(classId, { gear, proficiencies: {} });
    const veteran = fighter(classId, { gear, proficiencies: { [category]: 100 } });
    assert.equal(Core.playerDamage(veteran, target, 'strike', 0) - Core.playerDamage(novice, target, 'strike', 0), 10);
  }
  const noviceDual = fighter('dimachaerus', { gear: { weapon: 'twinBlades', offhandWeapon: 'twinDagger' }, proficiencies: {} });
  const masterDual = fighter('dimachaerus', { gear: { weapon: 'twinBlades', offhandWeapon: 'twinDagger' }, proficiencies: { dualWield: 100 } });
  assert.equal(Core.playerDamage(masterDual, target, 'strike', 0) - Core.playerDamage(noviceDual, target, 'strike', 0), 10);
});

test('live team rounds permanently train the weapon discipline actually used', () => {
  const archer = fighter('sagittarius', {
    id: 'archer', name: 'Archer', hp: 40, maxHp: 40,
    gear: { weapon: 'recurvedBow', offhandWeapon: 'shortSword' },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'foe', name: 'Arena foe', hp: 80, maxHp: 80, strength: 1, defense: 0 };
  const result = Core.resolveTeamRound([archer], [foe], { archer: { move: 'shoot', targetId: 'foe' } }, () => 0.99);
  assert.equal(result.ok, true);
  assert.equal(result.players[0].proficiencies.bow, 1);
  assert.equal(result.players[0].proficiencies.dualWield, 0);
  assert.equal(result.players[0].proficiencies.sword, 0);
  const dual = fighter('dimachaerus', {
    id: 'dual', gear: { weapon: 'twinBlades', offhandWeapon: 'twinDagger' },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const paired = Core.resolveTeamRound([dual], [foe], { dual: 'strike' }, () => 0.99);
  assert.equal(paired.players[0].proficiencies.dualWield, 1);
  assert.equal(Number.isInteger(paired.players[0].proficiencies.dualWield), true);
});


test('combat mastery has ten ranks and scales learned class skills alongside attributes', () => {
  const novice = fighter('pugilist', { gear: {}, skills: ['pugilist-iron-fist'], proficiencies: { unarmed: 0 } });
  const master = fighter('pugilist', { gear: {}, skills: ['pugilist-iron-fist'], proficiencies: { unarmed: 100 } });
  assert.equal(Core.combatMasteryRank(novice, 'unarmed'), 0);
  assert.equal(Core.combatMasteryRank(master, 'unarmed'), 10);
  assert.equal(Core.classSkillBonuses(novice).unarmedDamage, 2);
  assert.equal(Core.classSkillBonuses(master).unarmedDamage, 4);
  const wristNovice = fighter('pugilist', { gear: {}, skills: ['pugilist-wrist-control'], proficiencies: { unarmed: 0 } });
  const wristMaster = fighter('pugilist', { gear: {}, skills: ['pugilist-wrist-control'], proficiencies: { unarmed: 100 } });
  assert.equal(Core.classSkillBonuses(wristNovice).disarm, 8);
  assert.equal(Core.classSkillBonuses(wristMaster).disarm, 16);
  assert.equal(Core.combatMasteryRank(master, 'unknown'), 0);
});


test('mastery scales signature techniques once, not twice', () => {
  const novice = fighter('ballistarius', {
    level: 6, gear: { weapon: 'crossbow', offhandWeapon: 'parryingDagger' },
    skills: ['ballistarius-piercing-shot'], proficiencies: { crossbow: 0 }
  });
  const master = fighter('ballistarius', {
    level: 6, gear: { weapon: 'crossbow', offhandWeapon: 'parryingDagger' },
    skills: ['ballistarius-piercing-shot'], proficiencies: { crossbow: 100 }
  });
  const target = { id: 'dummy', hp: 100, maxHp: 100, defense: 0 };
  const noviceTechnique = Core.techniqueResult(novice, target, 0, 1);
  const masterTechnique = Core.techniqueResult(master, target, 0, 1);
  assert.ok(masterTechnique.damage - noviceTechnique.damage >= 16);
  assert.ok(masterTechnique.damage - noviceTechnique.damage <= 19);
});

test('solo bow rounds use range bands, consume arrows, and let the opponent close distance', () => {
  const archer = fighter('sagittarius', {
    id: 'solo-archer', hp: 40, maxHp: 40,
    gear: { weapon: 'recurvedBow' },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'solo-foe', name: 'Solo foe', hp: 50, maxHp: 50, strength: 1, defense: 0, rangeBand: 2 };
  const result = Core.resolveSoloRound(archer, foe, 'shoot', () => 0.99);
  assert.equal(result.ok, true);
  assert.equal(result.fighter.rangedState.ammo, 5);
  assert.equal(result.fighter.rangedState.loaded, true);
  assert.equal(result.enemy.rangeBand, 1);
  assert.ok(result.enemy.hp < foe.hp);
  assert.ok(result.logs.some((entry) => /fires an arrow/i.test(entry)));
});

test('solo crossbow autonomy alternates a heavy bolt with a reload round', () => {
  const crossbowman = fighter('ballistarius', {
    id: 'solo-crossbow', hp: 40, maxHp: 40,
    gear: { weapon: 'crossbow' },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'crossbow-foe', name: 'Crossbow foe', hp: 80, maxHp: 80, strength: 1, defense: 0, rangeBand: 2 };
  const shot = Core.resolveSoloRound(crossbowman, foe, null, () => 0.99, true);
  assert.equal(shot.usedMove, 'shoot');
  assert.equal(shot.fighter.rangedState.ammo, 3);
  assert.equal(shot.fighter.rangedState.loaded, false);
  assert.equal(shot.enemy.rangeBand, 1);
  assert.ok(shot.logs.some((entry) => /heavy bolt/i.test(entry)));

  const reload = Core.resolveSoloRound(shot.fighter, shot.enemy, null, () => 0.99, shot.specialUsed);
  assert.equal(reload.fighter.rangedState.ammo, 3);
  assert.equal(reload.fighter.rangedState.loaded, true);
  assert.ok(reload.logs.some((entry) => /cranking and loading/i.test(entry)));

  const secondShot = Core.resolveSoloRound(reload.fighter, reload.enemy, null, () => 0.99, reload.specialUsed);
  assert.equal(secondShot.fighter.rangedState.ammo, 2);
  assert.equal(secondShot.fighter.rangedState.loaded, false);
  assert.ok(secondShot.logs.some((entry) => /heavy bolt/i.test(entry)));
});

test('Sagittarius Piercing Volley is a ranged special shot that consumes one arrow', () => {
  const archer = fighter('sagittarius', {
    id: 'volley-archer', hp: 40, maxHp: 40,
    gear: { weapon: 'recurvedBow' },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'volley-foe', name: 'Volley target', hp: 70, maxHp: 70, strength: 1, defense: 1, rangeBand: 2 };
  const result = Core.resolveSoloRound(archer, foe, 'technique', () => 0.99);
  assert.equal(result.ok, true);
  assert.equal(result.specialUsed, true);
  assert.equal(result.fighter.rangedState.ammo, 5);
  assert.equal(result.enemy.rangeBand, 1);
  assert.ok(result.enemy.hp < foe.hp);
  assert.ok(result.damage.some((hit) => hit.ranged && hit.technique && hit.projectile === 'bow'));
  assert.ok(result.logs.some((entry) => /Piercing Volley/i.test(entry)));
});

test('Ballistarius Crushing Bolt is a ranged special shot and enters the crossbow reload cycle', () => {
  const crossbowman = fighter('ballistarius', {
    id: 'crushing-ballistarius', hp: 40, maxHp: 40,
    gear: { weapon: 'crossbow' },
    rangedState: { ammo: 4, loaded: true },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'crushing-foe', name: 'Crushing target', hp: 80, maxHp: 80, strength: 1, defense: 2, rangeBand: 3 };
  const result = Core.resolveSoloRound(crossbowman, foe, 'technique', () => 0.99);
  assert.equal(result.ok, true);
  assert.equal(result.specialUsed, true);
  assert.equal(result.fighter.rangedState.ammo, 3);
  assert.equal(result.fighter.rangedState.loaded, false);
  assert.equal(result.enemy.rangeBand, 2);
  assert.ok(result.damage.some((hit) => hit.ranged && hit.technique && hit.projectile === 'crossbow'));
  assert.ok(result.logs.some((entry) => /Crushing Bolt/i.test(entry)));
});

test('autonomous Sagittarius uses its once-per-bout signature shot before ordinary bow fire', () => {
  const archer = fighter('sagittarius', {
    id: 'auto-volley-archer',
    gear: { weapon: 'recurvedBow' },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'auto-volley-foe', name: 'Target', hp: 60, maxHp: 60, strength: 1, defense: 0, rangeBand: 2 };
  const first = Core.resolveSoloRound(archer, foe, null, () => 0.99);
  assert.equal(first.usedMove, 'technique');
  assert.equal(first.specialUsed, true);
  assert.equal(first.fighter.rangedState.ammo, 5);
  const next = Core.resolveSoloRound(first.fighter, first.enemy, null, () => 0.99, first.specialUsed);
  assert.equal(next.usedMove, 'shoot');
  assert.equal(next.fighter.rangedState.ammo, 4);
});

test('ranged signature shots cannot bypass range, projectile or once-per-bout limits', () => {
  const archer = fighter('sagittarius', {
    id: 'volley-limits',
    gear: { weapon: 'recurvedBow' },
    rangedState: { ammo: 6, loaded: true }
  });
  const distant = { id: 'volley-distant', name: 'Distant target', hp: 70, maxHp: 70, strength: 1, defense: 0, rangeBand: 4 };
  const outOfRange = Core.resolveSoloRound(archer, distant, 'technique', () => 0.99);
  assert.equal(outOfRange.fighter.rangedState.ammo, 6);
  assert.equal(outOfRange.specialUsed, false);
  assert.ok(outOfRange.logs.some((entry) => /outside signature-shot range/i.test(entry)));

  const crossbowman = fighter('ballistarius', {
    id: 'unloaded-special',
    gear: { weapon: 'crossbow' },
    rangedState: { ammo: 3, loaded: false }
  });
  const nearby = { id: 'unloaded-target', name: 'Nearby target', hp: 70, maxHp: 70, strength: 1, defense: 0, rangeBand: 2 };
  const unloaded = Core.resolveSoloRound(crossbowman, nearby, 'technique', () => 0.99);
  assert.equal(unloaded.fighter.rangedState.ammo, 3);
  assert.equal(unloaded.fighter.rangedState.loaded, false);
  assert.equal(unloaded.specialUsed, false);
  assert.ok(unloaded.logs.some((entry) => /must reload/i.test(entry)));

  const alreadyUsed = Core.resolveSoloRound(archer, { ...nearby, rangeBand: 2 }, 'technique', () => 0.99, true);
  assert.equal(alreadyUsed.fighter.rangedState.ammo, 6);
  assert.equal(alreadyUsed.specialUsed, true);
  assert.ok(alreadyUsed.logs.some((entry) => /already used their signature technique/i.test(entry)));
  assert.equal(alreadyUsed.damage.some((hit) => hit.side === 'players'), false);
});

test('solo ranged retreat creates distance and prevents the opponent closing in the same round', () => {
  const archer = fighter('sagittarius', {
    id: 'retreat-archer', gear: { weapon: 'recurvedBow' }
  });
  const foe = { id: 'retreat-foe', name: 'Pursuer', hp: 50, maxHp: 50, strength: 1, defense: 0, rangeBand: 1 };
  const result = Core.resolveSoloRound(archer, foe, 'retreat', () => 0.99);
  assert.equal(result.enemy.rangeBand, 2);
  assert.equal(result.damage.some((hit) => hit.side === 'enemies'), false);
  assert.ok(result.logs.some((entry) => /gives ground/i.test(entry)));
});

test('solo bow advances into its legal band and rejects an out-of-range manual shot', () => {
  const archer = fighter('sagittarius', {
    id: 'range-archer', gear: { weapon: 'recurvedBow' }
  });
  const distant = { id: 'distant-foe', name: 'Distant foe', hp: 50, maxHp: 50, strength: 1, defense: 0, rangeBand: 4 };
  const advance = Core.resolveSoloRound(archer, distant, null, () => 0.99);
  assert.equal(advance.enemy.rangeBand, 2);
  assert.ok(advance.logs.some((entry) => /advances toward/i.test(entry)));
  const invalidShot = Core.resolveSoloRound(archer, distant, 'shoot', () => 0.99);
  assert.equal(invalidShot.fighter.rangedState.ammo, 6);
  assert.ok(invalidShot.logs.some((entry) => /cannot bring the bow to bear/i.test(entry)));
});

test('solo exhausted ranged fighters transition to an equipped sidearm without losing bow ammunition state', () => {
  const archer = fighter('sagittarius', {
    id: 'sidearm-archer', gear: { weapon: 'recurvedBow', offhandWeapon: 'shortSword' },
    rangedState: { ammo: 0, loaded: true },
    proficiencies: Core.normalizeCombatProficiencies()
  });
  const foe = { id: 'sidearm-foe', name: 'Close foe', hp: 50, maxHp: 50, strength: 1, defense: 0, rangeBand: 1 };
  const result = Core.resolveSoloRound(archer, foe, null, () => 0.99);
  assert.equal(result.usedMove, 'sidearm');
  assert.deepEqual(result.fighter.gear, archer.gear);
  assert.equal(result.fighter.rangedState.ammo, 0);
  assert.equal(result.fighter.proficiencies.sword, 1);
  assert.ok(result.logs.some((entry) => /draws .* and strikes/i.test(entry)));
});

test('solo ranged actions reject invalid commands and cannot reload a bow', () => {
  const archer = fighter('sagittarius', { id: 'invalid-archer', gear: { weapon: 'recurvedBow' } });
  const foe = { id: 'invalid-foe', name: 'Foe', hp: 50, maxHp: 50, strength: 1, defense: 0, rangeBand: 1 };
  const invalid = Core.resolveSoloRound(archer, foe, 'teleport', () => 0.99);
  assert.equal(invalid.ok, false);
  assert.equal(invalid.reason, 'invalid-action');
  const reload = Core.resolveSoloRound(archer, foe, 'reload', () => 0.99);
  assert.equal(reload.fighter.rangedState.ammo, 6);
  assert.ok(reload.logs.some((entry) => /cannot reload/i.test(entry)));
});

test('solo ranged shots respect deterministic weather drift', () => {
  const archer = fighter('sagittarius', { gear: { weapon: 'recurvedBow' } });
  const target = { hp: 60, maxHp: 60, defense: 1 };
  const clearShot = Core.rangedDamage({ ...archer, weatherRanged: { bow: 0 } }, target, 0, 0.99);
  const stormShot = Core.rangedDamage({ ...archer, weatherRanged: { bow: 0.3 } }, target, 0, 0.99);
  assert.equal(stormShot.slipped, true);
  assert.ok(stormShot.damage < clearShot.damage);
});

test('team combat ignores the solo-only sidearm command and retains ranged auto-fire', () => {
  const archer = fighter('sagittarius', {
    id: 'team-archer', gear: { weapon: 'recurvedBow', offhandWeapon: 'shortSword' }
  });
  const foe = { id: 'team-foe', name: 'Team foe', hp: 50, maxHp: 50, strength: 1, defense: 0, rangeBand: 1 };
  const result = Core.resolveTeamRound([archer], [foe], {
    'team-archer': { move: 'sidearm', targetId: 'team-foe' }
  }, () => 0.99, {}, {});
  assert.equal(result.ok, true);
  assert.ok(result.logs.some((entry) => /fires an arrow/i.test(entry)));
  assert.ok(result.logs.every((entry) => !/draws .* and strikes/i.test(entry)));
});

test('solo sidearm requests fail safely when no compatible sidearm is equipped', () => {
  const archer = fighter('sagittarius', { id: 'no-sidearm', gear: { weapon: 'recurvedBow' } });
  const foe = { id: 'no-sidearm-foe', name: 'Foe', hp: 40, maxHp: 40, strength: 1, defense: 0, rangeBand: 1 };
  const result = Core.resolveSoloRound(archer, foe, 'sidearm', () => 0.99);
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'no-sidearm');
  assert.equal(result.outcome, 'invalid');
});

test('solo ranged saves clamp legacy ammunition and preserve crossbow loaded state', () => {
  const bow = fighter('sagittarius', { gear: { weapon: 'recurvedBow' }, rangedState: { ammo: 99 } });
  const crossbow = fighter('ballistarius', { gear: { weapon: 'crossbow' }, rangedState: { ammo: -4, loaded: false } });
  assert.deepEqual(Core.createRangedState(bow), { weaponType: 'bow', ammo: 6, loaded: true, reserve: 0 });
  assert.deepEqual(Core.createRangedState(crossbow), { weaponType: 'crossbow', ammo: 0, loaded: false, reserve: 0 });
});

test('fallen enemy weapons and crowd-thrown arms remain available for pickup', () => {
  const fighterOne = fighter('murmillo', { id: 'looter', name: 'Looter', hp: 40, maxHp: 40, strength: 20, gear: { weapon: 'gladius' } });
  const enemy = { id: 'foe', name: 'Foe', classId: 'secutor', hp: 1, maxHp: 1, strength: 1, defense: 0, gear: { weapon: 'gladius' } };
  const first = Core.resolveTeamRound([fighterOne], [enemy], { looter: 'strike' }, () => 0.99, {}, { crowdWeapons: false });
  assert.ok(first.arenaWeapons.some((item) => item.weaponId === 'gladius'));
  const looter = { ...first.players[0], gear: {} };
  const second = Core.resolveTeamRound([looter], [{ id: 'next', name: 'Next foe', hp: 30, maxHp: 30, strength: 1, defense: 0 }], { looter: { move: 'pickup', weaponId: first.arenaWeapons[0].id } }, () => 0.99, {}, { arenaWeapons: first.arenaWeapons, crowdWeapons: false });
  assert.equal(second.players[0].gear.weapon, 'gladius');
  assert.equal(second.arenaWeapons.length, 0);
});

test('fallen fighters drop both primary and secondary weapons', () => {
  const doomed = fighter('dimachaerus', {
    id: 'doomed', name: 'Doomed', hp: 1, maxHp: 40,
    gear: { weapon: 'twinBlades', offhandWeapon: 'twinDagger' }
  });
  const foe = { id: 'executioner', name: 'Executioner', hp: 40, maxHp: 40, strength: 8, defense: 0 };
  const result = Core.resolveTeamRound([doomed], [foe], { doomed: 'guard' }, () => 0.99, {}, { crowdWeapons: false });
  assert.equal(result.outcome, 'enemies_win');
  assert.ok(result.arenaWeapons.some((item) => item.weaponId === 'twinBlades'));
  assert.ok(result.arenaWeapons.some((item) => item.weaponId === 'twinDagger'));
  assert.equal(result.players[0].gear.weapon, undefined);
  assert.equal(result.players[0].gear.offhandWeapon, undefined);
});

test('the crowd can throw a usable weapon into the arena', () => {
  const fighterOne = fighter('murmillo', { id: 'crowd-looter', name: 'Crowd Looter', hp: 40, maxHp: 40, gear: {} });
  const foe = { id: 'crowd-foe', name: 'Crowd Foe', hp: 40, maxHp: 40, strength: 1, defense: 0 };
  const result = Core.resolveTeamRound([fighterOne], [foe], { 'crowd-looter': 'guard' }, () => 0, {}, { crowdWeapons: true });
  assert.ok(result.arenaWeapons.length > 0);
  assert.equal(Core.getEquipment(result.arenaWeapons[0].weaponId).slot === 'weapon' || Core.getEquipment(result.arenaWeapons[0].weaponId).slot === 'offhandWeapon', true);
});

test('chained and chariot arena cards apply distinct combat rules', () => {
  assert.equal(Core.getCombatFormat('chained_pairs').variant, 'chained');
  assert.equal(Core.getCombatFormat('chariot_pairs').variant, 'chariots');
  const linked = [
    fighter('murmillo', { id: 'a', hp: 40, maxHp: 40, gear: { weapon: 'gladius' } }),
    fighter('secutor', { id: 'b', hp: 40, maxHp: 40, gear: { weapon: 'gladius' } })
  ];
  const attackers = [{ id: 'e1', name: 'Enemy 1', hp: 40, maxHp: 40, strength: 8, defense: 0 }, { id: 'e2', name: 'Enemy 2', hp: 40, maxHp: 40, strength: 1, defense: 0 }];
  const chained = Core.resolveTeamRound(linked, attackers, { a: 'guard', b: 'guard' }, () => 0.5, {}, { variant: 'chained', round: 2, crowdWeapons: false });
  assert.ok(chained.damage.some((hit) => hit.chained));
  const setup = Core.resolveTeamRound(linked, attackers, {
    a: { move: 'chain-yank', targetId: 'e1' },
    b: { move: 'strike', targetId: 'e1' }
  }, () => 0.5, {}, { variant: 'chained', round: 2, crowdWeapons: false });
  assert.ok(setup.logs.some((entry) => /hauls the chain taut/i.test(entry)));
  assert.ok(setup.logs.some((entry) => /caught off balance by the taut chain/i.test(entry)));
  const coordinated = Core.resolveTeamRound(linked, attackers, {
    a: { move: 'strike', targetId: 'e1' }, b: { move: 'strike', targetId: 'e1' }
  }, () => 0.5, {}, { variant: 'chained', round: 2, crowdWeapons: false });
  assert.ok(coordinated.logs.some((entry) => /synchronizes their strikes for \+2 damage/i.test(entry)));
  const chariot = Core.resolveTeamRound([linked[0]], [{ id: 'cart-foe', name: 'Cart foe', hp: 40, maxHp: 40, strength: 1, defense: 0 }], { a: 'strike' }, () => 0.99, {}, { variant: 'chariots', round: 3, crowdWeapons: false });
  assert.ok(chariot.logs.some((entry) => /chariot|charge/i.test(entry)));
  assert.ok(chariot.chariotState.players && chariot.chariotState.enemies);
  assert.ok(chariot.chariotState.players.integrity < 100 || chariot.logs.some((entry) => /charging run/i.test(entry)));
  assert.ok(chariot.damage.some((hit) => hit.chariotImpact && hit.side === 'enemies'));
  const cooldown = Core.resolveTeamRound([linked[0]], [{ id: 'cart-foe-2', name: 'Cart foe', hp: 40, maxHp: 40, strength: 1, defense: 0 }], { a: 'strike' }, () => 0.99, {}, { variant: 'chariots', round: 2, crowdWeapons: false });
  assert.equal(cooldown.logs.some((entry) => /crashes into the opposing chariot/i.test(entry)), false);
  const horseProfile = Core.createChariotState(['a', 'b'], ['e1', 'e2']);
  const repeatHorseProfile = Core.createChariotState(['a', 'b'], ['e1', 'e2']);
  assert.deepEqual(horseProfile.players.horses, repeatHorseProfile.players.horses);
  assert.ok(horseProfile.players.horses.horses.every((horse) => ['endurance', 'speed', 'strength', 'temperament'].every((key) => horse[key] >= 35 && horse[key] <= 95)));
  assert.ok(horseProfile.players.horses.bond >= 45 && horseProfile.players.horses.bond <= 95);
  assert.deepEqual(horseProfile.track, repeatHorseProfile.track);
  assert.ok(['packed-sand', 'deep-sand', 'rutted-sand', 'damp-sand'].includes(horseProfile.track.id));
  const driven = Core.resolveTeamRound(linked, attackers, {
    a: { move: 'charge' }, b: { move: 'guard' }
  }, () => 0.99, {}, { variant: 'chariots', round: 1, crowdWeapons: false, chariotState: Core.createChariotState(['a', 'b'], ['e1', 'e2']) });
  assert.equal(driven.chariotState.players.speed, 2);
  assert.equal(driven.chariotState.players.horseStamina, 100 - Math.max(8, 18 - Math.floor(horseProfile.players.horses.endurance / 10)));
  assert.ok(driven.logs.some((entry) => /full-speed charge|charging run/i.test(entry)));
  assert.equal(driven.chariotState.players.crew.driverId, 'a');
  assert.equal(driven.chariotState.players.crew.supportId, 'b');
  assert.equal(driven.chariotState.players.crew.supportRole, 'shield-guard');
  assert.ok(driven.logs.some((entry) => /Track · /i.test(entry)));
  assert.ok(driven.damage.some((hit) => hit.chariotImpact && hit.side === 'players'));
  const overturned = Core.resolveTeamRound(linked, attackers, {
    a: { move: 'right-chariot' }, b: { move: 'guard' }
  }, () => 0.99, {}, { variant: 'chariots', round: 2, crowdWeapons: false, chariotState: { ...Core.createChariotState(['a', 'b'], ['e1', 'e2']), players: { ...Core.createChariotState(['a', 'b'], ['e1', 'e2']).players, overturned: true } } });
  assert.equal(overturned.chariotState.players.overturned, false);
  assert.ok(overturned.logs.some((entry) => /rights the overturned chariot/i.test(entry)));
  const crash = Core.resolveTeamRound(linked, attackers, {
    a: { move: 'charge' }, b: 'guard'
  }, () => 0, {}, { variant: 'chariots', round: 1, crowdWeapons: false, chariotState: Core.createChariotState(['a', 'b'], ['e1', 'e2']) });
  assert.equal(crash.chariotState.players.overturned, true);
  assert.equal(crash.chariotState.enemies.overturned, true);
  assert.ok(crash.logs.some((entry) => /overturns/i.test(entry)));
  const exhausted = Core.resolveTeamRound(linked, attackers, {
    a: { move: 'charge' }, b: 'guard'
  }, () => 0.99, {}, { variant: 'chariots', round: 1, crowdWeapons: false, chariotState: { ...Core.createChariotState(['a', 'b'], ['e1', 'e2']), players: { ...Core.createChariotState(['a', 'b'], ['e1', 'e2']).players, horseStamina: 5 } } });
  assert.ok(exhausted.logs.some((entry) => /horses are spent/i.test(entry)));
  const replacementState = Core.createChariotState(['a', 'b'], ['e1', 'e2']);
  const replacement = Core.resolveTeamRound(
    [{ ...linked[0], hp: 0 }, { ...linked[1], hp: 40 }],
    [{ ...attackers[0], hp: 0 }, attackers[1]],
    { b: { move: 'steer' } },
    () => 0.99,
    {},
    { variant: 'chariots', round: 2, crowdWeapons: false, chariotState: replacementState }
  );
  assert.equal(replacement.chariotState.players.driverId, 'b');
  assert.equal(replacement.chariotState.enemies.driverId, 'e2');
  assert.ok(replacement.logs.some((entry) => /takes the reins/i.test(entry)));
});


test('expanded armory entries are compatible, stat-distinct and affect the intended attributes', () => {
  const cases = [
    ['murmillo','spatha',['damage','perception']],
    ['thraex','falcata',['damage','strength']],
    ['retiarius','pugio',['agility','reflexes']],
    ['hoplomachus','ironHasta',['damage','strength']],
    ['secutor','pilum',['damage','technique']],
    ['retiarius','barbedTrident',['damage','strength']],
    ['sagittarius','shortCompositeBow',['agility','perception']],
    ['sagittarius','yewLongbow',['damage','perception']],
    ['ballistarius','siegeCrossbow',['damage','strength']],
    ['murmillo','ironGalea',['defense','reflexes']],
    ['murmillo','featheredGalea',['charisma','perception']],
    ['bestiarius','leatherHood',['agility','defense']],
    ['murmillo','muscleCuirass',['defense','endurance']],
    ['secutor','mailCuirass',['defense','reflexes']],
    ['thraex','reinforcedLinen',['agility','defense']],
    ['murmillo','manica',['defense','agility']],
    ['murmillo','scaleMantle',['defense','endurance']],
    ['murmillo','armoredManica',['defense','strength']],
    ['murmillo','lamellarPteruges',['defense','agility']],
    ['murmillo','chainPteruges',['defense','endurance']],
    ['murmillo','ironGreaves',['defense','agility']],
    ['sagittarius','paddedGreaves',['agility','endurance']],
    ['hoplomachus','scaleGreaves',['defense','reflexes']],
    ['hoplomachus','hoplon',['defense','reflexes']],
    ['bestiarius','ovalScutum',['defense','perception']],
    ['thraex','reinforcedParmula',['defense','reflexes']],
    ['murmillo','ironScutum',['defense','strength']]
  ];
  for (const [school,id,stats] of cases) {
    const item=Core.getEquipment(id);
    assert.ok(item, 'missing equipment ' + id);
    assert.equal(Core.canEquip(fighter(school),id),true,id + ' should fit ' + school);
    assert.equal(item.slot, item.id==='hoplon' || item.id==='ovalScutum' || item.id==='reinforcedParmula' || item.id==='ironScutum' ? 'shield' : item.slot);
    const equipped=fighter(school,{gear:{[item.slot]:id}});
    const bonuses=Core.equipmentBonuses(equipped);
    for(const stat of stats) assert.notEqual(bonuses[stat]||0,0,id + ' should affect ' + stat);
  }
});

test('expanded equipment has independent weapon families and armour weights', () => {
  const fast=Core.equipmentBonuses(fighter('sagittarius',{gear:{weapon:'shortCompositeBow'}}));
  const heavy=Core.equipmentBonuses(fighter('sagittarius',{gear:{weapon:'yewLongbow'}}));
  assert.ok(fast.agility>heavy.agility);
  assert.ok(heavy.damage>fast.damage);
  const light=Core.equipmentBonuses(fighter('murmillo',{gear:{chest:'reinforcedLinen'}}));
  const heavyArmor=Core.equipmentBonuses(fighter('murmillo',{gear:{chest:'mailCuirass'}}));
  assert.ok(heavyArmor.defense>light.defense);
  assert.ok(light.agility>heavyArmor.agility);
  const lightShield=Core.equipmentBonuses(fighter('thraex',{gear:{shield:'reinforcedParmula'}}));
  const heavyShield=Core.equipmentBonuses(fighter('murmillo',{gear:{shield:'ironScutum'}}));
  assert.ok(heavyShield.defense>lightShield.defense);
});

test('expanded market catalogue offers the new items through rotating stock', () => {
  const ids=['spatha','falcata','pugio','ironHasta','pilum','barbedTrident','shortCompositeBow','yewLongbow','siegeCrossbow','ironGalea','featheredGalea','leatherHood','muscleCuirass','mailCuirass','reinforcedLinen','manica','scaleMantle','armoredManica','lamellarPteruges','chainPteruges','ironGreaves','paddedGreaves','scaleGreaves','hoplon','ovalScutum','reinforcedParmula','ironScutum'];
  for(const id of ids) assert.ok(Core.EQUIPMENT[id], 'missing armory entry ' + id);
  const catalogue=Object.values(Core.EQUIPMENT);
  assert.equal(catalogue.length,220);
  assert.ok(catalogue.every(item=>item.cost>0 && item.classes.length>0 && Object.keys(item.modifiers).length>0));
  const schools=Object.keys(Core.CLASSES);
  assert.ok(schools.every(school=>catalogue.some(item=>item.classes.includes(school))), 'every gladiator school must have suitable equipment');
  const stock=Core.marketStock(12,'rome',42);
  assert.ok(stock.offers.length>=8 && stock.offers.every(offer=>Core.EQUIPMENT[offer.id]), 'rotating market stock must draw valid catalogue entries');
});


test('scar rehabilitation preserves the visible scar but removes its chronic stat penalty', () => {
  const scar = Core.createScar(12, 3, 0, 0.2);
  assert.ok(scar);
  const unit = fighter('murmillo', { scars: [scar] });
  assert.equal(Core.statValue(unit, 'agility'), unit.agility - 1);
  const treated = Core.rehabilitateScar(scar, 24);
  assert.equal(treated.rehabilitated, true);
  assert.equal(treated.rehabilitationDay, 24);
  assert.equal(treated.name, scar.name);
  assert.equal(Core.statValue({ ...unit, scars: [treated] }, 'agility'), unit.agility);
  assert.equal(Core.rehabilitateScar(treated, 25), null);
});
