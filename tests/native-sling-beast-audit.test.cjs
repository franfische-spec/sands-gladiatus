'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const audit = fs.readFileSync('tools/run_native_sling_beast_audit.gd', 'utf8').replace(/\r\n/g, '\n');
const nativeWorkflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8').replace(/\r\n/g, '\n');
const gameWorkflow = fs.readFileSync('.github/workflows/ci.yml', 'utf8').replace(/\r\n/g, '\n');

test('P263 sling audit covers the two eligible schools, both sling weapons, three beasts and seven weather states', () => {
  assert.ok(audit.includes('SCHOOL_IDS: Array[String] = ["sagittarius", "bestiarius"]'));
  assert.ok(audit.includes('SLING_WEAPON_IDS: Array[String] = ["weightedSling", "leadSling"]'));
  assert.ok(audit.includes('WEATHER_IDS: Array[String] = ["clear", "rain", "mud", "wind", "heat", "snow", "frost"]'));
  assert.ok(audit.includes('SAMPLES_PER_CELL := 100'));
  assert.ok(audit.includes('SEED_START := 263000'));
  assert.ok(audit.includes('pairedSeedSetAcrossCells'));
  assert.ok(audit.includes('MAX_STEPS := 1600'));
  assert.ok(audit.includes('start_beast_encounter'));
  assert.ok(audit.includes('winRate95CiLow'));
  assert.ok(audit.includes('timeout'));
});

test('P263 forces a catalogue-valid sling loadout and isolates sidearm and progression effects', () => {
  assert.ok(audit.includes('database.make_fighter(school_id'));
  assert.ok(audit.includes('str(weapon.get("slot", "")) != "weapon"'));
  assert.ok(audit.includes('str(weapon.get("weaponType", "")) != "sling"'));
  assert.ok(audit.includes('not allowed_classes.has(school_id)'));
  assert.ok(audit.includes('fighter["weaponType"] = "sling"'));
  assert.ok(audit.includes('fighter["sidearmWeaponId"] = ""'));
  assert.ok(audit.includes('fighter["sidearmWeaponType"] = ""'));
  assert.ok(audit.includes('fighter["hasSidearm"] = false'));
  assert.ok(audit.includes('skills.calculate_bonuses(fighter, database.catalog, [])'));
  assert.ok(audit.includes('no learned skills'));
  assert.ok(audit.includes('eight stones per bout'));
});

test('P263 captures stone consumption, confirmed sling hits and unarmed exhaustion follow-ups', () => {
  assert.ok(audit.includes('SLING_AMMO_CAPACITY := 8'));
  assert.ok(audit.includes('stones_used := SLING_AMMO_CAPACITY - stones_remaining'));
  assert.ok(audit.includes('str(event.get("weaponType", "")) == "sling"'));
  assert.ok(audit.includes('"slingHits"'));
  assert.ok(audit.includes('"slingDamage"'));
  assert.ok(audit.includes('"unarmedFollowupAttacks"'));
  assert.ok(audit.includes('averageSlingHitRate'));
  assert.ok(audit.includes('averageStonesUsed'));
});

test('P263 deterministic report runs in native CI and uploads JSON and Markdown artifacts', () => {
  assert.ok(nativeWorkflow.includes('tests/native-sling-beast-audit.test.cjs'));
  assert.ok(nativeWorkflow.includes('res://tools/run_native_sling_beast_audit.gd'));
  assert.ok(nativeWorkflow.includes('art/generated/sling-beast-audit/native-sling-beast-audit.json'));
  assert.ok(nativeWorkflow.includes('art/generated/sling-beast-audit/native-sling-beast-audit.md'));
  assert.ok(nativeWorkflow.includes('blood-and-laurel-native-sling-beast-audit'));
  assert.ok(nativeWorkflow.includes('NATIVE SLING BEAST AUDIT COMPLETE: cells=84 matches=8400 schools=2 weapons=2 beasts=3 weather=7 deterministic=true timeouts='));
  assert.ok(gameWorkflow.includes('chatgpt/p263-sling-beast-matchup-audit'));
  assert.ok(nativeWorkflow.includes('chatgpt/p263-sling-beast-matchup-audit'));
});
