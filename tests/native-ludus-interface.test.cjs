'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const root = path.resolve(__dirname, '..');
const ui = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/ludus_interface.gd'), 'utf8'));
const scene = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8'));
const main = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8'));
const native = normalizeSourceText(fs.readFileSync(path.join(root, 'tests/ludus_interface_native_test.gd'), 'utf8'));
const capture = normalizeSourceText(fs.readFileSync(path.join(root, 'tools/capture_ludus_canvas.gd'), 'utf8'));
const project = normalizeSourceText(fs.readFileSync(path.join(root, 'project.godot'), 'utf8'));

test('the native game opens at its designed 1600x900 scale to preserve HUD and courtyard readability', () => {
  assert.match(project, /window\/size\/viewport_width=1600/);
  assert.match(project, /window\/size\/viewport_height=900/);
  assert.match(project, /window\/size\/window_width_override=1600/);
  assert.match(project, /window\/size\/window_height_override=900/);
});

test('Step 7 binds the screen-space HUD to real campaign date and resources', () => {
  for (const id of ['HUD_Brand', 'HUD_CampaignDate', 'HUD_Treasury', 'HUD_Grain', 'HUD_Morale']) {
    assert.ok(ui.includes(id), 'missing screen-space HUD field ' + id);
  }
  for (const field of ['year', 'week', 'season', 'denarii', 'renown', 'food', 'morale']) {
    assert.match(ui, new RegExp('_campaign_state\\.get\\("' + field + '"'));
  }
  assert.match(ui, /add_theme_font_size_override\("font_size", font_size\)/);
  assert.match(native, /16 screen-pixel readability target/);
  assert.match(capture, /LUDUS_STEP7_INTERFACE_CAPTURE_OK/);
});

test('Ludus review capture releases temporary Nodes on success and validation failure', () => {
  assert.ok(capture.includes('var _review_store: Node'));
  assert.ok(capture.includes('var _active_viewport: SubViewport'));
  assert.ok(capture.includes('root.add_child(_review_store)'));
  assert.ok(capture.includes('func _finish_capture(exit_code: int) -> void:'));
  assert.ok(capture.includes('_active_viewport.queue_free()'));
  assert.ok(capture.includes('_review_store.queue_free()'));
  assert.ok(capture.includes('_database.queue_free()'));
  assert.ok(capture.includes('await process_frame\n\tquit(exit_code)'));
  assert.ok(capture.includes('call_deferred("_finish_capture", 1)'));
  assert.ok(capture.includes('await _finish_capture(0)'));
});

test('every previous view is reachable from the Ludus bottom bar', () => {
  for (const id of ['estate', 'roster', 'training', 'arena', 'skills', 'improvements', 'market', 'stables', 'rivals', 'legacy']) {
    assert.ok(ui.includes('"id": "' + id + '"'), 'missing bottom route ' + id);
    assert.ok(main.includes('"' + id + '"'), 'main controller no longer exposes ' + id);
  }
  assert.match(ui, /signal navigation_requested\(view_id: String\)/);
  assert.match(ui, /button\.pressed\.connect\(_emit_navigation\.bind\(view_id\)\)/);
  assert.match(main, /ludus_view\.connect\("navigation_requested"/);
});

test('Tablinum and Triclinium lead to real House Improvements and Household screens', () => {
  assert.match(ui, /_add_room_hotspot\("tablinum", Rect2i\(60, 52, 56, 43\)/);
  assert.match(ui, /_add_room_hotspot\("triclinium", Rect2i\(364, 52, 56, 43\)/);
  assert.match(ui, /_add_room_hotspot\("architect", Rect2i\(278, 56, 32, 43\)/);
  assert.match(native, /expected_all_routes/);
  assert.match(main, /func _on_ludus_navigation_requested\(view_id: String\)/);
  assert.match(main, /"improvements", "market", "stables", "rivals", "legacy", "architect"/);
});

test('the native Ludus is exposed as an optional view until Step 8 is approved', () => {
  assert.match(main, /show_view\("estate"\)/);
  assert.match(main, /"ludus": _build_ludus_view\(\)/);
  assert.match(main, /func _build_ludus_view\(\)/);
  assert.match(scene, /INTERFACE_SCRIPT\.new\(\)/);
  assert.match(capture, /ludus-step7-interface-%dx%d\.png/);
});
