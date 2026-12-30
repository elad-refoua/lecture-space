
(() => {
 'use strict';
 const D=(x,z,k)=>({x,z,yaw:Math.atan2(-x,7.3-z)*k});
 const P=globalThis.PRACTICE_PLAN={
  yard:{x0:-10.2,x1:13.2,z0:-13,z1:9.6},
  wallH:3.3,rightH:2.62,parapet:.96,open:{x:8.6,z:-3.7},
  gate:{w:2.3,h:2.75},
  road:{x:2.6,z:-4.9},
  desks:[D(6.25,0,.62),D(3.75,-1.17,.55),D(1.25,-1.73,.3),D(-1.25,-1.73,.3),D(-3.75,-1.17,.55),D(-6.25,0,.62)],
  desk:{w:1.5,d:.8,h:.76},
  awnings:[{x:5.22,z:-.75,yaw:-.32,w:4.5,d:2.5,y0:2.95,y1:2.42},{x:-5.22,z:-.75,yaw:.32,w:4.5,d:2.5,y0:2.95,y1:2.42}],
  crossing:{z0:-6.75,z1:-5.25,light:[0,3.6,-7.6],pole:3.05},
  path:{z:-10.1,x0:-8.9,x1:8.6,w:1.2,stops:[-6.3,-2.1,2.1,6.3],door:[-10.2,-10.1]},
  table:{x:11.25,z:-6.85,w:1.6,d:.9},
  live:{chair:[11.4,-1.05],opposite:[12.5,-1.9],beside:[11.88,-.44],second:[12.55,-.72],doors:[-2.8,-1.45]},
  hatch:{x:7.0,z:3.9,w:2.2,h:2.25},
  lamps:null
 };
 const c=(d,x,z)=>[d.x+Math.cos(d.yaw)*x+Math.sin(d.yaw)*z,d.z-Math.sin(d.yaw)*x+Math.cos(d.yaw)*z];
 P.onDesk=(i,x,z)=>c(P.desks[i],x,z);
 P.lampAt=[-.52,-.2];
 P.lamps=[...P.desks.map((d,i)=>{const q=c(d,-.44,.02);return [q[0],1.1,q[1],5.6]}),
  [.46,3.6,-7.36,10],[0,3.6,-7.36,10],[-.46,3.6,-7.36,10],[-3.55,3.55,-12.55,8],[-9.7,2.65,-8.75,6],[12.85,2.1,-3.95,6]];
 const b=(x0,x1,y0,y1,z0,z1,pass=0)=>({at:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],size:[x1-x0,y1-y0,z1-z0],yaw:0,pass});
 P.boxes=()=>{
  const {x0,x1,z0,z1}=P.yard,H=P.wallH,out=[
   b(x0-.3,x0,0,H,z0,z1),b(x1,x1+.3,0,P.rightH,P.open.z,z1),b(x1,x1+.3,0,P.parapet,z0,P.open.z),b(P.open.x,x1,0,P.parapet,z0-.3,z0),
   b(x0,-P.gate.w/2,0,H,z1,z1+.3),b(P.gate.w/2,x1,0,H,z1,z1+.3),b(-P.gate.w/2,P.gate.w/2,P.gate.h,H,z1,z1+.3),
   b(x0,-2.75,0,5.7,z0-6,z0),b(2.75,P.open.x,0,5.1,z0-6,z0)];
  for(const d of P.desks)out.push({at:[d.x,P.desk.h-.03,d.z],size:[P.desk.w,.06,P.desk.d],yaw:d.yaw,pass:0},{at:[...c(d,0,.34)].reduce((a,v,i)=>i?[a[0],.5,v]:[v],[]),size:[P.desk.w-.1,.46,.05],yaw:d.yaw,pass:0});
  for(const a of P.awnings)for(let i=0;i<4;i++){const k=(i+.5)/4,q=c(a,0,(k-.5)*a.d);out.push({at:[q[0],a.y0+(a.y1-a.y0)*k-.08,q[1]],size:[a.w,.05,a.d/4],yaw:a.yaw,pass:.3})}
  for(const a of P.awnings){const s=Math.sign(a.x),q=c(a,s*a.w*.25,-a.d/2+.06);out.push({at:[q[0],1.75,q[1]],size:[a.w*.5,2.3,.04],yaw:a.yaw,pass:.3})}
  out.push(b(P.hatch.x-P.hatch.w/2,P.hatch.x+P.hatch.w/2,0,P.hatch.h,P.hatch.z-.42,P.hatch.z-.16),b(P.hatch.x-.8,P.hatch.x+.8,.98,1.06,P.hatch.z-.2,P.hatch.z+.3));
  return out
 };
 P.feet=()=>{
  const out=[],leg=(x,z,r,h)=>out.push(b(x-r,x+r,0,h,z-r,z+r));
  for(const d of P.desks){for(const [x,z] of [[-.68,-.33],[.68,-.33],[-.68,.33],[.68,.33]]){const q=c(d,x,z);leg(q[0],q[1],.04,.7)}const q=c(d,.05,-.85);out.push({at:[q[0],.44,q[1]],size:[.4,.05,.4],yaw:d.yaw,pass:0})}
  for(const a of P.awnings)for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const q=c(a,x*(a.w/2-.06),z*(a.d/2-.06));leg(q[0],q[1],.05,2.3)}
  for(const s of [-1,1])leg(s*P.crossing.pole,P.crossing.light[2],.09,3);
  out.push(b(-9.45,-8.75,.35,.8,-4.95,-4.05),b(-9.4,-5.6,.62,.75,-6.95,-6.45),b(4.2,6.8,.66,.78,-7.2,-6.2),b(11.95,12.75,.6,.86,2.95,4.15),b(12.55,13.2,0,.46,6.4,9.6),b(11,13.2,0,.46,8.95,9.6),b(-8.3,-7.5,0,.42,8.35,8.95));
  return out
 }
})();
