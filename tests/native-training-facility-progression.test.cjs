'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const store = fs.readFileSync(path.join(root, 'scripts/campaign_store.gd'), 'utf8');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/ludus_facility_training_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

test('commissioned training stations map to their intended combat attributes', () => {
  assert.match(store, /"palusLine": \{"name": "PALUS POSTS", "stat": "technique"/);
  assert.match(store, /"logCarry": \{"name": "LOG CARRY", "stat": "strength"/);
  assert.match(store, /"footworkLanes": \{"name": "FOOTWORK LANES", "stat": "agility"/);
  assert.match(store, /"shieldWall": \{"name": "SHIELD WALL", "stat": "defense"/);
  assert.match(store, /func _advance_facility_training\(roster: Array\)/);
  assert.match(store, /var improved_value := mini\(10, stat_value \+ 1\)/);
});

test('assignments are limited by built station levels and survive legacy-safe normalization', () => {
  assert.match(store, /func assign_training_station\(fighter_id: String, station_id: String\)/);
  assert.match(store, /station_level \* 2/);
  assert.match(store, /station-not-built/);
  assert.match(store, /station-full/);
  assert.match(store, /trainingAssignments/);
  assert.match(store, /func _training_sessions_required\(station_level: int, session_reduction: int = 0\)/);
  assert.match(store, /_training_sessions_required\(station_level, training_session_reduction\)/);
  assert.match(store, /"fatigue": fatigue/);
  assert.match(native, /Legacy save normalization did not add an empty training-assignment dictionary/);
  assert.match(native, /Station assignments and fatigue could not be saved/);
});

test('weekly training respects fatigue recovery and injury restrictions', () => {
  assert.match(store, /fatigue = maxi\(0, fatigue - 1\)/);
  assert.match(store, /if int\(fighter\.get\("injured", 0\)\) > 0/);
  assert.match(store, /if fatigue >= 2/);
  assert.match(native, /injured gladiator gained station progress or a strength increase/);
  assert.match(native, /attribute-ten ceiling/);
});

test('native Training dossier allows assignment, reassignment and removal with clear live progress', () => {
  const start = main.indexOf('func _build_training_view');
  const end = main.indexOf('func _build_arena_view', start);
  const training = main.slice(start, end);
  assert.match(training, /TrainingStation_%s/);
  assert.match(training, /PALUS · TECHNIQUE/);
  assert.match(training, /LOG CARRY · STRENGTH/);
  assert.match(training, /FOOTWORK · AGILITY/);
  assert.match(training, /SHIELD WALL · DEFENCE/);
  assert.match(training, /SESSIONS · FATIGUE/);
  assert.match(main, /func _on_assign_training_station\(fighter_id: String, selector: OptionButton\)/);
  assert.match(main, /campaign\.assign_training_station\(fighter_id, station_id\)/);
  assert.match(main, /"training", "architect"/);
});

test('Godot Native CI executes the training-specific source contract and real Godot save/progression test', () => {
  assert.match(workflow, /tests\/native-training-facility-progression\.test\.cjs/);
  assert.match(workflow, /res:\/\/tests\/ludus_facility_training_native_test\.gd/);
});
