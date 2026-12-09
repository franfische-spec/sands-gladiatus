'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog.json'), 'utf8'));
const store = fs.readFileSync(path.join(root, 'scripts/campaign_store.gd'), 'utf8');
const scene = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const yard = fs.readFileSync(path.join(root, 'scripts/ludus_training_yard.gd'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'scripts/ludus_interface.gd'), 'utf8');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/ludus_architect_native_test.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ludus_architect.gd'), 'utf8');

test('architect unavailable actions state their cost or vacancy reason', () => {
  assert.match(main, /yard_label = "NEED %d" % next_expansion_cost/);
  assert.match(main, /buy_label = "NEED %d" % price/);
  assert.match(main, /assign_label = "NO ROOMS"/);
  assert.match(main, /assign_label = "NO VACANCY"/);
  assert.match(main, /"funds": "Commissioning that facility requires %d denarii\."/);
  assert.match(main, /"funds": "Expanding the courtyard requires %d denarii\."/);
  assert.match(main, /"no-vacant-chamber": "Every private chamber is occupied\."/);
  assert.match(main, /That gladiator has no private chamber to vacate\./);
});

test('new campaigns start at fifteen housed gladiators and can expand progressively to fifty', () => {
  assert.equal(catalog.ludusConstruction.yardExpansion.maxLevel, 7);
  assert.equal(catalog.ludusConstruction.yardExpansion.capacityPerLevel, 5);
  assert.equal(catalog.ludusConstruction.yardExpansion.costs.length, 7);
  assert.match(store, /return mini\(50, 15 \+ barracks_level \* 2 \+ yard_level \* 5\)/);
  assert.match(store, /func purchase_yard_expansion\(catalog: Dictionary\)/);
  assert.match(store, /func get_housed_fighter_count\(\)/);
  assert.match(native, /start_capacity=15 max_capacity=50/);
  for (let i = 1; i < catalog.ludusConstruction.yardExpansion.costs.length; i++) {
    assert.ok(catalog.ludusConstruction.yardExpansion.costs[i] > catalog.ludusConstruction.yardExpansion.costs[i - 1]);
  }
});

test('all optional Ludus extras are priced and commissioned through the architect', () => {
  const facilities = catalog.ludusConstruction.facilities;
  for (const id of ['sanctuary', 'privateChambers', 'hallOfChampions', 'palusLine', 'logCarry', 'footworkLanes', 'shieldWall']) {
    assert.ok(facilities[id], 'missing architect plan ' + id);
    assert.ok(facilities[id].costs.length && facilities[id].costs.every(cost => Number.isInteger(cost) && cost > 0));
  }
  assert.match(store, /func purchase_ludus_facility\(facility_id: String, catalog: Dictionary\)/);
  assert.match(store, /func assign_private_chamber\(fighter_id: String\)/);
  assert.match(main, /func _build_architect_view\(\)/);
  assert.match(main, /COMMISSION · %d DEN\./);
  assert.match(main, /ASSIGN ROOM/);
});

test('the architect is an authored pixel character beside the domina and directly clickable', () => {
  assert.match(scene, /_add_tribune_element\("Architect", "architect", Vector2\(280, 57\), 1\)/);
  assert.match(scene, /func _draw_architect\(\)/);
  assert.match(ui, /_add_room_hotspot\("architect", Rect2i\(278, 56, 32, 43\)/);
  assert.match(native, /beside the domina on the upper floor/);
});

test('the expanded yard renders up to fifty authentic sprites in Y-sorted rows', () => {
  assert.match(yard, /const MAX_VISIBLE_FIGHTERS := 50/);
  assert.match(yard, /const BASE_YARD_CAPACITY := 15/);
  assert.match(yard, /fighter_layer\.y_sort_enabled = true/);
  assert.match(yard, /func _station_for_roster_index\(index: int, visible_count: int = -1, compact_previews: bool = false\)/);
  assert.match(yard, /func get_fighter_capacity\(\)/);
  assert.match(native, /get_fighter_count/);
  assert.match(native, /get_omitted_fighter_count/);
  assert.match(native, /exact 16x20 nearest-neighbour texture/);
});

test('purchased buildings and training stations become visible native pixel structures', () => {
  assert.match(scene, /func _draw_private_chambers\(\)/);
  assert.match(yard, /func _draw_commissioned_facilities\(/);
  for (const id of ['sanctuary', 'hallOfChampions', 'palusLine', 'logCarry', 'footworkLanes', 'shieldWall']) {
    assert.ok(yard.includes('"' + id + '"'), 'missing visual facility ' + id);
  }
  assert.match(capture, /ludus-step8-architect-expansion-%dx%d\.png/);
});
