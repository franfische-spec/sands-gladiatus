'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const stage = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'arena_stage.gd'), 'utf8');

test('team arena retains the visual catalogue for actors entering after deployment', () => {
  assert.match(stage, /var _team_sprite_catalog: Dictionary = \\{\\}/);
  assert.match(stage, /func setup_team_fighters\\([\\s\\S]*?_team_sprite_catalog = sprite_data\\.duplicate\\(true\\)/);
  assert.match(stage, /var visual_catalog := sprite_data[\\s\\S]*?if visual_catalog\\.is_empty\\(\\):[\\s\\S]*?visual_catalog = _team_sprite_catalog/);
  assert.match(stage, /fighter\\.configure\\(actor, visual_catalog, is_enemy, is_enemy, _team_display_scale\\)/);
});

test('an explicitly supplied updated catalogue replaces the retained snapshot', () => {
  assert.match(stage, /elif visual_catalog != _team_sprite_catalog:[\\s\\S]*?_team_sprite_catalog = visual_catalog\\.duplicate\\(true\\)/);
});
