'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('team combat is staged as live fighters on the arena floor, not only opposed cards', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /class="team-arena-stage">\$\{arenaFloorEffects\}\$\{chainOverlay\}\$\{arenaTokens\}/);
  assert.match(game, /const arenaPairDistance =/);
  assert.match(game, /const makeArenaToken =/);
  assert.match(game, /const duelDistanceValue =/);
  assert.match(game, /--duel-player-offset:/);
  assert.match(game, /--token-x:/);
  assert.match(game, /--token-y:/);
  assert.match(game, /run\.combatTempo\.engagements/);
  assert.match(css, /team-arena-token/);
  assert.match(css, /transition:left \.46s/);
  assert.match(css, /arena-token-lunge/);
  assert.match(css, /url\("\.\/assets\/arena-colosseum\.svg"\)/);
});

test('team arena tokens keep impact, evasion, fallen, responsive and reduced-motion states', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /combatant-hit \.team-arena-token-sprite/);
  assert.match(css, /combatant-evading \.team-arena-token-sprite/);
  assert.match(css, /team-arena-token\.fallen/);
  assert.match(css, /@media \(max-width:680px\)/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
});

test('chained pairs render live metal links and exposed pairs tighten visually', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /run\.combatTempo\.chainState\.exposedPairs/);
  assert.match(game, /class="team-chain-lines"/);
  assert.match(game, /team-chain-pair .*is-taut/);
  assert.match(css, /team-chain-span/);
  assert.match(css, /team-chain-pair\.is-taut/);
  assert.match(css, /arena-chain-yank/);
});

test('chariot drivers stage a live two-horse rig with wheel, speed, damage and overturned states', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /const chariotRig = isChariotDriver/);
  assert.match(game, /team-chariot-horse horse-near/);
  assert.match(game, /team-chariot-horse horse-far/);
  assert.match(game, /cart\.horseStamina/);
  assert.match(game, /cart\.horseStamina/);
  assert.match(game, /team-chariot-token-readout/);
  assert.match(game, /cart\.overturned/);
  assert.match(css, /team-chariot-wheel-spin/);
  assert.match(css, /team-cart-impact/);
  assert.match(css, /team-chariot-track-marks/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
});

test('chariot support remains a full visible crew member riding the same cart as the driver', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /const supportFighter = cart && cart\.crew/);
  assert.match(game, /if \(isChariotSupport\) return ''/);
  assert.match(game, /team-chariot-support-rider/);
  assert.match(game, /CREW · /);
  assert.match(css, /team-chariot-riders/);
  assert.match(css, /team-chariot-support-rider/);
});

test('arena footwork effects kick directional sand wakes for team attacks, dodges and hits', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /\.team-arena-token-sprite::before/);
  assert.match(css, /combatant-striking \.team-arena-token-sprite::before/);
  assert.match(css, /combatant-evading \.team-arena-token-sprite::before/);
  assert.match(css, /combatant-hit \.team-arena-token-sprite::before/);
  assert.match(css, /arena-foot-drive-reverse/);
  assert.match(css, /@keyframes arena-foot-skid/);
});

test('solo duel foot contact dust follows attacker and defender movement without covering sprites', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /fight-scene:not\(\.sparring-scene\) \.combat-icon::after/);
  assert.match(css, /player-strike \.combatant:not\(\.enemy\) \.combat-icon::after/);
  assert.match(css, /enemy-strike \.combatant:not\(\.enemy\) \.combat-icon::after/);
  assert.match(css, /\.combat-icon \.fighter-sprite \{ position:relative; z-index:1; \}/);
});

test('arena footwork dust respects reduced-motion preference', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?\.team-arena-token-sprite::before[\s\S]*?animation:none !important/);
});

test('team hit recoil and clean parries create distinct localized contact flashes', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game, /const contactFx = hp <= 0 \? '' : impactClass\.includes\('combatant-parrying'\)/);
  assert.match(game, /team-combat-impact-fx ' \+ contactFx/);
  assert.match(css, /\.team-combat-impact-fx\.hit \{ --contact-color:#f3a16b; \}/);
  assert.match(css, /\.team-combat-impact-fx\.parry \{ --contact-color:#d7e9e8; \}/);
  assert.match(css, /@keyframes team-contact-burst/);
  assert.match(css, /@keyframes team-contact-ring/);
  assert.match(css, /\.team-combat-impact-fx::before/);
});

test('contact bursts are omitted for fighters who are not actually hit or parrying', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.match(game, /\? 'hit' : ''/);
  assert.match(game, /const contactFx = hp <= 0 \? ''/);
});
