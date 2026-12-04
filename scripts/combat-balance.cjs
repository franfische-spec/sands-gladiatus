
/*
 * Deterministic autonomous combat balance audit.
 * Models combat rules and AI choices, not animation or UI timing.
 * Use --weather=<id>, --profile=<id>, --runs=<count> and --json.
 */
'use strict';

const Core = require('../game-core.js');
const World = require('../game-world.js');

const arg = (prefix, fallback) => {
  const value = process.argv.find((entry) => entry.startsWith(prefix));
  return value ? value.slice(prefix.length) : fallback;
};
const runs = Math.max(100, Math.min(20000, Number(arg('--runs=', 2000)) || 2000));
const profile = arg('--profile=', 'baseline');
const validProfiles = ['baseline', 'early', 'trained', 'equipped'];
if (!validProfiles.includes(profile)) throw new Error('Unknown profile: ' + profile);
const early = profile === 'early';
const trained = early || profile === 'trained' || profile === 'equipped';
const equipped = profile === 'equipped';
const loadout = arg('--loadout=', 'starter');
const sidearmsEnabled = arg('--sidearms=', 'false') === 'true';
if (!['starter', 'unarmed'].includes(loadout)) throw new Error('Unknown loadout: ' + loadout);
const fighterLevel = early ? 2 : trained ? 4 : 1;
const weatherId = arg('--weather=', 'clear');
const jsonOutput = process.argv.includes('--json');
const rangedSpacing = arg('--ranged-spacing=', 'false') === 'true';
const windBowDriftArg = arg('--wind-bow-drift=', null);
const windBowDriftOverride = windBowDriftArg === null ? null : Number(windBowDriftArg);
const windCrossbowDriftArg = arg('--wind-crossbow-drift=', null);
const windCrossbowDriftOverride = windCrossbowDriftArg === null ? null : Number(windCrossbowDriftArg);
const schoolsArg = arg('--schools=', '');
const schoolIds = schoolsArg
  ? [...new Set(schoolsArg.split(',').map((id) => id.trim()).filter(Boolean))]
  : Object.keys(Core.CLASSES);
const MAX_TURNS_PER_BOUT = 100;
if (!World.WEATHER[weatherId]) throw new Error('Unknown weather: ' + weatherId);
if (windBowDriftArg !== null && (!Number.isFinite(windBowDriftOverride) || windBowDriftOverride < 0 || windBowDriftOverride > 0.3)) {
  throw new Error('Wind bow drift must be a number between 0 and 0.3');
}
if (windBowDriftArg !== null && weatherId !== 'wind') {
  throw new Error('Wind bow drift override requires --weather=wind');
}
if (windCrossbowDriftArg !== null && (!Number.isFinite(windCrossbowDriftOverride) || windCrossbowDriftOverride < 0 || windCrossbowDriftOverride > 0.3)) {
  throw new Error('Wind crossbow drift must be a number between 0 and 0.3');
}
if (windCrossbowDriftArg !== null && weatherId !== 'wind') {
  throw new Error('Wind crossbow drift override requires --weather=wind');
}
for (const schoolId of schoolIds) {
  if (!Object.hasOwn(Core.CLASSES, schoolId)) throw new Error('Unknown school: ' + schoolId);
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (1664525 * value + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function round(value, digits = 4) {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function classStartingWeapon(classId) {
  return Object.values(Core.EQUIPMENT).find((item) => item.slot === 'weapon' && item.classes.includes(classId)) || null;
}

function createFighter(classId) {
  const school = Core.getClass(classId);
  const startingWeapon = loadout === 'starter' ? classStartingWeapon(classId) : null;
  const skills = (Core.CLASS_SKILL_TREES[classId] || [])
    .filter((skill) => trained && skill.requiredLevel <= fighterLevel)
    .map((skill) => skill.id);
  return {
    id: classId,
    classId,
    ...school.stats,
    level: fighterLevel,
    hp: Core.startingMaxHp(classId),
    maxHp: Core.startingMaxHp(classId),
    skills,
    gear: {
      weapon: startingWeapon ? startingWeapon.id : null,
      offhandWeapon: sidearmsEnabled
        ? classId === 'sagittarius' ? 'shortSword'
          : classId === 'ballistarius' ? 'parryingDagger' : null
        : null,
      weaponLevel: equipped ? 1 : 0,
      armorLevel: equipped ? 1 : 0
    },
    lanistaSkills: {}
  };
}

function createMetrics(enemyCount) {
  return {
    actions: { guard: 0, technique: 0, feint: 0, strike: 0, shoot: 0, reload: 0, advance: 0, retreat: 0, sidearm: 0 },
    damageByAction: { guard: 0, technique: 0, feint: 0, strike: 0, shoot: 0, reload: 0, advance: 0, retreat: 0, sidearm: 0 },
    totalDamageDealt: 0,
    overkillDamage: 0,
    totalDamageTaken: 0,
    guardDamagePrevented: 0,
    enemyAttacks: 0,
    evasions: 0,
    weatherSlips: 0,
    guardingTurns: 0,
    weakenedEnemyAttacks: 0,
    weakenPoints: 0,
    guardHealing: 0,
    techniqueHealing: 0,
    postBoutHealing: 0,
    betweenBoutHealing: 0,
    boutsAttempted: 0,
    boutsCompleted: 0,
    timedOutBouts: 0,
    fighterDeaths: 0,
    techniqueNames: {},
    stages: Array.from({ length: enemyCount }, () => ({
      attempts: 0, completed: 0, turns: 0, damageDealt: 0, damageTaken: 0
    }))
  };
}

function appliedHealing(fighter, amount) {
  const before = fighter.hp;
  fighter.hp = Math.min(fighter.maxHp, fighter.hp + Math.max(0, amount));
  return fighter.hp - before;
}

function simulateRun(classId, modeId, seed) {
  const random = seededRandom(seed);
  const fighter = World.applyWeatherToCombatant(createFighter(classId), weatherId);
  if (windBowDriftOverride !== null && fighter.weatherRanged) fighter.weatherRanged.bow = windBowDriftOverride;
  if (windCrossbowDriftOverride !== null && fighter.weatherRanged) fighter.weatherRanged.crossbow = windCrossbowDriftOverride;
  const mode = Core.getMode(modeId);
  const metrics = createMetrics(mode.enemies.length);
  let boutsWon = 0;
  let turns = 0;
  let lastMove = null;

  for (let index = 0; index < mode.enemies.length; index += 1) {
    if (fighter.hp <= 0) break;
    let enemy = World.applyWeatherToCombatant(Core.createEnemy(modeId, index, 'rome'), weatherId);
    const stage = metrics.stages[index];
    stage.attempts += 1;
    metrics.boutsAttempted += 1;
    let specialUsed = false;
    let boutTurns = 0;

    while (enemy.hp > 0 && fighter.hp > 0 && boutTurns < MAX_TURNS_PER_BOUT) {
      boutTurns += 1;
      turns += 1;
      stage.turns += 1;
      if (classId === 'sagittarius' || classId === 'ballistarius') {
        const result = Core.resolveSoloRound(fighter, enemy, null, random, specialUsed, { lastMove, rangedSpacing });
        if (!result.ok) {
          metrics.timedOutBouts += 1;
          break;
        }
        const move = result.usedMove || 'strike';
        lastMove = move;
        specialUsed = result.specialUsed;
        metrics.actions[move] = (metrics.actions[move] || 0) + 1;
        const rawDealt = result.damage
          .filter((hit) => hit.side === 'players')
          .reduce((sum, hit) => sum + Math.max(0, hit.amount), 0);
        const dealt = Math.min(enemy.hp, rawDealt);
        const received = result.damage
          .filter((hit) => hit.side === 'enemies' && hit.targetId === fighter.id)
          .reduce((sum, hit) => sum + Math.max(0, hit.amount), 0);
        metrics.damageByAction[move] = (metrics.damageByAction[move] || 0) + dealt;
        metrics.totalDamageDealt += dealt;
        metrics.overkillDamage += Math.max(0, rawDealt - enemy.hp);
        metrics.totalDamageTaken += received;
        metrics.enemyAttacks += result.damage.filter((hit) => hit.side === 'enemies' && hit.targetId === fighter.id).length;
        metrics.evasions += result.damage.filter((hit) => hit.side === 'enemies' && hit.targetId === fighter.id && hit.evaded).length;
        if (result.logs.some((entry) => /footing|weather drags/i.test(entry))) metrics.weatherSlips += 1;
        stage.damageDealt += dealt;
        stage.damageTaken += received;
        fighter.hp = result.fighter.hp;
        fighter.rangedState = result.fighter.rangedState ? { ...result.fighter.rangedState } : null;
        fighter.proficiencies = result.fighter.proficiencies;
        fighter.gear = result.fighter.gear;
        enemy = result.enemy;
        if (result.outcome === 'players_win') {
          boutsWon += 1;
          metrics.boutsCompleted += 1;
          stage.completed += 1;
          metrics.postBoutHealing += appliedHealing(fighter, 4);
          break;
        }
        if (fighter.hp <= 0) break;
        continue;
      }

      const move = Core.chooseAutonomousMove(fighter, enemy, specialUsed, lastMove);
      lastMove = move;
      const combatClass = Core.getClass(classId);
      const skills = Core.classSkillBonuses(fighter);
      let damage = 0;
      let guarding = false;
      let guardBonus = (combatClass.guardBonus || 0) + skills.guardBonus;
      let healing = 0;
      let weaken = 0;

      metrics.actions[move] = (metrics.actions[move] || 0) + 1;
      if (move === 'guard') {
        guarding = true;
        healing = 3 + (combatClass.guardHealing || 0) + skills.healing;
      } else if (move === 'technique') {
        const technique = Core.techniqueResult(fighter, enemy, random() * 4, random());
        damage = technique.damage;
        healing = technique.healing;
        guardBonus += technique.guardBonus;
        weaken = technique.weaken;
        guarding = technique.guardBonus > 0;
        const techniqueName = technique.name || 'Signature technique';
        metrics.techniqueNames[techniqueName] = (metrics.techniqueNames[techniqueName] || 0) + 1;
        specialUsed = true;
      } else {
        damage = Core.resolvePlayerAttack(fighter, enemy, move, random() * 4, random()).damage;
        if (move === 'feint' && classId === 'laquearius') weaken = 2;
      }

      if (move === 'guard') metrics.guardHealing += appliedHealing(fighter, healing);
      else if (move === 'technique') metrics.techniqueHealing += appliedHealing(fighter, healing);
      else if (healing > 0) appliedHealing(fighter, healing);

      const dealt = Math.min(enemy.hp, Math.max(0, damage));
      metrics.damageByAction[move] = (metrics.damageByAction[move] || 0) + dealt;
      metrics.totalDamageDealt += dealt;
      metrics.overkillDamage += Math.max(0, damage - dealt);
      stage.damageDealt += dealt;
      enemy.hp = Math.max(0, enemy.hp - damage);

      if (enemy.hp === 0) {
        boutsWon += 1;
        metrics.boutsCompleted += 1;
        stage.completed += 1;
        metrics.postBoutHealing += appliedHealing(fighter, 4);
        break;
      }

      const weakenedEnemy = weaken
        ? { ...enemy, strength: Math.max(1, enemy.strength - weaken) }
        : enemy;
      if (weaken > 0) {
        metrics.weakenedEnemyAttacks += 1;
        metrics.weakenPoints += weaken;
      }

      const counterRoll = random() * 4;
      const reactionRoll = random();
      const counter = Core.resolveEnemyAttack(
        weakenedEnemy, fighter, guarding, counterRoll, guardBonus, reactionRoll
      );
      // Same rolls isolate the mitigation supplied by guard without consuming RNG.
      const unguarded = guarding
        ? Core.resolveEnemyAttack(weakenedEnemy, fighter, false, counterRoll, 0, reactionRoll)
        : counter;
      if (guarding) {
        metrics.guardingTurns += 1;
        metrics.guardDamagePrevented += Math.max(0, unguarded.damage - counter.damage);
      }
      metrics.enemyAttacks += 1;
      if (counter.evaded) metrics.evasions += 1;
      if (counter.slipped) metrics.weatherSlips += 1;
      metrics.totalDamageTaken += counter.damage;
      stage.damageTaken += counter.damage;
      fighter.hp = Math.max(0, fighter.hp - counter.damage);
    }

    // A safety-capped bout must not silently advance to the next opponent.
    if (enemy.hp > 0 && fighter.hp > 0 && boutTurns >= MAX_TURNS_PER_BOUT) {
      metrics.timedOutBouts += 1;
      break;
    }
    if (fighter.hp <= 0) break;
    if (index < mode.enemies.length - 1) {
      const recovery = Core.betweenBoutHealing(fighter.maxHp, modeId, {});
      metrics.betweenBoutHealing += appliedHealing(fighter, recovery);
      if (classId === 'sagittarius' || classId === 'ballistarius') fighter.rangedState = null;
      specialUsed = false;
      lastMove = null;
    }
  }

  if (fighter.hp <= 0) metrics.fighterDeaths += 1;
  return {
    clear: boutsWon === mode.enemies.length,
    boutsWon,
    hp: fighter.hp,
    turns,
    metrics
  };
}

function summarize(modeId, results) {
  const runsCount = results.length;
  const mode = Core.getMode(modeId);
  const totals = createMetrics(mode.enemies.length);
  let clears = 0;
  let bouts = 0;
  let hp = 0;
  let turns = 0;

  for (const result of results) {
    clears += Number(result.clear);
    bouts += result.boutsWon;
    hp += result.hp;
    turns += result.turns;
    const source = result.metrics;
    for (const key of Object.keys(totals.actions)) totals.actions[key] += source.actions[key] || 0;
    for (const key of Object.keys(totals.damageByAction)) totals.damageByAction[key] += source.damageByAction[key] || 0;
    for (const key of [
      'totalDamageDealt', 'overkillDamage', 'totalDamageTaken', 'guardDamagePrevented',
      'enemyAttacks', 'evasions', 'weatherSlips', 'guardingTurns', 'weakenedEnemyAttacks',
      'weakenPoints', 'guardHealing', 'techniqueHealing', 'postBoutHealing',
      'betweenBoutHealing', 'boutsAttempted', 'boutsCompleted', 'timedOutBouts', 'fighterDeaths'
    ]) totals[key] += source[key];
    for (const [name, count] of Object.entries(source.techniqueNames)) {
      totals.techniqueNames[name] = (totals.techniqueNames[name] || 0) + count;
    }
    source.stages.forEach((stage, index) => {
      for (const key of Object.keys(stage)) totals.stages[index][key] += stage[key];
    });
  }

  const actionTotal = Object.values(totals.actions).reduce((sum, value) => sum + value, 0);
  const playerActions = actionTotal - totals.actions.guard - totals.actions.reload - totals.actions.advance - totals.actions.retreat;
  const average = (value) => round(value / runsCount);
  const actionCountsPerRun = Object.fromEntries(
    Object.entries(totals.actions).map(([key, value]) => [key, average(value)])
  );
  const actionShares = Object.fromEntries(
    Object.entries(totals.actions).map(([key, value]) => [key, actionTotal ? round(value / actionTotal) : 0])
  );
  const techniquesPerRun = Object.fromEntries(
    Object.entries(totals.techniqueNames).map(([name, value]) => [name, average(value)])
  );

  return {
    clearRate: round(clears / runsCount),
    averageBouts: round(bouts / runsCount, 3),
    averageHp: round(hp / runsCount, 2),
    averageTurns: round(turns / runsCount, 3),
    actionCountsPerRun,
    actionShares,
    damage: {
      dealtPerRun: average(totals.totalDamageDealt),
      overkillPerRun: average(totals.overkillDamage),
      takenPerRun: average(totals.totalDamageTaken),
      guardedPreventedPerRun: average(totals.guardDamagePrevented),
      dealtPerPlayerAction: round(playerActions ? totals.totalDamageDealt / playerActions : 0, 3),
      takenPerEnemyAttack: round(totals.enemyAttacks ? totals.totalDamageTaken / totals.enemyAttacks : 0, 3),
      dealtByActionPerRun: Object.fromEntries(
        Object.entries(totals.damageByAction).map(([key, value]) => [key, average(value)])
      )
    },
    recovery: {
      guardHealingPerRun: average(totals.guardHealing),
      techniqueHealingPerRun: average(totals.techniqueHealing),
      postBoutHealingPerRun: average(totals.postBoutHealing),
      betweenBoutHealingPerRun: average(totals.betweenBoutHealing)
    },
    defense: {
      enemyAttacksPerRun: average(totals.enemyAttacks),
      evasionRate: round(totals.enemyAttacks ? totals.evasions / totals.enemyAttacks : 0),
      evasionsPerRun: average(totals.evasions),
      weatherSlipsPerRun: average(totals.weatherSlips),
      guardingTurnsPerRun: average(totals.guardingTurns),
      weakenedAttacksPerRun: average(totals.weakenedEnemyAttacks),
      weakenPointsPerRun: average(totals.weakenPoints)
    },
    progression: {
      boutsAttemptedPerRun: average(totals.boutsAttempted),
      boutsCompletedPerRun: average(totals.boutsCompleted),
      timedOutBoutsPerRun: average(totals.timedOutBouts),
      fighterDeathRate: round(totals.fighterDeaths / runsCount),
      averageTurnsPerAttemptedBout: round(totals.boutsAttempted ? turns / totals.boutsAttempted : 0, 3),
      stages: totals.stages.map((stage, index) => ({
        opponent: index + 1,
        attemptsPerRun: average(stage.attempts),
        clearsPerRun: average(stage.completed),
        averageTurnsWhenAttempted: round(stage.attempts ? stage.turns / stage.attempts : 0, 3),
        damageDealtPerRun: average(stage.damageDealt),
        damageTakenPerRun: average(stage.damageTaken)
      }))
    },
    techniqueUsesPerRun: average(totals.actions.technique),
    techniqueNamesPerRun: techniquesPerRun
  };
}

const modeIds = ['trial', 'circuit', 'beasts'];
const report = {
  schemaVersion: 2,
  rangedSpacing,
  windBowDrift: weatherId === 'wind' ? (windBowDriftOverride === null ? World.rangedModifier('wind', 'bow') : windBowDriftOverride) : null,
  windCrossbowDrift: weatherId === 'wind' ? (windCrossbowDriftOverride === null ? World.rangedModifier('wind', 'crossbow') : windCrossbowDriftOverride) : null,
  schoolIds,
  profile,
  runsPerSchool: runs,
  seedRange: { first: 1, last: runs },
  fighterLevel,
  equipped,
  loadout,
  sidearmsEnabled,
  schoolLoadouts: Object.fromEntries(schoolIds.map((classId) => {
    const weapon = loadout === 'starter' ? classStartingWeapon(classId) : null;
    const offhand = sidearmsEnabled
      ? classId === 'sagittarius' ? Core.getEquipment('shortSword')
        : classId === 'ballistarius' ? Core.getEquipment('parryingDagger') : null
      : null;
    return [classId, weapon ? {
      id: weapon.id, name: weapon.name, weaponType: weapon.weaponType || 'melee',
      offhandId: offhand && Core.canEquip(createFighter(classId), offhand.id) ? offhand.id : null
    } : null];
  })),
  schoolSkills: Object.fromEntries(schoolIds.map((classId) => [
    classId,
    (Core.CLASS_SKILL_TREES[classId] || []).filter((skill) => trained && skill.requiredLevel <= fighterLevel).map((skill) => skill.id)
  ])),
  region: 'rome',
  weather: weatherId,
  enemyProfiles: {},
  modes: {}
};

for (const modeId of modeIds) {
  const mode = Core.getMode(modeId);
  report.enemyProfiles[modeId] = mode.enemies.map((entry, index) => {
    const enemy = World.applyWeatherToCombatant(Core.createEnemy(modeId, index, 'rome'), weatherId);
    return {
      position: index + 1,
      name: enemy.name,
      beast: Boolean(enemy.beast),
      hp: enemy.hp,
      strength: enemy.strength,
      defense: enemy.defense,
      weather: weatherId
    };
  });
}

if (!jsonOutput) {
  const levelDescription = equipped
    ? 'level 4 · eligible class skills · +1 weapon training · +1 armor training'
    : early ? 'level 2 · eligible class skills · no gear'
      : trained ? 'level 4 · eligible class skills · no gear'
        : 'level 1 · no gear/upgrades';
  const loadoutDescription = loadout === 'starter' ? 'class starting weapon · no armor items' : 'unarmed';
  console.log((early ? 'Early progression' : trained ? 'Trained' : 'Baseline')
    + ' autonomous audit · ' + runs.toLocaleString('en-US') + ' seeded runs per school · '
    + levelDescription + ' · ' + loadoutDescription + ' · Rome · weather: ' + weatherId);
}

for (const modeId of modeIds) {
  const mode = Core.getMode(modeId);
  if (!jsonOutput) {
    console.log('\n' + mode.name + (mode.requiredRenown ? ' (unlocks at ' + mode.requiredRenown + ' renown)' : ''));
    console.log('School'.padEnd(17), 'Clear'.padStart(8), 'Bouts/run'.padStart(11), 'HP left'.padStart(10), 'Turns'.padStart(8));
  }

  report.modes[modeId] = {};
  for (const classId of schoolIds) {
    const results = [];
    for (let index = 0; index < runs; index += 1) {
      results.push(simulateRun(classId, modeId, index + 1));
    }
    const row = summarize(modeId, results);
    report.modes[modeId][classId] = row;

    if (!jsonOutput) {
      console.log(
        classId.padEnd(17),
        (row.clearRate * 100).toFixed(1).padStart(7) + '%',
        row.averageBouts.toFixed(2).padStart(11),
        row.averageHp.toFixed(1).padStart(10),
        row.averageTurns.toFixed(1).padStart(8)
      );
      console.log('  actions/run: guard ' + row.actionCountsPerRun.guard.toFixed(2)
        + ' · technique ' + row.actionCountsPerRun.technique.toFixed(2)
        + ' · feint ' + row.actionCountsPerRun.feint.toFixed(2)
        + ' · strike ' + row.actionCountsPerRun.strike.toFixed(2));
      console.log('  damage/run: dealt ' + row.damage.dealtPerRun.toFixed(1)
        + ' · taken ' + row.damage.takenPerRun.toFixed(1)
        + ' · guard prevented ' + row.damage.guardedPreventedPerRun.toFixed(1)
        + ' · healing guard/technique/bout/card '
        + row.recovery.guardHealingPerRun.toFixed(1) + '/'
        + row.recovery.techniqueHealingPerRun.toFixed(1) + '/'
        + row.recovery.postBoutHealingPerRun.toFixed(1) + '/'
        + row.recovery.betweenBoutHealingPerRun.toFixed(1));
      console.log('  defense/run: evades ' + row.defense.evasionsPerRun.toFixed(2)
        + ' · weakened attacks ' + row.defense.weakenedAttacksPerRun.toFixed(2)
        + ' · timeouts ' + row.progression.timedOutBoutsPerRun.toFixed(3));
    }
  }
}

if (jsonOutput) console.log(JSON.stringify(report));
