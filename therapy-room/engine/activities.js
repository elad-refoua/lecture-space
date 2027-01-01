
window.JourneyActivities=(() => {
 'use strict';
 const {T,V,load}=window.JourneyKit,J=window.JOURNEY;
 const frame=()=>document.querySelector('#slide'),box=document.querySelector('#screen'),canvas=document.querySelector('#journeyCanvas');
 const local=location.protocol==='file:';
 const now=()=>J.clock.manual?performance.now():performance.now();
 load('core_2026-12-22/data/song.js');
 let wired=false,voice={clip:null,playing:false,at:0,t:0};
 const say=(type,data={})=>frame()?.contentWindow?.postMessage({journey:1,type,...data},local?'*':location.origin);
 function plug(){
  if(wired)return;
  try{
   const w=frame()?.contentWindow,d=local?null:frame()?.contentDocument;
   if(d&&d.readyState==='complete'&&w.TALK&&w.RoomRuntime&&!w.__journeyVoice&&!d.querySelector('[data-journey]')){
    const s=d.createElement('script');s.src='../engine/objects/slide-voice.js';s.dataset.journey='1';d.body.append(s)
   }
   if(d&&d.readyState==='complete'&&w.TALK&&!w.__boothMen&&S.d?.slides.some(x=>x.id==='01r')&&!d.querySelector('[data-booth-men]')){const b=d.createElement('script');b.src='../engine/objects/booth-men.js';b.dataset.boothMen='1';d.body.append(b)}
   if(S.ready){ask();say('hello')}
  }catch(e){}
  if(!wired&&(plug.n=(plug.n||0)+1)<240)setTimeout(plug,250)
 }
 let asked='';
 function ask(force){
  if(!S.d)return;const ids=[],src=new Set();
  for(const p of J.plans().values())if(p.object&&(p.content==='world'||Object.values(p.steps||{}).some(o=>o.content==='world'))){ids.push(p.id);for(const f of window.JOURNEY_REGISTRY.objects[p.object].words||[])src.add(f)}
  const key=ids+'|'+[...src];if(force||key!==asked||!wired){asked=key;say('want',{ids,src:[...src]})}
 }
 frame()?.addEventListener('load',()=>{wired=false;plug.n=0;plug()});plug();
 const actOf=(item,k)=>{const p=item&&S.d?.spatial&&J.plans().get(item.uid);if(!p?.object||p.content!=='world'&&!Object.values(p.steps||{}).some(o=>o.content==='world'))return null;const s=J.stop(item,k);return s.plan.content==='world'?s:null};
 const here=()=>{const s=J.gpu&&typeof S!=='undefined'&&(S.show||J.trial)?actOf(current()):null;return s?.object?.raw.act?s:null};
 addEventListener('message',e=>{
  const m=e.data;
  if(e.source!==frame()?.contentWindow||m?.journey!==1||(local?e.origin!=='null':e.origin!==location.origin))return;
  wired=true;
  const still=()=>{if(!motionOK()&&J.mode==='rest'&&here()){window.atriumTour.stop();engine.rest()}};
  if(m.type==='voice'){const was=voice;voice={...m,at:now()};if(was.clip!==m.clip||was.ring!==m.ring||was.done!==m.done||was.hint!==m.hint)still();return}
  if(m.type==='step'){
   if(!S.d||!(S.show||J.trial)||current()?.uid!==m.uid&&current()?.id!==m.id)return;
   const s=here();if(s&&(s.object.raw.act.slide??m.id)===m.id){s.object.raw.act.told(m);still()}
  }
 });
 function sound(){
  const v=voice;if(!v.playing||!v.clip)return {...v,level:0};
  const t=v.t+Math.min(.4,(now()-v.at)/1000),song=v.clip==='song',src=song?window.SONG?.levels:window.JOURNEY_VOICES?.clips[v.clip],list=song?src?.levels:src?.l,hop=song?src?.hop_s:window.JOURNEY_VOICES?.hop;
  if(v.custom||!list)return {...v,t,level:.34+.2*Math.abs(Math.sin(t*4.1))*Math.abs(Math.sin(t*1.7+1))};
  const x=Math.max(0,t/hop),i=Math.min(list.length-1,Math.floor(x));
  return {...v,t,level:(list[i]+((list[i+1]??0)-list[i])*Math.min(1,x-i))/100}
 }
 function view(item,k){
  const s=actOf(item,k),act=s?.object?.raw.act;
  if(!act||s.byAct||!['auto','object'].includes(s.plan.shot))return;
  if(s.world.id==='wonders'&&!bared.has(s.key))try{bare(s,true)}catch(e){bared.set(s.key,[]);console.warn('journey: sheet of '+s.key+': '+e.message)}
  s.byAct=true;const turned=s.object.raw.face(true);
  s.rest=()=>{const q=act.view(),m=s.object.matrix.clone().multiply(turned);return {eye:V(...q.eye).applyMatrix4(m),aim:V(...q.aim).applyMatrix4(m),fov:q.fov}}
 }
 const engine={start:window.atriumTour.start,rest:J.rest};
 window.atriumTour.start=function(from,item,...more){
  try{if(S.d?.spatial&&motionOK()&&J.init()){for(const x of [from,item])if(x&&J.plans().has(x.uid))view(x,x===from?S.info?.uid===x.uid?S.info.k:undefined:S.k)}}catch(e){console.warn('journey: activity view: '+e.message)}
  return engine.start.call(this,from,item,...more)
 };
 J.rest=function(){
  try{if(S.d?.spatial&&(S.show||J.trial)&&!S.busy&&current()&&J.init())view(current())}catch(e){console.warn('journey: activity view: '+e.message)}
  const ok=engine.rest();settle();return ok
 };
 const bared=new Map();
 function bare(s,on){
  const was=bared.get(s.key);if(!!was===on)return;
  if(!on){for(const {a,i,v} of was){a.array.set(v,i);a.needsUpdate=true}bared.delete(s.key);return}
  const list=[],inv=s.world.matrix.clone().invert(),c=s.sheet.at.clone().applyMatrix4(inv),along=V(Math.cos(s.sheet.yaw),0,-Math.sin(s.sheet.yaw)).transformDirection(inv),floor=V(0,s.sheet.floor,0).applyMatrix4(inv).y,o=V().setFromMatrixPosition(s.object.matrix).applyMatrix4(inv),half=s.sheet.width/2+.09;
  const keep=(a,i,n)=>list.push({a,i,v:a.array.slice(i,i+n)});
  s.world.root.traverse(m=>{
   const g=m.geometry?.attributes;if(!g||m.isInstancedMesh||m.isPoints)return;
   if(g.aP&&g.aC){for(let n=0;n<g.aP.count;n++){const p=V().fromBufferAttribute(g.aP,n),k=p.distanceTo(c)<.4?.3:p.distanceTo(o.clone().setY(o.y+.95))<.4?.12:1;if(k<1){keep(g.aC,n*g.aC.itemSize,3);for(let q=0;q<3;q++)g.aC.array[n*g.aC.itemSize+q]*=k;g.aC.needsUpdate=true}}return}
   const a=g.position;if(!a||a.isInterleavedBufferAttribute||a.count<3000||a.itemSize!==3)return;
   let hit=false;
   for(let n=0,i=0;n<a.count;n++,i+=3){
    const x=a.array[i]-c.x,z=a.array[i+2]-c.z;if(x*x+z*z>4)continue;
    const u=x*along.x+z*along.z,w=Math.abs(x*along.z-z*along.x),y=a.array[i+1]-floor,side=u<0?-1:1;
    if(w>.04||y<.12||y>2.9||!(Math.abs(Math.abs(u)-half)<.05||Math.abs(u)<half+.12&&y>2.5))continue;
    keep(a,i,3);a.array[i]=c.x+along.x*side*half;a.array[i+1]=floor-.3;a.array[i+2]=c.z+along.z*side*half;hit=true
   }
   if(hit)a.needsUpdate=true
  });
  bared.set(s.key,list)
 }
 setInterval(()=>{
  if(!J.gpu||typeof S==='undefined'||!S.d||J.mode==='ride'||!J.worlds.get('wonders'))return;
  for(const x of S.d.slides){const p=!x.hidden&&J.plans().get(x.uid);if(!p?.object||p.world!=='wonders')continue;
   const s=J.stop(x);if(s.object?.raw.act&&(p.content==='world')!==bared.has(s.key)){bare(s,p.content==='world');return}}
 },400);
 let on=null,seenMode='';
 function settle(){
  const s=here(),act=s&&J.mode==='rest'?s.object.raw.act:null;
  if(on&&on.act!==act&&(act||!s||s.object.raw.act!==on.act)){on.act.leave();on=null}
  if(act&&on?.act!==act){on={act,uid:current().uid};if(wired){ask();say('hello')}}
  if(act&&seenMode==='map')say('resume');
  if(J.mode==='map')seenMode='map';else if(J.mode==='rest')seenMode='rest'
 }
 const map=window.atriumTour.survey;
 window.atriumTour.survey=function(){const r=map.apply(this,arguments);if(J.mode==='map')seenMode='map';return r};
 const ray=new T.Raycaster(),spot=new T.Vector2();
 function point(e){
  const s=here();if(!s||J.mode!=='rest')return null;
  const r=canvas.getBoundingClientRect();if(!r.width)return null;
  spot.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
  if(Math.abs(spot.x)>1||Math.abs(spot.y)>1)return null;
  ray.setFromCamera(spot,J.cam);
  ray.ray.applyMatrix4(s.object.matrix.clone().invert().premultiply(s.object.raw.root.matrixWorld));
  return s.object.raw.act
 }
 box.addEventListener('pointermove',e=>{const act=point(e);box.style.cursor=act&&act.hover(ray,spot)?'pointer':''},{passive:true});
 box.addEventListener('pointerleave',()=>{here()?.object.raw.act.hover(null,null)});
 box.addEventListener('click',e=>{
  if(e.target.closest?.('button,a,input,#journeyPins'))return;
  const act=point(e);if(act&&act.press(ray,spot)){e.preventDefault();e.stopPropagation()}
 });
 return {say,sound,get wired(){return wired},get voice(){return voice},here,get on(){return on}}
})();
