
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,clamp,mix,color}=K,PI=Math.PI;
 const M=window.MeetingMatter={};
 const once=make=>{let v;return ()=>v||=make()};
 const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 function field(n,seed,px,py=px){
  const r=chance(seed),a=new Float32Array(px*py),out=new Float32Array(n*n),I=new Int32Array(n),J=new Int32Array(n),F=new Float32Array(n);for(let i=0;i<a.length;i++)a[i]=r();
  for(let x=0;x<n;x++){const v=x/n*px,i=Math.floor(v),f=v-i;I[x]=i%px;J[x]=(i+1)%px;F[x]=f*f*(3-2*f)}
  for(let y=0;y<n;y++){const v=y/n*py,j=Math.floor(v);let g=v-j;g=g*g*(3-2*g);const p=(j%py)*px,q=((j+1)%py)*px,o=y*n;for(let x=0;x<n;x++){const i=I[x],k=J[x],f=F[x],c=a[p+i]+(a[p+k]-a[p+i])*f,d=a[q+i]+(a[q+k]-a[q+i])*f;out[o+x]=c+(d-c)*g}}
  return out
 }
 const at=(A,n,u,v)=>{u=(u-Math.floor(u))*n;v=(v-Math.floor(v))*n;const i=u|0,j=v|0,f=u-i,g=v-j,I=(i+1)%n,J=(j+1)%n,a=A[j*n+i],b=A[j*n+I],c=A[J*n+i],d=A[J*n+I];return a+(b-a)*f+(c-a+(a-b-c+d)*f)*g};
 function surface(n,paint,flecks){
  const o=[0,0,0,0],L=new Float32Array(n*n),H=new Float32Array(n*n),d=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){paint(i,o,i%n,(i/n)|0);L[i]=o[1];H[i]=o[3]}
  flecks?.(L,H,n);
  for(let y=0,i=0;y<n;y++){const u=((y+1)%n)*n,v=((y+n-1)%n)*n;for(let x=0;x<n;x++,i++){const g=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],h=H[u+x]-H[v+x];d[i*4]=clamp(L[i]*.5)*255;d[i*4+1]=clamp(.5+g*1.2)*255;d[i*4+2]=clamp(.5+h*1.2)*255;d[i*4+3]=255}}
  const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
 }
 const wood=(n,s)=>{const warp=field(n,s,3,2),line=field(n,s+1,90,3),fine=field(n,s+2,256,14),big=field(n,s+3,5,2),out=warp;for(let i=0;i<n*n;i++){const ring=.5+.5*Math.sin(2*PI*(11*(i%n)/n+2.4*warp[i]));out[i]=.64+.2*ring*ring+.3*line[i]+.16*fine[i]+.12*(big[i]-.5)}return out};
 const tone=(o,m,h)=>{o[1]=m;o[3]=h};
 const TEX={
  oak:once(()=>{const n=512,w=wood(n,5);return surface(n,(i,o)=>tone(o,w[i],.35+.35*w[i]))}),
  planks:once(()=>{const m0=512,w=wood(m0,31),r=chance(9),k=12,row=Array.from({length:k},()=>({a:r(),b:r()*.5,t:.8+r()*.36,c:r()})),n=768;
   return surface(n,(q,o,X,Y)=>{const u=X/n,v=Y/n,x=u*k,i=Math.floor(x),p=row[i],f=x-i;let e=Math.min(f,1-f)*200;for(let c=p.c;c<p.c+.9;c+=.5){const d=Math.abs(((v-c)%1+1.5)%1-.5)*3600;if(d<e)e=d}
    const half=Math.floor(((v-p.c+1)%1)*2),m=at(w,m0,u*.34+p.a+half*.37,v+p.b)*(p.t+(half?.07:0)),groove=smooth(.6,2.6,e);tone(o,m*mix(.34,1,groove),groove*(.62+.16*m)*smooth(0,9,e+4))})}),
  clay:once(()=>{const n=640,a=field(n,41,3),b=field(n,42,8),c=field(n,43,19),d=field(n,44,60),e=field(n,45,170),s=field(n,46,7,34);
   return surface(n,(i,o)=>{const m=.72+.2*a[i]+.17*b[i]+.1*c[i]+.06*d[i]+.05*e[i],k=0;o[1]=m;o[3]=.3*b[i]+.26*c[i]+.14*d[i]+.16*e[i]+.14*s[i]},
    (L,H,n)=>{const r=chance(47);for(let k=0;k<520;k++){let x=r()*n,y=r()*n;const a=r()*PI,l=4+r()*15,up=r()<.72;for(let i=0;i<l;i++){const q=(y|0)%n*n+(x|0)%n;L[q]+=up?.23:-.23;H[q]+=up?.1:-.09;x=(x+Math.cos(a)+n)%n;y=(y+Math.sin(a)+n)%n}}})}),
  stone:once(()=>{const n=512,a=field(n,51,4),b=field(n,52,11),c=field(n,53,34),d=field(n,54,120);return surface(n,(i,o)=>{const p=smooth(.62,.8,c[i]*.6+d[i]*.4),m=.78+.18*a[i]+.14*b[i]+.12*d[i]-.2*p;o[1]=m;o[3]=.6*b[i]+.2*d[i]-.35*p+.3})}),
  wool:once(()=>{const N=512,n=56,r=chance(61),X=new Float32Array(n*n),Y=new Float32Array(n*n),S=new Float32Array(n*n);for(let i=0;i<n*n;i++){X[i]=.5+(r()-.5)*.8;Y[i]=.5+(r()-.5)*.8;S[i]=r()}const big=field(N,62,5),f=field(N,63,200);
   return surface(N,(q,o,px,py)=>{const x=px/N*n,y=py/N*n,i=x|0,j=y|0;let best=9,sh=0;for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){const k=(b<0?n-1:b===n?0:b)*n+(a<0?n-1:a===n?0:a),dx=a+X[k]-x,dy=b+Y[k]-y,d=dx*dx+dy*dy;if(d<best){best=d;sh=S[k]}}
    const h=Math.max(0,1-best*1.5),m=.6+.34*h+.14*sh+.12*big[q]+.1*f[q];o[1]=m;o[3]=h*.8+.2*f[q]})}),
  brick:once(()=>{const n=640,r=chance(71),N=16,t=new Float32Array(N*N*2);for(let i=0;i<t.length;i++)t[i]=r();const a=field(n,72,9),d=field(n,73,150),b=field(n,74,40);
   return surface(n,(z,o,X,Y)=>{const x=X/n*N,y=Y/n*N,i=x|0,j=y|0,q=((i-j)%4+4)%4,fx=x-i,fy=y-j;let e,ox=i,oy=j;
    if(q===0){e=Math.min(fx,fy,1-fy)}else if(q===1){ox=i-1;e=Math.min(1-fx,fy,1-fy)}else if(q===3){e=Math.min(fx,1-fx,fy)}else{oy=j-1;e=Math.min(fx,1-fx,1-fy)}
    const k=(((oy+N)%N)*N+(ox+N)%N)*2,edge=smooth(.02,.085,e+.03*(b[z]-.5)),m=(.7+.4*t[k])*(.86+.16*a[z]+.12*d[z]),g=mix(.62,1,edge);o[1]=m*g;o[3]=edge*.75+.2*d[z]})})
 };
 const LOOK={oak:{warm:[.14,.2],s:[.62,1.5],bump:.004,gloss:.32,shine:26},planks:{warm:[.14,.2],s:[2.1,3.4],bump:.005,gloss:.55,shine:46},clay:{warm:[.08,.12],s:[2.3,2.3],bump:.02,gloss:0,shine:8},stone:{s:[.9,.9],bump:.014,gloss:.04,shine:12},wool:{s:[.4,.4],bump:.006,gloss:0,shine:4,sheen:.5},
  brick:{warm:[-.12,-.22],s:[1.6,1.6],bump:.008,gloss:.1,shine:18},plain:{s:[1,1],bump:0,gloss:.12,shine:30}};
 const U=M.light={lampAt:{value:[V(),V()]},lampCol:{value:[color(0),color(0)]},sky:{value:color(0)},glow:{value:color(0)},glowDir:{value:V(-1,.1,0)},bounce:{value:color(0)},open:{value:0},ground:{value:color(0)}};
 const flat=once(()=>{const t=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);t.needsUpdate=true;return t});
 M.stuff=(kind,{side=T.FrontSide,...over}={})=>{
  const L={...LOOK[kind],...over},m=new T.ShaderMaterial({side,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),map:{value:kind==='plain'?flat():TEX[kind]()},scale:{value:new T.Vector2(1/L.s[0],1/L.s[1])},warm:{value:new T.Vector2(...(L.warm||[0,0]))},texels:{value:kind==='plain'?0:TEX[kind]().image.width/4.8},bump:{value:L.bump},gloss:{value:L.gloss},shine:{value:L.shine},sheen:{value:L.sheen||0},tint:{value:color('#ffffff')},own:{value:color(0)}},
   vertexShader:`attribute vec4 bake;attribute vec3 more;attribute vec3 color;varying vec3 P,N,C,R;varying vec4 B;varying vec2 W;uniform float open;uniform vec2 scale;
    #include <fog_pars_vertex>
    void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*normal);C=color;B=vec4(bake.xy,mix(more.xy,bake.zw,open));R=vec3(more.z);W=uv*scale;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
   fragmentShader:`varying vec3 P,N,C,R;varying vec4 B;varying vec2 W;uniform sampler2D map;uniform float bump,gloss,shine,sheen,texels;uniform vec2 warm;uniform vec3 lampAt[2],lampCol[2],sky,glow,glowDir,bounce,tint,own;
    #include <fog_pars_fragment>
    void main(){vec4 t=texture2D(map,W);vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 e=cameraPosition-P;float far=length(e);e/=far;vec3 b=n;
     if(bump>0.){vec2 h=(t.gb*2.-1.0039)*texels*bump,a=dFdx(W),c=dFdy(W);vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);b=normalize(n-(r1*dot(h,a)+r2*dot(h,c))/(abs(d)<1e-12?1e-12:d));}
     float m=t.r*2.;vec3 alb=C*tint*vec3(m-warm.x*(m-1.),m,m+warm.y*(m-1.)),l=vec3(0.),s=vec3(0.);
     for(int i=0;i<2;i++){float k=i==0?B.x:B.y;if(k<=0.)continue;vec3 q=normalize(lampAt[i]-P);float c0=max(dot(n,q),0.)+.22,c1=max(dot(b,q),0.)+.22;l+=lampCol[i]*k*c1/c0;
      if(gloss>0.){float h=max(dot(b,normalize(q+e)),0.),fr=.35+.65*pow(1.-max(dot(b,e),0.),4.);s+=lampCol[i]*k*pow(h,shine)*gloss*fr*(shine*.09+.4);}}
     float up=clamp(1.+(b.y-n.y)*.9,.4,1.6);l+=sky*B.z*up;vec3 gd=glowDir;l+=glow*B.w*(max(dot(b,gd),0.)+.3)/(max(dot(n,gd),0.)+.3);l+=bounce*R.x*(1.+(b.y-n.y)*.5);
     float g=1.-max(dot(b,e),0.);if(gloss>0.)s+=(sky*B.z*1.6+glow*B.w*1.4)*gloss*pow(g,4.)*.8;
     vec3 c=alb*l+s+own*alb;if(sheen>0.)c+=alb*l*sheen*pow(g,2.5)*1.6;
     gl_FragColor=vec4(c,1.);
     #include <fog_fragment>
    }`});
  Object.assign(m.uniforms,{lampAt:U.lampAt,lampCol:U.lampCol,sky:U.sky,glow:U.glow,glowDir:U.glowDir,bounce:U.bounce,open:U.open});m.customProgramCacheKey=()=>'meeting-stuff';return m
 };
 M.pad=(w,h,d,r=.05,n=4,belly=0)=>{
  const g=new T.BoxGeometry(w,h,d,n,n,n),p=g.attributes.position,q=g.attributes.normal,a=V(),b=V();r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
  const warp=(v,half)=>{const s=Math.sign(v),t=Math.abs(v)/half;return s*half*Math.pow(t,n>3?.62:1)};
  for(let i=0;i<p.count;i++){a.set(warp(p.getX(i),w/2),warp(p.getY(i),h/2),warp(p.getZ(i),d/2));const x=a.x/w*2,y=a.y/h*2,z=a.z/d*2;b.set(clamp(a.x,-w/2+r,w/2-r),clamp(a.y,-h/2+r,h/2-r),clamp(a.z,-d/2+r,d/2-r));a.sub(b);if(a.lengthSq()<1e-12)a.fromBufferAttribute(q,i);a.normalize();
   const k=belly*(1-x*x)*(1-y*y)+belly*(1-z*z)*(1-y*y)*.0,l=belly*(1-x*x)*(1-z*z),o=belly*(1-y*y)*(1-z*z);b.addScaledVector(a,r);p.setXYZ(i,b.x+q.getX(i)*o,b.y+q.getY(i)*l,b.z+q.getZ(i)*k);q.setXYZ(i,a.x,a.y,a.z)}
  return g
 };
 M.bend=(g,fn)=>{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);fn(v);p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();const q=g.attributes.normal,at=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*2e4)).join();const s=at.get(k);if(s){s.v.x+=q.getX(i);s.v.y+=q.getY(i);s.v.z+=q.getZ(i);s.i.push(i)}else at.set(k,{v:V(q.getX(i),q.getY(i),q.getZ(i)),i:[i]})}
  for(const {v:n,i} of at.values()){n.normalize();for(const k of i)q.setXYZ(k,n.x,n.y,n.z)}return g};
 M.cyl=(r0,r1,h,n=16,open=false)=>Object.assign(new T.CylinderGeometry(r0,r1,h,n,1,open),{round:true});
 M.lathe=(pts,n=24)=>Object.assign(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n),{round:true});
 M.tube=(pts,r,n=24,k=6,closed=false)=>Object.assign(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),n,r,k,closed),{keep:[1,r*7]});
 M.sheet=(xs,ys,gone)=>{const pos=[],nor=[],uv=[],idx=[],n=xs.length;for(const y of ys)for(const x of xs){pos.push(x,y,0);nor.push(0,0,1);uv.push(x,y)}
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<n-1;i++){if(gone?.((xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2))continue;const q=j*n+i;idx.push(q,q+1,q+n,q+n,q+1,q+n+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.keep=[1,1];return g};
 M.cuts=(a,b,step,must=[],c=null,r=0,near=step)=>{const s=[a],end=b-1e-6;let x=a;while(x<end){const q=c!==null&&Math.abs(x-c)<r?near:step;x=Math.min(b,x+q);s.push(x)}for(const m of must)if(m>a&&m<b){let k=0;for(let i=1;i<s.length-1;i++)if(!k||Math.abs(s[i]-m)<Math.abs(s[k]-m))k=i;if(k&&Math.abs(s[k]-m)<step*.5)s[k]=m;else s.push(m)}return [...new Set(s)].sort((p,q)=>p-q)};
 M.heap=(kind,seed=1)=>{const parts=[],r=chance(seed*977+13),o=new T.Object3D(),n3=new T.Matrix3();
  const h={kind,parts,
   add(geo,at=[0,0,0],c='#ffffff',{turn=[0,0,0],scale=1,grain=null,order='XYZ',vary=0,m=null,level=null}={}){const k=color(c);if(vary)k.multiplyScalar(1+(r()-.5)*vary*2);parts.push({geo,at,c:k,turn,scale,grain,order,m,off:[r()*7,r()*7],level});return h},
   box(w,hh,d,x,y,z,c,o2={}){return h.add(new T.BoxGeometry(w,hh,d),[x,y,z],c,o2)},
   geometry(){let nv=0,ni=0;for(const p of parts){nv+=p.geo.attributes.position.count;ni+=p.geo.index?p.geo.index.count:p.geo.attributes.position.count}
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),col=new Float32Array(nv*3),lev=parts.some(p=>p.level!==null)?new Float32Array(nv):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni),v=V(),n=V(),l=V();let a=0,b=0;
    for(const p of parts){const g=p.geo,q=g.attributes.position,s=g.attributes.normal,t=g.attributes.uv,sc=Array.isArray(p.scale)?p.scale:[p.scale,p.scale,p.scale];o.position.set(...p.at);o.rotation.set(...p.turn,p.order);o.scale.set(...sc);o.updateMatrix();if(p.m)o.matrix.premultiply(p.m);n3.getNormalMatrix(o.matrix);
     if(!g.boundingBox)g.computeBoundingBox();const z=g.boundingBox.getSize(V()),size=[z.x*sc[0],z.y*sc[1],z.z*sc[2]],long=p.grain?'xyz'.indexOf(p.grain):size.indexOf(Math.max(...size)),rad=Math.max(size[0],size[2])/2;
     for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);n.fromBufferAttribute(s,i);l.copy(v);const L=[l.x*sc[0],l.y*sc[1],l.z*sc[2]];let U0,V0;
      if(g.keep){U0=t.getX(i)*g.keep[0]*(g.keep[0]===1&&g.keep[1]!==1?1:1);V0=t.getY(i)*g.keep[1]}
      else if(g.round&&Math.abs(n.y)<.9&&t){U0=t.getX(i)*2*PI*rad;V0=L[1]}
      else{const A=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)],k=A.indexOf(Math.max(...A)),rest=[0,1,2].filter(x=>x!==k),al=rest.includes(long)?long:rest[1],ac=rest.find(x=>x!==al);U0=L[ac];V0=L[al]}
      v.applyMatrix4(o.matrix);n.applyMatrix3(n3).normalize();const j=a+i;pos.set([v.x,v.y,v.z],j*3);nor.set([n.x,n.y,n.z],j*3);uv.set([U0+(g.keep?0:p.off[0]),V0+(g.keep?0:p.off[1])],j*2);
      const gc=g.attributes.color;col.set(gc?[p.c.r*gc.getX(i),p.c.g*gc.getY(i),p.c.b*gc.getZ(i)]:[p.c.r,p.c.g,p.c.b],j*3);if(lev)lev[j]=p.level??-1}
     if(g.index)for(let i=0;i<g.index.count;i++)idx[b+i]=g.index.getX(i)+a;else for(let i=0;i<q.count;i++)idx[b+i]=a+i;b+=g.index?g.index.count:q.count;a+=q.count}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));if(lev)g.setAttribute('level',new T.BufferAttribute(lev,1));g.setIndex(new T.BufferAttribute(idx,1));return g}};
  return h};
 M.baker=({boxes,lamps,portals,glow,doorway=[],isRoom=()=>false})=>{
  const flatBoxes=list=>{const a=new Float32Array(list.length*9);list.forEach((b,i)=>a.set([...b.at,b.size[0]/2,b.size[1]/2,b.size[2]/2,Math.cos(b.yaw||0),Math.sin(b.yaw||0),b.of??-1],i*9));return a};
  const stop=(A,x,y,z,dx,dy,dz,far)=>{for(let i=0;i<A.length;i+=9){const rx=x-A[i],ry=y-A[i+1],rz=z-A[i+2],c=A[i+6],s=A[i+7];
    let t0=0,t1=far,p=ry,d=dy,h=A[i+4];if(Math.abs(d)<1e-6){if(Math.abs(p)>h)continue}else{let a=(-h-p)/d,b=(h-p)/d;if(a>b){const q=a;a=b;b=q}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
    p=rx*c-rz*s;d=dx*c-dz*s;h=A[i+3];if(Math.abs(d)<1e-6){if(Math.abs(p)>h)continue}else{let a=(-h-p)/d,b=(h-p)/d;if(a>b){const q=a;a=b;b=q}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
    p=rx*s+rz*c;d=dx*s+dz*c;h=A[i+5];if(Math.abs(d)<1e-6){if(Math.abs(p)>h)continue}else{let a=(-h-p)/d,b=(h-p)/d;if(a>b){const q=a;a=b;b=q}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
    if(t0>.012)return t0}return 0};
  const ring=(n,seed)=>{const r=chance(seed);return Array.from({length:n},(_,i)=>{const a=(i+r()*.6)/n*2*PI;return [Math.cos(a),(r()-.5),Math.sin(a)]})};
  const G=V(...glow).normalize();
  return (geo,{where='air',extra=[],skip=null,rays=48,m=null,lamp0=false}={})=>{
   const p=geo.attributes.position,q=geo.attributes.normal,n=p.count,out=new Float32Array(n*4),more=new Float32Array(n*3),v=V(),w=V(),n3=m&&new T.Matrix3().getNormalMatrix(m);
   geo.computeBoundingSphere();const c=geo.boundingSphere.center.clone(),R=geo.boundingSphere.radius;if(m)c.applyMatrix4(m);
   const A=flatBoxes([...boxes,...extra].filter(b=>(!skip||!skip(b))&&Math.hypot(b.at[0]-c.x,b.at[1]-c.y,b.at[2]-c.z)-Math.hypot(...b.size)/2<R+13));
   const A0=lamp0?flatBoxes([...boxes.filter(b=>!isRoom(b)),...doorway,...extra]):A;
   const bulb=ring(rays>30?7:4,5),shade=ring(rays>30?9:5,8),dirs=Array.from({length:rays},(_,i)=>{const u=(i+.5)/rays,a=i*2.399963,s=Math.sqrt(u);return [Math.cos(a)*s,Math.sqrt(1-u),Math.sin(a)*s]});
   const t=V(),b=V();
   for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);w.fromBufferAttribute(q,i);if(m){v.applyMatrix4(m);w.applyMatrix3(n3).normalize()}const x=v.x+w.x*.006,y=v.y+w.y*.006,z=v.z+w.z*.006;
    lamps.forEach((l,k)=>{if((k===0)!==(where==='room')&&!(k===0&&lamp0))return;const A1=k===0?A0:A;const [lx,ly,lz]=l.at;if(Math.hypot(lx-x,ly-y,lz-z)>16)return;let sum=0;
     for(const s of bulb){const sx=lx+s[0]*.075,sy=ly+s[1]*.09,sz=lz+s[2]*.075,dx=sx-x,dy=sy-y,dz=sz-z,d=Math.hypot(dx,dy,dz),cs=(dx*w.x+dy*w.y+dz*w.z)/d;if(cs<=0)continue;
      const h=Math.hypot(dx,dz),o=dy>0?h*l.h1/(dy*l.r1):h*l.h0/(-dy*l.r0||1e-6),open=smooth(1.22,.8,Math.abs(o));if(open<=0)continue;if(stop(A1,x,y,z,dx/d,dy/d,dz/d,d-.1))continue;sum+=open*cs/Math.max(.05,d*d)/bulb.length*(dy>0?1:.8)}
     for(const s of shade){const r=(l.r0+l.r1)/2,sx=lx+s[0]*r,sy=ly+s[1]*(l.h0+l.h1)*.8,sz=lz+s[2]*r,dx=sx-x,dy=sy-y,dz=sz-z,d=Math.hypot(dx,dy,dz),cs=(dx*w.x+dy*w.y+dz*w.z)/d,co=-(dx*s[0]+dz*s[2])/d;if(cs<=0||co<=0)continue;if(stop(A1,x,y,z,dx/d,dy/d,dz/d,d-.05))continue;sum+=(l.side??.5)*co*cs/Math.max(.05,d*d)/shade.length}
     out[i*4+k]=sum});
    if(lamp0)for(const o of portals)if(o.shut){const N=4,S=3;for(let j=0;j<N;j++)for(let k=0;k<S;k++){const a=(j+.5)/N-.5,e=(k+.5)/S-.5,sx=o.at[0]+o.u[0]*a+o.v[0]*e,sy=o.at[1]+o.u[1]*a+o.v[1]*e,sz=o.at[2]+o.u[2]*a+o.v[2]*e-.3,dx=sx-x,dy=sy-y,dz=sz-z,d=Math.hypot(dx,dy,dz),cs=(dx*w.x+dy*w.y+dz*w.z)/d,co=-(dx*o.n[0]+dy*o.n[1]+dz*o.n[2])/d;if(cs<=0||co<=0||stop(A0,x,y,z,dx/d,dy/d,dz/d,d-.1))continue;out[i*4]+=.115*cs*co/Math.max(.3,d*d)*o.area/(N*S)}}
    t.set(Math.abs(w.y)<.9?0:1,Math.abs(w.y)<.9?1:0,0).cross(w).normalize();b.crossVectors(w,t);let sky=0,low=0,ao=0;
    for(const s of dirs){const dx=t.x*s[0]+w.x*s[1]+b.x*s[2],dy=t.y*s[0]+w.y*s[1]+b.y*s[2],dz=t.z*s[0]+w.z*s[1]+b.z*s[2],hit=stop(A,x,y,z,dx,dy,dz,where==='room'?2.4:14);
     if(where==='room'){ao+=hit?Math.min(1,hit/2.4)*.75:1;continue}
     if(hit){sky+=.05*Math.min(1,hit/3);continue}if(dy>-.02){sky+=.45+.55*Math.min(1,dy*1.4);const g=Math.max(0,dx*G.x+dy*G.y+dz*G.z);low+=g*g*g*3*(1-Math.min(1,Math.max(0,dy)*1.5))}else sky+=.1}
    if(where==='room'){more[i*3+2]=ao/rays;
     for(const o of portals){const N=5,S=4;let up=0,gl=0;for(let j=0;j<N;j++)for(let k=0;k<S;k++){const a=((j+.5)/N-.5),e=((k+.5)/S-.5),sx=o.at[0]+o.u[0]*a+o.v[0]*e,sy=o.at[1]+o.u[1]*a+o.v[1]*e,sz=o.at[2]+o.u[2]*a+o.v[2]*e,dx=sx-x,dy=sy-y,dz=sz-z,d=Math.hypot(dx,dy,dz),cs=(dx*w.x+dy*w.y+dz*w.z)/d,co=(dx*o.n[0]+dy*o.n[1]+dz*o.n[2])/d;if(cs<=0||co<=0)continue;if(stop(A,x,y,z,dx/d,dy/d,dz/d,d-.12))continue;
       const f=cs*co/Math.max(.1,d*d)*o.area/(N*S)/PI,g=Math.max(0,dx/d*G.x+dy/d*G.y+dz/d*G.z);up+=f*(.5+.5*clamp(dy/d*2+.3));gl+=f*g*g*3}
      out[i*4+2]+=up;out[i*4+3]+=gl;if(!o.shut){more[i*3]+=up;more[i*3+1]+=gl}}}
    else{out[i*4+2]=more[i*3]=sky/rays;out[i*4+3]=more[i*3+1]=low/rays}}
   return {bake:out,more}
  }
 };
 M.wear=(geo,{bake,more})=>{geo.setAttribute('bake',new T.BufferAttribute(bake,4));geo.setAttribute('more',new T.BufferAttribute(more,3));return geo};
 M.pack=({bake,more,c})=>{const all=new Float32Array(bake.length+more.length);all.set(bake);all.set(more,bake.length);let top=0;for(const x of all)top=Math.max(top,x);const a=new Uint16Array(all.length);all.forEach((x,i)=>a[i]=Math.round(Math.sqrt(x/top)*65535));const b=new Uint8Array(a.buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return {n:more.length/3,c,top,d:btoa(s)}};
 M.unpack=({n,top,d})=>{const s=atob(d),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);const a=new Uint16Array(b.buffer),f=new Float32Array(a.length);for(let i=0;i<f.length;i++){const x=a[i]/65535;f[i]=x*x*top}return {bake:f.slice(0,n*4),more:f.slice(n*4)}};
 M.lit=(c,{level=1,hot=.5,rib=0,side=T.DoubleSide}={})=>new T.ShaderMaterial({side,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),tint:{value:color(c)},level:{value:level},hot:{value:hot},rib:{value:rib}},
  vertexShader:'varying vec2 u0;varying vec3 n0,e0;\n#include <fog_pars_vertex>\nvoid main(){u0=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);n0=normalMatrix*normal;e0=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`varying vec2 u0;varying vec3 n0,e0;uniform vec3 tint;uniform float level,hot,rib;
   #include <fog_pars_fragment>
   float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
   void main(){float f=abs(dot(normalize(n0),normalize(e0))),y=u0.y-hot,b=exp(-y*y*7.)*(.55+.6*f)+.16;
    float w=.94+.06*sin(u0.x*900.)*sin(u0.y*420.);if(rib>0.)b*=.82+.18*smoothstep(.0,.16,abs(fract(u0.y*rib)-.5));
    gl_FragColor=vec4(tint*b*w*level,1.);
    #include <fog_fragment>
   }`});
 M.thing=(kind,baker,build,{seed=5,where,...o}={})=>{const h=M.heap(kind,seed);build(h);const g=h.geometry();baker(g,{where:where||'air',rays:20});return new T.Mesh(g,M.stuff(kind,o))};
 M.smooth=smooth;M.TEX=TEX
})();
