/* Blood & Laurel — grounded pixel-art renderer with equipment-specific silhouettes.
 * The design direction takes cues from Domina's compact, readable arena sprites without
 * copying its artwork. Fighters are authored on a 64x80 pixel grid and upscaled sharply.
 */
const LudusSprites = (() => {
  const W = 128, H = 160, RENDER_SCALE = 3, MOTION_RENDER_SCALE = 2, MOTION_FRAME_COUNT = 24;
  const PIXEL_ART_SCALE = 0.5, PIXEL_ART_VERSION = 'pixel-art-64x80-v1';
  const cache = new Map(), sequenceCache = new Map();

  const KITS = Object.freeze({
    murmillo:     { cloth:'#74333b', shade:'#39212a', light:'#ab6a5e', metal:'#b68f57', helmet:'crest', shield:'scutum', weapon:'gladius', build:'heavy' },
    secutor:      { cloth:'#39596b', shade:'#203541', light:'#718b96', metal:'#9aa8a6', helmet:'closed', shield:'scutum', weapon:'gladius', build:'heavy' },
    thraex:       { cloth:'#684050', shade:'#392738', light:'#a36b82', metal:'#b59a68', helmet:'high', shield:'parmula', weapon:'sica', build:'lean' },
    hoplomachus:  { cloth:'#586641', shade:'#2f3928', light:'#8d9967', metal:'#b59d6b', helmet:'attic', shield:'round', weapon:'spear', build:'lean' },
    provocator:   { cloth:'#754138', shade:'#43272a', light:'#a96a56', metal:'#b6a17c', helmet:'closed', shield:'scutum', weapon:'gladius', build:'heavy' },
    retiarius:    { cloth:'#356f69', shade:'#1d4547', light:'#739f91', metal:'#9ea99b', helmet:'none', shield:'net', weapon:'trident', build:'lean' },
    dimachaerus:  { cloth:'#514366', shade:'#2d293e', light:'#85759a', metal:'#a99baf', helmet:'none', shield:'none', weapon:'twinBlades', build:'lean' },
    bestiarius:   { cloth:'#5f6a3f', shade:'#39412d', light:'#8b945f', metal:'#ad9360', helmet:'open', shield:'parmula', weapon:'venabulum', build:'heavy' },
    laquearius:   { cloth:'#866146', shade:'#453529', light:'#b1865f', metal:'#b39b70', helmet:'open', shield:'lasso', weapon:'sica', build:'lean' },
    scissor:      { cloth:'#505d63', shade:'#30383c', light:'#849394', metal:'#a5b3a9', helmet:'closed', shield:'none', weapon:'scissorBlade', build:'heavy' },
    samurai:      { cloth:'#4e4565', shade:'#2e2c43', light:'#857b9e', metal:'#b29a67', helmet:'kabuto', shield:'none', weapon:'foreignKatana', build:'lean' },
    norse_raider: { cloth:'#7a5d3b', shade:'#49392d', light:'#a88653', metal:'#a6a79a', helmet:'nasal', shield:'round', weapon:'northernAxe', build:'heavy' },
    sagittarius:  { cloth:'#4d6849', shade:'#2e4432', light:'#87916c', metal:'#b19b68', helmet:'none', shield:'none', weapon:'composite-bow', build:'lean' },
    ballistarius: { cloth:'#4f6864', shade:'#2d4444', light:'#8b9d91', metal:'#acae9e', helmet:'nasal', shield:'none', weapon:'cranequin', build:'heavy' },
    pugilist:     { cloth:'#815c38', shade:'#49362b', light:'#ae8050', metal:'#b79b6a', helmet:'open', shield:'none', weapon:'cestus', build:'lean' },
    spartan:      { cloth:'#7b2f37', shade:'#3f2028', light:'#ab5c58', metal:'#c2a56a', helmet:'crest', shield:'hoplon', weapon:'pilum', build:'heavy' }
  });

  const BASE_EQUIPMENT_VISUALS = {
    gladius:{slot:'weapon',style:'gladius',rarity:'common'},
    trident:{slot:'weapon',style:'trident',rarity:'common'},
    sica:{slot:'weapon',style:'sica',rarity:'common'},
    twinBlades:{slot:'weapon',style:'twin-blades',rarity:'uncommon'},
    hasta:{slot:'weapon',style:'hasta',rarity:'common'},
    venabulum:{slot:'weapon',style:'venabulum',rarity:'uncommon'},
    scissorBlade:{slot:'weapon',style:'scissor',rarity:'uncommon'},
    foreignKatana:{slot:'weapon',style:'katana',rarity:'rare'},
    recurvedBow:{slot:'weapon',style:'composite-bow',rarity:'uncommon'},
    huntingBow:{slot:'weapon',style:'longbow',rarity:'rare'},
    crossbow:{slot:'weapon',style:'cranequin',rarity:'rare'},
    shortSword:{slot:'offhandWeapon',style:'short-sword',rarity:'common'},
    parryingDagger:{slot:'offhandWeapon',style:'parrying-dagger',rarity:'uncommon'},
    twinDagger:{slot:'offhandWeapon',style:'twin-daggers',rarity:'uncommon'},
    katanaOffhand:{slot:'offhandWeapon',style:'wakizashi',rarity:'rare'},
    northernAxe:{slot:'weapon',style:'broad-axe',rarity:'rare'},
    galea:{slot:'head',style:'bronze-galea',rarity:'common'},
    leatherCap:{slot:'head',style:'padded-cap',rarity:'common'},
    lorica:{slot:'chest',style:'scale-cuirass',rarity:'uncommon'},
    linenCuirass:{slot:'chest',style:'linen-cuirass',rarity:'common'},
    bronzePauldron:{slot:'shoulders',style:'bronze-pauldron',rarity:'uncommon'},
    paddedMantle:{slot:'shoulders',style:'padded-mantle',rarity:'common'},
    pteruges:{slot:'waist',style:'leather-pteruges',rarity:'common'},
    reinforcedPteruges:{slot:'waist',style:'scale-pteruges',rarity:'uncommon'},
    greaves:{slot:'legs',style:'bronze-greaves',rarity:'uncommon'},
    leatherGreaves:{slot:'legs',style:'leather-wraps',rarity:'common'},
    scutum:{slot:'shield',style:'scutum',rarity:'uncommon'},
    parmula:{slot:'shield',style:'parmula',rarity:'common'},

    spatha:{slot:'weapon',style:'spatha',rarity:'uncommon'},
    falcata:{slot:'weapon',style:'falcata',rarity:'rare'},
    pugio:{slot:'weapon',style:'pugio',rarity:'uncommon'},
    ironHasta:{slot:'weapon',style:'iron-hasta',rarity:'uncommon'},
    pilum:{slot:'weapon',style:'pilum',rarity:'uncommon'},
    barbedTrident:{slot:'weapon',style:'reinforced-trident',rarity:'rare'},
    shortCompositeBow:{slot:'weapon',style:'short-composite-bow',rarity:'rare'},
    yewLongbow:{slot:'weapon',style:'yew-longbow',rarity:'rare'},
    siegeCrossbow:{slot:'weapon',style:'siege-crossbow',rarity:'rare'},
    ironGalea:{slot:'head',style:'iron-galea',rarity:'uncommon'},
    featheredGalea:{slot:'head',style:'feathered-galea',rarity:'rare'},
    leatherHood:{slot:'head',style:'hunter-hood',rarity:'common'},
    muscleCuirass:{slot:'chest',style:'muscle-cuirass',rarity:'rare'},
    mailCuirass:{slot:'chest',style:'mail-shirt',rarity:'rare'},
    reinforcedLinen:{slot:'chest',style:'reinforced-linothorax',rarity:'uncommon'},
    manica:{slot:'shoulders',style:'bronze-manica',rarity:'uncommon'},
    scaleMantle:{slot:'shoulders',style:'scale-mantle',rarity:'rare'},
    armoredManica:{slot:'shoulders',style:'iron-manica',rarity:'rare'},
    lamellarPteruges:{slot:'waist',style:'lamellar-pteruges',rarity:'rare'},
    chainPteruges:{slot:'waist',style:'chain-pteruges',rarity:'rare'},
    ironGreaves:{slot:'legs',style:'iron-greaves',rarity:'rare'},
    paddedGreaves:{slot:'legs',style:'padded-greaves',rarity:'uncommon'},
    scaleGreaves:{slot:'legs',style:'scale-greaves',rarity:'rare'},
    hoplon:{slot:'shield',style:'hoplon',rarity:'rare'},
    ovalScutum:{slot:'shield',style:'oval-scutum',rarity:'uncommon'},
    reinforcedParmula:{slot:'shield',style:'reinforced-parmula',rarity:'uncommon'},
    ironScutum:{slot:'shield',style:'iron-scutum',rarity:'rare'},
  };

  // The core catalogue is authoritative for every newly added equipment appearance.
  // Node tests load the same core module; the browser uses its already-loaded global.
  const CORE_EQUIPMENT_CATALOG = typeof window !== 'undefined' && window.LudusCore
    ? window.LudusCore.EQUIPMENT
    : (typeof require === 'function' ? require('./game-core.js').EQUIPMENT : {});
  const EQUIPMENT_VISUALS = Object.freeze({
    ...BASE_EQUIPMENT_VISUALS,
    ...Object.fromEntries(Object.entries(CORE_EQUIPMENT_CATALOG).filter(([id, item]) =>
      !Object.prototype.hasOwnProperty.call(BASE_EQUIPMENT_VISUALS, id) && item && item.visualStyle
    ).map(([id, item]) => [id, {
      slot: item.slot,
      style: item.visualStyle + '::' + id,
      family: item.visualStyle,
      rarity: item.rarity || 'common'
    }]))
  });

  const RARITY_TRIMS = Object.freeze({
    common:'#b6c2bf',
    uncommon:'#68b9a3',
    rare:'#e5bd68',
    epic:'#bb93e5',
    legendary:'#f1d887'
  });

  const SKINS = [
    ['#f3c9a3','#c98968','#8a5747'],
    ['#dfae88','#ad7357','#75483d'],
    ['#c38a68','#895a46','#5d3b33'],
    ['#f1d1ad','#d39a77','#98614d'],
    ['#aa7154','#744a3a','#4c332e'],
    ['#d4a17c','#98644b','#603d32']
  ];
  const HAIR = ['#21191a','#3a261f','#60402a','#9b6838','#c3a06a','#697078'];

  // Athletic silhouettes: variation is identity-seeded; none of these profiles
  // widens the waist or creates a barrel-shaped torso.
  const PHYSIQUE_PROFILES = Object.freeze([
    {name:'rangy',torso:.91,legs:.88,waist:.85},
    {name:'wiry',torso:.89,legs:.87,waist:.84},
    {name:'defined',torso:.93,legs:.90,waist:.86},
    {name:'athletic',torso:.95,legs:.92,waist:.88},
    {name:'powerful',torso:.98,legs:.94,waist:.90},
    {name:'compact',torso:.93,legs:.91,waist:.89}
  ]);

  // Each face carries an identity-specific expression, jaw and eye geometry.
  const FACE_VARIANTS = Object.freeze([
    {name:'stoic',width:.81,height:.82,jaw:.8,eyeY:-.2,browSlope:-1.15,mouthDrop:.5,pupil:.1,nose:-.5},
    {name:'grim',width:.78,height:.84,jaw:.2,eyeY:.35,browSlope:1.25,mouthDrop:1.7,pupil:-.7,nose:.6},
    {name:'fierce',width:.82,height:.79,jaw:1.15,eyeY:-.5,browSlope:-1.55,mouthDrop:2.3,pupil:.8,nose:.2,mouthOpen:true},
    {name:'focused',width:.76,height:.86,jaw:-.9,eyeY:.45,browSlope:.55,mouthDrop:-.8,pupil:-.4,nose:-.8},
    {name:'confident',width:.84,height:.81,jaw:.55,eyeY:-.15,browSlope:-.65,mouthDrop:-1.5,pupil:.6,nose:.9},
    {name:'weathered',width:.79,height:.84,jaw:-.3,eyeY:.6,browSlope:1.05,mouthDrop:.2,pupil:-.9,nose:.1}
  ]);

  const hash = (value) => {
    let h = 2166136261;
    const text = String(value);
    for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  };

  function resolveEquipmentAppearance(gear = {}, catalog = {}) {
    const resolve = (slot) => {
      const id = gear && typeof gear[slot] === 'string' ? gear[slot] : null;
      const definition = id && ((catalog && catalog[id]) || CORE_EQUIPMENT_CATALOG[id]);
      const visual = id ? (EQUIPMENT_VISUALS[id] || (definition && definition.visualStyle
        ? {slot: definition.slot, style: definition.visualStyle, family: definition.visualStyle, rarity: definition.rarity || 'common'} : null)) : null;
      return visual ? Object.freeze({id, ...visual, style: visual.family || visual.style}) : null;
    };
    return Object.freeze({
      weapon: resolve('weapon'),
      offhandWeapon: resolve('offhandWeapon'),
      head: resolve('head'),
      chest: resolve('chest'),
      shoulders: resolve('shoulders'),
      waist: resolve('waist'),
      legs: resolve('legs'),
      shield: resolve('shield'),
      weaponLevel: Math.max(0, Math.min(3, Math.floor(Number(gear.weaponLevel) || 0))),
      armorLevel: Math.max(0, Math.min(3, Math.floor(Number(gear.armorLevel) || 0)))
    });
  }

  function paint(options = {}) {
    const kit = KITS[options.classId] || KITS.murmillo;
    const gear = options.gear || {};
    const loadout = resolveEquipmentAppearance(gear, options.equipmentCatalog || {});
    const seed = hash(String(options.seed || options.classId || 'fighter') + '|' + options.classId);
    const random = (n) => {
      const value = Math.sin((seed % 100000) + n * 127.1) * 43758.5453;
      return value - Math.floor(value);
    };
    const skin = SKINS[Math.floor(random(1) * SKINS.length)];
    const hair = HAIR[Math.floor(random(2) * HAIR.length)];
    const heavy = kit.build === 'heavy';
    const physique = PHYSIQUE_PROFILES[hash(seed + '|physique') % PHYSIQUE_PROFILES.length];
    const faceStyle = FACE_VARIANTS[hash(seed + '|face') % FACE_VARIANTS.length];
    const bodyWidth = physique.torso * (heavy ? 1.015 : .985);
    const renderScale = options.renderScale === MOTION_RENDER_SCALE ? MOTION_RENDER_SCALE : RENDER_SCALE;
    // Build the art on a deliberately small pixel grid. Drawing the shapes directly
    // at output resolution and merely disabling CSS smoothing leaves vector edges;
    // this low-resolution pass makes every contour and material mark a real pixel.
    const pixelCanvas = document.createElement('canvas');
    pixelCanvas.width = Math.round(W * PIXEL_ART_SCALE);
    pixelCanvas.height = Math.round(H * PIXEL_ART_SCALE);
    const c = pixelCanvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.scale(PIXEL_ART_SCALE, PIXEL_ART_SCALE);
    if (options.birthright === 'titan') {
      c.translate(W * 0.5, H);
      c.scale(1.15, 1.14);
      c.translate(-W * 0.5, -H);
    }

    const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); };
    const line = (x1,y1,x2,y2,color,width=2) => {
      c.strokeStyle=color; c.lineWidth=width; c.lineCap='round';
      c.beginPath(); c.moveTo(Math.round(x1),Math.round(y1)); c.lineTo(Math.round(x2),Math.round(y2)); c.stroke();
    };
    const poly = (points,color,stroke='#171b24',width=2) => {
      c.beginPath(); c.moveTo(points[0][0],points[0][1]);
      for(let i=1;i<points.length;i+=1)c.lineTo(points[i][0],points[i][1]);
      c.closePath(); c.fillStyle=color; c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=Math.max(.7,width*.72);c.lineJoin='round';c.lineCap='round';c.stroke();}
    };
    const ellipse = (x,y,rx,ry,color,stroke=null,width=1) => {
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=color; c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    };
    const rivets = (x,y,count,dx,color='#f0d69b') => {
      for(let i=0;i<count;i+=1){rect(x+i*dx,y,2,2,color);rect(x+i*dx,y+3,1,1,'#57483e');}
    };
    const trim = (slot) => {
      const item=loadout[slot];
      return item ? (RARITY_TRIMS[item.rarity] || RARITY_TRIMS.common) : kit.metal;
    };
    const paletteFor = (item) => {
      const palettes = [
        {base:'#596a73', hi:'#aebfc0', edge:'#d6c28e', shade:'#34444c'},
        {base:'#8b6847', hi:'#c6a06c', edge:'#e2c88e', shade:'#59402f'},
        {base:'#526a5b', hi:'#9eaf87', edge:'#d5c08a', shade:'#33483d'},
        {base:'#6e5361', hi:'#b78b93', edge:'#e1c49a', shade:'#483745'},
        {base:'#7a7770', hi:'#c3c0b3', edge:'#e2d5ad', shade:'#4c5151'},
        {base:'#79513e', hi:'#bd8960', edge:'#e4c08b', shade:'#4a342b'},
        {base:'#4e626f', hi:'#9eafb6', edge:'#d9c18a', shade:'#303d4a'}
      ];
      return palettes[hash(item && item.id || 'armour') % palettes.length];
    };
    const dark='#171b24', leather='#493126', leatherHi='#946746';
    const steel='#c2d0d1', lightSteel='#edf0e7';
    const weapon=gear && gear.weapon === '__disarmed__' ? 'none' : loadout.weapon ? loadout.weapon.style : kit.weapon;
    const shield=loadout.shield ? loadout.shield.style : kit.shield;
    const weaponTrim=trim('weapon');
    const armorTrim=loadout.chest ? trim('chest') : kit.metal;
    const weaponLevel=loadout.weaponLevel, armorLevel=loadout.armorLevel;

    // Combat poses are selected from the live resolver's latest events. Keep them
    // deterministic: the same fighter, loadout and pose always produce the same art.
    const pose = ['strike','riposte','parry','evade','hit','guard'].includes(options.pose) ? options.pose : 'idle';
    const poseMotion = ({
      strike: { body: -.105, leg: .105, arm: -.42, weapon: -.52, shield: -.06 },
      riposte: { body: -.135, leg: .13, arm: -.48, weapon: -.68, shield: -.02 },
      parry: { body: -.065, leg: -.025, arm: -.22, weapon: -.14, shield: -.34 },
      evade: { body: .155, leg: -.16, arm: .20, weapon: .24, shield: .18 },
      hit: { body: .19, leg: -.11, arm: .30, weapon: .22, shield: .16 },
      guard: { body: -.045, leg: .04, arm: -.16, weapon: -.10, shield: -.30 }
    })[pose] || { body: 0, leg: 0, arm: 0, weapon: 0, shield: 0 };
    // A thrust, cut, heavy swing and ranged draw need different body mechanics.
    // Keep these adjustments bounded so every school remains readable at small scale.
    const weaponFamilyKey = String(weapon || '').toLowerCase().replace(/[^a-z]/g, '');
    const weaponPose = /spear|hasta|pilum|trident|venabulum|pike|lance|javelin/.test(weaponFamilyKey)
      ? 'thrust'
      : /axe|mace|hammer|club|maul|scissor/.test(weaponFamilyKey)
        ? 'heavy'
        : /bow|crossbow|cranequin|sling/.test(weaponFamilyKey)
          ? 'ranged'
          : /cestus|handwraps|unarmed|fist/.test(weaponFamilyKey)
            ? 'unarmed' : 'blade';

    if (pose === 'strike' || pose === 'riposte') {
      if (weaponPose === 'thrust') { poseMotion.arm -= .10; poseMotion.weapon += .28; poseMotion.body -= .035; poseMotion.leg += .035; }
      else if (weaponPose === 'heavy') { poseMotion.arm -= .08; poseMotion.weapon -= .16; poseMotion.body -= .055; poseMotion.leg += .02; }
      else if (weaponPose === 'ranged') { poseMotion.arm += .16; poseMotion.weapon += .42; poseMotion.body += .04; poseMotion.leg -= .03; }
      else if (weaponPose === 'unarmed') { poseMotion.arm -= .18; poseMotion.weapon = 0; poseMotion.body -= .02; poseMotion.leg += .045; }
    }

    // Blend a deterministic combat loop through stance, load, attack, recovery and evasion.
    // All 16 schools share the same articulated pivots but retain weapon-family mechanics.
    if (Number.isInteger(options.sequenceFrame)) {
      const frameCount = Math.max(1, Number(options.sequenceFrameCount) || MOTION_FRAME_COUNT);
      const frame = ((options.sequenceFrame % frameCount) + frameCount) % frameCount;
      const motionPath = [
        [0,0,0,0,0],
        [-.045,.04,-.16,-.10,-.30],
        [-.085,.075,-.32,-.32,-.18],
        [-.105,.105,-.42,-.52,-.06],
        [-.135,.13,-.48,-.68,-.02],
        [-.045,.04,-.16,-.10,-.30],
        [.155,-.16,.20,.24,.18],
        [.045,-.03,.08,.06,.03]
      ];
      const phase = frame / frameCount * motionPath.length;
      const segment = Math.floor(phase) % motionPath.length;
      const blend = phase - Math.floor(phase);
      const eased = blend * blend * (3 - 2 * blend);
      const from = motionPath[segment], to = motionPath[(segment + 1) % motionPath.length];
      const names = ['body','leg','arm','weapon','shield'];
      names.forEach((name,index) => { poseMotion[name] = from[index] + (to[index] - from[index]) * eased; });
      const attackWeight = Math.max(0, 1 - Math.abs(phase - 3.5) / 1.5);
      if (weaponPose === 'thrust') {
        poseMotion.arm -= .10 * attackWeight; poseMotion.weapon += .28 * attackWeight;
        poseMotion.body -= .035 * attackWeight; poseMotion.leg += .035 * attackWeight;
      } else if (weaponPose === 'heavy') {
        poseMotion.arm -= .08 * attackWeight; poseMotion.weapon -= .16 * attackWeight;
        poseMotion.body -= .055 * attackWeight; poseMotion.leg += .02 * attackWeight;
      } else if (weaponPose === 'ranged') {
        poseMotion.arm += .16 * attackWeight; poseMotion.weapon += .42 * attackWeight;
        poseMotion.body += .04 * attackWeight; poseMotion.leg -= .03 * attackWeight;
      } else if (weaponPose === 'unarmed') {
        poseMotion.arm -= .18 * attackWeight; poseMotion.weapon = 0;
        poseMotion.body -= .02 * attackWeight; poseMotion.leg += .045 * attackWeight;
      }
      const cycle = frame / frameCount * Math.PI * 2;
      poseMotion.body += Math.sin(cycle * 2) * .018;
      poseMotion.leg += Math.sin(cycle * 2 + 2.1) * .035;
      poseMotion.arm += Math.sin(cycle * 2 + 1.15) * .025;
      poseMotion.weapon += Math.sin(cycle * 2 + .8) * .022;
      poseMotion.shield += Math.sin(cycle * 2 + 2.7) * .018;
    }

    // Soft contact shadow shifts with the stance rather than reading as a flat ellipse.
    const shadowPhase = Number.isInteger(options.sequenceFrame)
      ? options.sequenceFrame / (Number(options.sequenceFrameCount) || MOTION_FRAME_COUNT) * Math.PI * 2 : 0;
    const shadowShift = Math.sin(shadowPhase) * 2.1;
    c.save();
    const groundShadow = c.createRadialGradient(64 + shadowShift,155,1,64 + shadowShift,155,34);
    groundShadow.addColorStop(0,'rgba(7,10,15,.66)');
    groundShadow.addColorStop(.48,'rgba(9,12,17,.38)');
    groundShadow.addColorStop(1,'rgba(9,12,17,0)');
    c.fillStyle = groundShadow;
    c.beginPath(); c.ellipse(64 + shadowShift,155,31 + Math.abs(shadowShift),5,0,0,Math.PI*2); c.fill();
    c.restore();
    ellipse(48 + shadowShift * .45,153,6,1.2,'#0b1119a8');
    ellipse(80 + shadowShift * .45,153,7,1.2,'#0b1119a8');
    if(weapon==='composite-bow'||weapon==='short-composite-bow'||weapon==='yew-longbow'||weapon==='longbow'||weapon==='recurvedBow'||weapon==='bow'){
      c.strokeStyle=weaponTrim;c.lineWidth=4;c.beginPath();c.ellipse(27,79,18,43,-.1,-1.05,1.05);c.stroke();
      line(29,39,30,119,lightSteel,1);
      poly([[35,37],[42,28],[46,37],[41,51]],leatherHi,dark,1);
      for(let i=0;i<4;i+=1){line(38+i*3,37,43+i*3,19,steel,1);poly([[41+i*3,20],[44+i*3,13],[47+i*3,21]],lightSteel,dark,1);}
    }

    // Lower body: separate thigh volumes, knees, ankles and sandals.
    c.save(); c.translate(64,102); c.rotate(poseMotion.leg); c.scale(physique.legs,1); c.translate(-64,-102);
    poly([[45,99],[61,101],[59,123],[54,145],[43,148],[39,137]],skin[1]);
    poly([[68,101],[84,98],[89,121],[84,144],[73,148],[68,126]],skin[1]);
    poly([[46,112],[57,113],[54,144],[45,146],[41,137]],skin[2],dark,1);
    poly([[72,112],[84,110],[87,140],[78,146],[72,137]],skin[2],dark,1);
    line(43,125,55,128,skin[0],2); line(73,125,84,124,skin[0],2);
    poly([[39,142],[54,142],[59,153],[35,155]],leather,dark,2);
    poly([[73,142],[86,140],[94,151],[70,155]],leather,dark,2);
    line(39,147,54,149,'#d5b779',2); line(76,147,89,148,'#d5b779',2);
    line(43,137,52,139,kit.light,2); line(76,137,84,138,kit.light,2);

    c.restore();

    // Base tunic with stitched side panels and a visible waist seam.
    poly([[44,64],[52,56],[76,56],[84,64],[81,103],[74,119],[54,119],[47,103]],kit.shade,dark,2);
    poly([[47,66],[54,61],[74,61],[81,67],[78,100],[72,114],[56,114],[50,100]],kit.cloth,dark,1);
    line(52,70,52,101,kit.light,1.5); line(76,70,76,101,kit.shade,1.5);
    line(56,75,72,75,'#ffffff28',1);
    rect(48,109,32,6,leather); rect(58,108,16,8,kit.metal); rect(63,110,7,4,kit.shade);
    rivets(50,111,2,6); rivets(76,111,2,5);

    // Legs equipment is layered over cloth and skin, with different silhouettes.
    c.save(); c.translate(64,102); c.rotate(poseMotion.leg); c.scale(physique.legs,1); c.translate(-64,-102);
    if(loadout.legs && loadout.legs.id==='greaves'){
      poly([[42,114],[57,116],[54,146],[45,149],[39,140]],'#a7b7b4',dark,2);
      poly([[72,113],[87,112],[90,141],[79,149],[72,141]],'#a7b7b4',dark,2);
      poly([[44,117],[54,119],[51,141],[45,143]],'#dce3dc',null,0);
      poly([[74,117],[84,116],[87,139],[79,143]],'#dce3dc',null,0);
      line(42,126,55,128,trim('legs'),3); line(72,125,87,124,trim('legs'),3);
      rivets(45,119,2,6,trim('legs')); rivets(76,118,2,6,trim('legs'));
    } else if(loadout.legs && loadout.legs.id==='leatherGreaves'){
      for(let y=119;y<143;y+=6){line(42,y,55,y+4,'#b9865e',3);line(72,y+3,86,y-1,'#b9865e',3);}
      line(43,117,55,120,kit.metal,2); line(74,118,86,116,kit.metal,2);
    } else if(loadout.legs && loadout.legs.id==='ironGreaves'){
      poly([[40,113],[58,115],[56,149],[43,151],[37,139]],'#394c5b',dark,3);
      poly([[44,117],[54,119],[52,144],[44,146]],'#718b98',null,0);
      line(40,120,56,122,'#d2a96b',3);line(40,132,54,134,'#8da1a6',2);
      rivets(43,117,3,5,'#e5c17b');line(44,145,53,145,'#d8c08a',2);
      poly([[70,113],[90,112],[94,141],[80,151],[69,140]],'#394c5b',dark,3);
      poly([[75,117],[86,115],[90,140],[80,146]],'#718b98',null,0);
      line(72,120,89,119,'#d2a96b',3);line(74,132,89,130,'#8da1a6',2);rivets(77,117,3,5,'#e5c17b');
    } else if(loadout.legs && loadout.legs.id==='paddedGreaves'){
      poly([[42,115],[58,118],[54,145],[44,149],[39,139]],'#796b62',dark,2);
      poly([[72,115],[88,113],[91,141],[80,149],[71,141]],'#796b62',dark,2);
      for(let y=119;y<143;y+=5){line(41,y,56,y+3,'#d2b991',2);line(73,y+2,88,y-1,'#d2b991',2);}
      line(42,146,54,147,kit.light,2);line(75,146,87,144,kit.light,2);
    } else if(loadout.legs && loadout.legs.id==='scaleGreaves'){
      poly([[41,115],[57,116],[54,147],[44,150],[38,138]],'#647f81',dark,2);
      poly([[72,115],[89,113],[91,140],[80,149],[72,140]],'#647f81',dark,2);
      for(let row=0;row<4;row+=1){const y=119+row*6;poly([[43,y],[55,y+1],[53,y+6],[44,y+5]],row%2?'#b8c6b6':'#819b98',dark,1);poly([[74,y],[87,y-1],[88,y+5],[76,y+6]],row%2?'#b8c6b6':'#819b98',dark,1);}
      line(42,118,55,119,trim('legs'),2);line(74,118,88,116,trim('legs'),2);
    } else if(loadout.legs && loadout.legs.style && loadout.legs.style.startsWith('legs-')){
      const p=paletteFor(loadout.legs);
      poly([[41,115],[57,116],[54,147],[44,150],[38,138]],p.base,dark,2);
      poly([[72,115],[89,113],[91,140],[80,149],[72,140]],p.base,dark,2);
      if(loadout.legs.style.includes('scale')){
        for(let row=0;row<4;row+=1){const y=118+row*6;poly([[43,y],[55,y+1],[53,y+6],[44,y+5]],row%2?p.hi:p.base,dark,1);poly([[74,y],[87,y-1],[88,y+5],[76,y+6]],row%2?p.hi:p.base,dark,1);}
      }else if(loadout.legs.style.includes('mail')){
        for(let y=119;y<144;y+=5)for(let x=43;x<56;x+=5)ellipse(x+(y%2),y,2,2,p.hi,dark,1);
        for(let y=119;y<144;y+=5)for(let x=75;x<89;x+=5)ellipse(x+(y%2),y,2,2,p.hi,dark,1);
      }else if(loadout.legs.style.includes('quilted')||loadout.legs.style.includes('wrap')){
        for(let y=120;y<144;y+=5){line(42,y,55,y+3,p.hi,2);line(74,y+3,88,y,p.hi,2);}
      }else{
        line(43,121,55,123,p.edge,2);line(42,133,54,135,p.hi,2);line(75,121,88,119,p.edge,2);line(76,133,89,131,p.hi,2);rivets(45,119,3,4,p.edge);rivets(77,118,3,4,p.edge);
      }
      line(42,146,54,147,p.edge,2);line(75,146,87,144,p.edge,2);
    } else {
      poly([[43,117],[55,119],[51,141],[45,144],[40,136]],kit.metal,dark,1);
      poly([[74,117],[85,115],[88,138],[79,143],[74,135]],kit.metal,dark,1);
    }

    c.restore();

    // Pteruges: a compact waist makes the trained shoulder-to-waist taper legible.
    c.save(); c.translate(64,0); c.scale(physique.waist,1); c.translate(-64,0);
    if(loadout.waist){
      if(loadout.waist.id==='lamellarPteruges' || loadout.waist.id==='chainPteruges'){
        poly([[40,108],[88,108],[85,132],[76,134],[70,129],[64,137],[57,130],[49,136],[43,129]],loadout.waist.id==='lamellarPteruges'?'#637c84':'#554b4c',dark,2);
        if(loadout.waist.id==='lamellarPteruges'){
          for(let row=0;row<3;row+=1)for(let col=0;col<6;col+=1){const x=44+col*7+(row%2?2:0),y=110+row*7;poly([[x,y],[x+6,y],[x+5,y+6],[x,y+5]],(row+col)%2?'#b6c5bd':'#7e9698',dark,1);rect(x+2,y+2,2,1,trim('waist'));}
        }else{
          for(let x=44;x<89;x+=5){for(let y=111;y<131;y+=5){ellipse(x+(y%2),y,2,2,'#b6b0a4',dark,1);}}
          for(let i=0;i<7;i+=1){const x=43+i*6;line(x,112,x+1,133,'#8a684e',2);}
        }
      } else if(loadout.waist.id==='reinforcedPteruges'){
        poly([[40,108],[88,108],[85,133],[76,130],[71,136],[64,130],[57,136],[51,129],[44,132]],'#657b7e',dark,2);
        for(let row=0;row<2;row+=1)for(let col=0;col<6;col+=1){
          const x=45+col*7+(row%2?2:0),y=112+row*10;
          poly([[x,y],[x+6,y+1],[x+5,y+8],[x,y+7]],(row+col)%2?'#b7c5bf':'#758e92',dark,1);
          rect(x+2,y+2,2,1,trim('waist'));
        }
      }else if(loadout.waist.style && loadout.waist.style.startsWith('waist-')){
        const p=paletteFor(loadout.waist);
        poly([[40,108],[88,108],[85,133],[76,136],[70,130],[64,138],[57,131],[49,136],[43,130]],p.base,dark,2);
        if(loadout.waist.style.includes('lamellar')||loadout.waist.style.includes('scale')||loadout.waist.style.includes('tasset')){
          for(let row=0;row<3;row+=1)for(let col=0;col<6;col+=1){const x=44+col*7+(row%2?2:0),y=110+row*7;poly([[x,y],[x+6,y],[x+5,y+6],[x,y+5]],(row+col)%2?p.hi:p.base,dark,1);rect(x+2,y+2,2,1,p.edge);}
        }else if(loadout.waist.style.includes('mail')){
          for(let y=111;y<132;y+=5)for(let x=44;x<88;x+=5)ellipse(x+(y%2),y,2,2,p.hi,dark,1);
        }else if(loadout.waist.style.includes('quilted')||loadout.waist.style.includes('linen')){
          for(let y=112;y<131;y+=6){line(43,y,86,y+2,p.hi,2);line(45,y+3,84,y+5,p.shade,1);}
        }else{
          for(let x=44;x<88;x+=6){line(x,111,x-1,132,p.hi,2);line(x+2,115,x+1,127,p.edge,1);}
        }
      }else{
        for(let i=0;i<7;i+=1){
          const x=43+i*6;
          poly([[x,112],[x+6,112],[x+5,132+(i%2)*3],[x,128+(i%2)*3]],i%2?'#956b49':'#bc8a5b',dark,1);
          line(x+2,116,x+2,126,'#e1c18a',1);
        }
      }
    }else{
      for(let i=0;i<6;i+=1){const x=45+i*7;poly([[x,113],[x+5,114],[x+4,127],[x,126]],i%2?kit.cloth:kit.light,dark,1);}
    }
    c.restore();

    // Torso, neck and face; armor layers below change the entire chest silhouette.
    c.save(); c.translate(64,82); c.rotate(poseMotion.body); c.scale(bodyWidth,1); c.translate(-64,-82);
    poly([[40,61],[49,52],[78,52],[91,64],[87,99],[77,111],[48,108],[38,96]],skin[1],dark,2);
    poly([[48,59],[55,55],[76,55],[84,62],[82,101],[74,108],[51,104],[44,95]],kit.cloth,dark,2);
    // The shield arm stays a separate counter-balance while the weapon arm
    // articulates from the shoulder for attacks, parries, evasions and recoil.
    poly([[42,61],[53,58],[57,69],[49,82],[38,91],[31,85],[35,71]],skin[1],dark,2);
    poly([[37,72],[48,77],[43,89],[34,91],[30,84]],skin[2],dark,1);
    line(39,78,47,81,kit.light,2);
    // Fine biceps, triceps and deltoid contours give exposed skin a rounded,
    // anatomical read at the actual arena size instead of a flat polygon fill.
    c.save();
    c.globalAlpha=.38;
    c.lineCap='round';
    c.lineJoin='round';
    c.strokeStyle=skin[0];
    c.lineWidth=1.35;
    c.beginPath();
    c.moveTo(36,68); c.quadraticCurveTo(41,65,48,70);
    c.moveTo(38,74); c.quadraticCurveTo(43,78,48,76);
    c.moveTo(39,82); c.quadraticCurveTo(43,85,47,81);
    c.stroke();
    c.globalAlpha=.32;
    c.strokeStyle=skin[2];
    c.lineWidth=1.05;
    c.beginPath();
    c.moveTo(36,73); c.quadraticCurveTo(40,76,41,81);
    c.moveTo(44,68); c.quadraticCurveTo(49,72,50,77);
    c.stroke();
    c.restore();
    poly([[32,84],[44,86],[41,98],[31,95]],kit.metal,dark,2);
    line(33,88,42,91,lightSteel,2);
    c.save();
    c.translate(82,66); c.rotate(poseMotion.arm); c.translate(-82,-66);
    poly([[79,58],[90,62],[97,76],[109,87],[103,97],[88,88],[78,74]],skin[1],dark,2);
    poly([[88,72],[98,78],[105,88],[100,93],[91,86]],skin[2],dark,1);
    line(91,77,100,82,kit.light,2);
    c.save();
    c.globalAlpha=.4;
    c.lineCap='round';
    c.lineJoin='round';
    c.strokeStyle=skin[0];
    c.lineWidth=1.4;
    c.beginPath();
    c.moveTo(83,65); c.quadraticCurveTo(91,66,96,75);
    c.moveTo(85,72); c.quadraticCurveTo(91,80,98,81);
    c.moveTo(94,83); c.quadraticCurveTo(100,86,103,91);
    c.stroke();
    c.globalAlpha=.3;
    c.strokeStyle=skin[2];
    c.lineWidth=1;
    c.beginPath();
    c.moveTo(88,68); c.quadraticCurveTo(91,72,92,76);
    c.moveTo(97,78); c.quadraticCurveTo(102,83,104,87);
    c.stroke();
    c.restore();
    poly([[97,84],[106,87],[108,98],[98,100]],kit.metal,dark,2);
    line(98,89,106,92,lightSteel,2);
    c.restore();

    // Match armor and shoulder pieces to the underlying fighter's physical build.
    c.save(); c.translate(64,82); c.scale(bodyWidth,1); c.translate(-64,-82);

    // Chest armor: item IDs are not mere on/off flags — each has different material,
    // texture, edge trim, and visible construction.
    if(loadout.chest && loadout.chest.id==='lorica'){
      poly([[47,61],[55,55],[77,56],[85,64],[82,94],[75,105],[52,102],[43,91]],'#788b91',dark,3);
      poly([[50,63],[56,59],[75,60],[81,66],[78,91],[72,100],[55,98],[48,89]],'#536b75',null,0);
      for(let row=0;row<5;row+=1)for(let col=0;col<4;col+=1){
        const x=50+col*8+(row%2?3:0),y=64+row*7;
        poly([[x,y],[x+7,y+1],[x+6,y+6],[x+1,y+5]],(row+col)%2?'#b8c7c4':'#8eaaa9',dark,1);
        rect(x+2,y+1,2,1,trim('chest'));
      }
      line(48,70,80,71,trim('chest'),2); line(51,94,77,95,trim('chest'),2);
      rivets(49,65,4,8,trim('chest'));
    }else if(loadout.chest && loadout.chest.id==='muscleCuirass'){
      poly([[46,61],[54,53],[78,54],[87,64],[83,96],[75,105],[51,103],[42,92]],'#95744c',dark,3);
      poly([[51,62],[57,58],[74,59],[81,67],[78,90],[72,99],[55,98],[48,88]],'#c5a46a',null,0);
      poly([[55,61],[64,58],[73,61],[74,76],[64,84],[53,75]],'#e0c48d',dark,1);
      line(50,76,79,76,'#6c513d',2);line(54,91,76,91,'#ead39a',2);
      rivets(49,65,4,8,trim('chest'));ellipse(65,78,4,5,'#d7b978',dark,1);
    }else if(loadout.chest && loadout.chest.id==='mailCuirass'){
      poly([[46,61],[54,55],[79,56],[87,65],[84,97],[76,106],[50,103],[42,92]],'#45545d',dark,3);
      for(let y=62;y<101;y+=4)for(let x=49;x<81;x+=5){ellipse(x+(y%2?2:0),y,2,2,(x+y)%2?'#cad1ca':'#879da2',dark,1);}
      line(47,64,82,66,trim('chest'),2);line(49,98,78,100,trim('chest'),2);
      poly([[47,62],[55,56],[79,57],[85,65]],'#9babb0',dark,1);
    }else if(loadout.chest && loadout.chest.id==='reinforcedLinen'){
      poly([[46,61],[54,55],[78,56],[86,65],[82,96],[75,104],[51,102],[42,91]],'#9b8b68',dark,2);
      poly([[50,63],[57,59],[75,60],[81,67],[78,92],[72,99],[54,97],[48,88]],'#d8c8a5',null,0);
      for(let row=0;row<4;row+=1){const y=65+row*8;line(49,y,80,y+2,row%2?'#736a55':'#f0e2c4',3);line(52,y+3,77,y+4,'#ad966f',1);}
      poly([[48,63],[43,71],[48,88],[54,82]],'#c7b48d',dark,1);poly([[81,63],[88,70],[82,88],[77,82]],'#c7b48d',dark,1);
      rivets(53,63,4,7,trim('chest'));
    }else if(loadout.chest && loadout.chest.id==='linenCuirass'){
      poly([[47,61],[55,55],[77,56],[85,64],[82,94],[75,105],[52,102],[43,91]],'#d7c8a7',dark,2);
      poly([[51,64],[57,59],[74,60],[81,66],[78,91],[72,100],[55,98],[48,89]],'#ae9b7b',null,0);
      for(let row=0;row<5;row+=1){const y=66+row*6;line(49,y,80,y+2,row%2?'#eee2c6':'#7e715e',2);}
      line(51,61,76,100,trim('chest'),2); line(80,63,52,98,trim('chest'),2);
      for(let i=0;i<4;i+=1)rect(61,68+i*7,3,2,'#4c4140');
    }else if(loadout.chest && loadout.chest.style && loadout.chest.style.startsWith('chest-')){
      const p=paletteFor(loadout.chest), style=loadout.chest.style;
      poly([[46,61],[54,55],[78,56],[86,65],[82,96],[75,104],[51,102],[42,91]],p.shade,dark,3);
      poly([[50,63],[57,59],[75,60],[81,67],[78,92],[72,99],[54,97],[48,88]],p.base,null,0);
      if(style.includes('mail')){
        for(let y=64;y<97;y+=4)for(let x=50;x<80;x+=5)ellipse(x+(y%2?2:0),y,2,2,p.hi,dark,1);
        line(48,65,82,67,p.edge,2);line(49,96,77,98,p.edge,2);
      }else if(style.includes('scale')||style.includes('lamellar')||style.includes('segmentata')){
        for(let row=0;row<5;row+=1)for(let col=0;col<4;col+=1){const x=50+col*8+(row%2?3:0),y=64+row*6;poly([[x,y],[x+7,y+1],[x+6,y+6],[x+1,y+5]],(row+col)%2?p.hi:p.base,dark,1);rect(x+2,y+2,2,1,p.edge);}
        if(style.includes('segmentata'))for(let y=65;y<94;y+=8)line(48,y,82,y+2,p.edge,2);
      }else if(style.includes('linen')||style.includes('laminate')){
        for(let y=66;y<96;y+=6){line(49,y,80,y+2,p.hi,3);line(52,y+3,77,y+4,p.shade,1);}
        poly([[48,63],[43,71],[48,88],[54,82]],p.hi,dark,1);poly([[81,63],[88,70],[82,88],[77,82]],p.hi,dark,1);
      }else if(style.includes('quilted')||style.includes('leather')||style.includes('hide')){
        for(let y=66;y<96;y+=7){line(49,y,80,y+2,p.edge,1);line(50,y+3,79,y+4,p.hi,2);}
        line(50,65,77,98,p.edge,1);line(80,65,53,98,p.edge,1);
      }else if(style.includes('muscle')||style.includes('ribbed')){
        poly([[54,62],[64,59],[75,63],[76,78],[64,86],[52,76]],p.hi,dark,1);line(50,77,79,77,p.edge,2);ellipse(64,79,4,5,p.edge,dark,1);
        for(let y=67;y<96;y+=8)line(49,y,80,y+2,p.shade,2);
      }else{
        for(let y=66;y<96;y+=7)line(49,y,80,y+2,p.edge,2);
        rivets(52,64,4,7,p.hi);
      }
      line(47,64,82,66,p.edge,2);rivets(49,65,4,8,p.edge);
    }else{
      poly([[48,62],[56,58],[76,59],[83,66],[80,91],[73,101],[53,99],[46,90]],'#5f7076',dark,2);
      line(51,67,78,68,'#aab8b3',2); line(49,77,79,78,'#354b55',2); line(52,88,76,89,'#aab8b3',2);
    }

    // Shoulder slots visibly change asymmetry and silhouette.
    if(loadout.shoulders && loadout.shoulders.id==='bronzePauldron'){
      poly([[77,57],[90,58],[99,68],[94,82],[82,79],[75,69]],'#b9874e',dark,3);
      poly([[80,60],[89,61],[95,69],[90,77],[83,75],[78,68]],'#e0bd7b',null,0);
      rivets(81,63,3,5,trim('shoulders'));
      line(79,70,92,73,'#735038',2);
    }else if(loadout.shoulders && loadout.shoulders.id==='manica'){
      poly([[79,57],[92,59],[101,72],[96,91],[86,91],[78,80]],'#9b754e',dark,3);
      for(let i=0;i<5;i+=1){const y=62+i*6;line(82,y,97,y+3,'#e0c18a',3);line(82,y+2,96,y+5,'#604a39',1);rivets(86,y,2,5,trim('shoulders'));}
    }else if(loadout.shoulders && loadout.shoulders.id==='scaleMantle'){
      poly([[40,56],[53,52],[77,52],[93,60],[92,78],[77,74],[59,75],[43,70]],'#505f63',dark,2);
      for(let row=0;row<3;row+=1)for(let col=0;col<7;col+=1){const x=44+col*7+(row%2?2:0),y=56+row*6;poly([[x,y],[x+7,y+2],[x+5,y+7],[x,y+6]],(row+col)%2?'#d0c3a1':'#849b9e',dark,1);rect(x+2,y+2,2,1,trim('shoulders'));}
    }else if(loadout.shoulders && loadout.shoulders.id==='armoredManica'){
      poly([[77,55],[94,59],[103,77],[98,96],[85,91],[76,77]],'#424e5a',dark,3);
      for(let i=0;i<6;i+=1){const y=58+i*6;poly([[80,y],[94,y+3],[96,y+8],[82,y+5]],'#a2b0af',dark,1);line(81,y+2,94,y+5,'#e3c28a',2);rivets(84,y+1,2,5,'#e4c27b');}
    }else if(loadout.shoulders && loadout.shoulders.id==='paddedMantle'){
      poly([[40,57],[53,53],[76,53],[92,61],[88,74],[74,69],[59,71],[44,69]],'#6e5c55',dark,2);
      for(let x=47;x<88;x+=7){line(x,58,x-2,68,'#d7b98e',2);rect(x,58,2,2,trim('shoulders'));}
    }
    if(loadout.shoulders && loadout.shoulders.style && loadout.shoulders.style.startsWith('shoulder-')){
      const p=paletteFor(loadout.shoulders), style=loadout.shoulders.style;
      if(style.includes('mantle')||style.includes('scale')||style.includes('mail')||style.includes('linen')||style.includes('hide')){
        poly([[40,56],[53,52],[77,52],[94,61],[91,77],[76,73],[59,75],[43,70]],p.base,dark,2);
        if(style.includes('mail')){for(let y=58;y<75;y+=4)for(let x=45;x<90;x+=6)ellipse(x+(y%2),y,2,2,p.hi,dark,1);}
        else if(style.includes('scale')){for(let row=0;row<3;row+=1)for(let col=0;col<7;col+=1){const x=44+col*7+(row%2?2:0),y=56+row*6;poly([[x,y],[x+7,y+2],[x+5,y+7],[x,y+6]],(row+col)%2?p.hi:p.base,dark,1);}}
        else for(let x=46;x<90;x+=7)line(x,58,x-2,72,p.edge,2);
      }else{
        poly([[77,55],[94,58],[103,76],[97,94],[84,89],[75,74]],p.base,dark,3);
        poly([[80,59],[91,62],[98,76],[92,88],[84,84],[78,72]],p.hi,null,0);
        for(let y=61;y<87;y+=6){line(80,y,96,y+3,p.edge,2);rivets(83,y,2,6,p.edge);}
      }
    }

    // Extra visible engraving and inlay from armory upgrades.
    if(armorLevel>0){
      for(let i=0;i<armorLevel;i+=1){line(52,67+i*5,75,67+i*5,armorLevel===3?'#f0d28b':'#c6aa76',1);}
      if(armorLevel>=2){rect(61,82,8,3,'#e1c17a');}
      if(armorLevel>=3){ellipse(65,75,3,3,'#f0d28b',dark,1);}
    }

    c.restore();

    // Neck, ears, facial features and seeded hairstyle.
    c.save(); c.translate(66,34); c.scale(faceStyle.width,faceStyle.height); c.translate(-66,-34);
    rect(56,42,16,16,skin[1]); rect(58,44,12,11,skin[0]);
    ellipse(49,31,3.3,5.5,skin[1]); ellipse(79,31,3.3,5.5,skin[1]);
    c.beginPath();c.moveTo(53,17);c.quadraticCurveTo(64,12,77,17);
    c.quadraticCurveTo(86,24,82,39);c.quadraticCurveTo(79+faceStyle.jaw,49,67,53);
    c.quadraticCurveTo(56-faceStyle.jaw,52,50,42);c.quadraticCurveTo(45,29,53,17);
    c.closePath();c.fillStyle=skin[0];c.fill();c.strokeStyle=dark;c.lineWidth=1.4;c.stroke();
    poly([[50,28],[56,24],[58,43],[53,46],[49,38]],skin[1],null,0);
    line(53,27,62,27+faceStyle.browSlope,dark,1.6);
    line(70,27-faceStyle.browSlope*.35,79,27,dark,1.6);
    line(54,31+faceStyle.eyeY,62,31+faceStyle.eyeY*.65,skin[2],1.1);
    line(70,31+faceStyle.eyeY*.65,78,31+faceStyle.eyeY,skin[2],1.1);
    ellipse(58+faceStyle.pupil,32+faceStyle.eyeY,1.65,1.25,dark);
    ellipse(74+faceStyle.pupil,32+faceStyle.eyeY,1.65,1.25,dark);
    ellipse(58.2+faceStyle.pupil,31.8+faceStyle.eyeY,.45,.4,'#fff1d5');
    ellipse(74.2+faceStyle.pupil,31.8+faceStyle.eyeY,.45,.4,'#fff1d5');
    line(66,29,63+faceStyle.nose,39,skin[2],1.45);
    ellipse(64+faceStyle.nose,39,1.35,.8,skin[1]);
    if(faceStyle.mouthOpen){ellipse(65,45,3.8,2.5,'#512e31',dark,.7);line(62,47,68,47,skin[0],.7);}
    else{c.beginPath();c.moveTo(59,44);c.quadraticCurveTo(65,44+faceStyle.mouthDrop,72,44);c.strokeStyle='#75463f';c.lineWidth=1.25;c.stroke();line(61,47,70,47,skin[0],.65);}
    c.save();
    c.globalAlpha=.34;
    c.lineCap='round';
    c.strokeStyle=skin[0];
    c.lineWidth=1.1;
    c.beginPath();
    c.moveTo(54,35); c.quadraticCurveTo(56,40,59,42);
    c.moveTo(77,35); c.quadraticCurveTo(75,40,72,42);
    c.moveTo(59,48); c.quadraticCurveTo(65,51,72,48);
    c.stroke();
    c.globalAlpha=.28;
    c.strokeStyle=skin[2];
    c.beginPath();
    c.moveTo(61,36); c.quadraticCurveTo(64,39,64,42);
    c.moveTo(70,47); c.quadraticCurveTo(73,46,75,44);
    c.stroke();
    c.restore();
    if(random(4)>.20){
      const hairStyle=hash(seed+'|hair')%5;
      if(hairStyle===0){poly([[49,27],[49,15],[57,8],[74,8],[82,17],[81,26],[74,20],[60,19],[54,26]],hair,dark,1.3);}
      else if(hairStyle===1){poly([[49,27],[49,16],[57,8],[74,8],[82,17],[80,24],[73,19],[66,22],[58,18],[53,28]],hair,dark,1.3);for(let x=56;x<77;x+=5)line(x,13,x+2,18,skin[2],.65);}
      else if(hairStyle===2){poly([[48,27],[50,17],[59,8],[75,8],[83,18],[80,26],[77,20],[70,17],[62,20],[54,26]],hair,dark,1.3);poly([[49,22],[44,30],[48,39],[53,36],[52,29]],hair,dark,1);}
      else if(hairStyle===3){poly([[49,27],[49,17],[57,8],[73,8],[81,15],[78,22],[72,18],[64,21],[57,18],[53,29]],hair,dark,1.3);line(74,12,79,17,skin[2],.7);line(57,12,53,18,skin[2],.7);}
      else{poly([[50,26],[51,17],[59,9],[75,9],[81,18],[78,26],[72,20],[64,17],[56,22]],hair,dark,1.3);line(53,26,48,42,hair,2);line(78,25,83,42,hair,2);}
      const beardStyle=hash(seed+'|beard')%5;
      if(beardStyle===0){poly([[56,44],[60,48],[70,48],[76,44],[74,52],[68,55],[61,54]],hair,dark,.9);}
      else if(beardStyle===1){poly([[53,42],[59,46],[65,47],[72,45],[79,42],[77,53],[70,58],[62,57],[55,52]],hair,dark,.9);}
      else if(beardStyle===2){line(57,46,62,49,hair,1.7);line(68,49,75,45,hair,1.7);}
      else if(beardStyle===3){poly([[59,47],[64,49],[69,48],[72,46],[70,52],[65,54],[60,52]],hair,dark,.8);}
      else{line(54,40,56,47,hair,1.6);line(77,40,75,47,hair,1.6);}
    }

    // P34: layered facial planes keep the eyes, brow, nose and mouth readable
    // at arena scale. All marks are seeded from fighter identity and stay inside
    // the existing head silhouette.
    c.save();
    c.lineCap='round';
    c.lineJoin='round';
    c.globalAlpha=.48;
    c.strokeStyle=skin[2];
    c.lineWidth=1.25;
    c.beginPath();
    c.moveTo(53,28); c.quadraticCurveTo(57,26+faceStyle.browSlope*.25,61,28+faceStyle.browSlope*.1);
    c.moveTo(70,28-faceStyle.browSlope*.1); c.quadraticCurveTo(74,26+faceStyle.browSlope*.25,78,28);
    c.moveTo(54,34); c.quadraticCurveTo(57,36,60,35);
    c.moveTo(71,35); c.quadraticCurveTo(75,36,78,34);
    c.stroke();
    c.globalAlpha=.34;
    c.strokeStyle=skin[0];
    c.lineWidth=1.1;
    c.beginPath();
    c.moveTo(62,35); c.quadraticCurveTo(60,39,61,41);
    c.moveTo(62,42); c.quadraticCurveTo(65,44,68,42);
    c.moveTo(54,39); c.quadraticCurveTo(57,43,61,44);
    c.moveTo(72,44); c.quadraticCurveTo(76,42,78,39);
    c.stroke();
    c.globalAlpha=.42;
    c.strokeStyle='#6f4039';
    c.lineWidth=.9;
    c.beginPath();
    c.moveTo(60,46); c.quadraticCurveTo(65,46+faceStyle.mouthDrop*.35,71,46);
    c.stroke();
    c.globalAlpha=.55;
    c.fillStyle=skin[2];
    for(let i=0;i<5;i+=1){
      const x=54+random(31+i)*23;
      const y=39+random(47+i)*8;
      ellipse(x,y,.55,.7,skin[2],null,0);
    }
    c.restore();

    // Seeded facial-hair variants give exposed-head schools individual character.
    // They are painted before the helmet so metal masks and cheek guards stay in front.
    const faceHairRoll=random(83);
    if(options.classId==='norse_raider'){
      poly([[52,40],[58,43],[63,46],[68,46],[75,42],[79,40],[77,52],[72,58],[65,60],[58,56],[54,50]],hair,dark,1);
      line(57,48,62,54,'#c7a06b',1);line(72,48,68,55,'#c7a06b',1);
      ellipse(60,55,1.2,1.2,'#d6b877',dark,1);ellipse(70,55,1.2,1.2,'#d6b877',dark,1);
    }else if(options.classId==='samurai'){
      c.save();c.strokeStyle=hair;c.lineWidth=2.1;c.lineCap='round';
      c.beginPath();c.moveTo(58,43);c.quadraticCurveTo(62,45,65,43);c.moveTo(68,43);c.quadraticCurveTo(72,45,76,42);c.stroke();c.restore();
    }else if(options.classId==='pugilist' && faceHairRoll>.38){
      poly([[59,47],[63,49],[69,49],[73,46],[72,53],[66,56],[60,53]],hair,dark,1);
      line(61,49,70,49,'#c59a6d',.7);
    }else if(faceHairRoll>.86){
      poly([[58,45],[62,47],[69,47],[73,44],[72,51],[66,55],[60,52]],hair,dark,1);
    }

    c.restore();

    // Default school helmet is retained unless the player equips an actual head item.
    const headItem=loadout.head && loadout.head.id;
    if(headItem==='galea'){
      poly([[46,28],[47,15],[55,7],[74,6],[84,17],[84,31],[77,37],[52,36]],'#a97842',dark,3);
      poly([[51,17],[57,11],[74,11],[80,18],[75,23],[53,23]],'#dfba72',null,0);
      rect(50,27,30,5,'#25313c'); rect(54,28,5,2,'#d3e0d9'); rect(70,28,5,2,'#d3e0d9');
      poly([[48,27],[54,29],[55,50],[49,47]],'#98673d',dark,2);
      poly([[78,28],[84,27],[82,49],[76,51]],'#98673d',dark,2);
      poly([[62,24],[68,24],[67,45],[64,49]],'#c7d1c9',dark,1);
      if(kit.helmet==='crest'||kit.helmet==='high')poly([[58,10],[61,2],[71,0],[78,9],[73,13]],'#a43b49',dark,1);
      rivets(50,20,4,7,trim('head'));
    }else if(headItem==='ironGalea'){
      poly([[44,30],[45,13],[55,5],[76,5],[87,18],[84,39],[78,47],[50,43]],'#414f5a',dark,3);
      poly([[50,17],[57,10],[75,10],[81,19],[76,24],[53,23]],'#9eafb1',null,0);
      rect(49,28,35,7,'#202e39');rect(54,30,7,3,'#c9d6d5');rect(72,30,7,3,'#c9d6d5');
      poly([[48,29],[55,33],[54,53],[47,48]],'#64767c',dark,2);poly([[79,29],[86,29],[84,51],[77,53]],'#64767c',dark,2);
      poly([[62,23],[69,23],[69,49],[65,54],[62,49]],'#d0d8d2',dark,1);rivets(49,20,5,7,trim('head'));
      line(48,37,83,37,trim('head'),2);
    }else if(headItem==='featheredGalea'){
      poly([[46,28],[48,15],[56,7],[76,7],[84,18],[82,33],[76,39],[51,37]],'#9b7141',dark,3);
      poly([[51,18],[58,12],[74,12],[80,19],[75,24],[53,23]],'#e4c783',null,0);
      poly([[54,9],[52,0],[57,4],[61,-6],[64,2],[70,-5],[71,5],[78,-1],[76,12]],'#a94750',dark,1);
      rect(49,29,33,4,'#273544');rect(54,30,7,2,'#d8e0d8');rect(72,30,6,2,'#d8e0d8');
      line(52,37,80,38,trim('head'),2);rivets(51,20,4,7);
    }else if(headItem==='leatherHood'){
      poly([[45,32],[48,15],[58,7],[76,8],[86,22],[82,43],[74,51],[51,44]],'#463a37',dark,3);
      poly([[51,19],[58,13],[75,14],[80,22],[75,29],[53,28]],'#846348',null,0);
      poly([[47,29],[54,33],[56,51],[48,47]],'#5b493e',dark,2);poly([[77,31],[84,29],[82,49],[76,51]],'#5b493e',dark,2);
      line(50,31,82,34,'#d4bc8c',2);rect(59,12,12,3,'#b08a5f');
    }else if(headItem==='leatherCap'){
      poly([[48,28],[49,17],[58,10],[74,10],[82,18],[81,30],[74,35],[53,34]],'#654b3c',dark,2);
      poly([[52,20],[58,14],[73,14],[78,20],[72,24],[55,24]],'#a77a52',null,0);
      line(50,28,80,29,'#d1b37c',2); line(58,13,72,13,'#d1b37c',1);
      rect(55,34,4,9,'#614433'); rect(73,33,4,10,'#614433');
    }else if(headItem && loadout.head.style && loadout.head.style.startsWith('helmet-')){
      const p=paletteFor(loadout.head), style=loadout.head.style;
      if(style.includes('hood')||style.includes('coif')||style.includes('cap')){
        poly([[45,32],[48,15],[58,7],[76,8],[86,22],[82,43],[74,51],[51,44]],p.shade,dark,3);
        poly([[51,20],[58,13],[75,14],[80,22],[75,29],[53,28]],p.base,null,0);
        line(50,31,82,34,p.edge,2);line(53,39,78,42,p.hi,2);
      }else{
        const top=style.includes('conical')?0:style.includes('phrygian')?4:7;
        poly([[44,30],[46,15],[55,top],[76,top+1],[87,18],[84,38],[77,45],[50,42]],p.base,dark,3);
        poly([[50,18],[58,11],[75,12],[81,20],[76,25],[53,24]],p.hi,null,0);
        if(style.includes('closed')||style.includes('mask')||style.includes('iron')){
          rect(49,28,35,7,'#202e39');rect(54,30,7,3,p.edge);rect(72,30,7,3,p.edge);
          poly([[48,29],[55,33],[54,53],[47,48]],p.shade,dark,2);poly([[79,29],[86,29],[84,51],[77,53]],p.shade,dark,2);
        }else if(style.includes('nasal')){
          line(64,22,67,50,p.edge,3);line(49,31,82,32,p.edge,2);
        }else{
          line(48,27,83,27,p.edge,2);line(51,35,80,36,p.shade,2);
        }
        if(style.includes('crest'))poly([[56,12],[59,2],[69,0],[79,10],[73,15]],'#a94750',dark,1);
        if(style.includes('phrygian'))poly([[71,10],[85,-1],[83,18],[77,24]],p.hi,dark,1);
        if(style.includes('conical'))poly([[55,15],[64,-7],[76,15],[71,18],[64,4],[60,18]],p.edge,dark,1);
        rivets(50,20,4,7,p.edge);
      }
    }else if(kit.helmet!=='none' && kit.helmet!=='open'){
      if(kit.helmet==='crest'){
        poly([[46,28],[47,15],[55,7],[74,7],[84,17],[82,34],[76,39],[52,37]],kit.metal,dark,3);
        poly([[51,18],[58,12],[74,12],[79,18],[74,23],[53,23]],kit.light,null,0);
        poly([[58,10],[61,2],[71,0],[79,9],[73,13]],'#ad3d4a',dark,1);
        rect(65,2,4,9,'#e5bd68');
      }else if(kit.helmet==='high'||kit.helmet==='attic'){
        poly([[45,30],[48,15],[57,9],[76,12],[85,27],[80,37],[50,37]],kit.metal,dark,2);
        line(48,24,81,25,lightSteel,3); rect(54,29,22,4,'#202b36');
        if(kit.helmet==='high')poly([[58,11],[62,1],[72,4],[77,13]],'#ba4354',dark,1);
        else {rect(45,13,40,4,lightSteel);rect(58,6,17,4,kit.metal);}
      }else if(kit.helmet==='kabuto'){
        poly([[45,31],[49,13],[59,6],[75,7],[86,19],[83,34],[76,41],[51,38]],'#3d416f',dark,3);
        poly([[48,20],[57,12],[75,13],[82,21],[74,26],[53,25]],kit.metal,null,0);
        poly([[62,8],[65,0],[72,1],[76,10]],'#d3ad62',dark,1);
        line(49,28,82,30,kit.light,2);
        poly([[48,19],[42,24],[47,33]],'#3d416f',dark,1);
      }else if(kit.helmet==='closed'||kit.helmet==='nasal'){
        poly([[46,28],[47,14],[56,7],[75,7],[85,19],[83,34],[76,40],[51,38]],kit.metal,dark,3);
        poly([[52,17],[59,12],[74,13],[80,20],[74,24],[54,23]],kit.light,null,0);
        rect(52,27,29,5,'#1c2b37');rect(57,28,5,2,'#bdd4d5');rect(72,28,5,2,'#bdd4d5');
        if(kit.helmet==='nasal')poly([[64,22],[69,22],[69,47],[65,52],[62,46]],lightSteel,dark,1);
        else {rect(49,32,34,4,kit.metal);rivets(51,34,4,7);}
      }
    }

    // Even beneath a closed galea, a small eye-window lets identity and intent read.
    const closedHelmet = (headItem && headItem!=='leatherHood' && headItem!=='leatherCap')
      || (!headItem && kit.helmet!=='none' && kit.helmet!=='open');
    if(closedHelmet){
      c.save();c.globalAlpha=.78;
      line(55,30+faceStyle.eyeY*.35,61,30+faceStyle.eyeY*.2,'#d9b99b',.8);
      line(71,30+faceStyle.eyeY*.2,77,30+faceStyle.eyeY,'#d9b99b',.8);
      ellipse(58+faceStyle.pupil*.35,30.5+faceStyle.eyeY*.25,.65,.45,'#f0d6b3');
      ellipse(74+faceStyle.pupil*.35,30.5+faceStyle.eyeY*.25,.65,.45,'#f0d6b3');
      c.restore();
    }

    // P34: school-specific facial marks and worked helmet surfaces. These are
    // decorative identity cues only; the helmet silhouette and exposed face area
    // remain unchanged.
    const schoolId=String(options.classId||'murmillo');
    if(schoolId==='spartan'){
      c.save();c.globalAlpha=.72;c.strokeStyle='#a53b43';c.lineWidth=1.8;c.lineCap='round';
      c.beginPath();c.moveTo(52,39);c.lineTo(57,44);c.moveTo(77,44);c.lineTo(81,39);c.stroke();c.restore();
    }else if(schoolId==='samurai'){
      c.save();c.globalAlpha=.58;c.strokeStyle='#b64b4e';c.lineWidth=1.35;c.lineCap='round';
      c.beginPath();c.moveTo(75,39);c.quadraticCurveTo(78,42,76,46);c.stroke();c.restore();
    }else if(schoolId==='norse_raider'){
      c.save();c.globalAlpha=.62;c.strokeStyle='#c7a06b';c.lineWidth=1.15;c.lineCap='round';
      c.beginPath();c.moveTo(54,46);c.quadraticCurveTo(59,49,63,47);c.moveTo(68,47);c.quadraticCurveTo(73,49,78,45);c.stroke();c.restore();
    }else if(schoolId==='pugilist'){
      c.save();c.globalAlpha=.58;c.strokeStyle=skin[2];c.lineWidth=1.2;c.lineCap='round';
      c.beginPath();c.moveTo(52,30);c.lineTo(56,34);c.stroke();c.restore();
    }

    if(!headItem && kit.helmet!=='none' && kit.helmet!=='open'){
      const helmetHighlight=kit.light;
      c.save();c.globalAlpha=.7;c.lineCap='round';c.lineJoin='round';
      c.strokeStyle=helmetHighlight;c.lineWidth=1.1;
      c.beginPath();
      c.moveTo(51,17);c.quadraticCurveTo(63,9,77,16);
      c.moveTo(50,22);c.quadraticCurveTo(64,27,81,22);
      c.stroke();
      if(kit.helmet==='crest'||kit.helmet==='high'){
        c.globalAlpha=.72;c.strokeStyle='#f0c17a';c.lineWidth=.85;
        c.beginPath();
        c.moveTo(61,10);c.quadraticCurveTo(66,4,73,8);
        c.moveTo(64,12);c.quadraticCurveTo(69,7,76,12);
        c.stroke();
      }else if(kit.helmet==='closed'||kit.helmet==='nasal'){
        c.globalAlpha=.6;c.strokeStyle=lightSteel;c.lineWidth=.75;
        c.beginPath();c.moveTo(54,26);c.lineTo(78,26);c.moveTo(55,37);c.lineTo(78,37);c.stroke();
        for(let i=0;i<4;i+=1)ellipse(54+i*7,34,0.7,0.7,lightSteel,null,0);
      }else if(kit.helmet==='kabuto'){
        c.globalAlpha=.72;c.strokeStyle='#e0c27a';c.lineWidth=1;
        c.beginPath();c.moveTo(51,19);c.quadraticCurveTo(65,14,82,20);c.stroke();
        line(64,8,66,18,'#f1d28b',1);
      }
      c.restore();
    }

    // Shield slot: tall scutum and light parmula get different scale and ornament.
    c.save(); c.translate(26,98); c.rotate(poseMotion.shield); c.translate(-26,-98);
    if(shield==='scutum'){
      poly([[7,61],[37,59],[42,72],[40,126],[34,137],[13,133],[6,120]],'#513c33',dark,3);
      poly([[11,64],[34,63],[38,74],[36,121],[31,130],[16,127],[10,117]],'#7f3946','#d3b57a',2);
      line(24,65,24,128,'#dfc58b',2); line(13,76,34,76,kit.light,2); line(12,115,35,115,kit.shade,2);
      poly([[19,85],[29,85],[31,105],[24,111],[17,104]],'#c39a5a',dark,1);
      ellipse(24,97,4,6,'#f0d08b',dark,1);rivets(11,70,1,1);rivets(35,70,1,1);
      if(random(7)>.4){poly([[17,71],[24,66],[31,71],[24,78]],'#e4c36d',dark,1);}
    }else if(shield==='hoplon'){
      ellipse(24,98,21,27,'#493a31',dark,3);ellipse(24,98,18,24,'#b38c4e','#e5d0a0',2);
      ellipse(24,98,14,20,'#5c6e70',dark,1);ellipse(24,98,5,8,'#e0c17b',dark,2);
      for(let i=0;i<8;i+=1){const a=Math.PI*2*i/8;ellipse(24+15*Math.cos(a),98+20*Math.sin(a),2,2,'#f0d9a1',dark,1);}
    }else if(shield==='oval-scutum'){
      poly([[8,61],[37,65],[42,78],[39,123],[29,138],[12,130],[5,115]],'#4d4037',dark,3);
      poly([[12,66],[33,69],[37,81],[34,120],[28,131],[15,125],[9,114]],'#5c7180','#d5be87',2);
      line(23,68,22,130,'#e1c58c',2);line(12,83,35,84,kit.light,2);line(12,113,34,114,'#2d4756',2);
      ellipse(23,99,5,8,'#c1a36c',dark,1);rivets(13,73,3,8,trim('shield'));
    }else if(shield==='reinforced-parmula'){
      poly([[11,73],[35,67],[48,79],[44,113],[31,125],[14,115],[8,91]],'#564c40',dark,3);
      poly([[15,77],[34,72],[43,81],[40,109],[30,119],[18,110],[13,92]],'#687d77','#e1ca96',3);
      line(16,83,40,80,trim('shield'),3);line(17,107,39,105,trim('shield'),3);
      for(let i=0;i<4;i+=1)ellipse(17+i*7,77+(i%2)*2,2,2,'#edd9a5',dark,1);
      ellipse(29,96,5,7,'#d3b675',dark,1);
    }else if(shield==='iron-scutum'){
      poly([[5,59],[38,60],[44,74],[40,126],[33,139],[12,132],[4,119]],'#293d49',dark,4);
      poly([[10,64],[34,65],[39,77],[35,121],[30,132],[15,126],[8,116]],'#52636c','#b6c7c8',3);
      line(23,65,22,130,'#d2a96b',4);line(11,77,37,78,'#d7e0d8',3);line(10,115,35,117,'#d7e0d8',3);
      poly([[18,88],[30,86],[32,109],[24,115],[16,107]],'#9baeb0',dark,2);
      ellipse(24,99,4,7,'#e1c17a',dark,1);rivets(10,70,4,8,trim('shield'));
    }else if(shield==='parmula'){
      poly([[12,75],[34,68],[47,79],[43,113],[31,124],[15,114],[9,91]],'#765b43',dark,3);
      poly([[16,78],[33,73],[42,81],[39,109],[30,118],[18,110],[13,91]],'#637b67','#dfc891',2);
      line(17,86,38,84,'#e3c98f',2);line(17,106,37,104,'#334d48',2);
      ellipse(29,96,5,7,'#d3b675',dark,1);rivets(17,81,2,15);
    }else if(shield==='round'){
      ellipse(25,98,18,23,'#5c4738',dark,2);ellipse(25,98,15,20,kit.metal,'#e1c38d',2);
      ellipse(25,98,10,14,kit.cloth,dark,1);ellipse(25,98,4,7,'#d8bd7a',dark,1);
      line(10,98,40,98,kit.light,1);
    }else if(shield==='net'){
      line(8,66,42,129,'#d5c8a7',2);line(42,66,8,129,'#d5c8a7',2);
      for(let y=76;y<128;y+=9)line(10,y,40,y+1,'#eee1c1',1);
      for(let x=14;x<42;x+=8)line(x,69,x-1,127,'#b9b18f',1);
      ellipse(25,98,3,4,kit.metal);
    }else if(shield==='lasso'){
      c.strokeStyle='#cfb17b';c.lineWidth=3;c.beginPath();c.ellipse(25,84,14,20,-.25,0,Math.PI*2);c.stroke();
      line(25,102,44,130,leatherHi,3);
    }else if(shield && shield.startsWith('shield-')){
      const p=paletteFor(loadout.shield), style=shield;
      if(style.includes('buckler')){
        ellipse(26,98,15,18,p.shade,dark,3);ellipse(26,98,12,15,p.base,p.edge,2);ellipse(26,98,5,7,p.hi,dark,1);
        for(let i=0;i<6;i+=1){const a=Math.PI*2*i/6;ellipse(26+10*Math.cos(a),98+12*Math.sin(a),1.5,1.5,p.edge,dark,1);}
      }else if(style.includes('round')){
        ellipse(25,98,20,25,p.shade,dark,3);ellipse(25,98,17,22,p.base,p.edge,2);ellipse(25,98,6,8,p.hi,dark,1);
        for(let i=0;i<8;i+=1){const a=Math.PI*2*i/8;line(25+7*Math.cos(a),98+8*Math.sin(a),25+16*Math.cos(a),98+19*Math.sin(a),p.edge,1);}
      }else if(style.includes('wicker')){
        poly([[9,69],[38,66],[43,81],[39,120],[29,133],[12,126],[6,112]],p.base,dark,2);
        for(let y=75;y<124;y+=6)line(9,y,40,y+2,p.hi,2);for(let x=13;x<41;x+=6)line(x,69,x-2,128,p.edge,1);
      }else if(style.includes('oval')){
        poly([[8,62],[37,65],[42,79],[38,123],[29,137],[12,129],[6,115]],p.shade,dark,3);
        poly([[12,67],[34,70],[38,82],[34,120],[28,130],[15,124],[10,114]],p.base,p.edge,2);
        line(23,68,22,130,p.edge,3);line(12,85,36,86,p.hi,2);ellipse(23,99,5,7,p.hi,dark,1);
      }else if(style.includes('net')){
        poly([[10,67],[40,67],[42,125],[12,130]],p.shade,dark,2);
        for(let y=73;y<126;y+=8)line(11,y,41,y+2,p.hi,1);for(let x=15;x<42;x+=7)line(x,69,x-1,128,p.edge,1);
        ellipse(25,98,4,5,p.hi,dark,1);
      }else{
        poly([[5,59],[38,60],[44,74],[40,126],[33,139],[12,132],[4,119]],p.shade,dark,4);
        poly([[10,64],[34,65],[39,77],[35,121],[30,132],[15,126],[8,116]],p.base,p.edge,3);
        line(23,65,22,130,p.edge,4);line(11,77,37,78,p.hi,3);line(10,115,35,117,p.hi,3);
        ellipse(24,99,5,7,p.hi,dark,1);rivets(10,70,4,8,p.edge);
      }
    }

    c.restore();

    // Main hand weapon: shape, length, balance and quality are item-specific.
    c.save(); c.translate(101,95); c.rotate(poseMotion.weapon); c.translate(-101,-95);
    const drawBlade=(x1,y1,x2,y2,style,rareColor=weaponTrim)=>{
      line(x1,y1,x2,y2,'#4a3028',5);
      line(x1+2,y1-2,x2+2,y2-2,rareColor,3);
      line(x1+3,y1-3,x2+3,y2-3,lightSteel,1);
      line(x1-4,y1+3,x1+5,y1-4,kit.metal,3);
      if(weaponLevel>=1)line(x1+4,y1-4,x2-7,y2+11,rareColor,1);
      if(weaponLevel>=2)ellipse(x1+1,y1-4,3,3,rareColor,dark,1);
      if(weaponLevel>=3){line(x1+3,y1-5,x2+4,y2-4,'#f2dc9b',1);ellipse(x2+3,y2-2,3,3,'#f2dc9b',dark,1);}
    };
    if(weapon==='spatha'){
      drawBlade(101,98,120,28,'spatha');
      poly([[115,32],[120,15],[126,4],[125,39],[119,48]],'#d4ddda',dark,1);
      line(99,95,111,103,leather,5);line(99,92,110,100,weaponTrim,2);
    }else if(weapon==='falcata'){
      line(100,96,112,105,leather,5);
      c.beginPath();c.moveTo(111,105);c.quadraticCurveTo(123,82,116,65);c.quadraticCurveTo(131,52,133,34);c.quadraticCurveTo(133,22,127,17);c.quadraticCurveTo(125,49,108,61);c.quadraticCurveTo(102,79,111,105);c.closePath();c.fillStyle='#b6c9c8';c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();line(115,94,126,39,weaponTrim,2);
    }else if(weapon==='pugio'){
      line(102,99,115,106,leather,4);poly([[112,104],[118,87],[126,49],[125,39],[117,47],[108,88]],'#c4d0cc',dark,2);
      line(116,54,112,88,'#f1eee0',1);poly([[107,96],[119,96],[119,101],[107,101]],weaponTrim,dark,1);
    }else if(weapon==='iron-hasta'||weapon==='pilum'||weapon==='reinforced-trident'){
      line(104,147,118,17,weapon==='pilum'?'#665248':leatherHi,weapon==='pilum'?5:4);
      if(weapon==='reinforced-trident'){
        poly([[111,30],[118,5],[124,29],[120,33],[118,19],[115,34]],'#d2dcda',dark,2);
        line(118,18,106,1,'#e0e5df',2);line(118,18,130,1,'#e0e5df',2);line(106,1,108,16,weaponTrim,2);line(130,1,128,16,weaponTrim,2);
        ellipse(118,29,3,3,weaponTrim,dark,1);
      }else if(weapon==='pilum'){
        poly([[115,29],[119,5],[123,28],[120,41],[117,41]],'#aebdc0',dark,2);line(119,31,119,84,'#c3d0ce',2);rect(115,35,8,7,weaponTrim);
        line(104,63,120,63,'#a17a4d',3);
      }else{
        poly([[110,30],[118,4],[126,30],[121,27],[118,14],[115,28]],'#d4dcd9',dark,2);line(118,9,118,28,lightSteel,2);line(112,24,124,25,weaponTrim,2);
      }
    }else if(weapon==='short-composite-bow'||weapon==='yew-longbow'){
      const height=weapon==='yew-longbow'?54:37;
      c.strokeStyle=weapon==='yew-longbow'?'#c9a56d':weaponTrim;c.lineWidth=weapon==='yew-longbow'?5:4;
      c.beginPath();c.moveTo(27,80-height);c.quadraticCurveTo(4,80,28,80+height);c.stroke();
      line(27,80-height,28,80+height,'#e7dec6',1);
      if(weapon==='yew-longbow'){line(22,35,22,125,'#9a6a45',2);line(16,42,16,118,weaponTrim,2);}
      else{line(22,50,30,65,'#eee0c0',2);line(23,97,30,111,'#eee0c0',2);rect(22,77,8,4,'#c2a06a');}
    }else if(weapon==='siege-crossbow'){
      line(101,98,112,105,leather,4);
      poly([[85,66],[126,66],[130,83],[85,83]],'#4a5153',dark,3);line(86,69,126,69,'#d5dfd9',2);
      line(91,67,80,47,weaponTrim,3);line(126,68,137,47,weaponTrim,3);
      line(80,47,137,47,'#d5dfd9',3);line(107,75,120,75,leatherHi,4);rect(106,74,8,10,'#aebdc0');
      line(112,67,112,54,'#e9e1d2',2);line(112,54,112,48,'#bac9cb',1);
    }else if(weapon==='gladius' || weapon==='short-sword'){
      drawBlade(101,94,120,40,'straight');
      poly([[116,44],[120,32],[124,23],[124,48],[119,54]],lightSteel,dark,1);
    }else if(weapon==='sica'){
      line(100,95,112,105,leather,4);
      c.beginPath();c.moveTo(112,105);c.quadraticCurveTo(132,71,121,39);c.quadraticCurveTo(115,60,107,72);c.lineTo(113,47);c.quadraticCurveTo(135,57,130,84);c.quadraticCurveTo(124,104,112,105);c.closePath();
      c.fillStyle=weaponTrim;c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();
      line(120,52,127,83,lightSteel,1);
    }else if(weapon==='twin-blades'){
      drawBlade(101,95,120,50);line(28,100,10,59,'#493126',4);line(29,97,12,55,lightSteel,3);
      poly([[10,55],[7,43],[4,36],[15,51]],lightSteel,dark,1);
    }else if(weapon==='trident'||weapon==='hasta'||weapon==='venabulum'||weapon==='spear'){
      line(105,145,118,18,leatherHi,4);
      if(weapon==='trident'){
        poly([[112,31],[118,7],[124,31],[120,34],[118,23],[116,34]],'#c7d5d3',dark,2);
        line(118,19,108,3,lightSteel,2);line(118,19,128,3,lightSteel,2);
        line(108,3,108,16,weaponTrim,2);line(128,3,128,16,weaponTrim,2);
      }else if(weapon==='venabulum'){
        poly([[110,28],[118,5],[126,28],[121,27],[119,19],[116,28]],'#bac8c7',dark,2);
        line(114,29,118,11,lightSteel,1);line(122,29,118,11,lightSteel,1);
      }else{
        poly([[112,29],[119,4],[126,29],[121,25],[119,14],[116,26]],'#bdc9c8',dark,2);
        line(119,9,119,27,lightSteel,1);
      }
      if(weaponLevel>=2)line(111,63,119,63,weaponTrim,2);
    }else if(weapon==='scissor'){
      line(103,95,117,106,leather,4);
      c.strokeStyle=weaponTrim;c.lineWidth=7;c.beginPath();c.arc(118,67,22,-1.25,1.15);c.stroke();
      c.strokeStyle=lightSteel;c.lineWidth=2;c.beginPath();c.arc(118,67,22,-1.25,1.15);c.stroke();
      poly([[107,87],[117,79],[122,86],[112,96]],kit.metal,dark,1);
    }else if(weapon==='katana'||weapon==='wakizashi'){
      line(101,96,112,103,leather,4);
      c.beginPath();c.moveTo(112,103);c.quadraticCurveTo(118,65,128,29);c.lineTo(124,17);c.quadraticCurveTo(114,68,106,92);c.closePath();
      c.fillStyle='#c6d4d6';c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();
      line(113,91,125,33,'#f7f3e8',1);line(99,99,111,105,weaponTrim,3);
    }else if(weapon==='broad-axe'){
      line(103,110,119,24,leatherHi,5);
      poly([[115,43],[119,13],[129,10],[127,39],[119,50],[112,46]],'#b9c9c8',dark,2);
      poly([[119,16],[128,12],[126,35],[120,42]],'#e4e9e1',null,0);
      line(110,46,125,42,weaponTrim,2);
    }else if(weapon==='falx'||weapon==='kopis'||weapon==='khopesh'){
      line(101,97,112,105,leather,5);
      c.beginPath();c.moveTo(111,104);c.quadraticCurveTo(121,78,116,63);c.quadraticCurveTo(128,45,130,20);c.quadraticCurveTo(136,43,124,68);c.quadraticCurveTo(123,92,111,104);c.closePath();
      c.fillStyle=weapon==='khopesh'?'#b9a77c':'#c2d0cf';c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();line(116,93,127,36,weaponTrim,2);
      if(weapon==='khopesh')line(125,27,133,18,weaponTrim,3);
    }else if(weapon==='mace'||weapon==='hammer'||weapon==='club'){
      line(105,109,119,28,leatherHi,5);
      if(weapon==='mace'){
        ellipse(121,22,9,10,'#596a73',dark,2);for(let i=0;i<6;i+=1){const a=Math.PI*2*i/6;line(121,22,121+12*Math.cos(a),22+12*Math.sin(a),lightSteel,2);}
      }else if(weapon==='hammer'){
        poly([[106,22],[132,22],[134,35],[105,35]],'#74858a',dark,3);poly([[106,24],[117,24],[117,33],[106,33]],'#d4dcda',null,0);
      }else{
        poly([[110,22],[128,18],[132,34],[124,39],[110,34]],'#846044',dark,2);line(112,27,126,31,weaponTrim,2);
      }
    }else if(weapon==='pike'||weapon==='lance'||weapon==='javelin'){
      line(105,151,119,10,weapon==='pike'?'#78604b':leatherHi,weapon==='pike'?5:3);
      poly([[111,29],[119,2],[127,29],[122,25],[119,13],[116,26]],'#c6d1d0',dark,2);line(119,8,119,29,lightSteel,1);
      if(weapon==='javelin')line(111,35,126,35,weaponTrim,2);
    }else if(weapon==='sling'){
      line(100,95,111,104,leather,4);c.strokeStyle=weaponTrim;c.lineWidth=3;c.beginPath();c.moveTo(108,101);c.quadraticCurveTo(129,78,119,50);c.stroke();
      line(110,102,127,48,'#dfd3ae',1);ellipse(120,48,3,3,'#747f84',dark,1);
    }else if(weapon==='cestus'||weapon==='cestus-heavy'||weapon==='hand-wraps'){
      const heavyCestus=weapon==='cestus-heavy';
      poly([[29,84],[41,82],[47,94],[43,105],[31,103],[26,94]],heavyCestus?'#62564d':'#8c5e43',dark,2);
      poly([[91,83],[103,86],[108,97],[102,106],[90,102],[86,93]],heavyCestus?'#62564d':'#8c5e43',dark,2);
      for(let i=0;i<3;i+=1){line(29,88+i*4,43,91+i*4,weaponTrim,2);line(91,90+i*4,105,93+i*4,weaponTrim,2);}
      if(heavyCestus){for(let i=0;i<3;i+=1)ellipse(34+i*4,89+i%2*3,2,2,'#c7cdd0',dark,1);for(let i=0;i<3;i+=1)ellipse(94+i*4,91+i%2*3,2,2,'#c7cdd0',dark,1);}
      else{line(31,102,43,106,'#d6b17a',2);line(93,103,104,106,'#d6b17a',2);}
    }else if(weapon==='cranequin'){
      line(99,98,108,107,leather,4);
      line(87,75,127,76,'#b9c9c8',5);line(90,73,124,73,lightSteel,2);
      line(88,75,96,60,weaponTrim,2);line(127,76,120,91,weaponTrim,2);
      line(95,75,119,75,leatherHi,3);rect(105,77,12,5,kit.metal);
      line(107,75,111,65,'#ddd3bb',1);
      if(weaponLevel>=1)rect(95,70,5,3,weaponTrim);
      if(weaponLevel>=2)rect(121,70,5,3,weaponTrim);
    }else if(weapon==='composite-bow'||weapon==='longbow'||weapon==='recurvedBow'||weapon==='bow'){
      c.strokeStyle=weaponTrim;c.lineWidth=4;c.beginPath();c.moveTo(27,38);c.quadraticCurveTo(4,80,28,127);c.stroke();
      line(27,39,28,127,lightSteel,1);
      if(weapon==='longbow'){line(24,43,23,123,'#d5b479',2);line(19,45,18,119,weaponTrim,2);}
      else{line(25,48,28,62,'#e9d9b5',2);line(30,102,28,116,'#e9d9b5',2);}
      if(weaponLevel>=2){rect(16,78,9,3,weaponTrim);rect(24,98,8,3,weaponTrim);}
    }else{
      drawBlade(101,94,120,40,'fallback');
    }

    c.restore();

    // Off-hand weapons have their own silhouettes, not a shared generic dagger.
    if(loadout.offhandWeapon){
      const off=loadout.offhandWeapon.style;
      const offTrim=trim('offhandWeapon');
      if(off==='short-sword'){
        line(39,107,29,120,leather,5);
        line(34,111,43,103,offTrim,4);
        poly([[42,103],[34,99],[29,96],[39,108]],kit.metal,dark,1);
        poly([[30,117],[25,105],[15,80],[20,78],[34,103]],'#c6d4d6',dark,2);
        line(26,99,18,82,'#f4f0df',1);
      }else if(off==='parrying-dagger'){
        line(39,108,29,120,leather,5);
        line(33,112,43,103,offTrim,4);
        // Broad swept guard and a narrow triangular point distinguish the parrying blade.
        c.beginPath();c.moveTo(27,106);c.quadraticCurveTo(19,96,25,88);c.quadraticCurveTo(28,98,35,102);c.strokeStyle=offTrim;c.lineWidth=3;c.stroke();
        poly([[31,106],[25,96],[17,82],[22,80],[33,96]],'#cbd6d2',dark,2);
        line(27,94,20,83,'#f5f1e3',1);
      }else if(off==='twin-daggers'){
        line(38,109,29,121,leather,4);
        line(34,112,42,105,offTrim,3);
        poly([[31,111],[24,99],[11,80],[16,78],[31,96]],'#cbd6d2',dark,2);
        line(27,101,14,81,'#f4f0df',1);
        line(40,111,32,121,leather,4);
        line(37,114,44,108,offTrim,3);
        poly([[36,113],[40,99],[50,82],[54,85],[46,104]],'#aebfc2',dark,2);
        line(42,102,51,85,'#f4f0df',1);
      }else if(off==='wakizashi'){
        line(39,108,29,120,leather,5);
        line(34,112,43,103,offTrim,4);
        c.beginPath();c.moveTo(31,108);c.quadraticCurveTo(18,91,14,76);c.quadraticCurveTo(24,88,38,101);c.closePath();
        c.fillStyle='#c6d4d6';c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();
        line(27,95,16,78,'#f7f3e8',1);
      }else{
        line(39,108,29,120,leather,5);line(34,112,43,103,offTrim,4);
        poly([[31,106],[25,95],[16,80],[21,78],[34,97]],'#c6d4d6',dark,2);line(26,95,18,81,'#f7f3e8',1);
      }
      rect(32,113,7,3,offTrim);
      if(loadout.offhandWeapon.rarity==='rare')ellipse(35,110,3,3,'#e7c36c',dark,1);
    }

    c.restore();

    // Equipped-slot material finish: rare items catch a coloured highlight; upgraded
    // arms and armour gain visible inlays rather than only a numeric stat increase.
    if(loadout.weapon){
      const tint=RARITY_TRIMS[loadout.weapon.rarity]||RARITY_TRIMS.common;
      line(97,99,105,91,tint,2);
      if(loadout.weapon.rarity==='rare'){ellipse(100,92,3,3,tint,dark,1);line(103,90,110,84,'#f7e6b7',1);}
    }
    if(loadout.armorLevel>=2){
      for(let i=0;i<loadout.armorLevel;i+=1){rect(54+i*7,103,3,2,loadout.armorLevel===3?'#f2d58a':'#d0bd8a');}
    }
    if(options.wounded){
      line(40,72,49,80,'#a52d38',3);rect(47,79,4,4,'#d65c51');
      line(75,91,82,96,'#a52d38',2);
    }
    // Finish the existing material layers with soft light, cloth grain and edge depth.
    // source-atop keeps every pass clipped to the painted fighter silhouette.
    c.save();
    c.globalCompositeOperation='source-atop';
    const surfaceLight=c.createLinearGradient(20,12,112,154);
    surfaceLight.addColorStop(0,'rgba(255,242,218,.20)');
    surfaceLight.addColorStop(.32,'rgba(255,255,255,.035)');
    surfaceLight.addColorStop(.7,'rgba(12,16,24,.085)');
    surfaceLight.addColorStop(1,'rgba(5,8,14,.25)');
    c.fillStyle=surfaceLight;c.fillRect(0,0,W,H);
    // Warm upper-left key light, cool far-side falloff and a fine rim catch.
    const keyLight=c.createRadialGradient(34,22,2,47,48,92);
    keyLight.addColorStop(0,'rgba(255,232,190,.28)');
    keyLight.addColorStop(.42,'rgba(255,218,164,.11)');
    keyLight.addColorStop(1,'rgba(255,218,164,0)');
    c.globalAlpha=.82;c.fillStyle=keyLight;c.fillRect(0,0,W,H);
    const farSideShade=c.createLinearGradient(78,0,122,0);
    farSideShade.addColorStop(0,'rgba(12,17,25,0)');
    farSideShade.addColorStop(.55,'rgba(12,17,25,.08)');
    farSideShade.addColorStop(1,'rgba(5,8,15,.25)');
    c.globalAlpha=.72;c.fillStyle=farSideShade;c.fillRect(0,0,W,H);
    const rimCatch=c.createLinearGradient(95,25,119,102);
    rimCatch.addColorStop(0,'rgba(255,238,194,.19)');
    rimCatch.addColorStop(.48,'rgba(220,199,157,.08)');
    rimCatch.addColorStop(1,'rgba(220,199,157,0)');
    c.globalAlpha=.58;c.fillStyle=rimCatch;c.fillRect(0,0,W,H);
    c.globalAlpha=.16;
    for(let i=0;i<30;i+=1){
      const x=44+random(301+i)*43;
      const y=64+random(401+i)*47;
      c.strokeStyle=i%4===0?'#f5dcb1':'#1b1820';
      c.lineWidth=.45;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+1+random(503+i)*2,y+.35);c.stroke();
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='source-over';
    c.restore();
    if(options.rival){c.fillStyle='#1b1825aa';c.fillRect(0,0,W,H);}
    // Nearest-neighbour enlargement preserves hard pixel clusters at both still and
    // motion-atlas sizes; no blurred resampling is introduced between animation frames.
    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = W * renderScale; outputCanvas.height = H * renderScale;
    const outputContext = outputCanvas.getContext('2d');
    outputContext.imageSmoothingEnabled = false;
    outputContext.drawImage(pixelCanvas, 0, 0, outputCanvas.width, outputCanvas.height);
    return outputCanvas;
  }

  function render(options = {}) {
    if(typeof document==='undefined')return '';
    const key=JSON.stringify([
      options.classId,options.seed,options.rival,options.wounded,options.birthright,options.portrait,
      options.pose || 'idle',
      options.gear || {},options.weaponLevel,options.armorLevel,PIXEL_ART_VERSION
    ]);
    if(cache.has(key))return cache.get(key);
    const canvas=paint(options);
    let output=canvas;
    if(options.portrait){
      const crop=document.createElement('canvas');crop.width=44*RENDER_SCALE;crop.height=52*RENDER_SCALE;
      const ctx=crop.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.drawImage(canvas,43*RENDER_SCALE,4*RENDER_SCALE,44*RENDER_SCALE,56*RENDER_SCALE,0,0,44*RENDER_SCALE,52*RENDER_SCALE);output=crop;
    }
    const url=output.toDataURL('image/png');
    if(cache.size>500)cache.clear();
    cache.set(key,url);
    return url;
  }

  function renderSequence(options = {}) {
    if (typeof document === 'undefined') return '';
    const pose = ['strike','riposte','parry','evade','hit','guard'].includes(options.pose) ? options.pose : 'idle';
    const key = JSON.stringify([
      options.classId, options.seed, options.rival, options.wounded, options.birthright,
      pose, options.gear || {}, options.weaponLevel, options.armorLevel, 'motion-atlas-pixel-v1'
    ]);
    if (sequenceCache.has(key)) return sequenceCache.get(key);
    const frameWidth = W * MOTION_RENDER_SCALE;
    const frameHeight = H * MOTION_RENDER_SCALE;
    const sheet = document.createElement('canvas');
    sheet.width = frameWidth * MOTION_FRAME_COUNT;
    sheet.height = frameHeight;
    const context = sheet.getContext('2d');
    context.imageSmoothingEnabled = false;
    const poseOffsets = { idle:0, guard:3, parry:5, strike:9, riposte:12, hit:15, evade:18 };
    const offset = poseOffsets[pose] || 0;
    for (let index = 0; index < MOTION_FRAME_COUNT; index += 1) {
      const frame = paint({
        ...options,
        pose: 'idle',
        sequenceFrame: (index + offset) % MOTION_FRAME_COUNT,
        sequenceFrameCount: MOTION_FRAME_COUNT,
        renderScale: MOTION_RENDER_SCALE
      });
      context.drawImage(frame, index * frameWidth, 0, frameWidth, frameHeight);
    }
    const url = sheet.toDataURL('image/png');
    if (sequenceCache.size >= 64) {
      const oldest = sequenceCache.keys().next().value;
      sequenceCache.delete(oldest);
    }
    sequenceCache.set(key, url);
    return url;
  }

  return Object.freeze({
    render, renderSequence, KITS, EQUIPMENT_VISUALS, resolveEquipmentAppearance,
    motion:Object.freeze({frames:MOTION_FRAME_COUNT,renderScale:MOTION_RENDER_SCALE}),
    identity:Object.freeze({physiques:PHYSIQUE_PROFILES.map(profile=>profile.name),expressions:FACE_VARIANTS.map(profile=>profile.name)}),
    pixelArt:Object.freeze({baseWidth:Math.round(W*PIXEL_ART_SCALE),baseHeight:Math.round(H*PIXEL_ART_SCALE),scale:PIXEL_ART_SCALE,upscale:'nearest-neighbour'}),
    size:Object.freeze({width:W,height:H,renderScale:RENDER_SCALE,pixelWidth:W*RENDER_SCALE,pixelHeight:H*RENDER_SCALE})
  });
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LudusSprites;
if(typeof window!=='undefined')window.LudusSprites=LudusSprites;
