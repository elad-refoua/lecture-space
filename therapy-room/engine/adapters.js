
window.JourneyAdapt=(() => {
 'use strict';
 const {T,V}=window.JourneyKit;
 const nothing=()=>{};
 function prepare(root){
  const lights=[];
  root.updateMatrixWorld(true);
  root.traverse(o=>{
   if(o.isLight)lights.push(o);
   for(const m of [].concat(o.material||[])){
    if(m.blending===T.AdditiveBlending){
     m.blending=T.CustomBlending;m.blendSrc=m.premultipliedAlpha?T.OneFactor:T.SrcAlphaFactor;m.blendDst=T.OneFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor
    }
   }
  });
  const inverse=root.matrixWorld.clone().invert(),live={lamps:[],turn:new T.Quaternion()};
  for(const l of lights){
   if(l.isPointLight||l.isSpotLight){const p=l.getWorldPosition(V()).applyMatrix4(inverse);l.removeFromParent();l.position.copy(p);live.lamps.push(l)}
   else{if(l.isDirectionalLight&&(!live.sun||l.intensity>live.sun.intensity))live.sun=l;if(l.isHemisphereLight)live.air=l;l.removeFromParent()}
  }
  live.lamps.sort((a,b)=>b.intensity-a.intensity);
  return lights.length?live:null
 }
 function world(w,id){
  if(!w?.root||!w.stations)throw Error('world '+id+' has no root or stations');
  const live=prepare(w.root),env={...w.env};if(live&&!env.live)env.live=live;
  return with_({update:nothing,presence:nothing,cue:nothing,scene:nothing,enter:nothing,leave:nothing,dispose(){window.JourneyKit.dispose(w.root)}},w,{env})
 }
 function object(o,id){
  if(!o?.root)throw Error('object '+id+' has no root');
  prepare(o.root);
  let footprint=o.footprint;
  if(!footprint){
   const box=new T.Box3().setFromObject(o.root),s=box.getSize(V());footprint={r:Math.max(s.x,s.z)/2,h:s.y}
  }
  return with_({update:nothing,cue:nothing,step:nothing,dispose(){window.JourneyKit.dispose(o.root)}},o,{footprint})
 }
 function figure(f,id){
  for(const need of ['root','walk','stand','update'])if(!f?.[need])throw Error('figure '+id+' has no '+need);
  prepare(f.root);
  return with_({height:1.7,look:nothing,sit:f.stand.bind(f),dispose(){window.JourneyKit.dispose(f.root)}},f)
 }
 const with_=(defaults,m,over={})=>{const o=Object.defineProperties(defaults,Object.getOwnPropertyDescriptors(bind(m)));
  for(const [k,value] of Object.entries(over))Object.defineProperty(o,k,{value,writable:true,enumerable:true,configurable:true});return o};
 function bind(m){
  const out={};
  for(let p=m;p&&p!==Object.prototype;p=Object.getPrototypeOf(p))for(const k of Object.getOwnPropertyNames(p)){
   if(k==='constructor'||k in out)continue;
   const v=m[k];if(typeof v==='function')out[k]=v.bind(m);
   else Object.defineProperty(out,k,{get:()=>m[k],set:x=>{if(k!=='env'&&k!=='footprint')m[k]=x},enumerable:true,configurable:true})
  }
  return out
 }
 return {world,object,figure,prepare}
})();
