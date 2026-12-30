
(() => {
 'use strict';
 const {T,V}=window.JourneyKit;
 window.JourneyFigures.person={create(ctx,options,cast={}){
  if(window.JourneyCompany?.owns(cast))return window.JourneyCompany.facade(cast);
  const F=window.JourneyLookdev.figure,base=F.cast.find(p=>p.id===(cast.like||cast.id))||F.cast[0];
  const f=F.create(T,{...base,...cast.look,id:cast.id,name_he:cast.name||' ',name_en:''},{lod:'mid'}),at=V();
  f.setLabelVisible(false);
  const flat=p=>p.isVector3?p:V(p[0],0,p.at(-1));
  return {root:f.group,height:base.height,
   get position(){const s=f.state;return at.set(s.x,s.y,s.z)},get heading(){return f.state.yaw},get walking(){return /walk|turning/.test(f.state.mode)},
   walk(points,{ms,speed}={}){
    const p=points.map(flat);let L=0;for(let i=1;i<p.length;i++)L+=p[i].distanceTo(p[i-1]);
    f.walkTo(p,ms?L/(ms/1000):speed||1.2,{fromHere:false})
   },
   stand(p,yaw){f.standAt(flat(p),yaw)},sit(p,yaw){f.standAt(flat(p),yaw);f.sit({now:true})},
   look(v){f.lookAt(v,{turnBody:false})},cue(name,data){if(name==='introduce')f.setLabelVisible(!!cast.name);else f.gesture(name,data||{})},
   update:(dt,t)=>f.update(dt,t),dispose:()=>f.dispose()}
 }}
})();
