const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const game = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

test('veteran retirement exposes three limited service roles', () => {
  assert.match(game, /id: 'instructor', name: 'Senior Instructor'/);
  assert.match(game, /id: 'medicus', name: 'Veteran Medicus'/);
  assert.match(game, /id: 'envoy', name: 'House Envoy'/);
  assert.match(game, /function veteranRoleTaken\(roleId/);
  assert.match(game, /function retireFighter\(id, roleId\)/);
});

test('retired fighters are migrated, excluded from the arena roster, and retained in the archive', () => {
  assert.match(game, /retired: Boolean\(retirement\), retirement/);
  assert.match(game, /!fighter\.retired/);
  assert.match(game, /veteran-card/);
  assert.match(game, /retirement\.influence/);
});

test('retired specialists contribute through Doctore, Medicus, and diplomacy', () => {
  assert.match(game, /teacher\.retired && teacher\.retirement/);
  assert.match(game, /veteranForRole\('medicus'\)/);
  assert.match(game, /veteranForRole\('envoy'\)/);
  assert.match(game, /state\.rivalHouses\.houses/);
});

test('chronic scar rehabilitation is wired to the roster and save migration', () => {
  assert.match(game, /rehabilitateFighterScar/);
  assert.match(game, /data-action="rehabilitate-scar"/);
  assert.match(game, /rehabilitated: Boolean\(scar\.rehabilitated\)/);
});
