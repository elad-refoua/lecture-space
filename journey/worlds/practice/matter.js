
(() => {
 'use strict';
 window.PracticeMatter=ctx=>{
  const K=window.JourneyKit,{T,V,chance,mix,clamp}=K,P=window.PRACTICE_PLAN,L=window.PRACTICE_LIGHT,PI=Math.PI;
  const C=c=>new T.Color(c),rnd=chance(41);
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  function noise(size){
   const r=chance(9),field=(period,oct,gain,ridge)=>{
    const out=new Float32Array(size*size);let amp=1;
    for(let o=0;o<oct;o++,period*=2,amp*=gain){
     const lat=Float32Array.from({length:period*period},()=>r());
     for(let y=0;y<size;y++){const fy=y/size*period,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0*period,b=(y0+1)%period*period;
      for(let x=0;x<size;x++){const fx=x/size*period,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%period;let v=mix(mix(lat[a+x0],lat[a+x1],sx),mix(lat[b+x0],lat[b+x1],sx),sy);if(ridge)v=1-Math.abs(v*2-1);out[y*size+x]+=v*amp}}}
    let lo=1e9,hi=-1e9;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v)}return out.map(v=>(v-lo)/(hi-lo))};
   const f=[field(4,6,.55),field(6,6,.52),field(64,3,.7),field(5,5,.55,true)],d=new Uint8Array(size*size*4);
   for(let i=0;i<size*size;i++)for(let c=0;c<4;c++)d[i*4+c]=f[c][i]*255;
   return d
  }
  const data=(d,w,h,format,mips=true)=>{const t=new T.DataTexture(d,w,h,format,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=mips?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=mips;t.anisotropy=8;t.needsUpdate=true;return t};
  const nz=noise(512);
  function paving(size){
   const r=chance(23),h=new Float32Array(size*size),id=new Uint8Array(size*size),rows=[];let y=0;
   while(y<size){let q=Math.round(size*(.052+r()*.03));if(size-y-q<size*.05)q=size-y;const cuts=[];let x=Math.round(r()*size*.06);while(x<size){cuts.push(x);x+=Math.round(size*(.05+r()*.11))}if(size-cuts.at(-1)+cuts[0]<size*.045)cuts.pop();rows.push({y,q,stones:cuts.map((c,i)=>({a:c,b:i<cuts.length-1?cuts[i+1]:size+cuts[0],id:r()*255,tx:(r()-.5)*.5,ty:(r()-.5)*.5,up:r()*.25}))});y+=q}
   for(const w of rows)for(const s of w.stones)for(let j=0;j<w.q;j++)for(let i=s.a;i<s.b;i++){
    const u=(i-s.a+.5)/(s.b-s.a),v=(j+.5)/w.q,X=i%size,Y=w.y+j,n=nz[((Y>>1)%512*512+(X>>1)%512)*4+1]/255,e=Math.min(Math.min(u,1-u)*(s.b-s.a),Math.min(v,1-v)*w.q)/size*4.2-(n-.5)*.018;
    const edge=clamp((e-.0025)/.013),k=Y*size+X;h[k]=edge*edge*(3-2*edge)*(.72+s.up+s.tx*(u-.5)*.5+s.ty*(v-.5)*.5)+edge*(n*.16);id[k]=edge>.05?s.id:0}
   const d=new Uint8Array(size*size*4);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){const at=(a,b)=>h[(b+size)%size*size+(a+size)%size],k=(j*size+i)*4;d[k]=clamp(.5+(at(i-1,j)-at(i+1,j))*.75)*255;d[k+1]=clamp(.5+(at(i,j-1)-at(i,j+1))*.75)*255;d[k+2]=clamp(h[j*size+i])*255;d[k+3]=id[j*size+i]}
   return data(d,size,size,T.RGBAFormat)
  }
  const vol=new T.Data3DTexture(bytes(L.vol),...L.n);vol.format=T.RGBAFormat;vol.type=T.UnsignedByteType;vol.magFilter=vol.minFilter=T.LinearFilter;vol.unpackAlignment=1;vol.needsUpdate=true;
  const foot=data(bytes(L.floor),L.m,L.m,T.RedFormat,false);foot.wrapS=foot.wrapT=T.ClampToEdgeWrapping;foot.unpackAlignment=1;
  const N=P.lamps.length,aw=P.awnings;
  const U={
   uNz:{value:data(nz,512,512,T.RGBAFormat)},uPv:{value:paving(1024)},uVol:{value:vol},uFoot:{value:foot},uA:{value:V(...L.a)},uB:{value:V(...L.b)},uN3:{value:V(...L.n)},
   uZen:{value:C(0)},uEast:{value:C(0)},uWest:{value:C(0)},uGnd:{value:C(0)},uWall:{value:C(0)},uEastDir:{value:V(.93,.3,-.3).normalize()},
   uWet:{value:1},uLP:{value:P.lamps.map(l=>new T.Vector4(...l))},uLC:{value:P.lamps.map(()=>C(0))},uLv:{value:new Array(24).fill(0)},
   uAw:{value:aw.map(a=>new T.Vector4(a.x,a.z,Math.cos(a.yaw),Math.sin(a.yaw)))},uAh:{value:new T.Vector4(aw[0].w/2,aw[0].d/2,(aw[0].y0+aw[0].y1)/2-.15,0)},uFlow:{value:0},uHaze:{value:C(0)}
  };
  const HEAD=`
   varying vec3 vP;varying vec3 vG;
   uniform sampler2D uNz,uPv,uFoot;uniform highp sampler3D uVol;uniform vec3 uA,uB,uN3,uZen,uEast,uWest,uGnd,uWall,uEastDir;uniform float uWet,uFlow;uniform vec3 uHaze;
   uniform vec4 uLP[${N}];uniform vec3 uLC[${N}];uniform vec4 uAw[2];uniform vec4 uAh;
   float kAo=1.,kPud=0.;
   vec4 probe(vec3 p){vec3 t=clamp((p-uA)/(uB-uA),.5/uN3,1.-.5/uN3);vec4 v=texture(uVol,t);
    v.rgb=mix(v.rgb,vec3(1.),smoothstep(5.6,7.2,p.y));float o=smoothstep(.1,1.4,uA.z-p.z),up=p.y-max(0.,-13.-p.z)*.085;
    return mix(v,vec4(mix(.34,1.,smoothstep(0.,6.5,up)),mix(.12,.9,smoothstep(1.,7.,up)),mix(.2,.9,smoothstep(0.,6.5,up)),1.),o*step(abs(p.x),9.5));}
   vec3 bump(vec3 n,float h,float k){vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(d)*n+g);}
   vec2 face(vec3 p,vec3 n){n=abs(n);return n.y>.7?p.xz:n.x>n.z?p.zy:p.xy;}
   // what a wet stone sees: the houses and walls of the yard, the lit linen; the rest is sky
   vec4 mirrored(vec3 o,vec3 r,float s){float k=0.;vec3 c=vec3(0.);r.y=max(r.y,.004);
    if(r.z<0.){float t=(-13.-o.z)/r.z;vec2 h=o.xy+r.xy*t;float e=.05+s*t*.35;float in1=smoothstep(2.75-e*.3,2.75+e*.3,abs(h.x))*(1.-smoothstep(8.6-e*.3,8.6+e*.3,h.x));float top=h.x<0.?5.7:5.1;float a=in1*(1.-smoothstep(top-e,top+e,h.y));a=max(a,(1.-smoothstep(2.6,4.6,abs(h.x)))*(1.-smoothstep(2.-e,3.6+e,h.y))*.8);c=mix(c,uWall*(.8+.1*sin(h.x*2.1)),a);k=max(k,a);}
    float tx=r.x>0.?(13.2-o.x)/r.x:(-10.2-o.x)/min(r.x,-1e-4);vec2 q=o.zy+r.zy*tx;float e=.05+s*tx*.35,top=r.x>0.?mix(.96,2.62,smoothstep(-3.9,-3.5,q.x)):3.3,b=(1.-smoothstep(top-e,top+e,q.y))*step(-13.2,q.x);c=mix(c,uWall*(r.x>0.?.62:1.05),b*(1.-k));k=max(k,b);
    float ta=(uAh.z-o.y)/r.y;for(int i=0;i<2;i++){vec2 d=o.xz+r.xz*ta-uAw[i].xy;vec2 l=abs(vec2(uAw[i].z*d.x-uAw[i].w*d.y,uAw[i].w*d.x+uAw[i].z*d.y))-uAh.xy;float w=.05+s*ta*.3,a=(1.-smoothstep(-w,w,l.x))*(1.-smoothstep(-w,w,l.y));c=mix(c,uLC[i==0?0:5]*.085+uZen*.05,a);k=max(k,a);}
    return vec4(c,k);}`;
  const KIND={
   plaster:`vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix);vec2 f=face(vP,wn);vec4 a=texture2D(uNz,f*.115),b=texture2D(uNz,f*.52+.3);float g=texture2D(uNz,f*2.6).b;
     float up=vP.y-max(0.,-13.-vP.z)*.085,low=smoothstep(.85,-.05,up+(b.g-.5)*.9);
     diffuseColor.rgb*=mix(.72,1.08,a.r)*mix(.92,1.05,b.g)*mix(.96,1.03,g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.74,.62),smoothstep(.52,.86,a.g)*.55);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.52,.53,.55),low*.72*(.4+.6*uWet));float run=texture2D(uNz,vec2(f.x*.46+a.g*.02,f.y*.035)).g;diffuseColor.rgb*=1.-.13*smoothstep(.62,.88,run)*smoothstep(.35,.6,a.g);kH=b.g*.02+g*.0035;`,
   stone:`vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix);vec2 f=face(vP,wn);vec4 a=texture2D(uNz,f*.31+vG.x),b=texture2D(uNz,f*1.9);diffuseColor.rgb*=mix(.74,1.1,a.r)*mix(.86,1.08,b.g);diffuseColor.rgb*=1.-.3*smoothstep(.62,.85,b.a)*smoothstep(.4,.7,a.g);
     kH=b.g*.008+b.b*.002;kPud=uWet*step(.7,wn.y)*step(vP.y,.12)*(.35+.65*smoothstep(.44,.6,texture2D(uNz,vP.xz*.21).r));diffuseColor.rgb*=1.-.42*kPud;`,
   paving:`vec2 f=vP.xz;float road=smoothstep(2.62,2.5,abs(vP.x))*smoothstep(-4.78,-4.98,vP.z);vec4 p=mix(texture2D(uPv,f/4.2),texture2D(uPv,f.yx/2.5+.37),road);vec4 a=texture2D(uNz,f*.047),b=texture2D(uNz,f*.9);
     vec3 warm=vec3(.44,.395,.345),cool=vec3(.33,.335,.345);vec3 c=mix(cool,warm,fract(p.a*3.7+.2))*mix(.72,1.18,p.a);c=mix(c,vec3(.20,.205,.22)*mix(.8,1.25,p.a),road*.85);c*=mix(.5,1.,smoothstep(.05,.5,p.b))*mix(.8,1.1,b.g)*mix(.86,1.1,a.g);
     float bar=road*step(abs(vP.z+6.),.72)*step(abs(vP.x),2.3)*step(.5,fract(vP.x/.92+.75));c=mix(c,vec3(.74,.71,.66),bar*smoothstep(.34,.52,b.g+.12)*smoothstep(.1,.45,p.b));
     float pd=smoothstep(.47,.60,a.r+(.5-p.b)*.12);kPud=uWet*pd;diffuseColor.rgb=c*mix(1.,.56,uWet)*(1.-.25*kPud);
     vec2 q=(vP.xz-uA.xz)/(uB.xz-uA.xz);kAo=mix(1.,texture2D(uFoot,q).r,step(0.,min(min(q.x,q.y),min(1.-q.x,1.-q.y))));kAo*=mix(.62,1.,smoothstep(.02,.4,p.b));
     vec2 s=(p.rg-.5)*mix(1.7,1.7,road)*(1.-.93*kPud)+(b.rg-.5)*.10*(1.-kPud);if(road>.5)s=s.yx;kN=normalize(vec3(s.x,1.,s.y));`,
   wood:`float t=texture2D(uNz,vec2(vG.x*.42,vG.y*3.1+vG.z*2.3)).r,q=texture2D(uNz,vec2(vG.x*1.5,vG.y*19.+vG.z*15.)).b;diffuseColor.rgb*=mix(vec3(.62,.55,.48),vec3(1.16,1.12,1.06),smoothstep(.18,.82,t))*mix(.80,1.07,q);kH=q*.0016+t*.002;`,
   linen:`float a=texture2D(uNz,vG.xy*vec2(1.3,17.)).b,b=texture2D(uNz,vG.yx*vec2(1.3,17.)+.4).b,c=texture2D(uNz,vG.xy*.35).r;diffuseColor.rgb*=mix(.84,1.05,a*.5+b*.5)*mix(.88,1.06,c);kH=(a+b)*.0012;`,
   metal:`vec2 f=vP.xy*3.+vP.zz*2.3;float a=texture2D(uNz,f*.9).a,b=texture2D(uNz,f*.31).r;diffuseColor.rgb*=mix(.7,1.12,a)*mix(.8,1.1,b);kR=mix(-.12,.16,b);`,
   leaf:`float a=texture2D(uNz,vP.xy*.9+vP.z*.7).b,b=texture2D(uNz,vP.zy*.33).g;diffuseColor.rgb*=mix(.42,1.35,a)*mix(.7,1.2,b);kH=a*.05;`,
   land:`float a=texture2D(uNz,vP.xz*.03).r,b=texture2D(uNz,vP.xz*.21).g;diffuseColor.rgb*=mix(.62,1.18,a)*mix(.8,1.12,b);`,
   soft:`float a=texture2D(uNz,vG.xy*2.3+vG.z).g;diffuseColor.rgb*=mix(.93,1.05,a);`
  };
  const LIGHT=kind=>`
   {vec3 wn=inverseTransformDirection(normal,viewMatrix);vec4 see=probe(vP+wn*.28);
    vec3 irr=uZen*see.r*(.62+.38*wn.y)+uEast*see.g*max(0.,(dot(wn,uEastDir)+.5)/1.5)+uWest*see.b*max(0.,(-wn.x*.9+wn.z*.45+.5)/1.5)+uGnd*(.56-.44*wn.y)*(.3+.7*see.r);
    ${kind==='linen'?'irr=irr*.62+uEast*see.g*.30+uZen*see.r*.12;':''}
    reflectedLight.indirectDiffuse=irr*kAo*BRDF_Lambert(diffuseColor.rgb);
    reflectedLight.indirectSpecular*=mix(.2,1.,${kind==='paving'?'1.':'see.r'})*kAo;
    for(int i=0;i<${N};i++){if(uLC[i].r+uLC[i].g<.002)continue;vec3 d=uLP[i].xyz-vP;float r2=dot(d,d),w=uLP[i].w;if(r2>w*w)continue;d*=inversesqrt(r2+1e-4);float q=r2/(w*w),at=(1.-q*q);at*=at/(r2+.16)*smoothstep(.015,.10,r2);
     ${kind==='linen'?'float nl=.12+1.05*abs(dot(wn,d));':'float nl=max(0.,dot(wn,d)*.86+.14);'}float sh=i>5&&i<9?1.:mix(.14,1.,see.a);
     reflectedLight.directDiffuse+=uLC[i]*at*nl*sh*kAo*BRDF_Lambert(diffuseColor.rgb);
     ${kind==='paving'||kind==='wood'||kind==='metal'||kind==='stone'?`float gl=max(0.,dot(wn,d));if(gl>0.)reflectedLight.directSpecular+=min(uLC[i]*at*gl*sh*BRDF_GGX((viewMatrix*vec4(d,0.)).xyz,geometryViewDir,normal,material),vec3(2.2));`:''}}
   }`;
  function mat(kind,o={}){
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:{plaster:.93,stone:.82,paving:.74,wood:.56,linen:.96,metal:.42,soft:.86,land:.97}[kind],metalness:kind==='metal'?.82:0,side:kind==='paving'||kind==='plaster'?T.FrontSide:T.DoubleSide,...o});
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader='attribute vec3 grain;varying vec3 vP;varying vec3 vG;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     {vec4 q=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      q=instanceMatrix*q;
     #endif
     vP=(modelMatrix*q).xyz;vG=grain;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD)
     .replace('#include <color_fragment>',`#include <color_fragment>\nfloat kH=0.,kR=0.;vec3 kN=vec3(0.,1.,0.);{${KIND[kind]}}`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+kR,.05,1.);${kind==='paving'||kind==='stone'?'roughnessFactor=mix(mix(roughnessFactor,.40,uWet*.8),.10,kPud);':''}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n${kind==='paving'?'normal=normalize((viewMatrix*vec4(normalize(kN+vec3(0.,0.,0.)),0.)).xyz);':kind==='soft'?'':'normal=bump(normal,kH,1.);'}`)
     .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>\n${kind==='paving'||kind==='stone'?'if(kPud>.01||'+(kind==='paving')+'){vec3 r=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);vec4 h=mirrored(vP,r,roughnessFactor);radiance=mix(radiance*uWet,h.rgb,h.a)*mix(1.1,mix(.95,3.3,smoothstep(.06,.42,dot(normal,geometryViewDir))),kPud);}':''}`)
     .replace('#include <opaque_fragment>','{float r=length(vP.xz-vec2(1.5,-1.7)),street=step(abs(vP.x),10.)*step(vP.z,-13.);outgoingLight=mix(outgoingLight,uHaze,mix(smoothstep(19.,72.,r)*.93,smoothstep(24.,66.,r)*.55,street));}\n#include <opaque_fragment>')
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+LIGHT(kind))
   };
   m.customProgramCacheKey=()=>'practice-'+kind;return m
  }
  const glow=new T.MeshBasicMaterial({vertexColors:true});
  glow.onBeforeCompile=s=>{s.uniforms.uLv=U.uLv;s.vertexShader='attribute vec3 grain;uniform float uLv[24];varying float vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=uLv[int(grain.x+.5)]*grain.y+grain.z;');s.fragmentShader='varying float vL;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vL;')};
  const M={plaster:mat('plaster'),stone:mat('stone'),paving:mat('paving'),wood:mat('wood'),linen:mat('linen'),metal:mat('metal'),soft:mat('soft'),leaf:mat('leaf',{roughness:.95}),land:mat('land'),glass:mat('soft',{roughness:.12,metalness:0}),glow};
  M.glass.customProgramCacheKey=()=>'practice-soft';
  const flat=(tri)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri,3));g.computeVertexNormals();return g};
  function box(w,h,d,c=.012){
   c=Math.min(c,w*.45,h*.45,d*.45);const x=w/2,y=h/2,z=d/2,t=[],q=(a,b,e,f)=>t.push(...a,...b,...e,...a,...e,...f),S=[-1,1];
   for(const s of S){
    const f=(m,a)=>s>0?q(...a.map(m)):q(...a.map(m).reverse());
    f(([u,v])=>[u*(x-c),v*(y-c),s*z],[[-1,-1],[1,-1],[1,1],[-1,1]]);f(([u,v])=>[s*x,u*(y-c),v*(z-c)],[[-1,-1],[1,-1],[1,1],[-1,1]]);f(([u,v])=>[v*(x-c),s*y,u*(z-c)],[[-1,-1],[1,-1],[1,1],[-1,1]]);
    for(const r of S){
     const o=s*r>0,e=l=>o?q(...l):q(...l.reverse());
     e([[s*x,-(y-c),r*(z-c)],[s*x,(y-c),r*(z-c)],[s*(x-c),(y-c),r*z],[s*(x-c),-(y-c),r*z]]);
     e([[-(x-c),s*y,r*(z-c)],[-(x-c),s*(y-c),r*z],[(x-c),s*(y-c),r*z],[(x-c),s*y,r*(z-c)]].reverse());
     e([[s*x,r*(y-c),-(z-c)],[s*(x-c),r*y,-(z-c)],[s*(x-c),r*y,(z-c)],[s*x,r*(y-c),(z-c)]]);
     for(const k of S){const a=[s*x,r*(y-c),k*(z-c)],b=[s*(x-c),r*y,k*(z-c)],g=[s*(x-c),r*(y-c),k*z];s*r*k>0?t.push(...a,...b,...g):t.push(...a,...g,...b)}
    }
   }
   return flat(t)
  }
  const lathe=(pts,seg=20)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg);
  const tube=(pts,r=.01,seg=0,rad=7,tension=.5)=>{const c=new T.CatmullRomCurve3(pts.map(p=>Array.isArray(p)?V(...p):p),false,'catmullrom',tension);return new T.TubeGeometry(c,seg||Math.max(2,(pts.length-1)*6),r,rad,false)};
  const rod=(a,b,r0,r1=r0,rad=8)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r1,r0,d.length(),rad);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g};
  function sheet(nu,nv,at){
   const pos=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos.push(...at(i/nu,j/nv));uv.push(i/nu,j/nv);if(i&&j){const q=j*(nu+1)+i;ix.push(q-nu-2,q-1,q,q-nu-2,q,q-nu-1)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
  }
  const lump=(r,seed,amt=.18,detail=2)=>{const g=new T.IcosahedronGeometry(r,detail),p=g.attributes.position,s=seed*7.13;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),n=v.clone().normalize(),k=1+amt*(Math.sin(n.x*5+s)+Math.sin(n.y*6.3+s*1.7)+Math.sin(n.z*5.6+s*.6))/3;p.setXYZ(i,v.x*k,v.y*k,v.z*k);g.attributes.normal.setXYZ(i,n.x,n.y,n.z)}return g};
  function bag(){
   const lists={},stack=[new T.Matrix4()],o=new T.Object3D(),n3=new T.Matrix3();
   const b={
    in(at=[0,0,0],yaw=0,fn,tilt=0,roll=0){o.position.set(...at);o.rotation.set(tilt,yaw,roll,'YXZ');o.scale.setScalar(1);o.updateMatrix();stack.push(stack.at(-1).clone().multiply(o.matrix));fn();stack.pop();return b},
    add(kind,geo,{at=[0,0,0],turn=[0,0,0],scale=1,color='#ffffff',grain,vary=0,fade}={}){
     const g=geo.index?geo.toNonIndexed():geo;const p=g.attributes.position,count=p.count,c=C(color);if(vary){const k=1+(rnd()-.5)*2*vary;c.multiplyScalar(k)}
     g.computeBoundingBox();const s=g.boundingBox.getSize(V()),axis=s.x>=s.y&&s.x>=s.z?0:s.y>=s.z?1:2,off=[rnd()*7,rnd()*5,rnd()*5],G=new Float32Array(count*3),col=new Float32Array(count*3);
     for(let i=0;i<count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)];if(grain){G.set(grain,i*3)}else if(kind==='linen'&&g.attributes.uv){G[i*3]=q[0]+off[0];G[i*3+1]=g.attributes.uv.getY(i)*s.length()*.7+off[1];G[i*3+2]=0}else{G[i*3]=q[axis]+off[0];G[i*3+1]=q[(axis+1)%3]+off[1];G[i*3+2]=q[(axis+2)%3]+off[2]}const e=fade?C(fade).lerp(c,clamp((q[1]-g.boundingBox.min.y)/Math.max(.001,s.y))):c;col.set([e.r,e.g,e.b],i*3)}
     o.position.set(...at);o.rotation.set(...turn,'YXZ');Array.isArray(scale)?o.scale.set(...scale):o.scale.setScalar(scale);o.updateMatrix();const m=stack.at(-1).clone().multiply(o.matrix);
     const P2=new Float32Array(count*3),N2=new Float32Array(count*3),v=V();n3.getNormalMatrix(m);for(let i=0;i<count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P2,i*3);v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n3).normalize().toArray(N2,i*3)}
     (lists[kind]||=[]).push([P2,N2,col,G]);return b
    },
    done(name=''){const root=new T.Group();root.name=name;
     for(const [kind,l] of Object.entries(lists)){const n=l.reduce((a,x)=>a+x[0].length,0),out=[0,1,2,3].map(()=>new Float32Array(n));let i=0;for(const x of l){x.forEach((a,k)=>out[k].set(a,i));i+=x[0].length}
      const g=new T.BufferGeometry();['position','normal','color','grain'].forEach((k,j)=>g.setAttribute(k,new T.BufferAttribute(out[j],3)));const m=new T.Mesh(g,M[kind]);m.name=name+' '+kind;m.castShadow=kind!=='glow'&&kind!=='paving';m.receiveShadow=true;root.add(m)}
     return root}
   };return b
  }
  const OAK='#a9794a',DARK='#6f4a2c',ZINC='#a9b0b2',BRASS='#b98d46',PAPER='#efe6d2',LINEN='#e9dfcc',LIME='#d9d0c0',STONE='#b9ab93';
  const chairLines=(k=1)=>({legs:[[[-.19,.45,.17],[-.23,0,.22]],[[.19,.45,.17],[.23,0,.22]],[[-.17,.45,-.17],[-.21,0,-.24]],[[.17,.45,-.17],[.21,0,-.24]]],posts:[[[-.17,.45,-.17],[-.185,.68,-.215],[-.18,.9,-.27]],[[.17,.45,-.17],[.185,.68,-.215],[.18,.9,-.27]]],rails:[.86,.66].map(y=>{const z=-.17-(y-.45)*.22;return [[-.2,y,z],[0,y,z-.05],[.2,y,z]]}),seat:[[-.21,.455,.2],[.21,.455,.2],[.195,.455,-.19],[-.195,.455,-.19]],spread:[[[-.21,.2,.2],[-.195,.2,-.21]],[[.21,.2,.2],[.195,.2,-.21]],[[-.2,.22,0],[.2,.22,0]]]});
  function chair(b,at,yaw,color=OAK){b.in(at,yaw,()=>{const c=chairLines();
   b.add('wood',sheet(10,10,(u,v)=>{const x=(u-.5)*2,z=(v-.5)*2,w=.215-.012*(z>0?-z:z*-1.2),k=Math.pow(Math.abs(x),2.6)+Math.pow(Math.abs(z),2.6);return [x*w,.472-.016*Math.max(0,1-k),z*.2]}),{color});
   b.add('wood',box(.43,.034,.405,.013),{at:[0,.45,0],color});
   for(const [a,z] of c.legs)b.add('wood',rod(z,a,.0125,.019,9),{color});for(const p of c.posts)b.add('wood',tube(p,.0155,6,8),{color});
   for(const r of c.rails)b.add('wood',sheet(10,3,(u,v)=>{const x=(u-.5)*2;return [x*.187,r[1][1]+(v-.5)*.085*(1-.12*x*x),r[1][2]+.05*x*x]}),{color}).add('wood',sheet(10,3,(u,v)=>{const x=(.5-u)*2;return [x*.187,r[1][1]+(v-.5)*.085*(1-.12*x*x),r[1][2]+.05*x*x-.015]}),{color});
   for(const [a,z] of c.spread)b.add('wood',rod(a,z,.009,.009,7),{color})})}
  function trestle(b,x,z,yaw,h=.7,w=.7,color=DARK){b.in([x,0,z],yaw,()=>{for(const s of [-1,1])for(const k of [-1,1])b.add('wood',rod([s*w/2,0,k*.2],[s*w/2*.86,h,k*.035],.018,.022,6),{color});b.add('wood',box(w,.06,.08),{at:[0,h-.02,0],color});b.add('wood',box(w*.9,.03,.03),{at:[0,h*.35,.13],color})})}
  const page=(b,w,h,at,turn,color=PAPER)=>b.add('soft',box(w,.0035,h,.001),{at,turn,color});
  function words(list,{size=[1024,1024],rows=list.length,cols=1,ink='#2b1a0e',font='700 {}px "Assistant","Segoe UI",Arial,sans-serif',px=108,rtl=true}={}){
   const c=document.createElement('canvas');[c.width,c.height]=size;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const paint=()=>{const g=c.getContext('2d');g.clearRect(0,0,...size);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction=rtl?'rtl':'ltr';const w=size[0]/cols,h=size[1]/rows;list.forEach((s,i)=>{let q=px;const f=()=>g.font=font.replace('{}',q);f();while(g.measureText(s).width>w*.92&&q>20){q-=4;f()}g.fillText(s,(i%cols+.5)*w,(Math.floor(i/cols)+.54)*h)});t.needsUpdate=true};
   paint();document.fonts?.ready?.then(paint);
   const m=mat('soft',{map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.customProgramCacheKey=()=>'practice-words';
   return {material:m,paint,plane(i,w,h,matrix){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,x=i%cols,y=rows-1-Math.floor(i/cols);for(let k=0;k<4;k++)u.setXY(k,(x+u.getX(k))/cols,(y+u.getY(k))/rows);g.applyMatrix4(matrix);const n=g.attributes.position.count,col=C(ink);g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>[col.r,col.g,col.b]).flat(),3));g.setAttribute('grain',new T.Float32BufferAttribute(new Array(n*3).fill(0),3));return g}}
  }
  function join(geos,material){const g=new T.BufferGeometry(),l=geos.map(x=>x.index?x.toNonIndexed():x);for(const k of ['position','normal','uv','color','grain']){const n=l[0].attributes[k].itemSize;g.setAttribute(k,new T.Float32BufferAttribute(l.flatMap(x=>[...x.attributes[k].array]),n))}const m=new T.Mesh(g,material);m.receiveShadow=true;return m}
  return {T,V,C,U,M,mat,bag,box,lathe,tube,rod,sheet,lump,chair,chairLines,trestle,page,words,join,rnd,colors:{OAK,DARK,ZINC,BRASS,PAPER,LINEN,LIME,STONE}}
 }
})();
