'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pkg = require('../package.json');

test('arena artwork referenced by CSS is bundled locally', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /\.\/assets\/arena-colosseum\.svg/);
  assert.ok(fs.existsSync(path.join(root, 'assets', 'arena-colosseum.svg')));
  const svg = fs.readFileSync(path.join(root, 'assets', 'arena-colosseum.svg'), 'utf8');
  assert.match(svg, /<svg[\s>]/);
  assert.match(svg, /<pattern id="arches"/);
});

test('Windows installer and portable targets include game assets and the custom icon', () => {
  const files = pkg.build.files;
  assert.ok(files.includes('assets/**/*'));
  assert.equal(pkg.build.win.icon, 'assets/blood-and-laurel.ico');
  assert.ok(fs.existsSync(path.join(root, pkg.build.win.icon)));
  const targets = pkg.build.win.target.map((target) => target.target);
  assert.ok(targets.includes('nsis'));
  assert.ok(targets.includes('portable'));
  assert.ok(targets.every((target) => target));
});

test('Electron desktop entry keeps renderer isolation and identifies the Windows app', () => {
  const main = fs.readFileSync(path.join(root, 'desktop', 'main.cjs'), 'utf8');
  assert.match(main, /nodeIntegration:\s*false/);
  assert.match(main, /contextIsolation:\s*true/);
  assert.match(main, /sandbox:\s*true/);
  assert.match(main, /setAppUserModelId\('com\.bloodandlaurel\.game'\)/);
  assert.match(main, /blood-and-laurel\.png/);
});

test('Windows build automation is available locally and on a hosted Windows runner', () => {
  const batch = fs.readFileSync(path.join(root, 'BUILD-WINDOWS.bat'), 'utf8');
  const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'windows-build.yml'), 'utf8');
  assert.match(batch, /npm ci/);
  assert.match(batch, /npm test/);
  assert.match(batch, /npm run package:win/);
  assert.match(workflow, /runs-on: windows-latest/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run package:win/);
  assert.match(workflow, /actions\/upload-artifact@v4/);
});


test('Windows packaging does not attempt an implicit GitHub release publish', () => {
  assert.match(pkg.scripts['package:win'], /--publish never/);
});


test('pixel-art renderer is loaded before the game and bundled for desktop', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
  assert.ok(html.indexOf('game-sprites.js') < html.indexOf('game.js'));
  assert.ok(pkg.build.files.includes('game-sprites.js'));
  assert.match(sprites, /window\.LudusSprites\s*=\s*LudusSprites/);
  assert.match(sprites, /sagittarius:.*weapon:'bow'/);
  assert.match(sprites, /ballistarius:.*weapon:'crossbow'/);
  assert.match(game, /window\.LudusSprites\.render/);
  assert.match(game, /team-combatant-art/);
  assert.match(css, /assets\/arena-colosseum\.svg/);
  assert.match(css, /pixel-art/);
  assert.match(css, /@keyframes pixel-impact/);
  assert.match(css, /murmillo-card-art/);
  assert.match(css, /sagittarius-card-art/);
  assert.match(css, /ballistarius-card-art/);
});


test('estate renders a spatial ludus map with every facility and live levels', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /class="ludus-map"/);
  assert.match(game, /class="ludus-yard level-\$\{yardLevel\}"/);
  assert.match(game, /level-\$\{level\}/);
  assert.match(game, /site-\$\{id\}/);
  for (const site of ['granary', 'kitchen', 'baths', 'armory', 'medicus', 'barracks', 'doctore', 'stable']) {
    assert.ok(game.includes(site + ':'), 'missing ludus map site definition: ' + site);
  }
  assert.match(css, /\.ludus-map\s*\{/);
  assert.match(css, /\.ludus-yard\s*\{/);
  assert.match(game, /yard-figure figure-three/);
  assert.match(game, /yard-pennant/);
  assert.match(css, /yard-drill/);
  assert.match(css, /hearth-smoke/);
  assert.match(css, /pennant-breathe/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
