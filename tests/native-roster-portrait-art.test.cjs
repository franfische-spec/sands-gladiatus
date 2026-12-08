'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8');
const viewPath = path.join(root, 'scripts/fighter_portrait_view.gd');
const view = fs.existsSync(viewPath) ? fs.readFileSync(viewPath, 'utf8') : '';
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ui_review.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));

function functionBlock(source, declaration) {
  const start = source.indexOf(declaration);
  assert.ok(start >= 0, 'missing function ' + declaration);
  const next = source.indexOf('\nfunc ', start + declaration.length);
  return source.slice(start, next < 0 ? source.length : next);
}

test('portrait renderer declares a native 64x64 canvas and preserves 32x40 combat cells', () => {
  assert.match(renderer, /const PORTRAIT_SIZE := 64/);
  assert.match(renderer, /func render_portrait\(fighter: Dictionary, expression: String = "healthy"\) -> Image/);
  assert.match(renderer, /Image\.create\(PORTRAIT_SIZE, PORTRAIT_SIZE, false, Image\.FORMAT_RGBA8\)/);
  assert.match(renderer, /const GRID_W := 32/);
  assert.match(renderer, /const GRID_H := 40/);
});

test('roster portrait generation is independent from enlarged combat frames', () => {
  const portrait = functionBlock(renderer, 'func render_portrait(');
  assert.doesNotMatch(portrait, /render_frame\s*\(/);
  assert.doesNotMatch(portrait, /render_silhouette\s*\(/);
  assert.match(portrait, /_draw_portrait_bust/);
});

test('portrait base is one authored bust connecting head, neck, shoulders and torso', () => {
  assert.match(renderer, /func _draw_portrait_bust/);
  assert.match(renderer, /func _draw_portrait_head/);
  assert.match(renderer, /func _draw_portrait_arms/);
  assert.match(renderer, /func _draw_portrait_school_gear/);
  assert.match(native, /portrait_image_components/);
  assert.match(native, /disconnected body parts in roster portrait/);
});

test('all sixteen school kits supply portrait-specific equipment identity', () => {
  assert.equal(Object.keys(sprites.kits).length, 16);
  for (const [school, kit] of Object.entries(sprites.kits)) {
    assert.ok(kit.helmet && kit.weapon && kit.shield, school + ' must retain its helmet, weapon and shield identity');
  }
  assert.match(renderer, /kit\.get\("helmet"/);
  assert.match(renderer, /kit\.get\("weapon"/);
  assert.match(renderer, /kit\.get\("shield"/);
});

test('healthy, hurt, proud and broken portrait expressions are authored states', () => {
  const portrait = functionBlock(renderer, 'func render_portrait(');
  const expressionRenderer = functionBlock(renderer, 'func _draw_portrait_expression(');
  for (const expression of ['healthy', 'hurt', 'proud', 'broken']) {
    assert.ok(expressionRenderer.includes('"' + expression + '"'), 'missing portrait expression ' + expression);
  }
  assert.match(portrait, /_draw_portrait_expression/);
});

test('portrait identity variation is deterministic and does not modify combat stats', () => {
  const portrait = functionBlock(renderer, 'func render_portrait(');
  assert.match(portrait, /fighter\.get\("id"/);
  assert.match(portrait, /_hash_string/);
  assert.match(renderer, /func _draw_portrait_individuality/);
  assert.match(native, /portrait variation is deterministic/);
});

test('roster portraits retain scars, injuries and champion honours as visible marks', () => {
  assert.match(renderer, /func _draw_portrait_individuality/);
  assert.match(renderer, /fighter\.get\("scars", \[\]\)/);
  assert.match(renderer, /fighter\.get\("injuries", \[\]\)/);
  assert.match(renderer, /honorTitle|visualChampion|isChampion/);
});

test('dedicated portrait view uses crisp nearest-neighbour TextureRect rendering', () => {
  assert.match(view, /^extends TextureRect/);
  assert.match(view, /TEXTURE_FILTER_NEAREST/);
  assert.match(view, /renderer\.render_portrait\(fighter, expression\)/);
  assert.match(view, /ImageTexture\.create_from_image/);
});

test('the roster dossier uses the authored portrait view instead of the combat sprite view', () => {
  assert.match(main, /const PORTRAIT_VIEW_SCRIPT = preload\("res:\/\/scripts\/fighter_portrait_view\.gd"\)/);
  const roster = functionBlock(main, 'func _build_roster_view()');
  assert.match(roster, /PORTRAIT_VIEW_SCRIPT\.new\(\)/);
  assert.doesNotMatch(roster, /SPRITE_VIEW_SCRIPT\.new\(\)/);
  assert.match(roster, /RosterPortraitImage_%s/);
});

test('the native roster capture validates three real 64x64 portrait images in CI', () => {
  assert.match(capture, /RosterPortraitImage_\*/);
  assert.match(capture, /roster_portraits\.size\(\) < 3/);
  assert.match(capture, /portrait_texture\.get_width\(\) != 64/);
  assert.match(capture, /portrait_texture\.get_height\(\) != 64/);
  assert.match(workflow, /tests\/native-roster-portrait-art\.test\.cjs/);
});
