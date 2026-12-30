
window.JourneyCompany=(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,clamp}=K,P=window.JourneyPlaces,PI=Math.PI,Y=V(0,1,0);
 const J=()=>window.JOURNEY,F=()=>window.JourneyLookdev.figure,REG=window.JOURNEY_REGISTRY;
 const people=new Map(),lands=new Map(),A=V(),Bv=V();
 let blind=false,leaving=null,clock=0,frame=0,seen=-1,riding=false,slide=null,trips=0;
 const entries=()=>typeof S!=='undefined'&&S.d?.journey?.cast||[];
 const land=w=>{let l=lands.get(w.raw);if(!l)lands.set(w.raw,l=P.of(w.id,w.raw));return l};
 const turnOf=w=>Math.atan2(w.matrix.elements[8],w.matrix.elements[10]);
 const out=(w,p)=>V(p[0],land(w).height(p[0],p[1]),p[1]).applyMatrix4(w.matrix);
 const into=(w,v)=>{A.copy(v).applyMatrix4(Bm.copy(w.matrix).invert());return [A.x,A.z]};
 const Bm=new T.Matrix4();
 const wrapAdapt=window.JourneyAdapt.world;
 const listen=raw=>{const own=raw.update;raw.update=(dt,t,info)=>{own(dt,t,info);tick(dt,t)};return raw};
 window.JourneyAdapt.world=(w,id)=>listen(wrapAdapt(w,id));
 function person(id){
  const painted=!!window.JourneyPainted?.wants(entries().find(e=>e.id===id)),c=entries().find(e=>e.id===id&&(painted||REG.figures[e.figure]?.make==='person'));if(!c)return null;
  const key=JSON.stringify([c.like,c.look,c.name,c.name_en,painted]);let p=people.get(id);
  if(p&&p.key===key){p.entry=c;return p}
  if(p){p.f.dispose();p.root.removeFromParent()}
  const e=F().dress(c),f=(painted?window.JourneyPainted:F()).create(T,e,{lod:'far',label:false,receiveShadow:true}),root=new T.Group();root.add(f.group);root.name='person:'+id;
  p={id,key,entry:c,f,e,root,on:false,where:[],goal:null,next:null,glance:0,noticed:-99,named:0,eyes:'',mark:V(),seed:[...id].reduce((a,q)=>a*31+q.charCodeAt(0)>>>0,7)%997/997,speak:0};
  Object.defineProperty(root,'visible',{configurable:true,get:()=>p.on&&p.where.some(w=>w.root.visible),set(){}});
  p.look={local:V()};
  people.set(id,p);J().scene?.add(root);
  if(painted)return p;
  let chain=Promise.resolve();for(const l of [F().LOD.mid,F().LOD.near])chain=chain.then(()=>new Promise(r=>setTimeout(r,90))).then(()=>F().prepare(T,[e],null,[l]));
  return p
 }
 const at=p=>{const s=p.f.state;return Bv.set(s.x,s.y,s.z)};
 function spot(w,o,s){
  if(typeof o.place==='string'){
   const m=/^([\w:]+)(?:([+-][\d.]+)(?:,([+-]?[\d.]+))?)?$/.exec(o.place),q=m&&land(w).named(m[1],[m[2]&&+m[2],m[3]&&+m[3]]);
   if(q)return q;console.warn('journey: no place '+o.place+' in '+w.id)
  }
  if(Array.isArray(o.frame)&&s){
   const q=s.rest(),f=q.aim.clone().sub(q.eye).setY(0).normalize(),k=Math.atan((o.frame[0]*2-1)*Math.tan(q.fov*PI/360)*16/9),d=o.frame[1]||10,c=Math.cos(k)*d,r=Math.sin(k)*d;
   return {at:into(w,V(q.eye.x+f.x*c-f.z*r,0,q.eye.z+f.z*c+f.x*r))}
  }
  if(Array.isArray(o.at))return {at:s?into(w,s.L([o.at[0],0,o.at.at(-1)])):[o.at[0],o.at.at(-1)]};
  return s?{at:into(w,s.L([2.95,0,.35]))}:null
 }
 function goal(p,s){
  const e=s.plan.walkers.find(w=>w.cast===p.id),h=p.entry.home,o=e||h;
  if(!o||o.do==='away')return {key:'away',away:true};
  const id=e?s.world.id:h.world;
  if(!e&&!J().worlds.has(id))return {key:'away',away:true};
  const w=e?s.world:J().world(id);if(e)land(w).floor=w.raw.stations[s.station]?.at?.[1]||0;const q=spot(w,o,e&&s);if(!q)return {key:'away',away:true};
  const g={key:JSON.stringify([id,e?s.key:'',o]),w,do:o.do||'stand',look:o.look??(q.seat?'none':'camera'),seat:q.seat,at:[...q.at],u:q.u,side:q.side,speed:o.speed,when:o.when??.5,s:w===s.world?s:null};
  if(!q.seat||o.do==='stand')g.seat=undefined;
  if(g.s)aside(g,p,!!e);
  if(g.away)return g;
  if(o.do==='walk'&&o.from!==undefined)g.from=spot(w,Array.isArray(o.from)?{at:o.from}:{place:o.from},e&&s);
  g.yaw=o.yaw!==undefined?o.yaw+(e?s.yaw:turnOf(w)):q.yaw!==undefined?q.yaw+turnOf(w):null;
  return g
 }
 function sight(s,w){
  const eye=into(w,s.rest().eye),list=[];
  if(s.wantsSheet){const y=s.sheet.yaw,h=s.sheet.width/2,c=s.sheet.at;list.push([-1,1].map(k=>into(w,V(c.x+Math.cos(y)*h*k,0,c.z-Math.sin(y)*h*k))))}
  if(s.object){const o=into(w,V().setFromMatrixPosition(s.object.matrix)),d=Math.hypot(o[0]-eye[0],o[1]-eye[1])||1,r=s.object.raw.footprint.r;list.push([-1,1].map(k=>[o[0]-(o[1]-eye[1])/d*r*k,o[1]+(o[0]-eye[0])/d*r*k]))}
  const seg=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],k=clamp(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1));return Math.hypot(p[0]-a[0]-x*k,p[1]-a[1]-z*k)};
  const side=(p,a,b)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  return p=>{
   if(Math.hypot(p[0]-eye[0],p[1]-eye[1])<1.7)return true;
   return list.some(([a,b])=>{const i=side(p,eye,a),j=side(p,a,b),k=side(p,b,eye);return i>=0&&j>=0&&k>=0||i<=0&&j<=0&&k<=0||seg(p,eye,a)<.42||seg(p,eye,b)<.42||seg(p,a,b)<.35})
  }
 }
 function aside(g,p,asked){
  const l=land(g.w),covers=sight(g.s,g.w),bad=(x,z)=>covers([x,z])||!g.seat&&l.solid(x,z);
  if(!bad(...g.at))return;
  if(g.seat){Object.assign(g,{key:'away',away:true});return}
  const q=P.free(g.at,bad,4.5);
  if(bad(...q)){Object.assign(g,{key:'away',away:true});console.warn('journey: no free place for '+p.id+' at '+g.s.key);return}
  if(asked)g.moved=+Math.hypot(q[0]-g.at[0],q[1]-g.at[1]).toFixed(2);g.at=q;delete g.u
 }
 function facing(p,g){
  if(g.yaw!==null&&g.yaw!==undefined)return g.yaw;
  const v=target(p,g.look==='camera'?'camera':g.look,g),q=out(g.w,g.at);return v?Math.atan2(v.x-q.x,v.z-q.z):turnOf(g.w)
 }
 function target(p,name,g){
  const s=g.s;
  if(name==='camera')return s&&!riding?s.rest().eye.clone():J().cam.position.clone();
  if(name==='sheet'||name==='content'&&s?.wantsSheet)return s?s.sheet.at.clone():null;
  if(name==='object'||name==='content')return s?.object?V().setFromMatrixPosition(s.object.matrix).add(V(0,Math.min(1.3,s.object.raw.footprint.h*.6),0)):s?s.sheet.at.clone():null;
  const w=g.w&&land(g.w).watch[name];if(w)return w.clone().applyMatrix4(g.w.matrix);
  const o=people.get(name);if(o?.on){const q=o.f.state;return V(q.x,q.y+(o.f.state.mode==='sit'?.72:.93)*o.e.height,q.z)}
  if(o?.goal?.at)return out(o.goal.w,o.goal.at).setY(1.6);
  return null
 }
 function put(p,g,start){
  p.next=null;p.goal=g;p.eyes='';p.road=null;
  if(g.away){p.on=false;p.where=[];return}
  const from=start&&g.from,q=out(g.w,from?from.at:g.at);
  p.on=true;p.where=[g.w];p.set=from?'off':null;
  p.f.standAt(q,from?Math.atan2(...(b=>[b.x-q.x,b.z-q.z])(out(g.w,g.at))):facing(p,g));
  if(g.seat&&!from)p.f.sit({height:g.seat,now:true});
  p.f.update(0,clock);shine(p,true)
 }
 const line=(w,list)=>list.map(q=>out(w,q));
 function go(p,g,speed){
  if(p.f.painted){put(p,g);return}
  const w=g.w,l=land(w),here=into(w,at(p)),a=g.from||{};
  const way=g.u!==undefined&&a.u!==undefined&&l.along?l.along(a,g):P.soften(P.route(here,g.at,l.solid),l.solid);
  p.next=null;p.goal=g;p.where=[w];p.set=null;march(p,g,line(w,way).slice(1),speed||g.speed||p.e.gait.speed*.88)
 }
 function march(p,g,points,speed){
  p.road=points;
  p.f.walkTo(points,Math.min(speed,1.55),{facing:facing(p,g),onArrive(){p.road=null;p.where=[g.w];if(g.seat)p.f.sit({height:g.seat})}})
 }
 const ring=(q,r)=>V(Math.sin(q)*r,0,-Math.cos(q)*r),GATE=[14.7,17.3];
 function lead(p,a,b,g,ms){
  const hub=J().world(REG.hub),q=w=>w.cfg.place.angle*PI/180,points=[],plain=!hub.raw.ring?.gates;
  if(!p.on||!p.where.includes(a.world))put(p,{key:'',w:a.world,at:into(a.world,a.L([.4,0,3.9])),yaw:0,look:'none',s:null});
  let here=at(p).clone();
  const walk=(w,to)=>{const l=land(w);points.push(...line(w,P.soften(P.route(into(w,here),into(w,to),l.solid),l.solid)).slice(points.length?0:1));here=points.at(-1).clone()};
  const door=w=>w.raw.door?V(w.raw.door[0],0,w.raw.door[2]).applyMatrix4(w.matrix).setY(0):ring(q(w),w.cfg.place.distance-w.cfg.place.radius*.92);
  const pass=(w,back)=>{const two=GATE.map(r=>ring(q(w),r)),road=Math.hypot(door(w).x,door(w).z)>GATE[1]+.3;if(plain)return;if(back){if(road)points.push(two[1]);here=two[0];points.push(here.clone())}else{walk(hub,two[0]);if(road){points.push(two[1]);here=two[1].clone()}}};
  if(!a.world.hub){walk(a.world,door(a.world));pass(a.world,true)}
  if(!b.world.hub){pass(b.world,false);const d=door(b.world);points.push(out(b.world,into(b.world,d)));here=d}
  walk(b.world,out(g.w,g.at));
  let L=0,o=at(p).clone();for(const v of points){L+=Math.hypot(v.x-o.x,v.z-o.z);o=v}
  p.next=null;p.goal=g;p.set=null;p.where=[a.world,b.world];if(!a.world.hub&&!b.world.hub)p.where.push(hub);
  p.led={metres:+L.toFixed(1),speed:clamp(L/(ms*.9/1000),.95,1.5)};march(p,g,points,p.led.speed)
 }
 function sees(w,v,h=1.8){
  if(blind||!w||w!==leaving&&(!w.near||!w.root.visible&&J().mode!=='rest'))return false;
  const cam=J().cam;for(const y of [0,h*.5,h])for(const x of [0]){A.copy(v);A.y+=y;const d=A.distanceTo(cam.position);A.project(cam);if(d<1.4||A.z<1&&Math.abs(A.x)<1.08+.6/d&&Math.abs(A.y)<1.1)return true}
  return false
 }
 function swap(p){
  const g=p.next,cur=at(p).clone(),now=p.on&&p.where.some(w=>sees(w,cur)),then=!g.away&&(sees(g.w,out(g.w,g.at))||g.from&&sees(g.w,out(g.w,g.from.at)));
  if(!now&&!then){put(p,g,true);return}
  if(p.f.painted){
   if(!g.away&&p.on&&p.where[0]===g.w&&cur.distanceTo(out(g.w,g.at))<.06){p.next=null;p.goal=g;p.f.turnTo(facing(p,g))}
   return
  }
  if(!g.away&&p.on&&p.where[0]===g.w&&now&&cur.distanceTo(out(g.w,g.at))<8)go(p,g)
 }
 const plan=item=>item&&J().plans().get(item.uid);
 function moving(from,item){
  const pa=plan(from),b=J().stop(item),pb=b.plan;
  blind=!pa||pa.content==='full';
  if(pa&&blind)settle(from,true);
  slide=item.uid;leaving=!blind&&pa&&J().stop(from).world||null;
  const a=pa&&J().stop(from),ahead=a&&pa.index<=pb.index&&pb.travel.kind==='follow'?pb.travel.who:null;
  for(const c of entries()){
   const p=person(c.id);if(!p)continue;const g=goal(p,b);
   if(ahead===c.id&&!g.away){lead(p,a,b,g,pb.travel.ms||9000);continue}
   if(p.goal?.key===g.key){p.next=null;Object.assign(p.goal,{s:g.s});continue}
   if(!p.goal||!from){put(p,g,true);continue}
   p.next=g;swap(p)
  }
  blind=false;leaving=null;greet()
 }
 function greet(){for(const p of people.values())if(p.on&&p.goal.look&&people.has(p.goal.look)&&!p.road&&!p.goal.seat&&p.turned!==p.goal){p.turned=p.goal;if(p.goal.yaw===null)p.f.standAt(at(p).clone(),facing(p,p.goal))}}
 function settle(item,hard){
  const s=J().stop(item);slide=item.uid;
  for(const c of entries()){const p=person(c.id);if(!p)continue;const g=goal(p,s);if(hard?p.goal?.key!==g.key||p.road||p.next||p.set:p.goal?.key!==g.key)put(p,g)}
  greet()
 }
 const start=window.atriumTour.start;
 window.atriumTour.start=function(from,item,commit,kind){
  let ready=false;try{ready=S.d?.spatial&&(S.show||kind==='watch')&&motionOK()&&J().init()}catch{}
  if(ready&&(kind!=='back'&&plan(item)?.travel.kind!=='cut'))try{riding=true;moving(from,item)}catch(e){blind=false;leaving=null;console.warn('journey: people: '+e.message)}
  const went=start(from,item,commit,kind);if(!went||J().mode!=='ride')riding=false;return went
 };
 const rest=J().rest;
 J().rest=function(){
  const n=J().trips.length,last=J().trips.at(-1),flew=riding&&n!==trips&&last?.done>=1;trips=n;
  let ok=false;riding=false;
  try{const item=current();if(item&&S.show&&S.d?.spatial&&!S.busy&&J().init()){settle(item,slide!==item.uid||!flew&&last?.done<1&&fresh!==last);fresh=last}}catch(e){console.warn('journey: people: '+e.message)}
  ok=rest();return ok
 };
 let fresh=null;
 const cost={ms:0,worst:0};
 function tick(dt,t){
  if(t===seen)return;const began=performance.now();move(dt,t);const ms=performance.now()-began;cost.ms+=(ms-cost.ms)*.05;cost.worst=Math.max(cost.worst,ms)
 }
 function move(dt,t){
  seen=t;clock=t;frame++;
  for(const l of lands.values())l.tick?.();
  const q=riding?window.atriumTour.inspect().progress??1:1,cam=J().cam.position;
  for(const p of people.values()){
   if(p.next)swap(p);
   if(!p.on||!p.where.some(w=>w.near))continue;
   if(p.set==='off'&&q>=p.goal.when)go(p,p.goal);
   attend(p,t);p.f.update(dt,t);
   const v=at(p).clone(),d=v.distanceTo(cam)*J().cam.fov/42,l=p.f.lod;
   const want=!p.where.some(w=>sees(w,v))||d>(l==='far'?10.4:11.4)?'far':d>(l==='near'?4.9:4.3)?'mid':'near';if(want!==l&&(riding||frame%5===0||l==='far'))p.f.setLod(want);
   if(p.road||(frame+p.seed*8|0)%8===0)shine(p)
  }
 }
 function attend(p,t){
  const g=p.goal,v=at(p),cam=J().cam.position,away=v.distanceTo(cam);let look=g.look;
  if(riding&&!p.road&&away<8.5&&t-p.noticed>18){const a=Math.atan2(cam.x-v.x,cam.z-v.z)-p.f.state.yaw;if(Math.cos(a)>-.25){p.noticed=t;p.glance=t+2.4}}
  if(look==='camera'){if(p.greeted!==g.key&&!riding){p.greeted=g.key;p.glance=t+2.6}look='content'}
  if(t<p.glance)look='camera';
  if(p.road)look=t<p.glance?'camera':'none';
  const to=look==='none'?null:target(p,look==='camera'&&t<p.glance?'camera':look,riding?{...g,s:g.s}:g);
  if(look==='camera'&&t<p.glance&&to)to.copy(cam);
  if(to)p.look.local.copy(to);
  const eyes=to?look:'none';if(eyes!==p.eyes){p.eyes=eyes;p.f.lookAt(to?p.look:null,{turnBody:false})}
  if(g.do==='talk'&&!p.road&&t>p.speak){
   const first=p.speak===0;p.speak=t+9+7*Math.abs(Math.sin(t*1.7+p.seed*40));if(!first&&(away>9||riding))p.f.gesture(Math.sin(t*.9+p.seed*30)>0?'talk':'nod',{duration:Math.sin(t)>0?3.4:2.4})
  }
  if(p.named&&t>p.named){p.named=0;p.f.setLabelVisible(false)}
 }
 const up=V(),sun=V();
 function shine(p){
  const v=at(p).clone(),cam=J().cam.position,g=p.goal;let w=p.where[0];
  if(p.where.length>1)w=p.where.find(x=>x.hub&&Math.hypot(v.x,v.z)<16.4)||p.where.find(x=>!x.hub&&(x===g.w||Math.hypot(v.x,v.z)>16.4))||w;
  const l=land(w),[x,z]=into(w,v),far=v.distanceTo(cam);
  l.light(x,z,far,p.f.place);
  const box=w.env.shadow||{},r=(box.r||11)*.96;J().cam.getWorldDirection(up).setY(0).normalize();
  const c=box.at?sun.set(...box.at).applyMatrix4(w.matrix):sun.copy(cam).addScaledVector(up,4.5),real=l.shadows&&Math.hypot(v.x-c.x,v.z-c.z)<r;
  p.f.setShadows(real,l.shadows);
  if(l.shadows)sun.copy(w.env.sun.dir);else sun.copy(p.f.place.plAd.value).setY(Math.max(.35,p.f.place.plAd.value.y)).applyAxisAngle(Y,turnOf(w));
  p.f.setSun(sun);
  const e=.3;up.set(l.height(x-e,z)-l.height(x+e,z),2*e,l.height(x,z-e)-l.height(x,z+e)).normalize().applyAxisAngle(Y,turnOf(w));
  p.f.setShade({long:real?0:l.shadows?.75:.8,amount:l.shadows?.9:.85,lift:l.shadows?.006:.02,normal:up})
 }
 function facade(c){
  const p=()=>person(c.id),pos=V();
  return {root:p().root,height:p().e.height,
   get position(){return pos.copy(at(p()))},get heading(){return p().f.state.yaw},get walking(){return !!p().road},
   walk(){},stand(){},sit(){},look(){},update(){},dispose(){},
   cue(name,data={}){
    const q=p(),s=q.goal?.s;
    if(name==='introduce'){if(q.entry.name){q.f.setLabelVisible(true);q.named=clock+(data.ms||6000)/1000}return}
    if(name==='wake'||name==='calm')return;
    if(name==='go'&&s){const g=goal({...q,entry:q.entry},{...s,plan:{...s.plan,walkers:[{cast:q.id,...data}]}});if(!g.away)go(q,g);return}
    const to=data.to&&target(q,data.to,q.goal);q.f.gesture(name,{...data,target:to?{local:to}:undefined})
   }}
 }
 for(const w of J()?.worlds?.values()||[])listen(w.raw);
 return {owns:c=>!!person(c.id),facade,people,land,goal,sight,settle,person,sees,into,cost,get riding(){return riding}}
})();
