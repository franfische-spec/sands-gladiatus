'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),World=require('../game-world.js'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
test('one campaign turn represents seven internal days',()=>assert.equal(World.DAYS_PER_WEEK,7));
test('four seasons have thirteen weeks each and the campaign year has 52 weeks',()=>{assert.equal(World.WEEKS_PER_SEASON,13);assert.equal(World.WEEKS_PER_YEAR,52);assert.equal(World.DAYS_PER_YEAR,364);});
test('season transitions occur exactly at weekly boundaries',()=>{
 const cases=[[1,1,'spring',1],[92,14,'summer',1],[183,27,'autumn',1],[274,40,'winter',1],[365,1,'spring',2]];
 for(const [day,week,season,year] of cases){const d=World.campaignDate(day);assert.deepEqual([d.weekOfYear,d.season,d.year],[week,season,year]);assert.equal(d.dayOfWeek,1);}
});
test('calendar weekday stays within seven and week number increases monotonically',()=>{for(let day=1;day<=World.DAYS_PER_YEAR*3;day++){const d=World.campaignDate(day);assert.ok(d.dayOfWeek>=1&&d.dayOfWeek<=7);assert.equal(d.week,Math.floor((day-1)/7)+1);}});
test('weekly weather is deterministic and uses season-compatible conditions',()=>{for(let w=1;w<=52;w++){const s=Math.floor((w-1)/13);assert.deepEqual(World.weatherForWeek(w,s),World.weatherForWeek(w,s));}const winter=new Set(Array.from({length:13},(_,i)=>World.weatherForWeek(40+i,3).id));for(const id of winter)assert.ok(['snow','frost','rain','clear'].includes(id));});
test('player advances by week while seven days are simulated internally',()=>{const g=fs.readFileSync(path.join(root,'game.js'),'utf8'),h=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(g,/function advanceWeek\(\)/);assert.match(g,/offset < 7/);assert.match(g,/simulateCampaignDay\(plannedAgenda\[offset\]\)/);assert.match(g,/normalizeWeeklyAgenda\(state\.weeklyAgenda\)/);assert.match(g,/state\.weeklyAgenda = Array\(7\)\.fill\('none'\)/);assert.match(g,/advance-week/);assert.match(h,/id="advance-week"/);assert.doesNotMatch(h,/ADVANCE DAY/);});
test('a visitor remains available for one complete player-facing week',()=>{const g=fs.readFileSync(path.join(root,'game.js'),'utf8');assert.match(g,/expiresDay: state\.day \+ 13/);assert.match(g,/expiresDay: Math\.max\(saved\.day \+ 7/);});
