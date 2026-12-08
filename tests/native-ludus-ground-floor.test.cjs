const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const layout = JSON.parse(fs.readFileSync(path.join(root, 'data/ludus_layout.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog.json'), 'utf8'));
const script = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ludus_canvas.gd'), 'utf8');

test('Ludus ground-floor layout is a 480x270 coordinate source with the six exact mockup bays', () => {
  assert.deepEqual(layout.canvas, { width: 480, height: 270 });
  assert.equal(layout.ground_floor.y, 105);
  assert.equal(layout.ground_floor.height, 67);
  const expected = [
    ['medicus', 8, 'medicus'],
    ['kitchen', 70, 'kitchen'],
    ['granary', 132, 'granary'],
    ['armory', 290, 'armory'],
    ['bathhouse_plot', 352, 'baths'],
    ['doctore', 414, 'doctore'],
  ];
  assert.equal(layout.ground_floor.room_bays.length, 6);
  for (let i = 0; i < expected.length; i++) {
    const [id, x, upgrade] = expected[i];
    const room = layout.ground_floor.room_bays[i];
    assert.equal(room.id, id);
    assert.equal(room.x, x);
    assert.equal(room.y, 105);
    assert.equal(room.width, 58);
    assert.equal(room.height, 67);
    assert.equal(room.upgrade_id, upgrade);
    assert.deepEqual(room.frame, { x: x - 3, y: 113, width: 64, height: 59 });
    assert.deepEqual(room.interior, { x, y: 124, width: 58, height: 48 });
  }
});

test('all ground-floor room IDs map to existing campaign upgrade keys', () => {
  for (const room of layout.ground_floor.room_bays) {
    assert.ok(catalog.upgrades[room.upgrade_id], 'missing upgrade key: ' + room.upgrade_id);
  }
  const barracks = layout.ground_floor.barracks;
  assert.equal(barracks.id, 'barracks');
  assert.equal(barracks.upgrade_id, 'barracks');
  assert.ok(catalog.upgrades.barracks);
  assert.deepEqual(barracks.frame, { x: 193, y: 113, width: 94, height: 59 });
  assert.deepEqual(barracks.interior, { x: 198, y: 118, width: 84, height: 54 });
  assert.deepEqual(barracks.cell_bars.rails, [130, 150]);
});

test('scene loads its room positions from JSON and renders only campaign-built facilities', () => {
  assert.match(script, /LUDUS_LAYOUT_PATH := "res:\/\/data\/ludus_layout\.json"/);
  assert.match(script, /func _load_ground_floor_layout\(\)/);
  assert.match(script, /func configure_campaign_state\(campaign_state: Dictionary(?:, sprite_data: Dictionary = \{\})?\)/);
  assert.match(script, /var room_level := int\(_campaign_upgrades\.get\(upgrade_id, 0\)\)/);
  assert.match(script, /func _draw_bricked_door\(interior: Rect2i\)/);
  assert.match(script, /func is_bricked\(\) -> bool/);
  assert.match(script, /func is_open_parcel\(\) -> bool/);
  assert.match(script, /func get_ground_floor_room\(room_id: String\) -> Node2D/);
});

test('built rooms use distinct furniture and looped workers; the empty plot stays a buildable parcel', () => {
  for (const drawMethod of [
    '_draw_medicus',
    '_draw_kitchen',
    '_draw_granary',
    '_draw_armory',
    '_draw_doctore',
    '_draw_baths',
    '_draw_barracks',
    '_draw_empty_plot',
    '_draw_worker',
  ]) assert.match(script, new RegExp('func ' + drawMethod + '\\('));
  assert.match(script, /func _process\(delta: float\)/);
  assert.match(script, /action_clock >= 0\.34/);
  assert.match(script, /action_frame = 1 - action_frame/);
  assert.match(script, /room_kind == "parcel_or_baths" and upgrade_level <= 0/);
  assert.match(script, /const WORKER_PIXEL_SCALE := 0\.5/);
  assert.match(script, /const WORKER_SOURCE_WIDTH := 32/);
  assert.match(script, /const WORKER_SOURCE_HEIGHT := 40/);
  assert.match(script, /var worker_width := roundi\(float\(WORKER_SOURCE_WIDTH\) \* WORKER_PIXEL_SCALE\)/);
  assert.match(script, /var worker_height := roundi\(float\(WORKER_SOURCE_HEIGHT\) \* WORKER_PIXEL_SCALE\)/);
  assert.match(script, /var worker_x := interior\.position\.x \+ interior\.size\.x - worker_width - 2/);
  assert.match(script, /var worker_y := interior\.position\.y \+ interior\.size\.y - worker_height/);
  assert.match(script, /Vector2\.ONE \* WORKER_PIXEL_SCALE/);
  assert.match(script, /draw_set_transform\(Vector2\.ZERO, 0\.0, Vector2\.ONE\)/);
  assert.match(script, /if upgrade_level <= 0:\s+_draw_bricked_door\(interior\)/);
});

test('Step 6 screenshot uses real review-roster fighters and captures both desktop sizes', () => {
  assert.match(capture, /REVIEW_CAMPAIGN_STATE/);
  assert.match(capture, /"medicus": 2/);
  assert.match(capture, /"barracks": 2/);
  assert.match(capture, /scene\.configure_campaign_state\(review_state, _database\.sprites\)/);
  assert.match(capture, /Vector2i\(1600, 900\)/);
  assert.match(capture, /Vector2i\(1920, 1080\)/);
  assert.match(capture, /ludus-step6-yard-%dx%d\.png/);
});
