
window.JourneyPainted=(() => {
 'use strict';
 const HEIGHT={'david-piterman':1.78,'dorit-hadar-shoval':1.66,'elad-refoua':1.78,'eshkol-rafaeli':1.76,'gunther-meinlschmidt':1.78,'hadar-dery':1.77,'karen-yirmiya':1.66,'peter-fonagy':1.8,'tal-elyoseph':1.66,'yuval-haber':1.78,'yuval-holzman':1.67,'ziv-ben-zion':1.79,'zohar-elyoseph':1.77},NAMES=Object.keys(HEIGHT);
 const here=(document.currentScript?.src||'').split('?')[0].replace(/painted\.js$/,'')||'engine/figures/',asked=new URLSearchParams(location.search).get('painted');
 const deck=()=>typeof S!=='undefined'&&S.d||null,on=()=>asked!==null?asked==='1':deck()?.journey?.painted===true;
 function wants(c){
  if(!c||!NAMES.includes(c.id)||!on())return false;
  let there=!!c.home&&c.home.do!=='away';if(there&&(c.home.do||'stand')!=='stand')return false;
  for(const a of deck()?.slides||[]){
   const s=a.stage;if(a.hidden||!s)continue;if(s.travel?.who===c.id)return false;
   for(const w of s.walkers||[])if(w.cast===c.id&&w.do!=='away'){if((w.do||'stand')!=='stand')return false;there=true}
   if((s.cues||[]).some(q=>q.who==='cast:'+c.id&&q.do!=='introduce'))return false
  }
  return there
 }
 const files=new Map();let waiting=0;
 function unpack(T,e){
  const s=atob(e.data),raw=new Uint8Array(s.length);for(let i=0;i<s.length;i++)raw[i]=s.charCodeAt(i);
  let at=0;const take=(A,len)=>{const a=new A(raw.buffer,at,len);at+=a.byteLength+(4-a.byteLength%4)%4;return a};
  const n=e.n,q=take(Uint16Array,n*3),nr=take(Int8Array,n*3),cl=take(Uint8Array,n*3),ax=take(Uint8Array,n*2);take(Uint8Array,n*4);take(Uint8Array,n*4);
  const ix=take(e.wide?Uint32Array:Uint16Array,e.tri*3),pos=new Float32Array(n*3),col=new Uint16Array(n*3),aux=new Float32Array(n*2);
  for(let i=0;i<n*3;i++){const k=i%3,c=cl[i]/255;pos[i]=e.lo[k]+q[i]/65535*(e.hi[k]-e.lo[k]);col[i]=c*c*65535}
  for(let i=0;i<n;i++){aux[i*2]=ax[i*2];aux[i*2+1]=ax[i*2+1]/255}
  const g=new T.BufferGeometry(),put=(name,a,size,norm)=>g.setAttribute(name,new T.BufferAttribute(a,size,norm));
  put('position',pos,3);put('normal',new Int8Array(nr),3,true);put('color',col,3,true);put('aAux',aux,2);g.setIndex(new T.BufferAttribute(ix.slice(),1));g.computeBoundingSphere();
  const feet=[1,-1].map(side=>{let x=0,z=0,m=0;for(let i=0;i<n;i++)if(pos[i*3+1]<.03&&pos[i*3]*side>0){x+=pos[i*3];z+=pos[i*3+2];m++}return m?[x/m,z/m]:[.09*side,.02]});
  return {geometry:g,feet,height:e.hi[1],head:e.head}
 }
 function fetchOne(T,id){
  if(!files.has(id)){
   waiting++;files.set(id,new Promise((done,fail)=>{
    const ready=()=>{const e=window.JourneyFigureC?.[id];if(!e)return fail(Error('no figure in the file of '+id));const f=unpack(T,e);delete window.JourneyFigureC[id];done(f)};
    if(window.JourneyFigureC?.[id])return ready();
    const s=document.createElement('script');const H=window.JourneyHeads?.on(),plain=()=>{const p=document.createElement('script');p.src=here+'painted/'+id+'.c.js';p.onload=ready;p.onerror=()=>fail(Error('no file for '+id));document.head.append(p)};if(!H)return plain();s.src=here+window.JourneyHeads.folder+id+'.c.js';s.onload=ready;s.onerror=plain;document.head.append(s)
   }).finally(()=>{waiting--}))
  }
  return files.get(id)
 }
 function material(T,place){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,side:T.DoubleSide,shadowSide:T.DoubleSide});
  m.name='journey-painted';m.customProgramCacheKey=()=>'journey-painted';
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,place);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aAux;\nvarying vec3 vBind;\nvarying vec2 vAux;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBind=position;vAux=aAux;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBind;varying vec2 vAux;uniform vec3 plA,plAd,plB,plBd,plUp;uniform float plLow;uniform vec4 plHaze;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vAux.x<.5?.96:vAux.x<1.5?.74:vAux.x<2.5?.78:.56;')
    .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=vAux.y;reflectedLight.directSpecular*=vAux.y*vAux.y;reflectedLight.indirectSpecular*=vAux.y;
  {vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=max(vBind.y-.7,0.);
   vec3 pl=plA*exp(-up*plLow)*(.34+.66*max(dot(wn,plAd)*.7+.3,0.))+plB*max(dot(wn,plBd)*.8+.2,0.)+plUp*(.5-.5*wn.y)*exp(-vBind.y*1.25);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*pl*vAux.y;}`)
    .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,plHaze.rgb,plHaze.a);\n#include <opaque_fragment>')
  };
  return m
 }
 const seed=T=>{const g=new T.BufferGeometry(),b=(name,a,size,norm)=>g.setAttribute(name,new T.BufferAttribute(a,size,norm));b('position',new Float32Array(9),3);b('normal',new Int8Array(9),3,true);b('color',new Uint16Array(9),3,true);b('aAux',new Float32Array(6),2);g.setIndex([0,1,2]);return g};
 function create(T,e,o={}){
  e.height=HEIGHT[e.id];
  const F=window.JourneyLookdev.figure,place=F.placeLight(T),group=new T.Group(),mesh=new T.Mesh(seed(T),material(T,place)),shade=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),F.shadowMaterial(T)),label=F.makeLabel(T,e,{lang:o.lang||'he'});
  group.name='painted:'+e.id;mesh.name='body:'+e.id;mesh.castShadow=false;mesh.receiveShadow=o.receiveShadow!==false;label.visible=!!o.label;
  shade.position.y=.004;shade.renderOrder=1;shade.name='shadow';shade.frustumCulled=false;group.add(mesh,shade,label);
  const st={x:0,y:0,z:0,yaw:0,mode:'stand'},U=shade.material.uniforms,up=new T.Vector3(0,1,0),n=new T.Vector3(0,1,0),wrap=a=>a-Math.PI*2*Math.round(a/(Math.PI*2));let sun=null,to=null,top=e.height,gone=false;
  U.yaw.value.set(.15,-.15);U.fL.value.set(.09,.02,0,0);U.fR.value.set(-.09,.02,0,0);label.position.y=top+.05;
  const set=()=>{
   group.position.set(st.x,st.y,st.z);group.rotation.y=st.yaw;shade.quaternion.setFromUnitVectors(up,n.clone().applyAxisAngle(up,-st.yaw));
   if(sun){const c=Math.cos(st.yaw),s=Math.sin(st.yaw),l=Math.hypot(sun.x,sun.z)||1,X=-sun.x/l,Z=-sun.z/l;U.dir.value.set(c*X-s*Z,s*X+c*Z,Math.min(1.75,Math.max(.3,top*1.5*l/Math.max(.2,sun.y))))}
  };
  const api={id:e.id,entry:e,group,mesh,label,painted:true,place,lod:'painted',ready:false,
   get state(){return {...st}},get triangles(){return mesh.geometry.index.count/3},
   standAt(v,yaw){if(Array.isArray(v))v={x:v[0],y:v.length>2?v[1]:0,z:v.at(-1)};Object.assign(st,{x:v.x,y:v.y||0,z:v.z});if(Number.isFinite(yaw))st.yaw=yaw;to=null;set();return api},
   turnTo(yaw){to=yaw;return api},
   update(dt){if(to!==null){const d=wrap(to-st.yaw),k=(dt||0)*.7;if(Math.abs(d)<=k){st.yaw=to;to=null}else st.yaw+=Math.sign(d)*k;set()}return api},
   walkTo(points,speed,q={}){const a=points.at(-1);api.standAt(a,q.facing);q.onArrive?.();return api},sit(){return api},lookAt(){return api},gesture(){return api},setPace(){return api},setLod(){return api},
   setLabelVisible(v){label.visible=!!v;return api},setLabelShare(){return api},
   setShadows(cast,receive){mesh.castShadow=!!cast;if(mesh.receiveShadow!==!!receive){mesh.receiveShadow=!!receive;mesh.material.needsUpdate=true}return api},
   setShade(q){if(q.long!==undefined)U.longer.value=q.long;if(q.amount!==undefined)U.amount.value=q.amount;if(q.tint!==undefined)U.tint.value.set(q.tint);if(q.lift!==undefined)shade.position.y=q.lift;if(q.normal){n.copy(q.normal);set()}return api},
   setSun(v){sun=v;set();return api},
   dispose(){gone=true;group.removeFromParent();if(!api.ready)mesh.geometry.dispose();mesh.material.dispose();shade.geometry.dispose();shade.material.dispose();label.material.map.dispose();label.material.dispose()}};
  api.loaded=fetchOne(T,e.id).then(f=>{
   if(gone)return;mesh.geometry.dispose();mesh.geometry=f.geometry;if(f.head)window.JourneyHeads.dress(T,api,{id:e.id,mesh,place,head:f.head});top=f.height;label.position.y=top+.05;api.ready=true;
   f.feet.forEach(([x,z],i)=>(i?U.fR:U.fL).value.set(x,z-.045,0,0));U.body.value.set((f.feet[0][0]+f.feet[1][0])/2,(f.feet[0][1]+f.feet[1][1])/2,0);set()
  }).catch(x=>console.warn('journey: painted: '+x.message));
  set();return api
 }
 return {NAMES,on,wants,create,get waiting(){return waiting}}
})();
