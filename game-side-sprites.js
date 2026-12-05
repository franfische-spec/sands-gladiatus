/* Blood & Laurel — side-profile character renderer and 1,500-entry procedural gallery.
 * Loaded after game-sprites.js; preserves its equipment catalogue and public API.
 */
(() => {
  'use strict';
  if (typeof window === 'undefined' || !window.LudusSprites) return;
  const base = window.LudusSprites;
  const W = 128, H = 160;
  const roles = [
    ['murmillo','gladiator'],['secutor','gladiator'],['thraex','gladiator'],
    ['hoplomachus','gladiator'],['provocator','gladiator'],['retiarius','gladiator'],
    ['dimachaerus','gladiator'],['bestiarius','gladiator'],['laquearius','gladiator'],
    ['scissor','gladiator'],['pugilist','gladiator'],['samurai','gladiator'],
    ['norse_raider','gladiator'],['sagittarius','gladiator'],['ballistarius','gladiator'],
    ['citizen','civilian'],['merchant','civilian'],['doctor','civilian'],
    ['servant','civilian'],['guard','soldier'],['legionary','soldier'],
    ['senator','politician'],['magistrate','politician'],['patrician','politician'],
    ['matron','civilian'],['vestal','civilian'],['slave','civilian'],
    ['lanista','politician'],['doctore','gladiator'],['veteran','soldier']
  ];
  const palettes = [
    ['#873c43','#c96e61','#d5ad75'],['#365a72','#7296a7','#c7b58c'],
    ['#647a4b','#a7b77c','#c5a16b'],['#6c4d80','#a58ac1','#d5bd8b'],
    ['#9b653c','#d39b61','#d7c09a'],['#3d7774','#75b6a5','#c9b88d'],
    ['#6e5960','#b48c91','#d6c29b'],['#796b51','#b4a078','#d5c7a2']
  ];
  const skins = [['#efc29b','#bd805f','#754a3c'],['#dca982','#a86c50','#694337'],['#c58b68','#875740','#58392f'],['#f0d0ae','#c38e6d','#80523f'],['#aa7053','#714936','#493129']];
  const hairs = ['#21191a','#3a261f','#60402a','#9b6838','#c3a06a','#697078'];
  const hash = value => { let h=2166136261; for(const ch of String(value)) h=Math.imul(h^ch.charCodeAt(0),16777619); return h>>>0; };
  const kitFor = id => base.KITS[id] || base.KITS.murmillo;
  function paintSide(options={}) {
    const classId=options.classId || 'murmillo', kit=kitFor(classId);
    const gear=options.gear||{}, loadout=base.resolveEquipmentAppearance(gear,options.equipmentCatalog||{});
    const seed=hash(String(options.seed||classId)+'|'+classId);
    const pick=(arr,n)=>arr[Math.floor(((seed>>>0)+n*2654435761)>>>0)%arr.length];
    const skin=pick(skins,1), hair=pick(hairs,2), palette=pick(palettes,3);
    const [cloth,clothHi,metal]=palette;
    const dark='#211d22', leather='#56392e', leatherHi='#a87950', steel='#b8c6c4';
    const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
    const c=canvas.getContext('2d'); c.imageSmoothingEnabled=false;
    const poly=(pts,fill,stroke=dark,width=2)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='miter';c.stroke();}};
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const line=(x,y,X,Y,col,width=2)=>{c.strokeStyle=col;c.lineWidth=width;c.lineCap='square';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();};
    const ellipse=(x,y,rx,ry,col,stroke=dark)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}};
    const armor=loadout.chest||loadout.shoulders||loadout.head;
    const pose=options.pose||'idle';
    const armAngle=Number.isFinite(options.armAngle)?options.armAngle:(({idle:0.025,attack:-0.48,technique:-0.88,guard:-0.58,hit:0.42,dodge:-1.05,fall:0.72})[pose]??0);
    const legAngle=Number.isFinite(options.legAngle)?options.legAngle:(({idle:0,attack:-0.16,technique:-0.3,guard:0.12,hit:0.2,dodge:-0.52,fall:0.62})[pose]??0);
    const isCivic=['citizen','merchant','doctor','servant','senator','magistrate','patrician','matron','vestal','slave','lanista'].includes(classId);
    const isPolitician=['senator','magistrate','patrician','lanista'].includes(classId);
    const isSoldier=['guard','legionary','veteran'].includes(classId);
    const heavy=kit.build==='heavy'||isSoldier;
    const skinTone=skin[1], shade=skin[2];
    // Grounding and rear silhouette.
    ellipse(65,153,29,3,'#090d12');
    // Back leg, clearly separated from the forward leg.
    poly([[51,103],[66,105],[67,126],[61,143],[57,151],[46,151],[48,140],[47,124]],shade);
    poly([[47,145],[62,145],[67,152],[44,154],[39,151]],leather);
    line(45,150,62,151,'#d5b779',2);
    // Rear arm and torso establish a readable, asymmetric profile.
    poly([[52,56],[68,52],[81,59],[84,93],[76,116],[53,112],[45,91]],skinTone);
    poly([[59,61],[71,59],[77,73],[74,96],[65,108],[51,100],[50,78]],cloth);
    // Shoulder and chest equipment change the outer silhouette.
    if(armor || heavy) {
      poly([[58,59],[70,55],[82,62],[80,79],[66,82],[55,72]],loadout.chest?metal:kit.metal);
      line(59,63,77,67,clothHi,2); line(57,73,77,76,'#72533b',2);
      if(loadout.chest&&String(loadout.chest.style).includes('mail')) for(let y=64;y<88;y+=5)for(let x=59;x<77;x+=5)ellipse(x,y,1.5,1.5,'#d2d5c8',null);
      if(loadout.chest&&String(loadout.chest.style).includes('scale')) for(let y=65;y<91;y+=7)for(let x=58;x<76;x+=7)poly([[x,y],[x+6,y+1],[x+5,y+6],[x,y+5]],'#aab9b0',dark,1);
    }
    // Belt, pteruges and single visible forward thigh.
    rect(49,105,30,6,leather); rect(61,105,7,6,metal);
    for(let i=0;i<5;i++)poly([[50+i*5,110],[54+i*5,111],[53+i*5,127],[49+i*5,124]],i%2?clothHi:cloth);
    c.save(); c.translate(67,124); c.rotate(legAngle); c.translate(-67,-124);
    poly([[64,108],[79,109],[83,127],[76,145],[64,143],[61,126]],skinTone);
    poly([[67,119],[80,120],[78,141],[68,144],[63,134]],shade,null);
    poly([[64,139],[80,140],[85,150],[62,153],[56,150]],leather);
    line(62,146,80,147,'#d6b97f',2);
    if(loadout.legs || heavy) {
      poly([[64,119],[80,120],[78,140],[67,144],[62,133]],loadout.legs?metal:'#8d9a98');
      line(64,124,79,126,clothHi,2); line(64,135,77,137,'#d2bd8a',2);
    }
    c.restore();
    // Neck and head: nose, brow, ear and beard face right, never front-on.
    poly([[65,50],[78,49],[80,61],[69,64],[63,58]],skinTone);
    ellipse(73,35,15,18,skinTone);
    poly([[82,34],[92,38],[85,43],[80,41]],skinTone,dark,1); // nose bridge/profile
    line(79,31,86,32,dark,2); rect(82,32,2,2,'#f2dfc8');
    ellipse(66,37,3,4,skinTone);
    rect(78,36,3,2,dark); rect(80,37,1,1,'#f4dfbd');
    if(!isCivic && !['retiarius','pugilist','dimachaerus'].includes(classId)) {
      // Helmets remain profile-shaped and distinct by class.
      poly([[59,35],[60,22],[70,15],[83,18],[88,28],[84,39],[77,42],[76,34],[66,32]],loadout.head?metal:kit.metal);
      line(62,24,81,20,clothHi,2); line(61,31,83,32,steel,2);
      if(!['secutor','samurai','norse_raider'].includes(classId)) poly([[67,18],[72,6],[79,12],[80,19]],kit.light,dark,1);
      if(classId==='retiarius') { rect(61,23,21,3,metal); line(65,27,82,35,steel,1); }
    } else if(isCivic) {
      if(isPolitician) {
        poly([[58,30],[61,16],[75,13],[87,24],[82,31],[72,26],[63,33]],'#d9d0bb',dark,1);
        if(classId==='senator'||classId==='magistrate') line(65,16,77,11,'#9a2f36',3);
      } else if(classId==='matron'||classId==='vestal') poly([[57,28],[60,12],[77,9],[89,22],[84,37],[76,27],[65,31]],'#e5dfcc',dark,1);
      else { line(60,21,80,15,hair,5); }
    } else {
      // Bare head / pugilist / retiarius.
      poly([[62,23],[68,14],[78,16],[85,25],[81,31],[70,29]],hair,dark,1);
    }
    if(isPolitician) {
      // Toga silhouette with broad drape; citizen roles read differently from fighters.
      poly([[52,58],[63,52],[79,55],[87,76],[83,119],[49,120],[42,91]],'#e5ddc7',dark,2);
      poly([[58,60],[69,67],[62,87],[77,111],[69,117],[51,91]],'#a33d43',dark,1);
      line(54,72,79,104,'#f5ecd9',2);
      if(classId==='senator'||classId==='magistrate') line(48,114,83,114,'#b98c4e',3);
    } else if(isCivic) {
      poly([[51,61],[64,56],[79,61],[84,116],[48,120],[43,91]],classId==='matron'||classId==='vestal'?'#e7dfcb':cloth,dark,2);
      line(53,70,77,74,clothHi,2);
      if(classId==='merchant') rect(82,92,9,15,'#8d603e');
      if(classId==='doctor') line(85,80,96,95,'#d7c8a4',3);
    } else {
      // Gladiator tunic with front-facing skirt tabs.
      poly([[51,59],[63,55],[78,59],[84,101],[77,116],[51,112],[44,91]],cloth,dark,2);
      line(53,67,76,69,clothHi,2);
    }
    // Articulated shoulder, forearm, shield and weapon move as one readable rig.
    c.save(); c.translate(81,78); c.rotate(armAngle); c.translate(-81,-78);
    poly([[73,63],[83,66],[91,82],[101,93],[96,100],[84,91],[74,80]],skinTone);
    poly([[88,87],[101,91],[104,101],[95,105],[86,97]],loadout.shoulders?metal:skinTone);
    line(88,92,100,97,clothHi,2);
    // Shield sits at the side of the body, not covering the whole sprite.
    const shield=loadout.shield?loadout.shield.style:kit.shield;
    if(shield && shield!=='none' && shield!=='net' && !isCivic) {
      if(String(shield).includes('scutum')) poly([[93,66],[109,69],[112,110],[101,119],[91,110]],'#80503b');
      else ellipse(103,94,12,17,'#956c45');
      ellipse(102,94,4,5,metal); line(94,75,108,111,'#d4b77c',2);
    }
    // Weapon silhouette extends forward to the right, with school-specific shape.
    const weapon=loadout.weapon?loadout.weapon.style:kit.weapon;
    if(!isCivic) {
      if(String(weapon).includes('trident')) {
        line(96,94,119,42,steel,3); line(119,42,115,29,steel,2); line(119,42,122,28,steel,2); line(119,42,126,31,steel,2);
      } else if(String(weapon).includes('bow')) {
        c.strokeStyle=metal;c.lineWidth=3;c.beginPath();c.ellipse(111,75,9,29,-.3,-1.1,1.1);c.stroke();line(107,48,114,103,steel,1);
      } else if(String(weapon).includes('axe')) {
        line(95,94,117,53,leatherHi,3);poly([[113,52],[126,47],[123,65],[115,65]],steel);
      } else if(String(weapon).includes('spear')||String(weapon).includes('hasta')||String(weapon).includes('venabulum')||String(weapon).includes('pilum')) {
        line(94,96,122,25,leatherHi,3);poly([[120,17],[127,28],[121,36]],steel);
      } else if(String(weapon).includes('cestus')) {
        ellipse(100,96,8,7,'#9b6540');line(92,91,101,100,'#d2b17c',2);
      } else {
        line(96,96,121,53,leatherHi,4);poly([[119,48],[126,51],[122,60],[115,56]],steel);
        line(101,91,117,62,'#eef0dc',1);
      }
    }
    // Distinctive class token, scars and equipment details.
    if(classId==='thraex') line(91,88,113,59,'#dce1d8',4);
    if(classId==='scissor') poly([[91,86],[107,84],[116,101],[104,109]],'#667b82');
    if(classId==='pugilist') { ellipse(95,96,8,7,'#9d6040'); line(90,92,99,100,'#e2bf84',3); }
    if(loadout.weaponLevel>0) for(let i=0;i<loadout.weaponLevel;i++)rect(111+i*3,119,2,2,'#f2d58a');
    c.restore();
    if(options.wounded){line(65,72,76,83,'#a52d38',3);rect(73,81,4,4,'#d65c51');}
    if(options.rival){c.fillStyle='#1b182544';c.fillRect(0,0,W,H);}
    return canvas;
  }
  const originalRender=base.render;
  function render(options={}) {
    const key=JSON.stringify(['side-profile-v1',options.classId,options.seed,options.rival,options.wounded,options.portrait,options.gear||{},options.weaponLevel,options.armorLevel,options.pose||'idle']);
    if(typeof document==='undefined')return originalRender(options);
    const cache=render.cache||(render.cache=new Map());
    if(cache.has(key))return cache.get(key);
    const canvas=paintSide(options); let output=canvas;
    if(options.portrait){const crop=document.createElement('canvas');crop.width=52;crop.height=58;const ctx=crop.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,54,7,57,62,0,0,52,58);output=crop;}
    const url=output.toDataURL('image/png');if(cache.size>900)cache.clear();cache.set(key,url);return url;
  }
  const POSE_FRAMES = Object.freeze({
    idle:[[0.10,0.00],[-0.04,-0.13],[-0.12,-0.24],[0.04,0.10],[0.14,0.23],[0.04,0.06]],
    attack:[[0.05,0.05],[-0.20,-0.15],[-0.55,-0.34],[-0.82,-0.52],[-0.42,-0.12],[0.04,0.03]],
    feint:[[0.04,0.00],[-0.28,-0.12],[-0.54,-0.20],[-0.16,0.12],[0.10,0.18],[0.04,0.00]],
    technique:[[0.12,0.02],[-0.28,-0.16],[-0.68,-0.36],[-1.03,-0.58],[-0.74,-0.28],[-0.12,0.05]],
    guard:[[-0.15,0.02],[-0.34,0.12],[-0.22,0.05],[-0.36,0.10],[-0.20,0.01],[-0.15,0.02]],
    hit:[[0.20,0.10],[0.52,0.30],[0.70,0.42],[0.46,0.25],[0.18,0.10],[0.05,0.04]],
    dodge:[[0.05,0.00],[-0.38,-0.35],[-0.88,-0.65],[-0.72,-0.50],[-0.32,-0.18],[0.02,0.00]],
    fall:[[0.08,0.05],[0.40,0.26],[0.70,0.62],[1.00,0.82],[1.15,1.00],[1.20,1.00]]
  });
  function renderSheet(options={}) {
    if(typeof document==='undefined') return render(options);
    const pose=POSE_FRAMES[options.pose] ? options.pose : 'idle';
    const key=JSON.stringify(['side-sheet-v1',pose,options.classId,options.seed,options.rival,options.wounded,options.gear||{},options.weaponLevel,options.armorLevel]);
    const cache=renderSheet.cache||(renderSheet.cache=new Map());
    if(cache.has(key)) return cache.get(key);
    const frames=POSE_FRAMES[pose];
    const sheet=document.createElement('canvas'); sheet.width=W*frames.length; sheet.height=H;
    const context=sheet.getContext('2d'); context.imageSmoothingEnabled=false;
    frames.forEach(([armAngle,legAngle],index)=>{
      const frame=paintSide({...options,pose,armAngle,legAngle});
      context.drawImage(frame,index*W,0,W,H);
    });
    const url=sheet.toDataURL('image/png');
    if(cache.size>300) cache.clear();
    cache.set(key,url);
    return url;
  }
  function gallery(count=1500) {
    const total=Math.max(1,Math.min(1500,Math.floor(Number(count)||1500)));
    return Array.from({length:total},(_,i)=>{
      const [classId,category]=roles[i%roles.length];
      const variant=Math.floor(i/roles.length);
      const seed='gallery-'+String(i+1).padStart(4,'0')+'-'+variant;
      return Object.freeze({id:'bl-sprite-'+String(i+1).padStart(4,'0'),index:i+1,classId,category,seed,
        palette:variant%palettes.length,appearanceKey:hash(seed+'|'+classId).toString(16)});
    });
  }
  const PREMIUM_ART = Object.freeze({
    characterAtlas: 'assets/gladiators/roman-gladiator-atlas.png',
    atlasColumns: 5,
    atlasRows: 1,
    cellWidth: 128,
    cellHeight: 160,
    classCells: Object.freeze({
      murmillo: 0, thraex: 1, retiarius: 2, secutor: 3, hoplomachus: 4,
      provocator: 0, dimachaerus: 1, scissor: 1, bestiarius: 4, laquearius: 2
    }),
    classWeaponStyles: Object.freeze({
      murmillo: 'gladius-shield', thraex: 'curved-sica', retiarius: 'trident-net',
      secutor: 'heavy-gladius', hoplomachus: 'spear-parmula',
      provocator: 'shield-riposte', dimachaerus: 'dual-blades',
      scissor: 'crescent-gauntlet', bestiarius: 'beast-spear',
      laquearius: 'lasso-dagger'
    }),
    uniqueAtlasSilhouettes: 5,
    supportedWeaponStyles: 10,
    artStyle: 'detailed-hand-painted-roman-pixel-art'
  });
  window.LudusSprites=Object.freeze({...base,render,renderSideProfile:render,renderSheet,gallery,galleryCount:1500,poseFrameCount:6,poseNames:Object.freeze(Object.keys(POSE_FRAMES)),animationFormat:'six-frame-articulated-v1',premiumArt:PREMIUM_ART,artDirection:'detailed-roman-pixel-art-side-profile'});
})();
