/* Seven-day campaign turns with seasons aligned to full weeks,
 * plus deterministic weekly weather and its bounded tactical consequences (P6). */
(function(root){
'use strict';
const DAYS_PER_WEEK=7,WEEKS_PER_SEASON=13,WEEKS_PER_YEAR=52,DAYS_PER_YEAR=364;
const SEASONS=Object.freeze([
 Object.freeze({id:'spring',label:'SPRING',latin:'VER',mood:'Fresh grass between the sand pits; the yard smells of rain and oil.'}),
 Object.freeze({id:'summer',label:'SUMMER',latin:'AESTAS',mood:'Long white afternoons; awnings flap over the seats and the sand burns.'}),
 Object.freeze({id:'autumn',label:'AUTUMN',latin:'AUTUMNUS',mood:'Vine leaves rust on the walls; the games of the harvest draw restless crowds.'}),
 Object.freeze({id:'winter',label:'WINTER',latin:'HIEMS',mood:'Braziers burn in the barracks; breath steams in the cold training yard.'})
]);

/* Armour weight shapes how weather lands on a school. Heavy schools fight planted
 * and suffer in heat; light schools rely on footing and suffer in mud and cold. */
const HEAVY_SCHOOLS=Object.freeze(['murmillo','secutor','hoplomachus','provocator','scissor','norse_raider']);
const LIGHT_SCHOOLS=Object.freeze(['retiarius','laquearius','sagittarius','pugilist','dimachaerus']);

/* Weather acts through smooth, symmetric chances rather than flat stat cuts:
 * integer stat deltas swing the damage formulas too sharply. Every value is a
 * probability so it reads as a percentage chip and audits cleanly.
 * slip: chance an attack lands off-balance for half damage (both sides)
 * evasion: shift to a gladiator's evasion chance
 * ranged: chance a bow/crossbow shot drifts for half damage. */
const WEATHER=Object.freeze({
 clear:Object.freeze({id:'clear',short:'Clear',label:'CLEAR SKIES',icon:'☼',severity:0,
  summary:'Dry, even sand. No weather modifiers.',
  combat:Object.freeze({}),ranged:Object.freeze({bow:0,crossbow:0}),
  week:Object.freeze({training:1,recovery:0,mitigatedBy:null}),
  arena:'The sand is raked smooth and the crowd is loud.'}),
 rain:Object.freeze({id:'rain',short:'Rain',label:'RAIN OVER THE CITY',icon:'☂',severity:1,
  summary:'Wet grips on both sides; bowstrings slacken.',
  combat:Object.freeze({all:Object.freeze({slip:0.06}),enemy:Object.freeze({slip:0.06}),beast:Object.freeze({slip:0.06})}),
  ranged:Object.freeze({bow:0.12,crossbow:0}),
  week:Object.freeze({training:0.95,recovery:0,mitigatedBy:null}),
  arena:'Rain hisses on the sand; blades slip and the stands thin out.'}),
 mud:Object.freeze({id:'mud',short:'Mud',label:'WATERLOGGED SAND',icon:'≋',severity:2,
  summary:'The sand turns to mud. Quick footwork fails; heavy fighters stand their ground.',
  combat:Object.freeze({all:Object.freeze({slip:0.07,evasion:-0.02}),heavy:Object.freeze({slip:0.03,evasion:0}),light:Object.freeze({slip:0.09,evasion:-0.04}),enemy:Object.freeze({slip:0.1}),beast:Object.freeze({slip:0.12})}),
  ranged:Object.freeze({bow:0,crossbow:0}),
  week:Object.freeze({training:0.9,recovery:0,mitigatedBy:null}),
  arena:'Churned mud sucks at every step; falls are common and brutal.'}),
 wind:Object.freeze({id:'wind',short:'Wind',label:'GUSTING WIND',icon:'〰',severity:1,
  summary:'Dust in the eyes. Arrows drift; close fighters barely notice.',
  combat:Object.freeze({all:Object.freeze({evasion:-0.01})}),
  ranged:Object.freeze({bow:0.22,crossbow:0.08}),
  week:Object.freeze({training:1,recovery:0,mitigatedBy:null}),
  arena:'The velarium cracks overhead and sand whips across the arena.'}),
 heat:Object.freeze({id:'heat',short:'Heat',label:'SUMMER HEAT',icon:'☀',severity:2,
  summary:'Exhausting heat. Heavy armour falters first; light fighters keep their pace.',
  combat:Object.freeze({all:Object.freeze({slip:0.03}),heavy:Object.freeze({slip:0.07}),light:Object.freeze({slip:0,evasion:0.02}),enemy:Object.freeze({slip:0.08,armoredOnly:true}),beast:Object.freeze({slip:0.05})}),
  ranged:Object.freeze({bow:0,crossbow:0}),
  week:Object.freeze({training:0.95,recovery:-1,mitigatedBy:'medicus'}),
  arena:'Heat shimmers off the sand; bronze helmets become ovens.'}),
 snow:Object.freeze({id:'snow',short:'Snow',label:'SNOWFALL',icon:'❄',severity:2,
  summary:'Cold, slippery and hard to see. Lightly armoured fighters feel it most.',
  combat:Object.freeze({all:Object.freeze({slip:0.07,evasion:-0.02}),light:Object.freeze({slip:0.09,evasion:-0.03}),enemy:Object.freeze({slip:0.09}),beast:Object.freeze({slip:0.09})}),
  ranged:Object.freeze({bow:0.1,crossbow:0}),
  week:Object.freeze({training:0.9,recovery:-1,mitigatedBy:'baths'}),
  arena:'Snow settles on the sand; blood shows black and every breath steams.'}),
 frost:Object.freeze({id:'frost',short:'Frost',label:'MORNING FROST',icon:'✱',severity:1,
  summary:'Stiff joints until the sun climbs. Reactions are slower on both sides.',
  combat:Object.freeze({all:Object.freeze({slip:0.04,evasion:-0.02}),enemy:Object.freeze({slip:0.06}),beast:Object.freeze({slip:0.06})}),
  ranged:Object.freeze({bow:0,crossbow:0}),
  week:Object.freeze({training:0.95,recovery:-1,mitigatedBy:'baths'}),
  arena:'Frost glitters on the barriers and the first exchanges are cautious.'})
});

/* Arena climates: warm southern venues never see snow; marsh venues flood. */
const ARENA_CLIMATES=Object.freeze({
 rome:'temperate',capua:'temperate',pompeii:'temperate',nemausus:'temperate',tarraco:'temperate',pergamum:'temperate',
 ravenna:'marsh',carthage:'arid',alexandria:'arid',antioch:'arid'
});
function clampInt(value,min,max,fallback){
 const n=Math.floor(Number(value));
 return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
}
function campaignDate(day=1){
 const absoluteDay=Math.max(1,Math.floor(Number(day)||1));
 const dayOfYear=((absoluteDay-1)%DAYS_PER_YEAR)+1;
 const weekOfYear=Math.floor((dayOfYear-1)/DAYS_PER_WEEK)+1;
 const weekOfSeason=((weekOfYear-1)%WEEKS_PER_SEASON)+1;
 const seasonIndex=Math.floor((weekOfYear-1)/WEEKS_PER_SEASON);
 const season=SEASONS[seasonIndex];
 return Object.freeze({
  absoluteDay,year:Math.floor((absoluteDay-1)/DAYS_PER_YEAR)+1,
  dayOfYear,dayOfWeek:((absoluteDay-1)%DAYS_PER_WEEK)+1,
  week:Math.floor((absoluteDay-1)/DAYS_PER_WEEK)+1,weekOfYear,weekOfSeason,
  seasonIndex,season:season.id,seasonLabel:season.label,seasonLatin:season.latin,
  weeksPerSeason:WEEKS_PER_SEASON,weeksPerYear:WEEKS_PER_YEAR
 });
}

/* Raw sky for a week before ground conditions are derived. Year changes the
 * deterministic pattern so long campaigns do not repeat an identical year. */
function baseWeatherId(weekOfYear,seasonIndex,year){
 const week=clampInt(weekOfYear,1,WEEKS_PER_YEAR,1);
 const season=clampInt(seasonIndex,0,3,0);
 const y=clampInt(year,1,100000,1);
 let h=(Math.imul(y,0x9e3779b1)^Math.imul(week,0x85ebca6b)^Math.imul(season+1,0xc2b2ae35))>>>0;
 h=Math.imul(h^(h>>>16),0x7feb352d)>>>0;
 h=Math.imul(h^(h>>>15),0x846ca68b)>>>0;
 h=(h^(h>>>16))>>>0;
 const roll=h%100;
 if(season===3)return roll<24?'snow':roll<52?'frost':roll<70?'rain':'clear';
 if(season===1)return roll<12?'rain':roll<32?'wind':roll<62?'heat':'clear';
 if(season===2)return roll<36?'rain':roll<58?'wind':'clear';
 return roll<34?'rain':roll<50?'wind':'clear';
}

/* Mud is a ground state, not a sky: a second consecutive wet week in spring or
 * autumn waterlogs the sand. Winter ground freezes instead. */
function weatherForWeek(weekOfYear=1,seasonIndex=0,year=1){
 const week=clampInt(weekOfYear,1,WEEKS_PER_YEAR,1);
 const season=clampInt(seasonIndex,0,3,0);
 let id=baseWeatherId(week,season,year);
 if(id==='rain'&&(season===0||season===2)&&week>1){
  const previousSeason=Math.floor((week-2)/WEEKS_PER_SEASON);
  if(baseWeatherId(week-1,previousSeason,year)==='rain')id='mud';
 }
 return WEATHER[id];
}
function weatherForDay(day=1){
 const d=campaignDate(day);
 return weatherForWeek(d.weekOfYear,d.seasonIndex,d.year);
}
function arenaClimate(regionId){return ARENA_CLIMATES[regionId]||'temperate';}

/* The ludus weather travels with the week, but each arena's climate bends it. */
function weatherForArena(baseWeather,regionId='rome',seasonIndex=0){
 const base=typeof baseWeather==='string'?(WEATHER[baseWeather]||WEATHER.clear):(baseWeather&&WEATHER[baseWeather.id])||WEATHER.clear;
 const climate=arenaClimate(regionId),season=clampInt(seasonIndex,0,3,0);
 let id=base.id;
 if(climate==='arid'){
  if(id==='snow'||id==='mud')id='rain';
  else if(id==='frost')id='clear';
  else if(season===1&&(id==='clear'||id==='rain'))id='heat';
 }else if(climate==='marsh'){
  if(id==='rain'&&season!==3)id='mud';
 }
 return WEATHER[id];
}
function schoolWeight(classId){
 if(HEAVY_SCHOOLS.includes(classId))return 'heavy';
 if(LIGHT_SCHOOLS.includes(classId))return 'light';
 return 'medium';
}
const MAX_SLIP=0.2,MAX_EVASION_SHIFT=0.1,MAX_RANGED_DRIFT=0.3;
function resolveWeather(weather){
 return typeof weather==='string'?(WEATHER[weather]||WEATHER.clear):(weather&&WEATHER[weather.id])||WEATHER.clear;
}

/* Chance modifiers for one combatant. Gladiators (anything with classId) use
 * school weight; generic opponents use the enemy/beast rows. */
function combatModifiers(weather,combatant={}){
 const w=resolveWeather(weather),rules=w.combat||{};
 let row={};
 if(combatant&&combatant.classId){
  const weight=schoolWeight(combatant.classId);
  row={...(rules.all||{}),...((weight==='heavy'&&rules.heavy)||{}),...((weight==='light'&&rules.light)||{})};
 }else if(combatant&&combatant.beast){
  row={...(rules.beast||{})};
 }else if(rules.enemy){
  const armored=Number(combatant&&combatant.defense)>=4;
  if(!rules.enemy.armoredOnly||armored)row={...rules.enemy};
 }
 return Object.freeze({
  slip:Math.max(0,Math.min(MAX_SLIP,Number(row.slip)||0)),
  evasion:Math.max(-MAX_EVASION_SHIFT,Math.min(MAX_EVASION_SHIFT,Number(row.evasion)||0))
 });
}
function rangedModifier(weather,weaponType){
 const w=resolveWeather(weather);
 return Math.max(0,Math.min(MAX_RANGED_DRIFT,Number((w.ranged||{})[weaponType])||0));
}

/* Returns a weather-tagged copy for one bout; never mutates persistent state. */
function applyWeatherToCombatant(combatant,weather){
 if(!combatant||typeof combatant!=='object')return combatant;
 const w=resolveWeather(weather);
 const mods=combatModifiers(w,combatant);
 return {...combatant,weatherId:w.id,weatherSlip:mods.slip,weatherEvasion:mods.evasion,
  weatherRanged:{bow:rangedModifier(w,'bow'),crossbow:rangedModifier(w,'crossbow')}};
}

/* Weekly training/recovery consequences, with a facility that cancels the
 * recovery penalty (baths against cold, medicus against heat). */
function weeklyConditions(weather,upgrades={}){
 const w=resolveWeather(weather);
 const rules=w.week||{training:1,recovery:0,mitigatedBy:null};
 const mitigated=Boolean(rules.mitigatedBy&&Number(upgrades&&upgrades[rules.mitigatedBy])>0);
 return Object.freeze({
  training:Math.max(0.85,Math.min(1.05,Number(rules.training)||1)),
  recovery:mitigated?0:Math.max(-2,Math.min(0,Number(rules.recovery)||0)),
  mitigatedBy:rules.mitigatedBy||null,mitigated
 });
}
const GROUP_LABEL=Object.freeze({all:'all gladiators',heavy:'heavy armour',light:'light schools',enemy:'arena opponents',beast:'beasts'});
const pct=(v)=>Math.round(Math.abs(v)*100)+'%';

/* Human-readable effect chips for briefings, ordered and stable for tests. */
function describeWeather(weather){
 const w=resolveWeather(weather),chips=[];
 for(const group of ['all','heavy','light','enemy','beast']){
  const row=(w.combat||{})[group];
  if(!row)continue;
  const who=GROUP_LABEL[group]+(group==='enemy'&&row.armoredOnly?' (armoured)':'');
  if(typeof row.slip==='number')chips.push(row.slip>0
   ?{group,kind:'slip',value:row.slip,text:who+': '+pct(row.slip)+' of blows slip for half damage',tone:'bane'}
   :{group,kind:'slip',value:0,text:who+': keep their footing',tone:'boon'});
  if(typeof row.evasion==='number'&&row.evasion)chips.push({group,kind:'evasion',value:row.evasion,text:who+': evasion '+(row.evasion>0?'+':'−')+pct(row.evasion),tone:row.evasion>0?'boon':'bane'});
 }
 if(w.ranged&&w.ranged.bow)chips.push({group:'ranged',kind:'bow',value:w.ranged.bow,text:'Bows: '+pct(w.ranged.bow)+' of shots drift for half damage',tone:'bane'});
 if(w.ranged&&w.ranged.crossbow)chips.push({group:'ranged',kind:'crossbow',value:w.ranged.crossbow,text:'Crossbows: '+pct(w.ranged.crossbow)+' of bolts drift for half damage',tone:'bane'});
 const wk=w.week||{};
 if(wk.training&&wk.training<1)chips.push({group:'week',kind:'training',value:wk.training,text:'Training yield −'+pct(1-wk.training)+' this week',tone:'bane'});
 if(wk.recovery)chips.push({group:'week',kind:'recovery',value:wk.recovery,text:'Daily recovery −'+Math.abs(wk.recovery)+' HP'+(wk.mitigatedBy?' (negated by '+(wk.mitigatedBy==='baths'?'the Thermae':'Medicus quarters')+')':''),tone:'bane'});
 return chips;
}
function forecast(day=1,weeks=4){
 const out=[],start=Math.max(1,Math.floor(Number(day)||1));
 for(let i=0;i<clampInt(weeks,1,13,4);i++){
  const d=campaignDate(start+i*DAYS_PER_WEEK);
  out.push(Object.freeze({weekOfYear:d.weekOfYear,year:d.year,season:d.season,weather:weatherForWeek(d.weekOfYear,d.seasonIndex,d.year)}));
 }
 return out;
}
const api=Object.freeze({
 DAYS_PER_WEEK,WEEKS_PER_SEASON,WEEKS_PER_YEAR,DAYS_PER_YEAR,SEASONS,WEATHER,
 HEAVY_SCHOOLS,LIGHT_SCHOOLS,ARENA_CLIMATES,MAX_SLIP,MAX_EVASION_SHIFT,MAX_RANGED_DRIFT,
 campaignDate,weatherForWeek,weatherForDay,weatherForArena,arenaClimate,schoolWeight,
 combatModifiers,applyWeatherToCombatant,rangedModifier,weeklyConditions,describeWeather,forecast
});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.LudusWorld=api;
})(typeof window!=='undefined'?window:globalThis);
