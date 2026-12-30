
window.JourneyCamera=(() => {
 'use strict';
 const {T,V,mix,clamp,ease}=window.JourneyKit,PI=Math.PI;
 const row=(t,{eye,aim,fov})=>{
  const x=aim.x-eye.x,y=aim.y-eye.y,z=aim.z-eye.z;
  return [t,eye.x,eye.y,eye.z,Math.atan2(-x,-z),Math.atan2(y,Math.hypot(x,z)),fov,Math.hypot(x,y,z)]
 };
 const still=shot=>()=>shot;
 function sample(keys,t){
  const rows=keys.map(k=>row(k.t,k.get()));
  for(let i=1;i<rows.length;i++){
   while(rows[i][4]-rows[i-1][4]>PI)rows[i][4]-=2*PI;
   while(rows[i][4]-rows[i-1][4]< -PI)rows[i][4]+=2*PI
  }
  let i=0;while(i<rows.length-2&&t>rows[i+1][0])i++;
  const a=rows[i],b=rows[i+1],dt=b[0]-a[0]||1,k=clamp((t-a[0])/dt);
  const slope=(n,h)=>{
   if(n<=0||n>=rows.length-1)return 0;
   const [p,q,r]=[rows[n-1],rows[n],rows[n+1]],u=(q[h]-p[h])/(q[0]-p[0]),v=(r[h]-q[h])/(r[0]-q[0]);
   if(u*v<=0)return 0;
   const m=2*u*v/(u+v);return Math.sign(m)*Math.min(Math.abs(m),3*Math.min(Math.abs(u),Math.abs(v)))
  };
  const k2=k*k,k3=k2*k,h00=2*k3-3*k2+1,h10=k3-2*k2+k,h01=3*k2-2*k3,h11=k3-k2;
  const f=h=>h00*a[h]+h10*dt*slope(i,h)+h01*b[h]+h11*dt*slope(i+1,h);
  return {p:V(f(1),f(2),f(3)),yaw:f(4),pitch:f(5),fov:f(6),far:f(7)}
 }
 const pose=shot=>{const r=row(0,shot);return {p:shot.eye.clone(),yaw:r[4],pitch:r[5],fov:r[6],far:r[7]}};
 const toShot=q=>{
  const c=Math.cos(q.pitch);return {eye:q.p.clone(),fov:q.fov,aim:q.p.clone().add(V(-Math.sin(q.yaw)*c,Math.sin(q.pitch),-Math.cos(q.yaw)*c).multiplyScalar(q.far||4))}
 };
 function apply(cam,q){
  cam.position.copy(q.p);cam.rotation.set(q.pitch,q.yaw,0,'YXZ');
  if(cam.fov!==q.fov){cam.fov=q.fov;cam.updateProjectionMatrix()}
  cam.updateMatrixWorld()
 }
 function pace(gets){
  const shots=gets.map(g=>g()),legs=[];
  for(let i=1;i<shots.length;i++){
   const a=row(0,shots[i-1]),b=row(0,shots[i]);let turn=Math.abs(b[4]-a[4])%(2*PI);if(turn>PI)turn=2*PI-turn;
   legs.push(Math.min(4.2,Math.pow(shots[i-1].eye.distanceTo(shots[i].eye),.75))+turn*2.3+Math.abs(b[5]-a[5])*1.5+(i===1||i===shots.length-1?1.1:.06))
  }
  const sum=legs.reduce((a,b)=>a+b,0);let t=0;
  const keys=gets.map((get,i)=>({t:i?(t+=legs[i-1]/sum):0,get}));keys.at(-1).t=1;
  keys.effort=sum;return keys
 }
 const reverse=keys=>Object.assign(keys.map(k=>({t:1-k.t,get:k.get})).reverse(),{effort:keys.effort});
 return {sample,pose,toShot,apply,pace,reverse,still,ease}
})();
