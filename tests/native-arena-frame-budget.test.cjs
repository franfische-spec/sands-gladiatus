'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const stage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');

test('arena reports real frame intervals against the 16.67 ms 60 FPS budget', () => {
  assert.match(stage, /const FRAME_BUDGET_MICROSECONDS := 16667/);
  assert.match(stage, /var _frame_budget_probe_enabled := OS\.is_debug_build\(\)/);
  assert.match(stage, /_frame_budget_window_elapsed >= FRAME_BUDGET_REPORT_INTERVAL/);
  assert.match(stage, /_frame_budget_samples_us\.append\(maxi\(1, int\(round\(delta \* 1000000\.0\)\)\)\)/);
  assert.match(stage, /ARENA_FRAME_BUDGET context=%s samples=%d p95=%.2fms p99=%.2fms max=%.2fms over_16_67ms=%d/);
});

test('arena profiler calculates percentile and missed-budget counts from sorted samples', () => {
  assert.match(stage, /func _frame_budget_snapshot\(samples: PackedInt64Array\) -> Dictionary/);
  assert.match(stage, /sorted_samples\.sort\(\)/);
  assert.match(stage, /"p95_us": sorted_samples\[p95_index\]/);
  assert.match(stage, /"p99_us": sorted_samples\[p99_index\]/);
  assert.match(stage, /if frame_time_us > FRAME_BUDGET_MICROSECONDS:[\s\S]*?over_budget_frames \+= 1/);
});


test('arena frame-budget probe can be explicitly enabled and retains named report windows', () => {
  assert.match(stage, /func configure_frame_budget_probe\(context: String\) -> void/);
  assert.match(stage, /func get_frame_budget_reports\(\) -> Array/);
  assert.match(stage, /_frame_budget_reports\.append\(budget\.duplicate\(true\)\)/);
  assert.match(stage, /_frame_budget_context,/);
});

test('sustained 1v1, 3v3 and 5v5 Arena profile uses timed rendered windows and machine-readable p95 output', () => {
  assert.ok(fs.existsSync(path.join(root, 'tools', 'profile_arena_frame_budget.gd')));
  const profiler = fs.readFileSync(path.join(root, 'tools', 'profile_arena_frame_budget.gd'), 'utf8');
  assert.match(profiler, /PROFILE_DURATION_USEC := 11000000/);
  assert.match(profiler, /MINIMUM_REPORTS := 2/);
  assert.match(profiler, /Time\.get_ticks_usec\(\)/);
  assert.match(profiler, /simulator\.step\(COMBAT_SCRIPT\.LIVE_STEP\)/);
  assert.match(profiler, /simulation_accumulator \+= frame_delta_seconds/);
  assert.match(profiler, /while simulator\.is_active\(\) and simulation_accumulator >= COMBAT_SCRIPT\.LIVE_STEP/);
  assert.match(profiler, /ARENA_BENCHMARK_RESULT context=%s window=%d samples=%d p95_ms=%.2f p99_ms=%.2f max_ms=%.2f over_16_67ms=%d/);
  for (const scenario of ['1v1', '3v3', '5v5']) assert.ok(profiler.includes('"id": "' + scenario + '"'));
});

test('Arena caches stable amphitheatre scenery offscreen and keeps combat overlays live', () => {
  assert.match(stage, /var _backdrop_viewport: SubViewport/);
  assert.match(stage, /var _backdrop_renderer: ArenaStage/);
  assert.match(stage, /var _is_backdrop_renderer := false/);
  assert.match(stage, /viewport\.render_target_update_mode = SubViewport\.UPDATE_ONCE/);
  assert.match(stage, /RenderingServer\.frame_post_draw\.connect\(_on_backdrop_cache_frame_drawn, CONNECT_ONE_SHOT\)/);
  assert.match(stage, /draw_texture\(_backdrop_viewport\.get_texture\(\), Vector2\.ZERO, Color\.WHITE\)/);
  assert.match(stage, /func _draw_arena_backdrop\(\) -> void/);
  assert.match(stage, /if _is_backdrop_renderer:\s*\n\s*return/);
  assert.match(stage, /func _refresh_backdrop_cache\(\) -> void[\s\S]*?_backdrop_renderer\._weather = _weather[\s\S]*?_backdrop_viewport\.render_target_update_mode = SubViewport\.UPDATE_ONCE/);
  assert.match(stage, /func _notification\(what: int\) -> void:[\s\S]*?_backdrop_viewport\.size = Vector2i[\s\S]*?_refresh_backdrop_cache\(\)/);
  assert.match(stage, /var _crowd_overlay: ArenaCrowdOverlay/);
  assert.match(stage, /_crowd_overlay = CROWD_OVERLAY_SCRIPT\\.new\\(\\)/);
  assert.match(stage, /func set_reduced_motion\\(value: bool\\) -> void:[\\s\\S]*?_crowd_overlay\\.set_reduced_motion\\(value\\)/);
  assert.doesNotMatch(stage, /_ambient_redraw_clock/);
  assert.doesNotMatch(stage, /renderer\\.size = Vector2\\(viewport\\.size\\)/);
  assert.doesNotMatch(stage, /_backdrop_renderer\\.size = Vector2\\(_backdrop_viewport\\.size\\)/);
  const crowd = fs.readFileSync(path.join(root, 'scripts', 'arena_crowd_overlay.gd'), 'utf8');
  assert.match(crowd, /_ambient_redraw_clock >= 1\\.0 \\/ 12\\.0[\\s\\S]*?queue_redraw\\(\\)/);
  assert.match(stage, /func _draw_amphitheatre\\(w: float, h: float\\) -> void[\\s\\S]*?for tier in range\\(6\\)/);
  const amphitheatreStart = stage.indexOf('func _draw_amphitheatre(');
  const amphitheatreEnd = stage.indexOf('func _draw_track_wall(', amphitheatreStart);
  assert.ok(amphitheatreStart >= 0 && amphitheatreEnd > amphitheatreStart);
  assert.doesNotMatch(stage.slice(amphitheatreStart, amphitheatreEnd), /_draw_audience_row/);
});
