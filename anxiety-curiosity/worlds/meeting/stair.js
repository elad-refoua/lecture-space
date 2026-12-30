
(() => {
 'use strict';
 window.JourneyObjects.stair={create(){
  const {T,merge}=window.JourneyKit,M=window.MeetingMatter,W=window.JourneyParts.meeting,root=new T.Group(),plan=new T.Group();root.add(plan);
  const C=[-1.75,-6.95],w=2.05,h=1.5,bar=(x,z,a,b)=>({geo:new T.BoxGeometry(a,.012,b),at:[x,.006,z],color:'#d2a052'}),B=[];
  for(const k of [-1,0,1]){B.push(bar(C[0]+k*w,C[1],.028,2*h+.028));B.push(bar(C[0],C[1]+k*h,2*w+.028,.028))}
  const lines=merge(B,new T.MeshStandardMaterial({vertexColors:true,metalness:.8,roughness:.34}));lines.castShadow=lines.receiveShadow=false;
  const fields=M.thing('planks',W.baker,o=>{[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],i)=>o.add(M.sheet(M.cuts(-w/2,w/2,.3),M.cuts(-h/2,h/2,.3)),[C[0]+a*w/2,.005,C[1]+b*h/2],['#a97748','#9b6b40','#93643b','#b08050'][i],{turn:[-Math.PI/2,0,0]}))},{seed:21});
  plan.add(lines,fields);
  return {root,plan,fields:{centre:C,cell:[w,h]},footprint:{r:3,h:2.6},focus:[.6,1.2,-10.8],update(){plan.visible=W.there('stair')}}
 }}
})();
