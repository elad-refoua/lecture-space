
window.JourneyGround=(() => {
 'use strict';
 const made=new Map();
 function unpack({x0,z0,N,M,d}){
  const raw=atob(d),floor=new Float32Array(N*M).fill(NaN);let q=0;
  for(let i=0;i<raw.length;i+=2){const h=raw.charCodeAt(i),n=raw.charCodeAt(i+1)+1;if(h)floor.fill((h-1)*.025-1.5,q,q+n);q+=n}
  const C=.15,cell=(x,z)=>{const i=Math.floor((x-x0)/C),j=Math.floor((z-z0)/C);return i<0||j<0||i>=N||j>=M?-1:j*N+i};
  const height=(x,z)=>{const q=cell(x,z);return q<0||Number.isNaN(floor[q])?null:floor[q]};
  return {solid:(x,z)=>height(x,z)===null,height}
 }
 const nowhere={solid:()=>true,height:()=>null,none:true};
 function of(w){
  if(made.has(w.id))return made.get(w.id);let g;
  if(w.id==='garden'||w.id==='wonders'){const l=window.JourneyPlaces.of(w.id,w.raw);g={solid:(x,z)=>l.solid(x,z),height:(x,z)=>l.height(x,z)}}
  else g=window.JOURNEY_GROUNDS?.[w.id]?unpack(window.JOURNEY_GROUNDS[w.id]):nowhere;
  g.meet=(e,d,y,far=48)=>{
   let good=null,shut=0;const step=.09;
   for(let s=.4;s<far;s+=step){const x=e.x+d.x*s,h=e.y+d.y*s,z=e.z+d.z*s,f=g.height(x,z),open=!g.solid(x,z);
    if(open&&f!==null){if(h<=f+.02)return {x,z,far:s};shut=0;good={x,z,far:s};y=f}
    else if(h<=y+.02)return {x,z,far:s};
    else if(h<y+2.1&&good&&(shut+=step)>.9)return good}
   return null
  };
  made.set(w.id,g);return g
 }
 return {of}
})();
