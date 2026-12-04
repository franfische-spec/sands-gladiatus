/* Original procedural soundscape for Blood & Laurel.
 * No third-party music files, network requests, or external audio services.
 * Audio is created only after the player enables it from Options.
 */
(function(root){
'use strict';

const SEASONAL_AUDIO=Object.freeze({
 spring:Object.freeze({root:220,intervals:Object.freeze([0,3,7,10]),scale:Object.freeze([0,3,5,7,10,12,15]),pattern:Object.freeze([0,2,4,3,1,4,2,5]),filter:1150}),
 summer:Object.freeze({root:196,intervals:Object.freeze([0,4,7,11]),scale:Object.freeze([0,2,4,7,9,12,14]),pattern:Object.freeze([0,2,4,6,3,5,2,4]),filter:1450}),
 autumn:Object.freeze({root:174.61,intervals:Object.freeze([0,3,7,10]),scale:Object.freeze([0,2,3,7,10,12,14]),pattern:Object.freeze([0,3,4,2,5,3,1,4]),filter:980}),
 winter:Object.freeze({root:164.81,intervals:Object.freeze([0,3,7,10]),scale:Object.freeze([0,3,5,7,10,12,15]),pattern:Object.freeze([0,4,2,5,1,3,4,2]),filter:760})
});
const VALID_SEASONS=Object.freeze(Object.keys(SEASONAL_AUDIO));
const VALID_VIEWS=Object.freeze(['estate','roster','training','arena','rivals','management','market','skills','judgment','options']);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(value))?Number(value):min));
const validSeason=(season)=>VALID_SEASONS.includes(season)?season:'spring';

function normalizeAudioSettings(settings={}){
 const source=settings&&typeof settings==='object'?settings:{};
 return Object.freeze({
  enabled:source.audioEnabled===true,
  volume:clamp(Number(source.audioVolume??35),0,100)/100
 });
}

function teamHealth(records){
 if(!Array.isArray(records)||!records.length)return null;
 const active=records.filter((item)=>item&&!item.fallen&&Number(item.maxHp)>0&&Number(item.hp)>0);
 const max=active.reduce((sum,item)=>sum+Math.max(1,Number(item.maxHp)||1),0);
 const hp=active.reduce((sum,item)=>sum+clamp(Number(item.hp)||0,0,Number(item.maxHp)||1),0);
 return max>0?clamp(hp/max,0,1):0;
}

/* This function is pure so scene/intensity transitions can be tested without
 * an AudioContext. It intentionally consumes only presentation-safe summaries. */
function resolveMusicState(context={}){
 const source=context&&typeof context==='object'?context:{};
 const season=validSeason(source.season);
 const view=VALID_VIEWS.includes(source.view)?source.view:'estate';
 const run=source.run&&typeof source.run==='object'?source.run:null;
 if(!run||view!=='arena'){
  if(view==='arena'&&source.result&&typeof source.result.won==='boolean'){
   const scene=source.result.won?'victory':'defeat';
   return Object.freeze({scene,season,intensity:source.result.won?0.34:0.14,advantage:source.result.won?1:0,phase:'result'});
  }
  return Object.freeze({scene:view==='arena'?'arena-prep':'management',season,intensity:view==='arena'?0.12:0.04,advantage:0,phase:'idle'});
 }
 const phase=['combat','between','death'].includes(run.phase)?run.phase:'combat';
 if(phase==='between')return Object.freeze({scene:'victory',season,intensity:0.34,advantage:1,phase});
 if(phase==='death')return Object.freeze({scene:'defeat',season,intensity:0.14,advantage:0,phase});

 const players=teamHealth(source.players||[]);
 const enemies=teamHealth(source.enemies||[]);
 const playerHealth=players===null?clamp(source.playerHealth??1,0,1):players;
 const enemyHealth=enemies===null?clamp(source.enemyHealth??1,0,1):enemies;
 const injured=clamp(source.injuredRatio??0,0,1);
 const boss=Boolean(source.boss);
 const round=clamp(Number(run.round)||1,1,100);
 const threat=clamp((1-playerHealth)*0.68+injured*0.16+(boss?0.08:0)+Math.min(0.08,(round-1)*0.008),0,1);
 const advantage=clamp((1-enemyHealth)*0.72+playerHealth*0.18,0,1);
 const intensity=clamp(0.16+threat*0.62+(boss?0.08:0)+Math.max(0,advantage-0.55)*0.12,0.12,0.94);
 return Object.freeze({scene:'combat',season,intensity,advantage,phase,playerHealth,enemyHealth});
}

function createAudioController(host=root){
 const globalHost=host||{};
 const AudioCtor=globalHost.AudioContext||globalHost.webkitAudioContext||null;
 const schedule=typeof globalHost.setTimeout==='function'?globalHost.setTimeout.bind(globalHost):setTimeout;
 const cancel=typeof globalHost.clearTimeout==='function'?globalHost.clearTimeout.bind(globalHost):clearTimeout;
 let audio=null,master=null,ambientBus=null,combatBus=null,graph=null;
 let enabled=false,volume=0.35,lastState=null,lastScene=null,lastSeason=null;
 let melodyTimer=null,beatTimer=null,suspendTimer=null,melodyIndex=0,beatIndex=0;
 let lastError=null;

 function currentTime(){return audio?audio.currentTime:0;}
 function setParam(parameter,value,timeConstant=0.45){
  if(!parameter)return;
  const target=Number.isFinite(value)?value:0;
  try{
   if(typeof parameter.setTargetAtTime==='function')parameter.setTargetAtTime(target,currentTime(),timeConstant);
   else parameter.value=target;
  }catch(_){parameter.value=target;}
 }
 function rampParam(parameter,value,duration=0.8){
  if(!parameter)return;
  const target=Math.max(0,Number(value)||0),now=currentTime();
  try{
   parameter.cancelScheduledValues(now);
   parameter.setValueAtTime(Math.max(0.0001,Number(parameter.value)||0.0001),now);
   parameter.linearRampToValueAtTime(target,now+duration);
  }catch(_){parameter.value=target;}
 }
 function makeNoiseBuffer(){
  const length=Math.max(1,Math.floor(audio.sampleRate*2));
  const buffer=audio.createBuffer(1,length,audio.sampleRate);
  const data=buffer.getChannelData(0);
  let seed=0x6d2b79f5;
  for(let i=0;i<length;i++){
   seed=(Math.imul(seed^seed>>>15,1|seed)*0x45d9f3b)>>>0;
   data[i]=((seed>>>0)/4294967295)*2-1;
  }
  return buffer;
 }
 function createGraph(){
  master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
  ambientBus=audio.createGain();ambientBus.gain.value=1;ambientBus.connect(master);
  combatBus=audio.createGain();combatBus.gain.value=0;combatBus.connect(master);
  const ambienceFilter=audio.createBiquadFilter();ambienceFilter.type='lowpass';ambienceFilter.frequency.value=900;ambienceFilter.Q.value=0.35;ambienceFilter.connect(ambientBus);
  const padVoices=[];
  for(let i=0;i<4;i++){
   const oscillator=audio.createOscillator();oscillator.type=i===1?'triangle':'sine';
   const voiceGain=audio.createGain();voiceGain.gain.value=[0.007,0.0045,0.0035,0.0025][i];
   oscillator.connect(voiceGain);voiceGain.connect(ambienceFilter);oscillator.start();
   padVoices.push({oscillator,voiceGain});
  }
  const sub=audio.createOscillator();sub.type='sine';sub.frequency.value=55;
  const subGain=audio.createGain();subGain.gain.value=0.008;sub.connect(subGain);subGain.connect(ambientBus);sub.start();
  const noise=audio.createBufferSource();noise.buffer=makeNoiseBuffer();noise.loop=true;
  const noiseFilter=audio.createBiquadFilter();noiseFilter.type='lowpass';noiseFilter.frequency.value=1650;
  const noiseGain=audio.createGain();noiseGain.gain.value=0.0028;
  noise.connect(noiseFilter);noiseFilter.connect(noiseGain);noiseGain.connect(ambientBus);noise.start();

  const wobble=audio.createOscillator();wobble.type='sine';wobble.frequency.value=0.075;
  const wobbleAmount=audio.createGain();wobbleAmount.gain.value=2.8;wobble.connect(wobbleAmount);
  padVoices.forEach((voice)=>wobbleAmount.connect(voice.oscillator.detune));wobble.start();

  const combatFilter=audio.createBiquadFilter();combatFilter.type='lowpass';combatFilter.frequency.value=260;combatFilter.Q.value=0.7;combatFilter.connect(combatBus);
  const combatOscillators=[];
  for(const spec of [{frequency:43.65,type:'sine',gain:0.018},{frequency:65.41,type:'triangle',gain:0.009},{frequency:87.31,type:'sine',gain:0.006}]){
   const oscillator=audio.createOscillator();oscillator.type=spec.type;oscillator.frequency.value=spec.frequency;
   const voiceGain=audio.createGain();voiceGain.gain.value=spec.gain;
   oscillator.connect(voiceGain);voiceGain.connect(combatFilter);oscillator.start();
   combatOscillators.push({oscillator,voiceGain});
  }
  const pulseGain=audio.createGain();pulseGain.gain.value=0;pulseGain.connect(combatBus);
  const pulseOscillator=audio.createOscillator();pulseOscillator.type='sine';pulseOscillator.frequency.value=48;pulseOscillator.connect(pulseGain);pulseOscillator.start();
  graph={ambienceFilter,padVoices,sub,subGain,noise,noiseGain,combatFilter,combatOscillators,pulseGain,pulseOscillator};
  setSeason('spring');
 }
 function ensureGraph(){
  if(graph)return true;
  if(!AudioCtor){lastError='Web Audio is not supported by this browser.';return false;}
  try{
   audio=new AudioCtor({latencyHint:'interactive'});
   createGraph();
   lastError=null;
   return true;
  }catch(error){
   lastError=error&&error.message?String(error.message):'Audio could not be initialized.';
   audio=null;graph=null;master=null;ambientBus=null;combatBus=null;
   return false;
  }
 }
 function setSeason(season){
  if(!graph||!audio)return;
  const profile=SEASONAL_AUDIO[validSeason(season)];
  const now=currentTime();
  const frequencies=profile.intervals.map((interval)=>profile.root*Math.pow(2,interval/12));
  graph.padVoices.forEach((voice,index)=>{
   voice.oscillator.frequency.setTargetAtTime(frequencies[index],now,2.4);
  });
  graph.ambienceFilter.frequency.setTargetAtTime(profile.filter,now,2.8);
  graph.sub.frequency.setTargetAtTime(profile.root/4,now,2.4);
  graph.combatOscillators[0].oscillator.frequency.setTargetAtTime(profile.root/4,now,0.9);
  graph.combatOscillators[1].oscillator.frequency.setTargetAtTime(profile.root/3,now,0.9);
  graph.combatOscillators[2].oscillator.frequency.setTargetAtTime(profile.root/2,now,0.9);
  lastSeason=validSeason(season);
 }
 function playNote(frequency,when=currentTime(),duration=1.25,amount=0.016,wave='sine'){
  if(!audio||!graph||!enabled)return;
  try{
   const oscillator=audio.createOscillator(),filter=audio.createBiquadFilter(),envelope=audio.createGain();
   oscillator.type=wave;oscillator.frequency.setValueAtTime(Math.max(30,frequency),when);
   filter.type='lowpass';filter.frequency.setValueAtTime(1750,when);filter.Q.value=0.45;
   envelope.gain.setValueAtTime(0.0001,when);
   envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002,amount),when+0.055);
   envelope.gain.exponentialRampToValueAtTime(0.0001,when+duration);
   oscillator.connect(filter);filter.connect(envelope);envelope.connect(ambientBus);
   oscillator.start(when);oscillator.stop(when+duration+0.04);
  }catch(_){}
 }
 function playCue(kind){
  if(!audio||!enabled)return;
  const profile=SEASONAL_AUDIO[lastSeason||'spring'];
  const now=currentTime()+0.025;
  if(kind==='victory'){
   [0,4,7,12].forEach((step,index)=>playNote(profile.root*Math.pow(2,profile.scale[step]/12),now+index*0.13,1.6,0.018,'sine'));
  }else if(kind==='defeat'){
   [0,3,6].forEach((step,index)=>playNote(profile.root*0.5*Math.pow(2,step/12),now+index*0.18,2.2,0.021,'triangle'));
  }else if(kind==='combat'){
   [0,7].forEach((step,index)=>playNote(profile.root*0.5*Math.pow(2,step/12),now+index*0.24,0.8,0.009,'triangle'));
  }
 }
 function scheduleMelody(){
  melodyTimer=null;
  if(!enabled||!audio||audio.state!=='running')return;
  const profile=SEASONAL_AUDIO[lastSeason||'spring'];
  const degree=profile.pattern[melodyIndex%profile.pattern.length];
  const note=profile.scale[degree%profile.scale.length];
  const octave=(melodyIndex%5===4)?2:1;
  const scene=lastState&&lastState.scene;
  const reduction=scene==='combat'?0.42:scene==='victory'?0.7:scene==='defeat'?0.28:1;
  playNote(profile.root*octave*Math.pow(2,note/12),currentTime()+0.035,scene==='combat'?0.85:1.55,0.014*reduction,melodyIndex%3===0?'triangle':'sine');
  melodyIndex+=1;
  melodyTimer=schedule(scheduleMelody,scene==='combat'?2350:3450);
 }
 function kick(when){
  if(!audio||!enabled)return;
  try{
   const oscillator=audio.createOscillator(),gain=audio.createGain();
   oscillator.type='sine';oscillator.frequency.setValueAtTime(74,when);oscillator.frequency.exponentialRampToValueAtTime(38,when+0.16);
   gain.gain.setValueAtTime(0.0001,when);gain.gain.exponentialRampToValueAtTime(0.035,when+0.012);gain.gain.exponentialRampToValueAtTime(0.0001,when+0.2);
   oscillator.connect(gain);gain.connect(combatBus);oscillator.start(when);oscillator.stop(when+0.22);
  }catch(_){}
 }
 function tick(when,amount=0.009){
  if(!audio||!enabled||!graph)return;
  try{
   const oscillator=audio.createOscillator(),gain=audio.createGain();
   oscillator.type='triangle';oscillator.frequency.setValueAtTime(1700,when);
   gain.gain.setValueAtTime(0.0001,when);gain.gain.exponentialRampToValueAtTime(amount,when+0.004);gain.gain.exponentialRampToValueAtTime(0.0001,when+0.055);
   oscillator.connect(gain);gain.connect(combatBus);oscillator.start(when);oscillator.stop(when+0.06);
  }catch(_){}
 }
 function scheduleBeat(){
  beatTimer=null;
  if(!enabled||!audio||audio.state!=='running')return;
  if(lastState&&lastState.scene==='combat'){
   const when=currentTime()+0.025;
   if(beatIndex%4===0)kick(when);
   else if(beatIndex%2===0)tick(when,0.005+lastState.intensity*0.006);
   if(lastState.intensity>0.58&&beatIndex%4===2)kick(when+0.16);
   beatIndex+=1;
  }
  beatTimer=schedule(scheduleBeat,610);
 }
 function startSchedulers(){
  if(!enabled||!audio||audio.state!=='running')return;
  if(melodyTimer===null)melodyTimer=schedule(scheduleMelody,850);
  if(beatTimer===null)beatTimer=schedule(scheduleBeat,380);
 }
 function stopSchedulers(){
  if(melodyTimer!==null)cancel(melodyTimer);
  if(beatTimer!==null)cancel(beatTimer);
  melodyTimer=null;beatTimer=null;
 }
 function applyState(state){
  if(!graph||!audio||!state)return;
  lastState=state;
  if(state.season!==lastSeason)setSeason(state.season);
  let ambient=1,combat=0;
  if(state.scene==='arena-prep'){ambient=0.9;combat=0.035;}
  else if(state.scene==='combat'){ambient=0.48;combat=0.48+state.intensity*0.42;}
  else if(state.scene==='victory'){ambient=0.73;combat=0.16;}
  else if(state.scene==='defeat'){ambient=0.3;combat=0.12;}
  setParam(ambientBus.gain,ambient,0.8);
  setParam(combatBus.gain,combat,0.85);
  if(graph.pulseGain)setParam(graph.pulseGain.gain,state.scene==='combat'?state.intensity*0.012:0,0.7);
  if(lastScene!==state.scene){
   if(state.scene==='victory')playCue('victory');
   else if(state.scene==='defeat')playCue('defeat');
   else if(state.scene==='combat')playCue('combat');
   lastScene=state.scene;
  }
 }
 function setEnabled(value,context={},settings={}){
  const normalized=normalizeAudioSettings({...settings,audioEnabled:value});
  enabled=Boolean(value);
  volume=normalized.volume;
  if(!enabled){
   stopSchedulers();
   if(master)rampParam(master.gain,0,0.35);
   if(suspendTimer!==null)cancel(suspendTimer);
   if(audio&&audio.state==='running'){
    suspendTimer=schedule(()=>{suspendTimer=null;if(audio&&enabled===false)audio.suspend().catch(()=>{});},390);
   }
   return Object.freeze({ok:true,enabled:false,error:null});
  }
  if(!ensureGraph()){enabled=false;return Object.freeze({ok:false,enabled:false,error:lastError});}
  if(suspendTimer!==null){cancel(suspendTimer);suspendTimer=null;}
  rampParam(master.gain,volume,0.7);
  applyState(resolveMusicState(context));
  try{
   const resumed=audio.resume();
   if(resumed&&typeof resumed.then==='function')resumed.then(()=>{if(enabled){rampParam(master.gain,volume,0.7);startSchedulers();}}).catch((error)=>{lastError=error&&error.message?String(error.message):'Audio playback was blocked.';});
   else startSchedulers();
  }catch(error){lastError=error&&error.message?String(error.message):'Audio playback was blocked.';}
  return Object.freeze({ok:true,enabled:true,error:null});
 }
 function setVolume(value){
  volume=clamp(value,0,100)/100;
  if(master&&enabled)rampParam(master.gain,volume,0.18);
  return volume;
 }
 function update(context={},settings={}){
  const normalized=normalizeAudioSettings(settings);
  if(!normalized.enabled){
   if(enabled)setEnabled(false,context,settings);
   return lastState;
  }
  volume=normalized.volume;
  if(master&&enabled)rampParam(master.gain,volume,0.5);
  if(enabled&&graph)applyState(resolveMusicState(context));
  return lastState;
 }
 function suspend(){
  if(audio&&enabled&&audio.state==='running'){stopSchedulers();audio.suspend().catch(()=>{});}
 }
 function resume(context={},settings={}){
  if(!enabled||!audio)return false;
  applyState(resolveMusicState(context));
  audio.resume().then(()=>startSchedulers()).catch((error)=>{lastError=error&&error.message?String(error.message):'Audio playback was blocked.';});
  return true;
 }
 function status(){
  return Object.freeze({enabled,volume:Math.round(volume*100),supported:Boolean(AudioCtor),running:Boolean(audio&&audio.state==='running'),scene:lastState&&lastState.scene||'off',error:lastError});
 }
 function destroy(){
  enabled=false;stopSchedulers();
  if(suspendTimer!==null)cancel(suspendTimer);
  suspendTimer=null;
  if(audio&&audio.state!=='closed')audio.close().catch(()=>{});
  audio=null;graph=null;master=null;ambientBus=null;combatBus=null;lastState=null;lastScene=null;lastSeason=null;
 }
 return Object.freeze({setEnabled,setVolume,update,suspend,resume,status,destroy});
}

const api=Object.freeze({SEASONAL_AUDIO,normalizeAudioSettings,resolveMusicState,createAudioController});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.LudusAudio=api;
})(typeof window!=='undefined'?window:globalThis);
