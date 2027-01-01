
(() => {
 'use strict';
 const H=window.JourneyHosting=window.JourneyHosting||{};let made;
 H.matter=()=>made||=make();
 function make(){
  const K=window.JourneyKit,{T,V,chance,color}=K,PI=Math.PI,P=H.plan,L=H.light,v=x=>({value:x});
  const bytes=t=>{const s=atob(t),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return a},half=T.DataUtils.toHalfFloat,TAB=new Uint16Array(256),ONE=half(1);for(let i=0;i<256;i++)TAB[i]=half((i/255)**2*(L?.max||1));
  function volume(nx,ny,nz,read){const d=new Uint16Array(nx*ny*6*nz*4);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const at=read(i,j,k);if(!at)continue;const [a,o]=at;for(let f=0;f<6;f++){const c=((k*ny*6+f*ny+j)*nx+i)*4;d[c]=TAB[a[o+f*3]];d[c+1]=TAB[a[o+f*3+1]];d[c+2]=TAB[a[o+f*3+2]];d[c+3]=ONE}}
   const t=new T.Data3DTexture(d,nx,ny*6,nz);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=4;t.needsUpdate=true;return t}
  const [NX,NY,NZ]=L.n,bits=bytes(L.bits),A=bytes(L.open),B=bytes(L.shutE),index=new Int32Array(NX*NY*NZ).fill(-1);let n=0;for(let c=0;c<index.length;c++)if(bits[c>>3]>>(c&7)&1)index[c]=n++*18;
  const vol=volume(NX,NY,NZ,(i,j,k)=>{const o=index[(k*NY+j)*NX+i];return o<0?null:[A,o]}),[I0,I1]=L.shut.i,[K0,K1]=L.shut.k,sx=I1-I0;
  const volS=volume(sx,NY,K1-K0,(i,j,k)=>{const o=((k*NY+j)*sx+i)*19;return B[o]?[B,o+1]:null});
  const fe=bytes(L.floorE),fd=new Uint16Array(fe.length/3*4);for(let i=0;i<fe.length/3;i++){fd[i*4]=TAB[fe[i*3]];fd[i*4+1]=TAB[fe[i*3+1]];fd[i*4+2]=TAB[fe[i*3+2]];fd[i*4+3]=ONE}
  const floorT=new T.DataTexture(fd,L.floor.n[0],L.floor.n[1],T.RGBAFormat,T.HalfFloatType);floorT.minFilter=floorT.magFilter=T.LinearFilter;floorT.needsUpdate=true;
  const R=Object.values(P.ROOMS),U={vol:v(vol),volS:v(volS),floorT:v(floorT),door:v(1),gap:v(.7),open:v(1),lift:v(new T.Vector2(1.15,.46)),glow:v(new T.Vector4(0,-9,0,0)),glowC:v(new T.Color('#ffb56b')),
   rb:v(R.map(r=>new T.Vector4(...r.box))),rd:v(R.map(r=>{const c=color(r.dado);return new T.Vector4(c.r,c.g,c.b,r.band)})),rw:v(R.map(r=>color(r.wall))),rt:v(R.map(r=>color(r.top)))};
  const f3=a=>`vec3(${a.map(x=>x.toFixed(4)).join()})`,W2=P.WINDOWS.map(w=>`vec4(${[w.x0,w.x1,w.y0,w.y1].map(x=>x.toFixed(3)).join()})`);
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
  const SUNNY=`float sunny(vec3 p,vec3 n){vec3 q=p+n*.1;int r=room();if(r<0)return 1.;if(q.y>(r==8?2.84:r==7?2.99:4.42))return 1.;if(r==0)return q.z>5.2&&q.x<2.6&&q.x>-2.6?1.:0.;if(r==5)return 1.;return r==8&&(q.y<2.7+(q.z+9.4)*1.48||q.y<2.8-(-6.2-q.x)*3.2)?1.:0.;}`;
  const HEAD=`varying vec3 ownP;varying vec3 ownN;uniform sampler3D vol,volS;uniform sampler2D floorT;uniform float door,gap,open;uniform vec2 lift;uniform vec4 glow;uniform vec3 glowC;uniform vec4 rb[9];uniform vec4 rd[9];uniform vec3 rw[9];uniform vec3 rt[9];
   const vec3 SUN=${f3(P.SUN)};
   float hs(float n){return fract(sin(n*12.9898)*43758.5453);}float hs2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs2(i),hs2(i+vec2(1,0)),f.x),mix(hs2(i+vec2(0,1)),hs2(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){return ns(p)*.5+ns(p*2.13+7.)*.27+ns(p*4.7+3.)*.15+ns(p*9.7)*.08;}
   vec3 bump(vec3 N,float h,float s){vec3 x=dFdx(-vViewPosition),y=dFdy(-vViewPosition),a=cross(y,N),b=cross(N,x);float d=dot(x,a);return normalize(abs(d)*N-sign(d)*(dFdx(h)*a+dFdy(h)*b)*s);}
   int roomOf(vec3 q){for(int i=0;i<9;i++)if(q.x>rb[i].x&&q.x<rb[i].z&&q.z>rb[i].y&&q.z<rb[i].w)return i;return -1;}
   // the room of this very point, looked up once
   int rmC=-9;int room(){if(rmC==-9)rmC=roomOf(ownP+normalize(ownN)*.12);return rmC;}
   vec4 side(sampler3D t,vec3 g,vec3 n,float f){return texture(t,vec3(g.x/n.x,(clamp(g.y,.5,n.y-.5)+f*n.y)/(n.y*6.),g.z/n.z));}
   vec3 cube(sampler3D t,vec3 g,vec3 n,vec3 o){vec3 w=o*o;vec4 s=side(t,g,n,o.x>0.?0.:1.)*w.x+side(t,g,n,o.y>0.?2.:3.)*w.y+side(t,g,n,o.z>0.?4.:5.)*w.z;return s.a<.002?vec3(-1.):s.rgb/s.a;}
   vec3 eased(vec3 e){float l=dot(e,vec3(.3,.6,.1));return e*pow(max(l,.0012)/lift.x,-lift.y)*mix(1.,.7,smoothstep(.8,2.2,l))+vec3(.009,.012,.010);}
   vec3 lightRaw(vec3 p,vec3 n){vec3 q=p+n*.18;if(p.y+n.y*.1<4.42){int i=p==ownP?room():roomOf(p+n*.1);if(i>=0)q.xz=clamp(q.xz,rb[i].xy+.45,rb[i].zw-.45);}vec3 g=vec3((q.x-(${L.org[0].toFixed(2)}))/${L.cell.toFixed(2)},q.y/${L.cy.toFixed(2)},(q.z-(${L.org[2].toFixed(2)}))/${L.cell.toFixed(2)});vec3 e=cube(vol,g,vec3(${NX}.,${NY}.,${NZ}.),n);
    if(e.x<0.)return mix(vec3(1.1,1.05,.9),vec3(1.1,1.35,1.6),n.y*.5+.5);
    if(door<.999&&abs(p.x)<3.05&&p.z>-5.05&&p.z<9.05&&p.y<4.45){vec3 s=cube(volS,g-vec3(${I0}.,0.,${K0}.),vec3(${sx}.,${NY}.,${K1-K0}.),n);if(s.x>=0.)e=mix(s,e,door);}return e;}
   vec3 lightAt(vec3 p,vec3 n){return eased(lightRaw(p,n));}
   // the sun through the slats of the two windows of the street
   float slats(vec3 p){if(p.z>8.98||p.z<6.2)return 0.;float t=(9.2-p.z)/SUN.z;vec2 q=p.xy+SUN.xy*t;float s=.004+t*.0045,o=0.;
    vec4 w=q.x<0.?${W2[0]}:${W2[1]};float m=smoothstep(-s,s,q.x-w.x)*smoothstep(-s,s,w.y-q.x)*smoothstep(-s,s,q.y-w.z)*smoothstep(-s,s,w.w-q.y)*smoothstep(.02,.03,abs(q.x-(w.x+w.y)*.5));
    float f=abs(fract(q.y/.075)-.5)*.075;return m*smoothstep(s,-s,f-.0085);}`+'\n'+SUNNY;
  const LIT=`vec3 on=normalize(inverseTransformDirection(normal,viewMatrix));{EXACT vec3 el=LIGHT;irradiance=el;
     #if defined(RE_IndirectSpecular)
      radiance*=min(2.2,dot(el,vec3(.3,.6,.1))*1.15);iblIrradiance=vec3(0.);
     #endif
     float sl=slats(ownP);if(sl>0.)reflectedLight.directDiffuse+=sl*3.4*vec3(1.,.93,.8)*max(0.,dot(on,SUN))*BRDF_Lambert(material.diffuseColor);
     {vec3 w=glow.xyz-ownP;float r2=dot(w,w);if(r2<glow.w*glow.w*36.)reflectedLight.directDiffuse+=glowC*glow.w*max(0.,dot(on,w*inversesqrt(r2+1e-4))*.75+.25)/(r2+.12)*BRDF_Lambert(material.diffuseColor);}
     THROUGH
    }
    #include <lights_fragment_end>
    MIRROR`;
  let serial=0;
  const DIR=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n directLight.color*=sunny(ownP,normalize(ownN));\n#endif');
  function lit(m,{code='',color:tint='',rough='',normal='',through=0,mirror='',light='lightAt(ownP,on)',uniforms={},vertex=''}={}){const key='hosting'+serial++;
   m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,uniforms);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 ownP;varying vec3 ownN;').replace('#include <project_vertex>',`#include <project_vertex>
     {vec4 o=vec4(transformed,1.);vec3 nn=objectNormal;
     #ifdef USE_INSTANCING
      o=instanceMatrix*o;nn=mat3(instanceMatrix)*nn;
     #endif
     ownP=(modelMatrix*o).xyz;ownN=mat3(modelMatrix)*nn;}`+vertex);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform mat4 _none;'.replace('uniform mat4 _none;','')+HEAD+code+Object.entries(uniforms).map(([k,x])=>`uniform ${x.type} ${k};`).join(''))
     .replace('#include <lights_fragment_begin>',DIR).replace('#include <lights_fragment_end>',LIT.replace('EXACT','').replace('LIGHT',light).replace('MIRROR',mirror).replace('THROUGH',through?`irradiance+=${through.toFixed(2)}*lightAt(ownP,-on);
      #if NUM_DIR_LIGHTS>0
       reflectedLight.directDiffuse+=${(through*.8).toFixed(2)}*directionalLights[0].color*max(0.,-dot(on,SUN))*BRDF_Lambert(material.diffuseColor)*thruShade();
      #endif`:''));
    if(through)s.fragmentShader=s.fragmentShader.replace('void main() {',`float thruShade(){
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
       DirectionalLightShadow d=directionalLightShadows[0];return getShadow(directionalShadowMap[0],d.shadowMapSize,d.shadowIntensity,-.004,d.shadowRadius,vDirectionalShadowCoord[0]);
      #else
       return 1.;
      #endif
      }
      void main() {`);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=open;\n#include <opaque_fragment>');
    if(tint)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+tint);
    if(rough)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough);
    if(normal)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normal)};
   m.customProgramCacheKey=()=>key;return m}
  const std=(o,q)=>lit(new T.MeshStandardMaterial({vertexColors:true,...o}),q);
  const FACE=`vec3 gn=normalize(ownN),an=abs(gn);vec2 W=an.y>.6?ownP.xz:an.x>an.z?ownP.zy:ownP.xy;`;
  const LIMEH=`float limeH;`;
  const PAINT='float limeH=0.;vec3 paintAt(vec3 p,vec3 gn,out float shiny){int r=p==ownP?room():roomOf(p+gn*.12);shiny=0.;vec3 white='+f3(color(P.OUT.wall).toArray())+`;if(r<0||p.y>4.45||(gn.y>.6&&p.y>2.6))return white;
     if(gn.y<-.6)return rt[r];float e=(ns(vec2(p.x+p.z,p.y)*3.)-.5)*.012,b=rd[r].w+e;float a=smoothstep(-.004,.004,p.y-b);vec3 c=mix(rd[r].rgb,rw[r],a);shiny=1.-a;
     if(b>.2){float l=smoothstep(.005,.0,abs(p.y-b-.035)-.012);c=mix(c,vec3(.42,.24,.075),l*.85);}return c;}`;
  const lime=std({roughness:.93,vertexColors:false,shadowSide:T.DoubleSide},{code:PAINT,color:`{${FACE}float sh;vec3 c=paintAt(ownP,gn,sh);
    float cloud=fb(W*vec2(.75,.55)+gn.xz*9.),brush=fb(vec2(W.x*2.2+W.y*1.1,W.y*7.-W.x*3.)),fine=ns(W*vec2(60.,90.));
    c*=.86+.2*cloud+.12*(brush-.5)+.05*(fine-.5);
    // damp climbs a little from the ground, and hands and shoulders have been here
    float foot=smoothstep(.55,.0,ownP.y+.35*(cloud-.5));if(an.y<.5)c=mix(c,c*vec3(.74,.70,.62),foot*.6*(1.-.5*sh));
    if(an.y<.5&&ownP.y<4.4){float peel=smoothstep(.70,.73,fb(W*1.1+21.)+.10*(fb(W*9.)-.5)-.12*smoothstep(.1,.9,ownP.y));c=mix(c,vec3(.60,.53,.40),peel*.38*(1.-sh));}
    if(gn.y<-.6){float w=.19,x=W.y/w,i=floor(x),e=min(fract(x),1.-fract(x))*w;c*=.8+.35*hs(i)+.2*(ns(vec2(W.x*1.5+i*7.,W.y*30.))-.5);c*=smoothstep(0.,.006+fwidth(W.y),e)*.75+.25;}
    if(gn.y>.6&&ownP.y>2.6)c*=.93+.1*cloud;
    // outside: rain has run down from the roof and the sills
    if(an.y<.5&&room()<0){float run=smoothstep(.45,.8,ns(vec2(W.x*5.5,W.y*.35))*.6+ns(vec2(W.x*17.,W.y*.9))*.4);c*=1.-.17*run*smoothstep(1.2,4.4,ownP.y);c*=1.-.10*smoothstep(.45,.7,cloud);c=mix(c,vec3(.66,.55,.37),.30*smoothstep(.75,.05,ownP.y+.5*(brush-.5)));}
    limeH=cloud*.02+brush*.0035+fine*.0005;diffuseColor.rgb=c;}`,
   rough:'{int r=room();if(r>=0&&ownP.y<rd[r].w)roughnessFactor=.5;}',normal:'normal=bump(normal,limeH,1.);'});
  const TILES=`float floorH=0.,gloss=.0,seamG=0.;vec2 tiltG=vec2(0.);vec3 star(vec2 P,vec3 g,vec3 o,vec3 c,float px){vec2 q=abs(fract(P/.4+.5)-.5)*.4;float a=px*.8+.0009;
     #define S(d) smoothstep(a,-a,d)
     vec3 k=c;float r=length(vec2(.2)-q);k=mix(k,g,S(abs(r-.121)-.0135));k=mix(k,o,S(r-.098));vec2 u=abs(vec2(.2)-q);k=mix(k,c,S((u.x+u.y)*.7071-.05));k=mix(k,g,S((u.x+u.y)*.7071-.026));
     k=mix(k,o,S(min(length((q-vec2(.2,0.))*vec2(1.,2.6)),length((q-vec2(0.,.2))*vec2(2.6,1.)))-.052));
     float d=min(max(q.x,q.y)-.074,(q.x+q.y)*.7071-.074);k=mix(k,g,S(d));k=mix(k,c,S(min(max(q.x,q.y)-.045,(q.x+q.y)*.7071-.045)));k=mix(k,o,S(length(q)-.028));
     return mix(k,g*.36+o*.22+c*.42,smoothstep(.05,.13,px));}
    vec3 flags(vec2 P,float h,float px,out float seam,out float id){float j=floor(P.y/h),o=hs(j+3.)*7.,w=h*(1.05+.75*hs(j*1.7+9.)),x=P.x/w+o,i=floor(x);vec2 f=vec2(fract(x)*w,fract(P.y/h)*h),e=min(f,vec2(w,h)-f);e+=(ns(P*7.)-.5)*.02;id=hs2(vec2(i+31.,j+17.));seam=1.-smoothstep(.004,.014+px,min(e.x,e.y));
     vec3 c=mix(vec3(.62,.545,.41),vec3(.80,.74,.60),id);c=mix(c,vec3(.70,.60,.44),hs(id*91.)*.5);return c*(.84+.26*fb(P*2.3+id*50.)+.1*(ns(P*34.)-.5));}`;
  const G=c=>f3(color(c).toArray());
  const floor=std({roughness:.6,vertexColors:false},{code:TILES,color:`{vec2 P=ownP.xz;float px=max(length(vec2(dFdx(P.x),dFdy(P.x))),length(vec2(dFdx(P.y),dFdy(P.y))));int r=room();vec3 c;
     if(r<0||r==8){float s,id;c=flags(r==8?P.yx:P,r==8?.62:P.y>9.?.5:.68,px,s,id);vec3 joint=P.y<-5.&&r<0?mix(vec3(.20,.19,.11),vec3(.10,.15,.05),smoothstep(.4,.7,ns(P*2.1))):vec3(.33,.28,.2);c=mix(c,joint,s*.85);floorH=-s*.006+id*.0+fb(P*5.)*.004;gloss=.12*id;
      if(P.y>9.4&&P.y<9.62)c*=.82;}
     else{vec4 b=rb[r];float d=min(min(P.x-b.x,b.z-P.x),min(P.y-b.y,b.w-P.y))-.2;vec3 g=${G('#2f5f47')},o=${G('#b9843c')},k=${G('#ded2b0')};
      if(r==1){g=${G('#5f7f69')};o=${G('#c9b98d')};}else if(r==2){g=${G('#8a5a34')};o=${G('#c79a52')};}else if(r==3){g=${G('#22402f')};o=${G('#7a6a42')};k=${G('#9c9777')};}else if(r==4){g=${G('#a4553a')};o=${G('#c98a58')};k=${G('#d9b98c')};}else if(r>=6){g=${G('#4a3f33')};o=${G('#8a5b36')};k=${G('#a8906a')};}
      c=star(P,g,o,k,px);
      // the border: two green bands with a row of diamonds between them
      if(d<.44){float a=px*.8+.0009,x=(abs(P.x-b.x-.2)<.44||abs(b.z-.2-P.x)<.44)?P.y:P.x;c=g;c=mix(c,k,S(abs(d-.22)-.12));c=mix(c,g,S(abs(abs(d-.22)-.1)-.006));vec2 q=vec2(abs(fract(x/.2)-.5)*.2,abs(d-.22));c=mix(c,o,S((q.x+q.y)*.7071-.05));c=mix(c,g,S((q.x+q.y)*.7071-.022));c=mix(c,g*.55+k*.3+o*.15,smoothstep(.05,.13,px));}
      vec2 t=P/.2,i=floor(t),e=min(fract(t),1.-fract(t))*.2;float id=hs2(i+vec2(57.,91.)),seam=(1.-smoothstep(.0006,.0022+px,min(e.x,e.y)))*clamp(.012/px,0.,1.);
      float walk=r==0?exp(-P.x*P.x*.9):.35,wn=fb(P*1.7+5.);c*=.88+.2*id;c=mix(c,k*.78,walk*.30*smoothstep(.35,.75,wn));c*=.9+.2*fb(P*6.);
      if(id>.93)c=mix(c,vec3(.45,.4,.3),smoothstep(.62,.66,fb(P*11.))*.6);
      c=mix(c,vec3(.17,.155,.12),seam*.7);seamG=seam;floorH=-seam*.0012+(id-.5)*.0;gloss=.55+.45*walk;}
     diffuseColor.rgb=c;}`,rough:'roughnessFactor=mix(.86,.34,gloss)+.12*(ns(ownP.xz*3.)-.5);',
    normal:`{vec2 i=floor(ownP.xz/.2);vec3 tl=vec3(hs2(i+3.)-.5,0.,hs2(i+77.)-.5)*.011*step(.2,gloss);tiltG=tl.xz;normal=normalize(normal+(viewMatrix*vec4(tl,0.)).xyz);normal=bump(normal,floorH,1.);}`,
    light:`floorLight(ownP,on)`,
    mirror:`if(gloss>.4&&abs(ownP.x)<3.05&&ownP.z<9.&&ownP.z>-5.){vec3 vd=normalize(ownP-cameraPosition),rf=reflect(vd,normalize(vec3(tiltG.x,1.,tiltG.y)));float F=(.03+.55*pow(1.-max(0.,-vd.y),5.))*(1.-seamG);
      if(rf.z>.02){float t=(9.15-ownP.z)/rf.z;vec2 h=ownP.xy+rf.xy*t;float s=.02+t*.045;float m=smoothstep(-s,s,h.x+.7)*smoothstep(-s,s,gap-h.x)*smoothstep(2.75+s*3.,2.75-s*3.,h.y);reflectedLight.indirectSpecular+=F*m*vec3(3.4,3.2,2.7)*(.7+.3*gloss);}
      if(rf.z<-.02){float t=(-5.2-ownP.z)/rf.z;vec2 h=ownP.xy+rf.xy*t;float s=.03+t*.05,x=abs(abs(h.x)-.975)-.975;x=max(-(.225-abs(abs(h.x)-.975)),abs(h.x)-2.7);float m=smoothstep(s,-s,x)*smoothstep(3.+s*3.,3.-s*3.,h.y);reflectedLight.indirectSpecular+=F*m*vec3(1.1,1.35,.75);}}`});
  const fb0=floor.onBeforeCompile;floor.onBeforeCompile=s=>{fb0(s);s.fragmentShader=s.fragmentShader.replace('void main() {',`vec3 floorLight(vec3 p,vec3 n){vec2 u=(p.xz-vec2(${L.org[0].toFixed(2)},${L.org[2].toFixed(2)}))/vec2(${(L.floor.n[0]*L.floor.cell).toFixed(2)},${(L.floor.n[1]*L.floor.cell).toFixed(2)});if(p.y>.3||u.x<.001||u.y<.001||u.x>.999||u.y>.999)return lightAt(p,n);
     vec3 e=texture2D(floorT,u).rgb;if(door<.999&&abs(p.x)<3.05&&p.z>-5.05&&p.z<9.05){vec3 q=vec3(p.x,.3,p.z);vec3 g=vec3((q.x-(${L.org[0].toFixed(2)}))/${L.cell.toFixed(2)},.75,(q.z-(${L.org[2].toFixed(2)}))/${L.cell.toFixed(2)});vec3 a=cube(vol,g,vec3(${NX}.,${NY}.,${NZ}.),vec3(0.,1.,0.)),b=cube(volS,g-vec3(${I0}.,0.,${K0}.),vec3(${sx}.,${NY}.,${K1-K0}.),vec3(0.,1.,0.));if(a.x>=0.&&b.x>=0.)e*=mix(clamp(b/max(a,vec3(1e-4)),0.,1.),vec3(1.),door);}return eased(e);}
     void main() {`)};
  const stoneC=`{${FACE}float a=fb(W*3.1+gn.xz*5.),b=ns(W*31.);diffuseColor.rgb*=.80+.3*a+.1*(b-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.93,.80,.58),smoothstep(.5,.75,fb(W*.9+13.))*.6);limeH=a*.005+b*.0008;}`;
  const paintC=`{${FACE}vec2 g=an.y>.6?W:W.yx;float s=ns(vec2(g.x*2.5,g.y*70.)),q=fb(W*2.1);diffuseColor.rgb*=.80+.18*s+.2*q;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.31,.19),smoothstep(.80,.83,ns(W*vec2(9.,5.))*.55+ns(W*31.)*.45)*.6);limeH=s*.0009;}`;
  const M={lime,floor,
   stone:std({roughness:.9},{code:'float limeH=0.;',color:stoneC,normal:'normal=bump(normal,limeH,1.);'}),
   paint:std({roughness:.46},{code:'float limeH=0.;',color:paintC,normal:'normal=bump(normal,limeH,1.);'}),
   wood:std({map:pine.map,normalMap:pine.normalMap,roughness:.62}),
   linen:std({map:weave.map,normalMap:weave.normalMap,roughness:.95,side:T.DoubleSide},{through:.55}),
   cloth:std({map:weave.map,normalMap:weave.normalMap,roughness:.97,side:T.DoubleSide}),
   wool:std({map:weave.map,normalMap:weave.normalMap,roughness:1,side:T.DoubleSide},{color:`{${FACE}diffuseColor.rgb*=.78+.4*fb(W*5.)+.14*(ns(W*140.)-.5);}`}),
   iron:std({roughness:.5,metalness:.55}),
   copper:std({roughness:.3,metalness:1},{color:`{${FACE}float q=fb(W*4.+3.);diffuseColor.rgb*=.8+.35*q;}`,rough:`{vec3 a=abs(ownN);roughnessFactor=.2+.3*fb(ownP.xy*5.+ownP.z*4.);}`}),
   brass:std({roughness:.27,metalness:1}),
   clay:std({roughness:.86},{code:'float limeH=0.;',color:stoneC,normal:'normal=bump(normal,limeH,.5);'}),
   plaster:std({roughness:.8},{color:`{${FACE}diffuseColor.rgb*=.92+.12*fb(W*3.);}`}),
   leather:std({roughness:.5},{color:`{${FACE}float q=fb(W*6.),c=ns(W*60.);diffuseColor.rgb*=.66+.5*q+.12*(c-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.25,.13),smoothstep(.62,.8,fb(W*2.3+7.))*.35);}`}),
   plain:std({roughness:.75})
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
    done(parent,name){if(!count)return null;const g=new T.BufferGeometry(),f=(n,l,s)=>g.setAttribute(n,new T.Float32BufferAttribute(l,s));f('position',pos,3);f('normal',nor,3);f('uv',tex,2);f('color',col,3);g.setIndex(idx);
     const m=new T.Mesh(g,material);m.castShadow=cast;m.receiveShadow=receive;m.name=name||'';parent?.add(m);return m}};return api}
  function sheet(f,nu,nv,c='#ffffff'){const g=new T.BufferGeometry(),pos=[],uv=[],idx=[],col=[],k=color(c);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=f(i/nu,j/nv);pos.push(p[0],p[1],p[2]);uv.push(i/nu,j/nv);const s=p[3]??1;col.push(k.r*s,k.g*s,k.b*s)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;idx.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g}
  const soft=(()=>{let m;return ()=>m||=new T.MeshBasicMaterial({map:K.canvasTexture(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.5,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})})();
  function contact(root,x,z,rx,rz=rx,y=.006,yaw=0){const m=new T.Mesh(new T.PlaneGeometry(2*rx,2*rz),soft());m.rotation.set(-PI/2,0,yaw);m.position.set(x,y,z);m.renderOrder=1;root.add(m);return m}
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
  return {PAINT,TILES,K,T,V,PI,chance,color,U,M,glow,slab,box,lathe,rod,tube,batch,sheet,contact,lit,std,pine,weave,G,FACE,f3}
 }
 H.things=H.things||[];
 H.stand=(home,own)=>{const T=window.JourneyKit.T,inner=new T.Group();inner.name='the thing at '+home;for(const c of [...own.root.children])inner.add(c);own.root.add(inner);H.things.push({home,inner});return {...own,inner}}
})();
