
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};
 window.JourneyWorlds.lighthouse={create(ctx,options={}){
  const m=L.matter(),{T,V,K,U,PI,SUN,color,clamp,mix}=m,P=L.plan,dir=options.dir||ctx.registry?.direction||'rtl',root=new T.Group();root.name='the lighthouse';L.things=[];
  const land=L.ground(m);root.add(land.root);const sea=L.sea(m,land);root.add(sea.root);const tower=L.tower(m);root.add(tower.root);const houses=L.houses(m);root.add(houses.root);
  const forms=L.forms(),closed={};for(const [n,make] of Object.entries(forms.closed)){closed[n]=make('closed').root;closed[n].name='closed: '+n;root.add(closed[n])}
  const N=1500,rp=new Float32Array(N*6),r=K.chance(5);for(let i=0;i<N;i++){const x=r(),y=r(),z=r();rp.set([x,y,z,x,y,z+10],i*6)}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));
  const rainMat=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{time:{value:0},a:{value:0}},vertexShader:'uniform float time;varying float k;void main(){float e=step(5.,position.z);vec3 q=vec3(position.xy,position.z-10.*e);vec3 B=vec3(16.,11.,16.);vec3 f=vec3(.12,-1.,.10);vec3 p=q*B+f*time*13.;vec3 c=cameraPosition;p=mod(p-c+B*.5,B)-B*.5;float d=length(p.xz);k=smoothstep(1.4,3.,d)*smoothstep(8.,5.,d);p+=c+f*e*.34;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float a;varying float k;void main(){gl_FragColor=vec4(vec3(.62,.69,.68),a*k*.2);}'});
  const rain=new T.LineSegments(rg,rainMat);rain.frustumCulled=false;rain.renderOrder=8;rain.visible=false;rain.name='rain';root.add(rain);
  const lampLight=new T.PointLight('#dfeaf2',30,16);lampLight.position.set(P.TOWER[0]-1.9,P.Y.lens+.6,P.TOWER[1]+2.6);
  const stopLight=new T.PointLight('#dfe9e4',0,5);
  const live={lamps:[lampLight,stopLight],turn:new T.Quaternion()};
  const REST=Math.atan2(-.86,-.5),PITCH=-.03;let place=null,want=null,mode='sea',told=null,angle=REST,here=true,swing=0;
  const point=a=>{angle=a;tower.beamDir.value.set(Math.sin(a),PITCH,Math.cos(a)).normalize()};point(REST);
  function show(jump,camera){for(const o of L.things)o.inner.visible=o.home===want;for(const [n,g] of Object.entries(closed))g.visible=!(want===n&&L.things.some(o=>o.home===n))}
  function scene({id,uid,station,step,jump}){const n=id===null||id===undefined?null:P.stationOf(id,uid)||(Object.hasOwn(P.S,station)?station:told);want=n;mode=n==='watch'?'turn':'sea';if(jump){place=want;if(mode==='sea')point(REST);show(true)}}
  const near=a=>{a=(a+PI)%(2*PI);return (a<0?a+2*PI:a)-PI},SPEED=2*PI/16;
  function update(dt,t,info){dt=Math.min(dt,.1);U.time.value=t;rainMat.uniforms.time.value=t;const rest=!info||info.rest!==false;
   if(mode==='turn')point(REST+t*SPEED);
   else if(!rest){point(angle+SPEED*dt)}
   else{const d=near(REST-angle);if(Math.abs(d)>1e-4){const s=(d<0?d+2*PI:d);point(s<.004||s>2*PI-.004?REST:angle+Math.min(s,Math.max(.02,s*2.6*dt+.2*dt)))}}
   const a=rainMat.uniforms.a;a.value=K.damp(a.value,rest?0:1,rest?5:1.6,dt);rain.visible=a.value>.02;show(false)}
  function environment(gpu){const s=new T.Scene(),d=sea.dome.clone();s.add(d);const g=new T.PMREMGenerator(gpu),x=g.fromScene(s,.02,.1,100).texture;g.dispose();return x}
  const parts={land,sea,tower,houses,closed,beam:point,REST,get state(){return {place:want,mode,angle}}};
  return {root,parts,whole:true,dome:true,scene,update,arrive(s){told=s},cue(name,d={}){if(name==='beam')mode=d.mode==='turn'?'turn':'sea'},
   height:(x,z)=>land.H(x,z),stations:P.stations(dir,ctx.stations),door:P.door,gate:P.gate,travel:(a,b)=>P.travel(a,b,dir),
   env:{live,environment,sky:{zenith:'#4b5a57',middle:'#7d8e88',horizon:'#b4c1b9',ground:'#2b3533',glow:'#000000',glowSize:.35,stars:0,bands:0},fog:{color:'#93a49d',density:.0062},
    sun:{dir:SUN.toArray(),color:'#e2ebe3',power:1.35},fill:{dir:[.55,.5,.7],color:'#9fb1ad',power:.28},air:{sky:'#b9c8c1',ground:'#56625b',power:1.95},spot:{power:0},paper:.92,pool:0,rim:0,ibl:.8,exposure:1.5,bloom:.4,threshold:1.15,shadow:{at:[0,4,0],r:2,size:256},grade:{saturation:1.05,contrast:1.1,vignette:.22}}}
 }}
})();
