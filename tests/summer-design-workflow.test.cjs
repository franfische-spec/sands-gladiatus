'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const workflow = fs.readFileSync(path.join(root, 'docs/SUMMER_ENGINE_WORKFLOW.md'), 'utf8');
const intake = fs.readFileSync(path.join(root, 'art/references/summer/README.md'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'art/references/summer/manifest.template.json'), 'utf8'));
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));
const project = fs.readFileSync(path.join(root, 'project.godot'), 'utf8');
const ci = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

test('Summer remains a companion workflow and Godot remains the sole runtime source of truth', () => {
  assert.match(workflow, /optional design and asset-production companion/);
  assert.match(workflow, /canonical source of truth/);
  assert.match(workflow, /Godot 4\.7\.2/);
  assert.match(workflow, /must not fork the game, replace the current runtime/);
  assert.match(workflow, /32×40 pixel compositions/);
  assert.equal(sprites.pixelArt.width, 32);
  assert.equal(sprites.pixelArt.height, 40);
  assert.match(project, /^run\/max_fps=60$/m);
  assert.match(project, /^common\/physics_ticks_per_second=60$/m);
});

test('Summer references require provenance, explicit usage terms and review before integration', () => {
  assert.match(intake, /pending_review/);
  assert.match(intake, /SHA-256/);
  assert.equal(manifest.assets[0].review_status, 'pending_review');
  assert.equal(manifest.assets[0].approved_by_user, false);
  for (const key of ['summer_library_id', 'generated_at_utc', 'prompt', 'format', 'sha256', 'source_uri', 'usage_terms_returned', 'intended_use', 'production_derivatives']) {
    assert.ok(Object.hasOwn(manifest.assets[0], key), 'missing provenance field: ' + key);
  }
});

test('Summer connector and paid-generation boundaries are documented', () => {
  assert.match(workflow, /https:\/\/mcp\.summerengine\.com\/mcp/);
  assert.doesNotMatch(workflow, /https:\/\/mcp\.summerengine\.com\/chatgpt/);
  assert.match(workflow, /Before any credit-consuming generation[\s\S]*obtain approval/);
  assert.match(workflow, /Do not publish the game/);
});

test('the Summer design workflow contract is part of native Godot CI', () => {
  assert.match(ci, /tests\/summer-design-workflow\.test\.cjs/);
});
