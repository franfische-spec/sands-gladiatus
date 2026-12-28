'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const overlay = fs.readFileSync(path.join(root, 'scripts', 'arena_status_overlay.gd'), 'utf8');
const stage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');

test('combat status overlay normalizes and renders compact health and stamina bars', () => {
  assert.ok(overlay.includes('static func normalized_ratio(current: float, maximum: float) -> float'));
  assert.ok(overlay.includes('"healthRatio": normalized_ratio'));
  assert.ok(overlay.includes('"staminaRatio": normalized_ratio'));
  assert.ok(overlay.includes('func status_snapshot() -> Array[Dictionary]'));
  assert.ok(overlay.includes('func clear_statuses()'));
  assert.ok(overlay.includes('draw_rect('));
  assert.ok(overlay.includes('HEALTH_COLOR'));
  assert.ok(overlay.includes('STAMINA_COLOR'));
  assert.ok(overlay.includes('const BAR_HEIGHT := 6.0'));
  assert.ok(overlay.includes('const PLATE_HEIGHT := 18.0'));
});

test('ArenaStage anchors overlay above solo and team fighters using live combat values', () => {
  assert.ok(stage.includes('const STATUS_OVERLAY_SCRIPT = preload("res://scripts/arena_status_overlay.gd")'));
  assert.ok(stage.includes('CombatantStatusOverlay'));
  assert.ok(stage.includes('z_index = 2047'));
  assert.ok(stage.includes('mouse_filter = Control.MOUSE_FILTER_IGNORE'));
  assert.ok(stage.includes('func _build_actor_status_entry(actor: Dictionary, fighter: PixelFighter, is_enemy: bool) -> Dictionary'));
  assert.ok(stage.includes('"hp": float(actor.get("hp"'));
  assert.ok(stage.includes('"stamina": float(actor.get("stamina"'));
  assert.ok(stage.includes('clampf(16.0 * fighter_scale, 48.0, 84.0)'));
  assert.ok(stage.includes('status_entries.append(_build_actor_status_entry'));
  assert.ok(stage.includes('_status_overlay.set_statuses(status_entries)'));
  assert.ok(stage.includes('_status_overlay.clear_statuses()'));
});

test('shifted plates keep a team-colored connector drawn after all plates (P271)', () => {
  assert.ok(overlay.includes('static func find_clear_status_center(center: Vector2, width: float, occupied_plates: Array[Rect2], entry_count: int) -> Vector2'));
  assert.ok(overlay.includes('connectors.append({"from": anchor, "to": center, "color": accent})'));
  const lastBarDraw = overlay.indexOf('_draw_resource_bar(origin + Vector2(0.0, 8.0), width, stamina_ratio, STAMINA_COLOR, STAMINA_BACK)');
  const connectorDraw = overlay.indexOf('draw_line(from_point, to_point, connector_color, 1.0, false)');
  assert.ok(lastBarDraw > 0, 'plate body drawing must exist before the connector pass');
  assert.ok(connectorDraw > lastBarDraw, 'connectors must be drawn after every plate so later plates cannot paint over them');
  assert.ok(overlay.includes('connector_color.a = 0.85'));
});

test('Native CI runs the overlay regression and its live-scene native test', () => {
  assert.ok(workflow.includes('tests/native-arena-status-overlay.test.cjs'));
  assert.ok(workflow.includes('tests/arena_status_overlay_native_test.gd'));
});
