
window.JourneyObjects['sand-voice']={create(){
 const m=window.JourneyHosting.matter(),{T,V,PI,chance,M,batch,sheet,slab,lathe,rod,tube,contact,color}=m,root=new T.Group(),X=-8,b=batch(M.brass,{seed:91}),w=batch(M.wood,{seed:92}),i=batch(M.iron,{seed:93});
 const bell=lathe([[.021,0],[.022,.05],[.027,.085],[.042,.112],[.07,.132],[.104,.142],[.109,.147],[.104,.15],[.068,.14],[.038,.118],[.022,.09],[.017,.05]],36),ring=new T.TorusGeometry(.03,.007,8,24);
 const mouth=(y,z,up)=>{b.add(bell,{at:[X+.1,y,z],turn:[0,0,-PI/2-.12],color:'#c99b4e'});b.add(ring,{at:[X+.115,y,z],turn:[0,PI/2,0],color:'#d4a95e'});i.add(new T.CircleGeometry(.031,24),{at:[X+.205,y-.013,z],turn:[0,PI/2,-.12],color:'#0a0806'});b.add(rod(.055,.012,24),{at:[X+.007,y,z],turn:[0,0,PI/2],color:'#b88b45'});
  if(up){b.add(tube([[X+.11,y,z],[X+.075,y+.012,z],[X+.062,y+.07,z],[X+.062,y+.6,z],[X+.062,4.45,z]],.021,40,12),{color:'#b98d47'});for(const h of [2.15,2.9,3.65]){b.add(new T.TorusGeometry(.026,.006,8,20),{at:[X+.062,h,z],turn:[PI/2,0,0],color:'#d4a95e'});i.add(slab(.05,.02,.075,.004),{at:[X+.022,h,z],color:'#4a4640'})}}
  else{const L=.27;b.add(tube([[X+.11,y,z],[X+.075,y+.012,z],[X+.062,y+.07,z],[X+.062,y+L,z]],.021,20,14),{color:'#b98d47'});b.add(new T.TorusGeometry(.0205,.0028,6,24),{at:[X+.062,y+L,z],turn:[PI/2-.16,0,0],color:'#f0cd86'});i.add(new T.CircleGeometry(.0185,20),{at:[X+.062,y+L-.004,z],turn:[-PI/2,0,0],color:'#050403'});i.add(slab(.05,.02,.075,.004),{at:[X+.022,y+.14,z],color:'#4a4640'})}};
 mouth(1.52,5.78,true);mouth(1.52,6.14,true);mouth(1.24,6.56,false);
 w.add(slab(.022,.62,1.14,.012),{at:[X+.002,1.42,6.17],color:'#6f5233',grain:2});
 const SX=-7.0,SZ=6.42,SY=.86,R=.31,stand=new T.Group();for(let k=0;k<3;k++){const a=k*2*PI/3+.4;w.bar(l=>rod(.014,l,9,.011),[SX+Math.cos(a)*.3,0,SZ+Math.sin(a)*.3],[SX+Math.cos(a+.5)*.2,SY-.08,SZ+Math.sin(a+.5)*.2],{color:'#7a5b38'})}w.add(new T.TorusGeometry(.2,.01,8,36),{at:[SX,.36,SZ],turn:[PI/2,0,0],color:'#7a5b38'});
 w.add(lathe([[R-.03,-.12],[R+.012,-.12],[R+.016,-.1],[R+.016,.012],[R+.008,.02],[R-.006,.012],[R-.006,-.11]],56),{at:[SX,SY,SZ],color:'#8d5a33'});for(let k=0;k<12;k++){const a=k/12*2*PI;b.add(rod(.004,.1,6),{at:[SX+Math.cos(a)*(R+.024),SY-.045,SZ+Math.sin(a)*(R+.024)],color:'#d0a55a'})}
 const sk=batch(M.linen,{seed:94});sk.add(new T.CircleGeometry(R-.004,56),{at:[SX,SY,SZ],turn:[-PI/2,0,0],color:'#cdb68c',tone:0,size:3});sk.done(root,'skin');
 const N=1400,g=new T.OctahedronGeometry(1,0),r=chance(37),grains=new T.InstancedMesh(g,m.std({roughness:.95,vertexColors:false}),N),mx=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=color('#efe2bf'),flat=[],star=[];
 for(let k=0;k<N;k++){const a=r()*2*PI,d=Math.sqrt(r())*(R-.025),s=.0032+r()*.0036;flat.push([SX+Math.cos(a)*d,SY+s*.6,SZ+Math.sin(a)*d,s]);e.set(r()*6,r()*6,r()*6);mx.compose(V(...flat[k]),q.setFromEuler(e),V(s,s*.75,s));grains.setMatrixAt(k,mx);grains.setColorAt(k,c.clone().multiplyScalar(.75+.4*r()))}
 const J=(n,x)=>{let s=0;for(let k=0;k<48;k++){const t=(k+.5)/48*PI;s+=Math.cos(n*t-x*Math.sin(t))}return s/48},wave=(x,z)=>{const d=Math.hypot(x,z)/(R-.01),a=Math.atan2(z,x);return J(6,13.59*d)*Math.cos(6*a)-.55*J(0,11.79*d)};
 const grow=()=>{for(const [x0,,z0,s] of flat){let x=x0-SX,z=z0-SZ;for(let n=0;n<14;n++){const f=wave(x,z),h=.002,gx=(wave(x+h,z)-f)/h,gz=(wave(x,z+h)-f)/h,l=gx*gx+gz*gz+1;x-=f*gx/l*.7;z-=f*gz/l*.7}const d=Math.hypot(x,z);if(d>R-.015){x*=(R-.015)/d;z*=(R-.015)/d}star.push([SX+x,SY+s*.6,SZ+z,s])}return star};
 grains.castShadow=false;grains.receiveShadow=true;grains.name='sand';grains.frustumCulled=false;root.add(grains);
 b.done(root,'brass');w.done(root,'stand');i.done(root,'iron');contact(root,SX,SZ,.5);
 return window.JourneyHosting.stand('tubes',{root,parts:{grains,flat,get star(){return star.length?star:grow()}},footprint:{r:.9,h:1.8},focus:[-7.7,1.2,6.2],cue(){},step(){},update(){}})
}};
