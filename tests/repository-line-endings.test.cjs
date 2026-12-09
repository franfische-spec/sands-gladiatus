'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

test('cross-platform source contracts receive LF text checkouts', () => {
  const attributes = fs.readFileSync(path.join(root, '.gitattributes'), 'utf8');
  assert.match(attributes, /^\* text=auto eol=lf$/m);
  for (const relativePath of [
    'game-core.js',
    'scripts/arena_stage.gd',
    'scripts/combat_simulator.gd',
    'tools/capture_ludus_canvas.gd',
    '.github/workflows/windows-build.yml',
  ]) {
    const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
    assert.equal(source.includes('\r'), false, relativePath + ' must use LF checkout line endings.');
  }
});
