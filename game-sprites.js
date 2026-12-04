/* Blood & Laurel — modern pixel-art renderer with equipment-specific silhouettes.
 * Every equipped slot changes the fighter's visible silhouette, materials and finish.
 * Rendering is deterministic per fighter identity and loadout.
 */
const LudusSprites = (() => {
  const W = 128, H = 160, cache = new Map();

  const KITS = Object.freeze({
    murmillo:     { cloth:'#9a3448', shade:'#512738', light:'#d16b68', metal:'#b88e55', helmet:'crest', shield:'scutum', weapon:'gladius', build:'heavy' },
    secutor:      { cloth:'#355b78', shade:'#1d344d', light:'#6996b1', metal:'#98aeb9', helmet:'closed', shield:'scutum', weapon:'gladius', build:'heavy' },
    thraex:       { cloth:'#884264', shade:'#49263f', light:'#cb7994', metal:'#c4a05f', helmet:'high', shield:'parmula', weapon:'sica', build:'lean' },
    hoplomachus:  { cloth:'#617b4c', shade:'#31452f', light:'#99b578', metal:'#c6a66c', helmet:'attic', shield:'round', weapon:'spear', build:'lean' },
    provocator:   { cloth:'#a34d43', shade:'#562d35', light:'#d88069', metal:'#c2b18d', helmet:'closed', shield:'scutum', weapon:'gladius', build:'heavy' },
    retiarius:    { cloth:'#328b88', shade:'#1c5359', light:'#6cc8b7', metal:'#a6b6a7', helmet:'none', shield:'net', weapon:'trident', build:'lean' },
    dimachaerus:  { cloth:'#66518e', shade:'#352d56', light:'#a38acb', metal:'#c4a6bc', helmet:'none', shield:'none', weapon:'twinBlades', build:'lean' },
    bestiarius:   { cloth:'#74874d', shade:'#3b4d34', light:'#adbd75', metal:'#c4a36a', helmet:'open', shield:'parmula', weapon:'venabulum', build:'heavy' },
    laquearius:   { cloth:'#b4774e', shade:'#62412f', light:'#dfa16f', metal:'#c8ae7b', helmet:'open', shield:'lasso', weapon:'sica', build:'lean' },
    scissor:      { cloth:'#60727b', shade:'#35444e', light:'#9aadb1', metal:'#a6b8b8', helmet:'closed', shield:'none', weapon:'scissorBlade', build:'heavy' },
    samurai:      { cloth:'#52528b', shade:'#292d55', light:'#898bd0', metal:'#caa969', helmet:'kabuto', shield:'none', weapon:'foreignKatana', build:'lean' },
    norse_raider: { cloth:'#967044', shade:'#55402d', light:'#c6a06b', metal:'#aeb3ae', helmet:'nasal', shield:'round', weapon:'northernAxe', build:'heavy' },
    sagittarius:  { cloth:'#55865b', shade:'#2c503d', light:'#8fc38b', metal:'#bda56e', helmet:'none', shield:'none', weapon:'recurvedBow', build:'lean' },
    ballistarius: { cloth:'#5d817c', shade:'#304e50', light:'#9dbbb0', metal:'#b8bdab', helmet:'nasal', shield:'none', weapon:'crossbow', build:'heavy' }
  });

  const EQUIPMENT_VISUALS = Object.freeze({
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
    parmula:{slot:'shield',style:'parmula',rarity:'common'}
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

  const hash = (value) => {
    let h = 2166136261;
    const text = String(value);
    for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  };

  function resolveEquipmentAppearance(gear = {}) {
    const resolve = (slot) => {
      const id = gear && typeof gear[slot] === 'string' ? gear[slot] : null;
      const visual = id ? EQUIPMENT_VISUALS[id] : null;
      return visual ? Object.freeze({id, ...visual}) : null;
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
    const loadout = resolveEquipmentAppearance(gear);
    const seed = hash(String(options.seed || options.classId || 'fighter') + '|' + options.classId);
    const random = (n) => {
      const value = Math.sin((seed % 100000) + n * 127.1) * 43758.5453;
      return value - Math.floor(value);
    };
    const skin = SKINS[Math.floor(random(1) * SKINS.length)];
    const hair = HAIR[Math.floor(random(2) * HAIR.length)];
    const heavy = kit.build === 'heavy';
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;

    const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); };
    const line = (x1,y1,x2,y2,color,width=2) => {
      c.strokeStyle=color; c.lineWidth=width; c.lineCap='square';
      c.beginPath(); c.moveTo(Math.round(x1),Math.round(y1)); c.lineTo(Math.round(x2),Math.round(y2)); c.stroke();
    };
    const poly = (points,color,stroke='#171b24',width=2) => {
      c.beginPath(); c.moveTo(points[0][0],points[0][1]);
      for(let i=1;i<points.length;i+=1)c.lineTo(points[i][0],points[i][1]);
      c.closePath(); c.fillStyle=color; c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='miter';c.stroke();}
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
    const dark='#171b24', leather='#493126', leatherHi='#946746';
    const steel='#c2d0d1', lightSteel='#edf0e7';
    const weapon=loadout.weapon ? loadout.weapon.style : kit.weapon;
    const shield=loadout.shield ? loadout.shield.style : kit.shield;
    const weaponTrim=trim('weapon');
    const armorTrim=loadout.chest ? trim('chest') : kit.metal;
    const weaponLevel=loadout.weaponLevel, armorLevel=loadout.armorLevel;

    // Ground shadow and a rear-mounted bow/quiver, when the school carries one.
    ellipse(64,155,27,3,'#09111d99');
    if(weapon==='composite-bow'||weapon==='longbow'||weapon==='recurvedBow'||weapon==='bow'){
      c.strokeStyle=weaponTrim;c.lineWidth=4;c.beginPath();c.ellipse(27,79,18,43,-.1,-1.05,1.05);c.stroke();
      line(29,39,30,119,lightSteel,1);
      poly([[35,37],[42,28],[46,37],[41,51]],leatherHi,dark,1);
      for(let i=0;i<4;i+=1){line(38+i*3,37,43+i*3,19,steel,1);poly([[41+i*3,20],[44+i*3,13],[47+i*3,21]],lightSteel,dark,1);}
    }

    // Lower body: separate thigh volumes, knees, ankles and sandals.
    poly([[45,99],[61,101],[59,123],[54,145],[43,148],[39,137]],skin[1]);
    poly([[68,101],[84,98],[89,121],[84,144],[73,148],[68,126]],skin[1]);
    poly([[46,112],[57,113],[54,144],[45,146],[41,137]],skin[2],dark,1);
    poly([[72,112],[84,110],[87,140],[78,146],[72,137]],skin[2],dark,1);
    line(43,125,55,128,skin[0],2); line(73,125,84,124,skin[0],2);
    poly([[39,142],[54,142],[59,153],[35,155]],leather,dark,2);
    poly([[73,142],[86,140],[94,151],[70,155]],leather,dark,2);
    line(39,147,54,149,'#d5b779',2); line(76,147,89,148,'#d5b779',2);
    line(43,137,52,139,kit.light,2); line(76,137,84,138,kit.light,2);

    // Base tunic with stitched side panels and a visible waist seam.
    poly([[43,64],[52,56],[77,56],[88,65],[91,111],[79,124],[48,122],[37,109]],kit.shade,dark,2);
    poly([[47,66],[54,61],[76,61],[84,68],[84,108],[77,116],[50,115],[43,106]],kit.cloth,dark,1);
    line(49,70,49,108,kit.light,2); line(80,70,80,107,kit.shade,2);
    line(53,75,76,75,'#ffffff28',1);
    rect(43,109,45,6,leather); rect(58,108,16,8,kit.metal); rect(63,110,7,4,kit.shade);
    rivets(47,111,2,6); rivets(77,111,2,5);

    // Legs equipment is layered over cloth and skin, with different silhouettes.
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
    } else {
      poly([[43,117],[55,119],[51,141],[45,144],[40,136]],kit.metal,dark,1);
      poly([[74,117],[85,115],[88,138],[79,143],[74,135]],kit.metal,dark,1);
    }

    // Pteruges: common leather strips versus reinforced overlapping scale tabs.
    if(loadout.waist){
      if(loadout.waist.id==='reinforcedPteruges'){
        poly([[40,108],[88,108],[85,133],[76,130],[71,136],[64,130],[57,136],[51,129],[44,132]],'#657b7e',dark,2);
        for(let row=0;row<2;row+=1)for(let col=0;col<6;col+=1){
          const x=45+col*7+(row%2?2:0),y=112+row*10;
          poly([[x,y],[x+6,y+1],[x+5,y+8],[x,y+7]],(row+col)%2?'#b7c5bf':'#758e92',dark,1);
          rect(x+2,y+2,2,1,trim('waist'));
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

    // Torso, neck and face; armor layers below change the entire chest silhouette.
    poly([[40,61],[49,52],[78,52],[91,64],[87,99],[77,111],[48,108],[38,96]],skin[1],dark,2);
    poly([[48,59],[55,55],[76,55],[84,62],[82,101],[74,108],[51,104],[44,95]],kit.cloth,dark,2);
    poly([[42,61],[53,58],[57,69],[49,82],[38,91],[31,85],[35,71]],skin[1],dark,2);
    poly([[79,58],[90,62],[97,76],[109,87],[103,97],[88,88],[78,74]],skin[1],dark,2);
    poly([[37,72],[48,77],[43,89],[34,91],[30,84]],skin[2],dark,1);
    poly([[88,72],[98,78],[105,88],[100,93],[91,86]],skin[2],dark,1);
    line(39,78,47,81,kit.light,2); line(91,77,100,82,kit.light,2);
    poly([[32,84],[44,86],[41,98],[31,95]],kit.metal,dark,2);
    poly([[97,84],[106,87],[108,98],[98,100]],kit.metal,dark,2);
    line(33,88,42,91,lightSteel,2); line(98,89,106,92,lightSteel,2);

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
    }else if(loadout.chest && loadout.chest.id==='linenCuirass'){
      poly([[47,61],[55,55],[77,56],[85,64],[82,94],[75,105],[52,102],[43,91]],'#d7c8a7',dark,2);
      poly([[51,64],[57,59],[74,60],[81,66],[78,91],[72,100],[55,98],[48,89]],'#ae9b7b',null,0);
      for(let row=0;row<5;row+=1){const y=66+row*6;line(49,y,80,y+2,row%2?'#eee2c6':'#7e715e',2);}
      line(51,61,76,100,trim('chest'),2); line(80,63,52,98,trim('chest'),2);
      for(let i=0;i<4;i+=1)rect(61,68+i*7,3,2,'#4c4140');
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
    }else if(loadout.shoulders && loadout.shoulders.id==='paddedMantle'){
      poly([[40,57],[53,53],[76,53],[92,61],[88,74],[74,69],[59,71],[44,69]],'#6e5c55',dark,2);
      for(let x=47;x<88;x+=7){line(x,58,x-2,68,'#d7b98e',2);rect(x,58,2,2,trim('shoulders'));}
    }

    // Extra visible engraving and inlay from armory upgrades.
    if(armorLevel>0){
      for(let i=0;i<armorLevel;i+=1){line(52,67+i*5,75,67+i*5,armorLevel===3?'#f0d28b':'#c6aa76',1);}
      if(armorLevel>=2){rect(61,82,8,3,'#e1c17a');}
      if(armorLevel>=3){ellipse(65,75,3,3,'#f0d28b',dark,1);}
    }

    // Neck, ears, facial features and seeded hairstyle.
    rect(55,41,17,17,skin[1]); rect(57,43,13,12,skin[0]);
    ellipse(49,31,4,6,skin[1]); ellipse(78,31,4,6,skin[1]);
    poly([[51,17],[75,16],[84,28],[81,43],[72,52],[57,49],[49,40],[47,27]],skin[0],dark,2);
    poly([[50,28],[56,24],[58,43],[53,46],[49,38]],skin[1],null,0);
    rect(56,31,5,2,dark); rect(72,31,5,2,dark);
    rect(58,31,1,1,'#fff1d5'); rect(74,31,1,1,'#fff1d5');
    line(66,31,63,39,skin[2],2); line(61,44,71,45,'#75463f',1);
    if(random(4)>.34){
      poly([[49,26],[49,14],[57,8],[74,8],[82,17],[81,26],[74,20],[60,19],[54,26]],HAIR[Math.floor(random(5)*HAIR.length)],dark,2);
      if(random(6)>.36)poly([[55,43],[60,49],[70,49],[78,43],[75,54],[66,58],[57,53]],hair,dark,1);
    }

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
    }else if(headItem==='leatherCap'){
      poly([[48,28],[49,17],[58,10],[74,10],[82,18],[81,30],[74,35],[53,34]],'#654b3c',dark,2);
      poly([[52,20],[58,14],[73,14],[78,20],[72,24],[55,24]],'#a77a52',null,0);
      line(50,28,80,29,'#d1b37c',2); line(58,13,72,13,'#d1b37c',1);
      rect(55,34,4,9,'#614433'); rect(73,33,4,10,'#614433');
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

    // Shield slot: tall scutum and light parmula get different scale and ornament.
    if(shield==='scutum'){
      poly([[7,61],[37,59],[42,72],[40,126],[34,137],[13,133],[6,120]],'#513c33',dark,3);
      poly([[11,64],[34,63],[38,74],[36,121],[31,130],[16,127],[10,117]],'#7f3946','#d3b57a',2);
      line(24,65,24,128,'#dfc58b',2); line(13,76,34,76,kit.light,2); line(12,115,35,115,kit.shade,2);
      poly([[19,85],[29,85],[31,105],[24,111],[17,104]],'#c39a5a',dark,1);
      ellipse(24,97,4,6,'#f0d08b',dark,1);rivets(11,70,1,1);rivets(35,70,1,1);
      if(random(7)>.4){poly([[17,71],[24,66],[31,71],[24,78]],'#e4c36d',dark,1);}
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
    }

    // Main hand weapon: shape, length, balance and quality are item-specific.
    const drawBlade=(x1,y1,x2,y2,style,rareColor=weaponTrim)=>{
      line(x1,y1,x2,y2,'#4a3028',5);
      line(x1+2,y1-2,x2+2,y2-2,rareColor,3);
      line(x1+3,y1-3,x2+3,y2-3,lightSteel,1);
      line(x1-4,y1+3,x1+5,y1-4,kit.metal,3);
      if(weaponLevel>=1)line(x1+4,y1-4,x2-7,y2+11,rareColor,1);
      if(weaponLevel>=2)ellipse(x1+1,y1-4,3,3,rareColor,dark,1);
      if(weaponLevel>=3){line(x1+3,y1-5,x2+4,y2-4,'#f2dc9b',1);ellipse(x2+3,y2-2,3,3,'#f2dc9b',dark,1);}
    };
    if(weapon==='gladius'||weapon==='gladius' || weapon==='short-sword'){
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

    // Off-hand items are visible even when sheathed for an archer/crossbowman.
    if(loadout.offhandWeapon){
      const off=loadout.offhandWeapon.style;
      if(['twin-daggers','wakizashi'].includes(off)){
        line(37,102,21,120,leather,4);line(35,99,17,113,off==='wakizashi'?'#c6d4d6':lightSteel,3);
        poly([[14,112],[9,101],[7,94],[18,104]],lightSteel,dark,1);
      }else{
        poly([[83,111],[94,107],[101,125],[88,131]],leather,dark,2);
        line(87,118,104,98,weaponTrim,2);line(89,115,105,92,lightSteel,1);
      }
      rect(84,112,8,3,trim('offhandWeapon'));
      if(loadout.offhandWeapon.rarity==='rare')ellipse(89,110,3,3,'#e7c36c',dark,1);
    }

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
    if(options.rival){c.fillStyle='#1b1825aa';c.fillRect(0,0,W,H);}
    return canvas;
  }

  function render(options = {}) {
    if(typeof document==='undefined')return '';
    const key=JSON.stringify([
      options.classId,options.seed,options.rival,options.wounded,options.portrait,
      options.gear || {},options.weaponLevel,options.armorLevel
    ]);
    if(cache.has(key))return cache.get(key);
    const canvas=paint(options);
    let output=canvas;
    if(options.portrait){
      const crop=document.createElement('canvas');crop.width=44;crop.height=52;
      const ctx=crop.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.drawImage(canvas,43,4,44,56,0,0,44,52);output=crop;
    }
    const url=output.toDataURL('image/png');
    if(cache.size>500)cache.clear();
    cache.set(key,url);
    return url;
  }

  return Object.freeze({
    render, KITS, EQUIPMENT_VISUALS, resolveEquipmentAppearance,
    size:Object.freeze({width:W,height:H})
  });
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LudusSprites;
if(typeof window!=='undefined')window.LudusSprites=LudusSprites;
