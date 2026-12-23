'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const audit = fs.readFileSync('tools/run_native_beast_matchup_audit.gd', 'utf8').replace(/\r\n/g, '\n');
const nativeWorkflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8').replace(/\r\n/g, '\n');
const gameWorkflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8').replace(/\r\n/g, '\n');

test('P257 native beast matchup audit covers all schools, three species and all seven authored weather states', () => {
  assert.ok(audit.includes('database.school_ids()'));
  assert.ok(audit.includes('var stages: Array = database.beasts.get("stages", [])'));
  assert.ok(audit.includes('WEATHER_IDS: Array[String] = ["clear", "rain", "mud", "wind", "heat", "snow", "frost"]'));
  assert.ok(audit.includes('SAMPLES_PER_CELL := 100'));
  assert.ok(audit.includes('pairedSeedSetAcrossCells'));
  assert.ok(audit.includes('seedStartInclusive'));
  assert.ok(audit.includes('MAX_STEPS := 1600'));
  assert.ok(audit.includes('1600-step/80-second limit'));
  assert.ok(audit.includes('retained as a timeout'));
  assert.ok(audit.includes('W-L-D-T'));
  assert.ok(audit.includes('BEAST_RULES_SCRIPT.scale_profile'));
  assert.ok(audit.includes('store.combat_weather_modifiers(fighter, weather)'));
  assert.ok(audit.includes('BEAST_RULES_SCRIPT.weather_modifiers(weather)'));
  assert.ok(audit.includes('start_beast_encounter'));
  assert.ok(audit.includes('winRate95CiLow'));
  assert.ok(audit.includes('timeout'));
});

test('P257 baseline loadout uses each school starter weapon and isolates non-progression variables', () => {
  assert.ok(audit.includes('database.make_fighter(school_id'));
  assert.ok(audit.includes('str(item.get("slot", "")) == "weapon" and allowed_classes.has(school_id)'));
  assert.ok(audit.includes('fighter["gear"] = {"weapon": weapon_id, "offhandWeapon": ""}'));
  assert.ok(audit.includes('COMBAT_EQUIPMENT_RULES_SCRIPT.apply_primary_weapon_modifiers(fighter, weapon)'));
  assert.ok(audit.includes('P257-native-single-beast-primary-weapon-modifiers'));
  assert.ok(audit.includes('# P257 — Native single-beast primary-weapon modifier audit'));
  assert.ok(audit.includes('Primary weapon profile: supported non-damage attributes applied through CombatEquipmentRules'));
  assert.ok(audit.includes('primaryWeaponModifiers'));
  assert.ok(audit.includes('primary non-damage attributes applied through CombatEquipmentRules'));
  assert.ok(audit.includes('fighter["beastClassBonus"]'));
  assert.ok(audit.includes('"armor": "none"'));
  assert.ok(audit.includes('"sidearm": "none"'));
  assert.ok(audit.includes('"skills": "none learned"'));
  assert.ok(audit.includes('same seed produced different outcome/telemetry'));
});

test('P257 matchup report runs in native CI and uploads both deterministic report formats', () => {
  assert.ok(nativeWorkflow.includes('tests/native-beast-matchup-audit.test.cjs'));
  assert.ok(nativeWorkflow.includes('res://tools/run_native_beast_matchup_audit.gd'));
  assert.ok(nativeWorkflow.includes('art/generated/beast-matchup-audit/native-beast-matchup-audit.json'));
  assert.ok(nativeWorkflow.includes('art/generated/beast-matchup-audit/native-beast-matchup-audit.md'));
  assert.ok(nativeWorkflow.includes('blood-and-laurel-native-beast-matchup-audit'));
  assert.match(nativeWorkflow, /if: always\(\) && hashFiles\('art\/generated\/beast-matchup-audit\/\*'\) != ''/);
  assert.ok(gameWorkflow.includes('chatgpt/p255-native-beast-matchup-audit'));
  assert.ok(gameWorkflow.includes('chatgpt/p257-primary-weapon-modifiers'));
});
