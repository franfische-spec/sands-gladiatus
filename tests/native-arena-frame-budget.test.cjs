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
