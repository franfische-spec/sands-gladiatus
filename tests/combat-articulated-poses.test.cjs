'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = fs.readFileSync(path.join(root, 'game-sprites.js'), 'utf8');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');

test('canvas gladiator renderer builds distinct deterministic arm, weapon and shield poses', () => {
  assert.match(sprites, /const pose = \['strike','riposte','parry','evade','hit','guard'\]/);
  assert.match(sprites, /strike: \{ body: -\.105, leg: \.105, arm: -\.42, weapon: -\.52, shield: -\.06 \}/);
  assert.match(sprites, /c\.translate\(82,66\); c\.rotate\(poseMotion\.arm\)/);
  assert.match(sprites, /c\.translate\(26,98\); c\.rotate\(poseMotion\.shield\)/);
  assert.match(sprites, /c\.translate\(101,95\); c\.rotate\(poseMotion\.weapon\)/);
  assert.match(sprites, /options\.pose \|\| 'idle'/);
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

test('upper-body lean and weapon family change strike mechanics without changing equipment identity', () => {
  assert.match(sprites, /strike: \{ body: -\.105/);
  assert.match(sprites, /riposte: \{ body: -\.135/);
  assert.match(sprites, /c\.translate\(64,82\); c\.rotate\(poseMotion\.body\)/);
  assert.match(sprites, /weaponPose === 'thrust'[\s\S]*?poseMotion\.weapon \+= \.28/);
  assert.match(sprites, /weaponPose === 'heavy'[\s\S]*?poseMotion\.body -= \.055/);
  assert.match(sprites, /weaponPose === 'ranged'[\s\S]*?poseMotion\.weapon \+= \.42/);
  assert.match(sprites, /weaponPose === 'unarmed'[\s\S]*?poseMotion\.weapon = 0/);
});

test('attack, evade and recoil poses shift the lower-body stance around the hips', () => {
  assert.match(sprites, /strike: \{ body: -\.105, leg: \.105/);
  assert.match(sprites, /evade: \{ body: \.155, leg: -\.16/);
  assert.match(sprites, /c\.translate\(64,102\); c\.rotate\(poseMotion\.leg\)/);
  assert.match(sprites, /poseMotion\.leg \+= \.035/);
  assert.match(sprites, /poseMotion\.leg -= \.03/);
});

test('weapon motion family also recognizes built-in class weapons and camel-case catalogue IDs', () => {
  assert.match(sprites, /String\(weapon \|\| ''\)\.toLowerCase\(\)\.replace\(\/\[\^a-z\]\/g, ''\)/);
  assert.match(sprites, /\/axe\|mace\|hammer\|club\|maul\|scissor\//);
  assert.match(sprites, /\/bow\|crossbow\|cranequin\|sling\//);
  assert.match(sprites, /\/cestus\|handwraps\|unarmed\|fist\//);
  assert.match(sprites, /const weapon\s*=.*kit\.weapon/);
});
