
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};let made;
 L.matter=()=>made||=make();
 function make(){
  const K=window.JourneyKit,{T,V,chance,color}=K,PI=Math.PI,{mix,clamp}=K,v=x=>({value:x});
  const SUN=V(-.62,.42,-.66).normalize();
  const N=256;
  function octaves(size,seed,start,n,gain=.55){const o=new Float32Array(size*size),ix=new Int32Array(size),fx=new Float32Array(size);let a=1,s=0;
   for(let k=0;k<n;k++){const p=start<<k,r=chance(seed+k*7),g=new Float32Array((p+1)*(p+1));for(let j=0;j<=p;j++)for(let i=0;i<=p;i++)g[j*(p+1)+i]=i===p?g[j*(p+1)]:j===p?g[i]:r();
    for(let x=0;x<size;x++){const q=x/size*p,i=q|0,t=q-i;ix[x]=i;fx[x]=t*t*(3-2*t)}
    for(let y=0;y<size;y++){const j=ix[y]*(p+1),t=fx[y],w=y*size;for(let x=0;x<size;x++){const i=j+ix[x],u=fx[x],q=g[i]+(g[i+1]-g[i])*u,z=g[i+p+1]+(g[i+p+2]-g[i+p+1])*u;o[w+x]+=(q+(z-q)*t)*a}}s+=a;a*=gain}
   for(let i=0;i<o.length;i++)o[i]/=s;return o}
  const layers=(seed,start,n,gain)=>{const S=256,f=octaves(S,seed,start,n,gain);return (x,y)=>{x=(x-Math.floor(x))*S;y=(y-Math.floor(y))*S;const i=x|0,j=y|0,a=x-i,b=y-j,k=(i+1)&255,l=((j+1)&255)*S,m=(j&255)*S,h=i&255;return (f[m+h]*(1-a)+f[m+k]*a)*(1-b)+(f[l+h]*(1-a)+f[l+k]*a)*b}};
  function texture(size,data,opt={}){const t=new T.DataTexture(data,size,size,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=opt.aniso??4;t.needsUpdate=true;return t}
  function relief(size,h,power,b,a){const o=new Uint8Array(size*size*4),q=(x,y)=>h[((y+size)%size)*size+(x+size)%size];
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x),nx=(q(x-1,y)-q(x+1,y))*power,ny=(q(x,y-1)-q(x,y+1))*power,l=1/Math.hypot(nx,ny,1);o[i*4]=(nx*l*.5+.5)*255;o[i*4+1]=(ny*l*.5+.5)*255;o[i*4+2]=clamp(b[i])*255;o[i*4+3]=clamp(a?a[i]:1)*255}return texture(size,o,{aniso:8})}
  const n1=octaves(N,11,4,6),n2=octaves(N,31,6,5,.6),n3=octaves(N,53,16,4,.6),n4=octaves(N,71,5,5,.5).map(q=>1-Math.abs(q*2-1)*1.9);
  const spread=a=>{let lo=9,hi=-9;for(const q of a){lo=Math.min(lo,q);hi=Math.max(hi,q)}return a.map(q=>(q-lo)/(hi-lo))};
  const grains=[n1,n2,n3,n4].map(spread),mist=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)for(let k=0;k<4;k++)mist[i*4+k]=grains[k][i]*255;
  const noise=texture(N,mist,{aniso:2});
  const RS=512,rockH=(()=>{const a=octaves(RS,5,5,6,.56),c=octaves(RS,97,4,3,.5),r=chance(8),C=7,pt=Array.from({length:C*C},()=>[r(),r(),r()]),o=new Float32Array(RS*RS);
   for(let y=0;y<RS;y++)for(let x=0;x<RS;x++){const i=y*RS+x,w=(c[i]-.5)*.22,u=x/RS*C+w,v=y/RS*C-w,I=Math.floor(u),J=Math.floor(v);let d1=9,d2=9,h=0;for(let n=-1;n<2;n++)for(let k=-1;k<2;k++){const p=pt[((J+n+C)%C)*C+(I+k+C)%C],dx=I+k+p[0]-u,dy=J+n+p[1]-v,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;h=p[2]}else if(d<d2)d2=d}
    let q=(d2-d1)/.05;q=q>1?1:q;const e=Math.min(1,Math.max(0,(c[(i*7+91)%c.length]-.46)*9));o[i]=a[i]*.74+h*.2-(1-q)*.1*e}return o})();
  const rock=relief(RS,rockH,7,spread(rockH),octaves(RS,61,24,3));
  const AS=512,course=(()=>{const r=chance(19),rows=[];for(let i=0;i<12;i++){const c=[];let x=0;while(x<1){const w=.09+r()*.09;c.push([x,r()]);x+=w}if(1-c.at(-1)[0]<.06)c.pop();rows.push({off:r(),c})}return rows})();
  const joint=new Float32Array(AS*AS),tone=new Float32Array(AS*AS);{const f=octaves(AS,41,20,4,.6),w=octaves(AS,43,10,3,.6);for(let y=0;y<AS;y++)for(let x=0;x<AS;x++){const u=(x+.5)/AS,q=(y+.5)/AS+(w[y*AS+x]-.5)*.006,row=Math.floor(((q*12)%12+12)%12),fy=q*12-Math.floor(q*12),R=course[row],p=(u+R.off+(w[x*AS+y]-.5)*.006+1)%1;let k=0;while(k+1<R.c.length&&R.c[k+1][0]<=p)k++;const a=R.c[k][0],b=k+1<R.c.length?R.c[k+1][0]:1,e=Math.min(p-a,b-p),g=Math.min(fy,1-fy)/12,m=Math.min(e,g),i=y*AS+x;joint[i]=clamp((m-.0004)/.0046);tone[i]=R.c[k][1]*.75+f[i]*.25;joint[i]*=.72+.28*f[i]}}
  const stone=relief(AS,joint,3.2,joint,tone);
  const WS=256,woodH=(()=>{const f=octaves(WS,23,3,5,.62),g=octaves(WS,29,2,4,.6),o=new Float32Array(WS*WS);for(let y=0;y<WS;y++)for(let x=0;x<WS;x++){const i=y*WS+x;o[i]=(Math.sin(y/WS*2*PI*34+f[i]*15+g[i]*6)*.5+.5)*.45+g[((y*8)%WS)*WS+x]*.55}return o})(),wood=relief(WS,woodH,2.4,spread(woodH),octaves(WS,83,8,4));
  const CS=128,weaveH=Float32Array.from({length:CS*CS},(_,i)=>{const x=(i%CS)/CS*32,y=(i/CS|0)/CS*32;return .5+.25*(((x|0)+(y|0))%2?Math.abs(Math.sin(x*2*PI)):Math.abs(Math.sin(y*2*PI)))}),weave=relief(CS,weaveH,2,weaveH,octaves(CS,87,6,4));
  const grit=(()=>{const a=octaves(256,103,6,5,.72),b=octaves(256,109,40,2,.7),h=a.map((q,i)=>q*.7+(b[i]<.36?b[i]:.36)*.9);return relief(256,h,3.4,spread(h),b)})();
  const U={gritT:v(grit),noise:v(noise),rockT:v(rock),stoneT:v(stone),woodT:v(wood),weaveT:v(weave),time:v(0),sunW:v(SUN),
   zenith:v(color('#4b5a57')),cloudD:v(color('#3d4a48')),cloudL:v(color('#8b9b95')),strip:v(color('#f0f3e2').multiplyScalar(1.25)),hazeC:v(color('#93a49d')),bright:v(1),calm:v(1)};
  const SKY=`uniform sampler2D noise;uniform vec3 sunW,zenith,cloudD,cloudL,strip,hazeC;uniform float time,bright;
   vec3 airOf(vec3 d){float y=max(d.y,0.),az=dot(normalize(d.xz+1e-5),normalize(sunW.xz)),near=smoothstep(-.7,1.,az);
    vec3 c=mix(cloudL,zenith,smoothstep(.03,.55,y));c=mix(c,strip,smoothstep(.155,.015,y)*(.28+.72*near*near));c+=strip*.22*exp(-y*5.)*pow(max(0.,az),3.);return c*bright;}
   vec3 skyOf(vec3 d){vec3 c=airOf(d);float y=d.y;if(y<-.02)return mix(c,hazeC*bright,1.);
    vec2 q=d.xz/(y+.16);q=mat2(.86,.5,-.5,.86)*q;vec2 w=(texture2D(noise,q*.021+time*.0002).rg-.5);
    float a=texture2D(noise,q*vec2(.034,.055)+w*.16+time*.0004).r,b=texture2D(noise,q*vec2(.105,.16)+w*.3+.37).g,e=texture2D(noise,q*.4+w*.5).b;
    float m=a*.58+b*.29+e*.13,body=smoothstep(.36,.66,m),under=smoothstep(.40,.8,texture2D(noise,q*vec2(.034,.055)+w*.16+vec2(.014,.02)+time*.0004).r*.58+b*.29+e*.13);
    float up=smoothstep(.035,.17,y),az=dot(normalize(d.xz+1e-5),normalize(sunW.xz)),near=smoothstep(-.6,1.,az);
    vec3 dark=mix(cloudD,zenith,.35*e),lit=mix(cloudL,strip,.5*near*smoothstep(.6,.05,y));
    vec3 cl=mix(lit,dark,clamp(body*.85+under*.35,0.,1.));cl*=.9+.2*e;c=mix(c,cl*bright,up*.92);
    // rain far out: slanted curtains from the clouds down to the sea
    if(y>.27)return c;float r=atan(d.x,-d.z);float cur=textureLod(noise,vec2(r*.62+y*.55,.31),0.).r*.65+textureLod(noise,vec2(r*2.6+y*2.1,.77),0.).g*.35,st=textureLod(noise,vec2(r*9.+y*6.,y*.35),0.).b;
    float rain=smoothstep(.47,.74,cur+.1*(st-.5))*smoothstep(.26,.09,y)*(1.-.55*near);c=mix(c,mix(cloudD,hazeC,.45)*bright,rain*.62);
    return mix(c,hazeC*bright,smoothstep(.022,-.004,y)*.55);}`;
  const VERT=['#include <common>\nvarying vec3 ownP,ownN;varying vec2 vBake;varying float vKind;attribute vec2 bake;attribute float kind;',`#include <project_vertex>
   {vec4 o=vec4(transformed,1.);vec3 n=objectNormal;
   #ifdef USE_INSTANCING
    o=instanceMatrix*o;n=mat3(instanceMatrix)*n;
   #endif
   ownP=(modelMatrix*o).xyz;ownN=normalize(mat3(modelMatrix)*n);vBake=bake;vKind=kind;/*LOOK*/}`];
  const HEAD=`varying vec3 ownP,ownN;varying vec2 vBake;varying float vKind;uniform sampler2D noise,rockT,stoneT,woodT,weaveT,gritT;uniform float time;vec3 bumpN;float wetF;
   vec3 toView(vec3 n){return normalize((viewMatrix*vec4(n,0.)).xyz);}
   // one picture laid on from three sides: normal of the relief (world) and the two free channels
   vec4 tri(sampler2D t,vec3 p,vec3 n,float s,float power,out vec3 b){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec4 x=texture2D(t,p.zy*s),y=texture2D(t,p.xz*s+.37),z=texture2D(t,p.xy*s+.71);
    vec2 a=(x.rg*2.-1.)*power,c=(y.rg*2.-1.)*power,d=(z.rg*2.-1.)*power;b=normalize(n+vec3(0.,a.y,a.x)*w.x+vec3(c.x,0.,c.y)*w.y+vec3(d.x,d.y,0.)*w.z);return x*w.x+y*w.y+z*w.z;}
   // the same from the one side it faces: for walls and floors, which have no round corners
   vec4 face(sampler2D t,vec3 p,vec3 n,float s,float power,out vec3 b){vec3 a=abs(n);vec4 q;vec2 r;if(a.y>.6){q=texture2D(t,p.xz*s);r=(q.rg*2.-1.)*power;b=normalize(n+vec3(r.x,0.,r.y));}else if(a.x>a.z){q=texture2D(t,p.zy*s);r=(q.rg*2.-1.)*power;b=normalize(n+vec3(0.,r.y,r.x));}else{q=texture2D(t,p.xy*s);r=(q.rg*2.-1.)*power;b=normalize(n+vec3(r.x,r.y,0.));}return q;}`;
  const DIR=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n directLight.color*=vBake.y;\n#else\n directLight.color*=vBake.x;\n#endif');
  function own(m,code,{inst=''}={}){
   m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',VERT[0]+(inst?'attribute vec4 look;varying vec4 vLook;':'')).replace('#include <project_vertex>',VERT[1].replace('/*LOOK*/',inst?'vLook=look;'+inst:''));
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD+(inst?'varying vec4 vLook;':'')).replace('#include <lights_fragment_begin>',DIR)
     .replace('#include <color_fragment>','#include <color_fragment>\n bumpN=normalize(ownN)*(gl_FrontFacing?1.:-1.);wetF=0.;float ruf=roughness;\n'+code)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(ruf,.06,1.);')
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.22));')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=toView(bumpN);')
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.indirectDiffuse*=vBake.x;reflectedLight.indirectSpecular*=vBake.x*vBake.x;')};
   const key='lh'+code.length+code.slice(0,60)+inst.length;m.customProgramCacheKey=()=>key;return m}
  const std=(o,code,q)=>own(new T.MeshStandardMaterial({vertexColors:true,...o}),code,q);
  const ROCK=`{vec3 b;vec4 q=tri(rockT,ownP,bumpN,.21,1.15,b);vec3 f;vec4 e=face(rockT,ownP+3.7,normalize(ownN),.83,.7,f);float h=q.b*.7+e.b*.3,g=texture2D(noise,ownP.xz*.043+ownP.y*.02).r,up=smoothstep(.35,.9,bumpN.y);
   vec3 c=mix(vec3(.034,.041,.041),vec3(.135,.149,.142),h*h*1.25);c*=.72+.6*g;c=mix(c,vec3(.19,.205,.15),up*smoothstep(.52,.75,e.a*.5+g*.55)*.55*smoothstep(2.2,4.,ownP.y));
   c*=1.+.5*smoothstep(.02,.3,abs(fwidth(ownN.x))+abs(fwidth(ownN.y))+abs(fwidth(ownN.z)));float sea=smoothstep(2.4+g*1.2,.7+g*.6,ownP.y);c=mix(c,vec3(.016,.021,.019)+vec3(.012,.02,.01)*e.b,sea*.85);bumpN=normalize(b+f*.55);
   float w=max(sea,up*smoothstep(.62,.38,h)*.9);ruf=mix(.82,.24,w);diffuseColor.rgb*=c*mix(1.,.66,w)*(.55+.45*smoothstep(.12,.5,h));}`;
  const STONE=(tint,scale=.166,wet='.55',green='.6')=>`{vec3 b;vec4 q=face(stoneT,ownP,bumpN,${scale},.8,b);vec3 f;vec4 e=face(gritT,ownP,bumpN,.9,.5,f);float g=texture2D(noise,ownP.xz*.06+ownP.y*vec2(.05,.11)).r,g2=texture2D(noise,(ownP.xz+ownP.y)*.23).g;
   vec3 c=${tint}*(.5+.9*q.a)*(.66+.62*e.b);c=mix(c,c*vec3(.7,.86,.66),smoothstep(.5,.8,g2)*${green});c*=mix(.46,1.,smoothstep(.02,.55,q.b));bumpN=normalize(b+f*.7);
   float up=smoothstep(.6,.95,ownN.y),low=smoothstep(2.1,.4,ownP.y-g*.6);c=mix(c,vec3(.02,.028,.022),low*(1.-up)*.8);
   float pool=up*smoothstep(${wet},${wet}+.12,g*.62+g2*.3+(1.-q.b)*.16)*smoothstep(.2,.45,vBake.x);ruf=mix(.74-.2*up,.13,pool);ruf=mix(ruf,.28,low*(1.-up));c*=mix(1.,.5,pool);bumpN=normalize(mix(bumpN,ownN,pool*.93));diffuseColor.rgb*=c;}`;
  const M={
   rock:std({roughness:.8},ROCK),
   ground:std({roughness:.9},''),
   stone:std({roughness:.8},STONE('vec3(.29,.30,.275)')),
   blocks:std({roughness:.8},`{vec3 f,b;vec4 e=face(gritT,ownP+vLook.w*9.,bumpN,.62,.6,f);float g=texture2D(noise,ownP.xz*.09+vLook.w).r;vec3 c=vec3(.27,.283,.262)*(.6+.55*vLook.z)*(.6+.62*e.b);float low=smoothstep(1.35,.2,ownP.y-g*.5),up=smoothstep(.6,.95,ownN.y);
    c=mix(c,vec3(.02,.029,.021),low*.88);float pool=up*smoothstep(.52,.66,g*.7+(1.-e.b)*.34);bumpN=normalize(mix(f,ownN,pool*.85));ruf=mix(mix(.72,.26,low),.08,pool);c*=mix(1.,.52,pool);diffuseColor.rgb*=c;}`,{inst:' '}),
   columns:std({roughness:.8},' '+ROCK,{inst:'vBake*=mix(look.x,1.,smoothstep(look.y,look.z,o.y));'}),
   slate:std({roughness:.5},`{vec3 b;vec4 q=face(stoneT,ownP.xzy,bumpN,.33,.7,b);float g=texture2D(noise,ownP.xz*.2).g;diffuseColor.rgb*=vec3(.055,.065,.068)*(.6+.8*q.a)*mix(.5,1.,q.b);bumpN=normalize(b);ruf=.3+.22*g;}`),
   paint:std({roughness:.45},`{float a=texture2D(noise,vec2(ownP.x+ownP.z,ownP.y*.22)*.5).b,g=texture2D(noise,ownP.xy*.31+ownP.z*.27).r;diffuseColor.rgb*=(.86+.2*g);float r=smoothstep(.68,.86,a*.7+g*.38);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.062,.03),r*.5);ruf=.34+.3*g+.2*r;}`),
   iron:std({roughness:.42,metalness:.3},`{vec3 b;vec4 q=face(rockT,ownP,bumpN,1.7,.3,b);float g=texture2D(noise,ownP.xy*.6+ownP.z*.5).r;diffuseColor.rgb*=.7+.6*q.b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.042,.022),smoothstep(.5,.75,g*.6+q.a*.4)*.55);bumpN=b;ruf=.3+.35*q.b;}`),
   wood:std({roughness:.6},`{WOODUV}`),
   brass:std({roughness:.3,metalness:.85},`{float g=texture2D(noise,ownP.xy*1.3+ownP.z).g,h=texture2D(noise,ownP.yz*4.1+ownP.x*3.).r;float p=smoothstep(.5,.72,g*.6+h*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.19,.15),p*.55);ruf=.2+.38*p+.12*h;}`),
   canvas:std({roughness:.92,side:T.DoubleSide},`{vec3 b;vec4 q=tri(weaveT,ownP,bumpN,1.9,.45,b);float g=texture2D(noise,ownP.xz*.5+ownP.y*.4).r;diffuseColor.rgb*=(.72+.4*q.b)*(.74+.45*g);bumpN=b;ruf=.62+.3*g;}`),
   rope:std({roughness:.88},`{float s=sin(vKind*6.2832);diffuseColor.rgb*=.52+.5*smoothstep(-.7,.7,s);bumpN=normalize(bumpN+vec3(.3,.45,.3)*cos(vKind*6.2832)*.6);}`),
   paper:std({roughness:.9,side:T.DoubleSide},`{float g=texture2D(noise,ownP.xz*1.7+ownP.y).g;diffuseColor.rgb*=.9+.14*g;ruf=.85;}`),
   plain:std({roughness:.6},'{}'),
   dry:std({roughness:.85},STONE('vec3(.66,.63,.55)',.36,'2.','.08'))
  };
  M.wood=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),`{vec3 n=abs(bumpN);vec4 q=texture2D(woodT,vWood);vec2 r=(q.rg*2.-1.)*.36;vec3 t=n.y>.7?vec3(1.,0.,0.):vec3(0.,1.,0.);t=normalize(t-bumpN*dot(t,bumpN));bumpN=normalize(bumpN+t*r.y+cross(bumpN,t)*r.x);float g=texture2D(noise,vWood*.31+.2).r;diffuseColor.rgb*=(.70+.42*q.b)*(.78+.4*g);ruf=.36+.4*q.b;}`);
  {const before=M.wood.onBeforeCompile;M.wood.onBeforeCompile=s=>{before(s);s.vertexShader=s.vertexShader.replace('attribute float kind;','attribute float kind;attribute vec2 along;varying vec2 vWood;').replace('vKind=kind;','vKind=kind;vWood=along;');s.fragmentShader=s.fragmentShader.replace('varying float vKind;','varying float vKind;varying vec2 vWood;')};M.wood.customProgramCacheKey=()=>'lhwood'}
  const glow=(c,power=1)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(power)});
  const G={x0:-44,z0:-40,step:.4,w:280,h:200,a:null},g=(x,z)=>{const u=(x-G.x0)/G.step,w=(z-G.z0)/G.step,i=clamp(u|0,0,G.w-2),j=clamp(w|0,0,G.h-2),a=clamp(u-i),b=clamp(w-j),k=j*G.w+i,A=G.a;return (A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+G.w]*(1-a)+A[k+G.w+1]*a)*b};
  function heights(fn,boxes){G.a=new Float32Array(G.w*G.h);for(let j=0;j<G.h;j++)for(let i=0;i<G.w;i++){const x=G.x0+i*G.step,z=G.z0+j*G.step;let y=Math.max(0,fn(x,z));for(const b of boxes){if(b.r?Math.hypot(x-b.x,z-b.z)<b.r:x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)y=Math.max(y,b.y)}G.a[j*G.w+i]=y}}
  const DIRS=Array.from({length:10},(_,i)=>[Math.cos(i/10*2*PI+.2),Math.sin(i/10*2*PI+.2)]),FAR=[.45,1,2,3.8,7],SR=[.6,1.2,2.1,3.4,5.2,8,12,17];
  function bakeAt(x,y,z,nx,ny,nz){if(!G.a)return [1,1];x+=nx*.12;z+=nz*.12;y+=ny*.06+.03;let s=0,all=0;
   for(const [dx,dz] of DIRS){const w=Math.max(0,.55*ny+.62*(dx*nx+dz*nz)+.12);if(!w)continue;let t=0;for(const d of FAR){const h=(g(x+dx*d,z+dz*d)-y)/d;if(h>t)t=h}const sin=t/Math.sqrt(1+t*t);s+=w*(1-sin)*(1-sin*.4);all+=w}
   let sky=all?s/all:.25;sky*=.55+.45*Math.max(0,.5+.5*ny+.35*(1-Math.abs(ny)));sky=clamp(sky,.17,1);
   let sh=1;const l=Math.hypot(SUN.x,SUN.z),ux=SUN.x/l,uz=SUN.z/l,k=SUN.y/l;for(const d of SR){const c=(y+k*d-g(x+ux*d,z+uz*d))/d;sh=Math.min(sh,clamp(.5+c*2.4))}
   return [sky,sh]}
  const up=V(0,1,0),slabs=new Map();
  function slab(w,h,d,r=.006,worn=1.2){const key=[w,h,d,r,worn].join();if(slabs.has(key))return slabs.get(key);r=Math.min(r,w/2.02,h/2.02,d/2.02);
   const q=new T.BoxGeometry(1,1,1,3,3,3),p=q.attributes.position,n=q.attributes.normal,c=new Float32Array(p.count*3),H=[w/2,h/2,d/2];
   for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],o=a.map((x,k)=>Math.abs(x)>.49?Math.sign(x)*H[k]:Math.sign(x)*(H[k]-r)),ends=a.filter(x=>Math.abs(x)>.49).length;
    if(ends>1){const b=o.map((x,k)=>clamp(x,-H[k]+r,H[k]-r)),u=o.map((x,k)=>x-b[k]),l=Math.hypot(...u);p.setXYZ(i,...b.map((x,k)=>x+u[k]/l*r));n.setXYZ(i,...u.map(x=>x/l))}else p.setXYZ(i,...o);
    const e=ends>1?worn:1;c.set([e,e,e*.98],i*3)}
   q.setAttribute('color',new T.BufferAttribute(c,3));slabs.set(key,q);return q}
  const wall=(w,h,d,s=.9)=>new T.BoxGeometry(w,h,d,Math.max(1,Math.round(w/s)),Math.max(1,Math.round(h/s)),Math.max(1,Math.round(d/s)));
  const lathe=(list,n=28,a=0,b=2*PI)=>new T.LatheGeometry(list.map(([x,y])=>new T.Vector2(Math.max(x,.0001),y)),n,a,b);
  const rod=(r,h,n=10,r2=r)=>new T.CylinderGeometry(r2,r,h,n);
  const tube=(pts,r,n=24,m=8,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),n,r,m,closed);
  function rope(pts,r,n=40,closed=false){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'centripetal'),q=new T.TubeGeometry(c,n,r,7,closed),l=c.getLength(),u=q.attributes.uv,k=new Float32Array(u.count);for(let i=0;i<u.count;i++)k[i]=u.getX(i)*l/(r*3.4)+u.getY(i)*3;q.setAttribute('kind',new T.BufferAttribute(k,1));return q}
  function sheet(f,nu,nv,c='#ffffff'){const q=new T.BufferGeometry(),pos=[],uv=[],idx=[],col=[],k=color(c);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=f(i/nu,j/nv);pos.push(p[0],p[1],p[2]);uv.push(i/nu,j/nv);const s=p[3]??1;col.push(k.r*s,k.g*s,k.b*s)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;idx.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setAttribute('color',new T.Float32BufferAttribute(col,3));q.setIndex(idx);q.computeVertexNormals();return q}
  function batch(material,{seed=1,bake=null,uv=.6}={}){
   const pos=[],nor=[],col=[],kin=[],bak=[],alo=[],idx=[],r=chance(seed*131+7),o=new T.Object3D(),n3=new T.Matrix3(),a=V(),b=V();let count=0;
   const api={add(geo,{at=[0,0,0],turn=[0,0,0],q=null,scale=1,color:c='#ffffff',grain,tone=.12,bake:own=bake,dark=1}={}){
     o.position.set(...at);if(q)o.quaternion.copy(q);else o.rotation.set(...turn);Array.isArray(scale)?o.scale.set(...scale):o.scale.setScalar(scale);o.updateMatrix();n3.getNormalMatrix(o.matrix);
     const P=geo.attributes.position,N2=geo.attributes.normal,C=geo.attributes.color,Q=geo.attributes.kind,tint=color(c).multiplyScalar(1-tone/2+r()*tone),sc=Array.isArray(scale)?scale:[scale,scale,scale],ou=r()*5,ov=r()*5;
     if(grain===undefined){geo.boundingBox||geo.computeBoundingBox();const s=geo.boundingBox.getSize(V()).toArray().map((x,k)=>x*sc[k]);grain=s.indexOf(Math.max(...s))}
     for(let i=0;i<P.count;i++){a.fromBufferAttribute(P,i);b.fromBufferAttribute(N2,i);
      {const e=[a.x*sc[0],a.y*sc[1],a.z*sc[2]],m=[Math.abs(b.x),Math.abs(b.y),Math.abs(b.z)],k=m[0]>m[1]&&m[0]>m[2]?0:m[1]>m[2]?1:2,s=grain===k?(k+1)%3:grain,h=3-k-s;alo.push(e[s]*uv+ou,(e[h]+e[k]*.37)*uv*1.6+ov)}
      a.applyMatrix4(o.matrix);b.applyMatrix3(n3).normalize();pos.push(a.x,a.y,a.z);nor.push(b.x,b.y,b.z);kin.push(Q?Q.getX(i):0);
      const k=typeof own==='function'?own(a.x,a.y,a.z,b.x,b.y,b.z):own||bakeAt(a.x,a.y,a.z,b.x,b.y,b.z);bak.push(k[0]*dark,k[1]*dark);
      C?col.push(tint.r*C.getX(i),tint.g*C.getY(i),tint.b*C.getZ(i)):col.push(tint.r,tint.g,tint.b)}
     const I=geo.index;if(I)for(let i=0;i<I.count;i++)idx.push(I.getX(i)+count);else for(let i=0;i<P.count;i++)idx.push(i+count);count+=P.count;return api},
    bar(geoOf,p,q,opt={}){const A=V(...p),B=V(...q),d=B.clone().sub(A),l=d.length(),t=new T.Quaternion().setFromUnitVectors(up,d.normalize());return api.add(geoOf(l),{grain:1,...opt,at:A.add(B).multiplyScalar(.5).toArray(),q:t})},
    done(parent,name){if(!count)return null;const q=new T.BufferGeometry(),f=(n,l,s)=>q.setAttribute(n,new T.Float32BufferAttribute(l,s));f('position',pos,3);f('normal',nor,3);f('color',col,3);f('kind',kin,1);f('bake',bak,2);if(material===M.wood)f('along',alo,2);q.setIndex(idx);
     const m=new T.Mesh(q,material);m.castShadow=m.receiveShadow=false;m.name=name||'';parent?.add(m);return m}};return api}
  function many(geo,material,list,name,parent,bakeOf){const q=geo.clone(),n=list.length,m=new T.InstancedMesh(q,material,n),o=new T.Object3D(),k=new Float32Array(n*4),b=new Float32Array(n*2);
   if(!q.attributes.color)q.setAttribute('color',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(1),3));q.setAttribute('kind',new T.BufferAttribute(new Float32Array(q.attributes.position.count),1));
   list.forEach((p,i)=>{o.position.set(...p.at);o.rotation.set(...(p.turn||[0,0,0]));Array.isArray(p.scale)?o.scale.set(...p.scale):o.scale.setScalar(p.scale??1);o.updateMatrix();m.setMatrixAt(i,o.matrix);k.set(p.look||[1,0,1,0],i*4);b.set(p.bake||bakeAt(...(p.top||p.at),0,1,0),i*2)});
   q.setAttribute('look',new T.InstancedBufferAttribute(k,4));q.setAttribute('bake',new T.InstancedBufferAttribute(b,2));m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.name=name;parent?.add(m);return m}
  const blot=(()=>{let m;return ()=>m||=new T.MeshBasicMaterial({map:K.canvasTexture(64,64,c=>{const q=c.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.8)');q.addColorStop(.5,'rgba(0,0,0,.42)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2})})();
  function contact(root,x,y,z,rx,rz=rx,yaw=0){const m=new T.Mesh(new T.PlaneGeometry(2*rx,2*rz),blot());m.rotation.set(-PI/2,0,yaw);m.position.set(x,y+.012,z);m.renderOrder=1;root.add(m);return m}
  return {K,T,V,PI,SUN,chance,color,mix,clamp,U,M,SKY,ROCK,STONE,own,std,glow,slab,wall,lathe,rod,tube,rope,sheet,batch,many,contact,heights,bakeAt,gridAt:g,layers,DIR,HEAD}
 }
})();
