'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const core = normalizeSourceText(fs.readFileSync('game-core.js', 'utf8'));
const world = normalizeSourceText(fs.readFileSync('game-world.js', 'utf8'));
const database = normalizeSourceText(fs.readFileSync('scripts/game_database.gd', 'utf8'));
const nativeSimulator = normalizeSourceText(fs.readFileSync('scripts/combat_simulator.gd', 'utf8'));
const nativeMain = normalizeSourceText(fs.readFileSync('scripts/main.gd', 'utf8'));
const nativeCard = normalizeSourceText(fs.readFileSync('scripts/beast_hunt_card.gd', 'utf8'));
const nativeStore = normalizeSourceText(fs.readFileSync('scripts/campaign_store.gd', 'utf8'));
const catalog = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
const contract = normalizeSourceText(fs.readFileSync('docs/BEAST-HUNT-GODOT-MIGRATION.md', 'utf8'));
const workflow = normalizeSourceText(fs.readFileSync('.github/workflows/godot-native.yml', 'utf8'));

function block(source, start, end) {
  const from = source.indexOf(start);
  assert.ok(from >= 0, 'missing source marker: ' + start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(to > from, 'missing source end marker: ' + end);
  return source.slice(from, to);
}

test('legacy Beast Hunt contract preserves its exact gate, ordered profiles and reward data', () => {
  const mode = block(core, '    beasts: {', '\n    }\n  };');
  for (const fact of [
    'requiredRenown: 160',
    'recovery: 0.15',
    'rewardMultiplier: 1.6',
    'renownMultiplier: 1.5',
    'championPurse: 85',
    "name: 'Syrian Wolf'",
    'hp: 28, strength: 6, defense: 1, beast: true',
    "name: 'Numidian Lion'",
    'hp: 36, strength: 7, defense: 2, beast: true',
    "name: 'The Old Lion'",
    'hp: 46, strength: 8, defense: 2, beast: true'
  ]) assert.ok(mode.includes(fact), 'missing legacy Beast Hunt fact: ' + fact);
});

test('legacy beast damage and Bestiarius-specific bonuses remain traceable', () => {
  const attack = block(core, '  function enemyDamage(', '  function resolveEnemyAttack(');
  assert.ok(attack.includes('Math.floor(defense * 0.65)'));
  assert.ok(attack.includes('enemy.beast ? 1 : 3'));
  assert.ok(attack.includes('const beastBonus = enemy.beast ? 1 : 0'));
  const player = block(core, '  function playerDamage(', '  function resolvePlayerAttack(');
  assert.ok(player.includes('enemy.beast ? (combatClass.beastBonus || 0) + classSkills.beastDamage : 0'));
  const bestiarius = block(core, '    bestiarius: {', '\n    },\n    laquearius: {');
  assert.ok(bestiarius.includes('beastBonus: 3'));
  assert.ok(core.includes('result.damage += 3 + mastery + (enemy.beast ? 4 : 0)'));
});

test('legacy beast encounters retain their region and dedicated weather modifiers', () => {
  assert.ok(core.includes('hp: Math.round(enemy.hp * region.enemyHealth)'));
  assert.ok(core.includes('strength: Math.round(enemy.strength * region.enemyStrength)'));
  assert.ok(world.includes('combatant&&combatant.beast'));
  assert.ok(world.includes('applyWeatherToCombatant'));
});

test('P265 native three-stage card is distinct from the standalone single-beast encounter', () => {
  assert.ok(database.includes('catalog = _read_json("res://data/catalog.json")'));
  assert.equal(catalog.arenaModes, undefined);
  assert.ok(nativeSimulator.includes("beast-rules-primitive-only"));
  assert.ok(nativeMain.includes("BEAST_HUNT_CARD_SCRIPT.create_card"));
  assert.ok(nativeMain.includes("combat.start_beast_encounter"));
  assert.ok(nativeMain.includes("beastHuntSettlementId"));
  assert.ok(nativeMain.includes("campaign.checkpoint_active_beast_hunt_bout"));
  assert.ok(nativeMain.includes("_apply_beast_hunt_bout_result"));
  for (const marker of ["settledStageIds", "currentBattle", "currentRngState", "stageProfiles"]) {
    assert.ok(nativeCard.includes(marker), "native card is missing " + marker);
  }
  assert.ok(nativeStore.includes("activeArenaCard"), "CampaignStore is missing activeArenaCard");
  for (const marker of ["start_stage", "record_order", "checkpoint_bout", "settle_stage", "advance_stage", "forfeit", "between_stage_hp", "stage_reward", "completion_reward"]) {
    assert.ok(nativeCard.includes("func " + marker + "("), "native card is missing " + marker);
  }
  assert.ok(nativeStore.includes('normalized["activeArenaCard"]'));
  assert.ok(nativeStore.includes("checkpoint_active_beast_hunt_bout"));
  assert.ok(nativeSimulator.includes("BEAST_BOUT_TIME_LIMIT_SECONDS := 80.0"));
  assert.ok(nativeSimulator.includes('battle["terminationReason"] = "timeout"'));
  assert.ok(contract.includes("P265 — native solo three-stage card implemented."));
  assert.ok(contract.includes("first native solo Beast Hunt card"));
  assert.ok(contract.includes("team cards are not included"));
  assert.ok(contract.includes("owner-machine playthrough remains pending"));
  assert.ok(contract.includes("one fighter"));
  assert.ok(contract.includes("exact RNG state"));
  assert.ok(contract.includes("team card"));
  assert.ok(contract.includes("owner-machine playthrough"));
});

test('Beast Hunt stage advance and bout start roll back in-memory state when persistence fails', () => {
  const continueCard = block(nativeMain, 'func _on_continue_beast_hunt_card()', 'func _start_beast_hunt_stage()');
  assert.match(continueCard, /campaign_state_before_advance: Dictionary = campaign\.state\.duplicate\(true\)/);
  assert.match(continueCard, /if not campaign\.save_campaign\(\):\n\s+campaign\.state = campaign_state_before_advance/);
  const startStage = block(nativeMain, 'func _start_beast_hunt_stage()', 'func _on_use_beast_hunt_salve()');
  assert.match(startStage, /campaign_state_before_start: Dictionary = campaign\.state\.duplicate\(true\)/);
  assert.match(startStage, /if not campaign\.save_campaign\(\):\n\s+campaign\.state = campaign_state_before_start/);
});

test('native CI runs the Beast Hunt migration-contract regression', () => {
  assert.ok(workflow.includes('tests/native-beast-hunt-migration-contract.test.cjs'));
  assert.ok(workflow.includes('tests/beast_hunt_card_native_test.gd'));
});

