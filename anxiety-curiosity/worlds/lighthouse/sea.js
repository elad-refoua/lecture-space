
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};
 L.sea=(m,land)=>{
  const {T,V,K,PI,U,M,SKY,color,chance,mix}=m,root=new T.Group();root.name='sea and sky';
  const W=256,B={x0:-62,z0:-62,s:128},half=new Uint16Array(W*W*4),half16=T.DataUtils.toHalfFloat,st=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=B.x0+(i+.5)/W*B.s,z=B.z0+(j+.5)/W*B.s;let d=Math.min(land.sd(land.POLY.land,x,z),land.inBW(x,z),land.inARM(x,z));
   const a=(x-land.BW.a[0])*land.BW.u[0]+(z-land.BW.a[1])*land.BW.u[1],b=(x-land.BW.a[0])*land.BW.n[0]+(z-land.BW.a[1])*land.BW.n[1],lee=st(3,-7,b)*st(34,16,a);
   half.set([half16(Math.max(-20,Math.min(20,d))),half16(1-.8*lee),0,half16(1)],(j*W+i)*4)}
  const shore=new T.DataTexture(half,W,W,T.RGBAFormat,T.HalfFloatType);shore.minFilter=shore.magFilter=T.LinearFilter;shore.needsUpdate=true;
  const box={value:new T.Vector4(B.x0,B.z0,1/B.s,1/B.s)};
  const c=[-20,-3],rings=[],seg=168;for(let r=.6,s=.55;r<860;){rings.push(r);if(r>20)s*=1.085;r+=s}
  const pos=[c[0],0,c[1]],idx=[];for(const r of rings)for(let i=0;i<seg;i++){const a=i/seg*2*PI;pos.push(c[0]+Math.cos(a)*r,0,c[1]+Math.sin(a)*r)}
  const at=(k,i)=>1+k*seg+(i%seg),deep=k=>{const x=pos[k*3],z=pos[k*3+2];return -land.sd(land.POLY.land,x,z)>3.2};
  for(let i=0;i<seg;i++)idx.push(0,at(0,i+1),at(0,i));for(let k=0;k<rings.length-1;k++)for(let i=0;i<seg;i++){const q=[at(k,i),at(k,i+1),at(k+1,i),at(k+1,i+1)];if(q.every(deep))continue;idx.push(q[0],q[1],q[2],q[1],q[3],q[2])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const WAVES=[[.80,.60,31,.44],[.55,.83,19,.27],[.96,.26,11.3,.15],[.30,.95,6.7,.082],[.88,.47,4.1,.045]];
  const sum=WAVES.map(([x,z,l,h])=>{const k=2*PI/l,w=Math.sqrt(9.81*k)*.62;return `{float f=dot(vec2(${x.toFixed(3)},${z.toFixed(3)}),p)*${k.toFixed(5)}-time*${w.toFixed(4)},a=${h.toFixed(4)}*amp*smoothstep(${(l*30).toFixed(1)},${(l*9).toFixed(1)},far),s=sin(f),q=cos(f);o.y+=a*(s+.18*cos(2.*f));o.xz+=vec2(${x.toFixed(3)},${z.toFixed(3)})*q*a*.75;n.xz-=vec2(${x.toFixed(3)},${z.toFixed(3)})*a*${k.toFixed(5)}*(q-.36*sin(2.*f));cr+=a*s;}`}).join('');
  const mat=new T.ShaderMaterial({fog:false,uniforms:{...U,shore:{value:shore},box,eyeFog:{value:.0062},foamC:{value:color('#c6d2cb')},deepC:{value:color('#182c28')},bodyC:{value:color('#567a6e')},beamD:{value:V(-.86,-.03,-.5)},beamP:{value:0}},
   vertexShader:`uniform float time;uniform sampler2D shore;uniform vec4 box;varying vec3 vP,vN;varying float vC;varying vec2 vS;
    void main(){vec3 o=(modelMatrix*vec4(position,1.)).xyz;vec2 p=o.xz;float far=length(p-cameraPosition.xz);vec2 uv=(p-box.xy)*box.zw;vec4 s=texture2D(shore,clamp(uv,.002,.998));vS=s.rg;float amp=s.g*mix(.25,1.,smoothstep(.0,7.,s.r)),cr=0.;vec3 n=vec3(0.,1.,0.);o.y=0.;${sum}
     vP=o;vN=n;vC=cr;gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`,
   fragmentShader:`varying vec3 vP,vN;varying float vC;varying vec2 vS;uniform vec3 foamC,deepC,bodyC;uniform float eyeFog;${SKY}
    void main(){vec3 e=cameraPosition-vP;float far=length(e);e/=far;vec2 p=vP.xz;float near=smoothstep(130.,12.,far);
     vec2 a=texture2D(noise,p*.052+vec2(time*.011,-time*.007)).rg-.5,b=texture2D(noise,p*.17-vec2(time*.02,time*.012)).gr-.5,c=texture2D(noise,p*.61+time*.03).br-.5;
     float open=mix(.45,1.,vS.y);vec3 n=normalize(vN+vec3(a.x,0.,a.y)*.55*open+vec3(b.x,0.,b.y)*.42*near*open+vec3(c.x,0.,c.y)*.3*smoothstep(38.,4.,far));
     // far away one sees only the sides of the waves that face us
     n=normalize(mix(n,normalize(n+vec3(e.x,.0,e.z)*.35),smoothstep(40.,260.,far)));
     float f=.02+.98*pow(1.-max(0.,dot(n,e)),5.);f=min(f,.78);vec3 r=reflect(-e,n);r.y=abs(r.y)+.03;vec3 s=airOf(r);
     float up=clamp(vC*.7+.42,0.,1.);vec3 w=mix(deepC,bodyC,up*up*(.35+.65*pow(max(0.,dot(-e,normalize(vec3(sunW.x,0.,sunW.z)))),2.))+.10*max(0.,dot(n,sunW)))*bright;
     vec3 q=mix(w,s,f);
     // foam: broken crests outside, a moving hem along every stone
     float k1=texture2D(noise,p*.09+vec2(-time*.006,time*.004)).a,k2=texture2D(noise,p*.36+vec2(time*.012,0.)).a,lace=k1*.55+k2*.55;
     float cap=smoothstep(.34,.74,vC+(texture2D(noise,p*.021+time*.003).r-.5)*.8)*smoothstep(.40,.85,lace*.55+.45*texture2D(noise,p*.4+time*.01).b)*vS.y;
     float patches=smoothstep(.45,.75,texture2D(noise,p*.017+3.1).r);float trail=smoothstep(.74,1.,k1*.75+.35*k2)*.24*open*patches;
     float d=vS.x+(texture2D(noise,p*.11).g-.5)*1.5,surge=.5+.5*sin(time*.55-p.x*.12+p.y*.09),hem=smoothstep(1.1+surge*.9*open,.1,d)*smoothstep(.25,.62,lace+.25*smoothstep(.7,0.,d));
     float ringed=smoothstep(4.6,1.4,d)*smoothstep(.62,.86,lace)*.6*open;
     float foam=clamp(cap*.85+trail+hem*(.45+.55*open)+ringed,0.,1.);q=mix(q,foamC*bright*(.62+.5*max(0.,dot(n,sunW))),foam*.9);
     float h=1.-exp(-eyeFog*eyeFog*far*far);q=mix(q,mix(hazeC,strip,.35*pow(max(0.,dot(-e,normalize(vec3(sunW.x,0.,sunW.z)))),2.))*bright,h*.86);
     gl_FragColor=vec4(q,1.);}`});
  const water=new T.Mesh(g,mat);water.frustumCulled=false;water.renderOrder=3;water.name='sea';root.add(water);
  const dome=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,
   vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*50.,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 d;${SKY}void main(){gl_FragColor=vec4(skyOf(normalize(d)),1.);}`}));dome.frustumCulled=false;dome.renderOrder=4;dome.name='storm sky';root.add(dome);
  const coast=(dist,a0,a1,h,seed,tone,cliff)=>{const f=m.layers(seed,5,5),n=90,p=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,a=mix(a0,a1,t),e=Math.min(1,Math.min(t,1-t)*7),y=h*Math.pow(e,cliff)*(.45+.9*f(t*.9,.3));for(const [r,q] of [[dist,-1],[dist+h*.6,y*.72],[dist+h*3,y]])p.push(Math.sin(a)*r,q,-Math.cos(a)*r)}
   for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=i*3+k;ix.push(a,a+3,a+1,a+3,a+4,a+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();
   const x=new T.Mesh(q,new T.ShaderMaterial({uniforms:{...U,tone:{value:tone}},side:T.DoubleSide,fog:false,vertexShader:'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vP,vN;uniform float tone;${SKY}void main(){vec4 q=texture2D(noise,vP.xz*.004+vP.y*.013);vec3 c=mix(vec3(.05,.065,.06),vec3(.12,.14,.115),q.r*.6+.4*max(0.,vN.y));c=mix(hazeC*.92,c,tone*smoothstep(-6.,26.,vP.y+8.));gl_FragColor=vec4(c*bright,1.);}`}));x.name='far coast';root.add(x);return x};
  coast(560,-2.35,-1.5,46,77,.34,.6);coast(390,.15,.95,30,91,.42,.5);
  return {root,water,mat,dome,shore}
 };
})();
