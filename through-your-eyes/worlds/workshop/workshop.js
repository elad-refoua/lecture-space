
(() => {
 'use strict';
 window.JourneyWorlds=window.JourneyWorlds||{};
 window.JourneyWorlds.workshop={create(ctx,options={}){
  const W=window.JourneyWorkshop,C=W.craft(),{T,V,PI,mats}=C,{damp,ease,clamp}=C.K,dir=options.dir==='ltr'?'ltr':'rtl',m=dir==='ltr'?-1:1;
  const root=new T.Group(),house=new T.Group();root.add(house);house.scale.x=m;
  const shell=W.house(C,house),grounds=W.grounds(C,house),parts=W.furnish(C,house,shell);
  shell.floor(parts.shade);delete parts.shade;
  Object.assign(parts,{dir,root:house,doors:shell,sheds:grounds.sheds,HOOPS:W.HOOPS,TOP:W.TOP});
  parts.thread=(points,{radius=.006,name='thread'}={})=>{
   const u={k:{value:0},glow:{value:1.6}},g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)),false,'centripetal'),220,radius,7);
   const line=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:'varying float s;void main(){s=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float s;uniform float k,glow;void main(){if(s>k)discard;gl_FragColor=vec4(vec3(.055,.28,.60)*glow*(1.+1.4*smoothstep(.03,0.,k-s)*step(k,.999)),1.);}'}));
   line.name=name;line.visible=false;house.add(line);return {root:line,draw(k){u.k.value=clamp(k);line.visible=k>0},end(){line.visible=false},dispose(){line.removeFromParent();g.dispose()}}
  };
  parts.light=({size=.045,name='agent'}={})=>{
   const g=new T.Group(),core=new T.Mesh(new T.SphereGeometry(size,20,14),new T.MeshBasicMaterial({color:new T.Color(.35,1.25,2.3)})),halo=new T.Sprite(new T.SpriteMaterial({map:C.K.soft(),color:new T.Color(.12,.5,.95),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   halo.scale.setScalar(size*7);g.add(core,halo);g.name=name;g.visible=false;house.add(g);let route=null;
   return {root:g,set(on,power=1){g.visible=on;halo.material.opacity=power;core.scale.setScalar(.7+.3*power)},path(points){route=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)),false,'centripetal')},at(k){if(route)g.position.copy(route.getPointAt(clamp(k)))}}
  };
  const ORDER=['04','04b','04c','06'],apart=W.HOOPS.map(h=>h.z),together=W.HOOPS.map((h,i)=>-4.42+i*.075);
  let want=0,have=0,wait=0,state={id:null,step:0};
  const put=k=>{have=k;const e=ease(k);parts.hoops.forEach((h,i)=>h.position.z=apart[i]+(together[i]-apart[i])*e)};
  function scene({id,step,jump,here}){
   state={id,step,here};want=id===null||id==='04'?0:1;
   if(jump)put(want);else if(want!==have)wait=want?.5:0
  }
  put(0);
  {const r=C.chance(9),n=520,g=new T.BufferGeometry(),p=[];for(let i=0;i<n;i++)p.push((r()-.5)*11.5,.3+r()*3.2,(r()-.5)*11);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   const d=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying float a;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float h=fract(sin(dot(position.xz,vec2(12.9,78.2)))*43758.5);a=smoothstep(.55,1.,sin(position.z*1.76+position.x*1.1-position.y*1.7)*.5+.5)*(.3+.7*h)*smoothstep(3.3,4.6,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=min(4.,(5.+4.*h)/-v.z);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.78),a*.5*smoothstep(.5,.1,d));}'}));d.name='dust';d.frustumCulled=false;house.add(d)}
  const {stations,plates}=W.plan.stations(dir);
  for(const name of ctx.stations)if(!stations[name])stations[name]=stations.rings;
  for(const [name,p] of Object.entries(plates))if(stations[name])stations[name].plate=p;
  const sun=[-.62*m,.6,-.3];
  const Cam=window.JourneyCamera,travel=(from,to)=>{const w=from&&to&&W.plan.walk(from,to,dir);if(!w)return null;const t=[0,...w.keys.slice(1,-1).map((_,i)=>(i+1)/(w.keys.length-1)),1],keys=w.keys.map((s,i)=>{const q={eye:V(...s.eye),aim:V(...s.aim),fov:s.fov};return {t:t[i],get:()=>q}});return {ms:w.ms,at:k=>Cam.toShot(Cam.sample(keys,ease(clamp(k))))}};
  const world={root,parts,scene,stations,whole:true,dome:true,door:[0,1.7,W.size.Z],gate:{eye:[0,1.72,W.size.Z-.35],aim:[0,1.78,-2],fov:58},
   env:{sky:{zenith:'#3f7fbb',middle:'#92c2dc',horizon:'#eee9d6',ground:'#9c8f78',glow:'#fff0c8',glowDir:[-.62*m,.42,-.5],glowSize:.5,stars:0,bands:.5},
    fog:{color:'#cfdcdc',density:.0034},sun:{dir:sun,color:'#fff0d6',power:5.3},fill:{dir:[.6*m,.4,.6],color:'#cfe0ee',power:.3},air:{sky:'#cfe0ea',ground:'#b39a74',power:1.12},
    ibl:.55,exposure:1.16,bloom:.3,threshold:1.35,spot:{power:0},lamps:[],paper:.92,shadow:{at:[0,0,-1.4],r:9.6,size:3072},grade:{contrast:1.05,saturation:1.04,vignette:.16}},
   update(dt){
    if(want===have)return;if(wait>0){wait-=dt;return}
    put(want>have?Math.min(want,have+dt/1.7):Math.max(want,have-dt/1.7))
   }};
  Object.defineProperty(world,'travel',{enumerable:true,configurable:true,get:()=>state.here&&['04','04b','04c'].includes(state.id)?travel:null});
  return world
 }}
})();
