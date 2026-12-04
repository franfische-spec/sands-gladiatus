/*
 * Deterministic combat balance audit.
 * Models autonomous bouts, not animation or UI timing.
 * Use --weather=<id> for a single weather scenario and --json for machine output.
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
const early = profile === 'early';
const trained = early || profile === 'trained' || profile === 'equipped';
const equipped = profile === 'equipped';
const fighterLevel = early ? 2 : trained ? 4 : 1;
const weatherId = arg('--weather=', 'clear');
const jsonOutput = process.argv.includes('--json');
if (!World.WEATHER[weatherId]) throw new Error(`Unknown weather: ${weatherId}`);

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (1664525 * value + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function createFighter(classId) {
  const school = Core.getClass(classId);
  const skills = (Core.CLASS_SKILL_TREES[classId] || [])
    .filter((skill) => trained && skill.requiredLevel <= fighterLevel)
    .map((skill) => skill.id);
  return {
    classId,
    ...school.stats,
    level: fighterLevel,
    hp: Core.startingMaxHp(classId),
    maxHp: Core.startingMaxHp(classId),
    skills,
    gear: equipped ? { weaponLevel: 1, armorLevel: 1 } : {},
    lanistaSkills: {}
  };
}

function simulateRun(classId, modeId, seed) {
  const random = seededRandom(seed);
  const fighter = World.applyWeatherToCombatant(createFighter(classId), weatherId);
  const mode = Core.getMode(modeId);
  let boutsWon = 0;
  let turns = 0;
  let lastMove = null;

  for (let index = 0; index < mode.enemies.length; index += 1) {
    const enemy = World.applyWeatherToCombatant(Core.createEnemy(modeId, index, 'rome'), weatherId);
    let specialUsed = false;
    let boutTurns = 0;

    while (enemy.hp > 0 && fighter.hp > 0 && boutTurns < 100) {
      boutTurns += 1;
      turns += 1;
      const move = Core.chooseAutonomousMove(fighter, enemy, specialUsed, lastMove);
      lastMove = move;
      const combatClass = Core.getClass(classId);
      const skills = Core.classSkillBonuses(fighter);
      let damage = 0;
      let guarding = false;
      let guardBonus = (combatClass.guardBonus || 0) + skills.guardBonus;
      let healing = 0;
      let weaken = 0;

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
        specialUsed = true;
      } else {
        damage = Core.resolvePlayerAttack(fighter, enemy, move, random() * 4, random()).damage;
        if (move === 'feint' && classId === 'laquearius') weaken = 2;
      }

      fighter.hp = Math.min(fighter.maxHp, fighter.hp + healing);
      enemy.hp = Math.max(0, enemy.hp - damage);
      if (enemy.hp === 0) {
        boutsWon += 1;
        fighter.hp = Math.min(fighter.maxHp, fighter.hp + 4);
        break;
      }

      const weakenedEnemy = weaken
        ? { ...enemy, strength: Math.max(1, enemy.strength - weaken) }
        : enemy;
      const counter = Core.resolveEnemyAttack(
        weakenedEnemy, fighter, guarding, random() * 4, guardBonus, random()
      );
      fighter.hp = Math.max(0, fighter.hp - counter.damage);
    }

    if (fighter.hp <= 0) break;
    if (index < mode.enemies.length - 1) {
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + Core.betweenBoutHealing(fighter.maxHp, modeId, {}));
      specialUsed = false;
      lastMove = null;
    }
  }

  return { clear: boutsWon === mode.enemies.length, boutsWon, hp: fighter.hp, turns };
}

const modeIds = ['trial', 'circuit', 'beasts'];
const report = {
  profile,
  runsPerSchool: runs,
  fighterLevel,
  equipped,
  region: 'rome',
  weather: weatherId,
  modes: {}
};

if (!jsonOutput) {
  console.log(`${early ? 'Early progression' : trained ? 'Trained' : 'Baseline'} autonomous audit · ${runs.toLocaleString('en-US')} seeded runs per school · ${equipped ? 'level 4 · first two eligible class skills · +1 weapon damage · +1 armor defense' : early ? 'level 2 · first eligible class skill · no gear' : trained ? 'level 4 · first two eligible class skills · no gear' : 'level 1 · no gear/upgrades'} · Rome · weather: ${weatherId}`);
}

for (const modeId of modeIds) {
  const mode = Core.getMode(modeId);
  if (!jsonOutput) console.log(mode.requiredRenown
    ? `\n${mode.name} (unlocks at ${mode.requiredRenown} renown)`
    : `\n${mode.name}`);
  if (!jsonOutput) console.log('School'.padEnd(17), 'Clear'.padStart(8), 'Bouts/run'.padStart(11), 'HP left'.padStart(10), 'Turns'.padStart(8));

  report.modes[modeId] = {};
  for (const classId of Object.keys(Core.CLASSES)) {
    let clears = 0;
    let bouts = 0;
    let hp = 0;
    let turns = 0;
    for (let index = 0; index < runs; index += 1) {
      const result = simulateRun(classId, modeId, index + 1);
      clears += Number(result.clear);
      bouts += result.boutsWon;
      hp += result.hp;
      turns += result.turns;
    }
    const row = {
      clearRate: clears / runs,
      averageBouts: bouts / runs,
      averageHp: hp / runs,
      averageTurns: turns / runs
    };
    report.modes[modeId][classId] = row;
    if (!jsonOutput) {
      console.log(
        classId.padEnd(17),
        `${(row.clearRate * 100).toFixed(1)}%`.padStart(8),
        row.averageBouts.toFixed(2).padStart(11),
        row.averageHp.toFixed(1).padStart(10),
        row.averageTurns.toFixed(1).padStart(8)
      );
    }
  }
}
if (jsonOutput) console.log(JSON.stringify(report));
