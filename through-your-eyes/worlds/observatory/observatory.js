
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,clamp,mix,ease,damp}=K,PI=Math.PI;
 window.JourneyWorlds.observatory={create(ctx,options={}){
  const P=window.ObservatoryPlan,{D,STOPS}=P,dir=options.dir||'rtl',root=new T.Group(),parts={sunDir:[.085,.745,-.66],plan:P};
  window.ObservatoryDome(root,parts);window.ObservatoryFurnish(root,parts,options);
  root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.renderOrder)o.renderOrder={vault:-9,floor:-5,shell:-4,plugs:-4,ridges:-3,dusk:-3}[o.name]??-7});
  const lampA=new T.PointLight('#ffbd78',0,6.5,1.8),lampB=new T.PointLight('#ffd2a0',0,5,1.8);lampA.position.set(...parts.table.lamp);lampB.position.set(...parts.wayLamp);
  const live={lamps:[lampA,lampB],turn:new T.Quaternion()};
  const TABLE=3.0,WAY=1.5,PLACE=4.4;let here=null;const burn={};
  const REST=.30,AWAY=.10,now=Array(7).fill(REST),state={id:null,step:0,at:null};let want=now.slice(),shown='',named=0;
  const nearModel=()=>here===null||here==='dial'||here==='shell'||here==='basin';
  const levels=(id,step)=>Array(7).fill(nearModel()?REST:AWAY);
  parts.levels=now;parts.state=state;parts.light=v=>{want=v.slice()};
  const paint=()=>{const k=now.map(v=>v.toFixed(3)).join()+named.toFixed(2);if(k!==shown){shown=k;parts.needs.update(now);parts.names?.forEach((m,i)=>{m.material.opacity=mix(.34,.95,clamp((now[i]-.08)*2.6))*named;m.visible=named>.02})}};
  function settle(jump){want=levels(state.id,state.step);if(jump)for(let i=0;i<7;i++)now[i]=want[i];paint()}
  function scene({id,step,jump}){state.id=id;state.step=step;settle(jump)}
  function occupy(name,on){if(on)here=name;else if(here===name)here=null;settle(false)}
  const g=(ctx.place?.angle||0)*PI/180,depth=c=>D.way.gate+(ctx.place?.distance||0)-(c.x*Math.sin(g)-c.z*Math.cos(g));let climbing=true;
  function lamps(k){
   const name=climbing?'way':here==='dial'?'basin':here,p=parts.lamps[name],at=p?p.light:null;
   for(const [n,l] of Object.entries(parts.lamps)){const v=burn[n]=mix(burn[n]||0,n===name?1:0,k);l.bulb.material.color.setRGB(4.6*v+.02,2.9*v+.016,1.35*v+.01)}
   const goal=at||parts.wayLamp,far=lampB.position.distanceToSquared(V(...goal))>.01;
   lampB.intensity=mix(lampB.intensity,far?0:at?PLACE:WAY,k);if(far&&lampB.intensity<.12)lampB.position.set(...goal);
   lampA.intensity=mix(lampA.intensity,TABLE*(at?.75:1),k)
  }
  const airPower=parts.air.material.uniforms.power,full=airPower.value;
  const airy=k=>{airPower.value=mix(airPower.value,here==='shell'?0:full,k);parts.air.visible=airPower.value>.002};
  lamps(1);lampB.intensity=WAY;settle(true);
  const stations={};
  for(const name of new Set([...ctx.stations,...Object.keys(STOPS)])){const s=STOPS[name]||STOPS.dial,q=P.solve(s,dir),v={eye:q.eye,aim:q.aim,fov:q.fov},e=V(...s.eye),t=V(...s.to);
   const back=e.clone().addScaledVector(e.clone().sub(t).setY(0).normalize(),name==='shell'?0:.55);
   stations[name]={at:[0,0,0],yaw:0,object:[0,0,0],objectYaw:0,sheet:q.sheet,plate:q.plate,reserved:s.stock||null,
    shots:{pane:v,wide:{eye:[back.x,s.eye[1]+.12,back.z],aim:s.to,fov:(s.fov||44)+8},object:{eye:s.eye,aim:s.to,fov:s.fov||44},close:{eye:e.clone().lerp(t,.28).toArray(),aim:s.to,fov:40}}}}
  parts.stations=stations;
  const DOORWAY=[[0,.68,12.7],[0,.86,11.6],[0,1.35,10.2],[0,1.78,8.9],[0,1.92,7.5]],ang=p=>Math.atan2(p.x,p.z),ringAt=(a,r,y)=>V(Math.sin(a)*r,y,Math.cos(a)*r);
  const round=(a,b)=>{const d=b-a,n=Math.max(1,Math.ceil(Math.abs(d)/.5)),out=[];for(let i=1;i<n;i++)out.push(ringAt(a+d*i/n,5.35,2));return out};
  const near=(a,b)=>{let d=b-a;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;return a+d};
  function travel(from,to){
   const A=from&&(STOPS[from]||STOPS.dial),B=to&&(STOPS[to]||STOPS.dial),eye=s=>V(...s.eye),pts=[];
   if(!A)pts.push(...DOORWAY.map(p=>V(...p)));else pts.push(eye(A));
   const s0=A?ang(eye(A)):0,s1=near(s0,B?ang(eye(B)):0);pts.push(...round(s0,s1));
   if(B)pts.push(eye(B));else pts.push(...[...DOORWAY].reverse().map(p=>V(...p)));
   const line=new T.CatmullRomCurve3(pts,false,'centripetal'),long=line.getLength(),q=B&&P.solve(B,dir),start=A&&P.solve(A,dir);
   return {ms:clamp(long*430,2600,9000),at(k){
    k=clamp(k);const e=line.getPointAt(k),on=line.getPointAt(Math.min(1,k+.1)),d=on.sub(e);if(d.lengthSq()<1e-4)d.copy(line.getTangentAt(1));d.setY(d.y*.4).normalize();
    const ahead=e.clone().addScaledVector(d,5);if(e.z<7.6)ahead.lerp(V(0,1.0,-.8),.45);
    if(q)ahead.lerp(V(...q.aim),ease(clamp((k-.5)/.45)));if(start)ahead.lerp(V(...start.aim),1-ease(clamp(k/.35)));
    return {eye:e,aim:ahead,fov:mix(56,q?q.fov:56,ease(clamp((k-.6)/.4)))}}}
  }
  return {root,parts,scene,occupy,travel,stations,whole:true,dome:true,door:[0,1.7-D.way.drop,D.way.gate],height:(x,z)=>Math.abs(x)<1.4&&z>8?P.floorAt(z):0,
   gate:{eye:[0,1.72-D.way.drop,12.75],aim:[0,1.72,-2],fov:60},
   env:{live,sky:{zenith:'#040c26',middle:'#103468',horizon:'#3f74a4',ground:'#1b3044',glow:'#8a9a98',glowDir:[-.05,.0,-1],glowSize:.3,stars:1.3,bands:.12},fog:{color:'#6d93a8',density:.0012},
    sun:{dir:parts.sunDir,color:'#bcd2ff',power:4.2},fill:{dir:[.3,.5,.6],color:'#6f9bd8',power:.10},air:{sky:'#6d97cf',ground:'#14283f',power:.5},spot:{power:0},paper:.72,ibl:.4,
    exposure:1.2,film:0,bloom:.42,threshold:1.15,shadow:{at:[0,1,2.5],r:11},grade:{vignette:.22,contrast:1.04}},
   update(dt,t,info){if(info?.camera)climbing=depth(info.camera.position)>8.2;const k=1-Math.exp(-dt*3.2);lamps(k);airy(k);for(let i=0;i<7;i++){now[i]=damp(now[i],want[i],3.2,dt);if(Math.abs(now[i]-want[i])<.002)now[i]=want[i]}named=climbing?0:damp(named,here===null||here==='dial'?1:0,3.2,dt)   ;paint()}}
 }}
})();
