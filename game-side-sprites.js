/* Blood & Laurel — hand-authored 32×40 pixel compositor.
 * One 24-frame raster atlas: eight combat states × three discrete poses.
 * No vector paths, fractional joints, polygon fills, gradients or interpolated sprite poses.
 */
(() => {
  'use strict';
  if (typeof window === 'undefined' || !window.LudusSprites) return;
  const base=window.LudusSprites;
  const W = 32, H = 40, FRAME_COUNT = 24;
  const roles=[['murmillo','gladiator'],['secutor','gladiator'],['thraex','gladiator'],['hoplomachus','gladiator'],['provocator','gladiator'],['retiarius','gladiator'],['dimachaerus','gladiator'],['bestiarius','gladiator'],['laquearius','gladiator'],['scissor','gladiator'],['pugilist','gladiator'],['samurai','gladiator'],['norse_raider','gladiator'],['sagittarius','gladiator'],['ballistarius','gladiator'],['citizen','civilian'],['merchant','civilian'],['doctor','civilian'],['servant','civilian'],['guard','soldier'],['legionary','soldier'],['senator','politician'],['magistrate','politician'],['patrician','politician'],['matron','civilian'],['vestal','civilian'],['slave','civilian'],['lanista','politician'],['doctore','gladiator'],['veteran','soldier']];
  const skins=[['#f0c8a4','#c28a68','#80513f'],['#dfad86','#aa7052','#714735'],['#ca9270','#8d5c43','#5c3b30'],['#f2d2b1','#c58f6d','#80513f'],['#b77a5b','#80523c','#56372d'],['#e3b995','#ae7655','#714735']];
  const hairTones=['#21191a','#3a261f','#60402a','#95643b','#c0a06c','#657078'];
  const DARK='#171a21',TOKENS=Object.freeze({'.':null,K:DARK,m:'#58636a',G:'#ead7a0',L:'#3c2a25',l:'#79523a',J:'#bd8a53',N:'#d8d8ca',n:'#929b99',X:'#a93d43',Z:'#111820'});
  // 24 authored integer-pixel compositions, grouped as eight three-frame action clips.
  const poseCompositions=Object.freeze([
    {bodyX:0,bodyY:0,headY:0,backX:0,backY:0,frontX:0,frontY:0,armX:0,armY:0,shieldX:0,shieldY:0,weaponPhase:0},
    {bodyX:0,bodyY:-1,headY:-1,backX:-1,backY:0,frontX:1,frontY:-1,armX:0,armY:-1,shieldX:0,shieldY:-1,weaponPhase:1},
    {bodyX:0,bodyY:0,headY:0,backX:1,backY:0,frontX:-1,frontY:0,armX:0,armY:0,shieldX:0,shieldY:0,weaponPhase:0},
    {bodyX:0,bodyY:0,headY:0,backX:-1,backY:0,frontX:1,frontY:0,armX:-1,armY:-2,shieldX:0,shieldY:0,weaponPhase:0},
    {bodyX:1,bodyY:1,headY:0,backX:-2,backY:0,frontX:3,frontY:-1,armX:2,armY:-2,shieldX:1,shieldY:0,weaponPhase:1},
    {bodyX:1,bodyY:0,headY:0,backX:-1,backY:0,frontX:2,frontY:0,armX:1,armY:1,shieldX:1,shieldY:0,weaponPhase:2},
    {bodyX:-1,bodyY:0,headY:0,backX:1,backY:0,frontX:-1,frontY:0,armX:-1,armY:-1,shieldX:-1,shieldY:0,weaponPhase:0},
    {bodyX:1,bodyY:-1,headY:-1,backX:0,backY:0,frontX:2,frontY:0,armX:2,armY:-1,shieldX:1,shieldY:-1,weaponPhase:1},
    {bodyX:-1,bodyY:0,headY:0,backX:1,backY:0,frontX:0,frontY:0,armX:-1,armY:0,shieldX:-1,shieldY:0,weaponPhase:2},
    {bodyX:0,bodyY:1,headY:0,backX:-2,backY:0,frontX:2,frontY:-1,armX:0,armY:-3,shieldX:0,shieldY:0,weaponPhase:0},
    {bodyX:2,bodyY:0,headY:-1,backX:-3,backY:1,frontX:4,frontY:-1,armX:3,armY:-3,shieldX:2,shieldY:0,weaponPhase:1},
    {bodyX:1,bodyY:1,headY:0,backX:-2,backY:0,frontX:3,frontY:0,armX:2,armY:1,shieldX:1,shieldY:0,weaponPhase:2},
    {bodyX:0,bodyY:0,headY:0,backX:0,backY:0,frontX:0,frontY:0,armX:-1,armY:-2,shieldX:0,shieldY:-2,weaponPhase:0},
    {bodyX:0,bodyY:-1,headY:-1,backX:0,backY:0,frontX:1,frontY:-1,armX:0,armY:-2,shieldX:0,shieldY:-2,weaponPhase:1},
    {bodyX:0,bodyY:0,headY:0,backX:0,backY:0,frontX:-1,frontY:0,armX:-1,armY:-1,shieldX:0,shieldY:-1,weaponPhase:0},
    {bodyX:-1,bodyY:0,headY:0,backX:1,backY:0,frontX:-1,frontY:0,armX:-1,armY:1,shieldX:-1,shieldY:0,weaponPhase:2},
    {bodyX:-2,bodyY:1,headY:1,backX:2,backY:0,frontX:-2,frontY:1,armX:-2,armY:2,shieldX:-2,shieldY:1,weaponPhase:2},
    {bodyX:-1,bodyY:0,headY:0,backX:1,backY:0,frontX:-1,frontY:0,armX:-1,armY:1,shieldX:-1,shieldY:0,weaponPhase:0},
    {bodyX:-1,bodyY:1,headY:2,backX:-1,backY:1,frontX:-2,frontY:1,armX:-1,armY:0,shieldX:-1,shieldY:1,weaponPhase:0},
    {bodyX:-2,bodyY:2,headY:2,backX:0,backY:1,frontX:-3,frontY:1,armX:-2,armY:1,shieldX:-2,shieldY:1,weaponPhase:1},
    {bodyX:-1,bodyY:1,headY:1,backX:1,backY:0,frontX:-1,frontY:0,armX:-1,armY:0,shieldX:-1,shieldY:0,weaponPhase:2},
    {bodyX:1,bodyY:2,headY:1,backX:-1,backY:1,frontX:2,frontY:0,armX:2,armY:2,shieldX:1,shieldY:2,weaponPhase:2},
    {bodyX:2,bodyY:5,headY:3,backX:-2,backY:3,frontX:3,frontY:2,armX:3,armY:4,shieldX:2,shieldY:4,weaponPhase:2},
    {bodyX:2,bodyY:8,headY:5,backX:-3,backY:5,frontX:4,frontY:4,armX:3,armY:6,shieldX:2,shieldY:6,weaponPhase:2}
  ]);
  const poseNames=Object.freeze(['idle','attack','feint','technique','guard','hit','dodge','fall']);
  const poseClips=Object.freeze(Object.fromEntries(poseNames.map((name,i)=>[name,Object.freeze({start:i*3,end:i*3+2})])));
  const HEAD=['....KKKKKK...','...KTTTTSSK..','..KTTTTSSSSK.','.KTTTSSSSSSSK','KTTTSSSSSSSSK','KTTTSSSSSSSSSK','.KTTTSSSSSSSK.','..KKKSSSSSSK..','....KSSSSKK...','.....KKKK.....'];
  const HAIR=['....RRRRRR...','...RRRRRRRR..','..RRRRRRRRR..','.RRRRRRRRRR..'];
  const TORSO=['....KKKKKKKK....','...KCCCCCCCCK...','..KCCCHHHCCCCK..','.KCCCDDDCCCCCCK.','KCCCDDDCCCCCCCCK','KCCCDDDCCCCCCCCK','KCCCDDDCCCCCCCK.','.KCCCDDDCCCCCK..','..KCCCCCCCCCK...','...KLLLLLLLLK...','...KCLCLCLCLCK..','....KCLCLCLCK...','.....KKKKKK.....'];
  const REAR_LEG=['..KKKK..','.KSSSSK.','.KSSSSK.','..KSSSK..','..KSSSK..','..KSSSK..','..KSSSK..','..KSSSK..','.KLLLLK.','KLLLLLLK','.KLLLLK.','..KKKK..'];
  const FRONT_LEG=['..KKKK..','.KTTTSK.','.KTTSSK.','..KSSSK..','..KSSSK..','..KSSSK..','.KSSSSK.','.KSSSSK.','.KMMMMK.','KMMMMMMK','.KMMMMK.','..KKKK..'];
  const ARM=['..KKK...','.KTTSSK.','KTTSSSSK','.KTTSSK.','..KTSSK..','...KSSK..','....KSSK.','.....KKK.'];
  const CHEST_ARMOUR=['...KKKKKKK...','..KMMMMMMMMK..','.KMMGGNNGGMMK.','KMMNNNNNNNNMMK','KMMNNNNNNNNMMK','.KMMMMMMMMMMK.','..KMMMMMMMMK..'];
  const SCALE_ARMOUR=['..KKKKKKKK...','.KMMmMMmMMK..','KMMmMMmMMmMMK','KMMmMMmMMmMMK','.KMMmMMmMMK..'];
  const SCUTUM=['..KKKKKK..','.KLLLLLLK.','KLGGGGGGLK','KLLMMMMLLK','KLLMGMMLLK','KLLMMMMLLK','KLLMMMMLLK','KLLMMMMLLK','KLLMMMMLLK','KLLMGMMLLK','KLLMMMMLLK','.KLLLLLLK.','..KKKKKK..'];
  const PARMULA=['..KKKK..','.KLLGGLK.','KLLMMMLLK','KLMGGMMLK','KLLMMMLLK','.KLLMMLK.','..KKKK..'];
  const ROUND_SHIELD=['...KKKK...','..KLLLLK..','.KLLGGLLK.','KLLLMMMMLLK','KLMGMGGMLK.','KLLLMMMMLLK','.KLLGGLLK.','..KLLLLK..','...KKKK...'];
  const OPEN_HELMET=['....KKKKKK...','...KMMMMMMK..','..KMMGGGGMMK.','.KMMMMMMMMMMK','KMMMMM...MMMK','KMMMK.....MMK','.KMMK......K..','..KKKKKKKKK...'];
  const CLOSED_HELMET=['...KKKKKKKKK.','..KMMMMMMMMMK','.KMMGGGGGGMMK.','KMMMMMMMMMMMMK','KMMMKNNNNKMMMK','KMMMMMMMMMMMMK','.KMMMMMMMMMMK.','..KKKKKKKKKK...'];
  const HIGH_HELMET=['......KK......','.....KMMK.....','....KMGGMK....','...KMMMMMMK...','..KMMMMMMMMK..','.KMMMMMMMMMMK.','KMMMMM...MMMMK','KMMMK.....MMMK','.KMMK......K..','..KKKKKKKKK...'];
  const ATTIC_HELMET=['....KKKKKK....','...KMMMMMMK...','..KMMGGGGMMK..','.KMMMMMMMMMMK.','KMMMMM...MMMMK','.KMMMM...MMMK.','..KMMK....KMMK.','...KKKKKKKK....'];
  const SOFT_ARMOUR=['...KKKKKKK...','..KLLLLLLLK..','.KLLGGGGGLLK.','KLLLCCCCC LLLK'.replace(/ /g,''),'.KLLCCCLLLK..','..KLLLLLLLK...','...KKKKKKK....'];
  const THRACIAN_CHEST=['....KKKK....','...KMMGMK...','..KMMNNMMK..','.KMM....MMK.','KMM......MMK','..KMMMMMMK..'];
  const HOPLO_CHEST=['...KKKKKK...','..KMMGMMMK..','.KMMNNNNMMK.','KMMNNNNNNMMK','.KMMMMMMMMK..','..KMMMMMMK...'];
  const PROVOCATOR_CHEST=['...KKKKKKK...','..KMMMMMMMMK..','.KMMGGNNGGMMK.','KMMNNNNNNNNMMK','KMMNNNNNNNNMMK','.KMMGGNNGGMMK.','..KMMMMMMMMK..'];
  const LEATHER_CHEST=['...KKKKKKK...','..KLLLLLLLLK..','.KLLGLLLLGLLK.','KLLLLLLLLLLLK.','.KLLLCCCLLLK..','..KLLLLLLLK...','...KKKKKK....'];
  const RETIARIUS_MANICA=['..KKKK..','.KMMMMK.','KMMGGMMK','KMMNNMMK','KMMMMMMK','.KMMMMK.','.KLLLLK.','..KLLK..'];
  const DIMACHAERUS_WRAP=['...KKKK...','..KLLLLK..','.KLLGGLLK.','KLLLCCLLLK','.KLLGGLLK..','..KLLLLK...'];
  const SCISSOR_MANICA=['..KKKKKK..','.KMMMMMMK.','KMMGGNNMMK','KMMNNNNMMK','.KMMMMMMK.','.KLLLLLK..','..KLLLK...'];
  const BOXING_WRAP=['..KKKK..','.KLLLLK.','KLLGGLLK','KLLNNLLK','.KLLLLK.','..KLLK..'];
  const SCHOOL_PROTECTION=Object.freeze({
    murmillo:Object.freeze({chest:CHEST_ARMOUR,legs:true}),
    secutor:Object.freeze({chest:SCALE_ARMOUR,legs:true}),
    thraex:Object.freeze({chest:THRACIAN_CHEST,legs:true}),
    hoplomachus:Object.freeze({chest:HOPLO_CHEST,legs:true}),
    provocator:Object.freeze({chest:PROVOCATOR_CHEST,legs:true}),
    retiarius:Object.freeze({chest:null,arm:RETIARIUS_MANICA,legs:false}),
    dimachaerus:Object.freeze({chest:DIMACHAERUS_WRAP,legs:false}),
    bestiarius:Object.freeze({chest:LEATHER_CHEST,legs:true}),
    laquearius:Object.freeze({chest:SOFT_ARMOUR,legs:false}),
    scissor:Object.freeze({chest:SCALE_ARMOUR,arm:SCISSOR_MANICA,legs:true}),
    pugilist:Object.freeze({chest:null,arm:BOXING_WRAP,legs:false})
  });
  const hash=value=>{let h=2166136261;for(const ch of String(value))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;};
  const kitFor=id=>(base.KITS&&(base.KITS[id]||base.KITS.murmillo))||{cloth:'#8a3c48',shade:'#512738',light:'#c96e61',metal:'#b88e55',helmet:'crest',shield:'scutum',weapon:'gladius',build:'heavy'};
  const set=(grid,x,y,token)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H&&token&&token!=='.')grid[y][x]=token;};
  const blit=(grid,x,y,rows)=>{for(let row=0;row<rows.length;row+=1)for(let col=0;col<rows[row].length;col+=1){const token=rows[row][col];if(token!=='.')set(grid,x+col,y+row,token);}};
  const rasterLine=(grid,x0,y0,x1,y1,token)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;while(true){set(grid,x0,y0,token);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx;}if(e2<=dx){err+=dx;y0+=sy;}}};
  const lineRamp=(grid,x0,y0,x1,y1)=>{rasterLine(grid,x0,y0,x1,y1,'M');rasterLine(grid,x0-1,y0,x1-1,y1,'G');};
  function paletteFor(seed,kit,options){const skin=skins[hash(seed+'|skin')%skins.length],hair=hairTones[hash(seed+'|hair')%hairTones.length];const p={...TOKENS,C:kit.cloth||'#8a3c48',D:kit.shade||'#512738',H:kit.light||'#c96e61',M:kit.metal||'#b88e55',S:skin[2],T:skin[1],U:skin[0],R:hair,r:'#9d7147',P:'#6d777a',p:'#c1c8bd',B:'#79533b',b:'#bd8a53',A:'#e1d9c5'};if(options.rival){p.C=p.D;p.H=p.C;}return p;}
  const shieldRows=style=>{const v=String(style||'').toLowerCase();if(!v||v==='none'||v==='net'||v==='lasso')return null;if(v.includes('round')||v.includes('buckler'))return ROUND_SHIELD;if(v.includes('parmula')||v.includes('small')||v.includes('oval'))return PARMULA;return SCUTUM;};
  const helmetRows=(classId,style)=>{const v=String(style||'').toLowerCase();if(v.includes('none')||classId==='retiarius'||classId==='pugilist'||classId==='dimachaerus')return null;if(v.includes('closed')||classId==='secutor'||classId==='provocator'||classId==='scissor')return CLOSED_HELMET;if(v.includes('high')||classId==='thraex')return HIGH_HELMET;if(v.includes('attic')||classId==='hoplomachus')return ATTIC_HELMET;return OPEN_HELMET;};
  function drawWeapon(grid,x,y,weapon,phase,classId){
    const style=String(weapon||'gladius').toLowerCase(),directions=[[4,-11],[8,-4],[7,4]];let [dx,dy]=directions[Math.max(0,Math.min(2,phase))];dx=Math.min(dx,Math.max(0,30-x));
    if(classId==='retiarius'||style.includes('trident')){dx=Math.min(phase===1?8:6,Math.max(0,30-x));dy=phase===2?0:-13;rasterLine(grid,x,y,x+dx,y+dy,'l');lineRamp(grid,x,y,x+dx,y+dy);const tx=x+dx,ty=y+dy;rasterLine(grid,tx-2,ty+3,tx-1,ty-1,'M');rasterLine(grid,tx,ty+2,tx,ty-3,'G');rasterLine(grid,tx+2,ty+3,tx+2,ty-1,'M');set(grid,x-1,y+1,'L');return;}
    if(style.includes('spear')||style.includes('hasta')||style.includes('pilum')||style.includes('venabulum')){dx=Math.min(phase===1?9:7,Math.max(0,30-x));dy=phase===2?2:-15;rasterLine(grid,x,y,x+dx,y+dy,'l');rasterLine(grid,x+1,y,x+dx+1,y+dy,'J');rasterLine(grid,x+dx-1,y+dy+2,x+dx+1,y+dy-2,'M');set(grid,x+dx+1,y+dy-2,'G');set(grid,x-1,y,'L');return;}
    if(style.includes('axe')||style.includes('hatchet')){dx=Math.min(phase===1?8:6,Math.max(0,30-x));dy=phase===2?3:-10;rasterLine(grid,x,y,x+dx,y+dy,'l');rasterLine(grid,x+1,y,x+dx+1,y+dy,'J');blit(grid,x+dx-1,y+dy-2,['.MMMM.','MGGGGM','MMGGGM','.MMMM.']);return;}
    if(style.includes('bow')||style.includes('cranequin')||style.includes('crossbow')){const curve=phase===1?[[0,-11],[2,-9],[3,-6],[3,-3],[2,0],[0,3]]:[[0,-10],[2,-8],[3,-5],[3,-2],[2,1],[0,4]];curve.forEach(([cx,cy],i)=>set(grid,x+cx+3,y+cy,i%2?'J':'l'));rasterLine(grid,x+3,y-11,x+3,y+4,'N');rasterLine(grid,x+1,y-4,x+Math.min(10,30-x),y-4,'M');if(style.includes('crossbow')||style.includes('cranequin'))rasterLine(grid,x-1,y-1,x+Math.min(8,30-x),y-1,'M');else rasterLine(grid,x+3,y-4,x+Math.min(12,30-x),y-4,'G');return;}
    if(style.includes('lasso')||classId==='laquearius'){[[5,-13],[7,-14],[9,-12],[10,-9],[9,-6],[7,-4],[5,-4],[3,-6],[3,-9],[4,-12]].forEach(([px,py],i)=>set(grid,x+px,y+py,i%3?'J':'G'));rasterLine(grid,x,y,x+5,y-8,'l');rasterLine(grid,x+1,y,x+5,y-8,'J');return;}
    if(style.includes('scissor')||classId==='scissor'){[[0,0],[2,-2],[4,-4],[7,-5],[9,-4],[10,-2],[9,0],[7,1],[5,0],[4,-2]].forEach(([px,py],i)=>set(grid,x+px,y+py,i%3?'M':'G'));rasterLine(grid,x,y+1,x-2,y+4,'l');return;}
    if(style.includes('twin')||style.includes('dual')||classId==='dimachaerus'){rasterLine(grid,x,y,x+dx,y+dy,'M');rasterLine(grid,x-1,y,x+dx-1,y+dy,'G');rasterLine(grid,8,21,3+(phase===1?3:0),10,'M');rasterLine(grid,7,21,2+(phase===1?3:0),10,'G');return;}
    if(style.includes('cestus')||style.includes('gauntlet')||classId==='pugilist'){
      blit(grid,x-3,y-2,phase===1?['..KKKK..','.KMMGMMK','KMMGGMMK','.KMMMMK.','..KLLK..']:['..KKKK..','.KMMGMMK','KMMNNMMK','.KMMMMK.','..KLLK..']);
      set(grid,x+3,y-1,'G');set(grid,x+2,y-3,'M');return;
    }
    rasterLine(grid,x,y,x+dx,y+dy,'M');rasterLine(grid,x-1,y,x+dx-1,y+dy,'G');if(style.includes('sica')||style.includes('falcata')){set(grid,x+dx-1,y+dy-1,'M');set(grid,x+dx,y+dy-2,'G');set(grid,x+dx+1,y+dy-1,'M');}rasterLine(grid,x-2,y+1,x+1,y+1,'L');set(grid,x-2,y,'J');
  }
  function paintFrame(grid,options,frameIndex){
    const classId=options.classId||'murmillo',kit=kitFor(classId),seed=String(options.seed||classId)+'|'+classId;
    const loadout=base.resolveEquipmentAppearance?base.resolveEquipmentAppearance(options.gear||{},options.equipmentCatalog||{}):{};
    const pose=poseCompositions[frameIndex],palette=paletteFor(seed,kit,options);
    const civic=['citizen','merchant','doctor','servant','senator','magistrate','patrician','matron','vestal','slave','lanista'].includes(classId);
    const politician=['senator','magistrate','patrician','lanista'].includes(classId),heavy=kit.build==='heavy'||['guard','legionary','veteran'].includes(classId);
    const protection=SCHOOL_PROTECTION[classId]||Object.freeze({chest:heavy?CHEST_ARMOUR:null,legs:heavy});
    for(let x=7;x<=25;x+=1)set(grid,x,38,'Z');for(let x=10;x<=22;x+=1)set(grid,x,39,'Z');
    blit(grid,9+pose.backX+pose.bodyX,25+pose.backY+pose.bodyY,REAR_LEG);blit(grid,15+pose.frontX+pose.bodyX,24+pose.frontY+pose.bodyY,FRONT_LEG);
    blit(grid,8+pose.bodyX,12+pose.bodyY,TORSO);
    const equippedChest=loadout.chest?String(loadout.chest.style).toLowerCase():null;
    const chestLayer=equippedChest
      ? (equippedChest.includes('scale')||equippedChest.includes('mail')?SCALE_ARMOUR:
        equippedChest.includes('linen')||equippedChest.includes('leather')||equippedChest.includes('padded')?SOFT_ARMOUR:CHEST_ARMOUR)
      : protection.chest;
    if(!civic&&chestLayer)blit(grid,9+pose.bodyX,15+pose.bodyY,chestLayer);
    if(!civic&&protection.arm)blit(grid,17+pose.bodyX+pose.armX,16+pose.bodyY+pose.armY,protection.arm);
    if(loadout.legs||protection.legs)blit(grid,16+pose.frontX+pose.bodyX,32+pose.frontY+pose.bodyY,['..KMMMMK.','..KMGGMK.','..KMMMMK.']);
    for(let i=0;i<6;i+=1){const px=10+i*2+pose.bodyX,py=23+pose.bodyY;set(grid,px,py,'L');set(grid,px,py+1,'l');set(grid,px,py+2,'l');set(grid,px,py+3,i%2?'J':'L');}
    const shield=shieldRows(loadout.shield?loadout.shield.style:kit.shield);if(!civic&&shield)blit(grid,3+pose.shieldX+pose.bodyX,18+pose.shieldY+pose.bodyY,shield);
    blit(grid,7+pose.bodyX,18+pose.bodyY,['...KKK..','..KTTSSK.','..KTTSSK.','...KSSK..','....KK...']);
    if(civic||['retiarius','pugilist','dimachaerus'].includes(classId))blit(grid,12+pose.bodyX,3+pose.headY,HAIR);
    blit(grid,11+pose.bodyX,4+pose.headY,HEAD);set(grid,22+pose.bodyX,9+pose.headY,'U');set(grid,21+pose.bodyX,8+pose.headY,'K');set(grid,22+pose.bodyX,10+pose.headY,'S');
    if(politician)blit(grid,9+pose.bodyX,2+pose.headY,['..KKKKKKKK..','.KNNNNNNNNK.','KNNGGNNNNNNK.']);
    else if(civic)blit(grid,9+pose.bodyX,2+pose.headY,['...KKKKK....','..KNNNNNK...','.KNNNNNNNK..']);
    else{
      const helmetStyle=loadout.head?loadout.head.style:kit.helmet,helmet=helmetRows(classId,helmetStyle);
      if(helmet)blit(grid,9+pose.bodyX,(classId==='thraex'||String(helmetStyle).includes('high')?0:1)+pose.headY,helmet);
      if(['murmillo','thraex','hoplomachus','bestiarius','guard','legionary','veteran'].includes(classId)&&!String(helmetStyle||'').includes('none'))blit(grid,15+pose.bodyX,pose.headY,classId==='thraex'?['.....R.....','....RHR....','...RRHRR...','..RRRHRRR..']:['....R....','...RHR...','..RRHRR..']);
      if(classId==='samurai')blit(grid,8+pose.bodyX,4+pose.headY,['K..K......K','KKKK......KK']);
      if(classId==='norse_raider'){set(grid,12+pose.bodyX,2+pose.headY,'G');set(grid,11+pose.bodyX,1+pose.headY,'G');}
      if(classId==='retiarius')blit(grid,9+pose.bodyX,10+pose.headY,['K..K..K..','..K..K..K','K..K..K..']);
    }
    blit(grid,17+pose.bodyX+pose.armX,18+pose.bodyY+pose.armY,ARM);
    const handX=19+pose.bodyX+pose.armX,handY=22+pose.bodyY+pose.armY;set(grid,handX,handY,'U');set(grid,handX+1,handY,'S');
    if(!civic)drawWeapon(grid,handX+1,handY,loadout.weapon?loadout.weapon.style:kit.weapon,pose.weaponPhase,classId);
    if(!civic&&loadout.offhandWeapon&&classId!=='dimachaerus')drawWeapon(grid,8+pose.bodyX,22+pose.bodyY,loadout.offhandWeapon.style,pose.weaponPhase,'offhand');
    else if(classId==='doctor'){rasterLine(grid,handX,handY,handX+5,handY-8,'N');set(grid,handX+5,handY-8,'G');}
    if(loadout.shoulders)blit(grid,17+pose.bodyX,17+pose.bodyY,['..KKKKK.','.KMMGMMK','KMMNNMMK','.KMMMMK.']);
    if(loadout.chest&&String(loadout.chest.style).includes('mail'))for(let y=17;y<=22;y+=2)for(let x=12;x<=20;x+=2)set(grid,x+pose.bodyX,y+pose.bodyY,'G');
    if(loadout.waist)for(let x=11;x<=21;x+=2)set(grid,x+pose.bodyX,24+pose.bodyY,'G');
    if(loadout.weaponLevel)for(let i=0;i<Math.min(3,loadout.weaponLevel);i+=1)set(grid,25+i,34,'G');
    if(loadout.armorLevel)for(let i=0;i<Math.min(3,loadout.armorLevel);i+=1){set(grid,12+i*3,16,'G');set(grid,13+i*3,17,'G');}
    if(options.wounded){set(grid,16+pose.bodyX,19+pose.bodyY,'X');set(grid,17+pose.bodyX,20+pose.bodyY,'X');set(grid,18+pose.bodyX,21+pose.bodyY,'X');}
    return palette;
  }
  function canvasFor(width,height){const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');context.imageSmoothingEnabled=false;return {canvas,context};}
  function rasterFrame(context,grid,palette,frameIndex){const xOffset=frameIndex*W;for(let y=0;y<H;y+=1)for(let x=0;x<W;x+=1){const token=grid[y][x];if(token==='.')continue;const color=palette[token]||TOKENS[token]||null;if(color){context.fillStyle=color;context.fillRect(xOffset+x,y,1,1);}}}
  const makeGrid=()=>Array.from({length:H},()=>Array(W).fill('.')),originalRender=base.render;
  function render(options={}){if(typeof document==='undefined')return typeof originalRender==='function'?originalRender(options):'';const pose=poseClips[options.pose]?options.pose:'idle',frame=poseClips[pose].start;const key=JSON.stringify(['pixel-32x40-v2',options.classId,options.seed,options.rival,options.wounded,options.gear||{},options.equipmentCatalog||{},pose]);const cache=render.cache||(render.cache=new Map());if(cache.has(key))return cache.get(key);const {canvas,context}=canvasFor(W,H),grid=makeGrid(),palette=paintFrame(grid,options,frame);rasterFrame(context,grid,palette,0);const url=canvas.toDataURL('image/png');if(cache.size>1200)cache.clear();cache.set(key,url);return url;}
  function renderSheet(options={}){if(typeof document==='undefined')return render(options);const key=JSON.stringify(['pixel-sheet-24-v2',options.classId,options.seed,options.rival,options.wounded,options.gear||{},options.equipmentCatalog||{}]);const cache=renderSheet.cache||(renderSheet.cache=new Map());if(cache.has(key))return cache.get(key);const {canvas,context}=canvasFor(W*FRAME_COUNT,H);for(let frame=0;frame<FRAME_COUNT;frame+=1){const grid=makeGrid(),palette=paintFrame(grid,options,frame);rasterFrame(context,grid,palette,frame);}const url=canvas.toDataURL('image/png');if(cache.size>400)cache.clear();cache.set(key,url);return url;}
  function gallery(count=1500){const total=Math.max(1,Math.min(1500,Math.floor(Number(count)||1500)));return Array.from({length:total},(_,index)=>{const [classId,category]=roles[index%roles.length],variant=Math.floor(index/roles.length),seed='gallery-'+String(index+1).padStart(4,'0')+'-'+variant;return Object.freeze({id:'bl-sprite-'+String(index+1).padStart(4,'0'),index:index+1,classId,category,seed,appearanceKey:hash(seed+'|'+classId).toString(16)});});}
  const RASTER_ART=Object.freeze({resolution:Object.freeze({width:W,height:H}),frameCount:FRAME_COUNT,clipCount:poseNames.length,framesPerClip:3,animationFormat:'24-frame-integer-pose-atlas-v2',renderMethod:'hand-authored-pixel-layers',schoolEquipment:true,subpixelTransforms:false,vectorCharacterPaths:false});
  window.LudusSprites=Object.freeze({...base,render,renderSideProfile:render,renderSheet,gallery,galleryCount:1500,poseFrameCount:3,poseCompositionCount:FRAME_COUNT,poseNames,poseClips,poseCompositions,animationFormat:'24-frame-integer-pose-atlas-v2',rasterArt:RASTER_ART,artDirection:'hand-authored-32x40-roman-pixel-art'});
})();