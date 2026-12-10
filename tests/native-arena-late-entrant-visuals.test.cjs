'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const stage = normalizeSourceText(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'arena_stage.gd'), 'utf8'));

test('team arena retains the visual catalogue for actors entering after deployment', () => {
  assert.ok(stage.includes('var _team_sprite_catalog: Dictionary = {}'));
  assert.ok(stage.includes('_team_sprite_catalog = sprite_data.duplicate(true)'));
  assert.ok(stage.includes('if visual_catalog.is_empty():\n\t\tvisual_catalog = _team_sprite_catalog'));
  assert.ok(stage.includes('fighter.configure(actor, visual_catalog, is_enemy, is_enemy, _team_display_scale)'));
});

test('an explicitly supplied updated catalogue replaces the retained snapshot', () => {
  assert.ok(stage.includes('elif visual_catalog != _team_sprite_catalog:\n\t\t_team_sprite_catalog = visual_catalog.duplicate(true)'));
});
