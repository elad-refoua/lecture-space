
window.JourneyDoubleThings=(() => {
 'use strict';
 const {T,V,clamp,ease,canvasTexture,soft,merge}=window.JourneyKit;
 const I=()=>new T.Matrix4(),C=h=>new T.Color(h);
 function shop(){
  const g=window.JourneyParts.garden;if(g?.builder&&g.material)return {builder:g.builder,wood:(m,p)=>g.material('wood',m,p),metal:(m,p)=>g.material('metal',m,p)};
  const std=o=>new T.MeshStandardMaterial({vertexColors:true,...o});
  return {wood:()=>std({roughness:.6}),metal:()=>std({roughness:.4,metalness:.5}),builder(){const parts=[];return {box(M,x,y,z,w,h,d,color){parts.push({geo:new T.BoxGeometry(w,h,d),at:[x,y,z],color})},bar(M,pts,r,n,color){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=a.distanceTo(b);parts.push({geo:new T.CylinderGeometry(r,r,l,n),at:a.clone().lerp(b,.5).toArray(),color})}},geometry:()=>merge(parts).geometry}}}
 }
 const add=(root,geo,mat,cast=true)=>{const m=new T.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;root.add(m);return m};
 const light=o=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,...o});
 const TOP=1.035;
 function lectern(root){
  const s=shop(),b=s.builder(),M=I(),oak=C('#75603f'),dark=C('#4f3f2b'),pale=C('#84704e');
  b.box(M,0,.03,0,.50,.06,.40,dark,.012);b.box(M,0,.075,0,.40,.03,.30,oak,.008);
  for(const x of [-1,1])b.box(M,x*.200,.55,-.005,.032,.92,.20,oak,.008);
  b.box(M,0,.565,.098,.43,.82,.010,C('#2c2218'),0);
  for(let i=0;i<3;i++)b.box(M,(i-1)*.146,.565,.115,.140,.82,.022,[pale,oak,pale][i],.006);
  b.box(M,0,.975,.125,.50,.045,.040,dark,.006);b.box(M,0,.165,.125,.50,.050,.040,dark,.006);
  b.box(M,0,TOP-.018,0,.58,.036,.44,oak,.010);b.box(M,0,TOP-.044,0,.52,.020,.38,dark,.004);
  add(root,b.geometry(),s.wood({key:'lectern'},{roughness:.82}));
  const p=shop().builder();[[.0,0],[.10,.004],[-.05,.008]].forEach(([a,y])=>p.box(new T.Matrix4().makeRotationY(a).setPosition(.09,TOP+.003+y,-.02),0,0,0,.21,.003,.297,C('#efe6d4'),0));
  add(root,p.geometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));
  const under=new T.Mesh(new T.PlaneGeometry(1.15,1.0),new T.MeshBasicMaterial({map:soft(),color:'#0a0806',transparent:true,opacity:.7,depthWrite:false}));under.rotation.x=-Math.PI/2;under.position.y=.012;under.renderOrder=1;root.add(under);
  return {top:TOP}
 }
 function glass(root,[x,z]){
  const R=.047,H=.158,W=.108,g=new T.Group();g.position.set(x,TOP,z);root.add(g);
  const U={A:{value:0},t:{value:0},sky:{value:C('#8fa8c8')},sun:{value:new T.Color(1.7,1.25,.75)}};
  const vert='varying vec3 n,e,q;uniform float A,t;void main(){q=position;vec3 p=position;p.x+=A*.0011*sin(t*71.);n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(p,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
  const wall=new T.Mesh(new T.CylinderGeometry(R,R*.86,H,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:vert,
   fragmentShader:'varying vec3 n,e,q;uniform vec3 sky,sun;uniform float A,t;void main(){float f=1.-abs(dot(normalize(n),e));float g=smoothstep(.10,.0,abs(n.x+.55+A*.05*sin(t*47.)))*.9+smoothstep(.05,.0,abs(n.x-.72))*.5;float lip=smoothstep(.066,.078,q.y);gl_FragColor=vec4(mix(sky*.8,sun,clamp(g,0.,1.)),clamp(pow(f,2.2)*.75+g*.6+lip*.55+.05,0.,1.));}'}));
  wall.position.y=H/2;wall.renderOrder=8;g.add(wall);
  const water=new T.Mesh(new T.CylinderGeometry(R*.94,R*.83,W,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:vert,
   fragmentShader:'varying vec3 n,e,q;uniform vec3 sky,sun;uniform float A,t;void main(){float f=1.-abs(dot(normalize(n),e));float w=.5+.5*sin(q.y*170.+sin(q.x*60.+t*13.)*.9-t*29.);float up=smoothstep(-.054,.054,q.y);vec3 c=mix(sky*.42,sky*1.15,up*.6+f*.5);c+=sun*(smoothstep(.22,.0,abs(n.x+.30))*.55+A*w*w*1.1);gl_FragColor=vec4(c,.62+.25*f);}'}));
  water.position.y=W/2+.006;water.renderOrder=6;g.add(water);
  const skin=new T.Mesh(new T.CircleGeometry(R*.94,40),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 p;uniform vec3 sky,sun;uniform float A,t;void main(){float r=length(p)/.044;float w=sin(r*17.-t*34.)*A;gl_FragColor=vec4(sky*1.1+sun*max(0.,w)*1.4+sun*.25*smoothstep(.25,.0,abs(r-.93)),.86);}'}));
  skin.rotation.x=-Math.PI/2;skin.position.y=W+.006;skin.renderOrder=7;g.add(skin);
  const net='float net(vec2 p,float t,float A){vec2 q=p*7.;q+=vec2(sin(q.y*1.7+t*(.0+13.*A)),cos(q.x*1.9-t*(.0+11.*A)))*(.35+.5*A);float a=abs(sin(q.x+sin(q.y*1.3)));float b=abs(sin(q.y*1.1+cos(q.x*1.2)));return pow(1.-min(a,b),mix(1.6,4.5,A));}';
  const pool=(w,h,power,bands)=>new T.Mesh(new T.PlaneGeometry(w,h),light({uniforms:{...U,k:{value:power}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:bands?'varying vec2 q;uniform vec3 sun;uniform float t,k;void main(){float e=(1.-q.x*q.x)*(1.-q.y*q.y);float y=q.y*13.+sin(q.x*3.1+t*7.)*1.3+sin(q.x*5.3-t*11.)*.5;float s=pow(.5+.5*sin(y+t*3.),5.)+.35*pow(.5+.5*sin(y*1.7-t*5.),6.);gl_FragColor=vec4(sun*s,k*e*e);}':net+'varying vec2 q;uniform vec3 sun;uniform float A,t,k;void main(){float r=length(q);if(r>1.)discard;float s=net(q,t,A)*(.10+2.6*A)+.20;gl_FragColor=vec4(sun*s,k*pow(1.-r,1.3));}'}));
  const flat=pool(.26,.22,.6);flat.rotation.x=-Math.PI/2;flat.position.set(.07,.0025,-.05);flat.renderOrder=5;g.add(flat);
  const front=pool(.30,.52,.0,true);front.position.set(.10,-.235,.145-z);front.renderOrder=5;g.add(front);
  let went=1e3;
  return {tremble(){went=0},still(){went=1e3;U.A.value=front.material.uniforms.k.value=0},get amount(){return U.A.value},
   update(dt){if(went>6){U.A.value=front.material.uniforms.k.value=0;return}went+=dt;U.t.value+=dt;U.A.value=clamp(went/.06)*Math.exp(-went*.85)*(1-ease((went-3)/2));front.material.uniforms.k.value=.6*Math.min(1,U.A.value*1.5)},
   sky(c){U.sky.value.copy(c)}}
 }
 function plates(root,{at=[1.88,0],size=[1.48,.37],high=[1.86,1.42,.98],rtl=true,eye=[0,1.5,5.2]}={}){
  const s=shop(),wood=s.wood({key:'plate'}),cord=new T.MeshStandardMaterial({color:'#2f241b',roughness:1}),[w,h]=size,list=[];
  const paint=(c,W,H,n,text)=>{
   const g=c.createRadialGradient(W*.5,H*.46,H*.1,W*.5,H*.5,W*.62);g.addColorStop(0,'#fff4dc');g.addColorStop(.6,'#fbe6bd');g.addColorStop(1,'#e2b878');c.fillStyle=g;c.fillRect(0,0,W,H);
   c.fillStyle=c.strokeStyle='#241710';c.textBaseline='middle';c.direction=rtl?'rtl':'ltr';const r=H*.31,x=rtl?W-H*.52:H*.52;
   c.beginPath();c.arc(x,H*.5,r,0,7);c.fill();c.fillStyle='#fff0d2';c.textAlign='center';c.font=`800 ${H*.44}px Assistant,"Segoe UI",Arial,sans-serif`;c.fillText(String(n),x,H*.535);
   c.fillStyle='#241710';let f=H*.56;const room=W-H*1.18;const font=()=>c.font=`700 ${f}px Assistant,"Segoe UI",Arial,sans-serif`;font();while(c.measureText(text).width>room&&f>20){f*=.96;font()}
   c.textAlign=rtl?'right':'left';c.fillText(text,rtl?W-H*1.0:H*1.0,H*.53)
  };
  high.forEach((y,i)=>{
   const g=new T.Group(),z=at[1]-i*.10,near=(eye[2]-z)/(eye[2]-at[1]);g.scale.setScalar(near);g.position.set(eye[0]+(at[0]-eye[0])*near,y=eye[1]+(y-eye[1])*near,z);g.visible=false;root.add(g);
   const b=s.builder(),oak=C('#7a5636'),M=I(),e=.030;
   for(const k of [-1,1]){b.box(M,0,k*(h/2+e/2),0,w+2*e,e,.040,oak,.006);b.box(M,k*(w/2+e/2),0,0,e,h,.040,oak,.006)}
   b.box(M,0,0,-.012,w,h,.006,oak,0);add(g,b.geometry(),wood);
   const cords=merge([-1,1].map(k=>({geo:new T.CylinderGeometry(.0045,.0045,4,6),at:[k*w*.40,h/2+2.02,0],color:'#33281e'})),cord);g.add(cords);
   const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:'#8d8677',roughness:.95,emissive:'#ffffff',emissiveIntensity:.5}));face.position.z=.006;g.add(face);
   list.push({g,face,y,n:i+1,text:null,a:0,want:0,delay:0,lit:.5,swing:0})
  });
  const write=p=>{p.face.material.map?.dispose();const t=canvasTexture(1536,Math.round(1536*h/w),(c,W,H)=>paint(c,W,H,p.n,p.text));t.anisotropy=8;p.face.material.map=p.face.material.emissiveMap=t;p.face.material.needsUpdate=true};
  const mark=new T.Group();{const e=.062,W=w+.075,Hh=h+.075,red={geo:new T.BoxGeometry(1,1,1)},parts=[];
   for(const k of [-1,1]){parts.push({...red,at:[0,k*Hh/2,0],scale:[W+e,e,.05]},{...red,at:[k*W/2,0,0],scale:[e,Hh+e,.05]})}
   const tri=new T.Shape();const d=rtl?1:-1;tri.moveTo(d*(W/2+.07),0);tri.lineTo(d*(W/2+.26),.135);tri.lineTo(d*(W/2+.26),-.135);tri.closePath();
   parts.push({geo:new T.ExtrudeGeometry(tri,{depth:.05,bevelEnabled:false}),at:[0,0,-.025]});
   const m=merge(parts,new T.MeshStandardMaterial({color:'#d5381c',roughness:.6,emissive:'#e23a18',emissiveIntensity:.75,side:T.DoubleSide}));m.castShadow=m.receiveShadow=false;mark.add(m)}
  mark.visible=false;root.add(mark);const M={n:1,at:1,on:false,k:0};
  const spot=(v,f)=>{const a=list[Math.floor(v)-1],b=list[Math.min(list.length,Math.ceil(v))-1],q=v%1;return f(a)*(1-q)+f(b)*q};
  const point=()=>{const g=M.at;mark.visible=M.k>0;
   const z=at[1]+.045,on=f=>spot(g,p=>{const q=p.g.position,k=(eye[2]-z)/(eye[2]-q.z);return f(q,k,p)});
   mark.position.set(on((q,k)=>eye[0]+(q.x-eye[0])*k),on((q,k)=>eye[1]+(q.y-eye[1])*k),z);mark.scale.setScalar(on((q,k,p)=>p.g.scale.x*k)*(1+.12*(1-ease(M.k))))};
  document.fonts?.load('700 60px Assistant','א').then(()=>list.forEach(p=>p.text&&write(p)),()=>{});
  const place=p=>{const e=ease(p.a);p.g.visible=p.a>0;p.g.position.y=p.y+(1-e)*2.9;p.g.rotation.z=p.swing;p.face.material.emissiveIntensity=p.lit;p.face.material.color.setScalar(.10+.50*p.lit)};
  const lit=p=>M.on&&M.k>0?(M.n===p.n?.84:.20):p.base??.52;
  return {list,
   words(texts){texts.forEach((t,i)=>{if(list[i]&&list[i].text!==t){list[i].text=t;write(list[i])}})},
   show(on,chosen,jump){list.forEach((p,i)=>{const w=on[i]?1:0;if(w!==p.want)p.delay=jump?0:w?i*.22:.10*i;p.want=w;p.base=chosen===i+1?.80:.52;if(jump){p.a=w;p.swing=0;p.lit=p.base}place(p)})},
   mark(n,jump){if(n){if(!M.on)M.at=n;M.n=n;M.on=true}else M.on=false;if(jump){M.at=n||M.at;M.k=M.on?1:0;for(const p of list)p.lit=lit(p);list.forEach(place);point()}},
   get hanging(){return list.some(p=>p.want)&&list.every(p=>p.a===p.want)},get marked(){return M.on&&M.k>0?M.n:0},
   update(dt,t){for(const p of list){
    if(p.delay>0)p.delay-=dt;else if(p.a!==p.want){p.a=clamp(p.a+Math.sign(p.want-p.a)*dt/1.25);p.when=t}
    p.lit+=(lit(p)-p.lit)*(1-Math.exp(-dt*7));const q=t-(p.when??-99);p.swing=p.want&&p.a===1&&q<5?.012*Math.exp(-q*1.1)*Math.sin(q*4.2+p.n):0;place(p)}
    const up=M.on&&list.every(p=>p.a===p.want);M.k=clamp(M.k+(up?dt/.25:-dt/.2));M.at+=(M.n-M.at)*(1-Math.exp(-dt*11));if(Math.abs(M.n-M.at)<.002)M.at=M.n;point()},
   hit(ray){const f=list.filter(p=>p.want&&p.a>.6).map(p=>p.face),x=f.length&&ray.intersectObjects(f,false)[0];return x?list.find(p=>p.face===x.object).n:0}}
 }
 return {lectern,glass,plates,TOP}
})();
