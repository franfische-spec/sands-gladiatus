/* Blood & Laurel — hand-authored gladiator pixel sprites.
 * Discrete material and school layers are composed on a 32x40 grid, then enlarged
 * exactly 4x with nearest-neighbour sampling. No vector shapes or smooth painter.
 */
const LudusSprites = (() => {
  const W=32,H=40,SCALE=4,MOTION_FRAME_COUNT=24;
  const PIXEL_ART_VERSION='hand-authored-32x40-4x-v1';
  const cache=new Map(),sequenceCache=new Map(),INK='#191719';

  const STANCE_PROFILES=Object.freeze({
    square:{rearX:-1,leadX:1,rearY:0,leadY:0,rearKneeBias:0,leadKneeBias:0},
    pressing:{rearX:-1,leadX:2,rearY:0,leadY:0,rearKneeBias:1,leadKneeBias:0},
    bladed:{rearX:-2,leadX:1,rearY:1,leadY:-1,rearKneeBias:0,leadKneeBias:0},
    wide:{rearX:-2,leadX:2,rearY:0,leadY:0,rearKneeBias:0,leadKneeBias:0},
    mobile:{rearX:-1,leadX:1,rearY:0,leadY:-1,rearKneeBias:0,leadKneeBias:1},
    hunter:{rearX:-2,leadX:2,rearY:0,leadY:-1,rearKneeBias:1,leadKneeBias:1},
    compact:{rearX:0,leadX:0,rearY:0,leadY:0,rearKneeBias:1,leadKneeBias:1},
    ranged:{rearX:-1,leadX:1,rearY:0,leadY:-1,rearKneeBias:0,leadKneeBias:0}
  });
  const KITS=Object.freeze({
    murmillo:{cloth:'#71343a',shade:'#3c2329',light:'#a96a5b',metal:'#ad8953',metalShade:'#594a39',metalLight:'#d1b47a',helmet:'crest',shield:'scutum',weapon:'gladius',armor:'segment',build:'heavy',stanceProfile:'square'},
    secutor:{cloth:'#3b5b69',shade:'#243b46',light:'#78939a',metal:'#9ba8a2',metalShade:'#46545a',metalLight:'#d0d1bd',helmet:'closed',shield:'scutum',weapon:'gladius',armor:'scale',build:'heavy',stanceProfile:'pressing'},
    thraex:{cloth:'#684050',shade:'#3a2939',light:'#a26d83',metal:'#b59a68',metalShade:'#5c4b3d',metalLight:'#d5be89',helmet:'high',shield:'parmula',weapon:'sica',armor:'scale',build:'lean',stanceProfile:'bladed'},
    hoplomachus:{cloth:'#596440',shade:'#303b2d',light:'#8e9c69',metal:'#b29a68',metalShade:'#554632',metalLight:'#d6c28c',helmet:'attic',shield:'round',weapon:'spear',armor:'leather',build:'lean',stanceProfile:'wide'},
    provocator:{cloth:'#773f38',shade:'#43292b',light:'#aa6b58',metal:'#b5a17b',metalShade:'#554a40',metalLight:'#ddd0a9',helmet:'closed',shield:'scutum',weapon:'gladius',armor:'plate',build:'heavy',stanceProfile:'square'},
    retiarius:{cloth:'#356c67',shade:'#214747',light:'#76a193',metal:'#9ca99a',metalShade:'#475552',metalLight:'#d0d0b5',helmet:'none',shield:'net',weapon:'trident',armor:'mesh',build:'lean',stanceProfile:'mobile'},
    dimachaerus:{cloth:'#514567',shade:'#302b43',light:'#897aa1',metal:'#a89ba9',metalShade:'#504751',metalLight:'#d0c2c9',helmet:'none',shield:'none',weapon:'twin-blades',armor:'leather',build:'lean',stanceProfile:'mobile'},
    bestiarius:{cloth:'#626b43',shade:'#3b432e',light:'#929a68',metal:'#ac9360',metalShade:'#554735',metalLight:'#d4bd83',helmet:'open',shield:'parmula',weapon:'venabulum',armor:'hide',build:'heavy',stanceProfile:'hunter'},
    laquearius:{cloth:'#846144',shade:'#4a372b',light:'#b58a61',metal:'#b49d72',metalShade:'#584a36',metalLight:'#d9c492',helmet:'hood',shield:'lasso',weapon:'sica',armor:'leather',build:'lean',stanceProfile:'mobile'},
    scissor:{cloth:'#515f65',shade:'#303c42',light:'#89999a',metal:'#a3b0a9',metalShade:'#4c585c',metalLight:'#d4d8c8',helmet:'closed',shield:'none',weapon:'scissor',armor:'plate',build:'heavy',stanceProfile:'compact'},
    samurai:{cloth:'#514761',shade:'#302d44',light:'#8a7e9b',metal:'#b09a68',metalShade:'#594937',metalLight:'#d5c18c',helmet:'kabuto',shield:'none',weapon:'katana',armor:'lamellar',build:'lean',stanceProfile:'bladed'},
    norse_raider:{cloth:'#795d3d',shade:'#49382b',light:'#aa8854',metal:'#a5a99e',metalShade:'#4d5551',metalLight:'#d0d0bd',helmet:'nasal',shield:'round',weapon:'axe',armor:'mail',build:'heavy',stanceProfile:'wide'},
    sagittarius:{cloth:'#4e694a',shade:'#2f4634',light:'#88966b',metal:'#ad986a',metalShade:'#534832',metalLight:'#d6c28d',helmet:'none',shield:'none',weapon:'composite-bow',armor:'leather',build:'lean',stanceProfile:'ranged'},
    ballistarius:{cloth:'#506965',shade:'#2e4545',light:'#8b9e92',metal:'#aaad9d',metalShade:'#4e5754',metalLight:'#d3d3c1',helmet:'nasal',shield:'none',weapon:'cranequin',armor:'mail',build:'heavy',stanceProfile:'ranged'},
    pugilist:{cloth:'#805d3a',shade:'#4b392c',light:'#b18454',metal:'#b79b6c',metalShade:'#594938',metalLight:'#d6c18a',helmet:'open',shield:'none',weapon:'cestus',armor:'none',build:'lean',stanceProfile:'compact'},
    spartan:{cloth:'#7b3039',shade:'#421f28',light:'#ae625b',metal:'#c0a46c',metalShade:'#574533',metalLight:'#e0c98d',helmet:'crest',shield:'hoplon',weapon:'spear',armor:'plate',build:'heavy',stanceProfile:'wide'}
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


  const SKIN_RAMPS=Object.freeze([
    ['#764b3d','#bd8060','#e3b18b'],['#694534','#a86e50','#d29a73'],['#875b46','#cb9370','#edc39d'],
    ['#594036','#986248','#c98d69'],['#79513f','#b98260','#dfaa81'],['#6d4c3f','#b57a5b','#dba27b']
  ]);
  const HAIR_RAMPS=Object.freeze([
    ['#21191a','#3b2724','#604033'],['#2c211d','#57402e','#89603c'],['#35302a','#6d6251','#aaa083'],
    ['#4a2d25','#81523a','#b47c50'],['#51443a','#85715a','#b5a080']
  ]);
  const FACE_VARIANTS=Object.freeze(['stoic','grim','fierce','focused','confident','weathered']);
  const PHYSIQUE_PROFILES=Object.freeze(['rangy','wiry','defined','athletic','powerful','compact']);

  // Each string is a hand-authored pixel row. '.' is transparent; all other
  // symbols select one of three tones in a material ramp or the dark contour.
  const PIXEL_LAYERS=Object.freeze({
    neck:['.KK.','KmmK','KssK','.KK.'],
    face:['..KKKK..','.KMMMMK.','KMMMMMMK','KMMHHMMK','KMMMMMMK','.KSSSMK.','..KSSK..','...KK...'],
    hair:['..1111..','.122221.','12222221'],
    arm:['..KKK.','.KmmmK','KmmmmK','KmmhmK','.KssK.','..KmmK','...KK.'],
    leg:['.KKKK.','KmmmmK','KmmhmK','KssmmK','.KssK.','..KmmK','..KmmK','.KssK.','KssmK.','.KKKK.'],
    foot:['.KKKKK.','KuuuvvK','.KKKKK.'],
    tunic:['....KKKKKK....','...KddccccK...','..KddccccccK..','.KdddccccccclK.','KdddcccccccllK','KdddcccccccllK','KddcccccccllK.','.KddccccccclK.','..KddccccccK..','..KKKKKKKKKK..','..KddccccddK..','.KddccccccddK.','KddddccccdddK','.KKKKKKKKKKK.'],
    pteruges:['..KKKKKKKKKK..','.KddcddcddcddK.','KddcddcddcddcK','.KddddddddddK.'],
    belt:['.KKKKKKKKKK.','KuuuvvuuuvvK','.KuuubuuuuK.'],
    greave:['.KKKK.','KddccK','KcggcK','.KccK.','..KK..']
  });
  const ARMOUR_ART=Object.freeze({
    plate:['...KKKKKK...','..KddccddK..','.KddccccddK.','KddccccccddK','KddccccccddK','.KddccccddK.','..KbbggbbK..','...KKKKKK...'],
    segment:['...KKKKKK...','..KbbggbbK..','.KddccccddK.','KddccccccddK','.KbbggbbK...','KddccccccddK','.KbbggbbK...','..KKKKKKK...'],
    scale:['...KKKKKK...','..KbbgbbK...','.KbbgbbgbK..','KbbgbbgbbK..','.KbbgbbgbK..','KbbgbbgbbK..','.KddccccK...','..KKKKKKK...'],
    mail:['...KKKKKK...','..KiiiiiiK..','.KijijijijK.','KijijijijijK','.KijijijijK.','KijijijijijK','.KjjjjjjjjK.','..KKKKKKK...'],
    lamellar:['...KKKKKK...','..KbbgbbK...','.KbbgbbgbK..','KbbgbbgbbK..','.KbbgbbgbK..','KbbgbbgbbK..','.KddccccddK.','..KKKKKKK...'],
    leather:['...KKKKKK...','..KuuuvvK...','.KuuuvvvvK..','KuuuvvvvwwK.','KuuuvvvvwwK.','.KuuuvvvvK..','..KuuuvvK...','...KKKKK....'],
    hide:['...KKKKKK...','..KuuuvvK...','.KuuuvvvvK..','KuuuvvvvwwK.','KuuuvvvvwwK.','.KuuuvvvvK..','..KuuuvvK...','...KKKKK....'],
    mesh:['...KKKKKK...','..KuuuuuuK..','.KuKuuKuKuuK.','KuuKuuKuuuuK','.KuKuuKuKuuK.','KuuKuuKuuuuK','.KuuuuuuuuK.','..KKKKKKK...'],
    none:[]
  });
  const HELMET_ART=Object.freeze({
    crest:['....ccc.....','...ccccc....','..KbbbbbbK..','.KbbbbggbbK.','Kbbbbb..bbK.','Kbbbbb..bbK.','.KbbbbggbK..','..KKKKKKKK..'],
    closed:['...KKKKKK...','..KbbbbbbK..','.KbbggggbbK.','Kbbb....bbbK','Kbbbb..bbbbK','.KbbbbbbbbK.','..KbbggbbK..','...KKKKKK...'],
    high:['....ccc.....','...ccccc....','..KbbbbbbK..','.KbbggggbbK.','Kbbb....bbbK','.KbbbbbbbbK.','..KbbggbbK..','...KKKKKK...'],
    attic:['..KKKKKK....','.KbbbbbbK...','KbbggggbbK..','Kbb....bbK..','.KbbbbbbK...','..KbbbbK....'],
    nasal:['...KKKKKK...','..KbbbbbbK..','.KbbggggbbK.','Kbbb....bbbK','.KbbbbbbbbbK','..KbbgbbbK..','...KKKKKK...'],
    open:['..KKKKKK....','.KbbbbbbK...','KbbggggbbK..','Kbb....bbK..','.KbbbbbbK...','..KKKKKK....'],
    hood:['..KKKKKK....','.KuuuuuuK...','KuuuuuuuuK..','Kuu....uuK..','.KuuuuuuK...','..KuuuuK....'],
    kabuto:['...ccccc....','..KcccccK...','.KbbbbbbbK..','KbbgggggbbK.','Kbb....bbbK.','.KbbbbbbbbK.','..KbbggbbK..','...KKKKKK...'],
    none:[]
  });
  const SHIELD_ART=Object.freeze({
    scutum:['..KKKKKK..','.KbbggbbK.','KbbccccbbK','KbbccccbbK','KbbcgccbbK','KbbccccbbK','KbbccccbbK','KbbccccbbK','.KbbggbbK.','..KbbbbK..','...KKKK...'],
    hoplon:['...KKKK...','..KbbggK..','.KbbccccK.','KbbccccccK','KbbcgcccbK','KbbccccccK','.KbbccccK.','..KbbggK..','...KKKK...'],
    parmula:['..KKKK..','.KbbggK.','KbbcccbbK','KbbccccK','KbbccccK','.KbbccK.','..KbbK..','...KK...'],
    round:['...KKKK...','..KbbggK..','.KbbccccK.','KbbccccccK','KbbcgcccbK','KbbccccccK','.KbbccccK.','..KbbggK..','...KKKK...'],
    net:['..K.....K..','.K.K...K.K.','K...K.K...K','.K.K...K.K.','..K.....K..','.K.K...K.K.','K...K.K...K','.K.K...K.K.','..K.....K..'],
    none:[],lasso:[]
  });

  const SCHOOL_LAYER_MAPS=Object.freeze(Object.fromEntries(
    Object.entries(KITS).map(([school,kit])=>[school,Object.freeze({
      helmet:kit.helmet,armor:kit.armor,shield:kit.shield,weapon:kit.weapon
    })])
  ));

  // All 24 poses are explicit. Art moves by whole-pixel foot/body/shield/weapon
  // offsets; there is no continuous vector tween between two silhouettes.
  const POSE_FRAMES=Object.freeze([
    {body:0,frontX:0,frontY:0,backX:0,backY:0,armY:0,shieldX:0,shieldY:0,bodyY:0,torsoLean:0,backKnee:0,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:0,supportArmX:0,supportArmY:0,weaponPose:'guard'},
    {body:0,frontX:1,frontY:0,backX:-1,backY:0,armY:0,shieldX:0,shieldY:0,bodyY:0,torsoLean:0,backKnee:0,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:0,supportArmX:0,supportArmY:0,weaponPose:'guard'},
    {body:1,frontX:1,frontY:-1,backX:-1,backY:0,armY:0,shieldX:0,shieldY:0,bodyY:1,torsoLean:1,backKnee:1,frontKnee:1,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:0,supportArmX:0,supportArmY:0,weaponPose:'low'},
    {body:0,frontX:0,frontY:0,backX:0,backY:0,armY:0,shieldX:-1,shieldY:0,bodyY:0,torsoLean:0,backKnee:0,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:0,supportArmX:0,supportArmY:0,weaponPose:'guard'},
    {body:-1,frontX:-1,frontY:0,backX:1,backY:0,armY:-1,shieldX:-1,shieldY:0,bodyY:0,torsoLean:-1,backKnee:1,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:-1,supportArmX:-1,supportArmY:0,weaponPose:'high'},
    {body:-1,frontX:-1,frontY:-1,backX:1,backY:0,armY:-1,shieldX:-1,shieldY:-1,bodyY:1,torsoLean:-2,backKnee:1,frontKnee:1,backFootY:0,frontFootY:0,weaponArmX:-1,weaponArmY:-2,supportArmX:-1,supportArmY:0,weaponPose:'high'},
    {body:0,frontX:0,frontY:-1,backX:0,backY:0,armY:-1,shieldX:0,shieldY:-1,bodyY:0,torsoLean:-2,backKnee:2,frontKnee:1,backFootY:-1,frontFootY:0,weaponArmX:-1,weaponArmY:-2,supportArmX:-1,supportArmY:-1,weaponPose:'windup'},
    {body:1,frontX:1,frontY:0,backX:-1,backY:0,armY:0,shieldX:1,shieldY:0,bodyY:0,torsoLean:-2,backKnee:2,frontKnee:1,backFootY:-1,frontFootY:0,weaponArmX:0,weaponArmY:-2,supportArmX:0,supportArmY:0,weaponPose:'windup'},
    {body:1,frontX:2,frontY:0,backX:-1,backY:-1,armY:1,shieldX:1,shieldY:0,bodyY:1,torsoLean:-1,backKnee:2,frontKnee:1,backFootY:-1,frontFootY:-1,weaponArmX:1,weaponArmY:-1,supportArmX:1,supportArmY:1,weaponPose:'windup'},
    {body:2,frontX:2,frontY:0,backX:-2,backY:0,armY:1,shieldX:1,shieldY:0,bodyY:1,torsoLean:0,backKnee:2,frontKnee:1,backFootY:-1,frontFootY:-1,weaponArmX:1,weaponArmY:0,supportArmX:1,supportArmY:1,weaponPose:'windup'},
    {body:2,frontX:2,frontY:0,backX:-2,backY:0,armY:1,shieldX:1,shieldY:0,bodyY:0,torsoLean:1,backKnee:1,frontKnee:1,backFootY:-1,frontFootY:0,weaponArmX:1,weaponArmY:1,supportArmX:1,supportArmY:0,weaponPose:'strike'},
    {body:2,frontX:3,frontY:-1,backX:-2,backY:1,armY:2,shieldX:2,shieldY:1,bodyY:-1,torsoLean:2,backKnee:1,frontKnee:2,backFootY:-1,frontFootY:0,weaponArmX:2,weaponArmY:2,supportArmX:1,supportArmY:-1,weaponPose:'strike'},
    {body:1,frontX:3,frontY:-1,backX:-2,backY:1,armY:2,shieldX:2,shieldY:1,bodyY:-1,torsoLean:3,backKnee:2,frontKnee:1,backFootY:-1,frontFootY:0,weaponArmX:2,weaponArmY:2,supportArmX:1,supportArmY:-1,weaponPose:'thrust'},
    {body:0,frontX:2,frontY:0,backX:-1,backY:1,armY:1,shieldX:2,shieldY:0,bodyY:0,torsoLean:2,backKnee:1,frontKnee:1,backFootY:0,frontFootY:-1,weaponArmX:1,weaponArmY:1,supportArmX:1,supportArmY:0,weaponPose:'follow'},
    {body:-1,frontX:1,frontY:0,backX:0,backY:0,armY:0,shieldX:1,shieldY:0,bodyY:0,torsoLean:1,backKnee:0,frontKnee:1,backFootY:0,frontFootY:-1,weaponArmX:1,weaponArmY:0,supportArmX:0,supportArmY:-1,weaponPose:'follow'},
    {body:-1,frontX:0,frontY:0,backX:1,backY:0,armY:-1,shieldX:0,shieldY:0,bodyY:0,torsoLean:0,backKnee:0,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:-1,supportArmX:0,supportArmY:0,weaponPose:'recover'},
    {body:0,frontX:-1,frontY:0,backX:1,backY:0,armY:-1,shieldX:-1,shieldY:0,bodyY:1,torsoLean:-1,backKnee:0,frontKnee:0,backFootY:-1,frontFootY:0,weaponArmX:-1,weaponArmY:-1,supportArmX:-1,supportArmY:0,weaponPose:'recover'},
    {body:1,frontX:-1,frontY:1,backX:1,backY:0,armY:1,shieldX:-1,shieldY:1,bodyY:1,torsoLean:-1,backKnee:1,frontKnee:1,backFootY:0,frontFootY:0,weaponArmX:-1,weaponArmY:0,supportArmX:-1,supportArmY:1,weaponPose:'recover'},
    {body:1,frontX:0,frontY:0,backX:0,backY:0,armY:1,shieldX:0,shieldY:1,bodyY:1,torsoLean:0,backKnee:2,frontKnee:2,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:1,supportArmX:0,supportArmY:1,weaponPose:'low'},
    {body:0,frontX:0,frontY:0,backX:0,backY:0,armY:0,shieldX:0,shieldY:0,bodyY:0,torsoLean:0,backKnee:0,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:0,supportArmX:0,supportArmY:0,weaponPose:'guard'},
    {body:-1,frontX:-1,frontY:0,backX:1,backY:0,armY:-1,shieldX:-1,shieldY:0,bodyY:0,torsoLean:-1,backKnee:2,frontKnee:1,backFootY:-1,frontFootY:-1,weaponArmX:-1,weaponArmY:-1,supportArmX:-1,supportArmY:-1,weaponPose:'evade'},
    {body:-2,frontX:-2,frontY:1,backX:2,backY:0,armY:1,shieldX:-2,shieldY:1,bodyY:1,torsoLean:-2,backKnee:2,frontKnee:2,backFootY:-2,frontFootY:-2,weaponArmX:-2,weaponArmY:1,supportArmX:-1,supportArmY:1,weaponPose:'evade'},
    {body:-1,frontX:-1,frontY:0,backX:1,backY:0,armY:0,shieldX:-1,shieldY:0,bodyY:0,torsoLean:-1,backKnee:1,frontKnee:1,backFootY:-1,frontFootY:0,weaponArmX:-1,weaponArmY:0,supportArmX:-1,supportArmY:0,weaponPose:'recover'},
    {body:0,frontX:0,frontY:0,backX:0,backY:0,armY:0,shieldX:0,shieldY:0,bodyY:0,torsoLean:0,backKnee:0,frontKnee:0,backFootY:0,frontFootY:0,weaponArmX:0,weaponArmY:0,supportArmX:0,supportArmY:0,weaponPose:'guard'}
  ]);
  const POSE_OFFSETS=Object.freeze({idle:0,guard:3,parry:7,strike:10,riposte:12,hit:17,evade:20});

  function hash(value) {
    let h=2166136261;const text=String(value);
    for(let i=0;i<text.length;i+=1) h=Math.imul(h ^ text.charCodeAt(i),16777619);
    return h>>>0;
  }
  function resolveEquipmentAppearance(gear={},catalog={}) {
    const resolve=(slot)=>{
      const id=gear&&typeof gear[slot]==='string'?gear[slot]:null;
      const definition=id&&((catalog&&catalog[id])||CORE_EQUIPMENT_CATALOG[id]);
      const visual=id?(EQUIPMENT_VISUALS[id]||(definition&&definition.visualStyle
        ?{slot:definition.slot,style:definition.visualStyle,family:definition.visualStyle,rarity:definition.rarity||'common'}:null)):null;
      return visual?Object.freeze({id,...visual,style:visual.family||visual.style}):null;
    };
    return Object.freeze({
      weapon:resolve('weapon'),offhandWeapon:resolve('offhandWeapon'),head:resolve('head'),
      chest:resolve('chest'),shoulders:resolve('shoulders'),waist:resolve('waist'),
      legs:resolve('legs'),shield:resolve('shield'),
      weaponLevel:Math.max(0,Math.min(3,Math.floor(Number(gear.weaponLevel)||0))),
      armorLevel:Math.max(0,Math.min(3,Math.floor(Number(gear.armorLevel)||0)))
    });
  }
  function materialPalette(kit,skinIndex,hairIndex) {
    const skin=SKIN_RAMPS[skinIndex%SKIN_RAMPS.length],hair=HAIR_RAMPS[hairIndex%HAIR_RAMPS.length];
    return {
      '#':INK,K:INK,S:skin[0],M:skin[1],H:skin[2],s:skin[0],m:skin[1],h:skin[2],d:kit.shade,c:kit.cloth,l:kit.light,
      a:kit.metalShade,b:kit.metal,g:kit.metalLight,
      u:'#493126',v:'#795338',w:'#a47a51',
      i:'#526068',j:'#96a4a4',k:'#d1d4c9',
      '1':hair[0],'2':hair[1],'3':hair[2],r:'#7e292c',R:'#c34a3e',y:'#dfbd77'
    };
  }
  function stamp(data,rows,x,y,palette) {
    for(let row=0;row<rows.length;row+=1) for(let col=0;col<rows[row].length;col+=1) {
      const color=palette[rows[row][col]],px=x+col,py=y+row;
      if(color&&px>=0&&px<W&&py>=0&&py<H) data[py*W+px]=color;
    }
  }
  function stampBent(data,rows,x,y,palette,bend=0,footLift=0) {
    const kneeRow=Math.min(4,Math.max(1,rows.length-1));
    const ankleRow=Math.max(0,rows.length-3);
    const lastRow=Math.max(1,rows.length-1);
    for(let row=0;row<rows.length;row+=1) {
      const progress=Math.max(0,Math.min(1,(row-kneeRow)/Math.max(1,lastRow-kneeRow)));
      const ankleProgress=Math.max(0,Math.min(1,(row-ankleRow)/Math.max(1,lastRow-ankleRow)));
      const offset=Math.round(bend*progress),lift=Math.round(footLift*ankleProgress);
      for(let col=0;col<rows[row].length;col+=1) {
        const color=palette[rows[row][col]],px=x+offset+col,py=y+row+lift;
        if(color&&px>=0&&px<W&&py>=0&&py<H) data[py*W+px]=color;
      }
    }
  }
  function mirrored(rows) { return rows.map(row=>row.split('').reverse().join('')); }
  function fitSilhouette(data,targetHeight=32) {
    let top=H,bottom=-1;
    for(let y=0;y<H;y+=1) for(let x=0;x<W;x+=1) if(data[y*W+x]) {
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    if(bottom<top) return data.slice();
    const height=Math.max(1,Math.min(targetHeight,bottom-top+1));
    const targetBottom=Math.min(bottom,H-2);
    const targetTop=targetBottom-height+1;
    const fitted=new Array(W*H).fill(null);
    for(let y=targetTop;y<=targetBottom;y+=1) {
      const sourceY=top+Math.round((y-targetTop)*(bottom-top)/Math.max(1,height-1));
      for(let x=0;x<W;x+=1) fitted[y*W+x]=data[sourceY*W+x]||null;
    }
    return fitted;
  }
  function scaleSilhouette(data,scaleX=1.15,scaleY=1.14) {
    let bottom=-1;
    for(let y=0;y<H;y+=1) for(let x=0;x<W;x+=1) if(data[y*W+x]) bottom=Math.max(bottom,y);
    if(bottom<0) return data.slice();
    const centerX=(W-1)/2;
    const scaled=new Array(W*H).fill(null);
    for(let y=0;y<H;y+=1) for(let x=0;x<W;x+=1) {
      const sourceX=Math.round(centerX+(x-centerX)/scaleX);
      const sourceY=Math.round(bottom+(y-bottom)/scaleY);
      if(sourceX>=0&&sourceX<W&&sourceY>=0&&sourceY<H) {
        scaled[y*W+x]=data[sourceY*W+sourceX]||null;
      }
    }
    return scaled;
  }
  function pixelLine(data,x0,y0,x1,y1,color) {
    let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;
    for(;;) {
      if(x0>=0&&x0<W&&y0>=0&&y0<H) data[y0*W+x0]=color;
      if(x0===x1&&y0===y1) break;
      const twice=2*err;
      if(twice>=dy){err+=dy;x0+=sx;}
      if(twice<=dx){err+=dx;y0+=sy;}
    }
  }
  function armourFamily(loadout,kit) {
    if(!loadout.chest) return kit.armor;
    const key=String(loadout.chest.id||'')+' '+String(loadout.chest.style||'');
    if(/mail|chain/i.test(key)) return 'mail';
    if(/scale|lamellar|lorica/i.test(key)) return 'scale';
    if(/muscle|plate|iron/i.test(key)) return 'plate';
    if(/linen|padded|leather/i.test(key)) return 'leather';
    return kit.armor;
  }
  function helmetFamily(loadout,kit) {
    if(!loadout.head) return kit.helmet;
    const key=String(loadout.head.id||'')+' '+String(loadout.head.style||'');
    if(/kabuto/i.test(key)) return 'kabuto';
    if(/nasal|galea/i.test(key)) return 'nasal';
    if(/hood|cap/i.test(key)) return 'hood';
    if(/feather|high/i.test(key)) return 'high';
    if(/open/i.test(key)) return 'open';
    if(/attic/i.test(key)) return 'attic';
    return 'closed';
  }
  function shieldFamily(loadout,kit) {
    if(!loadout.shield) return kit.shield;
    const key=String(loadout.shield.id||'')+' '+String(loadout.shield.style||'');
    if(/hoplon|round/i.test(key)) return 'hoplon';
    if(/parmula|buckler/i.test(key)) return 'parmula';
    if(/scutum|oval/i.test(key)) return 'scutum';
    return kit.shield;
  }
  function weaponFamily(loadout,kit) {
    return loadout.weapon?String(loadout.weapon.style||kit.weapon).split('::')[0].toLowerCase():kit.weapon;
  }
  function drawHelmet(data,palette,style) {
    if(style==='none') { stamp(data,PIXEL_LAYERS.hair,12,2,palette);return; }
    const art=HELMET_ART[style]||HELMET_ART.crest;
    stamp(data,art,10,0,palette);
    if(style!=='hood') {
      data[7*W+13]=palette.g;data[7*W+14]=palette['#'];data[7*W+15]=palette.g;
      data[8*W+12]=palette.b;data[8*W+17]=palette.b;
    }
  }
  function drawShield(data,palette,style,frame) {
    if(style==='none') return;
    const x=1+frame.body+frame.shieldX+(Number(frame.supportArmX)||0),y=16+frame.shieldY+(Number(frame.supportArmY)||0)+(Number(frame.bodyY)||0);
    if(style==='lasso') {
      pixelLine(data,x+5,y+2,x+2,y+5,palette.w);
      pixelLine(data,x+2,y+5,x+2,y+8,palette.v);
      pixelLine(data,x+2,y+8,x+6,y+10,palette.w);
      pixelLine(data,x+6,y+10,x+8,y+7,palette.v);
      pixelLine(data,x+8,y+7,x+6,y+4,palette.w);
      return;
    }
    stamp(data,SHIELD_ART[style]||SHIELD_ART.scutum,x,y,palette);
    if(style!=='net') {
      if(y+5<H&&x+4<W) data[(y+5)*W+x+4]=palette.g;
      if(y+6<H&&x+4<W) data[(y+6)*W+x+4]=palette.b;
    }
  }
  function drawWeapon(data,style,palette,frame,level) {
    const kind=/trident/.test(style)?'trident':/hasta|spear|pilum|venabulum|iron-hasta/.test(style)?'spear'
      :/axe|broad-axe|northern/.test(style)?'axe':/bow/.test(style)?'bow'
      :/crossbow|cranequin/.test(style)?'crossbow':/cestus|fist|unarmed/.test(style)?'cestus'
      :/scissor/.test(style)?'scissor':/twin/.test(style)?'twin':/lasso|net/.test(style)?'lasso':'blade';
    const hx=23+frame.body+(Number(frame.weaponArmX)||0),hy=22+Number(frame.weaponArmY??frame.armY)+(Number(frame.bodyY)||0);
    const tracks={
      guard:[hx,hy,hx+4,hy-11],high:[hx,hy,hx-3,hy-14],windup:[hx,hy,hx-5,hy-12],
      strike:[hx,hy,hx+7,hy-5],thrust:[hx,hy,31,hy-1],follow:[hx,hy,hx+7,hy+2],
      recover:[hx,hy,hx+5,hy-3],low:[hx,hy,hx+6,hy+4],evade:[hx,hy,hx+3,hy-8]
    };
    const p=tracks[frame.weaponPose]||tracks.guard;
    pixelLine(data,p[0],p[1],p[2],p[3],kind==='spear'||kind==='trident'?palette.v:palette.u);
    if(kind==='blade'||kind==='twin'||kind==='scissor') {
      pixelLine(data,p[0]+1,p[1]-1,p[2],p[3],palette.j);
      pixelLine(data,p[0]+2,p[1]-1,p[2]-1,p[3],palette.k);
      pixelLine(data,p[0]-2,p[1]+1,p[0]+2,p[1]-2,palette.b);
      if(kind==='scissor') pixelLine(data,hx-1,hy+2,hx+5,hy+3,palette.a);
      if(kind==='twin') pixelLine(data,hx-6,hy+1,hx-2,hy-8,palette.j);
    } else if(kind==='spear'||kind==='trident') {
      pixelLine(data,p[2]-1,p[3]+2,p[2]+1,p[3]-2,palette.j);
      pixelLine(data,p[2],p[3]-2,p[2]+2,p[3]+2,palette.k);
      if(kind==='trident') {
        pixelLine(data,p[2]-2,p[3]+2,p[2],p[3]-1,palette.j);
        pixelLine(data,p[2]+2,p[3]+2,p[2]+4,p[3]-1,palette.j);
      }
    } else if(kind==='axe') {
      stamp(data,['.KKK.','KbbbK','KgggK','.KbbK'],p[2]-2,p[3]-1,palette);
    } else if(kind==='bow') {
      pixelLine(data,hx+2,hy-12,hx+5,hy-6,palette.b);
      pixelLine(data,hx+5,hy-6,hx+3,hy+2,palette.b);
      pixelLine(data,hx+2,hy-12,hx+3,hy+2,palette.k);
    } else if(kind==='crossbow') {
      pixelLine(data,hx-4,hy-4,hx+6,hy-4,palette.b);
      pixelLine(data,hx+1,hy-9,hx+1,hy+1,palette.j);
      if(hy-5>=0&&hx+1<W) data[(hy-5)*W+hx+1]=palette.k;
    } else if(kind==='cestus') {
      stamp(data,['.KKK.','KbbgK','KggbK','.KKK.'],hx-1,hy-1,palette);
    } else if(kind==='lasso') {
      pixelLine(data,hx+1,hy-10,hx+6,hy-13,palette.w);
      pixelLine(data,hx+6,hy-13,hx+8,hy-8,palette.w);
      pixelLine(data,hx+8,hy-8,hx+4,hy-5,palette.w);
    }
    if(level>0&&hy-2>=0&&hx<W) data[(hy-2)*W+hx]=palette.y;
  }
  function drawOffhand(data,style,palette,frame) {
    const off=String(style||'').split('::')[0];
    const x=7+frame.body+(Number(frame.supportArmX)||0),y=23+Number(frame.supportArmY??frame.armY)+(Number(frame.bodyY)||0);
    if(off==='short-sword') {
      pixelLine(data,x,y,x-2,y-9,palette.u);
      pixelLine(data,x-1,y-2,x-3,y-10,palette.j);
      pixelLine(data,x-2,y-3,x-4,y-10,palette.k);
      pixelLine(data,x-3,y-2,x+1,y-5,palette.b);
    } else if(off==='parrying-dagger') {
      pixelLine(data,x,y,x-1,y-7,palette.u);
      pixelLine(data,x-1,y-2,x-3,y-8,palette.j);
      pixelLine(data,x-2,y-2,x+1,y-3,palette.b);
      data[(y-8)*W+x-3]=palette.k;
    } else if(off==='twin-daggers') {
      pixelLine(data,x,y,x-2,y-8,palette.u);
      pixelLine(data,x-1,y-2,x-3,y-9,palette.j);
      pixelLine(data,x+2,y-1,x+4,y-8,palette.u);
      pixelLine(data,x+3,y-2,x+5,y-9,palette.k);
    } else if(off==='wakizashi') {
      pixelLine(data,x,y,x-3,y-10,palette.u);
      pixelLine(data,x-1,y-2,x-4,y-11,palette.j);
      pixelLine(data,x-2,y-3,x-5,y-11,palette.k);
      pixelLine(data,x-4,y-2,x+1,y-5,palette.b);
    }
  }
  function drawFighter(options={}) {
    const classId=Object.prototype.hasOwnProperty.call(KITS,options.classId)?options.classId:'murmillo';
    const kit=KITS[classId],gear=options.gear||{},loadout=resolveEquipmentAppearance(gear,options.equipmentCatalog||{});
    const seed=hash(String(options.seed||classId)+'|'+classId);
    const palette=materialPalette(kit,seed%SKIN_RAMPS.length,(seed>>>5)%HAIR_RAMPS.length);
    const faceIndex=(seed>>>9)%FACE_VARIANTS.length;
    const frameIndex=Number.isInteger(options.sequenceFrame)
      ?((options.sequenceFrame%MOTION_FRAME_COUNT)+MOTION_FRAME_COUNT)%MOTION_FRAME_COUNT:(POSE_OFFSETS[options.pose]||0);
    const frame=POSE_FRAMES[frameIndex];let data=new Array(W*H).fill(null);const bodyX=frame.body;

    const stance=STANCE_PROFILES[kit.stanceProfile]||STANCE_PROFILES.square;
    const backKnee=Math.max(0,Math.min(2,(Number(frame.backKnee)||0)+stance.rearKneeBias));
    const frontKnee=Math.max(0,Math.min(2,(Number(frame.frontKnee)||0)+stance.leadKneeBias));
    const backFootY=Number(frame.backFootY)||0,frontFootY=Number(frame.frontFootY)||0;
    const backX=frame.backX+stance.rearX,frontX=frame.frontX+stance.leadX;
    const backY=frame.backY+stance.rearY,frontY=frame.frontY+stance.leadY;
    stampBent(data,PIXEL_LAYERS.leg,10+backX,27+backY,palette,-backKnee,backFootY);
    stampBent(data,mirrored(PIXEL_LAYERS.leg),17+frontX,27+frontY,palette,frontKnee,frontFootY);
    const backFootBend=backKnee,frontFootBend=frontKnee;
    stamp(data,PIXEL_LAYERS.foot,9+backX-backFootBend,36+backY+backFootY,palette);
    stamp(data,mirrored(PIXEL_LAYERS.foot),17+frontX+frontFootBend,36+frontY+frontFootY,palette);
    if(loadout.legs) {
      stampBent(data,PIXEL_LAYERS.greave,10+backX,31+backY,palette,-backKnee,backFootY);
      stampBent(data,mirrored(PIXEL_LAYERS.greave),17+frontX,31+frontY,palette,frontKnee,frontFootY);
    }

    const weaponArmX=Number(frame.weaponArmX)||0,weaponArmY=Number(frame.weaponArmY??frame.armY);
    const supportArmX=Number(frame.supportArmX)||0,supportArmY=Number(frame.supportArmY??frame.armY);
    stamp(data,PIXEL_LAYERS.arm,7+bodyX+supportArmX,15+supportArmY+(Number(frame.bodyY)||0),palette);
    stamp(data,mirrored(PIXEL_LAYERS.arm),20+bodyX+weaponArmX,15+weaponArmY+(Number(frame.bodyY)||0),palette);
    stamp(data,PIXEL_LAYERS.neck,14+bodyX,10,palette);
    stamp(data,PIXEL_LAYERS.tunic,9+bodyX,13,palette);
    stamp(data,PIXEL_LAYERS.belt,10+bodyX,24,palette);
    stamp(data,PIXEL_LAYERS.pteruges,9+bodyX,26,palette);
    const armor=armourFamily(loadout,kit);
    if(ARMOUR_ART[armor]&&armor!=='none') stamp(data,ARMOUR_ART[armor],10+bodyX,15,palette);
    if(loadout.shoulders) {
      stamp(data,['.KKK.','KbbgK','KbbgK','.KKK.'],7+supportArmX,14+supportArmY+(Number(frame.bodyY)||0),palette);
      stamp(data,['.KKK.','KbbgK','KbbgK','.KKK.'],20+weaponArmX,14+weaponArmY+(Number(frame.bodyY)||0),palette);
    } else if(kit.build==='heavy') {
      stamp(data,['.KKK.','KbbgK','.KKK.'],8+supportArmX,14+supportArmY+(Number(frame.bodyY)||0),palette);
      stamp(data,['.KKK.','KbbgK','.KKK.'],19+weaponArmX,14+weaponArmY+(Number(frame.bodyY)||0),palette);
    }
    if(loadout.waist) stamp(data,['.KKKKKKKKKK.','KbbggbbggbbK'],10,26,palette);
    if(loadout.armorLevel>0) {
      data[24*W+14]=palette.y;
      if(loadout.armorLevel>1) data[24*W+16]=palette.y;
      if(loadout.armorLevel>2) data[24*W+18]=palette.y;
    }

    stamp(data,PIXEL_LAYERS.face,12+bodyX,4,palette);
    if(helmetFamily(loadout,kit)==='none') {
      stamp(data,PIXEL_LAYERS.hair,12+bodyX,2,palette);
      if(faceIndex===1) data[10*W+14+bodyX]=palette['#'];
      if(faceIndex===2) data[11*W+16+bodyX]=palette.s;
      if(faceIndex===3) data[10*W+17+bodyX]=palette.h;
      if(faceIndex===4) data[11*W+13+bodyX]=palette.s;
      if(faceIndex===5) data[12*W+15+bodyX]=palette['#'];
    }
    drawHelmet(data,palette,helmetFamily(loadout,kit));
    drawShield(data,palette,shieldFamily(loadout,kit),frame);
    const weapon = gear && gear.weapon === '__disarmed__' ? 'none' : weaponFamily(loadout,kit);
    if (weapon !== 'none') drawWeapon(data,weapon,palette,frame,loadout.weaponLevel);
    if (loadout.offhandWeapon) drawOffhand(data,loadout.offhandWeapon.style,palette,frame);

    if(options.wounded) {
      data[17*W+20+bodyX]=palette.R;data[18*W+19+bodyX]=palette.r;data[25*W+13+bodyX]=palette.R;
    }
    data=fitSilhouette(data,32);
    if (options.birthright === 'titan') {
      data[14*W+9+bodyX]=palette.y;data[14*W+22+bodyX]=palette.y;
      data=scaleSilhouette(data,1.15,1.14);
    }

    const rgba=new Uint8ClampedArray(W*H*4),tintCache=new Map(),channelCache=new Map();
    for(let i=0;i<data.length;i+=1) {
      let color=data[i];if(!color) continue;
      if(options.rival) {
        if(!tintCache.has(color)) {
          const r=parseInt(color.slice(1,3),16),g=parseInt(color.slice(3,5),16),b=parseInt(color.slice(5,7),16);
          tintCache.set(color,'#'+[Math.round(r*.72),Math.round(g*.72),Math.min(255,Math.round(b*.90+12))]
            .map(v=>v.toString(16).padStart(2,'0')).join(''));
        }
        color=tintCache.get(color);
      }
      if(!channelCache.has(color)) channelCache.set(color,[
        parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16),255
      ]);
      const ch=channelCache.get(color),o=i*4;
      rgba[o]=ch[0];rgba[o+1]=ch[1];rgba[o+2]=ch[2];rgba[o+3]=ch[3];
    }

    const logical=document.createElement('canvas');
    logical.width=W;logical.height=H;
    const logicalContext=logical.getContext('2d',{alpha:true});
    const imageData=logicalContext.createImageData(W,H);
    imageData.data.set(rgba);
    logicalContext.putImageData(imageData,0,0);
    const output=document.createElement('canvas');
    output.width=W*SCALE;output.height=H*SCALE;
    const outputContext=output.getContext('2d',{alpha:true});
    outputContext.imageSmoothingEnabled=false;
    outputContext.drawImage(logical,0,0,W*SCALE,H*SCALE);
    return output;
  }
  function render(options={}) {
    if(typeof document==='undefined') return '';
    const key=JSON.stringify([
      options.classId,options.seed,options.rival,options.wounded,options.birthright,
      options.portrait,options.pose||'idle',options.gear||{},options.weaponLevel,
      options.armorLevel,PIXEL_ART_VERSION
    ]);
    if(cache.has(key)) return cache.get(key);
    const canvas=drawFighter(options);
    let output=canvas;
    if(options.portrait) {
      const crop=document.createElement('canvas');crop.width=88;crop.height=104;
      const context=crop.getContext('2d');context.imageSmoothingEnabled=false;
      context.drawImage(canvas,20,0,88,104,0,0,88,104);output=crop;
    }
    const url=output.toDataURL('image/png');
    if(cache.size>500) cache.clear();
    cache.set(key,url);return url;
  }
  function renderSequence(options={}) {
    if(typeof document==='undefined') return '';
    const pose=POSE_OFFSETS[options.pose]===undefined?'idle':options.pose,offset=POSE_OFFSETS[pose];
    const key=JSON.stringify([
      options.classId,options.seed,options.rival,options.wounded,options.birthright,
      pose,options.gear||{},options.weaponLevel,options.armorLevel,PIXEL_ART_VERSION,'sequence'
    ]);
    if(sequenceCache.has(key)) return sequenceCache.get(key);
    const sheet=document.createElement('canvas');
    sheet.width=W*SCALE*MOTION_FRAME_COUNT;sheet.height=H*SCALE;
    const context=sheet.getContext('2d');context.imageSmoothingEnabled=false;
    for(let index=0;index<MOTION_FRAME_COUNT;index+=1) {
      const frame=drawFighter({...options,pose:'idle',sequenceFrame:(index+offset)%MOTION_FRAME_COUNT});
      context.drawImage(frame,index*W*SCALE,0);
    }
    const url=sheet.toDataURL('image/png');
    if(sequenceCache.size>=64) {
      const oldest=sequenceCache.keys().next().value;sequenceCache.delete(oldest);
    }
    sequenceCache.set(key,url);return url;
  }

  return Object.freeze({
    render,renderSequence,KITS,EQUIPMENT_VISUALS,resolveEquipmentAppearance,
    motion:Object.freeze({frames:MOTION_FRAME_COUNT,renderScale:SCALE}),
    identity:Object.freeze({physiques:PHYSIQUE_PROFILES,expressions:FACE_VARIANTS}),
    pixelArt:Object.freeze({
      width:W,height:H,scale:SCALE,outputWidth:W*SCALE,outputHeight:H*SCALE,
      enlargement:'nearest-neighbour',version:PIXEL_ART_VERSION,characterHeight:32,titanScale:Object.freeze({x:1.15,y:1.14}),
      layers:Object.freeze(['body','skin','tunic','helmet','armor','shield','weapon','offhand','wounds']),
      schools:Object.freeze(Object.keys(SCHOOL_LAYER_MAPS))
    }),
    templates:Object.freeze({schools:SCHOOL_LAYER_MAPS,frames:POSE_FRAMES,pixelLayers:PIXEL_LAYERS,armorArt:ARMOUR_ART,helmetArt:HELMET_ART,shieldArt:SHIELD_ART,skinRamps:SKIN_RAMPS,hairRamps:HAIR_RAMPS,fitSilhouette,scaleSilhouette}),
    size:Object.freeze({width:W*SCALE,height:H*SCALE,logicalWidth:W,logicalHeight:H,renderScale:SCALE,pixelWidth:W*SCALE,pixelHeight:H*SCALE})
  });
})();
if(typeof module!=='undefined'&&module.exports) module.exports=LudusSprites;
if(typeof window!=='undefined') window.LudusSprites=LudusSprites;
