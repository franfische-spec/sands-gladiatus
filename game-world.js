/* Seven-day campaign turns with seasons aligned to full weeks. */
(function(root){
'use strict';
const DAYS_PER_WEEK=7,WEEKS_PER_SEASON=13,WEEKS_PER_YEAR=52,DAYS_PER_YEAR=364;
const SEASONS=Object.freeze([
 Object.freeze({id:'spring',label:'SPRING',latin:'VER'}),
 Object.freeze({id:'summer',label:'SUMMER',latin:'AESTAS'}),
 Object.freeze({id:'autumn',label:'AUTUMN',latin:'AUTUMNUS'}),
 Object.freeze({id:'winter',label:'WINTER',latin:'HIEMS'})
]);
const WEATHER=Object.freeze({
 clear:Object.freeze({id:'clear',label:'CLEAR SKIES',icon:'☼'}),
 rain:Object.freeze({id:'rain',label:'RAIN OVER THE CITY',icon:'☂'}),
 wind:Object.freeze({id:'wind',label:'GUSTING WIND',icon:'〰'}),
 heat:Object.freeze({id:'heat',label:'SUMMER HEAT',icon:'☼'}),
 snow:Object.freeze({id:'snow',label:'SNOWFALL',icon:'❄'}),
 frost:Object.freeze({id:'frost',label:'MORNING FROST',icon:'❄'})
});
function campaignDate(day=1){
 const absoluteDay=Math.max(1,Math.floor(Number(day)||1));
 const dayOfYear=((absoluteDay-1)%DAYS_PER_YEAR)+1;
 const weekOfYear=Math.floor((dayOfYear-1)/DAYS_PER_WEEK)+1;
 const weekOfSeason=Math.floor((weekOfYear-1)/WEEKS_PER_SEASON)+1;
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
function weatherForWeek(weekOfYear=1,seasonIndex=0){
 const week=Math.max(1,Math.floor(Number(weekOfYear)||1)),season=Math.max(0,Math.min(3,Math.floor(Number(seasonIndex)||0)));
 const roll=(week*37+Math.floor(week/3)*19+season*23)%100;
 let id='clear';
 if(season===3)id=roll<24?'snow':roll<58?'frost':roll<76?'rain':'clear';
 else if(season===1)id=roll<14?'rain':roll<42?'wind':roll<70?'heat':'clear';
 else if(season===2)id=roll<28?'rain':roll<55?'wind':'clear';
 else id=roll<22?'rain':roll<40?'wind':'clear';
 return WEATHER[id];
}
const api=Object.freeze({DAYS_PER_WEEK,WEEKS_PER_SEASON,WEEKS_PER_YEAR,DAYS_PER_YEAR,SEASONS,WEATHER,campaignDate,weatherForWeek});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.LudusWorld=api;
})(typeof window!=='undefined'?window:globalThis);
