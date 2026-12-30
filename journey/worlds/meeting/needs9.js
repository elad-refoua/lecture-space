
(() => {
 'use strict';
 const NEEDS=['bond','information','rights','services','practical','language','three-am','able','control'];
 const MAP=[[1480,370],[1060,340],[640,380],[1300,530],[880,520],[470,540],[1440,690],[960,700],[520,700]],DEPTH=[17,22,15,25,19,24,16,21,18];
 window.JourneyObjects.needs9={create(ctx,{map='pane'}={}){
  const {T,color,merge}=window.JourneyKit,M=window.MeetingMatter,W=window.JourneyParts.meeting,root=new T.Group(),here=new T.Group();root.add(here);
  const small=map==='pane',view=small?W.places.valley.pane:W.places.valley.object,f=view.eye,d=[0,1,2].map(i=>view.aim[i]-f[i]),n=Math.hypot(...d);d.forEach((v,i)=>d[i]=v/n);
  const q=Math.hypot(d[0],d[2]),r=[-d[2]/q,0,d[0]/q],u=[r[1]*d[2]-r[2]*d[1],r[2]*d[0]-r[0]*d[2],r[0]*d[1]-r[1]*d[0]],k=540/Math.tan(view.fov*Math.PI/360),at=(x,y,z)=>[0,1,2].map(i=>f[i]+d[i]*z+r[i]*(x-960)/k*z+u[i]*(540-y)/k*z);
  const body=M.lathe([[.17,-.5],[.3,-.45],[.43,-.28],[.48,0],[.44,.27],[.31,.45],[.18,.5]],22),caps=[],lanterns=MAP.map(([x,y],i)=>{
   const z=DEPTH[i],px=small?[88+(x-470)*.52,250+(y-340)*1.42]:[x,y],p=at(px[0],px[1],z),h=(small?98:62)/k*z,w=h*.76,m=new T.Mesh(body,M.lit(i?'#ffcf94':'#ff9233',{level:i?1.05:1.6,hot:.32,rib:9}));
   m.position.set(...p);m.scale.set(w,h,w);m.rotation.y=i*1.7;here.add(m);for(const s of [-1,1])caps.push({geo:new T.CylinderGeometry(.175*w,.175*w,.045*h,18),at:[p[0],p[1]+s*.51*h,p[2]],color:'#3a2417'});caps.push({geo:new T.CylinderGeometry(.006*w,.006*w,.34*h,5),at:[p[0],p[1]-.7*h,p[2]],color:'#b08a50'},{geo:new T.SphereGeometry(.035*w,8,6),at:[p[0],p[1]-.88*h,p[2]],color:'#d2a052'});
   return {mesh:m,need:NEEDS[i],at:p,height:h,level:m.material.uniforms.level,tint:m.material.uniforms.tint}});
  const dark=merge(caps,new T.MeshLambertMaterial({vertexColors:true}));dark.castShadow=dark.receiveShadow=false;here.add(dark);
  return {root,here,lanterns,footprint:{r:6,h:9},focus:lanterns[4].at,update(){here.visible=W.there('needs9')}}
 }}
})();
