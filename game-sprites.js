/* Blood & Laurel — deterministic pixel-art fighter portraits and battle sprites.
 * Art direction adapted from the supplied visual-overhaul archive; each fighter
 * receives a stable appearance derived from their identity and fighting school.
 */
const LudusSprites = (() => {
  const W = 84, H = 88, cache = new Map();
  const KITS = {
    murmillo:{cloth:'#8a2a35',metal:'#c4924a',helmet:'crest',shield:'scutum',weapon:'gladius'},
    secutor:{cloth:'#2b4362',metal:'#959fa2',helmet:'closed',shield:'scutum',weapon:'gladius'},
    thraex:{cloth:'#5c2340',metal:'#c4924a',helmet:'crest',shield:'parmula',weapon:'sica'},
    hoplomachus:{cloth:'#435233',metal:'#c4924a',helmet:'crest',shield:'round',weapon:'spear'},
    provocator:{cloth:'#4e2b2b',metal:'#959fa2',helmet:'closed',shield:'scutum',weapon:'gladius'},
    retiarius:{cloth:'#1f5a60',metal:'#959fa2',helmet:'none',shield:'net',weapon:'trident'},
    dimachaerus:{cloth:'#3a2850',metal:'#c4924a',helmet:'none',shield:'none',weapon:'dual'},
    bestiarius:{cloth:'#45502f',metal:'#c4924a',helmet:'none',shield:'none',weapon:'spear'},
    laquearius:{cloth:'#6e4a2c',metal:'#c4924a',helmet:'none',shield:'lasso',weapon:'sica'},
    scissor:{cloth:'#323f45',metal:'#959fa2',helmet:'closed',shield:'none',weapon:'crescent'},
    samurai:{cloth:'#2c2c44',metal:'#c4924a',helmet:'kabuto',shield:'none',weapon:'katana'},
    norse_raider:{cloth:'#5a4430',metal:'#959fa2',helmet:'nasal',shield:'round',weapon:'axe'},
    sagittarius:{cloth:'#45502f',metal:'#c4924a',helmet:'none',shield:'none',weapon:'bow'},
    ballistarius:{cloth:'#435233',metal:'#959fa2',helmet:'nasal',shield:'none',weapon:'crossbow'}
  };
  const skins=['#e0ad86','#c99266','#a8744e','#8a5c3d','#f0c49c'];
  const hairs=['#1c1410','#3a2416','#5c3418','#8a5a2b','#b48a4a','#6d6560'];
  const hash=(s)=>{let h=2166136261;for(let i=0;i<String(s).length;i++)h=Math.imul(h^String(s).charCodeAt(i),16777619);return h>>>0;};
  function paint(opts={}) {
    const kit=KITS[opts.classId]||KITS.murmillo, seed=hash((opts.seed||opts.classId||'fighter')+'|'+opts.classId);
    const rand=(n)=>{const x=Math.sin(seed+n*127.1)*43758.5453;return x-Math.floor(x);};
    const skin=skins[Math.floor(rand(1)*skins.length)], hair=hairs[Math.floor(rand(2)*hairs.length)];
    const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
    const c=canvas.getContext('2d'); c.imageSmoothingEnabled=false;
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const px=(x,y,color,w=1,h=1)=>rect(x,y,w,h,color);
    const line=(x1,y1,x2,y2,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='square';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
    const ellipse=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
    // Shadow, legs, sandals and bronze greaves.
    ellipse(43,83,25,3,'#160e0b88');
    line(34,57,29,77,'#5d3825',7); line(51,57,58,77,'#5d3825',7);
    line(34,62,30,76,kit.metal,5); line(51,62,57,76,kit.metal,5);
    line(27,78,35,78,'#d1b27b',3); line(55,78,63,78,'#d1b27b',3);
    // Body, tunic, leather belt and armor.
    rect(27,31,31,31,kit.cloth); rect(24,37,7,20,skin); rect(55,37,7,20,skin);
    rect(29,32,27,22,'#17110e'); rect(31,33,23,20,kit.metal); rect(33,35,19,16,'#75634f');
    rect(35,36,15,2,'#ead4a1'); rect(35,42,15,2,'#4a4036'); rect(35,48,15,2,'#ead4a1');
    rect(27,53,32,4,'#39271c'); rect(38,54,9,3,'#d5b36e');
    // Head and hair.
    ellipse(42,22,10,12,skin); rect(33,13,18,6,hair); rect(33,18,3,8,hair);
    px(39,22,'#1a1110',2,1); px(46,22,'#1a1110',2,1); px(43,27,'#8c4e3c',2,1);
    if(rand(4)>.5){rect(35,28,14,3,hair);px(40,30,hair,5,2);}
    // School-specific helmet silhouette.
    if(kit.helmet!=='none'){
      rect(31,11,22,5,kit.metal); rect(33,8,18,6,kit.metal); rect(35,5,14,4,kit.metal);
      rect(32,15,21,3,'#4d4a43'); rect(37,17,13,2,'#16120f');
      if(kit.helmet==='crest'){rect(39,1,6,8,'#a43d32');rect(41,0,3,6,'#e2a45a');}
      if(kit.helmet==='kabuto'){rect(29,10,27,3,'#29243b');rect(39,1,3,9,'#d3ad5b');rect(46,2,3,7,'#d3ad5b');}
      if(kit.helmet==='nasal') rect(41,15,3,10,kit.metal);
    } else { rect(33,12,18,3,hair); }
    // Arms, wraps and class-specific shield/weapon silhouettes.
    line(29,37,17,52,skin,6); line(56,37,67,48,skin,6);
    line(27,40,17,52,kit.metal,3);
    if(kit.shield==='scutum'){rect(8,39,12,27,'#68462d');rect(10,41,8,23,kit.cloth);rect(12,48,4,5,kit.metal);line(9,40,19,40,'#d5b36d',2);}
    if(kit.shield==='parmula'){ellipse(15,52,7,9,'#8c643b');ellipse(15,52,4,6,kit.cloth);}
    if(kit.shield==='round'){ellipse(15,52,8,9,kit.metal);ellipse(15,52,5,6,'#665038');ellipse(15,52,2,2,'#e1c17b');}
    if(kit.shield==='net'){line(9,42,22,62,'#d7c18b',1);line(22,42,9,62,'#d7c18b',1);line(8,52,23,52,'#d7c18b',1);}
    if(kit.shield==='lasso'){ellipse(15,47,7,8,'transparent');c.strokeStyle='#d7c18b';c.lineWidth=2;c.beginPath();c.arc(15,47,7,0,Math.PI*2);c.stroke();}
    const weaponColor=kit.weapon==='axe'?'#aab2b1':'#d8ddd5';
    if(kit.weapon==='spear'||kit.weapon==='trident'){line(65,57,76,7,'#8b633a',2);line(76,7,73,14,weaponColor,2);if(kit.weapon==='trident'){line(76,7,79,14,weaponColor,1);line(76,7,76,15,weaponColor,1);}}
    else if(kit.weapon==='axe'){line(65,58,76,14,'#8b633a',3);rect(71,11,10,8,weaponColor);}
    else if(kit.weapon==='bow'){c.strokeStyle='#c99a5c';c.lineWidth=2;c.beginPath();c.arc(68,38,14,-1.2,1.2);c.stroke();line(72,25,72,51,'#e4d1a4',1);line(68,38,82,34,weaponColor,1);}
    else if(kit.weapon==='crossbow'){line(65,55,77,24,'#8b633a',3);line(68,38,82,34,weaponColor,3);line(75,29,83,39,weaponColor,2);rect(71,36,5,3,'#d0a56b');}
    else {line(65,57,77,22,'#8b633a',3);line(77,22,81,8,weaponColor,3);line(63,55,69,58,'#d8bd7b',2);}
    if(kit.weapon==='dual'){line(18,52,5,28,'#8b633a',2);line(5,28,2,17,weaponColor,2);}
    if(kit.weapon==='crescent'){c.strokeStyle=weaponColor;c.lineWidth=3;c.beginPath();c.arc(69,37,8,-1.2,1.2);c.stroke();}
    if(opts.wounded){line(31,42,38,48,'#a92f35',2);px(37,48,'#c94c48',2,2);}
    if(opts.rival){c.fillStyle='#180f18aa';c.fillRect(0,0,W,H);}
    return canvas;
  }
  function render(opts={}) {
    if(typeof document==='undefined') return '';
    const key=JSON.stringify([opts.classId,opts.seed,opts.rival,opts.wounded,opts.portrait,opts.gear||{}]);
    if(cache.has(key)) return cache.get(key);
    let canvas=paint(opts);
    if(opts.portrait){const crop=document.createElement('canvas');crop.width=32;crop.height=32;const c=crop.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(canvas,25,4,34,34,0,0,32,32);canvas=crop;}
    const url=canvas.toDataURL('image/png'); if(cache.size>350) cache.clear(); cache.set(key,url); return url;
  }
  return Object.freeze({render,KITS,size:{width:W,height:H}});
})();
if(typeof module!=='undefined'&&module.exports) module.exports=LudusSprites;
if(typeof window!=='undefined') window.LudusSprites=LudusSprites;
