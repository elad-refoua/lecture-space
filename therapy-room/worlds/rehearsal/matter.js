
(() => {
 'use strict';
 const R=window.JourneyRehearsal=window.JourneyRehearsal||{};let made;
 R.matter=()=>made||=make();
 function make(){
  const K=window.JourneyKit,{T,V,chance,color}=K,PI=Math.PI,{BOARDS,LAMP}=R.plan;
  const v=x=>({value:x});
  const U={keyL:v(V(...LAMP)),keyR:v(new T.Vector4(0,0,BOARDS.x,BOARDS.z)),keyRound:v(0),keySoft:v(.045),house:v(0),houseL:v(V(...LAMP)),houseR:v(new T.Vector4(0,0,BOARDS.x,BOARDS.z)),houseC:v(color('#fff3e2')),
   bounce:v(0),poolP:v(V(0,.3,0)),poolC:v(new T.Color(0,0,0)),tapes:v([0,0,0,0].map(()=>new T.Color('#5d5b57'))),grain:v(null),row:v(.5)};
  function relief(src,power){const w=src.width,h=src.height,s=src.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data,at=(x,y)=>s[(((y+h)%h)*w+(x+w)%w)*4];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(at(x-1,y)-at(x+1,y))*power/255,b=(at(x,y+1)-at(x,y-1))*power/255,l=1/Math.hypot(a,b,1),i=(y*w+x)*4;o[i]=(a*l*.5+.5)*255;o[i+1]=(b*l*.5+.5)*255;o[i+2]=(l*.5+.5)*255;o[i+3]=255}
   g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
  function surface(w,h,paint,power){const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=w;a.height=b.height=h;const ca=a.getContext('2d'),cb=b.getContext('2d',{willReadFrequently:true});cb.fillStyle='#808080';cb.fillRect(0,0,w,h);paint(ca,cb,w,h);
   const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;return {map,normalMap:relief(b,power)}}
  const pine=surface(1024,512,(c,b,w,h)=>{const r=chance(9);c.fillStyle='#f6efe2';c.fillRect(0,0,w,h);
   for(let i=0;i<30;i++){const y=r()*h,q=8+r()*40;c.fillStyle=`rgba(${r()<.55?'178,120,62':'255,250,236'},${.05+r()*.1})`;for(const j of [-h,0,h])c.fillRect(0,y+j,w,q)}
   for(let i=0;i<300;i++){const y=r()*h,a=2+r()*11,p=r()*6.28,k=1+(r()*2|0),o=.05+r()*.17,z=.6+r()*2.2;for(const [g,s] of [[c,`rgba(150,92,42,${o})`],[b,`rgba(70,70,70,${o*1.6})`]]){g.strokeStyle=s;g.lineWidth=z;for(const j of [-h,0,h]){g.beginPath();for(let x=-20;x<=w+20;x+=24)g.lineTo(x,y+j+Math.sin(x/w*6.2832*k+p)*a);g.stroke()}}}
   for(let i=0;i<1500;i++){const x=r()*w,y=r()*h,l=8+r()*34;c.fillStyle=`rgba(120,74,36,${.06+r()*.14})`;c.fillRect(x,y,l,1);b.fillStyle='rgba(40,40,40,.4)';b.fillRect(x,y,l,1)}
   for(let i=0;i<6;i++){const x=70+r()*(w-140),y=40+r()*(h-80),s=.7+r()*.6;for(let q=22;q>1;q-=2.2){c.strokeStyle=`rgba(116,60,24,${.1+.02*(22-q)})`;c.lineWidth=1.4;c.beginPath();c.ellipse(x,y,q*2.3*s,q*s,0,0,7);c.stroke()}c.fillStyle='rgba(84,40,16,.6)';c.beginPath();c.ellipse(x,y,7*s,4.4*s,0,0,7);c.fill()}},1.5);
  const weave=surface(256,256,(c,b,w)=>{const r=chance(21);c.fillStyle='#efe9dc';c.fillRect(0,0,w,w);for(let y=0;y<w;y+=4)for(let x=0;x<w;x+=4){const o=(x/4+y/4)%2,s=205+r()*50;c.fillStyle=`rgba(${s},${s-6},${s-16},.5)`;c.fillRect(x,y,o?4:3,o?3:4);const q=o?170:90;b.fillStyle=`rgb(${q},${q},${q})`;b.fillRect(x+.5,y+.5,3,3)}
   for(let i=0;i<60;i++){const y=(r()*64|0)*4;c.fillStyle='rgba(150,130,96,.16)';r()<.5?c.fillRect(0,y,w,2):c.fillRect(y,0,2,w)}},1.1);
  U.grain.value=pine.map;
  const HEAD=`varying vec3 ownP;uniform vec3 keyL,houseL,houseC,poolP,poolC;uniform vec4 keyR,houseR;uniform float keyRound,keySoft,house,bounce,row;
   float hs(float n){return fract(sin(n*12.9898)*43758.5453);}float hs2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs2(i),hs2(i+vec2(1,0)),f.x),mix(hs2(i+vec2(0,1)),hs2(i+vec2(1,1)),f.x),f.y);}
   float cut(vec3 p,vec3 L,vec4 r,float circle,float soft){if(p.y>L.y-.25)return 0.;vec2 q=L.xz+(p.xz-L.xz)*(L.y/(L.y-p.y))-r.xy;
    if(circle>.5){float d=length(q)/r.z;return smoothstep(1.,.86,d)*mix(1.,.72,d*d);}
    vec2 e=abs(q)-r.zw;return smoothstep(soft,-soft,e.x)*smoothstep(soft,-soft,e.y)*mix(1.06,.62,smoothstep(0.,1.5,dot(q/r.zw,q/r.zw)));}
   float thrown(vec3 p,vec3 n){float s=0.;for(int i=0;i<4;i++){vec3 w=vec3(i<2?3.:-3.,0.,(i==0||i==2)?2.5:-2.5)-p;float r2=dot(w,w);w*=inversesqrt(r2);s+=max(0.,-w.y)*max(0.,dot(n,w)*.72+.28)*30./(3.1416*r2+30.);}return s;}
   vec3 pooled(vec3 p,vec3 n){vec3 w=poolP-p;float r2=dot(w,w);w*=inversesqrt(r2+1e-4);return poolC*max(0.,dot(n,w)*.6+.4)*clamp(.35-w.y,0.,1.)/(r2+1.1);}`;
  const DIR=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n directLight.color*=cut(ownP,keyL,keyR,keyRound,keySoft);\n#endif');
  if(DIR===T.ShaderChunk.lights_fragment_begin)console.warn('journey: rehearsal: the light chunk of three.js changed');
  const LIT=`#include <lights_fragment_end>
   {vec3 on=inverseTransformDirection(normal,viewMatrix),l=normalize(houseL-ownP);
    reflectedLight.directDiffuse+=house*houseC*cut(ownP,houseL,houseR,0.,.045)*max(0.,dot(on,l))*BRDF_Lambert(material.diffuseColor);
    reflectedLight.indirectDiffuse+=(bounce*vec3(1.,.89,.74)*thrown(ownP,on)+pooled(ownP,on))*BRDF_Lambert(material.diffuseColor);
    THROUGH}`;
  function lit(m,{code='',color:tint='',rough='',normal='',through=0,uniforms={}}={}){
   m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 ownP;ATT'.replace('ATT',code?'attribute float kind;varying float kin;':'')).replace('#include <project_vertex>',`#include <project_vertex>
     {vec4 o=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      o=instanceMatrix*o;
     #endif
     ownP=(modelMatrix*o).xyz;${code?'kin=kind;':''}}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD+(code?'varying float kin;'+code:'')+Object.entries(uniforms).map(([k,x])=>`uniform ${x.type} ${k};`).join('')).replace('#include <lights_fragment_begin>',DIR)
     .replace('#include <lights_fragment_end>',LIT.replace('THROUGH',through?`vec3 bk=-on;reflectedLight.directDiffuse+=${through.toFixed(2)}*directionalLights[0].color*cut(ownP,keyL,keyR,keyRound,keySoft)*max(0.,dot(bk,normalize(keyL-ownP)))*BRDF_Lambert(material.diffuseColor);reflectedLight.indirectDiffuse+=${through.toFixed(2)}*(bounce*vec3(1.,.89,.74)*thrown(ownP,bk)+pooled(ownP,bk))*BRDF_Lambert(material.diffuseColor);`:''));
    if(tint)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+tint);
    if(rough)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough);
    if(normal)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal)};
   m.customProgramCacheKey=()=>'rehearsal'+[code,tint,rough,normal,through].join('|').length+tint.slice(0,40)+through;return m}
  const std=(o,q)=>lit(new T.MeshStandardMaterial({vertexColors:true,...o}),q);
  const PLANK=`{vec2 P=ownP.xz;float w=.146,i=floor(P.x/w),h1=hs(i+.5),L=2.3+h1*1.5,z=P.y/L+h1*7.3,j=floor(z);float id=hs2(vec2(i+40.,j+13.)),fx=P.x/w-i,ex=min(fx,1.-fx)*w,fz=fract(z),ez=min(fz,1.-fz)*L;
    float px=max(fwidth(P.x),1e-5),pz=max(fwidth(P.y),1e-5),fade=clamp(.006/px,0.,1.);
    vec2 uv=vec2(P.y*.5+id*9.1,P.x*1.9+id*5.7);vec3 g=texture2DGradEXT(grain,uv,vec2(dFdx(P.y)*.5,dFdx(P.x)*1.9),vec2(dFdy(P.y)*.5,dFdy(P.x)*1.9)).rgb;
    float seam=(1.-smoothstep(.0008,.0022+px,ex))*fade+(1.-smoothstep(.0008,.002+pz,ez))*clamp(.006/pz,0.,1.);
    float nail=0.;{vec2 q=vec2(abs(fx-.5)*w-.042,ez-.03);nail=(1.-smoothstep(.0028,.0042+px,length(q)))*fade;}
    float worn=ns(P*.55+3.)*.6+ns(P*2.3)*.4,scuff=smoothstep(.62,.9,ns(vec2(P.x*1.7,P.y*7.)+id*3.));`;
  const boards=std({roughness:.6,vertexColors:false},{uniforms:{grain:Object.assign(U.grain,{type:'sampler2D'})},tint:'',color:PLANK+`
    vec3 c=mix(vec3(.70,.525,.335),vec3(.84,.675,.475),id)*mix(vec3(1.),g*g,.86)*1.1;c=mix(c,c*vec3(.72,.66,.6),smoothstep(.45,.8,worn)*.42);c*=1.-scuff*.13;
    c=mix(c,vec3(.09,.055,.03),clamp(seam*.86+nail*.7,0.,1.));diffuseColor.rgb=c;}`,rough:'{float w2=ns(ownP.xz*1.4+9.);roughnessFactor=.5+.26*w2;}'});
  const black=std({roughness:.55,envMapIntensity:.4,vertexColors:false},{uniforms:{grain:U.grain},color:PLANK+`
    vec3 c=mix(vec3(.0135),vec3(.024),id)*(.5+.6*g.r);c+=vec3(.011,.0104,.0098)*smoothstep(.45,.95,worn)*(.4+.6*id);
    // the walk round the boards has rubbed the paint
    vec2 e=abs(P)-vec2(7.3,7.4);float d=abs(max(e.x,e.y));c+=vec3(.017,.0155,.014)*smoothstep(1.,.1,d)*(.4+worn);
    c=mix(c,vec3(.004),clamp(seam*.95+nail*.4,0.,1.));diffuseColor.rgb=c;
    // light that hangs in the dust beside the bright edge
    vec2 o=max(abs(P)-vec2(6.,5.),0.);totalEmissiveRadiance+=vec3(1.,.86,.66)*bounce*(.0075*exp(-length(o)*2.1)+.0035*exp(-length(o)*.55))*step(.001,length(o));}`,rough:'{float w=.146,i=floor(ownP.x/w),h1=hs(i+.5),j=floor(ownP.z/(2.3+h1*1.5)+h1*7.3);roughnessFactor=.54+.11*hs2(vec2(i+3.,j+5.))+.07*ns(ownP.xz*vec2(9.,4.));}'});
  const tape=std({roughness:.72,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4},{code:'uniform vec3 tapes[4];',uniforms:{},color:`{vec3 c=kin<.5?tapes[0]:kin<1.5?tapes[1]:kin<2.5?tapes[2]:tapes[3];float r=ns(ownP.xz*vec2(38.,38.)),q=ns(ownP.xz*7.);diffuseColor.rgb=c*(.8+.26*r)*(.86+.24*q);if(ns(ownP.xz*21.+7.)>.955)diffuseColor.rgb*=1.5;}`});
  const M={
   boards,black,tape,
   pine:std({map:pine.map,normalMap:pine.normalMap,roughness:.66}),
   dark:std({map:pine.map,normalMap:pine.normalMap,roughness:.48}),
   felt:std({roughness:1,side:T.DoubleSide}),
   linen:std({map:weave.map,normalMap:weave.normalMap,roughness:.94,side:T.DoubleSide},{through:1.1}),
   cloth:std({map:weave.map,normalMap:weave.normalMap,roughness:.96,side:T.DoubleSide},{through:.12}),
   iron:std({roughness:.42,metalness:.35}),
   brass:std({roughness:.28,metalness:.9}),
   plain:std({roughness:.74}),
   paper:std({roughness:.86,side:T.DoubleSide},{through:.3}),
   leather:std({roughness:.5})
  };
  const glow=(c,power=1)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(power)});
  const up=V(0,1,0),slabs=new Map();
  function slab(w,h,d,r=.006,worn=1.22){const key=[w,h,d,r,worn].join();if(slabs.has(key))return slabs.get(key);r=Math.min(r,w/2.02,h/2.02,d/2.02);
   const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),H=[w/2,h/2,d/2];
   for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],o=q.map((x,k)=>Math.abs(x)>.49?Math.sign(x)*H[k]:Math.sign(x)*(H[k]-r)),ends=q.filter(x=>Math.abs(x)>.49).length;
    if(ends>1){const a=o.map((x,k)=>K.clamp(x,-H[k]+r,H[k]-r)),u=o.map((x,k)=>x-a[k]),l=Math.hypot(...u);p.setXYZ(i,...a.map((x,k)=>x+u[k]/l*r));n.setXYZ(i,...u.map(x=>x/l))}else p.setXYZ(i,...o);
    const e=ends>1?worn:1;c.set([e,e,e*.98],i*3)}
   g.setAttribute('color',new T.BufferAttribute(c,3));slabs.set(key,g);return g}
  const lathe=(list,n=28)=>new T.LatheGeometry(list.map(([x,y])=>new T.Vector2(Math.max(x,.0001),y)),n);
  const rod=(r,h,n=10,r2=r)=>new T.CylinderGeometry(r2,r,h,n);
  const tube=(pts,r,n=24,m=8,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),n,r,m,closed);
  function batch(material,{seed=1,uv=.55,cast=true,receive=true}={}){
   const pos=[],nor=[],tex=[],col=[],kin=[],idx=[],r=chance(seed*131+7),o=new T.Object3D(),n3=new T.Matrix3(),a=V(),b=V();let count=0;
   const api={add(geo,{at=[0,0,0],turn=[0,0,0],q=null,scale=1,color:c='#ffffff',grain,tone=.12,kind=0,size=uv,own=false}={}){
     o.position.set(...at);if(q)o.quaternion.copy(q);else o.rotation.set(...turn);Array.isArray(scale)?o.scale.set(...scale):o.scale.setScalar(scale);o.updateMatrix();n3.getNormalMatrix(o.matrix);
     const P=geo.attributes.position,N=geo.attributes.normal,C=geo.attributes.color,W=geo.attributes.uv,tint=color(c).multiplyScalar(1-tone/2+r()*tone),ou=r()*7,ov=r()*7,sc=Array.isArray(scale)?scale:[scale,scale,scale];
     if(grain===undefined){geo.boundingBox||geo.computeBoundingBox();const s=geo.boundingBox.getSize(V()).toArray().map((x,k)=>x*sc[k]);grain=s.indexOf(Math.max(...s))}
     for(let i=0;i<P.count;i++){a.fromBufferAttribute(P,i);b.fromBufferAttribute(N,i);
      if(own&&W)tex.push(W.getX(i)*size,W.getY(i)*size);else{const e=[a.x*sc[0],a.y*sc[1],a.z*sc[2]],m=[Math.abs(b.x),Math.abs(b.y),Math.abs(b.z)],k=m[0]>m[1]&&m[0]>m[2]?0:m[1]>m[2]?1:2,g=grain===k?(k+1)%3:grain,h=3-k-g;tex.push(e[g]*size+ou,(e[h]+e[k]*.37)*size*2+ov)}
      a.applyMatrix4(o.matrix);b.applyMatrix3(n3).normalize();pos.push(a.x,a.y,a.z);nor.push(b.x,b.y,b.z);kin.push(kind);C?col.push(tint.r*C.getX(i),tint.g*C.getY(i),tint.b*C.getZ(i)):col.push(tint.r,tint.g,tint.b)}
     const I=geo.index;if(I)for(let i=0;i<I.count;i++)idx.push(I.getX(i)+count);else for(let i=0;i<P.count;i++)idx.push(i+count);count+=P.count;return api},
    bar(geoOf,p,q,opt={}){const A=V(...p),B=V(...q),d=B.clone().sub(A),l=d.length(),t=new T.Quaternion().setFromUnitVectors(up,d.normalize());if(opt.spin)t.multiply(new T.Quaternion().setFromAxisAngle(up,opt.spin));return api.add(geoOf(l),{grain:1,...opt,at:A.add(B).multiplyScalar(.5).toArray(),q:t})},
    done(parent,name){if(!count)return null;const g=new T.BufferGeometry(),f=(n,l,s)=>g.setAttribute(n,new T.Float32BufferAttribute(l,s));f('position',pos,3);f('normal',nor,3);f('uv',tex,2);f('color',col,3);if(material===tape)f('kind',kin,1);g.setIndex(idx);
     const m=new T.Mesh(g,material);m.castShadow=cast;m.receiveShadow=receive;m.name=name||'';parent?.add(m);return m}};return api}
  function sheet(f,nu,nv,c='#ffffff'){const g=new T.BufferGeometry(),pos=[],uv=[],idx=[],col=[],k=color(c);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=f(i/nu,j/nv);pos.push(p[0],p[1],p[2]);uv.push(i/nu,j/nv);const s=p[3]??1;col.push(k.r*s,k.g*s,k.b*s)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;idx.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
  const rt=chance(77);
  function strip(a,b,w=.05,y=.004){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,u=[dx/l,dz/l],n=[-u[1]*w/2,u[0]*w/2],j=()=>(rt()-.5)*.02,k=Math.max(1,Math.round(l/.7)),pos=[],nor=[],idx=[];let sway=[0,0];
   for(let i=0;i<=k;i++){const t=i/k,x=a[0]+dx*t,z=a[1]+dz*t,e=i===0||i===k,o=e?0:(rt()-.5)*.008;const p=e?j():0,q=e?j():0;pos.push(x+n[0]+n[0]*o*30+u[0]*p,y,z+n[1]+n[1]*o*30+u[1]*p,x-n[0]+n[0]*o*30+u[0]*q,y,z-n[1]+n[1]*o*30+u[1]*q);nor.push(0,1,0,0,1,0);if(i<k){const c=i*2;idx.push(c,c+1,c+2,c+1,c+3,c+2)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);
   const A=V(pos[0],0,pos[2]),B=V(pos[3],0,pos[5]),C=V(pos[6],0,pos[8]);if(B.sub(A).cross(C.sub(A)).y<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];g.setIndex(idx);return g}
  function flatBack(wood,linen,{w=1.8,h=3.2,at=[0,0,0],yaw=0,lean=0,brace=true,tone='#d8b482',skin='#cfc3a8',rails=2}){
   const m=new T.Matrix4().compose(V(...at),new T.Quaternion().setFromEuler(new T.Euler(-lean,yaw,0,'YXZ')),V(1,1,1)),q=new T.Quaternion().setFromRotationMatrix(m),P=(x,y,z)=>V(x,y,z).applyMatrix4(m).toArray(),t=.022,b=.07;
   const piece=(x,y,sw,sh,rz=0,z=0)=>wood.add(slab(sw,sh,t,.004),{at:P(x,y,z),q:q.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),rz)),color:tone});
   piece(-w/2+b/2,h/2,b,h);piece(w/2-b/2,h/2,b,h);piece(0,b/2,w-2*b,b);piece(0,h-b/2,w-2*b,b);for(let i=1;i<=rails;i++)piece(0,h*i/(rails+1),w-2*b,b);
   const l=Math.hypot(w*.32,h/(rails+1)*.62);for(const s of [-1,1]){piece(s*(w/2-w*.16-b*.6),h-h/(rails+1)*.31-b*.7,b*.8,l,s*Math.atan2(w*.32,h/(rails+1)*.62),.006);piece(s*(w/2-w*.16-b*.6),h/(rails+1)*.31+b*.7,b*.8,l,-s*Math.atan2(w*.32,h/(rails+1)*.62),.006)}
   linen.add(sheet((u,k)=>[(u-.5)*(w-.01),k*(h-.01),-.016-.012*Math.sin(u*PI)*Math.sin(k*PI*(rails+1))**2],6,8,skin),{at:P(0,0,0),q,size:3,own:true,tone:.1});
   if(brace){wood.bar(z=>slab(.045,z,.022,.004),P(.12,h*.66,.02),P(.12,.03,h*.36),{color:tone});wood.bar(z=>slab(.045,z,.022,.004),P(.12,.03,h*.36),P(.12,.03,.02),{color:tone})}
   return m}
  const soft=(()=>{let m;return ()=>m||=new T.MeshBasicMaterial({map:K.canvasTexture(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.5,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})})();
  function contact(root,x,z,rx,rz=rx,y=.006,yaw=0){const m=new T.Mesh(new T.PlaneGeometry(2*rx,2*rz),soft());m.rotation.set(-PI/2,0,yaw);m.position.set(x,y,z);m.renderOrder=1;root.add(m);return m}
  return {K,T,V,PI,chance,color,U,M,glow,slab,lathe,rod,tube,batch,sheet,strip,flatBack,contact,lit,std}
 }
 R.things=R.things||[];
 R.stand=(home,own)=>{const T=window.JourneyKit.T,inner=new T.Group();inner.name='the thing at '+home;for(const c of [...own.root.children])inner.add(c);own.root.add(inner);R.things.push({home,inner});return {...own,inner}}
})();
