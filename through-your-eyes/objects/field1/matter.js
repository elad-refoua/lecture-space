
(() => {
 'use strict';
 const {T,V,chance}=window.JourneyKit,PI=Math.PI,TAU=PI*2;
 const PLAIN=0,WOOD=1,CLOTH=2,PAPER=3,PLASTER=4,STONE=5,LIT=6,PRINT=7,FELT=8,CARD=9;
 const GL=`
  float fH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float fN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(mix(fH(i),fH(i+vec3(1,0,0)),f.x),mix(fH(i+vec3(0,1,0)),fH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fH(i+vec3(0,0,1)),fH(i+vec3(1,0,1)),f.x),mix(fH(i+vec3(0,1,1)),fH(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fF(vec3 p){return fN(p)*.55+fN(p*2.1+7.)*.29+fN(p*4.3+3.)*.16;}
  /* a printed page: a line of source, a headline, columns of bars. Never a word. x runs the way one reads */
  float fPrint(vec2 q,float s){vec2 u=vec2(uRead>0.?q.x:1.-q.x,q.y);float w=fwidth(u.y)*1.2+.002,wx=fwidth(u.x)*1.2+.002,ink=0.;
   #define BAR(x0,x1,y0,y1) (smoothstep(x0-wx,x0+wx,u.x)*smoothstep(x1+wx,x1-wx,u.x)*smoothstep(y0-w,y0+w,u.y)*smoothstep(y1+w,y1-w,u.y))
   ink+=BAR(.08,.34,.905,.925)*.7+BAR(.74,.92,.905,.925)*.5;ink+=BAR(.08,.92,.878,.882)*.6;
   ink+=BAR(.08,.88-.2*fract(s*3.7),.795,.838)+BAR(.08,.52+.3*fract(s*5.3),.728,.771);
   float body=step(.10,u.y)*step(u.y,.68),col=floor((u.x-.08)/.29),cx=fract((u.x-.08)/.29);
   float pic=step(.5,fract(s*7.1))*step(col,1.5)*step(.42,u.y);float row=u.y*34.,e=fH(vec3(floor(row),col,s*9.));
   float line=smoothstep(.30,.42,fract(row))*smoothstep(.86,.74,fract(row))*step(cx,e>.86?.55:.90)*step(col,2.5)*step(-.5,col);line=mix(line,.38*step(cx,.9)*step(col,2.5)*step(-.5,col),smoothstep(.25,.7,fwidth(row)));
   ink+=body*mix(line*.62,step(.08,u.x)*step(u.x,.625)*step(u.y,.68)*(.34+.3*fN(vec3(u*7.,s))),pic);return clamp(ink,0.,1.);}`;
 function matter({lamp=null,lamp2=null}={}){
  const none={at:[0,-9,0],color:'#000000',power:0,down:0},a=lamp||none,b=lamp2||none;
  const u={uTime:{value:0},uRead:{value:reading()},uL1:{value:V()},uL2:{value:V()},uUp:{value:V(0,1,0)},uC1:{value:new T.Color(a.color).multiplyScalar(a.power)},uC2:{value:new T.Color(b.color).multiplyScalar(b.power)},uD:{value:new T.Vector2(a.down||0,b.down||0)},uK:{value:new T.Vector2(1,1)}};
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:1});
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,u);
   s.vertexShader='attribute vec4 aM;attribute float aS;uniform float uTime;varying vec4 vM;varying vec3 vLp;varying vec2 vMu;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vM=aM;vLp=position;vMu=uv;
    transformed.x+=aS*sin(uTime*.9+position.y*2.1);transformed.z+=aS*.8*sin(uTime*.7+position.x*2.7+1.);`);
   s.fragmentShader='varying vec4 vM;varying vec3 vLp;varying vec2 vMu;uniform vec3 uL1,uL2,uC1,uC2,uUp;uniform vec2 uD,uK;uniform float uRead;float mH=0.,mR=0.,mE=1.;\n'+GL+"\n"+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    int kind=int(vM.z+.5);
    if(kind==1){vec2 q=vMu;float px=fwidth(q.y);float b=fN(vec3(q.x*1.1,q.y*3.1,2.))*.8+fN(vec3(q.x*2.6,q.y*17.,5.))*.09;float r=fract(q.y*9.+b*4.);r=r<.8?pow(r/.8,1.6):(1.-r)/.2;
      float f=mix(fN(vec3(q.x*9.,q.y*210.,1.)),.5,smoothstep(.002,.007,px))*.6+fN(vec3(q.x*21.,q.y*420.,3.))*.4*smoothstep(.004,.001,px)+.2*smoothstep(.001,.004,px);
      float k=clamp(.08+r*.42+f*.42+(fF(vec3(q*vec2(1.7,3.),9.))-.5)*.5,0.,1.);diffuseColor.rgb*=mix(1.32,.50,k);mH=-(r*.35+f*.65)*.00042;mR=(k-.4)*.16;}
    else if(kind==2||kind==8){float fz=kind==8?1.:0.;vec3 a=abs(normalize(cross(dFdx(vLp),dFdy(vLp))));vec2 q=a.x>a.y&&a.x>a.z?vLp.zy:a.y>a.z?vLp.xz:vLp.xy;float px=max(fwidth(q.x),fwidth(q.y));
      vec2 w=q*mix(2500.,3600.,fz);float v=sin(w.x)*sin(w.y)*smoothstep(.0011,.0004,px);float n=fF(vec3(q*31.,4.)),slub=fN(vec3(q.x*14.,q.y*330.,7.))*smoothstep(.005,.0015,px);
      diffuseColor.rgb*=.86+.12*v+.20*(n-.4)+.045*slub;mH=v*.00010+n*.0009*(1.-fz*.6);}
    else if(kind==3){float n=fF(vLp*vec3(90.)),c=fF(vLp*vec3(7.));diffuseColor.rgb*=.93+.09*n+.10*(c-.5);mH=n*.00018+c*.0016;}
    else if(kind==4){float c=fF(vLp*2.3),n=fF(vLp*13.),g=fN(vLp*90.);float worn=smoothstep(.57,.66,c+.18*(n-.5));diffuseColor.rgb*=(.74+.36*c+.22*(n-.5)+.10*(g-.5));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.74,.60,.46),worn*.75);
      mH=(n*.007+g*.0007)*(1.-worn*.4)-worn*.004;}
    else if(kind==5){float c=fF(vLp*4.),n=fF(vLp*vec3(31.)),g=fN(vLp*170.);diffuseColor.rgb*=.66+.46*c+.32*(n-.5)+.22*(g-.5);mH=n*.0022+g*.0004;mR=(n-.5)*.2;}
    else if(kind==6){float px=max(fwidth(vLp.x),fwidth(vLp.y));mE=.90+.10*sin(vLp.x*1500.)*sin(vLp.y*1500.)*smoothstep(.0028,.0008,px)+.16*(fF(vec3(vLp.xy*vec2(40.,9.),2.))-.45);}
    else if(kind==7){float n=fF(vLp*70.);diffuseColor.rgb*=.95+.09*(n-.4);float i=fPrint(vMu,vM.w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.024,.022),i*.86);mH=n*.0002;}
    else if(kind==9){vec2 e=min(vMu,1.-vMu)*vec2(.72,1.),q=vMu*vec2(5.,7.);float px=fwidth(q.x)+fwidth(q.y);vec2 a=abs(fract(vec2(q.x+q.y,q.x-q.y))-.5);float l=smoothstep(.10+px,.10-px*.5,min(a.x,a.y)),c=smoothstep(.36-px,.36+px,min(a.x,a.y));
      float in1=smoothstep(.050,.058,min(e.x,e.y)),fr=in1*(1.-smoothstep(.068,.076,min(e.x,e.y)));diffuseColor.rgb=mix(vec3(.80,.74,.62),diffuseColor.rgb*(1.+.9*c),in1*(1.-l*.34));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.74,.62),fr*.0);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vM.x+mR,.05,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {vec3 p1=dFdx(-vViewPosition),p2=dFdy(-vViewPosition),r1=cross(p2,normal),r2=cross(normal,p1);float d=dot(p1,r1)*faceDirection;vec3 g=sign(d)*(dFdx(mH)*r1+dFdy(mH)*r2);normal=normalize(abs(d)*normal-g);}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(kind!=7&&vM.w>0.){float f=kind==6?.45+.55*pow(abs(normal.z),1.3):1.;totalEmissiveRadiance+=vColor*vM.w*mE*f*uK.x;}`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {IncidentLight q;q.visible=true;vec3 w;float d2,s;
     #define FIELDLAMP(at,col,down) w=at+vViewPosition;d2=dot(w,w);q.direction=w/sqrt(d2);s=mix(1.,smoothstep(-.25,.45,dot(q.direction,uUp))*1.15,down);q.color=col*s/(d2+.006)*smoothstep(12.,2.,d2);RE_Direct(q,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);reflectedLight.directDiffuse+=q.color*diffuseColor.rgb*(1.-metalnessFactor)*(kind==2||kind==3||kind==7?.045:.02);
     FIELDLAMP(uL1,uC1*uK.x,uD.x) FIELDLAMP(uL2,uC2*uK.y,uD.y)}`)
  };
  m.customProgramCacheKey=()=>'journey-field-matter';
  const A=V(...a.at),B=V(...b.at),v=V();
  return {material:m,uniforms:u,lamps:[A,B],
   follow(mesh,root){mesh.onBeforeRender=(r,s,c)=>{u.uL1.value.copy(A).applyMatrix4(root.matrixWorld).applyMatrix4(c.matrixWorldInverse);u.uL2.value.copy(B).applyMatrix4(root.matrixWorld).applyMatrix4(c.matrixWorldInverse);u.uUp.value.set(0,1,0).transformDirection(c.matrixWorldInverse)}}}
 }
 const reading=()=>{let j={};try{j=S.d?.journey||{}}catch{}return (j.dir==='ltr'||j.dir==='rtl'?j.dir:j.lang==='en'?'ltr':'rtl')==='ltr'?1:-1};
 const grid=(nu,nv,f,closed=false)=>{
  const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  if(closed){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
  return g};
 function block(w,h,d,b=.004){
  b=Math.min(b,w*.3,h*.3,d*.3);const H=[w/2,h/2,d/2],p=[],P=(s,a)=>s.map((x,i)=>x*(i===a?H[i]:H[i]-b)),tri=(...q)=>{const [a,c,e]=q.map(x=>V(...x)),n=c.clone().sub(a).cross(e.clone().sub(a)),m=a.clone().add(c).add(e);if(n.dot(m)<0)q=[q[0],q[2],q[1]];for(const x of q)p.push(x[0],x[1]+H[1],x[2])};
  const quad=(a,c,e,f)=>{tri(a,c,e);tri(a,e,f)},S=[-1,1];
  for(let a=0;a<3;a++){const i=(a+1)%3,j=(a+2)%3;for(const s of S){const c=(x,y)=>{const q=[0,0,0];q[a]=s;q[i]=x;q[j]=y;return P(q,a)};quad(c(-1,-1),c(1,-1),c(1,1),c(-1,1))}
   for(const s of S)for(const t of S){const c=(k,z)=>{const q=[0,0,0];q[i]=s;q[j]=t;q[a]=z;return P(q,k)};quad(c(i,-1),c(i,1),c(j,1),c(j,-1))}}
  for(const x of S)for(const y of S)for(const z of S)tri(P([x,y,z],0),P([x,y,z],1),P([x,y,z],2));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
 }
 const lathe=(rows,seg=40)=>new T.LatheGeometry(rows.map(r=>new T.Vector2(r[0],r[1])),seg);
 const rod=(r0,r1,h,seg=14)=>{const g=new T.CylinderGeometry(r1,r0,h,seg);g.translate(0,h/2,0);return g};
 const tube=(pts,r,seg=24,rad=8,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed),seg,r,rad,closed);
 function limb(rows,nu=16,nv=20,fold=null){
  const c=new T.CatmullRomCurve3(rows.map(r=>V(r[0],r[1],r[2]))),rad=k=>{const f=k*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f)),t=f-i,e=t*t*(3-2*t);return [3,4].map(n=>rows[i][n]*(1-e)+rows[i+1][n]*e)};
  const fr=c.computeFrenetFrames(nv,false);let n0=null;const N=[],B=[];for(let j=0;j<=nv;j++){const t=fr.tangents[j];let n=n0?n0.clone().addScaledVector(t,-n0.dot(t)):Math.abs(t.x)<.9?V(1,0,0).addScaledVector(t,-t.x):V(0,0,1).addScaledVector(t,-t.z);n.normalize();n0=n;N.push(n);B.push(t.clone().cross(n))}
  return grid(nu,nv,(u,v)=>{const j=Math.round(v*nv),p=c.getPoint(v),a=u*TAU,[rx,rz]=rad(v),k=fold?fold(u,v):1;p.addScaledVector(N[j],Math.cos(a)*rx*k).addScaledVector(B[j],Math.sin(a)*rz*k);return p.toArray()},true)
 }
 const euler=new T.Euler(),quat=new T.Quaternion();
 const place=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')).clone(),Array.isArray(s)?V(...s):V(s,s,s));
 function grain(g,along,off=0){
  if(g.index)g=g.toNonIndexed();g.computeBoundingBox();const z=g.boundingBox.getSize(V()).toArray(),A=along===undefined?z.indexOf(Math.max(...z)):{x:0,y:1,z:2}[along],p=g.attributes.position,uv=new Float32Array(p.count*2),a=V(),b=V(),c=V();
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const n=b.clone().sub(a).cross(c.clone().sub(a)),m=n.toArray().map(Math.abs);let N=m.indexOf(Math.max(...m)),U=A,W=3-A-N;if(N===A){U=(A+1)%3;W=(A+2)%3}[a,b,c].forEach((q,k)=>{uv[(i+k)*2]=q.getComponent(U)+off*1.37;uv[(i+k)*2+1]=q.getComponent(W)+off*.77})}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));return g
 }
 class Press{
  constructor(){this.l=[];this.n=0;this.frame=null}
  add(g,m,o={}){
   if(o.k===WOOD){g=grain(g,o.along,o.off??(this.l.length*.618%7));if(o.fine){const a=g.attributes.uv.array;for(let i=0;i<a.length;i++)a[i]*=o.fine}}else if(g.index)g=g.toNonIndexed();
   if(m)g.applyMatrix4(m);if(this.frame)g.applyMatrix4(this.frame);if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
   this.l.push([g,o]);this.n+=g.attributes.position.count;return this
  }
  build(mat,root,{name='',cast=true,parent=root}={}){
   const n=this.n,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*3),aM=new Float32Array(n*4),aS=new Float32Array(n),c=new T.Color();let i=0;
   for(const [g,o] of this.l){const N=g.attributes.position.count,p=g.attributes.position.array;pos.set(p,i*3);nor.set(g.attributes.normal.array,i*3);uv.set(g.attributes.uv.array,i*2);c.set(o.color??'#ffffff');
    for(let k=0;k<N;k++){const x=p[k*3],y=p[k*3+1],z=p[k*3+2],s=o.shade?o.shade(x,y,z):1;col.set(Array.isArray(s)?[c.r*s[0],c.g*s[1],c.b*s[2]]:[c.r*s,c.g*s,c.b*s],(i+k)*3);aM.set([o.r??.7,o.m??0,o.k??0,o.e??0],(i+k)*4);aS[i+k]=typeof o.s==='function'?o.s(x,y,z):o.s||0}
    i+=N;g.dispose()}
   const g=new T.BufferGeometry(),A=(k,a,q)=>g.setAttribute(k,new T.BufferAttribute(a,q));A('position',pos,3);A('normal',nor,3);A('uv',uv,2);A('color',col,3);A('aM',aM,4);A('aS',aS,1);
   const mesh=new T.Mesh(g,mat.material);mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;mat.follow(mesh,root);parent.add(mesh);return mesh
  }
 }
 let halo=null;const haloMap=()=>halo||=window.JourneyKit.canvasTexture(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,0,64,64,64);for(const [k,a] of [[0,.95],[.06,.62],[.18,.24],[.42,.06],[1,0]])r.addColorStop(k,`rgba(255,255,255,${a})`);g.fillStyle=r;g.fillRect(0,0,w,w)});
 function glow(color,size,at,opacity=.4){const s=new T.Sprite(new T.SpriteMaterial({map:haloMap(),color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity,fog:false}));s.scale.setScalar(size);s.position.set(...at);return s}
 function shades(spots){
  const p=[],q=[],k=[],ix=[];spots.forEach(([x,y,z,w,d,s=.6,round=0,turn=0],i)=>{const c=Math.cos(turn),n=Math.sin(turn);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const u=a*w/2,v=b*d/2;p.push(x+u*c+v*n,y,z-u*n+v*c);q.push(a,b);k.push(s,round?1:0)}const b=i*4;ix.push(b,b+2,b+1,b,b+3,b+2)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,2));g.setAttribute('k',new T.Float32BufferAttribute(k,2));g.setIndex(ix);
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   vertexShader:'attribute vec2 q,k;varying vec2 a,b;void main(){a=q;b=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 a,b;void main(){vec2 c=smoothstep(vec2(1.),vec2(.3),abs(a));float s=mix(c.x*c.y,smoothstep(1.,.2,length(a)),b.y);gl_FragColor=vec4(.004,.004,.008,s*b.x);}'}));m.renderOrder=2;m.name='shade';return m
 }
 const M={oak:{color:'#957a5b',k:WOOD,r:.56},walnut:{color:'#5c4636',k:WOOD,r:.48},dark:{color:'#33281f',k:WOOD,r:.6},pale:{color:'#bda483',k:WOOD,r:.62},grey:{color:'#8b7e6c',k:WOOD,r:.8},
  brass:{color:'#c4a066',m:.85,r:.30},brassDull:{color:'#8d7247',m:.8,r:.46},iron:{color:'#1c1d20',m:.6,r:.5},steel:{color:'#b9bdc2',m:1,r:.3},linen:{color:'#d8cfbd',k:CLOTH,r:.95},cord:{color:'#b7a27c',k:CLOTH,r:.9},paper:{color:'#e6dcc6',k:PAPER,r:.86},stone:{color:'#9c9384',k:STONE,r:.85},plaster:{color:'#cdbfa6',k:PLASTER,r:.93},china:{color:'#e9e2d4',r:.24}};
 function lantern(b,x,y,z,s=1){
  const P=(g,o)=>b.add(g,place(x,y,z,0,0,0,s),o);
  P(lathe([[0,0],[.082,0],[.085,.012],[.07,.026],[.05,.032],[0,.032]],24),M.brass);P(lathe([[.044,.034],[.058,.06],[.062,.10],[.056,.15],[.043,.188]],24),{color:'#ffb163',k:LIT,e:1.5,r:.3,shade:(X,Y)=>{const h=(Y-y)/s;return .5+1.1*Math.exp(-Math.pow((h-.10)/.045,2))}});
  P(lathe([[.05,.186],[.062,.19],[.056,.206],[.03,.228],[.026,.25],[.012,.258],[0,.258]],24),M.brass);for(let i=0;i<4;i++){const a=(i+.5)*TAU/4;P(tube([[Math.cos(a)*.074,.02,Math.sin(a)*.074],[Math.cos(a)*.078,.11,Math.sin(a)*.078],[Math.cos(a)*.056,.196,Math.sin(a)*.056]],.0026,8,5),M.brassDull)}
  P(tube([[-.05,.21,0],[-.062,.28,0],[0,.325,0],[.062,.28,0],[.05,.21,0]],.0026,20,5),M.brassDull)
 }
 function table(b,w,d,h,mat,{top=.032,leg=.05,apron=.085,at=[0,0,0],ry=0}={}){
  const F=b.frame,f=place(at[0],at[1],at[2],ry);b.frame=F?F.clone().multiply(f):f;const n=Math.max(2,Math.round(d/.15));
  for(let i=0;i<n;i++)b.add(block(w,top,d/n-.0016,.0035),place(0,h-top,-d/2+(i+.5)*d/n),{...mat,off:i*1.7+.3});
  for(const s of [-1,1]){b.add(block(w-leg*2-.05,apron,.02,.003),place(0,h-top-apron,s*(d/2-leg/2-.022)),{...mat,shade:()=>.8});b.add(block(.02,apron,d-leg*2-.05,.003),place(s*(w/2-leg/2-.022),h-top-apron,0),{...mat,shade:()=>.8})}
  for(const x of [-1,1])for(const z of [-1,1]){const g=block(leg,h-top,leg,.005),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.62+.38*Math.min(1,p.getY(i)/(h-top-apron));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();b.add(g,place(x*(w/2-leg/2-.018),0,z*(d/2-leg/2-.018)),{...mat,along:'y',shade:(X,Y)=>.55+.45*Math.min(1,(Y-at[1])/.22)})}
  b.frame=F
 }
 window.JourneyField={T,V,PI,TAU,chance,PLAIN,WOOD,CLOTH,PAPER,PLASTER,STONE,LIT,PRINT,FELT,CARD,M,matter,reading,grid,block,lathe,rod,tube,limb,place,grain,Press,glow,shades,lantern,table}
})();
