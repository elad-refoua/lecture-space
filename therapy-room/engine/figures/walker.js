
(() => {
 'use strict';
 const {T,V,merge,damp,clamp}=window.JourneyKit;
 window.JourneyFigures.walker={create(ctx,options,cast={}){
  const look={coat:'#8a4b36',hair:'#2d211b',skin:'#c99676',legs:'#2b2f38',scarf:'#d9a75a',height:1.72,...cast.look};
  const root=new T.Group(),body=new T.Group();root.add(body);root.scale.setScalar(look.height/1.72);
  const lathe=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),20),ball=new T.SphereGeometry(1,18,14);
  body.add(merge([
   {geo:lathe([[.001,1.44],[.09,1.43],[.19,1.38],[.215,1.2],[.185,1.02],[.2,.86],[.235,.62],[.225,.6],[.001,.62]]),scale:[1,1,.72],color:look.coat},
   {geo:lathe([[.075,1.4],[.105,1.42],[.11,1.47],[.08,1.5]]),color:look.scarf},{geo:new T.CylinderGeometry(.05,.055,.12,12),at:[0,1.49,0],color:look.skin}]));
  const head=new T.Group();head.position.y=1.55;body.add(head);
  head.add(merge([{geo:ball,at:[0,.075,.005],scale:[.088,.115,.1],color:look.skin},{geo:ball,at:[0,.105,-.018],scale:[.1,.105,.105],color:look.hair}]));
  const limb=(l,r0,r1,color,foot)=>merge([{geo:new T.CylinderGeometry(r0,r1,l,10),at:[0,-l/2,0],color},...(foot?[{geo:ball,at:[0,-l,.05],scale:[.045,.04,.11],color:'#1d1a18'}]:[{geo:ball,at:[0,-l,0],scale:[.036,.05,.03],color:look.skin}])]);
  const joint=(parent,x,y)=>{const g=new T.Group();g.position.set(x,y,0);parent.add(g);return g};
  const legs=[-1,1].map(s=>{const hip=joint(body,s*.085,.82),knee=joint(hip,0,-.4);hip.add(limb(.4,.075,.055,look.legs));knee.add(limb(.38,.052,.038,look.legs,true));return {hip,knee}});
  const arms=[-1,1].map(s=>{const g=joint(body,s*.205,1.36);g.rotation.z=s*.09;const m=limb(.29,.05,.04,look.coat),e=joint(g,0,-.28);g.add(m);e.add(limb(.27,.04,.032,look.coat));return {g,e,s}});
  let path=null,length=0,gone=0,speed=0,phase=0,stride=0,aim=null,yaw=0;const lens=[];
  function at(d,out=V()){
   let i=0;while(i<lens.length-1&&d>lens[i])d-=lens[i++];
   return out.lerpVectors(path[i],path[i+1],clamp(d/lens[i]))
  }
  const turn=(a,b,k)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*k};
  return {root,height:look.height,
   get position(){return root.position},get heading(){return yaw},get walking(){return !!path},
   walk(points,{ms,speed:v}={}){
    path=points.map(p=>p.isVector3?p.clone():V(p[0],0,p.at(-1)));lens.length=0;for(let i=1;i<path.length;i++)lens.push(Math.max(1e-4,path[i].distanceTo(path[i-1])));
    length=lens.reduce((a,b)=>a+b,0);gone=0;speed=ms?length/(ms/1000):v||1.25;root.position.copy(path[0]);const d=path[1].clone().sub(path[0]);yaw=Math.atan2(d.x,d.z);root.rotation.y=yaw
   },
   stand(p,angle=yaw){path=null;root.position.copy(p.isVector3?p:V(p[0],0,p.at(-1)));yaw=root.rotation.y=angle},
   look(v){aim=v},
   update(dt,t){
    if(path){
     gone=Math.min(length,gone+dt*speed);root.position.copy(at(gone));
     const ahead=at(Math.min(length,gone+.5)).sub(root.position);if(ahead.lengthSq()>1e-4)yaw=turn(yaw,Math.atan2(ahead.x,ahead.z),1-Math.exp(-dt*5));
     root.rotation.y=yaw;if(gone>=length)path=null
    }
    stride=damp(stride,path?1:0,7,dt);phase+=dt*(path?speed:0)*4.3;
    legs.forEach(({hip,knee},i)=>{const a=phase+i*Math.PI;hip.rotation.x=-Math.sin(a)*.46*stride;knee.rotation.x=(.12+.62*Math.max(0,Math.cos(a)))*stride});
    arms.forEach(({g,e},i)=>{g.rotation.x=Math.sin(phase+i*Math.PI)*.34*stride+.02*Math.sin(t*1.1+i);e.rotation.x=-.18-.25*stride});
    body.position.y=.018*Math.abs(Math.cos(phase))*stride-.012*stride+.004*Math.sin(t*1.6);body.rotation.x=.035*stride;
    let y=0,x=0;if(aim){const q=aim.clone().sub(root.position);y=clamp(turn(yaw,Math.atan2(q.x,q.z),1)-yaw,-1.1,1.1);x=clamp(-Math.atan2(q.y-1.6,Math.hypot(q.x,q.z)),-.4,.4)}
    head.rotation.y=damp(head.rotation.y,y+.05*Math.sin(t*.5),4,dt);head.rotation.x=damp(head.rotation.x,x,4,dt)
   }}
 }}
})();
