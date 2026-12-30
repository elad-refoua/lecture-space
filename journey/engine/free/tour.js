
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,mix,clamp,ease,span}=K,C=window.JourneyCamera,REG=window.JOURNEY_REGISTRY,PI=Math.PI,J=window.JOURNEY,ways=J.ways;
 const box=document.querySelector('#screen'),canvas=document.querySelector('#journeyCanvas'),EYE=1.62,LENS=56,CARD=1.25;
 const short=d=>Math.atan2(Math.sin(d),Math.cos(d)),make=(tag,o={},...kids)=>{const e=Object.assign(document.createElement(tag),o);e.append(...kids);return e};
 const ROOMS={garden:{stand:[[.6,13.6],[3.4,13],[-2.6,13.2],[5.6,12.2],[-5,12.4]],look:[-.4,2.6,0]},library:{state:'15'},meeting:{state:'25',soft:true}};
 let on=false,walking=false,home=null,here=null,act=null,high=null,started=false,spare=0,idle=0;
 const me={x:0,z:0,y:0,yaw:0,pitch:0,fov:LENS,speed:0};
 const rooms=new Map();
 const hub=()=>J.world(REG.hub),turnOf=w=>Math.atan2(w.matrix.elements[8],w.matrix.elements[10]),into=(w,v)=>v.clone().applyMatrix4(w.matrix.clone().invert());
 const plan=x=>J.plans().get(x.uid),route=()=>S.d.slides.filter(onRoute),inWorld=id=>route().filter(x=>plan(x)?.world===id);
 const places=()=>{const l=new Set([REG.hub]);for(const [id,x] of Object.entries(REG.worlds))if(x.way!=='cut')l.add(id);return l},far=()=>Object.entries(REG.worlds).filter(([,x])=>x.way==='cut').map(([id])=>id);
 function room(id){
  if(rooms.has(id))return rooms.get(id);
  const w=J.world(id),r={w,id,g:window.JourneyGround.of(w),stops:[],group:new T.Group()};r.group.name='free';w.root.add(r.group);rooms.set(id,r);
  const by=new Map();for(const x of inWorld(id)){const p=plan(x);if(!by.has(p.station))by.set(p.station,[]);by.get(p.station).push(x)}
  for(const [station,items] of by){
   const s=J.stop(items[0],0),at=into(w,s.sheet.at),e=into(w,s.rest().eye),o=s.object,t={station,items,at,title:label(items[0]),width:CARD};
   const free=window.JourneyPlaces.free([at.x,at.z],(x,z)=>r.g.solid(x,z)||r.stops.some(q=>Math.hypot(q.at.x-x,q.at.z-z)<1.7),r.g.none?0:6);
   t.floor=level(r,...free)??s.sheet.floor-w.matrix.elements[13];t.at=V(free[0],t.floor+1.3,free[1]);t.yaw=Math.atan2(e.x-free[0],e.z-free[1]);
   if(id==='wonders'){t.big=true;t.width=s.sheet.width*.985;t.yaw=s.sheet.yaw-turnOf(w);t.at=into(w,s.sheet.at).add(V(Math.sin(t.yaw)*.03,0,Math.cos(t.yaw)*.03))}
   if(o){const f=o.raw.focus||[0,o.raw.footprint.h*.6,0];t.thing=into(w,V(...f).applyMatrix4(o.matrix));t.reach=clamp(o.raw.footprint.r*.6,.35,1.2)}
   t.still=stillOf(items);if(!t.still&&!window.JourneyPages.has(items[0].id))t.still=words(t.title);r.stops.push(t);if(t.still)sheet(r,t)
  }
  return r
 }
 const stillOf=items=>{if(location.protocol==='file:')return '';
  for(const x of items)if(!Object.keys(x.fields||{}).length&&!x.podcast&&!x.mediaSlots&&!x.letter){const n=x.id+'-0';if(window.galleryArt?.has(n))return 'core_2026-12-22/assets/gallery_2026-12-23/'+n+'.jpg';if(window.JOURNEY_STILLS?.has(n)&&!x.display)return 'engine/slides/'+n+'.jpg'}return ''};
 const words=text=>K.canvasTexture(800,450,(c,w,h)=>{c.fillStyle='#f3ecdd';c.fillRect(0,0,w,h);c.direction='rtl';c.textAlign='center';c.fillStyle='#33291f';c.font='600 50px Heebo,Arial,sans-serif';const lines=[''];for(const x of text.split(' ')){if(c.measureText(lines.at(-1)+' '+x).width>w-130&&lines.at(-1))lines.push('');lines[lines.length-1]+=(lines.at(-1)?' ':'')+x}const l=lines.slice(0,5);l.forEach((x,i)=>c.fillText(x,w/2,h/2+18+(i-(l.length-1)/2)*66))});
 function sheet(r,t){
  const map=typeof t.still==='string'?new T.TextureLoader().load(t.still):t.still,g=new T.Group(),w=t.width,h=w*9/16,wood=new T.MeshStandardMaterial({color:'#5a4330',roughness:.85});map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const add=(x,y,a,b,d)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,d),wood);m.position.set(x,y,0);m.castShadow=true;g.add(m)};if(!t.big){add(0,0,w+.05,h+.05,.03);add(0,-h/2-(1.3-h/2)/2,.035,1.3-h/2,.035);add(0,-1.29,.34,.02,.24)}
  t.paper=new T.MeshBasicMaterial({map});for(const k of t.big?[0]:[0,1]){const m=new T.Mesh(new T.PlaneGeometry(w,h),t.paper);m.position.z=k?-.017:.017;m.rotation.y=k*PI;g.add(m)}
  g.position.copy(t.at);g.rotation.y=t.yaw;t.card=g;r.group.add(g);g.updateMatrixWorld(true)
 }
 function tell(r,jump){
  const list=inWorld(r.id),want=ROOMS[r.id]?.state,x=list.find(a=>a.id===want)||list.at(-1);if(!x)return;
  const p=plan(x),step=source(x)?.steps||0,key='free:'+x.uid;if(r.w.told===key)return;r.w.told=key;
  try{r.w.raw.scene({id:x.id,uid:x.uid,station:p.station,object:p.object,step,jump,here:true,now:{id:x.id,step}})}catch(e){console.warn('journey: free tour, state of '+r.id+': '+e.message)}
 }
 const forget=()=>{for(const w of J.worlds.values())if(String(w.told).startsWith('free:'))w.told=null;
  const other=S.d.slides.find(x=>x.uid!==current().uid);if(other)J.nowAt(other,0)};
 const segment=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],k=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a[0]-dx*k,z-a[1]-dz*k)};
 function shut(r){
  const lines=r.stops.filter(t=>t.card).map(t=>{const h=t.width/2,c=Math.cos(t.yaw)*h,s=Math.sin(t.yaw)*h;return [[t.at.x-c,t.at.z+s],[t.at.x+c,t.at.z-s],t.at.y-t.width*9/32]});
  for(const f of window.JourneyFilms.of(r.id))if(f.solid)lines.push([...f.solid,0]);
  const folk=[];for(const p of window.JourneyCompany?.people?.values()||[])if(p.on&&p.where?.includes(r.w)){const s=p.f.state,v=into(r.w,V(s.x,s.y,s.z));folk.push([v.x,v.z])}
  return (x,z)=>r.g.solid(x,z)||lines.some(([a,b,low])=>low<(r.g.height(x,z)??0)+1.9&&segment(x,z,a,b)<.36)||folk.some(p=>Math.hypot(x-p[0],z-p[1])<.75)
 }
 const stand=(r,p,reach=3)=>window.JourneyPlaces.free(p,shut(r),reach);
 function foot(r,from,to){
  if(r.g.none)return null;const no=shut(r),P=window.JourneyPlaces,l=P.route(from,to,no);
  const a=P.free(from,no),b=P.free(to,no);if(l.length===2&&!P.clear(a,b,no))return null;
  return P.soften(l,no,.8)
 }
 const level=(r,x,z)=>{let s=0,n=0;for(const [u,v] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){const h=r.g.height(x+u,z+v);if(h!==null){s+=h;n++}}return n?s/n:null};
 function steps(r,line,last){
  const out=[],n=line.length;let y=null;
  for(let i=0;i<n;i++){const [x,z]=line[i];y=level(r,x,z)??y??0;out.push(V(x,y+EYE,z))}
  return out.map((p,i)=>{let j=i,d=0;while(j<n-1&&d<2.6){d+=out[j].distanceTo(out[j+1]);j++}const to=j>i&&d>.4?out[j]:null,aim=to?p.clone().addScaledVector(to.clone().sub(p).setY((to.y-p.y)*.5-.12).normalize(),4):last?.clone()??p.clone().add(V(0,-.05,-4));return {eye:p.clone().applyMatrix4(r.w.matrix),aim:aim.applyMatrix4(r.w.matrix),fov:LENS}})
 }
 const doorOf=r=>into(r.w,ways.gate(r.w,true).eye);
 function road(r,end){
  const shots=[],marks=[],add=(l,m)=>{for(const s of l)if(s){shots.push(s);marks.push(m)}},from=[me.x,me.z];
  const go=(q,a,b,m,last)=>{const l=foot(q,a,b)||[a,b];add(steps(q,l,last).slice(shots.length?1:0),m)};
  const q=pose();shots.push(C.toShot(q));marks.push('a');
  if(r===end.r)go(r,from,end.at,'a',end.look);
  else{
   const h=room(REG.hub);let at=from;
   if(r!==h){const d=doorOf(r),g=ways.through(r.id,false);go(r,from,[d.x,d.z],'a');add(g,'hub');at=[g.at(-1).eye.x,g.at(-1).eye.z]}
   if(end.r===h)go(h,at,end.at,'hub',end.look);
   else{
    const g=ways.through(end.r.id,true),d=doorOf(end.r);go(h,at,[g[0].eye.x,g[0].eye.z],'hub',g[1].aim);add([g[1]],'hub');add([ways.gate(end.r.w,true)],'b');
    if(!end.r.g.none)go(end.r,[d.x,d.z],end.at,'b',end.look)
   }
  }
  if(end.shot){shots.push(end.shot);marks.push('b')}
  const sum=[0];for(let i=1;i<shots.length;i++){const a=typeof shots[i-1]==='function'?shots[i-1]():shots[i-1],b=typeof shots[i]==='function'?shots[i]():shots[i],u=a.aim.clone().sub(a.eye),v=b.aim.clone().sub(b.eye);sum.push(sum.at(-1)+Math.max(.05,a.eye.distanceTo(b.eye))+Math.abs(short(Math.atan2(u.x,u.z)-Math.atan2(v.x,v.z)))*1.1)}
  const all=sum.at(-1),keys=shots.map((s,i)=>({t:sum[i]/all,get:typeof s==='function'?s:C.still(s)}));keys.marks=marks;keys.effort=all;
  keys.ms=Math.round(900+1000*all/clamp(1.5+all*.085,1.6,4.1));return keys
 }
 const pose=()=>{const w=here.w,p=V(me.x,me.y+EYE,me.z).applyMatrix4(w.matrix);return {p,yaw:me.yaw+turnOf(w),pitch:me.pitch,fov:me.fov,far:4}};
 function settleAt(r,q,secs=.9){point(null);
  here=r;const v=into(r.w,q.p),p=r.g.none?[v.x,v.z]:stand(r,[v.x,v.z],6);me.x=p[0];me.z=p[1];me.y=level(r,...p)??v.y-EYE;me.yaw=short(q.yaw-turnOf(r.w));me.pitch=clamp(q.pitch,-.3,.3);me.fov=LENS;me.speed=0;
  act=motionOK()&&pose().p.distanceTo(q.p)>.02?{kind:'blend',from:q,k:0,secs}:null
 }
 function ride(end,then){
  point(null);  const keys=road(here,end),a={world:here.w},b={world:end.r.w};
  if(!motionOK()){melt();land(end,C.pose(keys.at(-1).get()));then?.();return}
  const slow=ways.calmer(keys,keys.ms,95);act={kind:'ride',keys,ms:slow?.ms||keys.ms,slow,clock:0,light:ways.lights(keys,a,b),end,then}
 }
 function land(end,q){settleAt(end.r,q,.5);me.yaw=short(q.yaw-turnOf(end.r.w));tell(end.r,!ROOMS[end.r.id]?.soft);show()}
 const calm=(now,to,rate,dt)=>{const d=to-now;return now+Math.sign(d)*Math.min(Math.abs(d)*Math.min(1,dt*4),rate*dt)};
 const held=new Set();let push=0,grip=null;
 function drive(dt){
  spare+=dt;let light=null,q;
  if(act?.kind==='ride'){
   act.clock+=dt*1000;const t=act.slow?act.slow.at(act.clock/act.ms):clamp(act.clock/act.ms);q=C.sample(act.keys,t);light=act.light?act.light(t,q.p):null;
   if(t>=1){const a=act;act=null;if(a.done)a.done();else land(a.end,q);a.then?.();light=null;q=high?q:pose()}
  }else if(high){high.angle=calm(high.angle,high.want,2,dt);q=C.pose(over(high.angle))}
  else{
   const was=[me.x,me.z,me.yaw,me.pitch].join();walk(dt);q=pose();
   if(act?.kind==='blend'){act.k=Math.min(1,act.k+dt/act.secs);q=C.sample([{t:0,get:()=>C.toShot(act.from)},{t:1,get:()=>C.toShot(pose())}],ease(act.k));if(act.k>=1)act=null}
   idle=was===[me.x,me.z,me.yaw,me.pitch].join()&&!act&&!push&&!grip?idle+dt:0;
   if(idle>.4&&spare<.03)return null
  }
  const d=Math.min(.1,spare);spare=0;view(q,light);
  const w=light?null:high?hub():here.w;return {q,light:light||[w,w,0],dt:d}
 }
 function walk(dt){
  const r=here;if(r.g.none||act?.kind==='blend')return;const no=shut(r);
  if(act?.kind==='path'){
   const {line}=act,go=act.at,left=act.all-go;act.v=calm(act.v,clamp(1.25+act.all*.09,1.4,here.id==='wonders'?6:2.6),3,dt);let v=Math.min(act.v,Math.max(.25,left*1.7));
   const to=along(line,go+1.5),want=Math.atan2(-(to[0]-me.x),-(to[1]-me.z));
   if(!act.loose&&left>.5){const off=Math.abs(short(want-me.yaw));v*=clamp(1.25-off*.75,.2,1);me.yaw=short(me.yaw+Math.sign(short(want-me.yaw))*Math.min(off*Math.min(1,dt*3.2),1.35*dt));me.pitch=calm(me.pitch,-.03,.4,dt)}
   act.at=Math.min(act.all,go+v*dt);const p=along(line,act.at);
   if(no(...p)&&!no(me.x,me.z)){act=null}else{me.x=p[0];me.z=p[1];if(act.at>=act.all-.01){const f=act.then;act=null;f?.()}}
  }else{
   const f=(held.has('ArrowUp')?1:0)-(held.has('ArrowDown')?1:0),s=(held.has('ArrowLeft')?1:0)-(held.has('ArrowRight')?1:0);
   me.speed=calm(me.speed,f*1.9,5,dt);me.turn=calm(me.turn||0,s*1.05,4,dt);if(Math.abs(me.turn)<.002)me.turn=0;if(Math.abs(me.speed)<.01)me.speed=0;me.yaw=short(me.yaw+me.turn*dt);
   let d=me.speed*dt;if(push){const k=Math.sign(push)*Math.min(Math.abs(push),Math.max(.35,Math.abs(push)*2.6)*dt);push-=k;if(Math.abs(push)<.004)push=0;d+=k}
   if(d){const dx=-Math.sin(me.yaw)*d,dz=-Math.cos(me.yaw)*d;if(!no(me.x+dx,me.z+dz)||no(me.x,me.z)){me.x+=dx;me.z+=dz}else if(!no(me.x+dx,me.z))me.x+=dx;else if(!no(me.x,me.z+dz))me.z+=dz;else{push=0;me.speed=0}}
  }
  const y=level(r,me.x,me.z);if(y!==null)me.y+=(y-me.y)*Math.min(1,dt*7);
  if(r.w.hub&&!act&&Math.hypot(me.x,me.z)>14.9){const a=Math.atan2(me.x,-me.z);for(const id of places()){if(id===REG.hub)continue;const g=REG.worlds[id].place.angle*PI/180;if(Math.abs(short(a-g))<.09&&ways.through(id,true)){enter(id);return}}}
 }
 const along=(line,d)=>{for(let i=1;i<line.length;i++){const l=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);if(d<=l||i===line.length-1){const k=l?clamp(d/l):1;return [mix(line[i-1][0],line[i][0],k),mix(line[i-1][1],line[i][1],k)]}d-=l}return line[0]};
 const long=line=>line.reduce((s,p,i)=>i?s+Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]):0,0);
 function walkTo(x,z,then){const l=foot(here,[me.x,me.z],[x,z]);if(!l)return false;const all=long(l);if(all<.12)return false;if(!motionOK()){melt();[me.x,me.z]=l.at(-1);me.y=level(here,me.x,me.z)??me.y;show();return true}act={kind:'path',line:l,all,at:0,v:.3,then};push=0;return true}
 function melt(ms=420){
  try{const c=make('canvas',{width:1280,height:720,className:'freeMelt'});c.getContext('2d').drawImage(canvas,0,0,1280,720);box.append(c);requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transitionDuration=ms+'ms';c.style.opacity='0'}));setTimeout(()=>c.remove(),ms+200)}catch{}
 }
 function repaint(){const q=ways.last;if(q){const s=C.toShot(q);ways.paint(q,here?.w||hub())}}
 function show(){
  for(const r of rooms.values())r.group.visible=on&&walking;window.JourneyFilms.own(on&&walking);
  box.classList.toggle('journeyFree',on&&walking);signs();wakeSigns()
 }
 function step0(){
  held.clear();push=0;walking=true;theatre.hidden=true;box.classList.remove('journeyObject');
  J.flyby({world:here.id,keys:[{eye:[0,2,0],aim:[0,2,-1]}],drive,stand:stood});canvas.focus?.({preventScroll:true});show()
 }
 const stood=()=>{const m=new Map();for(const p of J.plans().values())if(p.object&&!p.hidden&&!m.has(p.world+'/'+p.station))m.set(p.world+'/'+p.station,p.world+'/'+p.station+'/'+p.object);
  if(!walking){const p=plan(current());if(p?.object)m.set(p.world+'/'+p.station,p.world+'/'+p.station+'/'+p.object)}return m};
 let standKey='',standMap=null;const standing=()=>{window.JourneyFilms.stay();if(!on)return null;const key=walking+'|'+(walking?'':current()?.uid)+'|'+J.plans().size;if(key!==standKey){standKey=key;standMap=stood()}return standMap};
 function begin(){
  if(on||!S.show||!J.init()||!S.d.spatial||sampler)return false;
  const flying=S.busy,q=ways.last?{...ways.last,p:ways.last.p.clone()}:null,p=plan(current()),w=J.world(p.world);home={i:S.i,k:S.k};
  if(!flying)melt();if(flying)cancelMovie();haltMedia();on=true;act=null;high=null;started=true;
  here=room(w.id);const from=q||C.pose(J.stop(current()).rest());
  if(w.hub){
   const look=V(...ROOMS.garden.look),at=first();Object.assign(me,{x:at[0],z:at[1],y:0,yaw:Math.atan2(-(look.x-at[0]),-(look.z-at[1])),pitch:.03,fov:LENS});
   step0();const to=C.toShot(pose()),d=from.p.distanceTo(to.eye),keys=[{t:0,get:C.still(C.toShot(from))},{t:1,get:C.still(to)}];
   if(motionOK()&&d>.3){const slow=ways.calmer(keys,clamp(1400+d*170,1800,5200),95);act={kind:'ride',keys,ms:slow?.ms||clamp(1400+d*170,1800,5200),slow,clock:0,done(){}}}
  }else{step0();settleAt(here,from)}
  tell(here,true);hint();near();return true
 }
 function first(){
  const look=ROOMS.garden.look,h=hub(),folk=[...window.JourneyCompany?.people?.values()||[]].filter(p=>p.on&&p.where?.includes(h)).map(p=>p.f.state);
  const well=ROOMS.garden.stand.map(a=>{const d=Math.atan2(look[0]-a[0],look[2]-a[1]);let k=99;for(const p of folk){const l=Math.hypot(p.x-a[0],p.z-a[1]);if(l<1.2||Math.abs(short(Math.atan2(p.x-a[0],p.z-a[1])-d))<.62)k=Math.min(k,l)}return [a,k]});
  return (well.find(x=>x[1]>6)||well.sort((a,b)=>b[1]-a[1])[0])[0]
 }
 let getting=null;
 function near(){
  if(getting)return;const list=[...places()].filter(id=>!rooms.has(id));const one=()=>{if(!on){getting=null;return}if(!walking||act||push||held.size||idle<.6){getting=setTimeout(one,300);return}const id=list.shift();if(!id){getting=null;return}room(id);const l=inWorld(id);let i=0;const next=()=>{if(!on||i>=l.length){getting=setTimeout(one,200);return}if(act){getting=setTimeout(next,300);return}Promise.resolve(J.prewarm(l[i++])).then(()=>getting=setTimeout(next,60),()=>getting=setTimeout(next,60))};next()};
  getting=setTimeout(one,1200)
 }
 const dark=make('div',{id:'freeDark'});box.append(dark);
 function leap(id){
  const w=REG.worlds[id].way==='cut'?id:REG.hub;if(act?.kind==='dark')return;act={kind:'dark'};dark.classList.add('on');
  setTimeout(()=>{if(!on||!walking){dark.classList.remove('on');return}
   high=null;ways.high(false);const r=room(w),g=r.w.hub?null:ways.gate(r.w,true);act=null;
   if(g){const e=into(r.w,g.eye),d=into(r.w,g.aim).sub(e).setY(0).normalize();settleAt(r,C.pose({...g,eye:V(e.x+d.x*1.5,e.y,e.z+d.z*1.5).applyMatrix4(r.w.matrix)}))}
   else{const at=first(),look=V(...ROOMS.garden.look);settleAt(r,C.pose({eye:V(at[0],EYE,at[1]),aim:look,fov:LENS}))}
   act=null;tell(r,true);show();setTimeout(()=>dark.classList.remove('on'),260)},motionOK()?380:0)
 }
 function enter(id){
  if(!on||!walking)return;if(REG.worlds[id].way==='cut'||here.w.cfg.way==='cut'){leap(id);return}const r=room(id),c=ROOMS[id]||{};if(r===here&&!high)return;
  const g=r.w.hub?null:ways.gate(r.w,true);let at,look;
  if(r.w.hub){const d=ways.through(here.id,false).at(-1).eye;at=[d.x,d.z];look=V(0,2.6,0)}
  else{const e=into(r.w,g.eye),a=into(r.w,g.aim),d=a.clone().sub(e).setY(0).normalize();at=[e.x+d.x*1.5,e.z+d.z*1.5];look=c.look?V(...c.look):a}
  if(!r.g.none)at=stand(r,at,4);
  if(!ROOMS[id]?.soft)tell(r,true);
  if(high){const w=high;high=null;ways.high(false);if(r===here){back(w);return}}
  ride({r,at,look,shot:null},()=>{})
 }
 function open(t,n=0){if(!on)return;select(S.d.slides.indexOf(t.items[n]),0)}
 function select(i,k){haltMedia();if(high){high=null;ways.high(false)}repaint();melt();if(!motionOK()&&walking){walking=false;act=null;forget();show()}
  leaving=true;try{before.select(i,k,'start')}finally{leaving=false}}
 let leaving=false;
 function leg(b){
  if(!on||!walking)return null;const r=here,q=ways.last,s=C.toShot(pose()),flat=b.rest(),e=into(b.world,flat.eye),R=room(b.world.id);walking=false;act=null;show();forget();
  const sheeted=b.sheet,a={world:r.w,station:b.station,key:'free',uid:null,plan:{index:-1,content:'world',shot:'auto',walkers:[],cues:[],travel:{kind:'auto'}},object:null,wantsSheet:false,restName:'wide',rest:()=>s,shots:{wide:()=>s},spot:b.spot,base:b.base,yaw:b.yaw,L:b.L,sheet:sheeted};
  const near=r.g.none&&r===R?null:stand(R,[e.x,e.z],5);let keys=null;
  try{keys=road(r,{r:R,at:near||[e.x,e.z],look:into(b.world,flat.aim),shot:b.rest})}catch(x){console.warn('journey: free tour, the way to '+b.key+': '+x.message)}
  if(!keys){keys=[{t:0,get:()=>s},{t:1,get:b.rest}];keys.marks=['a','b'];keys.ms=2400}
  if(q)keys[0]={t:0,get:C.still(C.toShot(q))};return {a,keys}
 }
 function out(){
  if(!on||walking)return;if(S.busy){before.step(1);return}
  const s=J.stop(current()),q=J.mode==='idle'?C.pose(s.rest()):{...ways.last,p:ways.last.p.clone()};haltMedia();if(J.mode!=='idle')melt();here=room(s.world.id);act=null;high=null;
  step0();settleAt(here,q,1);tell(here,true);
  const t=here.stops.find(x=>x.card&&x.items.includes(current()));
  if(t&&!here.g.none){const p=stand(here,[t.at.x+Math.sin(t.yaw)*(t.big?4.4:2.5),t.at.z+Math.cos(t.yaw)*(t.big?4.4:2.5)],2);me.x=p[0];me.z=p[1];me.y=level(here,...p)??me.y;me.yaw=Math.atan2(-(t.at.x-p[0]),-(t.at.z-p[1]));me.pitch=0;act=motionOK()?{kind:'blend',from:q,k:0,secs:1.3}:null}
 }
 function resume(){
  if(!on)return;const {i,k}=home;
  if(walking){select(i,k);on=false}
  else{on=false;forget();if(S.i!==i)before.select(i,k,true);else if(S.k!==k)before.select(i,k);else{J.nowAt(current(),S.k)}}
  home=null;show()
 }
 function escape(){
  if(!walking){out();return}
  if(high){back(high);return}if(act?.kind==='ride'||act?.kind==='dark')return;if(act){act=null;return}
  if(!here.w.hub)enter(REG.hub);else walkTo(...first())
 }
 const over=a=>{const o=hub().raw.overview||{radius:50,height:43,fov:46};return {eye:V(Math.sin(a)*o.radius,o.height,Math.cos(a)*o.radius),aim:V(0,-1,0),fov:o.fov}};
 function above(){
  if(high){back(high);return}if(act?.kind==='ride')return;act=null;const from=pose(),a=Math.atan2(from.p.x,from.p.z),w=here.w,h=hub();high={angle:a,want:a};
  if(!motionOK()){melt();ways.high(true);return}
  const keys=[{t:0,get:C.still(C.toShot(from))},{t:.45,get:C.still({eye:from.p.clone().multiplyScalar(1.15).setY(13),aim:V(0,1,0),fov:50})},{t:1,get:C.still(over(a))}];
  act={kind:'ride',keys,ms:1900,clock:0,light:t=>[w,h,ease(t)],done(){ways.high(true)}}
 }
 function back(h){
  const from=C.pose(over(h.angle)),w=here.w;high=null;ways.high(false);if(!motionOK()){melt();return}
  act={kind:'ride',keys:[{t:0,get:C.still(C.toShot(from))},{t:.62,get:C.still({eye:pose().p.clone().multiplyScalar(1.1).setY(12),aim:pose().p.clone(),fov:52})},{t:1,get:()=>C.toShot(pose())}],ms:2300,clock:0,light:t=>[hub(),w,ease(t)],done(){}}
 }
 const cam=new T.PerspectiveCamera(50,16/9,.1,900),ray=new T.Raycaster();
 function look(e,w=here.w){const b=canvas.getBoundingClientRect();C.apply(cam,ways.last);ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const inv=w.matrix.clone().invert();return {o:ray.ray.origin.clone().applyMatrix4(inv),d:ray.ray.direction.clone().transformDirection(inv)}}
 const onSheet=(l,at,yaw,w,h)=>{const n=V(Math.sin(yaw),0,Math.cos(yaw)),k=l.d.dot(n);if(k>=-.02)return null;const s=at.clone().sub(l.o).dot(n)/k;if(s<=0)return null;const p=l.o.clone().addScaledVector(l.d,s).sub(at);return Math.abs(p.x*n.z-p.z*n.x)<w/2&&Math.abs(p.y)<h/2?s:null};
 function hidden(l,far,w=here.w){
  const m=w.root.matrixWorld,r=ray;r.ray.origin.copy(l.o).applyMatrix4(m);r.ray.direction.copy(l.d).transformDirection(m);r.near=.2;r.far=far-.35;let hit=false;
  const go=o=>{if(hit||!o.visible||o.name==='free'||o.name.startsWith('film:'))return;if(o.isMesh&&!(o.isInstancedMesh&&o.count>1500)&&!o.isSkinnedMesh){const q=[].concat(o.material)[0];if(!q.transparent&&q.depthWrite!==false&&r.intersectObject(o,false).length)hit=true}for(const c of o.children)go(c)};
  for(const c of w.root.children)go(c);r.near=0;r.far=1e9;return hit
 }
 function under(e){
  if(!here||high||act?.kind==='ride')return null;const l=look(e),list=[];
  for(const t of here.stops){
   if(t.card){const s=onSheet(l,t.at,t.yaw,t.width,t.width*9/16)||!t.big&&onSheet(l,t.at,t.yaw+PI,t.width,t.width*9/16);if(s)list.push({far:s,stop:t});else{const v=t.at.clone().sub(l.o),q=v.dot(l.d);if(q>9&&v.addScaledVector(l.d,-q).length()<q*.02)list.push({far:q,stop:t})}}
   if(t.thing){const v=t.thing.clone().sub(l.o),s=v.dot(l.d);if(s>.4&&v.addScaledVector(l.d,-s).length()<t.reach)list.push({far:s,stop:t})}
  }
  for(const f of window.JourneyFilms.of(here.id)){if(!f.group.visible)continue;const s=onSheet(l,f.place,f.yaw,f.width,f.width*9/16);if(s)list.push({far:s,film:f})}
  if(here.w.hub)for(const id of places()){const g=id!==REG.hub&&hub().raw.gateBox?.(id);if(!g)continue;const p=g.map(q=>V(...q)),mid=p.reduce((a,b)=>a.add(b),V()).multiplyScalar(1/p.length),n=mid.clone().setY(0).normalize(),k=l.d.dot(n);if(k<=0)continue;const s=mid.clone().sub(l.o).dot(n)/k,h=l.o.clone().addScaledVector(l.d,s);if(s>0&&Math.abs((h.x-mid.x)*n.z-(h.z-mid.z)*n.x)<1.5&&h.y>0&&h.y<3.6)list.push({far:s,gate:id})}
  list.sort((a,b)=>a.far-b.far);for(const x of list.slice(0,3))if(!hidden(l,x.far-(x.stop&&!x.stop.card?.5:0)))return x;
  return null
 }
 const mark=make('i',{className:'freeMark',hidden:true});
 function press(e){
  if(high){return}
  const x=under(e);if(x?.stop){open(x.stop);return}if(x?.film){window.JourneyFilms.play(x.film,here.id);return}if(x?.gate){enter(x.gate);return}
  if(act?.kind==='ride')return;const l=look(e),m=here.g.meet?.(l.o,l.d,me.y,here.id==='wonders'?60:48);if(m&&walkTo(m.x,m.z)){const b=box.getBoundingClientRect();mark.style.left=e.clientX-b.left+'px';mark.style.top=e.clientY-b.top+'px';mark.hidden=false;mark.classList.remove('go');void mark.offsetWidth;mark.classList.add('go')}
 }
 let down=null,lastLook=0;
 canvas.addEventListener('pointerdown',e=>{if(!on||!walking||e.button)return;down={x:e.clientX,y:e.clientY,yaw:me.yaw,pitch:me.pitch,far:0,angle:high?.want};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{
  if(!on||!walking)return;
  if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;down.far=Math.max(down.far,Math.hypot(dx,dy));if(down.far<6)return;grip=true;hush();const k=me.fov*PI/180/canvas.getBoundingClientRect().height*1.15;
   if(high)high.want=down.angle-dx*.006;else if(act?.kind!=='ride'){if(act?.kind==='path')act.loose=true;me.yaw=short(down.yaw+dx*k);me.pitch=clamp(down.pitch+dy*k,-.75,.6)}return}
  if(performance.now()-lastLook<110)return;lastLook=performance.now();const x=under(e);canvas.style.cursor=x?'pointer':high?'grab':'';point(x)
 });
 let quiet=0;const wakeSigns=()=>{ui.classList.remove('quiet');clearTimeout(quiet);quiet=setTimeout(()=>{if(on&&!walking)ui.classList.add('quiet')},2800)};box.addEventListener('pointermove',wakeSigns);
 const loose=e=>{if(!down)return;const d=down;down=null;grip=null;if(e.type==='pointerup'&&d.far<6)press(e)};canvas.addEventListener('pointerup',loose);canvas.addEventListener('pointercancel',loose);
 canvas.addEventListener('wheel',e=>{if(!on||!walking)return;e.preventDefault();if(high||act?.kind==='ride')return;if(act?.kind==='path')act=null;hush();push=clamp(push-Math.sign(e.deltaY)*Math.min(1,Math.abs(e.deltaY)/100)*.7,-1.6,3)},{passive:false});
 const ui=make('div',{id:'freeUi'}),names=make('div',{id:'freeNames'}),tag=make('div',{className:'freeTag',hidden:true}),say=make('div',{className:'freeSay',hidden:true});
 const sign=(cls,text,key,fn)=>{const b=make('button',{type:'button',className:'freeSign '+cls,hidden:true});b.innerHTML='<b></b><kbd></kbd>';b.firstChild.textContent=text;b.lastChild.textContent=key;b.lastChild.hidden=!key;b.onclick=e=>{e.stopPropagation();b.blur();fn()};ui.append(b);return b};
 const go=sign('go','סיור חופשי','T',()=>begin()),talk=sign('talk','הרצאה','←',()=>{started=true;signs();before.step(1)}),carry=sign('talk stay','להמשיך את ההרצאה','←',()=>resume()),leave=sign('back','חזרה אל החדר','Esc',()=>out());
 ui.append(names,tag,say,mark);box.append(ui);
 function signs(){
  const first=S.show&&!on&&!started&&JourneyFreeWanted()&&S.k===0&&S.i===S.d.slides.findIndex(onRoute);
  go.hidden=talk.hidden=!first;carry.hidden=!on;leave.hidden=!on||walking;leave.firstChild.textContent=!walking&&on&&plan(current())?.world===REG.hub?'חזרה אל הגן':'חזרה אל החדר';if(!on||!walking){names.replaceChildren();tag.hidden=say.hidden=true}
 }
 let sayTimer=0,glow=null;
 function hint(){say.textContent='גוררים כדי להסתכל · לחיצה על הרצפה הולכת · לחיצה על שער, על דף או על מסך פותחת · הגלגלת מתקרבת · G מפה · Esc אחורה';say.hidden=false;say.classList.remove('off');clearTimeout(sayTimer);sayTimer=setTimeout(hush,11000)}
 const hush=()=>{if(!say.hidden){say.classList.add('off')}};
 function point(x){
  glow=x?.stop||null;
  const text=x?.stop?x.stop.title:x?.film?x.film.title:'';tag.hidden=!text;tag.textContent=text;if(text){const c=x.stop?(x.stop.card?x.stop.at.clone().add(V(0,-x.stop.width*9/32-.1,0)):x.stop.thing):x.film.place.clone().add(V(0,-x.film.width*9/32-.2,0));tag.spot=c}
 }
 function name(id,text,fn){let b=names.querySelector('[data-id="'+id+'"]');if(!b){b=make('button',{type:'button',textContent:text});b.dataset.id=id;b.onclick=e=>{e.stopPropagation();b.blur();fn()};names.append(b)}return b}
 function put(e,v){const q=v.clone().applyMatrix4(cam.matrixWorldInverse);if(q.z>-.4)return false;q.applyMatrix4(cam.projectionMatrix);if(Math.abs(q.x)>.96||Math.abs(q.y)>.95)return false;e.style.left=(50+q.x*50).toFixed(2)+'%';e.style.top=(50-q.y*50).toFixed(2)+'%';return true}
 const placeOf=id=>{const c=REG.worlds[id].place,a=c.angle*PI/180;return new T.Matrix4().makeTranslation(Math.sin(a)*c.distance,0,-Math.cos(a)*c.distance)};
 let low=[];
 function edge(b,v){const q=v.applyMatrix4(cam.matrixWorldInverse),h=Math.tan(cam.fov*PI/360),d=Math.max(1,-q.z);let x=q.x/(d*h*16/9),y=q.y/(d*h);if(q.z>-1){x=Math.sign(q.x||1)*Math.min(1,Math.abs(q.x)/30);y=-1}
  x=clamp(x,-.9,.9);y=clamp(y,-.76,.86);const to=y>0?-.125:.125;while(low.some(o=>Math.abs(o[0]-x)<.24&&Math.abs(o[1]-y)<.12))y+=to;low.push([x,y]);b.hidden=false;b.classList.add('far');b.style.left=50+x*50+'%';b.style.top=50-y*50+'%'}
 function view(q,light){
  low=[];C.apply(cam,q);const list=new Map(),moving=act?.kind==='ride';
  if(!moving&&(high||here.w.hub)){for(const id of places())if(id!==REG.hub||high)list.set(id,[REG.worlds[id].label,()=>enter(id)]);if(high)for(const id of far())list.set(id,[REG.worlds[id].label,()=>enter(id)])}
  else if(!moving)list.set('out',['אל הגן',()=>enter(REG.hub)]);
  for(const b of [...names.children])if(!list.has(b.dataset.id))b.remove();
  for(const [id,[text,fn]] of list){
   const b=name(id,text,fn);let v,ok=true;
   if(REG.worlds[id]?.way==='cut'){edge(b,V(0,3.2,0).applyMatrix4(placeOf(id)));continue}
   if(id==='out'){v=doorOf(here).setY(2.5+(level(here,doorOf(here).x,doorOf(here).z)||0)).applyMatrix4(here.w.matrix)}
   else if(id===REG.hub)v=V(0,5.6,0);
   else{const g=ways.through(id,true)?.[1].eye;if(!g){b.hidden=true;continue}v=g.clone().setY(high?3.9:3.75);
    if(!high){const a=q.p,dx=v.x-a.x,dz=v.z-a.z,l=Math.hypot(dx,dz),k=-(a.x*dx+a.z*dz)/(l*l);ok=!(k>0&&k<1&&Math.abs(a.x*dz-a.z*dx)/l<1.6)}}
   const seen=ok&&put(b,v);b.hidden=!seen
  }
  if(!tag.hidden&&(moving||high||!put(tag,tag.spot.clone().applyMatrix4(here.w.matrix))))tag.hidden=true;
  for(const r of rooms.values())for(const t of r.stops)t.paper?.color.setScalar((t===glow?1.35:.92)*(r.w.env.paper??.8))
 }
 const before={step:window.step,edge:window.edge,command:window.command,select:window.selectSlide,rest:window.restStage,leave:window.leave,toggle:J.toggle,begin:window.begin};
 const F=window.JourneyFilms;
 window.step=function(dir){
  if(F.showing){F.press(dir);return}
  if(on&&walking){if(dir>0)resume();else escape();return}
  if(!on&&!started&&S.show&&dir>0){started=true;signs()}
  return before.step(dir)
 };
 window.edge=function(dir){
  if(!on||walking)return before.edge(dir);
  const p=plan(current()),l=route().filter(x=>plan(x)?.world===p.world&&plan(x).station===p.station),n=l.indexOf(current())+dir;
  if(l[n]&&n>=0)before.select(S.d.slides.indexOf(l[n]),dir<0?source(l[n])?.steps||0:0,true,dir===1);else out()
 };
 window.selectSlide=function(i,k,journey,...more){if(on&&walking&&!leaving){select(i,k||0);return}return before.select(i,k,journey,...more)};
 window.restStage=function(){if(on&&walking)return;before.rest();if(S.show)signs()};
 window.leave=function(){if(on){on=walking=false;home=null;high=null;ways.high(false);act=null;forget();show()}started=false;F.close();before.leave();signs()};
 window.begin=function(...x){started=false;const r=before.begin(...x);signs();return r};
 const survey=window.atriumTour.survey;window.atriumTour.survey=function(...x){if(on&&walking){above();return}return survey.apply(this,x)};
 document.querySelector('#exitShow').onclick=()=>window.leave();
 J.toggle=function(){return on&&walking?false:before.toggle()};
 window.command=function(key,code){
  if(F.showing&&key==='escape'){F.close();return true}
  if((key==='t'||key==='א'||code==='KeyT')&&S.show&&(on||JourneyFreeWanted())){if(on)resume();else begin();return true}
  if(on&&key==='escape'){escape();return true}
  if(on&&walking){if(key==='g'){above();return true}if(key==='home'){enter(REG.hub);return true}if(key.length===1&&!'mbpf'.includes(key))return true}
  return before.command(key,code)
 };
 const ARROWS=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const CLICK=45;let tap=null,taps=[];
 const up=e=>{
  held.delete(e.key);const t=tap;tap=null;if(!t||t.key!==e.key||!on||!walking||F.showing)return;const ms=e.timeStamp-t.at,forward=e.key==='ArrowLeft'||e.key==='ArrowDown';
  if(ms<CLICK){me.turn=me.speed=0;if(forward)resume();else escape();return}
  taps=forward&&ms<190?[...taps.filter(x=>e.timeStamp-x<1100),e.timeStamp]:[];if(taps.length>=3){taps=[];resume()}
 };
 const key=e=>{
  if(!S.show||document.querySelector('#dialog').open||e.ctrlKey||e.altKey||e.metaKey||e.target?.matches?.('textarea,input,select'))return;
  const eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(F.showing){if(F.key(e))eat();return}
  if(window.JourneyRoute?.key(e)){eat();return}
  if(e.code==='KeyV'&&!e.repeat&&(on||JourneyFreeWanted())){const w=on&&walking?here.id:plan(current())?.world,f=!S.busy&&(on&&walking?F.row(w)[0]:F.forStop(current()));if(f){eat();F.play(f,w)}return}
  if(!on||!walking)return;
  if(ARROWS.includes(e.key)){eat();if(!e.repeat)tap={key:e.key,at:e.timeStamp};else tap=null;if(!high){held.add(e.key);if(act?.kind==='path')act=null;hush()}}
  else if(e.key==='F5'){eat();resume()}
  else if(['KeyC','KeyZ'].includes(e.code))eat()
 };
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',up,true);window.addEventListener('blur',()=>held.clear());
 const listen=()=>{try{frame.contentWindow.addEventListener('keydown',key,true)}catch{}};frame.addEventListener('load',listen);listen();
 document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement&&S.show)navigator.keyboard?.lock?.(['Escape']).catch(()=>{});else navigator.keyboard?.unlock?.()});
 const lecture=e=>{
  if(on||!S.show||S.busy||F.showing||J.mode!=='rest'||!ways.last||e.target?.closest?.('button,select,#portal,#liveTools,#journeyPins'))return null;
  const w=J.world(plan(current()).world),l=look(e,w);let best=null;for(const f of [...F.of(w.id),F.near()]){if(!f?.group.visible)continue;const s=onSheet(l,f.place,f.yaw,f.width,f.width*9/16);if(s&&(!best||s<best.far))best={far:s,f,w}}
  return best&&!hidden(l,best.far,w)?best:null
 };
 box.addEventListener('click',e=>{const x=lecture(e);if(!x)return;e.preventDefault();e.stopImmediatePropagation();const l=F.row(x.w.id);F.play(x.f,x.w.id);if(l.length>1&&F.near()===x.f&&e.shiftKey)F.choose()},true);
 let hovered=0,hand=false;box.addEventListener('pointermove',e=>{if(on||performance.now()-hovered<140)return;hovered=performance.now();const x=lecture(e);if(x){hand=true;box.style.cursor='pointer'}else if(hand){hand=false;box.style.cursor=''}});
 window.JourneyFree={leg,hidden,onSheet,stand:standing,get on(){return on},get walking(){return walking},get moving(){return on&&walking&&(!!act||!!push||held.size>0||!!grip)},get here(){return here?.id},get high(){return !!high},get act(){return act?.kind||null},me,home:()=>home,begin,resume,enter,open:id=>{for(const r of rooms.values())for(const t of r.stops)if(t.items.some(x=>x.id===id))return open(t,t.items.findIndex(x=>x.id===id))},rooms,room,under,walkTo,look};
 setInterval(()=>{if(S.d&&S.show&&J.gpu&&JourneyFreeWanted())for(const w of J.worlds.values())F.hang(w)},700);
 signs()
})();
