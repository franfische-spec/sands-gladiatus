'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const normalizeSourceText = value => value.replace(/\r\n/g, '\n');
const sprites = normalizeSourceText(fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8'));
const game = normalizeSourceText(fs.readFileSync(path.join(root, 'game.js'), 'utf8'));

test('pixel gladiator renderer builds distinct deterministic per-frame arm, weapon and shield poses', () => {
  const api = require('../game-sprites.js');
  assert.equal(api.templates.frames.length,24);
  assert.equal(api.motion.frames,24);
  assert.ok(api.templates.frames.some(frame=>frame.weaponPose==='strike'));
  assert.ok(api.templates.frames.some(frame=>frame.weaponPose==='thrust'));
  assert.ok(api.templates.frames.some(frame=>frame.weaponPose==='evade'));
  assert.ok(api.templates.frames.some(frame=>frame.shieldX!==0||frame.shieldY!==0));
  assert.ok(api.templates.frames.some(frame=>frame.frontX!==0||frame.backX!==0));
  assert.match(sprites,/const POSE_FRAMES=Object\.freeze\(\[/);
  assert.match(sprites,/function drawFighter\(options=\{\}\)/);
  assert.match(sprites,/POSE_FRAMES\[frameIndex\]/);
  assert.match(sprites,/context\.imageSmoothingEnabled=false/);
  assert.doesNotMatch(sprites,/quadraticCurveTo|bezierCurveTo|createLinearGradient|createRadialGradient/);
});
test('live team combat events select matching fighter poses for player and AI fighters', () => {
  assert.match(game, /const combatantPose = \(impactClass, hp, tempo = \{\}\)/);
  assert.match(game, /if \(impactClass\.includes\('combatant-parrying'\)\) return 'parry'/);
  assert.match(game, /if \(impactClass\.includes\('combatant-riposting'\)\) return 'riposte'/);
  assert.match(game, /if \(impactClass\.includes\('combatant-striking'\)\) return 'strike'/);
  assert.match(game, /if \(impactClass\.includes\('combatant-evading'\)\) return 'evade'/);
  assert.match(game, /if \(tempo\.guardActive\) return 'guard'/);
  assert.match(game, /pose: safePose/);
  assert.match(game, /const pose = combatantPose\(impactClass, hp, tempo\)/);
  assert.match(game, /const supportPose = supportFighter \? combatantPose/);
  assert.match(game, /impactClass \+/);
});

test('unknown pose values fall back to idle and defeated fighters do not keep attack poses', () => {
  assert.match(game, /\['strike','riposte','parry','evade','hit','guard'\]\.includes\(pose\) \? pose : 'idle'/);
  assert.match(game, /if \(Number\(hp\) <= 0\) return 'idle'/);
});

test('solo duel animation states articulate both fighters using their live arena event', () => {
  assert.match(game, /const soloAnimation = String\(run\.animation \|\| ''\)/);
  assert.match(game, /const soloPlayerPose = soloAnimation === 'guard' \? 'guard'/);
  assert.match(game, /soloAnimation\.includes\('enemy-strike'\)[\s\S]*?return|soloAnimation\.includes\('enemy-strike'\)/);
  assert.match(game, /soloEnemyPose = soloAnimation\.includes\('enemy-strike'\) \? 'strike'/);
  assert.match(game, /fighter\.birthright, soloPlayerPose\)/);
  assert.match(game, /enemy\.birthright, soloEnemyPose\)/);
});

test('whole-pixel pose descriptors change upper-body lean and weapon family choreography', () => {
  const api = require('../game-sprites.js');
  const frames = api.templates.frames;
  assert.ok(frames.some(frame=>frame.body<0));
  assert.ok(frames.some(frame=>frame.body>0));
  assert.ok(frames.some(frame=>frame.armY<0));
  assert.ok(frames.some(frame=>frame.armY>0));
  assert.match(sprites,/weaponPose:'thrust'/);
  assert.match(sprites,/weaponPose:'strike'/);
  assert.match(sprites,/weaponPose:'windup'/);
  assert.match(sprites,/function drawWeapon\(/);
  assert.match(sprites,/const tracks=\{/);
});
test('attack, evade and recoil poses shift the lower-body stance in whole pixels', () => {
  const frames = require('../game-sprites.js').templates.frames;

  assert.ok(frames.some(frame=>frame.frontX>0||frame.frontY<0));
  assert.ok(frames.some(frame=>frame.backX<0||frame.backY>0));
  assert.ok(frames.some(frame=>frame.weaponPose==='evade'));
  assert.ok(frames.every(frame=>Number.isInteger(frame.body)&&Number.isInteger(frame.frontX)&&Number.isInteger(frame.frontY)&&Number.isInteger(frame.backX)&&Number.isInteger(frame.backY)));
  const data = require('../data/sprites.json');
  const renderer = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8'));
  assert.equal(data.templates.frames.length, 24);
  assert.ok(data.templates.frames.some(frame=>frame.weaponPose==='evade'));
  assert.match(renderer, /layers\.get\("leg", \[\]\)/);
  assert.match(renderer, /_stamp\(data, near_foot_rows/);
  assert.match(renderer, /_draw_profile_leg_planes\(data, palette/);
});
test('weapon families retain distinct authored pixel tracks for class and catalogue weapons', () => {
  assert.match(sprites,/function weaponFamily\(loadout,kit\)/);
  assert.match(sprites,/weapon:'composite-bow'/);
  assert.match(sprites,/weapon:'cranequin'/);
  assert.match(sprites,/const kind=.*trident/);
  assert.match(sprites,/function drawWeapon\(/);
  for (const family of ['trident','spear','axe','bow','crossbow','cestus','scissor','twin','blade']) {
    assert.ok(sprites.includes("'" + family + "'"),'missing '+family+' pixel weapon family');
  }
});
