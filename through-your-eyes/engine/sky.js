
window.JourneySky=function(gpu,scene){
 'use strict';
 const K=window.JourneyKit,{T,mix,color,V}=K;
 const BASE={
  sky:{zenith:'#0b1a33',middle:'#2b4560',horizon:'#d9925f',ground:'#1a1c22',glow:'#ffb070',glowDir:[-.7,.08,-.7],glowSize:.35,stars:.3,bands:.25},
  fog:{color:'#5b5a63',density:.012},
  sun:{dir:[-.6,.42,-.55],color:'#ffc48c',power:2.2},
  fill:{dir:[.7,.6,.5],color:'#8fb0d8',power:.5},
  air:{sky:'#7f97b8',ground:'#4a3f36',power:1},
  land:{color:'#4a443c',path:'#c9b594'},
  lamps:[],shadow:{at:null,r:11,size:2048},spot:{color:'#ffdcb0',power:9},paper:1,film:0,pool:1,rim:1,shade:1,ibl:.5,exposure:1,bloom:.5,threshold:1,grade:{saturation:1,contrast:1,vignette:.25,tint:'#ffffff'}
 };
 const COLORS={sky:['zenith','middle','horizon','ground','glow'],fog:['color'],sun:['color'],fill:['color'],air:['sky','ground'],land:['color','path'],spot:['color'],grade:['tint']};
 function complete(env={}){
  const e={};
  if(env.live)e.live=env.live;if(env.environment)e.environment=env.environment;
  for(const key of Object.keys(BASE))e[key]=BASE[key]&&typeof BASE[key]==='object'&&!Array.isArray(BASE[key])?{...BASE[key],...env[key]}:env[key]??BASE[key];
  for(const [part,names] of Object.entries(COLORS))for(const n of names)e[part][n]=color(e[part][n]);
  for(const [part,n] of [['sky','glowDir'],['sun','dir'],['fill','dir']])e[part][n]=V(...e[part][n]).normalize();
  e.lamps=(e.lamps||[]).slice(0,2).map(l=>({at:V(...l.at),color:color(l.color||'#ffd9a0'),power:l.power??6,reach:l.reach??9}));
  return e
 }
 const blend=(a,b,k)=>{
  if(typeof a==='number'&&typeof b==='number')return mix(a,b,k);if(typeof a!=='object'||!a||Array.isArray(a)||typeof b!=='object'||!b)return k<.5?a:b;
  if(a.isColor||a.isVector3){const v=a.clone().lerp(b,k);return v.isVector3?v.normalize():v}
  return Object.fromEntries(Object.keys(a).filter(n=>n!=='live'&&n!=='environment').map(n=>[n,n==='lamps'?a.lamps:blend(a[n],b[n]??a[n],k)]))
 };
 const uniforms={zenith:{value:color(0)},middle:{value:color(0)},horizon:{value:color(0)},ground:{value:color(0)},glow:{value:color(0)},
  haze:{value:color(0)},glowDir:{value:V()},glowSize:{value:.3},bands:{value:0},time:{value:0}};
 const dome=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,
  vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*50.,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 d;uniform vec3 zenith,middle,horizon,ground,glow,glowDir,haze;uniform float glowSize,bands,time;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 v=normalize(d);float y=v.y;
    vec3 c=mix(horizon,middle,smoothstep(0.,.24,y));c=mix(c,zenith,smoothstep(.16,.8,y));
    c=mix(c,ground,smoothstep(0.,-.12,y));
    float a=max(0.,dot(v,glowDir));c+=glow*(pow(a,2./max(.02,glowSize*glowSize))*.9+pow(a,3.)*.12)*smoothstep(-.1,.05,y);
    // long flat evening clouds, drifting so slowly that nobody sees them move
    vec2 q=v.xz/(abs(y)+.16);q+=.35*vec2(n(q*1.3),n(q*1.3+7.));float m=n(q*vec2(.8,2.)+time*.006)*.5+n(q*vec2(1.9,4.6)-time*.004)*.28+n(q*vec2(4.3,9.)+3.)*.15+n(q*vec2(9.,17.))*.07;
    float band=smoothstep(.44,.8,m)*smoothstep(.02,.12,y)*smoothstep(.75,.2,y)*bands;
    c=mix(c,mix(horizon,glow,.35)*1.05,band*.55);
    c=mix(c,haze,smoothstep(.075,-.015,y));
    gl_FragColor=vec4(c,1.);}`}));
 dome.frustumCulled=false;dome.renderOrder=-100;scene.add(dome);
 const r=K.chance(77),N=1500,pos=new Float32Array(N*3),size=new Float32Array(N);
 for(let i=0;i<N;i++){
  const a=r()*Math.PI*2,y=.03+.97*r(),q=Math.sqrt(1-y*y);pos.set([Math.cos(a)*q*140,y*140,Math.sin(a)*q*140],i*3);size[i]=.7+Math.pow(r(),7)*3.2
 }
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(pos,3));sg.setAttribute('size',new T.BufferAttribute(size,1));
 const starry={value:0},starScale={value:1};
 const stars=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{amount:starry,time:uniforms.time,px:starScale},
  vertexShader:`attribute float size;uniform float amount,time,px;varying float a;void main(){float tw=.75+.25*sin(time*(.5+size*.3)+position.x*3.);
   a=amount*tw*min(1.,.35+size*.4)*smoothstep(0.,.22,position.y/140.);gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_PointSize=(1.1+size*.8)*px;}`,
  fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.95,.86)*1.5,a*smoothstep(.5,.12,d));}`,
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}));
 stars.frustumCulled=false;stars.renderOrder=-99;scene.add(stars);
 const sun=new T.DirectionalLight(0xffffff,1),fill=new T.DirectionalLight(0xffffff,.4),air=new T.HemisphereLight(0xffffff,0x888888,1);
 sun.castShadow=true;
 const shades=new Map();
 function shade(key,r,size=2048){
  const id=key+'/'+r;if(!shades.has(id)){
   const s=new T.DirectionalLight().shadow;s.mapSize.set(size,size);s.bias=-.0006;s.normalBias=.03*r/11;s.autoUpdate=false;s.needsUpdate=true;
   Object.assign(s.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:Math.max(60,30+r*2.6)});s.camera.updateProjectionMatrix();s.at=V(1e9);s.sun=V();shades.set(id,s)
  }
  return shades.get(id)
 }
 scene.add(sun,sun.target,fill,air);
 const lamps=Array.from({length:4},()=>{const l=new T.PointLight(0xffffff,0,9,1.8);scene.add(l);return l});
 scene.fog=new T.FogExp2(0x888888,.01);
 const pmrem=new T.PMREMGenerator(gpu),ibls=new Map();
 function paint(e){
  for(const n of ['zenith','middle','horizon','ground','glow'])uniforms[n].value.copy(e.sky[n]);
  uniforms.haze.value.copy(e.fog.color);uniforms.glowDir.value.copy(e.sky.glowDir);uniforms.glowSize.value=e.sky.glowSize;uniforms.bands.value=e.sky.bands
 }
 function ibl(key,e){
  if(!ibls.has(key)&&e.environment){const own=e.environment(gpu);if(own)ibls.set(key,own)}
  if(!ibls.has(key)){
   paint(e);const s=new T.Scene(),d=dome.clone();s.add(d);
   ibls.set(key,pmrem.fromScene(s,.03,.1,100).texture)
  }
  return ibls.get(key)
 }
 let now=null;
 function refresh(e){
  const l=e.live;if(!l)return;
  if(l.sun){e.sun.color.copy(l.sun.color);e.sun.power=l.sun.intensity;const d=l.sun.position.clone();if(l.sun.target)d.sub(l.sun.target.position);e.sun.dir.copy(d.applyQuaternion(l.turn).normalize())}
  if(l.air){e.air.sky.copy(l.air.color);e.air.ground.copy(l.air.groundColor);e.air.power=l.air.intensity}
  l.lamps.slice(0,2).forEach((p,i)=>{const t=e.lamps[i]||(e.lamps[i]={at:V(),color:color(0)});t.at.copy(p.position);t.color.copy(p.color);t.power=p.intensity;t.reach=p.distance||12})
 }
 function set(a,b,k,focus,time,spots=[]){
  refresh(a.env);if(b!==a)refresh(b.env);
  const e=now=k<=0?a.env:k>=1?b.env:blend(a.env,b.env,k);
  paint(e);uniforms.time.value=time;starry.value=e.sky.stars;
  scene.fog.color.copy(e.fog.color);scene.fog.density=e.fog.density;
  sun.color.copy(e.sun.color);sun.intensity=e.sun.power;
  const side=k<.5?a:b,box=side.env.shadow,f=box.at?V(...box.at).applyMatrix4(side.matrix):focus.clone(),sh=sun.shadow=shade(side.key,box.r,box.size);
  if(sh.at.distanceToSquared(f)>.01||sh.sun.distanceToSquared(e.sun.dir)>1e-5){sh.at.copy(f);sh.sun.copy(e.sun.dir);sh.needsUpdate=true}else f.copy(sh.at);
  sun.target.position.copy(f);sun.position.copy(f).addScaledVector(sh.sun,Math.max(30,box.r*1.6));
  fill.color.copy(e.fill.color);fill.intensity=e.fill.power;fill.position.copy(e.fill.dir).multiplyScalar(20);
  air.color.copy(e.air.sky);air.groundColor.copy(e.air.ground);air.intensity=e.air.power;
  lamps.forEach((l,i)=>{
   if(i>1){
    const s=spots[i-2];l.intensity=s?s.power*s.level:0;if(s){l.position.copy(s.at);l.color.copy(s.color);l.distance=9}return
   }
   const w=a===b?1:Math.abs(2*k-1),d=side.env.lamps[i];
   if(!d){l.intensity=0;return}
   l.position.copy(d.at).applyMatrix4(side.matrix);l.color.copy(d.color);l.distance=d.reach;l.intensity=d.power*w*(d.level??1)
  });
  const near=k<.5?a:b,dip=a===b?1:.25+.75*Math.abs(2*k-1);
  scene.environment=ibl(near.key,near.env);
  if(k>0&&k<1)paint(e);
  scene.environmentIntensity=e.ibl*dip;
  return e
 }
 return {blend,shades,shade,show(on){dome.visible=stars.visible=on},complete,set,ibl,sun,dome,stars,starScale,get env(){return now}}
};
