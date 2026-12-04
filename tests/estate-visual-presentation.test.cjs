'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('estate vista uses original locally bundled Roman artwork', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  const pkg = require('../package.json');
  const vista = fs.readFileSync(path.join(root, 'assets', 'ludus-vista.svg'), 'utf8');
  const plan = fs.readFileSync(path.join(root, 'assets', 'ludus-plan.svg'), 'utf8');
  assert.ok(css.includes('url("./assets/ludus-vista.svg")'));
  assert.ok(css.includes('url("./assets/ludus-plan.svg")'));
  assert.ok(pkg.build.files.includes('assets/**/*'));
  assert.ok(html.includes('style.css'));
  for (const [name, svg] of [['vista', vista], ['plan', plan]]) {
    assert.match(svg, /<svg[^>]+viewBox=/);
    assert.match(svg, /<title/);
    assert.doesNotMatch(svg, /<script|<image|(?:href|src)=["']https?:\/\//i, name + ' must remain self-contained and inert');
  }
  assert.match(vista, /id="roofTiles"/);
  assert.match(vista, /id="sky"/);
  assert.match(plan, /id="paving"/);
});

test('home scene foreground uses actual roster sprites and current routine labels', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.ok(game.includes('class="hero hero-scene season-'));
  assert.ok(game.includes('const heroStage = featuredRoutines.slice(0, 2)'));
  assert.ok(game.includes("fighterSprite('player', fighter.classId"));
  assert.ok(game.includes('class="hero-stage"'));
  assert.ok(game.includes('class="hero-vista-caption"'));
  assert.ok(css.includes('.hero-stage-fighter'));
  assert.ok(css.includes('.hero-scene.weather-rain'));
  assert.ok(css.includes('@media (prefers-reduced-motion:reduce)'));
});

test('the estate map is an illustrated plan with readable facility overlays', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.ok(css.includes('url("./assets/ludus-plan.svg")'));
  assert.ok(css.includes('.ludus-site::before,.ludus-site::after { display:none; }'));
  assert.ok(css.includes('background:transparent;'));
  assert.ok(game.includes('class="ludus-map"'));
  for (const site of ['granary:', 'kitchen:', 'baths:', 'armory:', 'medicus:', 'barracks:', 'doctore:', 'stable:']) {
    assert.ok(game.includes(site), 'missing facility: ' + site);
  }
});

test('estate visuals remain responsive and respect reduced-motion settings', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.ok(css.includes('@media (max-width:680px)'));
  assert.ok(css.includes('.hero-stage-fighter .fighter-sprite { animation:none !important; }'));
  assert.ok(css.includes('.ludus-map {'));
});


test('roster keeps full visual identity for active, veteran and memorial gladiators', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.ok(game.includes('class="card-art roster-portrait-stage'));
  assert.ok(game.includes("fighterSprite('player', fighter.classId"));
  assert.ok(game.includes('roster-portrait-footer'));
  assert.ok(css.includes('.roster-portrait-stage'));
  assert.ok(css.includes('.gladiator-card .roster-portrait-stage .fighter-portrait .pixel-sprite'));
});

test('training yard tableau uses live daily routines and actual pupils', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.ok(game.includes('const trainingRoutines = window.LudusCore.resolveCourtyardRoutines'));
  assert.ok(game.includes('class="training-yard-stage season-'));
  assert.ok(game.includes('class="training-stage-figures"'));
  assert.ok(game.includes('const trainingFigures = trainingRoutines.map'));
  assert.ok(css.includes('.training-yard-stage'));
  assert.ok(css.includes('.training-stage-fighter .fighter-sprite'));
});


test('new visual templates interpolate live campaign data rather than leaving escaped placeholders', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.doesNotMatch(game, /\\\$\{/);
  assert.ok(game.includes('${heroSeason}'));
  assert.ok(game.includes('${trainingSeason}'));
  assert.ok(game.includes('${fighter.name}'));
});


test('training-yard banner uses a dedicated self-contained palaestra illustration', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  const scene = fs.readFileSync(path.join(root, 'assets', 'training-yard.svg'), 'utf8');
  assert.ok(css.includes('url("./assets/training-yard.svg")'));
  assert.match(scene, /<svg[^>]+viewBox=/);
  assert.match(scene, /id="sandFloor"/);
  assert.match(scene, /id="roofTile"/);
  assert.doesNotMatch(scene, /<script|<image|(?:href|src)=["']https?:\/\//i);
});


test('continuous solo arena is staged against an original amphitheatre environment', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  const scene = fs.readFileSync(path.join(root, 'assets', 'arena-colosseum.svg'), 'utf8');
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.ok(game.includes('class="arena-scene fight-scene'));
  assert.ok(css.includes('url("./assets/arena-colosseum.svg")'));
  assert.match(scene, /id="sandFloor"/);
  assert.match(scene, /upper seating tiers|crowd/i);
  assert.doesNotMatch(scene, /<script|<image|(?:href|src)=["']https?:\/\//i);
});
