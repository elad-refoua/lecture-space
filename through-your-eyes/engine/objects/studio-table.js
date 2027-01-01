
(() => {
 'use strict';
 const {T,merge,damp}=window.JourneyKit;
 const top=.8,SIZE={globe:1.25,record:1.15,phone:1.1,agents:1.3,studio:1.15};
 window.JourneyObjects.studioTable={create(ctx,{kind}){
  const root=new T.Group(),scale=SIZE[kind]||1.1;
  const model=(/^(phone|record|globe|letter)$/.test(kind)?window.makeTableObject:window.makeStudyObject)(T,kind);
  model.scale.setScalar(scale);model.position.y=top;root.add(model);
  const w=.82*scale,cyl=new T.CylinderGeometry(1,1,1,56),leg=new T.CylinderGeometry(.03,.02,1,8),parts=[{geo:cyl,at:[0,top-.03,0],scale:[w,.045,w*.72],color:'#7a4c2e'},{geo:cyl,at:[0,top-.06,0],scale:[w*.97,.02,w*.69],color:'#c08b4e'}];
  for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])parts.push({geo:leg,at:[x*w*.52,top/2-.03,z*w*.36],scale:[1,top-.06,1],turn:[z*.1,0,-x*.12],color:'#3b261a'});
  root.add(merge(parts,new T.MeshStandardMaterial({vertexColors:true,roughness:.5})));
  model.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.isMeshBasicMaterial;o.receiveShadow=true}});
  let attention=.3,want=.3,ring=0,clock=0;const handset=model.userData.handset;
  return {root,footprint:{r:w,h:top+.62*scale},focus:[0,top+(kind==='phone'||kind==='letter'?.06:.3)*scale,0],
   shots:/phone|letter/.test(kind)?{close:{eye:[0,1.95,.95],aim:[0,top,-.02],fov:40},object:{eye:[.35,1.75,1.75],aim:[0,top+.03,0],fov:40}}:undefined,
   cue(name){
    if(name==='wake'||name==='play'||name==='turn'||name==='speak'||name==='gather')want=1;
    if(name==='ring'){want=1;ring=1}
    if(name==='answer')ring=0;
    if(name==='calm'||name==='hangup'){want=.3;ring=0}
   },
   step(){},
   update(dt,t){
    attention=damp(attention,want,2.2,dt);clock+=dt*(.35+.65*attention);
    model.userData.animate?.(clock,attention);
    if(handset){const b=ring*Math.max(0,Math.sin(t*2.1))*Math.sin(t*74);handset.rotation.y=b*.012;handset.position.x=b*.0025}
   }}
 }}
})();
