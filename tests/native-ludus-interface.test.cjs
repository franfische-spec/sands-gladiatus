'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ui = fs.readFileSync(path.join(root, 'scripts/ludus_interface.gd'), 'utf8');
const scene = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ludus_canvas.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const nativeTest = fs.readFileSync(path.join(root, 'tests/ludus_interface_native_test.gd'), 'utf8');

test('Step 7 renders campaign-backed HUD text in screen-space, not on the scaled pixel canvas', () => {
  assert.match(ui, /func _refresh_campaign_text\(\)/);
  for (const field of ['year', 'week', 'season', 'denarii', 'renown']) {
    assert.match(ui, new RegExp('_campaign_state\\.get\\("' + field + '"'));
  }
  assert.match(ui, /HUD_Brand/);
  assert.match(ui, /HUD_CampaignDate/);
  assert.match(ui, /HUD_Treasury/);
  assert.match(ui, /add_theme_font_size_override\("font_size", 16\)/);
  assert.match(scene, /_interface_layer\.call\("set_canvas_frame", get_canvas_rect\(\), get_integer_scale\(\)\)/);
  assert.match(ui, /_canvas_rect\.position \+ Vector2\(0\.0, 250\.0 \* scale_value\)/);
  assert.match(scene, /_interface_layer\.call\("configure_campaign_state", campaign_state\)/);
  assert.match(scene, /_interface_layer\.call\("set_canvas_frame", get_canvas_rect\(\), get_integer_scale\(\)\)/);
});

test('bottom navigation emits only existing main-view IDs and END WEEK has its own campaign signal', () => {
  const expected = ['estate', 'roster', 'training', 'improvements', 'market', 'arena'];
  for (const id of expected) assert.match(ui, new RegExp('"id": "' + id + '"'));
  assert.match(ui, /signal navigation_requested\(view_id: String\)/);
  assert.match(ui, /signal advance_week_requested/);
  assert.match(ui, /_advance_button\.pressed\.connect\(_emit_advance_week\)/);
  assert.match(scene, /signal navigation_requested\(view_id: String\)/);
  assert.match(scene, /signal advance_week_requested/);
  assert.match(scene, /_interface_layer\.connect\("navigation_requested"/);
  assert.match(scene, /_interface_layer\.connect\("advance_week_requested"/);
  const router = main.slice(main.indexOf('func show_view'), main.indexOf('func _make_house_crest'));
  for (const id of ['estate', 'stables', 'roster', 'training', 'arena', 'skills', 'improvements', 'market', 'rivals', 'legacy']) {
    assert.match(router, new RegExp('"' + id + '"'));
  }
  const oldNavigation = main.slice(main.indexOf('func _build_navigation'), main.indexOf('func show_view'));
  for (const id of ['estate', 'roster', 'training', 'arena', 'skills', 'improvements', 'market', 'rivals', 'legacy']) {
    assert.match(oldNavigation, new RegExp('\\["' + id + '"'));
  }
});

test('Tablinum and Triclinium are clickable at the authored logical room bounds', () => {
  assert.match(ui, /Rect2i\(60, 52, 56, 43\)/);
  assert.match(ui, /Rect2i\(364, 52, 56, 43\)/);
  assert.match(ui, /_add_room_hotspot\("tablinum".*"improvements"\)/);
  assert.match(ui, /_add_room_hotspot\("triclinium".*"legacy"\)/);
  assert.match(ui, /tooltip_text = tooltip/);
  assert.match(ui, /focus_mode = Control\.FOCUS_ALL/);
  assert.match(ui, /mouse_default_cursor_shape = Control\.CURSOR_POINTING_HAND/);
  assert.match(nativeTest, /TablinumHotspot|tablinum/);
  assert.match(nativeTest, /Triclinium|triclinium/);
});

test('capture fixture uses a real campaign factory and saves both Step 6 yard and Step 7 interface at 3x/4x', () => {
  assert.match(capture, /STORE_SCRIPT = preload\("res:\/\/scripts\/campaign_store\.gd"\)/);
  assert.match(capture, /create_new_campaign\(_database\)/);
  assert.match(capture, /review_state\["denarii"\] = 280/);
  assert.match(capture, /review_state\["renown"\] = 12/);
  assert.match(capture, /HUD_CampaignDate/);
  assert.match(capture, /ludus-step6-yard-%dx%d\.png/);
  assert.match(capture, /ludus-step7-interface-%dx%d\.png/);
  assert.match(capture, /ludus-step7-interface-%dx%d\.png/);
  assert.match(workflow, /tests\/native-ludus-interface\.test\.cjs/);
  assert.match(workflow, /res:\/\/tests\/ludus_interface_native_test\.gd/);
  assert.match(workflow, /ludus-step7-interface-1600x900\.png/);
  assert.match(workflow, /ludus-step7-interface-1920x1080\.png/);
});
