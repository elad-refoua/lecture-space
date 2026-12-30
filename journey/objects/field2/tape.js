
(() => {
 'use strict';
 window.JourneyObjects.tape={create(ctx){
  const F=window.JourneyField,{T,V,M,PI,TAU,LIT,CLOTH,grid,block,lathe,rod,tube,place}=F,root=new T.Group();
  const H=.62,MX=-.045,W=.47,HM=.405,TILT=-.16,face=place(MX,H+.012,.115,.0,TILT);
  const mat=F.matter({lamp:{at:[MX+.11,H+.13,.30],color:'#ffb060',power:.034},lamp2:{at:[.36,H+.16,-.10],color:'#ffac5c',power:.105}}),b=new F.Press();
  F.table(b,.84,.46,H,M.walnut,{leg:.046});
  const on=(g,m,o,f=face)=>b.add(g,new T.Matrix4().multiplyMatrices(f,m),o);
  on(block(W,HM,.165,.010),place(0,0,-.095),{...M.walnut,along:'x'});on(block(W-.030,HM-.030,.012,.004),place(0,.015,-.010),{color:'#8e9195',m:1,r:.42,shade:(x,y)=>.86+.18*Math.sin(y*900)*Math.sin(y*311)});
  on(block(W-.046,.090,.006,.002),place(0,.026,.000),{color:'#1b1c1f',r:.5});for(const x of [-1,1])for(const y of [.036,HM-.022])on(lathe([[0,0],[.0052,0],[.0044,.0024],[0,.0028]],10),place(x*(W/2-.030),y,-.003,0,PI/2),M.steel);
  for(const x of [-.058,.036]){on(block(.082,.050,.004,.002),place(x,.046,.0050),{color:'#ffdc9c',k:LIT,e:.85,r:.3,shade:(X,Y)=>.55+.6*Math.exp(-Math.pow((X-MX-x)/.035,2))});on(block(.0016,.036,.0012,.0003),place(x-.016,.050,.0095,0,0,.62),{color:'#150f0a',r:.6});on(block(.060,.0016,.0010,.0003),place(x,.079,.0094),{color:'#6d3b1a',r:.6})}
  for(const x of [-.170,.135,.182])on(lathe([[0,0],[.0175,0],[.0175,.006],[.0140,.008],[.0132,.020],[.0115,.022],[0,.022]],24),place(x,.070,.004,0,PI/2),x<0?M.brass:M.brassDull);
  for(let i=0;i<5;i++)on(block(.017,.012,.012,.002),place(-.190+i*.0200,.034,.004),{color:i===4?'#7e3324':'#d8d0bd',r:.4});
  on(block(.112,.040,.020,.006),place(0,.128,-.004),{color:'#2a2c30',m:.6,r:.36});for(const x of [-.034,0,.034])on(block(.018,.022,.007,.002),place(x,.122,.016),M.steel);for(const x of [-.108,.108,-.200])on(lathe([[0,0],[.0085,0],[.0085,.003],[.0052,.004],[.0052,.014],[.0085,.015],[.0085,.018],[0,.018]],16),place(x,.132,-.002,0,PI/2),M.steel);
  const TP={color:'#5b341d',r:.5};on(new T.PlaneGeometry(.2160,.0065),place(0,.1375,.0135),TP);
  const RX=.112,RY=.272,R=.098;const wheel=()=>{const s=new T.Shape();s.absarc(0,0,R,0,TAU);for(let i=0;i<3;i++){const h=new T.Path(),a=i*TAU/3+.30,e=a+TAU/3-.60;h.absarc(0,0,.084,a,e,false);h.absarc(0,0,.036,e,a,true);h.closePath();s.holes.push(h)}const g=new T.ExtrudeGeometry(s,{depth:.0014,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0006,bevelSegments:1,curveSegments:20});return g};
  const reels=[[-1,.074,.4],[1,.058,1.3]].map(([s,pack,turn])=>{const g=new T.Group(),p=new F.Press();p.add(wheel(),place(0,0,.013),{color:'#c6c9cc',m:1,r:.24});p.add(new T.CylinderGeometry(R,R,.0012,36),place(0,0,.001,0,PI/2),{color:'#a9acb0',m:1,r:.34});p.add(new T.CylinderGeometry(pack,pack,.0085,44),place(0,0,.0070,0,PI/2),{color:'#4a2a18',r:.42});p.add(lathe([[0,0],[.020,0],[.020,.006],[.0125,.008],[.0100,.018],[0,.019]],20),place(0,0,.0135,0,PI/2),M.brass);
   for(let i=0;i<3;i++)p.add(block(.0035,.0105,.004,.001),place(Math.cos(i*TAU/3)*.0125,Math.sin(i*TAU/3)*.0125-.005,.022),M.brass);
   g.applyMatrix4(new T.Matrix4().multiplyMatrices(face,place(s*RX,RY,.002)));g.userData.turn=turn;g.rotateZ(turn);root.add(g);g.updateMatrixWorld(true);const m=p.build(mat,root,{name:'reel',parent:g});
   return {g,m}});
  const L=[.335,H,-.125];b.add(lathe([[0,0],[.052,0],[.055,.006],[.047,.013],[.014,.020],[.0075,.034],[.0065,.120],[.0065,.170],[0,.170]],30),place(...L),M.brass);b.add(lathe([[.082,.128],[.0825,.129],[.054,.236],[.0535,.236]],40),place(...L),{color:'#ffb066',k:LIT,e:.95,r:.9,shade:(x,y)=>.45+.95*Math.exp(-Math.pow((y-H-.172)/.045,2))});
  const K=place(.265,0,-.90,-.42),wood={...M.walnut,color:'#7a4f30'};b.frame=K;b.add(block(.45,.030,.43,.010),place(0,.440,0),wood);b.add(block(.41,.022,.39,.010),place(0,.470,.003),{color:'#6d4a3a',k:CLOTH,r:.95});
  for(const x of [-1,1]){b.add(rod(.014,.019,.44,12),place(x*.190,0,.180),{...wood,along:'y'});b.add(tube([[x*.195,0,-.200],[x*.190,.44,-.190],[x*.186,.72,-.215],[x*.180,.985,-.270]],.0165,14,8),null,{...wood,along:'y'});b.add(rod(.009,.009,.37,8),place(x*.192,.18,-.190,0,PI/2),{...wood,along:'z'});b.add(tube([[x*.190,.45,.165],[x*.200,.640,.150],[x*.200,.665,.05],[x*.190,.668,-.200]],.0135,18,9),null,{...wood,along:'z'})}
  b.add(grid(14,4,(u,v)=>{const x=(u-.5)*.36;return [x,.90+v*.095,-.258+.035*Math.pow(x/.18,2)]}),null,{...wood,along:'x'});for(let i=0;i<4;i++){const x=(i-1.5)*.078;b.add(tube([[x,.47,-.195],[x,.70,-.205+.02*Math.abs(x)*4],[x,.91,-.245]],.0072,12,7),null,{...wood,along:'y'})}b.frame=null;
  const RY0=1.475,SP=.0168,N=56,X0=-(N-1)*SP/2-.02,RZ=-.030;for(const x of [X0-.030,-X0-.040+.030])b.add(tube([[x,H,-.180],[x,H+.55,-.180],[x,RY0-.02,-.120],[x,RY0,RZ]],.0048,26,8),null,M.brassDull);b.add(rod(.0022,.0022,(N-1)*SP+.060,8),place(X0-.030,RY0,RZ,0,0,-PI/2),M.brassDull);
  const body=b.build(mat,root,{name:'tape recorder'});
  const rowMat=new T.MeshStandardMaterial({color:'#ffffff',metalness:.55,roughness:.38,emissive:'#5a4a38',emissiveIntensity:.35}),reeds=new T.InstancedMesh(new T.CapsuleGeometry(.0050,1,2,7),rowMat,N),pew=new T.Color('#c3c8cf'),gold=new T.Color('#f0a63c'),col=new T.Color(),jit=F.chance(56);
  const bars=Array.from({length:N},(_,i)=>{const env=.35+.65*Math.abs(Math.sin(i*.37))*(.55+.45*Math.sin(i*.11+1)),len=Math.max(.045,.31*env),stands=i%8<3;return {len,stands,lean:.13+(jit()-.5)*.16,x:X0+i*SP,sag:1+.12*jit()}});
  function heal(k=0,t=0){bars.forEach((q,i)=>{const e=q.stands?1:F.T.MathUtils.smoothstep(k*1.6-i/N*.6,0,1),len=q.len*(q.stands?1:.42+.58*e),a=q.stands?0:(1-e)*(q.lean+.05*Math.sin(t*1.3+i)),drop=(1-e)*len*.5*q.sag,y=RY0-drop*Math.cos(a);
   const m=place(q.x+Math.sin(a)*drop,y,RZ+.004,0,(1-e)*.30,a,[1,len,1]);reeds.setMatrixAt(i,m);col.copy(pew).lerp(gold,k);if(!q.stands)col.multiplyScalar(.42+.58*e);reeds.setColorAt(i,col)});reeds.instanceMatrix.needsUpdate=true;reeds.instanceColor.needsUpdate=true}
  heal(0);reeds.name='56 reeds';reeds.castShadow=true;reeds.frustumCulled=false;root.add(reeds);
  const halo=F.glow('#ffab5a',.52,[L[0],H+.18,L[2]+.05],.34);root.add(halo);
  root.add(F.shades([[0,.014,0,1.15,.80,.75],[.265,.013,-.90,.72,.70,.65,1],[MX,H+.0012,.05,.56,.30,.6],[L[0],H+.0012,L[2],.17,.17,.5,1]]));
  let lit=1;const glows=[halo].map(h=>[h,h.material.opacity]);
  return {root,heal,parts:{body,reels,reeds,halo,mat,count:N},footprint:{r:.6,h:1.7},focus:[0,1.05,0],
   shots:{object:{eye:[.02,1.36,2.20],aim:[-.01,1.05,-.05],fov:40},close:{eye:[-.05,1.12,1.15],aim:[-.04,.86,.05],fov:40}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;const l=window.JourneyParts.wonders?.field?.dimmed.lamp??1;if(l!==lit){lit=l;mat.uniforms.uK.value.set(l,l);for(const [h,o] of glows)h.material.opacity=o*l}}}
 }}
})();
