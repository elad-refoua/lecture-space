
window.JourneySound=(() => {
 'use strict';
 const J=window.JOURNEY,KIT=window.JourneyKit,REG=window.JOURNEY_REGISTRY,V=KIT.T.Vector3;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const now=()=>performance.now()/1000;
 let ctx=null,mix=null,grains=null,muted=false,dead=false,failures=0,first=true,closedAt=0,quietSince=0,lastTick=now();
 const state={worlds:{},wind:.5,presence:1,duck:1,open:0,master:1,pass:0,agents:null,record:false,why:'waiting for a first press'};
 function when(owner,key,fn){
  if(owner[key]!==undefined){fn(owner[key]);return}
  let value;Object.defineProperty(owner,key,{configurable:true,enumerable:true,get:()=>value,set(v){value=v;Object.defineProperty(owner,key,{configurable:true,enumerable:true,writable:true,value:v});try{fn(v)}catch(e){fail(e)}}})
 }
 const bodies=new WeakMap();
 const spy=(module,then)=>{const make=module.create;module.create=function(...a){const o=make.apply(this,a);try{if(o?.group){bodies.set(o.group,o);then?.(o)}}catch(e){fail(e)}return o}};
 function entries(map,fn){for(const [k,v] of map)if(v)fn(v,k);const put=map.set;map.set=function(k,v){if(v)try{fn(v,k)}catch(e){fail(e)}return put.call(this,k,v)}}
 const look=window.JourneyLookdev||(window.JourneyLookdev={});
 when(look,'figure',f=>spy(f,walker));
 when(look,'objects',all=>{for(const kind of ['globe','record','phone','agents'])when(all,kind,o=>spy(o,made=>listen(made,kind)))});
 let windTime=0;
 entries(J.worlds,w=>{const update=w.raw.update;w.raw.update=(dt,t,...more)=>{windTime=t;return update(dt,t,...more)}});
 const gust=t=>clamp(.52+.30*Math.sin(t*.37)+.20*Math.sin(t*.83+1.3)+.08*Math.sin(t*2.1),.12,1);
 const GROUND={garden:'stone',wonders:'earth',booth:'wood',workshop:'floor',meeting:'wood',library:'floor',practice:'floor'};
 function groundAt(x,z){
  const hub=J.worlds.get(REG.hub),R=Math.hypot(x,z),gate=hub?.raw.ring?.gates||REG.worlds[REG.hub].place.radius;
  if(R<=gate+.2)return GROUND[REG.hub]||'stone';
  let best=null,off=9;
  for(const w of J.worlds.values()){if(w.hub)continue;const a=Math.atan2(x,-z)-w.cfg.place.angle*Math.PI/180,d=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(d<off){off=d;best=w}}
  if(!best)return 'stone';
  if(!best.raw.door){const m=best.matrix.elements;if(Math.hypot(x-m[12],z-m[14])>best.cfg.place.radius+.3)return 'stone'}
  return GROUND[best.id]||'earth'
 }
 const ear=new V();
 function walker(f){
  const update=f.update;let air=[false,false],walked=false;
  f.update=function(...a){
   const out=update.apply(this,a);
   if(mix&&state.open&&state.duck>.05)try{
    const s=f.state,walk=s.mode==='walk';
    if(f.group.visible)s.feet.forEach((foot,i)=>{if(air[i]&&!foot.air&&(walk||walked))footfall(foot)});
    air=s.feet.map(x=>x.air);walked=walk
   }catch(e){fail(e)}
   return out
  }
 }
 function footfall(p){
  if(window.JourneyHall?.quiet)return;
  ear.set(p.x,p.y,p.z).applyMatrix4(J.cam.matrixWorldInverse);const near=ear.length();
  if(near<16)mix.step({ground:groundAt(p.x,p.z),near,at:clamp(ear.x/Math.max(1.5,near))})
 }
 const said={record:{playing:false,at:0,down:false},agents:{day:0,to:0,done:false,seed:false},phone:{ring:false}};
 const LANGUAGES=['he','xx','ar','en','fr','es','fa','de','it','pt','uk','tr','hi','el'],PASSING=/^(speak|level|word|words|line|role|horizon)$/;
 function listen(o,id){const cue=o.cue;o.cue=function(name,value){if(!PASSING.test(name))try{heard(id,name,value)}catch(e){fail(e)}return cue.call(this,name,value)}}
 const inner=o=>{let found=bodies.get(o.raw.root);o.raw.root.children.forEach(c=>found||=bodies.get(c));return found};
 entries(J.objects,o=>{if(inner(o))return;const cue=o.raw.cue;o.raw.cue=(name,data)=>{try{heard(o.id,name,data)}catch(e){fail(e)}return cue(name,data)}});
 const staged=()=>J.plans().get(current()?.uid)?.content;
 function heard(id,name,value){
  const on=mix&&state.open&&present(id);
  if(id==='globe'){
   const code=value?.code??value?.value??value;
   if(name==='turn'||name==='language'&&code==='he'){if(on&&value?.ring!==false)mix.voice('turn',{},soon())}
   else if(name==='language'&&on)mix.voice('arc',{note:Math.max(0,LANGUAGES.indexOf(code))},soon())
  }else if(id==='record'){
   const s=said.record;
   if(name==='play'&&!s.playing){s.playing=true;s.at=now();
    if(on&&staged()==='world'){s.down=true;mix.voice('needle',{},soon())}}
   if(/^(stop|calm|reset)$/.test(name)){if(s.down&&on)mix.voice('lift',{},soon());s.playing=s.down=false}
  }else if(id==='phone'){
   if(name==='ring')said.phone.ring=true;else if(/^(answer|hangup|reset|calm|stop)$/.test(name))said.phone.ring=false;
   if(name==='hangup'&&on)mix.voice('hangup',{},soon())
  }else if(id==='agents'){
   const s=said.agents;
   if(name==='seed')Object.assign(s,{to:0,done:false,seed:true});
   else if(name==='gather'||name==='work')Object.assign(s,{to:8,done:false,seed:false});
   else if(name==='day'||name==='clock')Object.assign(s,{to:clamp(+(value?.value??value)||0,0,8),done:false,seed:false});
   else if(name==='done'||name==='settle'||name==='whole')Object.assign(s,{to:8,done:true,seed:false});
   else if(name==='reset'||name==='calm'||name==='stop')Object.assign(s,{to:0,done:false})
  }
 }
 function present(id){
  if(!S.d||!S.show)return false;const item=current(),p=item&&J.plans().get(item.uid);
  if(p?.object!==id)return false;const q=J.inspect();return !/map|tour/.test(q.mode)&&(q.mode!=='ride'||q.progress>=.55)
 }
 const body=id=>{const o=[...J.objects.values()].find(o=>o?.id===id);return o&&inner(o)?.state};
 function voices(dt,mode){
  const a=said.agents;a.day=a.day<a.to?Math.min(a.to,a.day+dt*.34):Math.max(a.to,a.day-dt*5);
  if(present('agents')){
   const live=mode==='idle'||!motionOK()?null:body('agents'),day=live?live.day:a.day;
   state.agents={day,working:a.to?1:a.seed?0:.22,done:live?live.done:a.done&&a.day>7.9?1:0,level:mode==='idle'?.55:1}
  }else state.agents=state.agents&&{...state.agents,level:0};
  const r=said.record;if(!present('record'))r.playing=r.down=false;
  if(r.playing&&!r.down){const live=mode==='idle'?null:body('record');if(live?live.arm>.985:now()-r.at>1.9){r.down=true;if(state.open)mix.voice('needle',{},soon())}}
  state.record=r.down
 }
 const mute_=new WeakMap();
 function sounding(m){
  if(m.paused||m.ended||m.muted||m.volume<.01){mute_.delete(m);return false}
  if(m.tagName!=='VIDEO')return true;
  let since=mute_.get(m);if(since===undefined)mute_.set(m,since=now());
  return !(m.webkitAudioDecodedByteCount===0&&now()-since>.9&&m.readyState>2)
 }
 let bound=null,quick=()=>{};
 function slidePage(){
  let doc=null;try{doc=frame.contentDocument}catch{}
  if(doc&&doc!==bound&&doc.body){
   bound=doc;for(const e of ['play','playing','pause','ended','volumechange'])doc.addEventListener(e,()=>quick(),true);
   doc.addEventListener('keydown',key,true)
  }
  return doc
 }
 function slideSound(mode){
  const own=J.mode==='rest'&&current()&&J.plans().get(current().uid)?.object;
  if(own)for(const o of J.objects.values())if(o?.id===own&&o.raw?.voice?.now?.speaking)return 1;
  if([...document.querySelectorAll('#custom video,#custom audio,#listen,#filmBoard video,#freeFilm video')].some(sounding))return 2;
  const doc=slidePage();
  if(doc){
   if([...doc.querySelectorAll('audio,video')].some(sounding))return 2;
   let ring=false;try{ring=!!frame.contentWindow.K?.sfx?.ringing()}catch{}
   return ring?1:0
  }
  if(mode!=='ride'&&window.JourneySoundSlides?.includes(current()?.id))return 2;
  return said.phone.ring&&present('phone')?1:0
 }
 function weights(mode){
  const out={};
  if(mode==='idle'||mode==='rest'){const p=current()&&J.plans().get(current().uid);if(p)out[p.world]=1}
  else for(const w of J.worlds.values())if(w.weight>.002)out[w.id]=w.weight;
  return out
 }
 function passing(q){
  if(q.mode!=='ride')return 0;const plans=J.plans(),placeOf=id=>plans.get(S.d.slides.find(s=>s.id===id)?.uid)?.world;
  if(q.from&&placeOf(q.from)===placeOf(q.to))return 0;
  const gate=J.worlds.get(REG.hub)?.raw.ring?.gates;
  if(!gate){const w=Math.max(0,...Object.values(state.worlds));return w<1?4*w*(1-w):0}
  const p=J.cam.position,off=(Math.hypot(p.x,p.z)-gate)/1.9;
  return Math.exp(-off*off)*smooth((9-p.y)/5)
 }
 const soon=()=>ctx.currentTime+(ctx.baseLatency||.02)+.015;
 const master=()=>{const m=S.d?.journey?.sound?.master;return Number.isFinite(m)?clamp(m,0,2):1};
 function begin_(){
  if(ctx||dead||!grains||!S.show||!(navigator.userActivation?.hasBeenActive??true))return;
  const Make=window.AudioContext||window.webkitAudioContext;if(!Make){dead=true;return}
  ctx=new Make({latencyHint:.06,sampleRate:grains.air.sampleRate});mix=window.JourneyMixer.create(ctx,grains);
  api.context=ctx;api.mixer=mix
 }
 function tick(){
  if(dead)return;
  try{
   if(typeof S==='undefined'||!S.d)return;
   paint();if(!ctx){begin_();if(!ctx)return}
   const t=now(),dt=Math.min(.5,t-lastTick),q=J.inspect(),mode=q.mode;lastTick=t;
   if(mode==='idle'||!motionOK())windTime+=dt;
   const black=!document.querySelector('#black').hidden;
   state.why=!S.show?'editor':document.hidden?'page hidden':muted?'muted':black?'black screen':'';
   state.open=state.why?0:1;state.openTau=first?1.3:.35;state.master=master();
   state.worlds=weights(mode);state.quick=mode==='ride'?.16:.7;state.wind=gust(windTime);
   [state.presence,state.settle]=mode==='ride'||mode==='tour'?[1,.8]:mode==='map'?[.9,1]:mode==='rest'?[.62,5]:[.42,3];
   state.pass=passing(q);
   if(window.JourneyHall?.quiet){state.worlds={};state.pass=0}state.crickets=window.JourneyHall?.crickets??true;
   const other=slideSound(mode);
   if(other)quietSince=t;
   if(other===2)state.duck=0;else if(other===1)state.duck=.3;
   else if(t-quietSince>(mode==='ride'?.25:1.2)){state.duck=1;state.back=mode==='ride'?.5:.9}
   voices(dt,mode);
   if(state.open){closedAt=0;if(ctx.state!=='running'&&ctx.state!=='closed')ctx.resume?.().catch(()=>{})}
   else closedAt||=t;
   if(ctx.state==='running'){
    mix.set(state,soon());mix.schedule(ctx.currentTime+.4,soon());if(state.open)first=false;
    if(closedAt&&t-closedAt>2.5)ctx.suspend().catch(()=>{})
   }
   failures=0
  }catch(e){fail(e)}
 }
 quick=()=>{if(ctx)tick()};
 let warned=false;
 function fail(e){
  if(!warned){warned=true;console.warn('journey: sound: '+(e?.message||e))}
  if(++failures<6)return;
  dead=true;try{ctx?.close()}catch{}
 }
 const button=document.createElement('button');button.id='journeySound';button.type='button';
 button.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="none"/><path class="on" d="M15.2 9a4.3 4.3 0 0 1 0 6M17.8 6.6a7.7 7.7 0 0 1 0 10.8"/><path class="off" d="m15.5 9.5 5 5m0-5-5 5"/></svg>';
 const style=document.createElement('style');style.textContent='#journeySound svg{display:block}#journeySound .off,#journeySound[aria-pressed=false] .on{display:none}#journeySound[aria-pressed=false] .off{display:inline}#journeySound[aria-pressed=false]{color:#ffd9a0}';
 document.head.append(style);document.querySelector('#showMap')?.before(button);
 let painted;
 function paint(){if(painted===muted)return;painted=muted;button.setAttribute('aria-pressed',String(!muted));button.title=(muted?'להשמיע את צלילי המסע':'להשתיק את צלילי המסע')+' (Q)';button.setAttribute('aria-label',button.title)}
 function mute(on=!muted){muted=!!on;tick();paint();if(S.show&&!S.busy)toolsVisible();return muted}
 button.onclick=()=>{mute();button.blur()};
 function key(e){
  if(e.code!=='KeyQ'&&!(e.key||'').match(/^q$/i))return;
  if(e.ctrlKey||e.altKey||e.metaKey||!S.show||document.querySelector('#dialog').open||e.target?.matches?.('textarea,input,select'))return;
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)mute()
 }
 document.addEventListener('keydown',key,true);
 let window_=null;setInterval(()=>{try{if(presenter&&!presenter.closed&&presenter!==window_){window_=presenter;presenter.addEventListener('keydown',key,true)}else if(!presenter)window_=null}catch{}},700);
 const api={state,mute,tick,get muted(){return muted},get dead(){return dead},context:null,mixer:null,
  inspect:()=>({context:ctx?.state||'none',dead,muted,why:state.why,master:state.master,worlds:{...state.worlds},duck:state.duck,pass:+state.pass.toFixed(3),presence:state.presence,record:state.record,agents:state.agents})};
 Promise.all(['grains','mixer','slides'].map(f=>KIT.load('engine/sound/'+f+'.js'))).then(()=>window.JourneyGrains.ready).then(g=>{grains=g;setInterval(tick,50)}).catch(e=>{dead=true;console.warn('journey: sound is off: '+(e?.message||e))});
 return api
})();
