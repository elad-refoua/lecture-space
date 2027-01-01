
(() => {
 'use strict';
 const {T,V,mix,clamp}=window.JourneyKit,PI=Math.PI,RAD=PI/180;
 const LOOK=()=>window.JourneyLookdev||{};
 const polar=(deg,r,y=0)=>V(Math.sin(deg*RAD)*r,y,-Math.cos(deg*RAD)*r);
 const STOPS={
  gate: {eye:[192,9.9],plate:[1.35,0,-.2,.06]},
  dawn: {eye:[192,9.9],object:{ahead:5.25,right:-1.22},plate:[1.35,0,-.2,.06]},
  bench:{eye:[158,9.9],object:{ahead:5.2,right:-1.18},plate:[2.1,0,-.2,.05]},
  road: {at:[.3,12.3],bearing:194,object:{ahead:2.95,right:-.74},plate:[2.1,0,-.1,.05],wide:{eye:[-.2,1.72,5.2],aim:[-1.1,.9,-6],fov:50}},
  linen:{at:[-4.1,4.6],bearing:58,ahead:14.9,sheet:{at:[0,2.02,0],yaw:0,width:4.8},object:{ahead:14.9,right:0},plate:[3.1,0,.9,-.3],
   wide:{eye:[0,1.74,14.6],aim:[-.4,2.1,0],fov:48},shot:{eye:[0,1.76,12.6],aim:[-.1,2.0,0],fov:44}},
  double:{eye:[274.6,10.03],bearing:113,object:{world:V(-5.2,0,1.23)},plate:[2.1,0,-.2,.05]},
  tree: {eye:[238,9.9],plate:[1.35,0,-.2,.06]},
  tray:  {eye:[204,11.9],bearing:204,object:{world:polar(198.4,16.91)},plate:[2.0,0,0,.05]},
  lamp:  {eye:[330,9.9],object:{world:polar(346.6,5.74)},plate:[2.1,0,-.2,.05]},
  top:   {eye:[67.5,6.4],ahead:3.55,object:{world:polar(90.7,2.93,.455)},sheet:{at:[.72,1.45,.1],yaw:-.12,width:2.2},plate:[1.25,.45,-.35,.05]},
  staffs:{eye:[343,9.5],bearing:344,object:{world:polar(338,16.25)},plate:[2.1,0,-.2,.05],wide:{eye:[-.7,1.66,5.2],aim:[-.7,1.15,0],fov:50}}
 };
 const SHEET={at:[1.02,1.66,-.2],yaw:-.12,width:3.2};
 function stop(d,g,name){
  const eye=d.at?V(d.at[0],1.62,d.at[1]):polar(d.eye[0],d.eye[1],1.62),bearing=(d.bearing??d.eye[0]+180)*RAD,f=V(Math.sin(bearing),0,-Math.cos(bearing)),r=V(-f.z,0,f.x);
  const at=eye.clone().addScaledVector(f,d.ahead??4.35).setY(0),yaw=Math.atan2(-f.x,-f.z),m=new T.Matrix4().makeRotationY(yaw).setPosition(at),back=m.clone().invert(),local=v=>v.clone().applyMatrix4(back).toArray();
  const s={at:at.toArray(),yaw,sheet:d.sheet||SHEET,objectYaw:0,shots:{wide:d.wide||{eye:[-.8,1.68,5.2],aim:[-.3,2.7,-4],fov:52}}},o=d.object;
  if(o){
   const p=o.world?o.world.clone():eye.clone().addScaledVector(f,o.ahead).addScaledVector(r,o.right).setY(0);
   if(name==='tray')p.y=g.wallTop(198.4)?.y??.83;if(name==='top')p.y=g.wallTop(90.7,'bed')?.y??.455;
   s.object=local(p);const q=eye.clone().sub(p);s.objectYaw=o.yaw??(name==='linen'?0:Math.atan2(q.x,q.z)-yaw)
  }
  if(d.shot)s.shots.object=d.shot;
  s.plate=d.plate;return s
 }
 window.JourneyWorlds['garden-place']={create(ctx,options){
  seats();const g=LOOK().garden.create(T,{shadowSize:2048,lang:options.lang||'he',...options.make}),stations={},reg=ctx.registry?.worlds||{};
  g.setTime(options.time??.04);
  for(const name of ctx.stations)stations[name]=stop(STOPS[name]||STOPS.gate,g,name);
  const live={sun:null,air:null,lamps:[],turn:new T.Quaternion()},found=[];g.group.updateMatrixWorld(true);g.group.traverse(o=>{if(o.isLight)found.push(o)});
  for(const l of found){if(l.isPointLight){l.position.copy(l.getWorldPosition(V()));live.lamps.push(l)}else if(l.isDirectionalLight)live.sun=l;else live.air=l;l.removeFromParent()}
  live.lamps.sort((a,b)=>b.intensity-a.intensity);
  const door=key=>g.gates.find(x=>x.key===(key==='rehearsal'?'practice':key));
  for(const x of g.gates)if(!reg[x.key])x.setLight(.10);
  const WAYS={study:g.mouths.study,hosting:g.mouths.hosting,...Object.fromEntries(['cinema','night','lighthouse'].map(k=>[k,{angle:PI,half:1.6/16.9,width:3.2,side:.75}]))};
  for(const k of ['study','hosting'])if(reg[k])g.openMouth(k);
  const wayTo=key=>{const w=WAYS[key];if(!w)return null;const o=V(Math.sin(w.angle),0,-Math.cos(w.angle));return {w,o}};
  const seat=(deg,face)=>{const p=polar(deg,3.05);return {at:[p.x,p.z],yaw:PI-face*RAD,seat:.47}};
  const places={'wall:1':seat(69,64),'wall:2':seat(80,60),'wall:3':seat(118,62)};
  const parts={garden:g,stations,places,material:g.material,builder:g.builder,road:g.road,wallTop:g.wallTop,now:{id:null,step:0,jump:true,here:false},resting:false};
  g.road.setLit(0,0,0);g.road.setFoot(0);
  function scene({id,step,jump,here}){
   const was=parts.now.id;parts.now={id,step,jump,here,was:jump?null:was};
   const drive=id==='05';
   g.road.setCar(.69,drive?1:0);g.road.setLit(...(drive?[.34,.34,.34]:[0,0,0]))
  }
  scene({id:null,step:0,jump:true,here:false});
  return {root:g.group,whole:true,stations,places,parts,scene,update(dt,t,info){parts.resting=!!info?.rest;g.update(dt,t)},
   env:{live,exposure:options.exposure??.98,film:1,bloom:.35,threshold:1.6,ibl:.5,fog:{color:'#8d6f78',density:.0001},paper:.8,spot:{power:0},grade:{vignette:.16},shadow:{at:[0,0,0],r:19}},
   ring:{radius:9.6,height:1.75,gates:15.9,entrance:PI},
   gateTo(key){
    const d=door(key);if(d){const p=d.position,i=d.direction;return [{eye:p.clone().addScaledVector(i,5.4).setY(1.72),aim:p.clone().addScaledVector(i,-1).setY(1.75),fov:52},{eye:p.clone().addScaledVector(i,.7).setY(1.72),aim:p.clone().addScaledVector(i,-7).setY(1.7),fov:56}]}
    const q=wayTo(key);if(!q)return null;const u=V(-q.o.z,0,q.o.x).multiplyScalar(q.w.side||0),at=(r,y)=>q.o.clone().multiplyScalar(r).add(u).setY(y);return [{eye:at(11.4,1.72),aim:at(17.6,1.6),fov:52},{eye:at(16.2,1.72),aim:at(24,1.5),fov:56}]
   },
   gateBox(key){if(door(key))return g.corners(key);const q=wayTo(key);if(!q)return null;const u=V(Math.cos(q.w.angle),0,Math.sin(q.w.angle));return [0,1,2,3].map(i=>q.o.clone().multiplyScalar(16.9).addScaledVector(u,(i&1?1:-1)*q.w.width/2).setY(i&2?3:0).toArray())},
   visit(key){door(key)?.setVisited(1)},
   peek(key,picture,amount=1){const d=door(key);if(picture)d?.setMap(picture.texture,picture.w,picture.h,amount);else d?.setMap(null)},
   size:h=>g.resize(h),overview:{radius:41,height:26,fov:37},
   cue(name,data){if(name==='time')g.setTime(+data.to||0)},dispose:()=>g.dispose()}
 }};
 function seats(){const P=window.JourneyPlaces;if(!P||P.gardenSeats)return;const of=P.of;P.gardenSeats=true;
  P.of=(id,raw)=>{const l=of(id,raw);if(id==='garden'&&raw.places){const named=l.named;l.named=(name,add)=>raw.places[name]||named(name,add)}return l}}
})();
