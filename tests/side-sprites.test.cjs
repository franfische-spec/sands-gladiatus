'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../game-side-sprites.js'),'utf8');
const classNames=['murmillo','secutor','thraex','hoplomachus','provocator','retiarius','dimachaerus','bestiarius','laquearius','scissor'];
const cloth=['#9a3448','#355b78','#884264','#617b4c','#a34d43','#328b88','#66518e','#74874d','#b4774e','#60727b'];
const kits=Object.fromEntries(classNames.map((id,index)=>[id,{
  build:['heavy','heavy','lean','lean','heavy','lean','lean','heavy','lean','heavy'][index],
  cloth:cloth[index],shade:'#392b35',light:'#d16b68',metal:'#b88e55',
  helmet:index===5||index===6?'none':'crest',shield:index===5||index===6||index===9?'none':'scutum',
  weapon:['gladius','gladius','sica','spear','gladius','trident','twinBlades','venabulum','sica','scissorBlade'][index]
}]));
const canvases=[];
const document={createElement(name){
  assert.equal(name,'canvas');const calls=[];
  const canvas={width:0,height:0,calls,
    getContext(){return {imageSmoothingEnabled:true,fillStyle:'#000',fillRect(x,y,w,h){calls.push([x,y,w,h,this.fillStyle]);}};},
    toDataURL(){return 'mock:image/'+this.width+'x'+this.height+'/'+calls.length+'/'+calls.flat().join(',');}
  };
  canvases.push(canvas);return canvas;
}};
const base={
  KITS:kits,render(){return 'legacy-fallback';},
  resolveEquipmentAppearance(gear={}){
    const resolve=slot=>gear[slot]?{id:gear[slot],style:String(gear[slot]),rarity:'common'}:null;
    return {weapon:resolve('weapon'),offhandWeapon:resolve('offhandWeapon'),head:resolve('head'),chest:resolve('chest'),
      shoulders:resolve('shoulders'),waist:resolve('waist'),legs:resolve('legs'),shield:resolve('shield'),
      weaponLevel:gear.weaponLevel||0,armorLevel:gear.armorLevel||0};
  }
};
const window={LudusSprites:base};
vm.runInNewContext(source,{window,document,Object,Array,Math,String,Number,JSON});
const sprites=window.LudusSprites;

test('renderer publishes a native 32×40 raster and 24 integer-pose compositions',()=>{
  assert.equal(typeof sprites.render,'function');assert.equal(typeof sprites.renderSheet,'function');
  assert.equal(sprites.rasterArt.resolution.width,32);assert.equal(sprites.rasterArt.resolution.height,40);
  assert.equal(sprites.poseCompositionCount,24);assert.equal(sprites.poseFrameCount,3);
  assert.equal(sprites.animationFormat,'24-frame-integer-pose-atlas-v2');
  assert.deepEqual(Array.from(sprites.poseNames),['idle','attack','feint','technique','guard','hit','dodge','fall']);
  assert.equal(sprites.rasterArt.subpixelTransforms,false);assert.equal(sprites.rasterArt.vectorCharacterPaths,false);
  for(const pose of sprites.poseCompositions)for(const value of Object.values(pose))assert.equal(Number.isInteger(value),true);
});

test('ten gladiator schools produce deterministic but visually distinct outputs',()=>{
  const first=classNames.map(classId=>sprites.render({classId,seed:'school-test'}));
  assert.equal(new Set(first).size,10);
  assert.deepEqual(first,classNames.map(classId=>sprites.render({classId,seed:'school-test'})));
});

test('master combat sheet contains exactly 24 discrete 32×40 frames',()=>{
  const sheet=sprites.renderSheet({classId:'murmillo',seed:'strip-test'}),canvas=canvases.at(-1);
  assert.equal(canvas.width,32*24);assert.equal(canvas.height,40);
  assert.equal(sheet,sprites.renderSheet({classId:'murmillo',seed:'strip-test',pose:'attack'}));
  assert.equal(sprites.poseClips.attack.start,3);assert.equal(sprites.poseClips.attack.end,5);
  assert.equal(sprites.poseClips.fall.start,21);assert.equal(sprites.poseClips.fall.end,23);
});

test('fighter artwork is painted as individual raster pixels rather than vector paths',()=>{
  sprites.renderSheet({classId:'thraex',seed:'pixel-audit'});const canvas=canvases.at(-1);
  assert.ok(canvas.calls.length>1000);
  assert.ok(canvas.calls.every(call=>call[2]===1&&call[3]===1));
});

test('school weapons, shields and equipped armor alter the final raster',()=>{
  const plain=sprites.render({classId:'murmillo',seed:'gear-test'});
  const custom=sprites.render({classId:'murmillo',seed:'gear-test',gear:{weapon:'barbed-trident',shield:'round-shield',head:'closed-helmet',chest:'scale-mail',legs:'bronze-greaves'}});
  assert.notEqual(plain,custom);
  assert.notEqual(sprites.render({classId:'retiarius',seed:'gear-test'}),sprites.render({classId:'dimachaerus',seed:'gear-test'}));
});

test('1,500-entry gallery remains stable and covers all character groups',()=>{
  const a=sprites.gallery(),b=sprites.gallery();
  assert.equal(a.length,1500);
  assert.equal(new Set(a.map(x=>x.id)).size,1500);
  assert.equal(new Set(a.map(x=>x.seed)).size,1500);
  for(const group of ['gladiator','civilian','soldier','politician'])assert.ok(a.some(item=>item.category===group));
  assert.deepEqual(a.map(x=>x.id),b.map(x=>x.id));
  assert.ok(Object.isFrozen(a[0]));
});


test('off-hand weapons, cestus gloves and armor reinforcement affect their pixel layers',()=>{
  const empty=sprites.render({classId:'murmillo',seed:'secondary-gear'});
  const offhand=sprites.render({classId:'murmillo',seed:'secondary-gear',gear:{offhandWeapon:'parrying-dagger'}});
  const reinforced=sprites.render({classId:'murmillo',seed:'secondary-gear',gear:{armorLevel:3}});
  const gloves=sprites.render({classId:'pugilist',seed:'secondary-gear'});
  assert.notEqual(empty,offhand);
  assert.notEqual(empty,reinforced);
  assert.notEqual(empty,gloves);
});


test('Roman schools have dedicated armor profiles, greave rules and arm protection maps',()=>{
  assert.match(source,/const SCHOOL_PROTECTION=Object\.freeze/);
  for(const school of ['murmillo','secutor','thraex','hoplomachus','provocator','retiarius','dimachaerus','bestiarius','laquearius','scissor']){
    assert.ok(source.includes(school+':Object.freeze'), 'missing protection profile '+school);
  }
  assert.match(source,/retiarius:Object\.freeze\(\{chest:null,arm:RETIARIUS_MANICA,legs:false\}\)/);
  assert.match(source,/scissor:Object\.freeze\(\{chest:SCALE_ARMOUR,arm:SCISSOR_MANICA,legs:true\}\)/);
});
