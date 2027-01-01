
window.JourneyPlaces=(() => {
 'use strict';
 const {T,V,clamp,mix}=window.JourneyKit,PI=Math.PI,GAP=.36;
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const nearSegment=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],k=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a[0]-dx*k,z-a[1]-dz*k)};
 const uniform=(root,name)=>{let u=null;root.traverse(o=>{u||=o.material?.uniforms?.[name]});return u};
 function garden(raw){
  const lanterns=[],m=new T.Matrix4();
  raw.root.traverse(o=>{if(o.name==='Lantern frames')for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(m.elements[13]<.1)lanterns.push([m.elements[12],m.elements[14]])}});
  const BENCH={x:2.75,z:4.55,yaw:-2.62+PI},c=Math.cos(BENCH.yaw),s=Math.sin(BENCH.yaw),ends=[-1,1].map(k=>[BENCH.x+c*k*.85,BENCH.z-s*k*.85]);
  const gates={booth:135,wonders:90,workshop:45,meeting:0,library:315,practice:270,observatory:225,entrance:180};
  function solid(x,z){
   const r=Math.hypot(x,z);
   if(r<4.04+GAP)return true;
   if(nearSegment(x,z,...ends)<.28+GAP)return true;
   for(const l of lanterns)if(Math.hypot(x-l[0],z-l[1])<.14+GAP)return true;
   if(r>13.9){
    const a=Math.atan2(x,-z),q=a-Math.round(a/(PI/4))*PI/4;if(Math.abs(r*Math.sin(q))>.78)return true
   }
   return r>22
  }
  const U={};for(const n of ['uPool','uLan','uGate','uMid','uHor'])U[n]=uniform(raw.root,n);
  const map=U.uPool?.value?.image,pool=(x,z,k)=>{
   if(!map)return 0;const n=map.width,i=clamp(Math.round((x/44+.5)*n-.5),0,n-1),j=clamp(Math.round((z/44+.5)*n-.5),0,n-1),q=map.data[(j*n+i)*4+k]/255;return q*q*3.2
  };
  function light(x,z,far,L){
   const on=U.uLan?.value??0,r=pool(x,z,0),g=pool(x,z,1),b=pool(x,z,2);
   L.plA.value.setRGB(r*on*1.25,g*on*1.25,b*on*1.25);L.plLow.value=.62;
   const dx=pool(x+.7,z,0)-pool(x-.7,z,0),dz=pool(x,z+.7,0)-pool(x,z-.7,0),l=Math.hypot(dx,dz);
   L.plAd.value.set(dx,.16*l+.02,dz).normalize();
   L.plUp.value.setRGB(r*on*.5,g*on*.45,b*on*.4);
   const s=Math.floor(Math.atan2(x,-z)/(PI/4)+.5),w=U.uGate?.value[(((3-s+8)%8)+8)%8];
   if(w){const a=s*PI/4,vx=Math.sin(a)*15.9-x,vz=-Math.cos(a)*15.9-z,d2=vx*vx+vz*vz+1.6,k=w.w*2.2/(1+d2*.85);L.plB.value.setRGB(w.x*k,w.y*k,w.z*k);L.plBd.value.set(vx,.4,vz).normalize()}
   if(U.uHor){const h=U.uHor.value,q=U.uMid.value;L.plHaze.value.set(mix(h.r,q.r,.5)*.8,mix(h.g,q.g,.5)*.8,mix(h.b,q.b,.5)*.8,1-Math.exp(-Math.max(far-12,0)*.0052))}
  }
  const places={bench:{at:[BENCH.x-s*.42-c*.17,BENCH.z-c*.42+s*.17],yaw:BENCH.yaw+PI,seat:.475}};
  const out=a=>[Math.sin(a),-Math.cos(a)];
  function named(name,add){
   if(raw.places?.[name])return raw.places[name];
   if(places[name])return places[name];
   const g=/^gate:(\w+)$/.exec(name)?.[1];if(!(g in gates))return null;
   const a=gates[g]*PI/180,o=out(a),r=12.6-(add[0]||0),q=add[1]??1.9;return {at:[o[0]*r-o[1]*q,o[1]*r+o[0]*q],yaw:PI-a}
  }
  return {solid,light,named,shadows:true,height:()=>0,watch:{kite:V()},
   tick(){const k=raw.root.getObjectByName('Kite');if(k)this.watch.kite.copy(k.position)}}
 }
 function field(raw){
  const all=raw.path?{at:k=>({eye:raw.path.at(k*raw.path.length)})}:raw.travel(null,'lookout'),line=[],marks={},ground=(x,z)=>raw.height(x,z);
  for(let i=0;i<=900;i++){const e=all.at(i/900).eye,p=line.at(-1);if(!p||Math.hypot(e.x-p.x,e.z-p.z)>.45)line.push({x:e.x,z:e.z,u:p?p.u+Math.hypot(e.x-p.x,e.z-p.z):0})}
  const nearest=(x,z)=>{let b=line[0],d=1e9;for(const p of line){const q=(p.x-x)**2+(p.z-z)**2;if(q<d){d=q;b=p}}return {p:b,d:Math.sqrt(d)}};
  const solids=[];
  for(const [name,s] of Object.entries(raw.stations)){
   const c=Math.cos(s.yaw),k=Math.sin(s.yaw),L=(x,z)=>[s.at[0]+c*x+k*z,s.at[2]-k*x+c*z],q=s.sheet,h=q.width/2+.12,a=q.yaw;
   marks[name]=nearest(...L(0,4.35)).p.u;
   solids.push({from:L(q.at[0]-Math.cos(a)*h,q.at[2]+Math.sin(a)*h),to:L(q.at[0]+Math.cos(a)*h,q.at[2]-Math.sin(a)*h),r:.12},{at:L(s.object[0],s.object[2]),r:.95})
  }
  const at=u=>{let i=line.findIndex(p=>p.u>=u);if(i<0)i=line.length-1;const b=line[i],a=line[Math.max(0,i-1)],k=b.u>a.u?clamp((u-a.u)/(b.u-a.u)):0,n=line[Math.min(line.length-1,i+3)],o=line[Math.max(0,i-3)];
   const d=Math.hypot(n.x-o.x,n.z-o.z)||1;return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),dx:(n.x-o.x)/d,dz:(n.z-o.z)/d}};
  function solid(x,z){
   if(ground(x,z)<.16)return true;
   for(const s of solids)if((s.at?Math.hypot(x-s.at[0],z-s.at[1]):nearSegment(x,z,s.from,s.to))<s.r+GAP)return true;
   return false
  }
  const U={};for(const n of ['uLP','uLC','uProg'])U[n]=uniform(raw.root,n);
  const v=V(),sum=V();
  function light(x,z,far,L){
   const y=ground(x,z)+1.1;sum.set(0,0,0);let r=0,g=0,b=0;
   U.uLP?.value.forEach((p,i)=>{v.copy(p);v.x-=x;v.y-=y;v.z-=z;const d2=v.lengthSq();if(d2>420)return;
    const k=(1/(1+d2*.32))*(1-smooth(120,420,d2))+.085*Math.exp(-d2*.0085),c=U.uLC.value[i];r+=c.x*k;g+=c.y*k;b+=c.z*k;sum.addScaledVector(v,(c.x+c.y+c.z)*k/Math.sqrt(d2+.01))});
   L.plA.value.setRGB(r,g,b);L.plLow.value=0;L.plAd.value.copy(sum.lengthSq()?sum:v.set(0,1,0)).normalize();
   const q=nearest(x,z),near=clamp(1-q.d/5.5),lit=U.uProg?smooth(U.uProg.value-3,U.uProg.value+1,q.p.u):1,w=near*near*(1-lit);
   L.plUp.value.setRGB(1.5*w,.80*w,.30*w);L.plB.value.setRGB(.30*w,.155*w,.055*w);L.plBd.value.set(0,-1,0);
   L.plHaze.value.set(.035,.062,.112,1-Math.exp(-Math.pow(far*.0037,1.6)))
  }
  function named(name,add){
   const s=/^path:(\w+)$/.exec(name)?.[1];if(!(s in marks))return null;
   const u=marks[s]+(add[0]||0),p=at(u),q=add[1]||0;return {at:[p.x-p.dz*q,p.z+p.dx*q],yaw:Math.atan2(p.dx,p.dz),u,side:q}
  }
  function along(a,b){const n=Math.max(1,Math.round(Math.abs(b.u-a.u)/1.1)),o=[];for(let i=0;i<=n;i++){const p=at(mix(a.u,b.u,i/n)),q=mix(a.side,b.side,i/n);o.push([p.x-p.dz*q,p.z+p.dx*q])}return o}
  return {solid,light,named,along,shadows:false,watch:{},
   height:(x,z)=>ground(x,z)+.062*(1-smooth(.7,1.15,nearest(x,z).d))}
 }
 function occupied(root){
  const C=.12,R=16,N=Math.ceil(2*R/C),raw=new Uint8Array(N*N),shut=new Uint8Array(N*N),a=V(),b=V(),c=V(),m=new T.Matrix4(),back=root.matrixWorld.clone().invert();let any=false;
  const mark=(x,y,z)=>{if(y<.22||y>1.65)return;const i=Math.floor((x+R)/C),j=Math.floor((z+R)/C);if(i>=0&&j>=0&&i<N&&j<N){raw[j*N+i]=1;any=true}};
  root.updateMatrixWorld(true);back.copy(root.matrixWorld).invert();
  root.traverse(o=>{
   const g=o.geometry,p=g?.attributes?.position;if(!o.isMesh||!p||o.isInstancedMesh||o.isSkinnedMesh||o.material.isShaderMaterial||[].concat(o.material)[0].transparent)return;
   m.multiplyMatrices(back,o.matrixWorld);const ix=g.index,n=(ix||p).count;if(n>600000)return;
   for(let k=0;k<n;k+=3){
    const q=i=>ix?ix.getX(k+i):k+i;a.fromBufferAttribute(p,q(0)).applyMatrix4(m);b.fromBufferAttribute(p,q(1)).applyMatrix4(m);c.fromBufferAttribute(p,q(2)).applyMatrix4(m);
    if(Math.max(a.y,b.y,c.y)<.22||Math.min(a.y,b.y,c.y)>1.65||Math.min(Math.abs(a.x),Math.abs(b.x),Math.abs(c.x))>R+4)continue;
    const l=Math.min(60,Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.1)));
    for(let i=0;i<=l;i++)for(let j=0;j<=l-i;j++){const u=i/l,v=j/l,w=1-u-v;mark(a.x*w+b.x*u+c.x*v,a.y*w+b.y*u+c.y*v,a.z*w+b.z*u+c.z*v)}
   }
  });
  if(!any)return null;const r=Math.round(.3/C);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(raw[j*N+i])for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+1&&i+x>=0&&j+y>=0&&i+x<N&&j+y<N)shut[(j+y)*N+i+x]=1;
  return (x,z)=>{const i=Math.floor((x+R)/C),j=Math.floor((z+R)/C);return i>=0&&j>=0&&i<N&&j<N&&!!shut[j*N+i]}
 }
 function plain(raw){
  const things=occupied(raw.root);
  const solids=[...(raw.solids||[])];
  for(const s of Object.values(raw.stations)){
   const c=Math.cos(s.yaw||0),k=Math.sin(s.yaw||0),L=(x,z)=>[s.at[0]+c*x+k*z,s.at[2]-k*x+c*z],q={at:[.93,1.64,-.45],yaw:-.11,width:3.3,...s.sheet},h=q.width/2,o=s.object||[-1.64,0,-.05];
   solids.push({from:L(q.at[0]-Math.cos(q.yaw)*h,q.at[2]+Math.sin(q.yaw)*h),to:L(q.at[0]+Math.cos(q.yaw)*h,q.at[2]-Math.sin(q.yaw)*h),r:.1},{at:L(o[0],o[2]),r:.75})
  }
  return {solid:(x,z)=>!!things?.(x,z)||solids.some(s=>(s.at?Math.hypot(x-s.at[0],z-s.at[1]):nearSegment(x,z,s.from,s.to))<s.r+GAP),
   named:name=>raw.places?.[name]||null,shadows:raw.shadows!==false,watch:{},floor:0,
   height(x,z){return raw.height?raw.height(x,z):this.floor},
   light(x,z,far,L){for(const k of ['plA','plB','plUp'])L[k].value.setRGB(0,0,0);L.plHaze.value.w=0}}
 }
 function of(id,raw){
  try{if(id==='garden'&&raw.root.getObjectByName('Lantern frames'))return garden(raw);if(id==='wonders'&&raw.travel&&raw.height)return field(raw)}
  catch(e){console.warn('journey: people know little about '+id+': '+e.message)}
  return plain(raw)
 }
 const clear=(p,q,solid)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.12);for(let i=1;i<n;i++)if(solid(mix(p[0],q[0],i/n),mix(p[1],q[1],i/n)))return false;return true};
 function free(p,solid,reach=2.4){
  if(!solid(...p))return p;
  for(let r=.15;r<=reach;r+=.15)for(let i=0;i<16;i++){const q=[p[0]+Math.cos(i*PI/8)*r,p[1]+Math.sin(i*PI/8)*r];if(!solid(...q))return q}
  return p
 }
 function route(from,to,solid){
  const a=free(from,solid),b=free(to,solid),ends=l=>{if(a!==from)l.unshift(from);if(b!==to)l.push(to);return l};
  if(clear(a,b,solid))return ends([a,b]);
  const C=.34,M=7,x0=Math.min(a[0],b[0])-M,z0=Math.min(a[1],b[1])-M,W=Math.ceil((Math.abs(a[0]-b[0])+2*M)/C)+1,H=Math.ceil((Math.abs(a[1]-b[1])+2*M)/C)+1;
  if(W*H>60000)return [from,to];
  const P=i=>[x0+(i%W)*C,z0+Math.floor(i/W)*C],I=p=>Math.round((p[0]-x0)/C)+W*Math.round((p[1]-z0)/C),s=I(a),e=I(b),g=new Float32Array(W*H).fill(1e9),came=new Int32Array(W*H).fill(-1),shut=new Uint8Array(W*H),wall=new Int8Array(W*H).fill(-1),heap=[[0,s]];
  const blocked=i=>{if(wall[i]<0)wall[i]=solid(...P(i))?1:0;return wall[i]&&i!==s&&i!==e},push=n=>{let i=heap.push(n)-1;while(i){const p=i-1>>1;if(heap[p][0]<=n[0])break;heap[i]=heap[p];heap[p]=n;i=p}};
  const pop=()=>{const top=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let k=2*i+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=n[0])break;heap[i]=heap[k];i=k}heap[i]=n}return top};
  g[s]=0;const ex=e%W,ez=Math.floor(e/W);
  while(heap.length){
   const i=pop()[1];if(i===e)break;if(shut[i])continue;shut[i]=1;const x=i%W,z=Math.floor(i/W);
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz||x+dx<0||z+dz<0||x+dx>=W||z+dz>=H)continue;const j=i+dx+dz*W;if(shut[j]||blocked(j))continue;const c=g[i]+Math.hypot(dx,dz);if(c<g[j]){g[j]=c;came[j]=i;push([c+Math.hypot(x+dx-ex,z+dz-ez),j])}}
  }
  if(came[e]<0)return [from,to];
  const l=[];for(let i=e;i>=0;i=came[i])l.unshift(P(i));l[0]=a;l[l.length-1]=b;
  const o=[l[0]];let k=0;while(k<l.length-1){let j=l.length-1;while(j>k+1&&!clear(l[k],l[j],solid))j--;o.push(l[j]);k=j}
  return ends(o)
 }
 function soften(line,solid,step=.9){
  let l=line.map(p=>[...p]);
  for(let n=0;n<2;n++){const o=[l[0]];for(let i=1;i<l.length-1;i++){const [p,q,r]=[l[i-1],l[i],l[i+1]],k=m=>Math.min(.3,.9/(Math.hypot(m[0]-q[0],m[1]-q[1])||1)),u=k(p),w=k(r),a=[mix(q[0],p[0],u),mix(q[1],p[1],u)],b=[mix(q[0],r[0],w),mix(q[1],r[1],w)];if(clear(a,b,solid))o.push(a,b);else o.push(q)}o.push(l.at(-1));l=o}
  const o=[l[0]];for(let i=1;i<l.length;i++){const d=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]),n=Math.max(1,Math.round(d/step));if(d<.12&&i<l.length-1)continue;for(let k=1;k<=n;k++)o.push([mix(l[i-1][0],l[i][0],k/n),mix(l[i-1][1],l[i][1],k/n)])}
  return o
 }
 return {of,route,soften,free,clear,GAP}
})();
