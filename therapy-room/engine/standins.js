
(() => {
 'use strict';
 const {T,V,merge}=window.JourneyKit;
 window.JourneyObjects.standin={create(ctx,{form='plinth'}={}){
  const root=new T.Group();
  if(form==='plinth'){
   const c=(r0,r1,h)=>new T.CylinderGeometry(r0,r1,h,28);
   root.add(merge([{geo:c(.36,.38,.07),at:[0,.035,0],color:'#a8987c'},{geo:c(.29,.31,.62),at:[0,.38,0],color:'#c4b394'},{geo:c(.36,.33,.06),at:[0,.72,0],color:'#d2c2a4'}],new T.MeshStandardMaterial({vertexColors:true,roughness:.9})))
  }
  return {root,standin:true,footprint:form==='plinth'?{r:.38,h:.75}:{r:.2,h:.2},focus:[0,.7,0],cue(){},step(){},update(){}}
 }};
 window.JourneyFigures.partner={create(ctx,options,cast){
  if(window.JourneyPainted?.wants(cast)&&window.JourneyCompany?.owns(cast))return window.JourneyCompany.facade(cast);
  const root=new T.Group(),position=V();let heading=0,left=0,from=V(),to=V(),time=1;
  Object.defineProperty(root,'visible',{configurable:true,get:()=>false,set(){}});
  const flat=p=>p.isVector3?p:V(p[0],0,p.at(-1));
  return {root,position,get heading(){return heading},get walking(){return left>0},
   walk(points,{ms,speed}={}){from.copy(flat(points[0]));to.copy(flat(points.at(-1)));time=ms?ms/1000:from.distanceTo(to)/(speed||1.2);left=time;position.copy(from);heading=Math.atan2(to.x-from.x,to.z-from.z)},
   stand(p,yaw=0){position.copy(flat(p));heading=yaw;left=0},look(){},cue(){},
   update(dt){if(left>0){left=Math.max(0,left-dt);position.lerpVectors(from,to,1-left/(time||1))}}}
 }}
})();
