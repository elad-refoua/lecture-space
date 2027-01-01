
(() => {
 'use strict';
 window.JourneyObjects['twelve-pages']={create(ctx,{}={}){
  const F=window.JourneyField,{T,V,M,block,rod,tube,grid,place,PRINT,WOOD}=F,root=new T.Group(),r=F.chance(31);
  const A=V(-.86,0,.22),B=V(.47,0,-1.02),d=B.clone().sub(A),L=d.length();d.normalize();const n=V(-d.z,0,d.x),yaw=Math.atan2(n.x,n.z);
  const ROWS=[2.04,1.42,.82],PW=.375,PH=.49,sag=(k,row)=>-.055*(1-Math.pow(k*2-1,2))-(row?.0:.012*Math.sin(k*12.6));
  const lampAt=A.clone().addScaledVector(d,.30).addScaledVector(n,.30).setY(1.06);
  const mat=F.matter({lamp:{at:[lampAt.x,lampAt.y-.02,lampAt.z],color:'#ffc890',power:.66}}),b=new F.Press();
  const on=(k,y,z=0)=>A.clone().addScaledVector(d,k*L).addScaledVector(n,z).setY(y);
  for(const [p,e] of [[A,-1],[B,1]]){
   const g=new T.CylinderGeometry(.036,.047,2.5,14,8),q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setX(i,q.getX(i)+.010*Math.sin(y*3.1+e));q.setZ(i,q.getZ(i)+.008*Math.sin(y*2.3))}g.translate(0,1.05,0);g.computeVertexNormals();
   b.add(g,place(p.x,0,p.z,yaw,0,-e*.030),{...M.grey,color:'#8b8175',along:'y',shade:(x,y)=>.45+.55*Math.min(1,Math.max(0,y/.5))});
   b.add(rod(.05,.03,.035),place(p.x+e*d.x*.07,2.29,p.z+e*d.z*.07,yaw,0,-e*.03),{...M.grey,color:'#756a5d'});
   for(const y of ROWS){const a=on(e<0?0:1,y);b.add(new T.TorusGeometry(.05,.0045,5,16),place(a.x+e*d.x*.05*y/2.2,y,a.z+e*d.z*.05*y/2.2,yaw,Math.PI/2),M.cord)}
   const f=p.clone().addScaledVector(d,e*.85);b.add(tube([[p.x+e*d.x*.06,2.2,p.z+e*d.z*.06],[(p.x+f.x)/2,1.09,(p.z+f.z)/2],[f.x,-.05,f.z]],.0045,8,5),null,M.cord)}
  ROWS.forEach((y,row)=>{const p=[];for(let i=0;i<=16;i++){const q=on(i/16,y+sag(i/16,row));p.push(q.toArray())}b.add(tube(p,.0042,40,6),null,M.cord)});
  const peg=(q,o=0)=>{for(const s of [-1,1])b.add(block(.013,.072,.009,.002),place(q.x+n.x*.0075*s,q.y-.047,q.z+n.z*.0075*s,yaw,s*.07,o),{...M.pale,along:'y'})};
  const spot=i=>(i+.5)/4*.93+.035;
  for(const row of [1,2])for(let i=0;i<4;i++)for(const s of [-1,1]){const k=spot(i)+s*(PW*.36)/L*(row===1?1:.92),q=on(k,ROWS[row]+sag(k,row));peg(q,(r()-.5)*.35)}
  const page=(row,i,color,press)=>{const k=spot(i),seed=.11+row*.31+i*.137,c=on(k,ROWS[row]+sag(k,row)),bow=(r()-.5)*.05,curl=.035+.05*r(),tilt=(r()-.5)*.02;
   press.add(grid(10,12,(u,v)=>{const x=(u-.5)*PW,y=-(1-v)*PH,h=1-v,z=.010*Math.sin(u*Math.PI*2.2+seed*9)*h+curl*h*h*(.5+.8*u)+bow*h+.016*Math.sin(u*Math.PI)*(1-h)*(1-h);const q=c.clone().addScaledVector(d,x+tilt*h).addScaledVector(n,z);q.y+=y+.012-.010*Math.sin(u*Math.PI)*v;return q.toArray()}),null,{color,k:PRINT,r:.88,e:seed,s:(x,y)=>.007*Math.pow(Math.max(0,(ROWS[row]-y)/PH),2)});
   for(const s of [-1,1]){const kk=k+s*PW*.36/L;peg(on(kk,ROWS[row]+sag(kk,row)),(r()-.5)*.1)}};
  const TAN='#dfbd92',GREEN='#c3d3c8';[TAN,GREEN,TAN,TAN].forEach((c,i)=>page(0,F.reading()<0?3-i:i,c,b));
  const arm=A.clone().addScaledVector(d,-.035);b.add(tube([[arm.x,1.33,arm.z],[arm.x+n.x*.14+d.x*.12,1.43,arm.z+n.z*.14+d.z*.12],[lampAt.x,1.36,lampAt.z],[lampAt.x,1.215,lampAt.z]],.008,22,7),null,M.iron);
  F.lantern(b,lampAt.x,lampAt.y-.125,lampAt.z,1.05);
  const body=b.build(mat,root,{name:'lines and pages'}),halo=F.glow('#ffbd7c',1.0,[lampAt.x,lampAt.y,lampAt.z],.30);root.add(halo);
  root.add(F.shades([[A.x,.015,A.z,.5,.5,.7,1],[B.x,.015,B.z,.5,.5,.7,1],[-.05,.012,-.4,.8,2.0,.35,1,-.7]]));
  return {root,parts:{body,halo,mat,page,rows:ROWS,on},footprint:{r:1,h:2.3},focus:[-.05,1.6,-.4],
   shots:{object:{eye:[.35,1.45,2.45],aim:[-.22,1.48,-.42],fov:46},close:{eye:[.75,1.7,1.15],aim:[-.05,1.72,-.4],fov:44}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t}}
 }}
})();
