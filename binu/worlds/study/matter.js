
(() => {
 'use strict';
 const S=window.JourneyStudy=window.JourneyStudy||{};let made;
 S.matter=()=>made||=make();
 S.object=(make,station,{footprint,focus,shot},build)=>{window.JourneyObjects=window.JourneyObjects||{};window.JourneyObjects[make]={create(){const T=window.JourneyKit.T,root=new T.Group(),inner=new T.Group();inner.name=make;root.add(inner);
   const parts=build(S.matter(),inner)||{},o={root,parts,footprint,focus,shots:{object:shot,close:{eye:[shot.eye[0]*.6,shot.eye[1]*.94,shot.eye[2]*.66],aim:shot.aim,fov:shot.fov}},step(){}};return S.stand?S.stand(station,o):o}}};
 function make(){
  const K=window.JourneyKit,{T,V,chance,color}=K,PI=Math.PI,L=S.light,P=S.plan,v=x=>({value:x});
  const bytes=s=>{const b=atob(s),n=b.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=b.charCodeAt(i);return a};
  const at=new T.DataTexture(bytes(L.atlas.sg),L.atlas.w,L.atlas.h,T.RGFormat);at.magFilter=at.minFilter=T.LinearFilter;at.needsUpdate=true;
  const g=L.grid,N=g.nx*g.ny*g.nz,six=bytes(g.six),A=new Uint8Array(N*4),B=new Uint8Array(N*4);for(let i=0;i<N;i++){A.set(six.subarray(i*8,i*8+4),i*4);B.set(six.subarray(i*8+4,i*8+8),i*4)}
  const vol=d=>{const t=new T.Data3DTexture(d,g.nx,g.ny,g.nz);t.format=T.RGBAFormat;t.magFilter=t.minFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
  const U={atlas:v(at),six0:v(vol(A)),six1:v(vol(B)),gLo:v(V(g.x0,g.y0,g.z0)),gHi:v(V(g.x1,g.y1,g.z1)),gN:v(V(g.nx,g.ny,g.nz)),
   gain:v(6.1),bend:v(1.60),skyT:v(new T.Color(.98,.97,.97)),snowT:v(new T.Color(1.36,.99,.60)),haze:v(new T.Color(1.35,1.16,.88)),thick:v(.0050),
   fireP:v(V(7.1,.75,10.25)),fireC:v(new T.Color(3.4,1.25,.32)),handP:v(V(0,-9,0)),handC:v(new T.Color(0,0,0)),time:v(0)};
  const f=x=>{const s=String(+x.toFixed(4));return /[.e]/.test(s)?s:s+'.'},H=P.HALL,R=P.ROOM;
  const VERT=`attribute vec3 tint;
   #ifdef SHELL
   attribute vec2 lm;varying vec2 vL;
   #endif
   varying vec3 wP,wN,vC,oP;varying vec2 vU;
   varying vec3 iP;
   void main(){iP=vec3(0.);vec4 p=vec4(position,1.);vec3 n=normal;oP=position;vC=tint;vU=uv;
   #ifdef SHELL
    vL=lm;
   #endif
   #ifdef USE_INSTANCING
    p=instanceMatrix*p;mat3 m=mat3(instanceMatrix);n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));iP=instanceMatrix[3].xyz;
    #ifdef USE_INSTANCING_COLOR
     vC*=instanceColor;
    #endif
   #endif
    p=modelMatrix*p;wP=p.xyz;wN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*p;}`;
  const HEAD=`precision highp sampler3D;
   uniform sampler2D atlas;uniform sampler3D six0,six1;uniform vec3 gLo,gHi,gN,skyT,snowT,haze,fireP,fireC,handP,handC;uniform float gain,bend,thick,time;
   varying vec3 wP,wN,vC,oP;varying vec2 vU;
   #ifdef SHELL
   varying vec2 vL;
   #endif
   varying vec3 iP;
   float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
   float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}
   float f2(vec2 p){return ns(p)*.64+ns(p*2.6+7.)*.36;}
   vec3 toned(float s,float w){float e=max(s+w,1e-4),k=gain*.19*pow(e/.19,bend)*(wP.z<-22.4?1.35:1.);k/=1.+max(0.,k-1.25)*.22;return k*mix(skyT,snowT,w/e);}
   vec3 house(vec3 p,vec3 n){p+=n*.16;vec3 c=(clamp((p-gLo)/(gHi-gLo),0.,1.)*(gN-1.)+.5)/gN;vec4 a=texture(six0,c),b=texture(six1,c);a*=a*2.;b.xy*=b.xy*2.;vec3 q=n*n;
    float e=q.x*(n.x>0.?a.x:a.y)+q.y*(n.y>0.?a.z:a.w)+q.z*(n.z>0.?b.x:b.y);return toned(e*(1.-b.z),e*b.z);}
   vec3 lamps(vec3 p,vec3 n){vec3 d=fireP-p;float r=dot(d,d);vec3 e=fireC*max(0.,dot(n,d)/sqrt(r+.01)*.7+.3)/(1.+r*1.3)*smoothstep(4.6,1.,sqrt(r));d=handP-p;r=dot(d,d);return e+handC*max(0.,dot(n,d)/sqrt(r+.01)*.7+.3)/(.35+r)*smoothstep(3.4,.5,sqrt(r));}
   // what a smooth thing sees along r: the row of windows, white wall, vault above, floor below. k: how rough
   vec3 seen(vec3 p,vec3 r,float k){bool in2=p.z<${f(R.z0)};float X=in2?${f(R.x+R.glass)}:${f(H.x+H.glass)},w=in2?${f(R.win.half)}:${f(H.win.half)},y1=in2?${f(R.win.top-.1)}:${f(H.win.top-.15)},c=in2?${f(R.first)}:${f(H.first)};
    float rx=abs(r.x)<1e-3?1e-3:r.x,t=((rx>0.?X:-X)-p.x)/rx;vec3 q=p+r*t;float s=.025+k*min(t,14.),d=abs(fract((q.z-c)/4.4+.5)-.5)*4.4;
    float a=smoothstep(w+s,w-s,d)*smoothstep(.9-s,.9+s,q.y)*smoothstep(y1+s,y1-s,q.y);a*=in2?smoothstep(${f(R.z1-.5)},${f(R.z1+.5)},q.z)*smoothstep(${f(R.z0+.5)},${f(R.z0-.5)},q.z):smoothstep(${f(H.z1-.5)},${f(H.z1+.5)},q.z)*smoothstep(${f(H.z0+.5)},${f(H.z0-.5)},q.z);
    a*=1.-.13*(1.-smoothstep(0.,.35,s));
    vec3 wall=mix(vec3(.26,.17,.10),vec3(.78,.68,.53),smoothstep(-.4,.45,r.y));return mix(wall,mix(vec3(1.7,1.25,.75),mix(vec3(2.3,1.85,1.25),vec3(1.5,1.75,2.0),smoothstep(2.2,4.6,q.y)),smoothstep(1.2,2.1,q.y))*(rx<0.?1.25:.75),a);}
   vec3 air(vec3 c){float d=length(wP-cameraPosition)*thick;return mix(c,haze,1.-exp(-d*d));}
   vec3 bumped(vec3 n,float h,float k){vec3 a=dFdx(wP),b=dFdy(wP);float x=dFdx(h),y=dFdy(h);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 q=sign(d)*(x*r1+y*r2);return normalize(abs(d)*n-k*q+1e-9);}`;
  const BODY={
   plaster:`vec2 q=abs(n.x)>.5?wP.zy:abs(n.y)>.6?wP.xz:wP.xy;float a=fb(q*.55),b=ns(q*2.2)*.62+ns(q*4.7+4.)*.38;c=vec3(.88,.785,.645)*(.955+.05*a+.02*b);h=b*.6;hk=.008;`,
   trim:`vec2 q=abs(n.y)>.6?wP.xz:vec2(wP.x*.8+wP.z,wP.y);float a=fb(q*2.),b=ns(q*46.);c=mix(vec3(.72,.60,.43),vec3(.58,.465,.32),a*.8)*(.93+.1*b);c*=.93+.10*smoothstep(.35,.7,ns(q*vec2(1.3,9.)));h=b*.4+a*.5;hk=.0018;F0=.015;k=.4;`,
   floor:`vec2 q=wP.xz;const float bw=.17;float ix=floor(q.x/bw),of=h1(ix+3.)*2.9,iz=floor((q.y+of)/2.9),id=h2(vec2(ix+31.,iz+57.));vec2 e=vec2(fract(q.x/bw)*bw,fract((q.y+of)/2.9)*2.9);e=min(e,vec2(bw,2.9)-e);float px=max(fwidth(q.x),fwidth(q.y));
     float j=1.-smoothstep(.0012,.003+px*.9,min(e.x,e.y)),fd=clamp(.004/px,0.,1.);float a=ns(vec2(q.x*13.+id*41.,q.y*.9+id*17.))*.6+ns(vec2(q.x*34.+id*11.,q.y*2.3))*.4,b=ns(vec2(q.x*140.,q.y*5.+id*9.));b=mix(.5,b,clamp(.006/px,0.,1.));
     c=mix(vec3(.185,.094,.040),vec3(.37,.215,.105),a*.75+.25*id)*(.76+.36*id)*(.92+.14*b);
     // the ways between the tables, worn paler by the feet
     float way=smoothstep(1.5,.3,abs(abs(q.x)-2.9)+.5*ns(q*.8))*step(wP.z,14.4);c=mix(c,vec3(dot(c,vec3(.45,.4,.15)))*vec3(1.30,.98,.68)*1.10,way*.34);c=mix(c,c*.32,j*fd*.8);
     F0=.032*(1.-j*fd);k=.13+.10*a+.05*way;sheen=.42;h=b*.25+a*.5;hk=.0010;`,
   walnut:`vec2 q=vec2(vU.x*1.1,vU.y*9.);float w=f2(q+vec2(0.,ns(q*vec2(.7,.25))*1.9)),p=ns(vec2(vU.x*22.,vU.y*340.)),r=smoothstep(.35,.75,ns(vec2(vU.x*1.6,vU.y*30.+w*5.)));c=mix(vec3(.082,.036,.014),vec3(.245,.122,.050),w*.75+r*.25)*(.78+.32*p)*vC;F0=.026;sheen=.42;k=.14+.10*w;h=w;hk=.0006;`,
   pale:`vec2 q=vec2(vU.x*1.2,vU.y*8.);float w=fb(q+vec2(0.,fb(q*vec2(.7,.25))*2.)),p=ns(vec2(vU.x*20.,vU.y*260.));c=mix(vec3(.56,.39,.225),vec3(.74,.565,.365),w)*(.88+.16*p)*vC;F0=.03;k=.22;h=p*.4+w;hk=.0008;`,
   linen:`vec2 q=vU*1.;float px=max(fwidth(q.x),fwidth(q.y)),fd=clamp(.0022/px,0.,1.);float wv=(sin(q.x*2300.)*sin(q.y*2300.)*.5+.5),sl=mix(.5,ns(vec2(q.x*7.,q.y*420.))*.5+ns(vec2(q.x*420.,q.y*7.))*.5,fd);c=vec3(.875,.858,.815)*(.955+.05*sl)*(1.-.10*wv*fd);
     // creases of a cloth that lay folded in a chest: a soft grid, and small wrinkles
     float cr=fb(q*vec2(5.,6.5)+fb(q*3.)*1.6);vec2 fo=abs(fract(q/vec2(.44,.40)+.5)-.5)*vec2(.44,.40);float line=exp(-min(fo.x,fo.y)*min(fo.x,fo.y)*9000.)*clamp(.006/px,0.,1.);h=cr*1.2+line*.34+sl*.05;hk=.011;c*=vC;`,
   leather:`float s=oP.y+.5;c=vC*(.72+.3*ns(vec2(oP.x*3.+iP.z*40.,s*9.)));c=mix(c,vec3(dot(c,vec3(.4,.5,.1))),.10)*.86;float st=h1(dot(vC,vec3(171.,293.,61.))),b1=min(min(abs(s-.12),abs(s-.88)),min(abs(s-.60),abs(s-.78)));c*=.86+.28*h2(iP.zx*7.+iP.y);if(st>.35){c=mix(c,vC*.16,step(.60,s)*step(s,.78)*step(.6,st));c=mix(c,vec3(.66,.45,.16),(1.-smoothstep(.006,.013,b1))*.75);}
     // the head of the pages is pale, and the back of a row of books is dark
     if(oN.y>.6)c=vec3(.55,.50,.41)*.8;c*=mix(.35,1.,smoothstep(-.5,.15,s*.9+.1));F0=.03;sheen=.35;k=.24;`,
   brass:`F0=.55;k=.06;c=vec3(.21,.135,.05)*vC;metal=vec3(1.,.74,.36);`,
   iron:`F0=.045;k=.22;c=vec3(.022,.0215,.021)*vC;h=ns(vU*90.);hk=.0006;`,
   paper:`c=vec3(.87,.82,.71)*vC*(.97+.04*ns(vU*60.));h=ns(vU*6.);hk=.003;`,
   page:`c=vec3(.88,.86,.80);{vec2 q=vU;float ln=floor(q.y*30.),y=fract(q.y*30.);float a=step(.05,q.x)*step(q.x,.95)*step(.045,q.y)*step(q.y,.95);float x=q.x*13.+h1(ln)*9.;float wd=floor(x),u=fract(x);float w=.55+.35*h2(vec2(wd,ln));float px=fwidth(q.y*30.);
     float bar=a*smoothstep(.28-px,.28+px,y)*smoothstep(.70+px,.70-px,y)*step(u,w)*step(.05,h2(vec2(ln,3.)));c=mix(c,vec3(.10,.095,.10),bar*.82);}`,
   opal:`c=vec3(0.);float fc=max(0.,dot(n,normalize(cameraPosition-wP)));glow=vC*(.55+.75*fc*fc)*(.86+.5*max(0.,-n.y));`,
   daf:`c=vec3(.86,.79,.63)*vC*(.95+.07*ns(vU*7.));{vec2 q=vU;float g=0.,r=26.;vec4 z=vec4(.31,.24,.69,.74);
     if(q.x<.29&&q.x>.06){z=vec4(.06,.07,.285,.93);r=46.;}else if(q.x>.71){z=vec4(.715,.07,.94,.93);r=46.;}else if(q.y>.76){z=vec4(.31,.77,.69,.93);r=46.;}else if(q.y<.21){z=vec4(.31,.07,.69,.21);r=46.;}
     vec2 i2=step(z.xy,q)*step(q,z.zw);float y=q.y*r,l=floor(y),f=fract(y),px=fwidth(y),wd=step(.13,fract(q.x*(r>40.?19.:12.)+h1(l+vC.g*9.)*7.))*step(.06,h1(l*3.1+z.x*50.));g=i2.x*i2.y*mix(smoothstep(.26-px,.26+px,f)*smoothstep(.72+px,.72-px,f)*wd,.40,smoothstep(.3,.8,px));
     float dk=r>40.?.42:.62;vec2 w0=step(vec2(.43,.665),q)*step(q,vec2(.57,.735));g=max(g*dk,w0.x*w0.y*.55);c=mix(c,vec3(.17,.14,.11),g);}`,
   tome:`{vec3 a=abs(oP);float cov=step(.40,a.y),sp=step(.485,oP.x);c=mix(vec3(.66,.57,.41)*(.80+.25*ns(vec2(oP.y*60.+iP.x*9.,3.))),vC*.86,max(cov,sp));c*=.9+.2*ns(oP.xz*5.+iP.xz*3.);F0=.025;k=.3;sheen=.3;}`,
   glaze:`float a=ns(wP.zy*3.)*.5+ns(wP.xy*3.)*.5;c=vec3(.80,.74,.62)*vC*(.94+.1*a);F0=.05;k=.018;h=fb(wP.zy*5.+wP.x*5.);hk=.006;`,
   plain:`c=vC;F0=.03;k=.3;`,
   hemp:`c=vec3(.60,.47,.30)*vC*(.75+.4*ns(vec2(vU.x*260.+vU.y*90.,vU.y*20.)));`,
   glow:`c=vec3(0.);glow=vC;`
  };
  const std={};
  function matter(kind,{shell=false,side=T.FrontSide,outside=false,through=0,name=''}={}){
   const key=[kind,shell,side,outside,through].join();if(std[key])return std[key];
   const m=new T.ShaderMaterial({uniforms:U,side,vertexShader:(shell?'#define SHELL\n':'')+VERT,
    fragmentShader:(shell?'#define SHELL\n':'')+HEAD+(kind==='leather'?'\n#define oN normalize(cross(dFdx(oP),dFdy(oP)))\n':'')+`
     void main(){vec3 n=normalize(wN);${side===T.DoubleSide?'if(!gl_FrontFacing)n=-n;':''}vec3 g0=n,c=vec3(.8),metal=vec3(1.),glow=vec3(0.);float F0=0.,k=.3,h=0.,hk=0.,sheen=1.;
     ${BODY[kind]}
     if(hk>0.)n=bumped(n,h,hk);
     ${outside?'vec3 E=mix(snowT*2.0,skyT*3.0,n.y*.5+.5)*(.86+.14*n.y);':shell?`vec2 q9=texture(atlas,vL).rg;q9*=q9*2.;vec3 E=toned(q9.x,q9.y);E*=1.+1.1*dot(n-g0,vec3(.35,-.25,.5));`:'vec3 E=house(wP,n);'}
     ${outside?'':'E+=lamps(wP,n);'}${through?`E+=${f(through)}*house(wP-n*.3,-n);`:''}
     ${/^(daf|page|paper|tome|opal)$/.test(kind)?'E=min(E,vec3(1.9,1.62,1.24));':''}   // a page in the sun must not burn over the lower edge of a sheet
     vec3 o=c*E;
     if(F0>0.){vec3 e=normalize(wP-cameraPosition),r=reflect(e,n);float q=pow(1.-clamp(dot(-e,n),0.,1.),5.),F=F0+(1.-F0)*q*max(0.,1.-k*1.7)*sheen;o=o*(1.-F)+metal*F*seen(wP,r,k)*${shell?'(.35+.65*clamp(E.g/1.5,0.,1.))':'clamp(.2+E.g*.7,0.,1.)'};}
     gl_FragColor=vec4(max(air(o+glow),0.),1.);}`});
   m.name='study '+kind;return std[key]=m}
  const slabs=new Map();
  function slab(w,h,d,r=.006,worn=1.18){const key=[w,h,d,r,worn].join();if(slabs.has(key))return slabs.get(key);r=Math.min(r,w/2.02,h/2.02,d/2.02);
   const G=new T.BoxGeometry(1,1,1,3,3,3),p=G.attributes.position,n=G.attributes.normal,c=new Float32Array(p.count*3),Q=[w/2,h/2,d/2];
   for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],o=q.map((x,k)=>Math.abs(x)>.49?Math.sign(x)*Q[k]:Math.sign(x)*(Q[k]-r)),ends=q.filter(x=>Math.abs(x)>.49).length;
    if(ends>1){const a=o.map((x,k)=>K.clamp(x,-Q[k]+r,Q[k]-r)),u=o.map((x,k)=>x-a[k]),l=Math.hypot(...u);p.setXYZ(i,...a.map((x,k)=>x+u[k]/l*r));n.setXYZ(i,...u.map(x=>x/l))}else p.setXYZ(i,...o);
    const e=ends>1?worn:1;c.set([e,e,e],i*3)}
   G.setAttribute('color',new T.BufferAttribute(c,3));slabs.set(key,G);return G}
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d),lathe=(list,n=24)=>new T.LatheGeometry(list.map(([x,y])=>new T.Vector2(Math.max(x,.0001),y)),n),rod=(r,h,n=10,r2=r)=>new T.CylinderGeometry(r2,r,h,n);
  const tube=(pts,r,n=24,m=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'),n,r,m,false);
  function skin(fn,na,nb,{ao,uv}={}){const p=[],c=[],u=[],ix=[];for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){const a=i/na,b=j/nb;p.push(...fn(a,b));const k=ao?ao(a,b):1;c.push(k,k,k);u.push(...(uv?uv(a,b):[a,b]))}
   for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const q=j*(na+1)+i;ix.push(q,q+1,q+na+1,q+1,q+na+2,q+na+1)}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(ix);G.computeVertexNormals();return G}
  function batch(seed=1){const pos=[],nor=[],tex=[],col=[],lm=[],idx=[],r=chance(seed*131+7),o=new T.Object3D(),n3=new T.Matrix3(),a=V(),b=V();let count=0,any=false;
   const api={add(geo,{at=[0,0,0],turn=[0,0,0],q=null,scale=1,color:c='#ffffff',grain,tone=.12,own=false,light=null}={}){
     o.position.set(...at);if(q)o.quaternion.copy(q);else o.rotation.set(...turn);Array.isArray(scale)?o.scale.set(...scale):o.scale.setScalar(scale);o.updateMatrix();n3.getNormalMatrix(o.matrix);
     const G=geo,X=G.attributes.position,Y=G.attributes.normal,C=G.attributes.color,W=G.attributes.uv,tint=color(c).multiplyScalar(1-tone/2+r()*tone),ou=r()*7,ov=r()*7,sc=Array.isArray(scale)?scale:[scale,scale,scale];
     if(grain===undefined){G.boundingBox||G.computeBoundingBox();const s=G.boundingBox.getSize(V()).toArray().map((x,k)=>x*sc[k]);grain=s.indexOf(Math.max(...s))}
     for(let i=0;i<X.count;i++){a.fromBufferAttribute(X,i);b.fromBufferAttribute(Y,i);
      if(own&&W)tex.push(W.getX(i),W.getY(i));else{const e=[a.x*sc[0],a.y*sc[1],a.z*sc[2]],m=[Math.abs(b.x),Math.abs(b.y),Math.abs(b.z)],k=m[0]>m[1]&&m[0]>m[2]?0:m[1]>m[2]?1:2,g=grain===k?(k+1)%3:grain,h=3-k-g;tex.push(e[g]+ou,e[h]+e[k]*.37+ov)}
      a.applyMatrix4(o.matrix);b.applyMatrix3(n3).normalize();pos.push(a.x,a.y,a.z);nor.push(b.x,b.y,b.z);C?col.push(tint.r*C.getX(i),tint.g*C.getY(i),tint.b*C.getZ(i)):col.push(tint.r,tint.g,tint.b);
      if(light){any=true;lm.push(...light(a,b))}else lm.push(0,0)}
     const I=G.index;if(I)for(let i=0;i<I.count;i++)idx.push(I.getX(i)+count);else for(let i=0;i<X.count;i++)idx.push(i+count);count+=X.count;return api},
    geo(){const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('uv',new T.Float32BufferAttribute(tex,2));G.setAttribute('tint',new T.Float32BufferAttribute(col,3));if(any)G.setAttribute('lm',new T.Float32BufferAttribute(lm,2));G.setIndex(idx);return G},
    done(root,material,name=''){if(!count)return null;const m=new T.Mesh(api.geo(),material);m.name=name;root.add(m);return m}};return api}
  function copies(root,geo,material,n,name=''){const m=new T.InstancedMesh(geo,material,n);m.name=name;m.frustumCulled=false;const o=new T.Object3D();
   m.put=(i,at,yaw=0,scale=1,tilt=0)=>{o.position.set(...at);o.rotation.set(0,yaw,tilt,'YXZ');Array.isArray(scale)?o.scale.set(...scale):o.scale.setScalar(scale);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.instanceMatrix.needsUpdate=true};
   root.add(m);return m}
  const lmOf=(name,fn)=>{const [x,y,w,h,uL,vL]=L.atlas.patches[name];return p=>{const [a,b]=fn(p);return [(x+K.clamp(a/uL)*w)/L.atlas.w,(y+K.clamp(b/vL)*h)/L.atlas.h]}};
  return {K,T,V,PI,chance,color,U,matter,slab,box,lathe,rod,tube,skin,batch,copies,lmOf}
 }
})();
