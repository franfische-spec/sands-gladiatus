'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');
const root = path.join(__dirname, '..');
const renderer = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8'));
const native = normalizeSourceText(fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8'));
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));

const PHYSIQUES = ['lean', 'athletic', 'stocky', 'heavy'];
const DIMENSIONS = ['torsoWidth', 'waistWidth', 'armWidth', 'shoulderSpan', 'legWidth', 'torsoHeight', 'legHeight'];
const SCHOOLS = Object.keys(sprites.kits).sort();

function parseOffsetBlock(name) {
  const start = renderer.indexOf(`const ${name} := {`);
  assert.ok(start >= 0, `missing ${name}`);
  const end = renderer.indexOf('\n}', start);
  const block = renderer.slice(start, end);
  const result = {};
  for (const line of block.split('\n')) {
    const match = line.match(/^\s*"([a-z_]+)": \{([^}]*)\}/);
    if (!match) continue;
    const entry = {};
    for (const pair of match[2].matchAll(/"([A-Za-z]+)": (-?\d+)/g)) entry[pair[1]] = Number(pair[2]);
    result[match[1]] = entry;
  }
  return result;
}

const offsets = parseOffsetBlock('CLASS_SILHOUETTE_OFFSETS');
const floors = parseOffsetBlock('PHYSIQUE_SILHOUETTE_FLOORS');

const profileFunctionStart = renderer.indexOf('func _physique_profile(');
const profileFunctionEnd = renderer.indexOf('\nfunc _stance_profile(', profileFunctionStart);
assert.ok(profileFunctionStart >= 0 && profileFunctionEnd > profileFunctionStart, 'missing _physique_profile function');
const profileFunctionSource = renderer.slice(profileFunctionStart, profileFunctionEnd);

function parseBaseProfile(physique) {
  const aliases = {
    lean: '"lean", "lithe", "slight"',
    athletic: '"athletic"',
    stocky: '"stocky", "compact"',
    heavy: '"heavy", "powerful", "muscular"'
  };
  const pattern = new RegExp(`${aliases[physique].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:[\\s\\S]*?profile = \\{\\s*"torsoWidth": (\\d+), "waistWidth": (\\d+), "armWidth": (\\d+), "shoulderSpan": (\\d+), "legWidth": (\\d+), "shoulderCaps": false, "torsoHeight": (\\d+), "legHeight": (\\d+)\\s*\\}`);
  const match = profileFunctionSource.match(pattern);
  assert.ok(match, `missing base profile for ${physique}`);
  return {
    torsoWidth: Number(match[1]), waistWidth: Number(match[2]), armWidth: Number(match[3]),
    shoulderSpan: Number(match[4]), legWidth: Number(match[5]), torsoHeight: Number(match[6]), legHeight: Number(match[7])
  };
}

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function renderedDimensions(school, physique) {
  const profile = { ...parseBaseProfile(physique) };
  for (const dimension of DIMENSIONS) profile[dimension] += offsets[school]?.[dimension] || 0;
  for (const [dimension, floor] of Object.entries(floors[physique] || {})) {
    profile[dimension] = Math.max(profile[dimension], floor);
  }
  profile.torsoWidth = clamp(profile.torsoWidth, 7, 13);
  profile.waistWidth = clamp(profile.waistWidth, 5, profile.torsoWidth - 1);
  profile.armWidth = clamp(profile.armWidth, 3, 6);
  profile.shoulderSpan = clamp(profile.shoulderSpan, profile.torsoWidth + 4, 21);
  profile.legWidth = clamp(profile.legWidth, 3, 7);
  profile.torsoHeight = clamp(profile.torsoHeight, 11, 15);
  profile.legHeight = clamp(profile.legHeight, 11, 17);
  return {
    torso: clamp(profile.torsoWidth - 2, 5, 11),
    waist: clamp(profile.waistWidth - 2, 4, 10),
    arm: clamp(profile.armWidth - 1, 2, 5),
    shoulder: clamp(profile.shoulderSpan - 7, 6, 13),
    leg: clamp(profile.legWidth, 3, 7),
    torsoHeight: profile.torsoHeight,
    legHeight: profile.legHeight
  };
}

test('physique silhouette floors are applied after school offsets and preserve every school', () => {
  assert.match(renderer, /const PHYSIQUE_SILHOUETTE_FLOORS := \{/);
  assert.match(renderer, /# P280: bases and floors lowered one step for slimmer builds/);
  for (const physique of PHYSIQUES) {
    assert.ok(floors[physique], `missing floor profile for ${physique}`);
    assert.equal(Object.keys(floors[physique]).length, 5, `${physique} floor profile must cover the five width dimensions`);
  }
  assert.match(renderer, /int\(profile\.get\(dimension, 0\)\) \+ int\(class_offsets\.get\(dimension, 0\)\)[\s\S]*?PHYSIQUE_SILHOUETTE_FLOORS\.get\(canonical_physique, \{\}\)[\s\S]*?profile\[dimension\] = maxi\(int\(profile\.get\(dimension, 0\)\), int\(physique_floors\[dimension\]\)\)/);
  assert.deepEqual(SCHOOLS, Object.keys(offsets).sort(), 'every fighting school must keep its class silhouette offset profile');
});

test('lean, athletic, stocky and heavy widen monotonically at rendered 32x40 pixel scale', () => {
  const failures = [];
  for (const school of SCHOOLS) {
    const dims = PHYSIQUES.map(physique => renderedDimensions(school, physique));
    if (!(dims[0].waist < dims[1].waist && dims[1].waist < dims[2].waist && dims[2].waist < dims[3].waist)) {
      failures.push(`${school}: waist progression ${dims.map(d => d.waist).join(',')}`);
    }
    if (!(dims[0].shoulder < dims[1].shoulder && dims[1].shoulder < dims[2].shoulder && dims[2].shoulder <= dims[3].shoulder)) {
      failures.push(`${school}: shoulder progression ${dims.map(d => d.shoulder).join(',')}`);
    }
    if (!(dims[0].torso + 2 <= dims[1].torso && dims[0].shoulder + 2 <= dims[1].shoulder)) {
      failures.push(`${school}: lean/athletic torso or shoulder step below 2 px`);
    }
    for (const key of ['waist', 'arm', 'leg']) {
      if (!(dims[0][key] + 1 <= dims[1][key])) failures.push(`${school}: lean/athletic ${key} step below 1 px`);
    }
    for (const key of ['torso', 'waist', 'shoulder', 'leg']) {
      if (!(dims[1][key] + 1 <= dims[2][key])) failures.push(`${school}: athletic/stocky ${key} step below 1 px`);
    }
    const signatures = new Set(dims.map(d => Object.values(d).join(':')));
    if (signatures.size !== PHYSIQUES.length) failures.push(`${school}: duplicate rendered body dimensions`);
  }
  assert.deepEqual(failures, []);
});

test('Laquearius lean vs athletic gets an arena-readable geometry step in every width dimension', () => {
  const lean = renderedDimensions('laquearius', 'lean');
  const athletic = renderedDimensions('laquearius', 'athletic');
  const stocky = renderedDimensions('laquearius', 'stocky');
  const heavy = renderedDimensions('laquearius', 'heavy');
  assert.deepEqual(lean, { torso: 5, waist: 4, arm: 2, shoulder: 6, leg: 3, torsoHeight: 11, legHeight: 17 });
  assert.deepEqual(athletic, { torso: 7, waist: 5, arm: 3, shoulder: 8, leg: 4, torsoHeight: 12, legHeight: 16 });
  assert.deepEqual(stocky, { torso: 8, waist: 6, arm: 4, shoulder: 10, leg: 5, torsoHeight: 11, legHeight: 15 });
  assert.deepEqual(heavy, { torso: 9, waist: 7, arm: 5, shoulder: 12, leg: 6, torsoHeight: 14, legHeight: 13 });
  assert.ok(athletic.torso - lean.torso >= 2, 'Laquearius lean/athletic torso width must differ by at least 2 px');
  assert.ok(athletic.shoulder - lean.shoulder >= 2, 'Laquearius lean/athletic shoulder width must differ by at least 2 px');
  assert.ok(athletic.waist - lean.waist >= 1, 'Laquearius lean/athletic waist width must differ');
  assert.ok(athletic.leg - lean.leg >= 1, 'Laquearius lean/athletic leg width must differ');
});

test('native integration and shoulder renderer encode the P277 readability gate', () => {
  assert.match(renderer, /func _profile_shoulder_width\(physique: Dictionary\) -> int:[\s\S]*?return clampi\(int\(physique\.get\("shoulderSpan", 16\)\) - 7, 6, 13\)/);
  for (const token of [
    'P277: school offsets must preserve a readable rendered physique progression',
    'lean/athletic %s width collapsed below a two-pixel arena-scale step',
    'lean/athletic %s width collapsed below a one-pixel step',
    'athletic/stocky %s width collapsed below a one-pixel step',
    'share the same rendered body dimensions'
  ]) {
    assert.ok(native.includes(token), `native suite is missing P277 guard: ${token}`);
  }
});
