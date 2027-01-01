
(() => {
 'use strict';
 const T=window.THREE;
 window.JourneyWorlds=window.JourneyWorlds||{};
 window.JourneyObjects=window.JourneyObjects||{};
 window.JourneyFigures=window.JourneyFigures||{};
 window.JourneyActs=window.JourneyActs||{};
 window.JourneyParts=window.JourneyParts||{};
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const mix=(a,b,k)=>a+(b-a)*k;
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const span=(t,a,b)=>clamp((t-a)/(b-a));
 const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k));
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const color=c=>c?.isColor?c.clone():new T.Color(c);
 function chance(seed=1){
  let s=seed>>>0;
  return ()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 }
 function canvasTexture(w,h,paint,{srgb=true,repeat=false}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  return t
 }
 function merge(parts,material){
  const o=new T.Object3D(),lists=[],n=new T.Matrix3();let count=0;
  for(const p of parts){
   const g=p.geo.index?p.geo.toNonIndexed():p.geo.clone();
   o.position.set(...(p.at||[0,0,0]));o.rotation.set(...(p.turn||[0,0,0]));
   const s=p.scale??1;Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);
   o.updateMatrix();g.applyMatrix4(o.matrix);count+=g.attributes.position.count;lists.push([g,color(p.color??'#ffffff')])
  }
  const pos=new Float32Array(count*3),nor=pos.slice(),col=pos.slice();let i=0;
  for(const [g,c] of lists){
   pos.set(g.attributes.position.array,i);nor.set(g.attributes.normal.array,i);
   for(let k=0;k<g.attributes.position.count;k++)col.set([c.r,c.g,c.b],i+k*3);
   i+=g.attributes.position.array.length;g.dispose()
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));
  geo.setAttribute('color',new T.BufferAttribute(col,3));
  const m=new T.Mesh(geo,material||new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
  m.castShadow=m.receiveShadow=true;return m
 }
 function windy(material,{strength=.12,height=1}={}){
  const time={value:0};
  material.onBeforeCompile=s=>{
   s.uniforms.windTime=time;
   s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
     vec2 windAt=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);
    #else
     vec2 windAt=position.xz;
    #endif
    float bend=max(0.,position.y)/${height.toFixed(3)};bend*=bend*${strength.toFixed(3)};
    transformed.x+=bend*(sin(windTime*1.3+windAt.x*.55+windAt.y*.31)+.45*sin(windTime*3.1+windAt.x*1.7));
    transformed.z+=bend*.6*cos(windTime*1.1+windAt.y*.6);`)
  };
  material.userData.wind=time;return material
 }
 const soft=(()=>{let t;return ()=>t||=canvasTexture(64,64,(c,w)=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff90');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,w,w)
 })})();
 function dispose(root){
  const drop=new Set();
  root.traverse(o=>{
   if(o.geometry)drop.add(o.geometry);
   for(const m of [].concat(o.material||[])){drop.add(m);for(const v of Object.values(m))if(v?.isTexture&&v!==soft())drop.add(v)}
   if(o.isInstancedMesh)drop.add(o)
  });
  for(const x of drop)x.dispose?.();root.removeFromParent()
 }
 const loading=new Map();
 function load(src){
  if(!loading.has(src))loading.set(src,new Promise(async done=>{if(window.JourneyFirst)await window.JourneyFirst;
   let n=0;const go=()=>{const s=document.createElement('script');s.src=src;s.async=false;
   s.onload=()=>done(true);s.onerror=()=>{s.remove();if(++n<4)setTimeout(go,800*n);else{console.warn('journey: missing '+src);done(false)}};
   document.head.append(s)};go()
  }));
  return loading.get(src)
 }
 window.JourneyKit={T,clamp,mix,ease,span,damp,V,color,chance,canvasTexture,merge,windy,soft,dispose,load}
})();
