'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8').replace(/\r\n/g, '\n');
const roadmap = fs.readFileSync(path.join(root, 'ROADMAP.md'), 'utf8').replace(/\r\n/g, '\n');

const scarIds = ['split-brow', 'damaged-knee', 'bruised-ribs', 'nerve-damage', 'shield-arm'];

test('persistent career scars map stable IDs to their anatomical marks', () => {
  assert.match(renderer, /func _draw_wear_and_scars\(/);
  assert.match(renderer, /if scar_value is Dictionary:/);
  assert.match(renderer, /match scar_id:/);
  for (const scarId of scarIds) assert.ok(renderer.includes(`"${scarId}"`), `missing renderer mapping for ${scarId}`);
});

test('unknown typed scars do not receive misleading marks and legacy strings retain compatibility', () => {
  assert.match(renderer, /Unknown typed scars remain in the chronicle/);
  assert.match(renderer, /Compatibility for old\/test-only string entries/);
  assert.match(renderer, /if injury_count > 0:/);
});

test('Godot native tests compare every scar type inside its anatomical pixel region', () => {
  for (const scarId of scarIds) assert.ok(native.includes(`"id": "${scarId}"`), `missing native image case for ${scarId}`);
  assert.match(native, /pixel_renderer\._draw_wear_and_scars\(/);
  assert.match(native, /did not render at its matching anatomical location/);
});

test('the newest numbered roadmap supplement is unique and historical handoffs stay append-only', () => {
  assert.ok(roadmap.includes('preserve the historical docs/ARGOS_HANDOFF.md'));
  const latest = roadmap.match(/\*\*Latest handoff supplement:\*\* \[(docs\/ARGOS_HANDOFF_P(\d+)\.md)\]/);
  assert.ok(latest, 'ROADMAP.md must link one latest numbered handoff supplement');
  assert.equal((roadmap.match(/\*\*Latest handoff supplement:/g) || []).length, 1);
  assert.ok(roadmap.includes('**P271 historical handoff supplement:** [docs/ARGOS_HANDOFF_P271.md]'));
  assert.ok(roadmap.includes('**P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md]'));
  assert.ok(roadmap.includes('**P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md]'));
  assert.ok(roadmap.includes('**P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md]'));
  assert.ok(roadmap.includes('**P282 historical handoff supplement:** [docs/ARGOS_HANDOFF_P282.md]'));
  assert.ok(roadmap.includes('**P238 historical handoff supplement:** [docs/ARGOS_HANDOFF_P238.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P237.md]'));
  assert.ok(roadmap.includes('## P239 — School-specific gait and weight-transfer pass'));
  assert.equal(Number(latest[2]), 285, 'the latest handoff link must point to the current P285 menu checkpoint');
  assert.ok(roadmap.includes('**P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md]'));
  assert.ok(roadmap.includes('**P260 historical handoff supplement:** [docs/ARGOS_HANDOFF_P260.md]'));
});
