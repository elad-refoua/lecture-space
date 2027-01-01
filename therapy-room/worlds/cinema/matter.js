
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V}=K;
 const LINEN={at:[0,2.68,-7.1],width:7.2,height:4.05};
 let tex=null;
 function noise(){
  if(tex)return tex;const N=256,r=K.chance(909),d=new Uint8Array(N*N*4);
  const field=(cells,seed)=>{const c=K.chance(seed),g=Float32Array.from({length:cells*cells},c);return (x,y)=>{const a=x*cells/N,b=y*cells/N,i=Math.floor(a),j=Math.floor(b);let u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
   const q=(m,n)=>g[(n%cells)*cells+m%cells];return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}};
  const a=[4,8,16,32].map((c,i)=>field(c,11+i)),b=[16,32,64,128].map((c,i)=>field(c,31+i)),w=[.5,.27,.15,.08],C=20;
  const pts=Array.from({length:C*C},()=>[r(),r(),r()]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const k=(y*N+x)*4;let p=0,q=0;for(let i=0;i<4;i++){p+=a[i](x,y)*w[i];q+=b[i](x,y)*w[i]}
   const cx=x*C/N,cy=y*C/N,i0=Math.floor(cx),j0=Math.floor(cy);let f1=9,f2=9,id=0;
   for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const s=pts[((j0+j+C)%C)*C+(i0+i+C)%C],e=Math.hypot(i0+i+s[0]-cx,j0+j+s[1]-cy);if(e<f1){f2=f1;f1=e;id=s[2]}else if(e<f2)f2=e}
   d[k]=K.clamp((p-.5)*1.7+.5)*255;d[k+1]=K.clamp((q-.5)*1.7+.5)*255;d[k+2]=K.clamp((f2-f1)*1.6)*255;d[k+3]=id*255
  }
  tex=new T.DataTexture(d,N,N);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true;return tex
 }
 const U={uNoise:{value:null},uLinen:{value:new T.Color(1,.93,.8)},uBulbs:{value:new T.Color(1,.62,.28)},uT:{value:0}};
 const COMMON=`varying vec3 vG,vGN,vL,vS;uniform sampler2D uNoise;uniform vec3 uLinen,uBulbs;uniform float uT;
  vec4 nz(vec2 p){return texture2D(uNoise,p);}
  vec4 tri(vec3 p,vec3 n,float s){vec3 w=abs(n);w=pow(w,vec3(4.));w/=w.x+w.y+w.z;return nz(p.zy*s)*w.x+nz(p.xz*s)*w.y+nz(p.xy*s)*w.z;}
  vec3 linenLight(vec3 p,vec3 n){vec3 l=vec3(clamp(p.x*.55,-2.2,2.2),2.68,-7.08)-p;float r=dot(l,l)+.9;l/=sqrt(r);return uLinen*9.3*max(0.,dot(n,l)*.9+.1)*max(0.,-l.z)/r;}
  vec3 bulbLight(vec3 p,vec3 n){vec3 c=vec3(0.);for(int i=0;i<2;i++){vec2 l=vec2((i==0?-7.4:8.)-p.x,4.1-p.y);float r=dot(l,l)+.5;c+=uBulbs*max(0.,(n.x*l.x+n.y*l.y)/sqrt(r)*.85+.15)/sqrt(r)*smoothstep(-13.,-6.,p.z)*smoothstep(13.,8.,p.z);}return c;}
`;
 function matter({color='#ffffff',rough=.85,metal=0,vertex=false,albedo='',key='plain',side=T.FrontSide,linen=1,alphaTest=0,map=null,haze=null,shine=false}={}){
  U.uNoise.value=noise();
  const m=shine?new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,vertexColors:vertex,side,alphaTest,map}):new T.MeshLambertMaterial({color,vertexColors:vertex,side,alphaTest,map});
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,U);
   s.vertexShader='varying vec3 vG,vGN,vL,vS;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec4 q=vec4(transformed,1.);vec3 n=normal;
    #ifdef USE_INSTANCING
     q=instanceMatrix*q;n=mat3(instanceMatrix)*(n/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    #else
     vS=vec3(1.);
    #endif
    vL=position;vG=(modelMatrix*q).xyz;vGN=mat3(modelMatrix)*n;}`);
   s.fragmentShader=COMMON+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     float gH=0.,gR=${shine?'roughness':'1.'};vec3 gGlow=vec3(0.);{vec3 gn=normalize(vGN);${albedo}}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     {float far=clamp(1.5-length(vViewPosition)*.045,0.,1.);vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 a=cross(dy,normal),b=cross(normal,dx);float t=dot(dx,a);
      vec3 g=sign(t)*(dFdx(gH)*a+dFdy(gH)*b)*far;normal=normalize(max(abs(t),1e-9)*normal+g);}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     {vec3 wn=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance+=diffuseColor.rgb*(linenLight(vG,wn)*${linen.toFixed(2)}+bulbLight(vG,wn))+gGlow;}`)
   if(haze){const h=new T.Color(haze);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(${h.r.toFixed(4)},${h.g.toFixed(4)},${h.b.toFixed(4)}),1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));`)}
  };
  m.customProgramCacheKey=()=>'cinema/'+key;return m
 }
 function rod(a,b,r1,r2=r1,seg=7){
  const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r1,d.length(),seg,1);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g
 }
 const tube=(pts,r,n=16,seg=6,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),n,r,seg,closed);
 function board(w,h,d,soft=.012,round=.02){
  const s=new T.Shape(),x=w/2-soft,z=d/2-soft,q=Math.min(round,x*.9,z*.9);
  s.moveTo(-x+q,-z);s.lineTo(x-q,-z);s.quadraticCurveTo(x,-z,x,-z+q);s.lineTo(x,z-q);s.quadraticCurveTo(x,z,x-q,z);s.lineTo(-x+q,z);s.quadraticCurveTo(-x,z,-x,z-q);s.lineTo(-x,-z+q);s.quadraticCurveTo(-x,-z,-x+q,-z);
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*soft),bevelEnabled:true,bevelThickness:soft,bevelSize:soft,bevelSegments:1,curveSegments:2});g.rotateX(-Math.PI/2);g.translate(0,soft,0);return g
 }
 window.CinemaKit={...(window.CinemaKit||{}),LINEN,U,noise,matter,rod,tube,board}
})();
