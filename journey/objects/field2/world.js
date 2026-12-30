
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V}=K;
 const SLIDE={windows:'07v',headlines:'07b',doctors:'07x',nobel:'07e',pocket:'10a',letter:'10b',camera:'10c',voice:'07g',chip:'07h',globe:'08',record:'10s',phone:'09',agents:'11',pace:'11p',curve:'11c'};
 const SPOT={letter:{back:1.05,right:-.05},camera:{back:.8,right:.04},voice:{back:.9,right:.02},chip:{back:.75,right:.02},curve:{back:1.1,right:.0},pace:{back:1.0,right:.03}};
 function frame(eye,aim,floor){
  const d=aim.clone().sub(eye).setY(0).normalize(),at=eye.clone().addScaledVector(d,4.35);at.y=floor;
  const yaw=Math.atan2(-d.x,-d.z),back=new T.Matrix4().makeRotationY(yaw).setPosition(at).invert();
  return {at:at.toArray(),yaw,local:v=>v.clone().applyMatrix4(back).toArray()}
 }
 window.JourneyWorlds.field={create(ctx,options){
  const w=window.JourneyLookdev.wonders.create(T,{quality:.8,lights:false,titles:false,standIns:false,spots:Object.fromEntries(Object.entries({...SPOT,...options.spots}).map(([n,v])=>[SLIDE[n]||n,v])),...options.make}),stations={},index={};
  w.setLabels(false);
  for(const name of ctx.stations){
   const i=w.indexOf(SLIDE[name]||name);if(i<0){console.warn('journey: the field has no island '+name);continue}index[name]=i;
   const s=w.stations[i],q=s.shot,f=frame(q.position,q.target,w.height(s.position.x,s.position.z)),o=s.stand.position;
   const sheet={at:f.local(s.sheet.position),yaw:s.sheet.rotationY-f.yaw,width:s.sheet.width};
   const g=s.sheet.position.clone(),r=s.sheet.rotationY,side=options.mirror?-1:1;g.add(V(Math.cos(r)*1.3*side+Math.sin(r)*.3,0,-Math.sin(r)*1.3*side+Math.cos(r)*.3));g.y=w.height(g.x,g.z);
   stations[name]={at:f.at,yaw:f.yaw,sheet,object:f.local(o),objectYaw:s.stand.rotationY-f.yaw,plate:[...f.local(g),sheet.yaw].map(x=>+x.toFixed(3)),
    shots:{wide:{eye:f.local(q.position),aim:f.local(q.target),fov:q.fov}}}
  }
  const door=w.shots.arrival,env={exposure:1.3,film:1,bloom:.3,threshold:1.5,ibl:.8,fog:{color:'#1c2740',density:.0001},paper:.85,spot:{color:'#ffc98c',power:9},shadow:{at:null,station:true,r:4.5,size:1024},
    sun:{dir:[.45,.75,-.35],color:'#9fbbe8',power:.6},fill:{dir:[-.5,.4,.6],color:'#ffc99a',power:.35},air:{sky:'#6d8cc0',ground:'#2a2a30',power:.9},grade:{vignette:.18},
    environment:gpu=>window.JourneyLookdev.kit?.(T).environment(gpu)};
  const step=q=>{const d=V(0,0,-1);if(q.quaternion)d.applyQuaternion(q.quaternion);return {eye:q.position.clone(),aim:q.position.clone().addScaledVector(d,8),fov:q.fov}};
  let laid='';
  const plans=()=>{try{return [...window.JOURNEY.plans().values()].filter(p=>p.world===ctx.id&&!p.hidden)}catch{return []}};
  function dimOf(plan,k){
   let last=null;for(const c of plan?.cues||[]){if(c.who!=='world'||c.do!=='dim')continue;const m=/^step:(\d+)$/.exec(c.at);if(m?+m[1]<=k:c.at==='arrive'||c.at==='rest')last=c.with||{}}
   return last
  }
  function scene({id,uid,step:k,jump,here}){
   const list=plans(),names=list.map(p=>p.station),key=names.join();
   if(key!==laid){laid=key;w.setRoute(names.length?[...new Set(names)].map(n=>SLIDE[n]||n):null)}
   const at=list.findIndex(p=>uid?p.uid===uid:p.id===id),find=s=>list.findIndex(p=>p.id===s),g=find('07g'),h=find('07h'),after=n=>n>=0&&at>n;
   w.tape.set({reach:after(g)||g>=0&&at===g&&k>=1?1:0,a:h>=0&&at>=h&&g>=0&&at>=g?1:0,b:after(h)?1:0,blue:after(h)?1:0},jump);
   w.dim(here?dimOf(list[at],k):null,jump)
  }
  let lit='';const own=['sun','fill','air','spot'];
  function follow(){
   const d=w.dimmed,k=[d.lamp,d.sky].map(x=>x.toFixed(2)).join();if(k===lit)return;const first=!lit;lit=k;if(first&&k==='1.00,1.00')return;
   const sky=d.sky,o={};for(const n of own)o[n]={...env[n],power:env[n].power*(n==='spot'?d.lamp:sky)};o.ibl=env.ibl*(.35*d.lamp+.65*sky);ctx.light(o)
  }
  const parts={field:w,tape:w.tape,dim:w.dim,height:w.height,index,islands:w.stations};
  return {root:w.group,whole:true,stations,door:door.position.toArray(),height:w.height,path:w.path,parts,env,scene,
   gate:{eye:door.position.toArray(),aim:door.target.toArray(),fov:door.fov},
   update(dt,t,info){w.fast=!info.rest;w.update(dt,t);follow()},
   arrive(name){w.litUpTo(index[name]??-1)},
   occupy(name,sheet){const i=index[name];if(i!==undefined)w.occupy(i,sheet)},
   cue(name,data){if(name==='dim')w.dim(data)},
   travel(a,b){const t=w.travel(a===null?'arrival':index[a],b===null?'arrival':index[b]);return {ms:t.seconds*1000,at:k=>step(t.at(k))}},
   dispose:()=>w.dispose()}
 }}
})();
