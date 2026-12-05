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
  assert.match(stage, /ARENA_FRAME_BUDGET samples=%d p95=%.2fms p99=%.2fms max=%.2fms over_16_67ms=%d/);
});

test('arena profiler calculates percentile and missed-budget counts from sorted samples', () => {
  assert.match(stage, /func _frame_budget_snapshot\(samples: PackedInt64Array\) -> Dictionary/);
  assert.match(stage, /sorted_samples\.sort\(\)/);
  assert.match(stage, /"p95_us": sorted_samples\[p95_index\]/);
  assert.match(stage, /"p99_us": sorted_samples\[p99_index\]/);
  assert.match(stage, /if frame_time_us > FRAME_BUDGET_MICROSECONDS:[\s\S]*?over_budget_frames \+= 1/);
});
