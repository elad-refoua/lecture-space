
window.JourneyRoute=(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,mix,clamp}=K,C=window.JourneyCamera,J=window.JOURNEY,F=window.JourneyFilms,REG=window.JOURNEY_REGISTRY,B=window.JourneyBoards,box=document.querySelector('#screen');
 const {on,passed}=B,nameOf=a=>B.film(a),there=a=>!!nameOf(a)&&!passed(a),halt=window.haltMedia;
 const host=document.createElement('div');host.id='filmBoard';host.hidden=true;host.dir='rtl';host.innerHTML='<div class="page" hidden></div><video playsinline preload="auto" disablepictureinpicture></video><div class="credit"></div>';box.append(host);
 const video=host.querySelector('video'),page=host.querySelector('.page'),credit=host.querySelector('.credit');
 let cur=null,want=0,live=0,was=performance.now(),still=0,fade=null;
 const holes=new Map();
 function hole(f){
  if(!holes.has(f.group)){const s=window.JourneySheet.make(f.width),h=s.root.children[0];s.uniforms.paper.value.set('#0a0e14');s.uniforms.bright.value=1;s.uniforms.fogDensity.value=0;if(f.group.isMesh){f.world.root.add(h);h.position.copy(f.place).add(V(Math.sin(f.yaw)*.012,0,Math.cos(f.yaw)*.012));h.rotation.y=f.yaw}else{f.group.add(h);h.position.z=.012}h.updateMatrixWorld(true);h.visible=false;
   const flat=window.JourneySheet.make(f.width),at=f.place.clone().add(V(Math.sin(f.yaw)*.012,0,Math.cos(f.yaw)*.012)).applyMatrix4(f.world.matrix);flat.place(at,f.yaw+Math.atan2(f.world.matrix.elements[8],f.world.matrix.elements[10]),0);holes.set(f.group,{h,u:s.uniforms,flat})}
  return holes.get(f.group)
 }
 const partsOf=(id,how)=>{const f=F.film(id),l=how.press&&!f.pages?[{film:id,wait:true}]:[];for(const p of f.pages||[{film:id}])if(p.film)l.push({film:p.film});else for(let k=0;k<=F.lastOf(p);k++)l.push({page:p,k});return l};
 function show(k){
  const c=cur,p=c.parts[Math.min(k,c.parts.length-1)];c.k=k;c.part=p;c.seen=false;c.playing=false;c.over=false;c.pause=false;c.held=false;host.classList.toggle('sound',false);
  page.hidden=!p.page;video.hidden=!p.film;credit.textContent=p.film&&F.film(p.film).credit||'';
  if(p.page){quiet();page.innerHTML=F.pageHtml(p.page,p.k);page.className='page'+F.pageClass(p.page,p.k)}
  else{const src=F.source(p.film);if(video.getAttribute('src')!==src)video.src=src;video.volume=1;video.muted=!c.how.sound;video.pause();try{video.currentTime=c.first??c.how.from}catch{}c.first=null}
  still=0
 }
 function quiet(){video.pause();if(video.getAttribute('src')){video.removeAttribute('src');video.load()}}
 const gone=()=>{if(cur?.f.group.own&&!window.JourneyFree?.walking)cur.f.group.visible=false;hush=null;cur=null;want=live=0;fade=null;host.hidden=true;quiet();for(const x of holes.values())x.h.visible=false};
 video.addEventListener('loadeddata',()=>{const c=cur;if(c&&(c.f.group.userData.face||c.f.group).material.still)(c.f.group.userData.face||c.f.group).material.still(video)});
 let bell=0;
 function ends(){clearTimeout(bell);const c=cur;if(!c?.how.to||!c.playing||c.over||c.pause||c.held&&!hush)return;const left=c.how.to-video.currentTime;if(left<=.03){const past=left<-.08;video.pause();if(past)try{video.currentTime=c.how.to}catch{}c.over=true;presenterLine()}else if(!video.paused)bell=setTimeout(ends,Math.min(1000,left*1000/(video.playbackRate||1)))}
 for(const n of ['playing','timeupdate','seeked'])video.addEventListener(n,ends);
 let hush=null;
 function sink(ms=1200){const c=cur;if(!c?.part.film||fade||video.paused)return false;const v=video.volume,t0=performance.now(),down=()=>{if(hush!==down)return;const k=(performance.now()-t0)/ms;if(k>=1){hush=null;video.pause();return}video.volume=v*(1-k);setTimeout(down,40)};c.was=c.held=true;hush=down;down();return true}
 video.addEventListener('ended',()=>{if(cur)cur.over=true;presenterLine()});
 function play(){const c=cur;if(!c?.part.film||c.part.wait)return;hush=null;c.playing=true;c.pause=c.held=false;video.volume=1;video.play().then(()=>{c.asked=false},()=>{c.playing=false;c.asked=true})}
 const sig=(a,id)=>id+'|'+J.plans().get(a.uid)?.station+'|'+JSON.stringify(a.film||0);
 function stay(){
  const t=performance.now(),dt=Math.min(.1,(t-was)/1000);was=t;const a=S.show&&S.d?current():null,id=there(a)&&!window.JourneyFree?.on?nameOf(a):null;
  if(cur&&id&&cur.uid===a.uid&&!fade&&cur.sig!==sig(a,id))gone();
  if(cur&&cur.uid!==a?.uid&&!fade){fade={t:0,v:video.volume};want=0}
  if(fade){fade.t+=dt;video.volume=clamp(fade.v*(1-fade.t/.4));live=Math.min(live,clamp(1-fade.t/.4));if(fade.t>=.42){gone()}}
  if(!cur&&id&&!fade){const p=J.plans().get(a.uid),w=J.world(p.world);F.hang(w);const f=F.at(w.id,p.station)||F.all(w.id).find(x=>x.own===id);if(f){f.world=w;const how=B.how(a);cur={uid:a.uid,item:a,id,f,how,sig:sig(a,id),parts:partsOf(id,how)};show(S.k)}}
  if(!cur)return;ends();
  const c=cur,rest=J.mode==='rest'&&!S.busy&&a?.uid===c.uid&&J.stop(a).rest().eye.distanceTo(J.cam.position)<c.f.width*.6,x=hole(c.f);
  if(!fade){
   if(S.info?.uid===c.uid&&S.k!==c.k)show(S.k);
   still=rest?still+dt:0;const black=!$('#black').hidden,away=black||!!window.JourneyEnding?.state||J.mode==='map'||!!F.showing||$('#dialog').open;
   if(c.part.page)want=rest||J.mode==='ride'&&(window.atriumTour.inspect().progress||0)>.62?1:J.mode==='ride'?want:rest?1:0;
   else if(c.part.wait)want=0;
   else{
    if(rest&&still>.35&&!c.playing&&!c.asked&&!c.pause&&!c.held&&!c.over&&!away)play();
    if(c.held&&rest&&!away){if(c.was)play();else c.held=false}
    if(video.readyState>=2)c.seen=true;
    want=rest&&(c.playing||c.pause||c.held||c.over)&&(video.readyState>=2||c.seen&&video.seeking)?1:0}
   if(J.mode==='map')want=0;
   live=motionOK()?live+clamp(want-live,-dt/.35,dt/.35):want
  }
  c.f.group.visible=true;x.h.visible=live>0;x.u.live.value=live;
  const m=live>0?x.flat.matrix(J.cam,studioPlane.bounds):null;host.hidden=!m;if(m)host.style.transform=m
 }
 window.haltMedia=function(...x){if(cur&&!fade&&!hush&&cur.uid===current()?.uid&&cur.part.film){if(!video.paused){cur.was=true;video.pause();cur.held=true}else if(!cur.held)cur.was=false}return halt(...x)};
 function toggle(){const c=cur;if(!c?.part.film||fade)return false;if(c.part.wait)return false;if(c.over){c.over=false;video.currentTime=c.how.from;play()}else if(video.paused)play();else{video.pause();c.pause=true;c.playing=true}presenterLine();return true}
 const listed=()=>cur&&!fade&&cur.part.film&&S.show&&!S.busy&&J.mode==='rest'&&!F.showing&&!window.JourneyFree?.on&&!window.JourneyEnding?.state?cur.how.marks:[];
 function jump(n){
  const c=cur,m=listed()[n];if(!m)return false;
  if(c.part.wait){c.first=m.at;selectSlide(S.i,S.k+1,false);return true}
  hush=null;c.over=c.pause=c.held=false;video.volume=1;try{video.currentTime=m.at}catch{}if(video.paused||!c.playing)play();strips();presenterLine();return true
 }
 const strip=document.createElement('div');strip.id='filmMarks';strip.hidden=true;strip.dir='rtl';strip.setAttribute('role','group');strip.setAttribute('aria-label','קטעים בסרט');document.querySelector('#liveTools')?.prepend(strip);
 document.head.append(Object.assign(document.createElement('style'),{textContent:`#filmMarks{flex:1 0 100%;display:flex;flex-wrap:wrap;justify-content:center;gap:2px}#filmMarks[hidden]{display:none}
#liveTools:has(#filmMarks:not([hidden])){flex-wrap:wrap;justify-content:center;width:min(1180px,96vw);max-width:96vw}#liveTools #filmMarks button{display:flex;gap:7px;align-items:baseline;padding:5px 11px;border-radius:8px;font:500 15px/1.35 Heebo,Arial,sans-serif;color:#f3ead9;white-space:nowrap;width:auto}
#filmMarks kbd{font:700 14px/1.3 Heebo,Arial,sans-serif;color:#ffd9a0}#filmMarks small{font-size:12px;opacity:.7;direction:ltr}#liveTools #filmMarks button[aria-current=true]{background:rgba(255,217,160,.2)}`}));
 function lay(box,doc,l){
  const key=JSON.stringify(l);if(box.dataset.of!==key){box.dataset.of=key;box.replaceChildren(...l.map((m,n)=>{const b=doc.createElement('button'),[k,w,t]=['kbd','span','small'].map(x=>doc.createElement(x));b.type='button';k.textContent=n+1;w.textContent=m.name;t.textContent=long(m.at);b.append(k,w,t);b.onclick=e=>{e.stopPropagation();b.blur();jump(n)};return b}))}
  let at=-1;if(!cur?.part.wait)l.forEach((m,n)=>{if(video.currentTime>=m.at-.05)at=n});[...box.children].forEach((b,n)=>b.setAttribute('aria-current',String(n===at)))
 }
 function strips(){const l=listed();strip.hidden=!l.length;if(l.length)lay(strip,document,l)}
 setInterval(strips,250);
 function key(e){
  if(!cur||fade||S.busy||F.showing||window.JourneyFree?.on||window.JourneyEnding?.state||!cur.part.film||J.mode!=='rest')return false;
  const n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];if(n&&!e.shiftKey&&cur.how.marks[n-1]&&!document.querySelector('#hallPanel:not([hidden])')){if(!e.repeat)jump(n-1);return true}
  if(cur.part.wait)return false;
  if(e.key===' '||e.code==='KeyK'){if(!e.repeat)toggle();return true}return false
 }
 function leg(a,b){
  if(!a||a.world!==b.world||!B.of(a.world.id,a.station)&&!B.of(b.world.id,b.station)||a.world.hub)return null;
  const w=a.world,g=window.JourneyGround.of(w),P=window.JourneyPlaces;if(g.none)return null;const inv=w.matrix.clone().invert(),p=a.rest().eye.clone().applyMatrix4(inv),q=b.rest().eye.clone().applyMatrix4(inv),tall=(x,z)=>g.solid(x,z);
  const from=P.free([p.x,p.z],tall,5),to=P.free([q.x,q.z],tall,5),line=P.route(from,to,tall);if(line.length===2&&!P.clear(from,to,tall))return null;const soft=P.soften(line,tall,1.4);
  const eyes=soft.map(([x,z],i)=>{const k=i/Math.max(1,soft.length-1),y=(g.height(x,z)??0)+1.75;return V(x,Math.max(y,mix(p.y,q.y,k)*.55+y*.45),z)}),aimA=a.rest().aim.clone().applyMatrix4(inv),aimB=b.rest().aim.clone().applyMatrix4(inv);
  const shots=[a.rest];eyes.forEach((e,i)=>{const k=(i+.5)/eyes.length,on=eyes[Math.min(eyes.length-1,i+2)],go=on.distanceTo(e)>.5?e.clone().add(on.clone().sub(e).setY(-.1).normalize().multiplyScalar(4)):aimB.clone(),near=K.ease(clamp((k-.45)/.5)),far=1-K.ease(clamp(k/.4)),d=u=>u.clone().sub(e).normalize();
   const dir=d(go).multiplyScalar(Math.max(.05,1-near-far)).add(d(aimB).multiplyScalar(near)).add(d(aimA).multiplyScalar(far)).normalize();if(e.distanceTo(p)>.7&&e.distanceTo(q)>.7)shots.push(C.still({eye:e.clone().applyMatrix4(w.matrix),aim:e.clone().addScaledVector(dir,4).applyMatrix4(w.matrix),fov:52}))});
  shots.push(b.rest);const keys=C.pace(shots);keys.marks=shots.map((_,i)=>i<shots.length/2?'a':'b');keys.ms=Math.round(clamp(keys.effort*300,2400,8200));return {a,keys}
 }
 const long=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 function presenterLine(){
  let d=null;try{d=typeof presenter!=='undefined'&&presenter&&!presenter.closed?presenter.document:null}catch{}if(!d?.querySelector('#now'))return;let e=d.querySelector('#filmLeft');
  const l=listed();let p=d.querySelector('#filmMarks');if(!l.length)p?.remove();else{if(!p){p=d.createElement('div');p.id='filmMarks';p.dir='rtl';p.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:8px 0';d.querySelector('#now').before(p);
    if(!d.querySelector('#filmMarksLook'))d.head.append(Object.assign(d.createElement('style'),{id:'filmMarksLook',textContent:'#filmMarks button{display:flex;gap:8px;align-items:baseline;padding:7px 13px;font-size:17px;border:1px solid #6b5f4a;border-radius:9px;background:#2a2620;color:#f3ead9;cursor:pointer}#filmMarks kbd{color:#ffd9a0;font:inherit;font-weight:700}#filmMarks small{opacity:.7}#filmMarks button[aria-current=true]{background:#5a4a2c}'}))}lay(p,d,l)}
  if(!cur||fade||!cur.part.film||cur.part.wait||window.JourneyEnding?.state){e?.remove();return}
  if(!e){e=d.createElement('div');e.id='filmLeft';e.style.cssText='font-size:clamp(24px,3.4vw,46px);color:#ffe4a4;margin:10px 0';d.querySelector('#now').before(e)}
  const left=Math.max(0,(cur.how.to||video.duration||F.seconds(cur.part.film))-video.currentTime),n=S.d.slides[findIndex(1)];e.textContent=(cur.over?'הסרט נגמר':video.paused?'הסרט עומד · נותרו '+long(left):'נותרו '+long(left))+(n?' · אחריו: '+label(n):'')
 }
 setInterval(presenterLine,500);
 let flat=null;setInterval(()=>{if(cur&&!S.show){gone();return}if(!S.show||!S.d){flat=null;return}const a=current();if(a?.uid!==flat)flat=null;if(there(a)&&!flat&&!S.busy&&!F.showing&&J.mode==='idle'&&(!S.d.spatial||!J.init())){flat=a.uid;F.play(nameOf(a),J.plans().get(a.uid)?.world,B.how(a))}},300);
 return {stay,key,leg,passed,toggle,sink,jump,film:nameOf,on,get now(){return cur&&{marks:cur.how.marks.length,id:cur.id,uid:cur.uid,board:cur.f.station,k:cur.k,film:cur.part.film||null,waits:!!cur.part.wait,muted:video.muted,live:+live.toFixed(2),playing:!video.paused,over:!!cur.over,asked:!!cur.asked,time:+video.currentTime.toFixed(2),volume:+video.volume.toFixed(2),fading:!!fade}},video,host}
})();
