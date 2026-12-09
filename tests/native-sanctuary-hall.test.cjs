'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const store = fs.readFileSync(path.join(root, 'scripts/campaign_store.gd'), 'utf8');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const yard = fs.readFileSync(path.join(root, 'scripts/ludus_training_yard.gd'), 'utf8');
const scene = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ui_review.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/ludus_sanctuary_hall_native_test.gd'), 'utf8');

test('sanctuary rituals are optional, cooldown-limited and context-aware', () => {
  assert.match(store, /func pray_at_sanctuary\(fighter_id: String, intention: String\)/);
  assert.match(store, /day - last_prayer_day < 7/);
  assert.match(store, /func remember_at_sanctuary\(fighter_id: String\)/);
  assert.match(store, /sanctuaryVisits/);
  assert.match(store, /sanctuaryRemembrances/);
  assert.match(native, /Personal seven-day prayer cooldown was not enforced/);
  assert.match(native, /duplicate remembrance/);
});

test('architect hall and legacy memorial ledger migrate in both directions', () => {
  assert.match(store, /facility_id == "hallOfChampions"/);
  assert.match(store, /buildings\["hallOfChampions"\] = 1/);
  assert.match(store, /func commission_champion_monument\(fighter_id: String, kind: String\)/);
  assert.match(main, /func _build_champions_hall_view\(\)/);
  assert.match(main, /ChampionMemorial_%s/);
  assert.match(main, /ENTER HALL OF CHAMPIONS/);
  assert.match(native, /Older built Hall did not migrate/);
});

test('legacy unavailable actions explain themselves instead of failing silently', () => {
  assert.match(main, /recruit_label = "LUDUS FULL"/);
  assert.match(main, /recruit_label = "NEED 70"/);
  assert.match(main, /adopt\.tooltip_text = "Trust score %d of 55 required\."/);
  assert.match(main, /label = "NEED %d" % cost/);
  assert.match(main, /commission_label = "NEED %d" % cost/);
  assert.match(main, /"funds": "The house lacks the %d denarii for that honour\."/);
  assert.match(main, /"funds": "Commissioning that memorial requires %d denarii\."/);
  assert.match(main, /"trust": "Trust is not yet earned/);
  assert.match(main, /The ludus is full\. Commission courtyard space/);
});

test('sanctuary remembrance failures surface a dialog like prayer failures', () => {
  assert.match(main, /"already-remembered": "That gladiator has already been remembered\."/);
  assert.match(main, /_on_sanctuary_remembrance[\s\S]{0,900}AcceptDialog/);
});

test('pixel-yard memorial facade consumes saved champion identities and monument types', () => {
  assert.match(yard, /hall_monuments: Array = \[\]/);
  assert.match(yard, /func get_hall_monument_ids\(\)/);
  assert.match(yard, /var kind := str\(monument\.get\("kind"/);
  assert.match(scene, /hall.*monuments/);
  assert.match(native, /actual saved memorial identities/);
});

test('sanctuary and Hall UI captures are required in native CI', () => {
  assert.match(capture, /"sanctuary\.png"/);
  assert.match(capture, /"hall-of-champions\.png"/);
  assert.match(workflow, /art\/generated\/ui-review\/sanctuary\.png/);
  assert.match(workflow, /art\/generated\/ui-review\/hall-of-champions\.png/);
  assert.match(workflow, /tests\/native-sanctuary-hall\.test\.cjs/);
  assert.match(workflow, /res:\/\/tests\/ludus_sanctuary_hall_native_test\.gd/);
});
