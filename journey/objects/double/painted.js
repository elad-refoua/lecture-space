
(() => {
 'use strict';
 const {T}=window.JourneyKit,here=(document.currentScript?.src||'').split('?')[0].replace(/painted\.js$/,'')||'objects/double/',asked=new URLSearchParams(location.search).get('painted_double'),look=new URLSearchParams(location.search).get('double_look');
 const told=()=>(typeof S!=='undefined'&&S.d||null)?.journey,on=()=>asked!==null?asked==='1':told()?.paintedDouble===true;
 let PICTURE=false;const choose=()=>PICTURE=(look!==null?look:told()?.doubleLook)==='picture';
 let file=null;
 const second=(done,fail)=>{const s=document.createElement('script');s.src=here+'picture.js';s.onload=()=>window.JourneyDoublePicture?done():fail(Error('nothing in picture.js'));s.onerror=()=>fail(Error('picture.js is missing'));document.head.append(s)};
 const fetchBody=()=>file||(choose(),file=new Promise((done,fail)=>{const s=document.createElement('script');s.src=here+(PICTURE?'body_p.js':'body_c.js');s.onload=()=>!window.JourneyDoublePaintedBody?fail(Error('nothing in it')):PICTURE?second(done,fail):done();s.onerror=()=>fail(Error('missing'));document.head.append(s)}));
 function material(place){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,side:T.DoubleSide,flatShading:true});
  m.name='journey-painted-double';m.customProgramCacheKey=()=>'journey-painted-double';
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,place);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aAux;\nvarying vec3 vBind;\nvarying vec2 vAux;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBind=position;vAux=aAux;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBind;varying vec2 vAux;uniform vec3 plA,plAd,plB,plBd,plUp;uniform float plLow;uniform vec4 plHaze;')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vAux.x<.5?.96:vAux.x<1.5?.74:vAux.x<2.5?.78:.56;')
    .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=vAux.y;reflectedLight.directSpecular*=vAux.y*vAux.y;reflectedLight.indirectSpecular*=vAux.y;
  {vec3 wn=inverseTransformDirection(normal,viewMatrix);float up=max(vBind.y-.7,0.);
   vec3 pl=plA*exp(-up*plLow)*(.34+.66*max(dot(wn,plAd)*.7+.3,0.))+plB*max(dot(wn,plBd)*.8+.2,0.)+plUp*(.5-.5*wn.y)*exp(-vBind.y*1.25);
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*pl*vAux.y;}`)
    .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,plHaze.rgb,plHaze.a);\n#include <opaque_fragment>')
  };
  return m
 }
 function made(carved,ctx,o){
  const F=window.JourneyLookdev.figure,look=window.JourneyDoublePaintedLook,b=window.JourneyDoublePaintedBody,e=F.dress(look),all=window.JourneyFigureBaked=window.JourneyFigureBaked||{},keep=window.JourneyDoubleLook;
  b.S=b.S||window.JourneyFigureBody.skeleton(e);
  if(b.joints.some((p,i)=>p.some((v,k)=>Math.abs(v-b.S.P[i][k])>.002)))console.warn('journey: the painted double was made for other joints: run figures_blender/kit/bind_c.py');
  for(const l of ['near','mid','far'])all[F.bakeKey(e,F.LOD[l])]=b;
  let body;window.JourneyDoubleLook=look;try{body=carved(ctx,o)}finally{window.JourneyDoubleLook=keep}
  const f=body.figure,old=f.mesh.material;f.mesh.material=material(f.place);old.dispose();if(PICTURE)window.JourneyDoublePicture.dress(body,{T,place:f.place,voice:o.voiceOf});
  f.group.traverse(x=>{if(x.name==='shadow of the double')x.material.side=T.DoubleSide});
  return body
 }
 function hear(){let mine=null;const V=window.JourneyDoubleVoice,make=V?.create;if(make)V.create=(...a)=>{V.create=make;return mine=make(...a)};return ()=>mine}
 function painted(ctx,o){
  const carved=window.JourneyDoubleBodies.carved,group=new T.Group();group.name='the painted double';const file=fetchBody();if(PICTURE)o={...o,voiceOf:hear()};let b=null,told=['stand'],x=null,sun=null,gone=false;
  const come=()=>{if(gone||b)return;b=made(carved,ctx,o);group.add(b.group);if(sun)b.sun(sun);if(x)b.express(x);b[told[0]](...told.slice(1));b.update(0,0)};
  const tell=(...a)=>{told=a;b?.[a[0]](...a.slice(1))};
  if(window.JourneyDoublePaintedBody&&(!PICTURE||window.JourneyDoublePicture))come();else file.then(come).catch(q=>console.warn('journey: the painted double: '+q.message));
  const dark={};for(const [k,v] of Object.entries(window.JourneyLookdev.figure.placeLight(T)))dark[k]=v;
  return {group,get figure(){return b?.figure},stand:()=>tell('stand'),walk:(...a)=>tell('walk',...a),enter:(...a)=>tell('enter',...a),
   get walking(){return b?b.walking:told[0]!=='stand'},get place(){return b?b.place:{x:0,z:0,yaw:0}},get light(){return b?b.light:dark},
   express(v){x=v;b?.express(v)},update(dt,t){b?.update(dt,t)},sun(v){sun=v;b?.sun(v)},dispose(){gone=true;b?.dispose()}}
 }
 window.JourneyDoubleBodies.painted=painted;
 const D=window.JourneyObjects.double,create=D.create;
 D.create=(ctx,options={})=>create(ctx,on()&&!options.body?{...options,body:'painted'}:options);
 if(asked==='1'&&look!==null)fetchBody().catch(()=>{});
 window.JourneyDoublePainted={on}
})();
