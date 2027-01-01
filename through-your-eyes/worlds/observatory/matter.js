
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,canvasTexture,color}=K,PI=Math.PI,{D}=window.ObservatoryPlan||{};
 const table=(()=>{const n=64,d=new Uint8Array(n*n*n),r=chance(5);for(let i=0;i<d.length;i++)d[i]=r()*256;const t=new T.Data3DTexture(d,n,n,n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t})();
 const u={noise3:{value:table},skyLow:{value:new T.Color('#9fc0d6')},skyHigh:{value:new T.Color('#3e6fc0')},soft:{value:1},shine:{value:1},bounce:{value:new T.Color('#0f2c4c')}};
 const NOISE=`
  float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  uniform sampler3D noise3;
  float n3(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);return texture(noise3,(floor(p)+f+.5)/64.).r;}
  float line(float d,float w){float e=fwidth(d)+1e-5;return clamp((w-abs(d))/e+.5,0.,1.)*min(1.,2.*w/e+.12);}`;
 const LIGHT=`
  varying vec3 rP;varying vec3 rN;vec3 rW;uniform vec3 skyLow,skyHigh,bounce;uniform float soft,shine;
  ${NOISE}
  float corner(vec3 p,vec3 n){
   float r=length(p.xz),up=abs(n.y),a=1.;
   if(p.z>8.05){float d=p.z-8.;return .30+.70*exp(-d*.42);}
   if(r>3.46){a-=.55*exp(-2.4*(8.-r))*up*step(p.y,.2);a-=.5*exp(-2.6*(r-3.44))*up*step(p.y,.2);a-=.45*exp(-2.*max(0.,p.y))*(1.-up);}
   else if(p.y<.9){a-=.55*exp(-5.*(3.05-r));}
   return max(.1,a);}
  vec3 patchOf(vec3 p,vec3 n,vec3 at,vec3 c,float wrap){vec3 d=at-p;float q=dot(d,d);d/=sqrt(q);vec3 m=(vec3(0.,1.2,0.)-at)/8.;return c*max(0.,dot(n,d)*(1.-wrap)+wrap)*(.12+.88*max(0.,-dot(d,m)))*4.2/(q+5.);}
  vec3 openLight(vec3 p,vec3 n){
   vec3 s=patchOf(p,n,vec3(0.,2.9,-7.85),skyLow*1.25,.14)+patchOf(p,n,vec3(0.,5.8,-6.6),mix(skyLow,skyHigh,.45),.14)+patchOf(p,n,vec3(0.,8.94,-2.),mix(skyLow,skyHigh,.9)*1.9,.14);
   if(p.z>8.05)s+=vec3(.010,.034,.115)*exp(-(p.z-8.)*.16);return s*soft*3.7+bounce*(.55+.45*n.y*-sign(p.y-3.))*(.35+.65*smoothstep(9.,2.,length(p-vec3(-.8,1.,.5))));}
  vec3 openSky(vec3 q){float e=clamp((q.y-1.2)/8.,0.,1.);return mix(skyLow*1.5,skyHigh*.55,smoothstep(.0,.75,e));}
  // the opening, seen in a polished surface: where the mirrored ray meets the shell, is it open there?
  vec3 openMirror(vec3 p,vec3 n,float rough){
   vec3 v=normalize(p-cameraPosition),r=reflect(v,n),o=p-vec3(0.,1.2,0.);float b=dot(o,r),c=dot(o,o)-64.,h=b*b-c;if(h<0.)return vec3(0.);
   vec3 q=p+r*(-b+sqrt(h));float t=length(q-p),s=.05+rough*t;
   float m=smoothstep(s,-s,abs(q.x)-1.7)*smoothstep(-s,s,q.y-1.34)*smoothstep(s*1.5,-s*1.5,q.z-2.9);
   float f=.04+.8*pow(1.-max(0.,-dot(v,n)),4.);return openSky(q)*m*f*shine;}`;
 function lit(material,{gloss=0,rough=.05,vertexHead='',vertex='',head='',body='',shape='',end='',key='',keep=.3}={}){
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,u,material.userData.uniforms||{});
   s.vertexShader='varying vec3 rP;varying vec3 rN;\n'+vertexHead+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex).replace('#include <project_vertex>',`#include <project_vertex>
    vec4 rw=vec4(transformed,1.);vec3 rn=normal;
    #ifdef USE_INSTANCING
     rw=instanceMatrix*rw;rn=mat3(instanceMatrix)*rn;
    #endif
    rP=(modelMatrix*rw).xyz;rN=mat3(modelMatrix)*rn;`);
   s.fragmentShader=LIGHT+'\n'+head+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nrW=normalize(rN);if(!gl_FrontFacing)rW=-rW;float mRough=roughness,mMetal=metalness,mGloss=1.;\n'+body)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mRough;').replace('#include <metalnessmap_fragment>','float metalnessFactor=mMetal;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+shape).replace('#include <aomap_fragment>',`#include <aomap_fragment>
    vec3 rn0=rW;float rd=corner(rP,rn0);
    reflectedLight.indirectDiffuse*=rd*${keep.toFixed(2)};reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor*.6)*openLight(rP,rn0)*rd;
    reflectedLight.indirectSpecular*=rd*.35;${gloss?`reflectedLight.indirectSpecular+=openMirror(rP,rn0,${rough.toFixed(3)})*${gloss.toFixed(3)}*mGloss*mix(vec3(1.),diffuseColor.rgb*3.,metalnessFactor)*(.3+.7*rd);`:''}
    ${end}`)
  };
  material.customProgramCacheKey=()=>'observatory/'+key+gloss+'/'+rough+'/'+keep;return material
 }
 const std=(o,r)=>lit(new T.MeshStandardMaterial(o),r),once=f=>{let v;return ()=>v||=f()};
 const CUT=`
  float doorAt(float y){return 1.32*pow(max(0.,1.-y/3.42),1./2.6);}
  bool cutAway(vec3 p){
   if(abs(p.x)<1.7&&p.z<2.9&&p.y>1.3)return true;
   if(p.z>0.&&p.y<3.42&&abs(p.x)<doorAt(p.y))return true;
   vec2 q=vec2(dot(p.xz,vec2(.7316,.6817)),p.y);if(p.z<0.&&p.x>2.&&abs(q.x)<.52&&q.y>.72&&length(vec2(q.x,max(0.,q.y-1.75)))<.52)return true;
   return false;}`;
 const M={
  shell:once(()=>std({color:'#ffffff',roughness:.93,side:T.DoubleSide},{key:'shell',vertexHead:'attribute vec2 aHole;varying vec2 vH;',vertex:'vH=aHole;',head:'varying vec2 vH;'+CUT,body:`
    if(cutAway(rP)||length(vH)<.034)discard;
    float a=atan(rP.x,rP.z),big=n3(rP*.55+3.),mid=n3(rP*2.3),fine=n3(rP*vec3(13.,17.,13.));
    if(rP.y<1.2){float row=floor(rP.y/.3),along=a*8./.74+row*.5+.17*sin(row*7.),cell=floor(along);float t=h3(vec3(cell,row,2.));
     float joint=max(line(fract(along)-.5+(.5)-step(.5,fract(along)),.008),line(mod(rP.y+.15,.3)-.15,.0065));
     diffuseColor.rgb=mix(vec3(.088,.105,.130),vec3(.150,.168,.192),t)*(.62+.76*mid)*(.85+.3*fine)*(1.-.72*joint);mRough=.8;}
    else{vec3 c=mix(vec3(.112,.146,.196),vec3(.196,.226,.268),smoothstep(.1,.9,big*.6+mid*.4));float grain=n3(rP*vec3(4.,31.,4.)+mid*3.),speck=n3(rP*71.);c*=.90+.20*grain;c*=.90+.20*fine;c*=1.-.10*smoothstep(.72,.9,speck)*clamp(1.5-fwidth(rP.y)*60.,0.,1.);c=mix(c,c*vec3(1.16,1.02,.84),smoothstep(.52,.8,n3(rP*.9+11.))*.6);
     // the hand of the plasterer: long shallow arcs; and the rain of years below the opening's edges
     float arc=n3(vec3(a*3.,rP.y*1.1,1.)+.6*vec3(mid));c*=.93+.14*smoothstep(.42,.58,arc);
     c*=1.-.25*smoothstep(.55,0.,abs(abs(rP.x)-1.9))*step(rP.z,2.9)*n3(vec3(rP.x*9.,rP.y*.7,rP.z*2.));
     c*=mix(1.,.72,smoothstep(3.,9.2,rP.y));diffuseColor.rgb=c;}`,
    shape:`{float w=smoothstep(5.,1.,length(vViewPosition)*.25);vec3 g=vec3(n3(rP*3.1),n3(rP*3.1+17.),n3(rP*3.1+31.))-.5;normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*.10*(.35+.65*w));}`})),
  floor:once(()=>std({color:'#ffffff',roughness:.42},{key:'floor',gloss:1.5,rough:.035,body:`
    float r=length(rP.xz),a=atan(rP.x,rP.z)/6.2831853+.5,k=r<5.1?0.:r<6.62?1.:2.,num=k<.5?18.:k<1.5?24.:30.,s=a*num+k*.5,cell=floor(s);
    float t=h3(vec3(cell,k,5.)),cl=n3(rP*vec3(1.4,1.,1.4)+t*9.),gr=n3(rP*vec3(7.,1.,21.)+t*31.),fi=n3(rP*vec3(40.,1.,40.));
    vec3 c=mix(vec3(.052,.064,.082),vec3(.112,.126,.146),t*.7+cl*.45);c*=.8+.3*gr;c*=.93+.14*fi;
    float w=6.2831853*r/num,j=max(line((fract(s)-.5+.5-step(.5,fract(s)))*w,.0055),line(r-6.62,.006));c*=1.-.8*j;mRough=.3+.34*cl+.4*j;mGloss=(1.-.85*j)*(.45+.75*cl);
    float deg=a*360.,five=(fract(deg/5.+.5)-.5)*5./57.296*r,ten=abs(mod(deg+5.,10.)-5.)<1.?1.:0.,brass=max(line(r-5.1,.014),line(r-7.42,.006));
    brass=max(brass,line(five,.005)*step(7.42,r)*step(r,7.54+.1*ten));brass=max(brass,line(rP.x,.009)*step(3.6,r)*step(r,7.42));
    c=mix(c,vec3(.50,.34,.15)*(.8+.4*gr),brass);mMetal=mix(0.,.9,brass);mRough=mix(mRough,.32,brass);diffuseColor.rgb=c;`,
    shape:`{float q=n3(rP*vec3(2.1,1.,5.)+7.),b=n3(rP*vec3(2.1,1.,5.)+vec3(7.12,7.,7.)),d=n3(rP*vec3(2.1,1.,5.)+vec3(7.,7.,7.2));rW=normalize(vec3((q-b)*.10,1.,(q-d)*.10));}`})),
  lapis:once(()=>std({color:'#ffffff',vertexColors:true,roughness:.32},{key:'lapis',gloss:.8,rough:.06,body:`
    vec3 q=rP*1.7;float a=n3(q),b=n3(q*2.7+a*2.),c2=n3(q*7.+b*3.),v=smoothstep(.06,0.,abs(b-.5+.18*(c2-.5)))*smoothstep(.45,.75,a);
    vec3 c=mix(vec3(.022,.052,.17),vec3(.050,.125,.38),b);c=mix(c,vec3(.10,.21,.47),smoothstep(.55,.9,c2)*.6);c=mix(c,vec3(.30,.36,.44),v*.22);
    float g=smoothstep(.83,.9,n3(rP*120.))*smoothstep(.5,.75,b)*clamp(1.6-fwidth(rP.y+rP.x+rP.z)*110.,0.,1.);diffuseColor.rgb*=mix(c,vec3(.62,.42,.15),g);mMetal=g*.8;mRough=mix(.40+.18*c2,.3,g);`})),
  brass:once(()=>std({color:'#ffffff',vertexColors:true,roughness:.32,metalness:.86},{key:'brass',gloss:1.1,rough:.09,keep:.55,body:'float ag=n3(rP*2.3),sm=n3(vec3(length(rP.xz)*160.,rP.y*90.,atan(rP.x,rP.z)*9.));diffuseColor.rgb*=.80+.30*ag;mRough=.30+.10*sm+.06*ag;',end:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.030,.030,.030);'})),
  iron:once(()=>std({color:'#ffffff',vertexColors:true,roughness:.5,metalness:.35},{key:'iron',gloss:.5,rough:.14,body:'diffuseColor.rgb*=.78+.45*n3(rP*6.);mRough=.42+.25*n3(rP*19.);'})),
  wood:once(()=>std({color:'#ffffff',vertexColors:true,roughness:.5},{key:'wood',gloss:.3,rough:.12,head:'varying vec3 wL;',vertexHead:'varying vec3 wL;',vertex:'wL=position;',body:'float gw=n3(vec3(rP.x*3.,rP.y*22.,rP.z*22.)),gv=n3(rP*vec3(9.,40.,40.));diffuseColor.rgb*=.66+.5*gw+.14*gv;'})),
  stone:once(()=>std({color:'#ffffff',vertexColors:true,roughness:.78},{key:'stone',gloss:.22,rough:.12,body:'diffuseColor.rgb*=.72+.36*n3(rP*4.)+.22*n3(rP*21.);'})),
  dark:once(()=>new T.MeshBasicMaterial({color:'#01040a',side:T.DoubleSide}))
 };
 const shellDepth=once(()=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.vertexShader='varying vec3 rP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrP=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 rP;\n'+CUT+'\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(cutAway(rP))discard;')};return m});
 const ADD={transparent:true,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
 const glow=(c,k)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(k),fog:false});
 function cut(w,h,d,e=.008){
  const x=w/2,y=h/2,z=d/2,pos=[],c=[-1,1];e=Math.min(e,x*.9,y*.9,z*.9);
  const face=(...p)=>{const a=V(...p[0]),n=V().crossVectors(V(...p[1]).sub(a),V(...p[2]).sub(a));if(n.dot(p.reduce((s,q)=>s.add(V(...q)),V()))<0)p.reverse();for(let i=2;i<p.length;i++)pos.push(...p[0],...p[i-1],...p[i])};
  for(const s of c){face([s*x,-y+e,-z+e],[s*x,y-e,-z+e],[s*x,y-e,z-e],[s*x,-y+e,z-e]);face([-x+e,s*y,-z+e],[x-e,s*y,-z+e],[x-e,s*y,z-e],[-x+e,s*y,z-e]);face([-x+e,-y+e,s*z],[x-e,-y+e,s*z],[x-e,y-e,s*z],[-x+e,y-e,s*z])}
  for(const a of c)for(const b of c){face([a*x,b*(y-e),-z+e],[a*x,b*(y-e),z-e],[a*(x-e),b*y,z-e],[a*(x-e),b*y,-z+e]);face([a*x,-y+e,b*(z-e)],[a*x,y-e,b*(z-e)],[a*(x-e),y-e,b*z],[a*(x-e),-y+e,b*z]);face([-x+e,a*y,b*(z-e)],[x-e,a*y,b*(z-e)],[x-e,a*(y-e),b*z],[-x+e,a*(y-e),b*z]);
   for(const g of c)face([a*x,b*(y-e),g*(z-e)],[a*(x-e),b*y,g*(z-e)],[a*(x-e),b*(y-e),g*z])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g
 }
 const cyl=(a,b,h,n=20,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open);
 const lathe=(pts,n=48,from=0,len=PI*2)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n,from,len);
 const turned=(pts,n=96,from=0,len=PI*2)=>{const all=[];for(let i=1;i<pts.length;i++)all.push({geo:lathe([pts[i-1],pts[i]],n,from,len)});return joined(all)};
 const joined=parts=>K.merge(parts).geometry;
 const tube=(pts,r,n=24,k=7,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V(...p)),closed),n,r,k,closed);
 function rod(a,b,r,k=8,r1=r){const p=V(...a),q=V(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r1,r,d.length(),k);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=p.add(q).multiplyScalar(.5);g.translate(m.x,m.y,m.z);return g}
 function sweep(path,us,vs,outline){
  const pos=[],nor=[],n=outline.length;let area=0;for(let i=0;i<n;i++){const a=outline[i],b=outline[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}
  const P=(i,[a,b])=>path[i].clone().addScaledVector(us[i],a).addScaledVector(vs[i],b);
  for(let j=0;j<n;j++){const a=outline[j],b=outline[(j+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=Math.sign(area),nu=s*(b[1]-a[1])/l,nv=-s*(b[0]-a[0])/l;
   for(let i=1;i<path.length;i++){const p=[P(i-1,a),P(i-1,b),P(i,b),P(i,a)],m=k=>us[k].clone().multiplyScalar(nu).addScaledVector(vs[k],nv).normalize(),q=[m(i-1),m(i-1),m(i),m(i)];
    const f=V().crossVectors(p[1].clone().sub(p[0]),p[2].clone().sub(p[0])).dot(q[0])<0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const k of f){pos.push(...p[k].toArray());nor.push(...q[k].toArray())}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g
 }
 function heap(){const by=new Map();return {add(mat,geo,c='#ffffff',at,turn,scale){if(!by.has(mat))by.set(mat,[]);by.get(mat).push({geo,color:c,at,turn,scale});return this},
  into(root,{shadow=true}={}){for(const [mat,parts] of by){const m=K.merge(parts,M[mat]());m.name=mat;m.castShadow=shadow;root.add(m)}return root}}}
 window.ObservatoryMatter={M,u,table,lit,std,ADD,glow,cut,cyl,lathe,turned,tube,rod,sweep,heap,joined,shellDepth,LIGHT,NOISE}
})();
