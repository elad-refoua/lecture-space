
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};
 const POLY={
  yard:[[-7.4,-16.8],[-7.4,6.6],[-4.6,7.4],[-4.6,13.4],[-1.2,16],[-1.2,40],[1.2,40],[1.2,15.6],[5,14],[21,13.4],[21.5,-7],[17,-17]],
  quay:[[-18.2,14.6],[-18.2,.9],[-17.3,.9],[-17.3,-4.2],[-18.2,-4.2],[-18.2,-11.8],[-9.6,-11.8],[-9.6,14.6]],
  shelf:[[-20.7,.7],[-17.2,.7],[-17.2,-4],[-20.7,-4]],
  land:[[-18.2,15],[-22,19],[-21,27],[-12,33],[-10,60],[95,60],[95,-6],[70,-2],[52,-12],[40,-8],[31,-17],[24,-21],[12,-22.5],[2,-20.5],[-8,-19.5],[-10.5,-14],[-18.2,-12.2],[-18.2,-4],[-21,-4.4],[-21.2,1],[-18.2,1]]
 };
 const BW={a:[-15.4,-10.9],b:[-36.6,-25.9],half:3.25};
 {const dx=BW.b[0]-BW.a[0],dz=BW.b[1]-BW.a[1];BW.len=Math.hypot(dx,dz);BW.u=[dx/BW.len,dz/BW.len];BW.n=[-BW.u[1],BW.u[0]];if(BW.n[1]>0)BW.n=[-BW.n[0],-BW.n[1]]}
 const ARM={from:[-25.4,-20.4],n:BW.n,u:BW.u,len:4.4,half:1.7};
 function sd(p,x,z){let d=1e9,s=1;for(let i=0,j=p.length-1;i<p.length;j=i++){const [ax,az]=p[i],[bx,bz]=p[j],ex=bx-ax,ez=bz-az,wx=x-ax,wz=z-az,t=Math.max(0,Math.min(1,(wx*ex+wz*ez)/(ex*ex+ez*ez))),qx=wx-ex*t,qz=wz-ez*t;d=Math.min(d,qx*qx+qz*qz);const c1=z>=az,c2=z<bz,c3=ex*wz>ez*wx;if(c1&&c2&&c3||!c1&&!c2&&!c3)s=-s}return s*Math.sqrt(d)}
 const st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 const inBW=(x,z)=>{const wx=x-BW.a[0],wz=z-BW.a[1],a=wx*BW.u[0]+wz*BW.u[1],b=wx*BW.n[0]+wz*BW.n[1];return Math.max(Math.abs(a-BW.len/2)-BW.len/2,Math.abs(b)-BW.half)};
 const inARM=(x,z)=>{const wx=x-ARM.from[0],wz=z-ARM.from[1],a=wx*ARM.n[0]+wz*ARM.n[1],b=wx*ARM.u[0]+wz*ARM.u[1];return Math.max(Math.abs(a-ARM.len/2)-ARM.len/2,Math.abs(b)-ARM.half)};
 L.ground=m=>{
  const {T,V,K,PI,chance,color,M,batch,slab,wall,many,layers,own,ROCK}=m,big=layers(3,4,4),fine=layers(9,16,3);
  const n1=(x,z)=>big(x*.013+.5,z*.013+.5)-.5,n2=(x,z)=>fine(x*.02+.5,z*.02+.5)-.5;
  const natural=(x,z)=>{const d=-sd(POLY.land,x,z)+n1(x*2.4,z*2.4)*3.2;let y=d<0?Math.max(-4,d*1.05-.1):st(0,1.6,d)*1.9+st(1,7,d)*2.6;y+=n2(x,z)*.7*st(-1,2,d);
   const cut=st(13.8,17.4,z+n1(x,z)*3)*st(-13,-4,x+n2(x,z)*3);y+=5.2*cut*(1-st(23,36,z))*(1+.35*n1(x*1.5,z*1.5));y+=st(20,46,x+n1(x,z)*8)*(6+9*n1(x*.6,z*.6))*st(0,9,d);y+=3*st(16,24,z)*st(-8,-16,x)*st(0,4,d);
   if(x<-4.3&&z<13.6&&z>-20){const e=sd(POLY.yard,x,z);y=Math.max(-4,Math.min(y,4.15-Math.max(0,e-.1)*1.5+n2(x,z)*1.2))}return y};
  const flats=(x,z)=>{
   if(sd(POLY.yard,x,z)<0){const r=Math.hypot(x-L.plan.TOWER[0],z-L.plan.TOWER[1]);return [4.2+.8*st(6.6,4.4,r)+(z>13?.7*st(13.2,16.6,z)*st(22.4,18.4,z):0),2]}
   if(z>9&&z<12.6&&x>-11.2&&x<=-4.5)return [mix(1,4.2,(x+11.2)/6.7)-.16,3];
   if(sd(POLY.quay,x,z)<0)return [1,1];
   if(sd(POLY.shelf,x,z)<0)return [.34+n2(x*2,z*2)*.24-.05*(-17.2-x),0];return null};
  const H=(x,z)=>{const f=flats(x,z);return f?f[0]:natural(x,z)};
  const skin=(x,z)=>{const f=flats(x,z);if(f)return f;const y=natural(x,z);for(const [p,h,k] of [[POLY.yard,4.2,2],[POLY.quay,1,1]]){const e=sd(p,x,z);if(e<.95&&y>h+.5)return [h-.25,0];if(e<.42&&y<h)return [h,k]}return [y,0]};
  const blocks=[{x0:-12.6,x1:-9.6,z0:-9.3,z1:-4.7,y:3.6},{x0:.6,x1:7.4,z0:3,z1:9.6,y:7.2},{x0:13.4,x1:19,z0:-5.8,z1:3.2,y:8},{x:10,z:-12,r:2.7,y:24}];
  m.heights((x,z)=>inBW(x,z)<0||inARM(x,z)<0?1.4:H(x,z),blocks);
  const root=new T.Group();root.name='headland';
  const axis=(a,b,step,to,grow)=>{const o=[];for(let x=a;x<=b+1e-6;x+=step)o.push(x);let s=step;while(o.at(-1)<to){s*=grow;o.push(o.at(-1)+s)}return o};
  const X=axis(-25.6,22.4,.4,95,1.17),Z=axis(-24.4,31.6,.4,60,1.25),nx=X.length,nz=Z.length,pos=new Float32Array(nx*nz*3),nor=new Float32Array(nx*nz*3),bak=new Float32Array(nx*nz*2),kin=new Float32Array(nx*nz),idx=[],hs=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,f=skin(X[i],Z[j]);hs[k]=f[0];kin[k]=f[1];pos.set([X[i],hs[k],Z[j]],k*3)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,a=Math.max(0,i-1),b=Math.min(nx-1,i+1),c=Math.max(0,j-1),d=Math.min(nz-1,j+1),gx=(hs[j*nx+b]-hs[j*nx+a])/(X[b]-X[a]),gz=(hs[d*nx+i]-hs[c*nx+i])/(Z[d]-Z[c]),flat=kin[k]>0,l=1/Math.hypot(gx,1,gz),n=flat?[0,1,0]:[-gx*l,l,-gz*l];nor.set(n,k*3);if(hs[k]>-1.4)bak.set(m.bakeAt(X[i],hs[k],Z[j],...n),k*2)}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;if(Math.max(hs[a],hs[b],hs[c],hs[d])<-1.2)continue;idx.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();for(const [n,l,s] of [['position',pos,3],['normal',nor,3],['bake',bak,2],['kind',kin,1]])g.setAttribute(n,new T.BufferAttribute(l,s));g.setAttribute('color',new T.BufferAttribute(new Float32Array(nx*nz*3).fill(1),3));g.setIndex(idx);
  const TURF=`{float flatness=smoothstep(.72,.93,normalize(ownN).y)*smoothstep(3.1,4.2,ownP.y+(texture2D(noise,ownP.xz*.11).r-.5)*2.4);vec4 a=texture2D(noise,ownP.xz*.37),b=mix(vec4(.5),texture2D(noise,ownP.xz*1.31),smoothstep(46.,14.,length(vViewPosition))),c=texture2D(noise,ownP.xz*.031+.4);float t=flatness*smoothstep(.36,.52,a.g*.55+c.r*.55);
     // turf pressed flat by the wind
     vec3 q=mix(vec3(.055,.078,.05),vec3(.19,.225,.14),b.g*.65+a.b*.35);q=mix(q,vec3(.16,.155,.10),smoothstep(.55,.85,c.g)*.6*b.r);q*=.75+.45*a.r;diffuseColor.rgb=mix(diffuseColor.rgb,q,t);bumpN=normalize(mix(bumpN,normalize(ownN+vec3(b.r-.5,0.,b.g-.5)*1.1+vec3(a.r-.5,0.,a.b-.5)*.7),t));ruf=mix(ruf,.86,t);}`;
  const PAVED=m.STONE('(vKind<1.5?vec3(.27,.285,.262):vec3(.235,.247,.228))','(vKind<1.5?.165:.138)','.5')+`if(vKind>1.5){float moss=smoothstep(.5,.72,texture2D(noise,ownP.xz*.13).g*.6+texture2D(noise,ownP.xz*.9).b*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.075,.045),moss*.55);ruf=mix(ruf,.8,moss*.5);}`;
  M.paved=m.std({roughness:.9},PAVED);M.wild=m.std({roughness:.9},ROCK+TURF);
  M.ground=m.std({roughness:.9},`float laid=smoothstep(.45,.55,vKind);{vec3 fn=normalize(cross(dFdx(ownP),dFdy(ownP)));fn*=fn.y<0.?-1.:1.;if(fn.y<.6){bumpN=fn;laid=0.;}}if(laid<.5){${ROCK}${TURF}}else{${PAVED}}`);
  const parts=[[],[],[]];for(let i=0;i<idx.length;i+=3){const n=(kin[idx[i]]>0)+(kin[idx[i+1]]>0)+(kin[idx[i+2]]>0),k=new Set([kin[idx[i]],kin[idx[i+1]],kin[idx[i+2]]]);parts[n===0?0:n===3&&(k.size===1||!k.has(1))?1:2].push(idx[i],idx[i+1],idx[i+2])}
  [M.wild,M.paved,M.ground].forEach((mat,i)=>{const q=new T.BufferGeometry();for(const n of Object.keys(g.attributes))q.setAttribute(n,g.attributes[n]);q.setIndex(parts[i]);const land=new T.Mesh(q,mat);land.name=['rock and turf','paving','seams'][i];land.castShadow=land.receiveShadow=false;land.renderOrder=i===1?2:1;root.add(land)});
  const r=chance(17),cols=[],S=.62,free=(x,z)=>!flats(x,z)&&inBW(x,z)>.2&&inARM(x,z)>.2;
  for(let j=0,z=-24;z<29;j++,z+=S*.866)for(let x=-24+(j%2)*S/2;x<34;x+=S){const px=x+(r()-.5)*.09,pz=z+(r()-.5)*.09;if(!free(px,pz))continue;
   const h=H(px,pz);if(h<-1.6)continue;let lo=h,hi=h;for(const [a,b] of [[.6,0],[-.6,0],[0,.6],[0,-.6]]){const q=H(px+a,pz+b);lo=Math.min(lo,q);hi=Math.max(hi,q)}const steep=hi-lo;if(steep<.78&&!(h<2.6&&steep>.42&&r()<.75))continue;
   const id=r(),near=sd(POLY.yard,px,pz)<.75&&h<4.6,top=Math.min(mix(h,hi,.45+.5*id)+(r()-.5)*.55,near?4.12+.16*id:99);
   cols.push({at:[px,top,pz],turn:[(r()-.5)*.09,r()*6.28,(r()-.5)*.09],scale:[1.02+.16*id,1,1.02+.16*r()],look:[.34,Math.min(lo,top-1.6),top,id],top:[px,top,pz]})}
  const hex=(()=>{const p=[],R=S*.575,c=.045,q=[];for(let i=0;i<6;i++)q.push([Math.cos(i*PI/3),Math.sin(i*PI/3)]);const t=(...v)=>v.forEach(a=>p.push(...a)),at=(i,s,y)=>[q[i%6][0]*s,y,q[i%6][1]*s];
   for(let i=0;i<6;i++){t([0,0,0],at(i+1,R-c,0),at(i,R-c,0));t(at(i,R-c,0),at(i+1,R-c,0),at(i,R,-c),at(i+1,R-c,0),at(i+1,R,-c),at(i,R,-c));t(at(i,R,-c),at(i+1,R,-c),at(i,R,-6.5),at(i+1,R,-c),at(i+1,R,-6.5),at(i,R,-6.5))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
  many(hex,M.columns,cols,'columns',root);
  const stoneOf=seed=>{const q=chance(seed),g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,cuts=Array.from({length:9},()=>{const a=q()*6.28,y=q()*2-1,s=Math.sqrt(1-y*y);return [Math.cos(a)*s,y,Math.sin(a)*s,.55+q()*.3]});for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)];for(const [a,b,c,d] of cuts){const e=v[0]*a+v[1]*b+v[2]*c-d;if(e>0){v[0]-=a*e;v[1]-=b*e;v[2]-=c*e}}p.setXYZ(i,...v)}g.computeVertexNormals();return g};
  const bou=[];const put=(x,z,s,y)=>{const t=[x,y,z];bou.push({at:t,turn:[r()*6,r()*6,r()*6],scale:[s*(.8+r()*.5),s*(.6+r()*.4),s*(.8+r()*.5)],look:[.45,y-s*.7,y+s*.5,r()],top:[x,y+s*.4,z]})};
  for(let i=0;i<1500&&bou.length<74;i++){const x=-24+r()*60,z=-26+r()*46,d=-sd(POLY.land,x,z);if(d<-2.6||d>.4||!free(x,z)||x<-17&&z>-13&&z<16)continue;put(x,z,.35+r()*r()*1.3,-.25+r()*.4)}
  for(let i=0;i<46;i++){const a=1+i/46*(BW.len+1),b=BW.half+.25+r()*1.5,x=BW.a[0]+BW.u[0]*a+BW.n[0]*b,z=BW.a[1]+BW.u[1]*a+BW.n[1]*b;if(inARM(x,z)<1.1||z>-12)continue;put(x,z,.55+r()*.55,-.1+r()*.45)}
  for(let i=0;i<9;i++){const a=BW.len+.4+r()*1.2,b=(r()*2-1)*BW.half;put(BW.a[0]+BW.u[0]*a+BW.n[0]*b,BW.a[1]+BW.u[1]*a+BW.n[1]*b,.5+r()*.5,-.1+r()*.3)}
  const kinds=[stoneOf(3),stoneOf(14)];kinds.forEach((g,k)=>many(g,M.columns,bou.filter((_,i)=>i%2===k),'rocks',root));
  const cut=[],yaw=Math.atan2(-BW.u[1],BW.u[0]),block=(c,size,turn,y)=>cut.push({at:[c[0],y,c[1]],turn:[(r()-.5)*.008,turn,(r()-.5)*.008],scale:size,look:[1,0,r(),r()],top:[c[0],y+size[1]/2,c[1]]});
  const lay=(o,u,n,len,half,across,L0,turn,skip)=>{for(let row=0;row<across;row++){const w=2*half/across,b=-half+w*(row+.5);let a=-(row%2)*L0*.5+r()*.2;while(a<len){const l=Math.min(L0*(.82+r()*.36),len-a+.3);if(!(skip&&skip(a,b)))block([o[0]+u[0]*(a+l/2)+n[0]*b,o[1]+u[1]*(a+l/2)+n[1]*b],[l-.025,.72,w-.025],turn,1.04+(r()-.5)*.03);a+=l}}
   for(const s of [-1,1])for(const [y,out] of [[.33,.12],[-.38,.3]]){let a=-r()*1.2;while(a<len){const l=1.5+r()*.9;block([o[0]+u[0]*(a+l/2)+n[0]*s*(half-.45+out),o[1]+u[1]*(a+l/2)+n[1]*s*(half-.45+out)],[l-.03,.7,1.1],turn,y);a+=l}}
   for(const [y,out] of [[.33,.1],[-.38,.28]])for(let q=0;q<across;q++){const w=2*half/across;block([o[0]+u[0]*(len-.4+out)+n[0]*(-half+w*(q+.5)),o[1]+u[1]*(len-.4+out)+n[1]*(-half+w*(q+.5))],[1.1,.7,w-.03],turn,y)}};
  lay(BW.a,BW.u,BW.n,BW.len,BW.half,4,2.1,yaw);lay(ARM.from,ARM.n,ARM.u,ARM.len,ARM.half,2,1.8,Math.atan2(-ARM.n[1],ARM.n[0]));
  const edge=(a,b,y,w=.55,h=.36,l0=1.3)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),k=Math.max(1,Math.round(l/l0)),t=Math.atan2(-d[1],d[0]);for(let i=0;i<k;i++)block([a[0]+d[0]*(i+.5)/k,a[1]+d[1]*(i+.5)/k],[l/k-.02,h,w],t,y-h/2+.035)};
  edge([-18,14.6],[-18,.9],1);edge([-17.15,.9],[-17.15,-4.2],1);edge([-18,-4.2],[-18,-11.8],1);edge([-18.2,14.4],[-9.8,14.4],1);
  edge([-7.25,-16.6],[-7.25,6.5],4.2,.5,.4);edge([-4.45,7.4],[-4.45,9],4.2,.5,.4);edge([-4.45,12.6],[-4.45,13.6],4.2,.5,.4);edge([-7,-16.7],[4.5,-16.8],4.2,.5,.4);
  const unit=slab(1,1,1,.018,1.12),cube=(()=>{const g=unit.clone(),c=g.attributes.color;return g})();many(cube,M.blocks,cut,'cut stones',root);
  const w=batch(M.stone,{seed:4});
  w.add(wall(.4,3,13.8),{at:[-17.95,-.55,7.75]});w.add(wall(.4,3,5.1),{at:[-17.12,-.55,-1.65]});w.add(wall(.4,3,7.7),{at:[-17.95,-.55,-8]});w.add(wall(1,3,.3),{at:[-17.6,-.55,.95]});w.add(wall(1,3,.3),{at:[-17.6,-.55,-4.2]});
  const steps=20;for(let i=0;i<steps;i++){const x=-11.05+(i+.5)*6.6/steps,y=1+(i+1)*3.2/steps;w.add(wall(6.6/steps+.03,.6,3.5,.7),{at:[x,y-.3,10.8],tone:.3})}
  w.add(wall(6.9,.3,.36),{at:[-7.9,2.95,12.75],turn:[0,0,Math.atan2(3.2,6.6)],tone:.05});for(let i=0;i<7;i++)w.add(wall(1,1.1,.34),{at:[-10.8+i,1.05+i*.48,12.75]});
  w.add(wall(6.6,1.05,.42,.6),{at:[10.9,4.72,4.35]});w.add(wall(.42,.8,3.2,.6),{at:[14.1,4.6,5.8]});
  w.done(root,'masonry');
  return {root,H,sd,POLY,BW,ARM,inBW,inARM,natural}
 };
})();
