
(() => {
 'use strict';
 window.JourneyObjects.chairs={create(){
  const {T,V,color}=window.JourneyKit,M=window.MeetingMatter,W=window.JourneyParts.meeting,root=new T.Group(),here=new T.Group();root.add(here);
  const at=(n,x,y,z)=>{const [a,b,yaw]=W.poses[n].talk,c=Math.cos(yaw),s=Math.sin(yaw);return [a+x*c+z*s,y,b-x*s+z*c]};
  const phone=new T.Mesh(M.pad(.076,.009,.155,.004,3),new T.MeshStandardMaterial({color:'#0b0d12',roughness:.18,metalness:.3}));phone.position.set(...at('amber',.425,.678,.13));phone.rotation.y=W.poses.amber.talk[2]+.18;here.add(phone);
  const ends=[at('green',0,.9,-.17),at('amber',0,.9,-.17)].map(p=>V(...p)),n=60,material=new T.MeshBasicMaterial({color:color('#ffc27a').multiplyScalar(1.5)});
  const curve=sag=>new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>{const k=i/16,p=ends[0].clone().lerp(ends[1],k);p.y-=sag*.2*(1-(2*k-1)**2);return p}));
  const thread=new T.Mesh(new T.TubeGeometry(curve(1),n,.0042,6),material);here.add(thread);
  return {root,phone,thread,curve,here,footprint:{r:1.8,h:1.1},focus:[-.8,.8,1.2],update(dt,t){here.visible=W.there('chairs')}}
 }}
})();
