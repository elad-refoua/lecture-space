
(() => {
 'use strict';
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const bytes=s=>{const b=atob(s),r=new Uint8Array(b.length);for(let i=0;i<b.length;i++)r[i]=b.charCodeAt(i);return r};
 const LOOK=window.JourneyDoublePictureLook={deep:[.94,.94,.96],share:.34,mean:.9,rim:.85,lamp:[-.80,.30,-.52],bow:.12};
 function matter(T,place,u,head,cloth){
  const m=new T.MeshStandardMaterial({vertexColors:!head&&!cloth,roughness:.95,metalness:0,side:T.DoubleSide,...(head||cloth?{map:(head||cloth).map}:{})});
  m.name=head?'journey-picture-head':cloth?'journey-picture-clothes':'journey-picture-double';m.customProgramCacheKey=()=>m.name;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,place,u);
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec2 aAux;varying vec3 vBind;varying vec2 vAux;uniform float pJaw;${cloth?'attribute float aSide;varying vec3 vNb;varying float vSide;':''}`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>\nvBind=position;vAux=aAux;${head?'transformed.y-=aAux.x*pJaw;':cloth?'vNb=normal;vSide=aSide;':''}`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBind;varying vec2 vAux;uniform vec3 plA,plAd,plB,plBd,plUp;uniform float plLow;uniform vec4 plHaze;uniform vec3 pKey;uniform float pShare,pMean,pRim;\nvec3 pUndo(vec3 c){const mat3 bi=mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118),ai=mat3(1.058845,-.088217,-.021802,-.405467,.696151,-.097462,-.053378,-.007934,.719264);\n vec3 y=clamp(bi*c,0.,.955),A=y*.983729-1.,B=y*.432951-.0245786,C=y*.238081+.000090537;return max(ai*((-B-sqrt(max(B*B-4.*A*C,0.)))/(2.*A)),0.)/.98;}\nuniform vec4 pMouth,pEyes;uniform vec2 pMouthAt,pShutAt;uniform vec2 pOn;uniform vec3 pLamp;uniform float pBack;'+(cloth?'varying vec3 vNb;varying float vSide;':''))
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=.95;')
    .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=vAux.y;reflectedLight.directSpecular*=.25;reflectedLight.indirectSpecular*=.25*vAux.y;
  {vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=max(vBind.y-.7,0.);
   vec3 pl=plA*exp(-up*plLow)*(.34+.66*max(dot(wn,plAd)*.7+.3,0.))+plB*max(dot(wn,plBd)*.8+.2,0.)+plUp*(.5-.5*wn.y)*exp(-vBind.y*1.25);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*pl*vAux.y;}`)
    .replace('#include <opaque_fragment>','{vec3 p=diffuseColor.rgb,q=outgoingLight/(p+.004);q=mix(vec3(dot(q,vec3(.3,.5,.2))),q,.35)/pMean;vec3 rn=normalize(normal);float e=smoothstep('+(head?'.52,.80':'.30,.66')+',1.-abs(dot(rn,normalize(vViewPosition))))*smoothstep(.15,.55,dot(inverseTransformDirection(rn,viewMatrix),pLamp))*pRim*smoothstep(.30,.80,vAux.y);vec3 d=p*pKey*mix(.60,1.,vAux.y);d=mix(d,d*vec3(.15,.45,.35)+vec3(.78,.29,.035)*pKey,e);outgoingLight=pUndo(d)*mix(vec3(1.),clamp(q,.45,1.6),pShare);}\noutgoingLight=mix(outgoingLight,plHaze.rgb,plHaze.a);\n#include <opaque_fragment>');
   if(cloth)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec3 n=normalize(vNb);float side=smoothstep(mix(.80,.52,vAux.x),mix(.94,.74,vAux.x),abs(n.x)),back=1.-smoothstep(-.12,.12,n.z);
   diffuseColor*=mix(mix(texture2D(map,vMapUv),texture2D(map,vMapUv+vec2(pBack,0.)),back),texture2D(map,vec2(vSide,vMapUv.y)),side);}`);
   if(head)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec2 q=vMapUv,d1=dFdx(q),d2=dFdy(q);
   vec2 a=(q-pMouth.xy)/pMouth.zw,b=(q-pEyes.xy)/pEyes.zw;
   if(pOn.x>.5&&a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.)q=pMouthAt+a*pMouth.zw;else if(pOn.y>.5&&b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.)q=pShutAt+b*pEyes.zw;
   diffuseColor*=textureGrad(map,q,d1,d2);}`)
  };
  return m
 }
 function headOf(T,h){
  const raw=bytes(h.data);let at=0;const take=(A,n)=>{const a=new A(raw.buffer,at,n);at+=a.byteLength+(4-a.byteLength%4)%4;return a},n=h.n;
  const q=take(Uint16Array,n*3),nr=take(Int8Array,n*3),uv=take(Uint16Array,n*2),ax=take(Uint8Array,n*2),si=take(Uint8Array,n*4),sw=take(Uint8Array,n*4),ix=take(Uint16Array,h.tri*3);
  const pos=new Float32Array(n*3);for(let i=0;i<n*3;i++){const k=i%3;pos[i]=h.lo[k]+q[i]/65535*(h.hi[k]-h.lo[k])}
  const g=new T.BufferGeometry(),put=(name,a,size,norm)=>g.setAttribute(name,new T.BufferAttribute(a,size,norm));
  put('position',pos,3);put('normal',new Int8Array(nr),3,true);put('uv',new Uint16Array(uv),2,true);put('aAux',new Uint8Array(ax),2,true);put('skinIndex',new Uint16Array(si),4);put('skinWeight',new Uint8Array(sw),4,true);g.setIndex(new T.BufferAttribute(new Uint16Array(ix),1));
  if(at<raw.length)put('aSide',new Uint16Array(take(Uint16Array,n)),1,true);
  return g
 }
 let paper=null,stuff=null;
 const sheet=(T,src)=>{const p=new T.Texture();p.colorSpace=T.SRGBColorSpace;p.flipY=false;p.anisotropy=8;const im=new Image();im.onload=()=>{p.image=im;p.needsUpdate=true};im.src=src;return p};
 function dress(body,{T,place,voice}){
  const h=window.JourneyDoublePictureHead,f=body.figure,W=h.W,H=h.H,R=h.rects,U=(x,y)=>new T.Vector2(x/W,y/H),box=r=>new T.Vector4(r[0]/W,r[1]/H,r[2]/W,r[3]/H);
  const c=window.JourneyDoublePictureCloth;paper=paper||sheet(T,h.paint);stuff=stuff||sheet(T,c.paint);
  const u={pKey:{value:new T.Vector3(...LOOK.deep)},pShare:{value:LOOK.share},pMean:{value:LOOK.mean},pRim:{value:LOOK.rim},pJaw:{value:0},pMouth:{value:box(R.mouth)},pEyes:{value:box(R.eyes)},pMouthAt:{value:U(...h.at.half)},pShutAt:{value:U(...h.at.shut)},pOn:{value:new T.Vector2(0,0)},pLamp:{value:new T.Vector3(...LOOK.lamp).normalize()},pBack:{value:c.back}};
  const old=f.mesh.material;f.mesh.material=matter(T,place,u,null);old.dispose();
  const wear=(g,m,name)=>{const x=new T.SkinnedMesh(g,m);x.name=name;x.frustumCulled=false;x.castShadow=true;x.receiveShadow=true;f.mesh.parent.add(x);x.bind(f.mesh.skeleton,f.mesh.bindMatrix.clone());return x};
  const mesh=wear(headOf(T,h),matter(T,place,u,{map:paper}),'the head of the picture'),clothes=wear(headOf(T,c),matter(T,place,u,null,{map:stuff}),'the clothes of the picture');
  const AT={closed:U(...h.at.closed),half:U(...h.at.half),open:U(...h.at.open),oo:U(...h.at.oo),vee:U(...h.at.vee)},HANG={smile:0,closed:0,half:.5,open:1,oo:.35,vee:.15},HALF=['half','oo','half','vee'];let mouth='smile',since=9,quiet=9,jaw=0,clock=0,blink=2.6,n=0,peak=0,turn=0;
  const set=m=>{if(m===mouth)return;mouth=m;since=0;u.pOn.value.x=m==='smile'?0:1;if(AT[m])u.pMouthAt.value.copy(AT[m])};
  function speak(dt){
   clock+=dt;since+=dt;const v=voice?.(),on=!!v?.now?.speaking,q=on?v.rhythm().quick:0;
   if(on){quiet=0;peak=Math.max(peak*Math.exp(-dt*1.2),q,.35);const k=q/peak;
    if(since>.075){let m=k<.24?'closed':k<.60?'half':'open';if(m==='open'&&mouth==='open'&&since>.20)m='half';else if(m==='open'&&mouth!=='open'&&n++%4===3)m='smile';if(mouth==='smile'&&since<.14&&k>=.24)m='smile';if(m==='half')m=HALF.includes(mouth)&&since<.17?mouth:HALF[turn++%4];set(m)}
   }else{quiet+=dt;if(quiet<.28){if(since>.075)set('closed')}else set('smile')}
   jaw+=(HANG[mouth]-jaw)*(1-Math.exp(-dt*32));u.pJaw.value=jaw*h.drop;
   if(clock>blink+.13){const r=Math.sin(++n*12.9898)*43758.5453;blink=clock+2.4+3.2*(r-Math.floor(r))}
   u.pOn.value.y=clock>blink&&clock<blink+.13?1:0;
   const far=1-.45*smooth(3,16,-(f.state?.z??0));u.pKey.value.set(...LOOK.deep).multiplyScalar(far);if(on)window.JourneyDoublePictureNow=mouth+(u.pOn.value.y?' shut':'')
  }
  const update=body.update,dispose=body.dispose,express=body.express,turned=new T.Quaternion();
  body.express=v=>express({...v,pitch:v.pitch+LOOK.bow});
  body.update=(dt,t)=>{update(dt,t);speak(dt);const at=body.group.parent;if(at){at.getWorldQuaternion(turned);u.pLamp.value.set(...LOOK.lamp).normalize().applyQuaternion(turned)}u.pRim.value=LOOK.rim};body.dispose=()=>{for(const x of [mesh,clothes]){x.geometry.dispose();x.material.dispose()}f.mesh.material.dispose();dispose()};
  body.picture={mesh,clothes,u,get mouth(){return mouth}};
  return body
 }
 window.JourneyDoublePicture={dress,LOOK}
})();
