
(() => {
 'use strict';
 const K=window.JourneyKit,{T,canvasTexture,chance}=K;
 function planes(text,n){const s=atob(text),o=new Uint8Array(n*4);let i=0;for(let c=0;c<4;c++){let k=0;while(k<n){const v=s.charCodeAt(i++);if(v)o[k++*4+c]=v;else k+=s.charCodeAt(i++)}}return o}
 const wrap=(d,l)=>d-l*Math.round(d/l);
 const noise=()=>canvasTexture(512,512,(c,w)=>{
  const r=chance(77),im=c.createImageData(w,w),d=im.data,grid=(n,m)=>{const g=Array.from({length:n*m},()=>r());return (x,y)=>{x=x/w*n;y=y/w*m;const i=Math.floor(x),j=Math.floor(y),a=K.ease(x-i),b=K.ease(y-j),q=(p,s)=>g[(s%m+m)%m*n+(p%n+n)%n];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}};
  const p=[grid(5,5),grid(17,17),grid(61,61),grid(200,200)],g=[grid(24,3),grid(90,6),grid(256,14)];
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;d[i]=255*(p[0](x,y)*.34+p[1](x,y)*.26+p[2](x,y)*.2+p[3](x,y)*.2);const u=x+9*Math.sin(y/w*6.283)*Math.sin(x/w*6.283*2);d[i+1]=255*(g[0]((u+w)%w,y)*.3+g[1]((u+w)%w,y)*.4+g[2](x,y)*.3);
   const a=Math.sin(x/w*6.283*64),b=Math.sin(y/w*6.283*64),o=(Math.floor(x/8)+Math.floor(y/8))%2;d[i+2]=255*(.42+.34*(o?Math.abs(a):Math.abs(b))+.24*r());d[i+3]=255}
  c.putImageData(im,0,0)},{srgb:false,repeat:true});
 const tiles=()=>canvasTexture(1024,1024,(c,w)=>{
  const s=w/4,ink={bg:'#cfc4aa',a:'#9a4f38',b:'#3e4f59',c:'#8d9a86',d:'#ddd3bb'};
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.save();c.beginPath();c.rect(x*s,y*s,s,s);c.clip();c.translate(x*s+s/2,y*s+s/2);c.scale(x%2?-1:1,y%2?-1:1);
   c.fillStyle=ink.bg;c.fillRect(-s/2,-s/2,s,s);
   c.fillStyle=ink.b;c.beginPath();c.arc(s/2,s/2,s*.74,0,7);c.fill();c.fillStyle=ink.bg;c.beginPath();c.arc(s/2,s/2,s*.67,0,7);c.fill();
   for(let i=0;i<5;i++){const a=PI+(i/4)*PI/2,l=i%2?.4:.6;c.save();c.translate(s/2,s/2);c.rotate(a);c.fillStyle=i%2?ink.c:ink.a;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*l*.5,-s*.13,s*l,0);c.quadraticCurveTo(s*l*.5,s*.13,0,0);c.fill();c.restore()}
   c.fillStyle=ink.b;c.beginPath();c.arc(s/2,s/2,s*.115,0,7);c.fill();c.fillStyle=ink.d;c.beginPath();c.arc(s/2,s/2,s*.06,0,7);c.fill();
   c.fillStyle=ink.a;c.beginPath();c.moveTo(-s/2,-s/2);c.lineTo(-s*.14,-s/2);c.quadraticCurveTo(-s*.32,-s*.32,-s/2,-s*.14);c.fill();c.fillStyle=ink.d;c.beginPath();c.arc(-s/2,-s/2,s*.14,0,7);c.fill();
   c.restore()}
  const r=chance(9);for(let k=0;k<9000;k++){const v=r()<.6?40:240;c.fillStyle=`rgba(${v},${v-8},${v-20},${.02+r()*.06})`;c.beginPath();c.arc(r()*w,r()*w,1+r()*r()*9,0,7);c.fill()}
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=`rgba(30,24,18,${r()*.13})`;c.fillRect(x*s,y*s,s,s)}
  c.strokeStyle='rgba(40,34,28,.75)';c.lineWidth=2.6;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,w);c.moveTo(0,i*s);c.lineTo(w,i*s);c.stroke()}},{repeat:true}),PI=Math.PI;
 const chips=()=>canvasTexture(512,512,(c,w)=>{const r=chance(31);c.fillStyle='#a9a294';c.fillRect(0,0,w,w);for(let k=0;k<2600;k++){const x=r()*w,y=r()*w,s=1+r()*r()*6.5,a=r()*6;c.fillStyle=['#d8d2c4','#7d766a','#c0b7a4','#94705a','#5b5a58','#e4dfd2'][r()*6|0];for(const i of [-w,0,w])for(const j of [-w,0,w]){if(x+i<-9||x+i>w+9||y+j<-9||y+j>w+9)continue;c.beginPath();for(let q=0;q<5;q++)c.lineTo(x+i+Math.cos(a+q*1.257)*s*(.7+.3*Math.sin(k+q)),y+j+Math.sin(a+q*1.257)*s);c.fill()}}},{repeat:true});
 let common=null;
 function make(house,data,P){
  const [w,h]=data.atlas,raw=planes(data.picture,w*h),lm=new T.DataTexture(raw,w,h,T.RGBAFormat,T.UnsignedByteType);lm.minFilter=lm.magFilter=T.LinearFilter;lm.generateMipmaps=false;lm.needsUpdate=true;
  const R=n=>({value:new T.Vector4(...house.rect[n])}),v3=(...a)=>({value:new T.Vector3(...a)}),col=(c,k)=>({value:K.color(c).multiplyScalar(k)});
  const u={lm:{value:lm},noiseMap:{value:noise()},tileMap:{value:tiles()},chipMap:{value:chips()},
   skyColor:col('#7fa2ea',1),phoneColor:col('#a9d2ff',1),amount:{value:new T.Vector4(1,1,0,0)},
   cR:R('ceiling'),nR:R('north'),sR:R('south'),eR:R('east'),wR:R('west'),oR:R('ofront'),
   zenith:col('#0b1226',1),horizon:col('#2c3a5e',1),glowC:col('#7a4a30',.55),haze:col('#2a3350',.75),lampA:v3(...P.lampStreet[0]),lampB:v3(...P.lampStreet[1]),lampC:v3(...P.lampDoor),lampD:v3(...P.lampHall)};
  const n=v=>'('+v.toFixed(3)+')';
  const vert=`attribute vec2 look;varying vec3 vP,vN,vC;varying vec2 vK;
   #ifdef FLAT
   attribute vec2 luv;varying vec2 vL;
   #else
   attribute vec4 lit;varying vec4 vE;
   #ifdef TWO
   attribute vec4 lit2;uniform float turned;
   #endif
   #endif
   void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vK=look;
   #ifdef FLAT
    vL=luv;
   #else
    vE=lit;
    #ifdef TWO
    vE=mix(lit,lit2,turned);
    #endif
   #endif
    gl_Position=projectionMatrix*viewMatrix*p;}`;
  const frag=`precision highp float;varying vec3 vP,vN,vC;varying vec2 vK;
   #ifdef FLAT
   varying vec2 vL;
   #else
   varying vec4 vE;
   #endif
   uniform sampler2D lm,noiseMap,tileMap,chipMap;uniform vec3 skyColor,streetColor,phoneColor,zenith,horizon,glowC,haze,lampA,lampB,lampC,lampD;uniform vec4 amount,cR,nR,sR,eR,wR,oR;uniform float gain,time;
   vec3 light(vec4 e){vec4 E=e*e*e*${data.top.toFixed(1)}*amount;return E.x*${(1/data.sky).toFixed(4)}*skyColor+E.y*streetColor+(E.z+E.w)*phoneColor;}
   float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   vec3 skyAt(vec3 d){float y=max(d.y,0.);return mix(horizon+glowC*exp(-y*9.),zenith,smoothstep(0.,.55,y));}
   vec3 wallAt(vec4 r,vec2 k,vec3 al){return al*light(texture2D(lm,mix(r.xy,r.zw,clamp(k,0.,1.))));}
   vec3 opposite(vec3 o,vec3 d){ // through the window: the house over the street, or the sky above it
    if(d.z>-.02)return skyAt(d)*.6;float t=(${n(P.opp.z)}-o.z)/d.z;vec3 q=o+d*t;if(q.y>${n((P.opp.roof+.5))}||q.x<${n(P.opp.x0)}||q.x>${n(P.opp.x1)})return skyAt(d);
    return vec3(.52,.45,.34)*light(texture2D(lm,mix(oR.xy,oR.zw,clamp(vec2((q.x-${n(P.opp.x0)})/${n((P.opp.x1-P.opp.x0))},(q.y-${n(P.opp.ground)})/${n((P.opp.roof-P.opp.ground+.5))}),0.,1.))));}
   vec3 mirror(vec3 o,vec3 d){
   #if ZONE==0
    vec3 b=vec3(${n(P.X)},0.,${n(P.Z)});o.xz=clamp(o.xz,-b.xz+.02,b.xz-.02);o.y=clamp(o.y,.004,${n(P.H)}-.02);vec3 t=vec3(d.x>0.?(b.x-o.x)/d.x:(-b.x-o.x)/min(d.x,-1e-4),d.y>0.?(${n(P.H)}-o.y)/max(d.y,1e-4):-o.y/min(d.y,-1e-4),d.z>0.?(b.z-o.z)/d.z:(-b.z-o.z)/min(d.z,-1e-4));
    vec3 al=vec3(.55,.51,.44);
    if(t.y<t.x&&t.y<t.z){vec3 q=o+d*t.y;if(d.y<0.)return vec3(.012,.01,.012);return wallAt(cR,vec2(q.x/b.x*.5+.5,q.z/b.z*.5+.5),al)*gain;}
    if(t.x<t.z){vec3 q=o+d*t.x;return (d.x>0.?wallAt(eR,vec2(q.z/b.z*.5+.5,q.y/${n(P.H)}),al):wallAt(wR,vec2(.5-q.z/b.z*.5,q.y/${n(P.H)}),al))*gain;}
    vec3 q=o+d*t.z;if(d.z>0.)return wallAt(sR,vec2(.5-q.x/b.x*.5,q.y/${n(P.H)}),al)*gain;
    vec3 in_=wallAt(nR,vec2(q.x/b.x*.5+.5,q.y/${n(P.H)}),al)*gain;float bar=smoothstep(.028,.045,abs(fract((q.x-${n(P.win.x0)})/1.4+.5)-.5)*1.4);
    float w=smoothstep(${n(P.win.x0)}-.03,${n(P.win.x0)}+.06,q.x)*smoothstep(${n(P.win.x1)}+.03,${n(P.win.x1)}-.06,q.x)*smoothstep(${n(P.win.y0)},${n(P.win.y0)}+.09,q.y)*smoothstep(${n(P.win.y1)},${n(P.win.y1)}-.09,q.y);
    return mix(in_,opposite(q,d)*mix(.12,1.,bar),w);
   #elif ZONE==1
    float t=d.y>0.?(2.7-o.y)/max(d.y,1e-3):-o.y/min(d.y,-1e-3);vec3 q=o+d*t;vec3 to=lampD-o;float a=max(0.,dot(normalize(to),d));return streetColor*(pow(a,240.)*3.+pow(a,20.)*.5)*amount.y+vec3(.03,.018,.01)*(1.+d.y);
   #else
    vec3 c=mix(vec3(.05,.042,.04),skyAt(d),smoothstep(-.25,.3,d.y));for(int i=0;i<3;i++){vec3 to=(i==0?lampA:i==1?lampB:lampC)-o;float l=length(to),a=max(0.,dot(to/l,d));c+=streetColor*(pow(a,180.)*9.+pow(a,26.)*2.4)/(1.+l*l*.16)*amount.y;}return min(c,vec3(2.));
   #endif
   }
   vec3 tri(sampler2D m,vec3 s,vec3 p){vec3 w=pow(abs(vN),vec3(4.));w/=w.x+w.y+w.z;return texture2D(m,p.zy*s.xy).rgb*w.x+texture2D(m,p.xz*s.xy).rgb*w.y+texture2D(m,p.xy*s.xy).rgb*w.z;}
   void main(){
    vec3 N=normalize(vN),toEye=cameraPosition-vP;float far=length(toEye);vec3 I=toEye/far;
    #ifdef BOTH_SIDES
    if(dot(N,I)<0.)N=-N;
    #endif
    vec3 al=vC;float gloss=vK.x,rough=1.-gloss;int k=int(vK.y+.5);vec3 own=vec3(0.);
    if(k==1){al*=.86+.28*tri(noiseMap,vec3(.45),vP).r;al*=.95+.1*tri(noiseMap,vec3(2.7),vP).r;}
    else if(k==2){vec3 g=abs(N.y)>.7?texture2D(noiseMap,vP.zx*vec2(2.1,.5)).rgb:texture2D(noiseMap,vec2(vP.x+vP.z,vP.y)*vec2(2.1,.5)).rgb;al*=.68+.64*g.g;rough+=.15*g.g;}
    else if(k==3){float f=tri(noiseMap,vec3(3.1),vP).b,q=tri(noiseMap,vec3(1.3),vP).r;al*=(.62+.7*f)*(.8+.4*q);float rim=pow(1.-abs(dot(N,I)),3.);al*=1.+.7*rim;}
    else if(k==4){vec2 q=vP.xz;vec2 a=abs(q)-vec2(4.4,3.8);float edge=max(a.x,a.y);vec3 field=texture2D(tileMap,q/.8).rgb,plain=vec3(.30,.255,.205)*(.7+.6*texture2D(noiseMap,q*.9).r),line=vec3(.09,.105,.115);vec2 g=abs(fract(q/.2)-.5);float grout=smoothstep(.5,.488,max(g.x,g.y));plain*=mix(.6,1.,grout);al=edge<0.?field:edge<.2?mix(line,line*1.6,texture2D(noiseMap,q*2.).r)*mix(.6,1.,grout):plain;
      float worn=texture2D(noiseMap,q*.23).r;al*=.8+.4*worn;rough=.16+.34*worn*worn+(1.-grout)*.3;}
    else if(k==5){vec3 g=tri(chipMap,vec3(1.35),vP);al*=g*1.75;rough=.2+.2*g.r;}
    else if(k==6&&abs(N.y)<.5){bool xs=abs(N.x)>abs(N.z);vec2 q=vec2(xs?vP.z:vP.x,vP.y+40.)/vec2(1.9,2.9),c=floor(q),f=fract(q);float n=hs(c+floor(vC.r*431.)+(xs?17.:3.));float in_=step(.31,f.x)*step(f.x,.64)*step(.36,f.y)*step(f.y,.76)*step(n,.78);al*=.85+.25*tri(noiseMap,vec3(.3),vP).r;al=mix(al,vec3(.018,.024,.036),in_);
      float on=in_*step(.115,n)*step(n,.165);own=mix(streetColor*vec3(1.,1.25,1.5),phoneColor*.55,step(.153,n))*on*(.55+.45*smoothstep(.3,.7,f.y));}
    else if(k==7){vec3 q=tri(noiseMap,vec3(1.9),vP),b=tri(noiseMap,vec3(.21),vP);al*=(.78+.44*q.r)*(.8+.4*b.r);}
    else if(k==8){float q=tri(noiseMap,vec3(1.4),vP).r,b=tri(noiseMap,vec3(.17),vP).r;al*=.65+.7*q;rough=mix(.55,.12,smoothstep(.5,.62,b));gloss*=mix(.35,1.2,smoothstep(.46,.62,b));}
    else if(k==9){vec2 q=vec2(vP.z,vP.y)/.105;vec2 g=abs(fract(q)-.5);float t=smoothstep(.5,.465,max(g.x,g.y)),n=hs(floor(q));al*=mix(.5,.86+.28*n,t);rough=.14;gloss*=t;N.zy+=(n-.5)*vec2(.05,.03);N=normalize(N);}
    else if(k==10){float q=texture2D(noiseMap,vP.xz*.35).r,b=texture2D(noiseMap,vP.xz*.045).r;al*=(.55+.9*q)*(.6+.8*b);}
    #ifdef FLAT
    vec4 e=texture2D(lm,vL);
    #else
    vec4 e=vE;
    #endif
    float open=gain;
    #if ZONE==0
    open=mix(gain,1.8,smoothstep(-4.68,-4.8,vP.z));   // what stands outside the glass is seen as the street is
    #endif
    vec3 L=light(e)*open;{float top=max(L.r,max(L.g,L.b));L/=1.+max(0.,top-1.3)*.55;}float metal=smoothstep(.705,.715,gloss)*step(.06,max(al.r,al.g));
    vec3 c=al*L*(1.-.7*metal)+own;
    if(gloss>.11&&k!=7){vec3 R=reflect(-I,N);float ndv=max(.0,dot(N,I)),f=pow(1.-ndv,5.);vec3 F=mix(vec3(.045+.8*f),al*1.5,metal)*gloss;vec3 m;
     vec3 s=normalize(cross(R,vec3(.31,.9,.23))),t=cross(R,s);float w=rough*.34;m=mirror(vP,R);if(far<9.){m*=.28;m+=mirror(vP,normalize(R+(s+t*.4)*w))*.18;m+=mirror(vP,normalize(R-(s-t*.4)*w))*.18;m+=mirror(vP,normalize(R+(t-s*.4)*w))*.18;m+=mirror(vP,normalize(R-(t+s*.4)*w*.7))*.18;}
     float shut=clamp(dot(L,vec3(.33))*SHUT,.12,1.);c+=min(m,vec3(1.6))*F*shut;}
    #if ZONE==2
    c=mix(c,haze,1.-exp(-far*far*.00016-max(0.,far-14.)*.004));
    #endif
    gl_FragColor=vec4(c,1.);}`;
  const mats=new Map();
  const GAIN=[10.5,1.5,1.25];
  const streets=['#ffa75c','#ffbd7c','#ffa152'].map(c=>col(c,1)),gains=GAIN.map(g=>({value:g}));
  const matter=(zone,{flat=false,two=false,sides=false}={})=>{const key=[zone,flat,two,sides].join();if(!mats.has(key)){
   const m=new T.ShaderMaterial({uniforms:{...u,streetColor:streets[zone],gain:gains[zone],turned:{value:0}},vertexShader:vert,fragmentShader:frag,vertexColors:true,side:sides?T.DoubleSide:T.FrontSide,defines:{ZONE:zone,SHUT:zone===0?'6.':zone===1?'3.':'5.',...(flat&&{FLAT:1}),...(two&&{TWO:1}),...(sides&&{BOTH_SIDES:1})}});if(!two)mats.set(key,m);return m}return mats.get(key)};
  const g=data.grid,n6=g.n[0]*g.n[1]*g.n[2]*6;let cubes=null;
  const dress=(geo,matrix=new T.Matrix4())=>{cubes||=planes(data.cubes,n6);const a=geo.attributes.position,b=geo.attributes.normal,o=new Uint8Array(a.count*4),v=new T.Vector3(),w=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(matrix);
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(matrix);w.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();const q=[v.x,v.y,v.z].map((x,c)=>K.clamp((x-g.a[c])/(g.b[c]-g.a[c])*(g.n[c]-1),0,g.n[c]-1.001)),f=q.map(Math.floor),s=[0,0,0,0];
    for(let k=0;k<8;k++){const d=[k&1,k>>1&1,k>>2],e=d.reduce((p,x,c)=>p*(x?q[c]-f[c]:1-q[c]+f[c]),1);if(!e)continue;const at=(((f[2]+d[2])*g.n[1]+f[1]+d[1])*g.n[0]+f[0]+d[0])*6;[w.x,w.y,w.z].forEach((x,c)=>{const j=(at+c*2+(x<0?1:0))*4;for(let h=0;h<4;h++)s[h]+=e*x*x*Math.pow(cubes[j+h]/255,3)})}
    for(let h=0;h<4;h++)o[i*4+h]=Math.round(255*Math.cbrt(s[h]))}
   geo.setAttribute('lit',new T.BufferAttribute(o,4,true));if(!geo.attributes.look){const l=new Float32Array(a.count*2);for(let i=0;i<a.count;i++)l[i*2]=.2;geo.setAttribute('look',new T.BufferAttribute(l,2))}if(!geo.attributes.color)geo.setAttribute('color',new T.BufferAttribute(new Float32Array(a.count*3).fill(.6),3));return geo};
  const set=(key)=>new T.BufferAttribute(planes(data.sets[key].d,data.sets[key].n),4,true);
  return {matter,dress,set,uniforms:u,gains,dispose(){lm.dispose();for(const n of ['noiseMap','tileMap','chipMap'])u[n].value.dispose()}}
 }
 window.NightMatter={make}
})();
