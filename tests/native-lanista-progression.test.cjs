'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

test('Lanista progression defines the command, household and influence branches', () => {
  const source = read('scripts/lanista_progression.gd');
  for (const skill of ['mindControl', 'tactician', 'fieldcraft', 'fieldMedic', 'patronage', 'oratory', 'quartermaster', 'stewardship', 'yardPrefect']) {
    assert.ok(source.includes('"id": "' + skill + '"'), 'missing Lanista skill ' + skill);
  }
  assert.ok(source.includes('"choiceGroup": "householdTrainingPolicy"'));
  assert.ok(source.includes('"trainingSessionReduction": yard_prefect'));
  assert.ok(source.includes('"trainingFoodUpkeep": yard_prefect'));
  assert.ok(source.includes('selected_choice_groups[choice_group]'));
  assert.ok(source.includes('House Steward predates Yard Prefect'));
  for (const method of ['normalize(', 'unlock_status(', 'purchase_skill(', 'award_experience(', 'effects(']) {
    assert.ok(source.includes('func ' + method), 'missing Lanista progression method ' + method);
  }
});

test('campaign persistence normalizes and purchases Lanista doctrines safely', () => {
  const store = read('scripts/campaign_store.gd');
  assert.ok(store.includes('lanista_system.normalize('));
  assert.ok(store.includes('func purchase_lanista_skill(skill_id: String)'));
  assert.ok(store.includes('progression.purchase_skill(lanista, skill_id)'));
  assert.ok(store.includes('lanista_effects.get("marketDiscount", 0.0)'));
  assert.ok(store.includes('lanista_effects.get("dailyRecovery", 0)'));
  assert.ok(store.includes('lanista_effects.get("grainReduction", 0)'));
  assert.ok(store.includes('_training_sessions_required(station_level, training_session_reduction)'));
  assert.ok(store.includes('training_food_upkeep > 0'));
  assert.ok(store.includes('missed supervised drills because the household could not provide the extra grain'));
  const weeklyTurn = store.slice(store.indexOf('func advance_week('), store.indexOf('func _base_weather_id('));
  assert.ok(weeklyTurn.indexOf('state["food"] = food') < weeklyTurn.indexOf('_advance_facility_training(roster)'), 'facility-policy food must be deducted after normal weekly provisions and persist in campaign state');
});

test('native game UI applies every Lanista effect and exposes the doctrine screen', () => {
  const main = read('scripts/main.gd');
  for (const required of [
    'func _build_lanista_view()',
    'func _on_purchase_lanista_skill(skill_id: String)',
    'lanista_system.award_experience(lanista_state, lanista_xp)',
    'lanista_effects.get("damageBonus", 0)',
    'lanista_effects.get("defenseBonus", 0)',
    'lanista_effects.get("boutRewardMultiplier", 1.0)',
    'lanista_effects.get("renownMultiplier", 1.0)',
    'Unlock Arena Command in the Lanista doctrine tree',
    'learn.disabled = str(status.get("state", "")) != "available" or combat.is_active()',
    'OTHER POLICY CHOSEN',
    '"exclusive-choice": "The other household policy has already been chosen',
  ]) assert.ok(main.includes(required), 'missing native Lanista integration: ' + required);
});

test('Lanista doctrine screen is captured as a real native UI review', () => {
  const capture = read('tools/capture_ui_review.gd');
  assert.ok(capture.includes('_app.call("show_view", "lanista")'));
  assert.ok(capture.includes('"lanista-doctrines.png"'));
  const workflow = read('.github/workflows/godot-native.yml');
  assert.ok(workflow.includes('art/generated/ui-review/lanista-doctrines.png'));
});

test('Godot Native CI executes the dedicated Lanista regression', () => {
  const workflow = read('.github/workflows/godot-native.yml');
  assert.ok(workflow.includes('tests/lanista_progression_native_test.gd'));
  assert.ok(workflow.includes('tests/native-lanista-progression.test.cjs'));
});
