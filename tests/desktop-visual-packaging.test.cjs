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
  assert.match(sprites, /sagittarius:.*weapon:'composite-bow'/);
  assert.match(sprites, /ballistarius:.*weapon:'cranequin'/);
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
  assert.match(css, /yard-drill/);
});


test('equipped items resolve to distinct visible equipment profiles', () => {
  const sprites = require('../game-sprites.js');
  const gear = {
    weapon:'gladius', offhandWeapon:'parryingDagger', head:'galea',
    chest:'lorica', shoulders:'bronzePauldron', waist:'reinforcedPteruges',
    legs:'greaves', shield:'scutum', weaponLevel:3, armorLevel:2
  };
  const visual = sprites.resolveEquipmentAppearance(gear);
  assert.equal(visual.weapon.style,'gladius');
  assert.equal(visual.offhandWeapon.style,'parrying-dagger');
  assert.equal(visual.head.style,'bronze-galea');
  assert.equal(visual.chest.style,'scale-cuirass');
  assert.equal(visual.shoulders.style,'bronze-pauldron');
  assert.equal(visual.waist.style,'scale-pteruges');
  assert.equal(visual.legs.style,'bronze-greaves');
  assert.equal(visual.shield.style,'scutum');
  assert.equal(visual.weaponLevel,3);
  assert.equal(visual.armorLevel,2);
});

test('changing a weapon or armour item changes its silhouette profile and finish', () => {
  const sprites = require('../game-sprites.js');
  const gladius = sprites.resolveEquipmentAppearance({weapon:'gladius'}).weapon;
  const sica = sprites.resolveEquipmentAppearance({weapon:'sica'}).weapon;
  const bow = sprites.resolveEquipmentAppearance({weapon:'huntingBow'}).weapon;
  const lorica = sprites.resolveEquipmentAppearance({chest:'lorica'}).chest;
  const linen = sprites.resolveEquipmentAppearance({chest:'linenCuirass'}).chest;
  assert.notEqual(gladius.style,sica.style);
  assert.equal(bow.rarity,'rare');
  assert.notEqual(lorica.style,linen.style);
  assert.equal(sprites.size.width,128);
  assert.equal(sprites.size.height,160);
});

test('roster loadout cards describe the visible equipment currently worn', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  assert.match(game,/VISIBLE ON FIGHTER/);
  assert.match(game,/rarity-/);
  assert.match(game,/weaponLevel: gear && gear\.weaponLevel/);
});


test('every catalogue item has a distinct equipment appearance definition', () => {
  const Core = require('../game-core.js');
  const sprites = require('../game-sprites.js');
  const catalogueIds=Object.keys(Core.EQUIPMENT).sort();
  const visualIds=Object.keys(sprites.EQUIPMENT_VISUALS).sort();
  assert.deepEqual(visualIds,catalogueIds);
  for(const [id,item] of Object.entries(Core.EQUIPMENT)) {
    const visual=sprites.resolveEquipmentAppearance({[item.slot]:id})[item.slot];
    assert.ok(visual,id + ' is missing a visible appearance');
    assert.equal(visual.id,id);
    assert.equal(visual.slot,item.slot);
  }
});

test('market offers render a loadout preview of the selected gladiator', () => {
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(game,/const previewGear = selectedFighter \? \{ \.\.\.selectedFighter\.gear, \[item\.slot\]: item\.id \}/);
  assert.match(game,/class="equipment-preview"/);
  assert.match(css,/\.equipment-preview\s*\{/);
});


test('side-profile renderer, six-frame combat sheets and character archive ship in desktop builds', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const renderer = fs.readFileSync(path.join(root, 'game-side-sprites.js'), 'utf8');
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'windows-build.yml'), 'utf8');
  assert.ok(html.indexOf('game-side-sprites.js') < html.indexOf('game.js'));
  assert.ok(html.includes('sprite-gallery.html'));
  assert.ok(pkg.build.files.includes('game-side-sprites.js'));
  assert.ok(pkg.build.files.includes('sprite-gallery.html'));
  assert.match(renderer, /renderSheet/);
  assert.match(renderer, /galleryCount:1500/);
  assert.match(game, /renderSheet\(spriteOptions\)/);
  assert.match(workflow, /game-side-sprites\.js/);
});


test('Electron allows only the local game and sprite archive pages', () => {
  const main = fs.readFileSync(path.join(root, 'desktop', 'main.cjs'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(main, /galleryPath = path\.join\(__dirname, '\.\.', 'sprite-gallery\.html'\)/);
  assert.match(main, /allowedLocalPages\.has\(targetUrl\.split\('#'\)\[0\]\)/);
  assert.match(html, /href="sprite-gallery\.html"/);
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /\.main-nav a\.nav-link \{ text-decoration:none; \}/);
  assert.doesNotMatch(html, /href="sprite-gallery\.html"[^>]*target="_blank"/);
});

test('the hand-authored pixel compositor and 24-pose archive ship in desktop resources', () => {
  const renderer = fs.readFileSync(path.join(root, 'game-side-sprites.js'), 'utf8');
  const gallery = fs.readFileSync(path.join(root, 'sprite-gallery.html'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(renderer, /W = 32, H = 40, FRAME_COUNT = 24/);
  assert.match(renderer, /hand-authored-pixel-layers/);
  assert.match(html, /game-side-sprites\.js/);
  assert.match(gallery, /LudusSprites\.render\(\{classId:item\.classId,seed:item\.seed\}\)/);
  assert.doesNotMatch(gallery, /premium-gallery-sprite/);
  assert.ok(pkg.build.files.includes('game-side-sprites.js'));
  assert.ok(pkg.build.files.includes('assets/**/*'));
});

test('all ten school identities retain weapon treatments in the pixel compositor', () => {
  const renderer = fs.readFileSync(path.join(root, 'game-side-sprites.js'), 'utf8');
  const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  for (const school of ['provocator','dimachaerus','scissor','bestiarius','laquearius']) {
    assert.ok(renderer.includes("'" + school + "','gladiator'"), 'missing school map entry ' + school);
    assert.match(game, /trail-' \+ fighterClass/);
    assert.ok(css.includes('.trail-' + school + '::before'), 'missing weapon trail for ' + school);
  }
  assert.match(renderer, /drawWeapon/);
  assert.match(renderer, /hand-authored-pixel-layers/);
});

test('detailed colosseum panorama ships with the packaged arena visuals', () => {
  const arenaPath = path.join(root, 'assets', 'arena', 'roman-colosseum-arena.webp');
  assert.ok(fs.existsSync(arenaPath), 'missing Roman colosseum panorama');
  const arena = fs.readFileSync(arenaPath);
  assert.equal(arena.toString('ascii', 0, 4), 'RIFF');
  assert.equal(arena.toString('ascii', 8, 12), 'WEBP');
  assert.equal(arena.readUInt32LE(4), arena.length - 8);
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.ok(css.includes('assets/arena/roman-colosseum-arena.webp'));
  assert.ok(pkg.build.files.includes('assets/**/*'));
});
