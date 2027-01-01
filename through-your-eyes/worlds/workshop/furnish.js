
(() => {
 'use strict';
 const W=window.JourneyWorkshop=window.JourneyWorkshop||{};
 W.HOOPS=[{r:1.5,z:1.4,thick:.075,deep:.24,stain:'#8a5fc4'},{r:1.04,z:-1.6,thick:.056,deep:.18,stain:'#d9693a'},{r:.625,z:-3.5,thick:.04,deep:.13,stain:'#e0b02c'},{r:.258,z:-4.4,thick:.026,deep:.085,stain:'#2f86c9'}];
 W.TOP=1.05;
 W.furnish=(C,root,house)=>{
  const {T,V,PI,chance,mats,batch,board,turned,rod,between,hoop,glass,color,smooth}=C,r=chance(5),{X,Z,H}=W.size,parts={},shade=[];
  const oak=batch(mats.oak,{seed:31}),brass=batch(mats.brass,{seed:32}),stone=batch(mats.stone,{seed:33,uv:.45}),iron=batch(mats.iron,{seed:34}),plain=batch(mats.plain,{seed:35}),china=batch(mats.china,{seed:36});
  const OAK='#caa374',PALE='#dabb90',DARK='#a88155',B='#b58a45';
  {const top=W.TOP,z0=1.75,z1=-4.75,l=z0-z1,zc=(z0+z1)/2;
   for(let i=0;i<4;i++)oak.add(board(.222,.085,l,.014,1.42),{at:[-.3375+i*.225,top-.0425,zc],color:i%2?PALE:OAK,grain:2,tone:.1});
   for(const s of [-1,1])oak.add(board(.05,.13,l-.3,.01),{at:[s*.36,top-.15,zc],color:DARK,grain:2});
   for(const z of [z0-.42,zc+.05,z1+.42]){for(const s of [-1,1]){between(oak,h=>board(.105,h,.105,.016,1.3),[s*.4,0,z],[s*.31,top-.09,z],{color:OAK,grain:1})}oak.add(board(.72,.1,.075,.012),{at:[0,top-.14,z],color:DARK});oak.add(board(.74,.085,.07,.012,1.3),{at:[0,.27,z],color:OAK})}
   for(let i=0;i<3;i++)oak.add(board(.2,.032,l-.7,.008,1.2),{at:[-.21+i*.21,.335,zc],color:DARK,grain:2});
   for(const s of [-1,1])brass.add(new T.BoxGeometry(.012,.008,l-.2),{at:[s*.045,top+.002,zc],color:B});for(const z of [z0-.1,z1+.1])brass.add(board(.15,.022,.022,.005),{at:[0,top+.009,z],color:B});
   shade.push([-.55,z1,.55,z0,.62]);
   const d=[.27,top,.95];between(brass,h=>board(.012,h,.02,.004),[d[0]-.03,top+.012,d[2]+.02],[d[0]+.07,top+.02,d[2]-.42],{color:B});between(iron,h=>rod(.007,h,6,.002),[d[0]-.03,top+.012,d[2]+.02],[d[0]-.12,top+.012,d[2]-.4],{color:'#59605c'});brass.add(rod(.017,.03,14),{at:[d[0]-.03,top+.017,d[2]+.02],color:B});
   oak.add(rod(.0045,.17,6),{at:[-.3,top+.005,.62],turn:[PI/2,0,.5],color:'#c98d2e'});for(let i=0;i<3;i++)plain.add(rod(.0075,.06+r()*.03,8),{at:[-.31+i*.05,top+.008,.2-i*.07],turn:[PI/2,0,r()*3],color:'#f3efe4'});
   for(let i=0;i<9;i++){const n=20,p=[],q=[.03+r()*.02,1.2+r()],y=.36;for(let k=0;k<=n;k++){const a=k/n*q[1]*6.28;p.push(V(Math.cos(a)*q[0]*(1-k/n*.45),Math.sin(a)*q[0]*(1-k/n*.45),k/n*.05))}
    const c=new T.CatmullRomCurve3(p),pos=[],idx=[];for(let k=0;k<=n;k++){const v=c.getPoint(k/n);pos.push(v.x,v.y,v.z-.012,v.x,v.y,v.z+.012);if(k<n)idx.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    plain.add(g,{at:[(r()-.5)*.5,y+q[0],1.0-r()*1.6],turn:[0,r()*6,0],color:'#dcb67e'})}
   parts.hoops=W.HOOPS.map((h,i)=>{const g=new T.Group(),b=batch(mats.oak,{seed:50+i}),m=batch(mats.brass,{seed:60+i}),a=.3*(1+i*.18);
    b.add(hoop(h.r,h.thick,h.deep,{stain:h.stain,wood:i%2?'#dcb988':'#cfa877',seg:[132,108,84,56][i]}),{at:[0,h.r,0],own:1,tone:0});
    b.add(hoop(h.r-h.thick*.98,h.thick*.62,h.deep*.96,{stain:h.stain,wood:'#bb915f',seg:20,from:-PI/2-a,to:-PI/2+a}),{at:[0,h.r,0],own:1,tone:0});
    for(const s of [-1,1])for(const k of [.35,.8]){const q=-PI/2+s*a*k,R=h.r-h.thick*1.62;for(const e of [-.26,.26])m.add(new T.SphereGeometry(h.thick*.14,8,5),{at:[Math.cos(q)*R,h.r+Math.sin(q)*R,e*h.deep],color:B})}
    const w=.09+h.r*.075,c=h.deep/2+.012;for(const s of [-1,1])m.add(board(w,.05+h.r*.03,.013,.005),{at:[0,.028+h.r*.012,s*c],color:B});m.add(board(w*.7,.012,h.deep+.05,.004),{at:[0,.004,0],color:'#8f6c34'});
    b.done(g,'hoop '+(i+1));m.done(g,'shoe '+(i+1));g.position.set(0,top,h.z);root.add(g);return g});
   const y=2.32,zs=-5.72;oak.add(board(1.5,.045,.34,.012,1.35),{at:[0,y,zs],color:OAK});for(const s of [-1,1]){between(iron,h=>rod(.008,h,6),[s*.62,y,zs+.1],[s*.62,4.7,zs-.42],{color:'#39423f'});iron.add(board(.02,.02,.34,.004),{at:[s*.62,y-.032,zs],color:'#39423f'})}
   parts.cat=W.cat(C,[0,y+.0225,zs+.01]);root.add(parts.cat.root)}
  {const x=-5.72,z0=-2.95,z1=.62,w=.82,zc=(z0+z1)/2,l=z1-z0,y=1;
   stone.add(board(w,.075,l,.022,1.12),{at:[x,y-.0375,zc],color:'#ebe2cf',tone:0});
   for(let i=0;i<4;i++){const z=z0+.09+(l-.18)*(i+.5)/4,q=(l-.18)/4;oak.add(board(.6,.8,q-.012,.012,1.18),{at:[x-.02,.51,z],color:'#c39c6c',grain:1,tone:.08});oak.add(board(.014,.62,q-.2,.006,1.25),{at:[x+.285,.51,z],color:'#cfab7c',grain:1});for(const [a,b,c,e] of [[.72,q-.05,.51+.345,0],[.72,q-.05,.51-.345,0]])oak.add(board(.016,.08,b,.005,1.2),{at:[x+.287,c,z],color:'#b98f5e',grain:2});brass.add(new T.SphereGeometry(.017,12,8),{at:[x+.315,.62,z+(i%2?-1:1)*(q/2-.09)],color:B})}
   oak.add(board(.52,.1,l-.12,.01),{at:[x-.04,.06,zc],color:'#6d4a2a',grain:2});shade.push([x-.5,z0,x+.36,z1,.66]);
   const zs=[-1.82,-1.2,-.58],cx=-5.5,glassMat=glass({bar:[9,9],milk:.012,shine:.8,tone:'#eef7f6'}),names=['tea','coffee','water'];parts.lifts=[];
   const tumbler=(r0,r1,h,t=.006)=>turned([[0,0],[r0-.006,0],[r0,.006],[r1,h-.002],[r1-t*.5,h],[r1-t,h-.003],[r0-t,.018],[0,.016]],40);
   zs.forEach((z,i)=>{const g=new T.Group(),br=batch(mats.brass,{seed:70+i}),c=batch(mats.china,{seed:73+i,receive:false}),s=1.8;
    br.add(turned([[0,-.36],[.026,-.36],[.026,-.002],[.158,-.002],[.172,.002],[.176,.007],[.172,.0115],[.16,.0125],[.157,.0095],[0,.0095]],44),{color:'#c0954c'});br.done(g,'plate '+names[i]);
    const y0=.0115,add=(geo,mat,order,at=[0,y0,0])=>{const m=new T.Mesh(geo,mat);m.position.set(...at);m.renderOrder=order;g.add(m);return m};
    if(i===1){c.add(turned([[0,0],[.045,0],[.05,.004],[.086,.013],[.092,.017],[.09,.02],[.05,.011],[0,.01]].map(([a,b])=>[a*s,b*s]),44),{at:[0,y0,0],color:'#f4efe4',tone:0});
     c.add(turned([[0,.012],[.026,.012],[.028,.016],[.047,.036],[.056,.066],[.057,.078],[.0545,.0785],[.053,.066],[.044,.038],[.02,.02],[0,.02]].map(([a,b])=>[a*s,b*s]),44),{at:[0,y0,0],color:'#f7f3ea',tone:0});
     c.add(new T.TorusGeometry(.0205*s,.0052*s,10,26,PI*1.25),{at:[0,y0+.05*s,-.0565*s],turn:[0,PI/2,0],q:new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-PI*.62))),color:'#f7f3ea',tone:0});
     c.add(new T.TorusGeometry(.0556*s,.0015*s,8,48),{at:[0,y0+.0782*s,0],turn:[PI/2,0,0],color:'#fbf8f0',tone:0});
     c.add(turned([[0,.0675],[.036,.0676],[.044,.068]].map(([a,b])=>[a*s,b*s]),40),{at:[0,y0,0],color:'#4a2a16',tone:0});c.add(turned([[.043,.0682],[.0515,.0688]].map(([a,b])=>[a*s,b*s]),40),{at:[0,y0,0],color:'#a8713c',tone:0})}
    else{const h=(i?.108:.1)*s,r0=(i?.03:.028)*s,r1=(i?.039:.041)*s,fill=(i?.082:.08)*s,a=r0-.0065,b=r0+(r1-r0)*fill/h-.0065;
     const liquid=new T.MeshStandardMaterial(i?{color:'#cfe6ea',roughness:.05,transparent:true,opacity:.36,emissive:'#9cc4cc',emissiveIntensity:.12}:{color:'#a9540f',roughness:.08,transparent:true,opacity:.9,emissive:'#c8691c',emissiveIntensity:.42});
     const v=add(turned([[0,.017],[a,.017],[b,fill],[b*.98,fill+.0006],[0,fill-.0004]],40),liquid,5);v.castShadow=false;
     const q=add(tumbler(r0,r1,h),glassMat,6);c.add(new T.TorusGeometry(r1-.003,.0026,8,44),{at:[0,y0+h-.002,0],turn:[PI/2,0,0],color:'#e6efec',tone:0});
     if(!i){const leaf=(p,yaw,tilt,k)=>{const n=new T.SphereGeometry(1,10,6);c.add(n,{at:p,turn:[tilt,yaw,0],scale:[.011*k,.0022*k,.02*k],color:'#5c8a3a',tone:.2})};for(const [a,y1,t,k] of [[.3,.004,-.5,1.3],[2.2,.0,-.35,1.2],[4.1,.006,-.6,1.35],[5.3,.016,-.9,1.1],[1.2,.022,-1.0,1.0]])leaf([Math.sin(a)*.017,y0+fill+y1+.006,Math.cos(a)*.017],a,t,k);c.add(rod(.0021,.07,6),{at:[.004,y0+fill-.012,.002],turn:[.2,0,.12],color:'#6f8c45'})
      c.add(new T.TorusGeometry(.019*s,.0042*s,10,26,PI*1.2),{at:[0,y0+h*.52,-(r1-.002)],q:new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-PI*.6))),color:'#dfeae6',tone:0})}
     else for(let k=0;k<3;k++)add(board(.026,.026,.026,.005,1),new T.MeshStandardMaterial({color:'#f3fbfb',roughness:.12,transparent:true,opacity:.34}),5,[Math.sin(k*2.3)*.017,y0+fill-.014+k*.003,Math.cos(k*2.3)*.017]).rotation.set(k,k*2,k*.7)}
    c.done(g,names[i]);g.position.set(cx,y,z);root.add(g);parts.lifts.push(g)});
   for(let i=0;i<4;i++)plain.add(board(.3-i*.004,.013,.24,.006,1),{at:[-5.78,y+.007+i*.0135,.3],turn:[0,.12,0],color:i%2?'#e9e0cc':'#f0e8d6',tone:.03})}
  {const zi=Z-.13,h=house.hatch,f=house.frost;
   const frame=(x,y0,w,hh,t,d,c)=>{for(const s of [-1,1])oak.add(board(t,hh+t,d,.012,1.3),{at:[x+s*(w/2+t/2),y0+(hh+t)/2,zi+.03],color:c,grain:1});oak.add(board(w+t*2+.08,t,d+.03,.012,1.3),{at:[x,y0+hh+t/2,zi+.03],color:c})};
   frame(h.x,h.y-h.h/2,h.w,h.h,.075,.12,OAK);oak.add(board(h.w+.3,.05,.26,.016,1.35),{at:[h.x,h.y-h.h/2-.025,zi-.09],color:PALE});for(const s of [-1,1])oak.add(board(.05,.13,.17,.01),{at:[h.x+s*.24,h.y-h.h/2-.11,zi-.075],color:DARK,grain:1});
   parts.flap=new T.Group();{const b=batch(mats.oak,{seed:80}),m=batch(mats.brass,{seed:81});for(let i=0;i<3;i++)b.add(board(h.w-.012,h.h/3-.006,.026,.006,1.3),{at:[0,-h.h/6-i*h.h/3,0],color:'#c79a62',tone:.1});m.add(rod(.011,h.w-.06,10),{at:[0,-.002,-.014],turn:[0,0,PI/2],color:B});m.add(turned([[0,0],[.012,0],[.009,.012],[.018,.024],[.016,.034],[0,.037]],16),{at:[0,-h.h*.72,-.012],turn:[-PI/2,0,0],color:B});b.done(parts.flap,'flap');m.done(parts.flap,'flap brass')}parts.flap.position.set(h.x,h.y+h.h/2-.004,zi+.03);root.add(parts.flap);
   brass.add(board(.26,.012,.05,.004),{at:[h.x,h.y-h.h/2+.004,zi-.03],color:'#8f6c34'});
   iron.add(new T.TorusGeometry(.14,.011,8,20,PI*.55),{at:[h.x,2.05,zi-.14],turn:[0,PI/2,PI*.0],color:'#39423f'});iron.add(turned([[.012,.1],[.03,.095],[.045,.06],[.13,.012],[.136,0],[.128,.004],[.04,.05],[.0,.06]],30),{at:[h.x,1.96,zi-.27],color:'#3d5a50',tone:0});china.add(new T.SphereGeometry(.033,16,10),{at:[h.x,1.975,zi-.27],color:'#f7efd9'});brass.add(turned([[0,0],[.05,0],[.045,.015],[0,.02]],20),{at:[h.x,2.19,zi],turn:[-PI/2,0,0],color:B});
   frame(f.x,0,f.w,f.h,.09,.14,OAK);{const d=.045,wd=f.w-.02;for(const s of [-1,1])oak.add(board(.095,f.h-.02,d,.012,1.3),{at:[f.x+s*(wd/2-.0475),f.h/2,zi+.05],color:PALE,grain:1});for(const [y,q] of [[f.h-.06,.1],[.98,.09],[.13,.24]])oak.add(board(wd-.19,q,d,.01,1.3),{at:[f.x,y,zi+.05],color:PALE});oak.add(board(wd-.19,.66,.02,.006,1.15),{at:[f.x,.59,zi+.055],color:'#c0935c',grain:1});
    parts.frost=new T.Mesh(new T.PlaneGeometry(wd-.18,.98),new T.ShaderMaterial({uniforms:{light:{value:1}},vertexShader:'varying vec2 u0;void main(){u0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec2 u0;uniform float light;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 c=mix(vec3(.50,.55,.34),vec3(.80,.86,.86),smoothstep(.12,.62,u0.y+.1*n(u0*vec2(5.,2.))));c*=.9+.12*n(u0*46.);vec2 e=min(u0,1.-u0);c*=.72+.28*smoothstep(0.,.12,min(e.x*.8,e.y));c+=vec3(.08,.07,.04)*smoothstep(.5,0.,abs(u0.x-.3-.2*u0.y));gl_FragColor=vec4(c*light*.92,1.);}`}));parts.frost.position.set(f.x,1.545,zi+.045);parts.frost.rotation.y=PI;root.add(parts.frost);
    brass.add(turned([[0,0],[.028,0],[.026,.008],[.012,.012],[.011,.035],[.026,.046],[.029,.06],[.02,.072],[0,.075]],20),{at:[f.x+wd/2-.05,1.04,zi+.028],turn:[-PI/2,0,0],color:B})}
   const px=[-1.62,-1.8,-1.98,-2.16],py=1.86;oak.add(board(.76,.075,.03,.01,1.35),{at:[-1.89,py,zi-.012],color:OAK});px.forEach(x=>oak.add(rod(.0095,.075,10,.011),{at:[x,py+.004,zi-.055],turn:[PI/2-.2,0,0],color:PALE}));
   parts.tools=px.map((x,i)=>{const g=new T.Group(),p=batch(mats.plain,{seed:90+i}),o=batch(mats.oak,{seed:94+i}),m=batch(mats.brass,{seed:98+i});p.add(new T.TorusGeometry(.017,.0018,6,16),{at:[0,-.018,0],color:'#b7a37c'});
    if(i===0){m.add(new T.TorusGeometry(.058,.0065,10,36),{at:[0,-.1,0],color:B});o.add(turned([[0,0],[.0095,.002],[.0115,.03],[.0085,.07],[.006,.115],[0,.116]],14),{at:[0,-.28,0],color:'#7b4f2a'});const l=new T.Mesh(new T.CircleGeometry(.055,30),glass({bar:[9,9],milk:.1,shine:.9}));l.position.set(0,-.1,0);l.rotation.y=PI;l.renderOrder=6;g.add(l)}
    if(i===1){p.add(board(.15,.2,.012,.004,1.1),{at:[0,-.14,0],color:'#b06a48'});p.add(board(.142,.19,.006,.002,1),{at:[-.004,-.135,-.0085],color:'#f3ecdb'});p.add(board(.15,.17,.004,.002,1.1),{at:[0,-.157,-.0135],color:'#bd7752'})}
    if(i===2){o.add(board(.145,.205,.01,.004,1.3),{at:[0,-.14,0],color:'#a87a48',grain:1});p.add(board(.125,.165,.002,.001,1),{at:[0,-.15,-.007],color:'#f6f1e4'});m.add(board(.055,.018,.012,.004),{at:[0,-.052,-.009],color:B});for(let k=0;k<5;k++)p.add(new T.BoxGeometry(.05+r()*.045,.0045,.001),{at:[.01-r()*.01,-.1-k*.024,-.0085],color:'#a79a82'})}
    if(i===3){p.add(board(.155,.105,.005,.002,1),{at:[0,-.095,0],color:'#d9ab74'});for(const s of [-1,1])p.add(new T.BoxGeometry(.09,.0018,.001),{at:[s*.038,-.068-.006,-.0032],turn:[0,0,s*-.56],color:'#8f6a3e'});m.add(new T.SphereGeometry(.011,12,8),{at:[0,-.097,-.003],scale:[1,1,.35],color:'#a5452f'})}
    for(const [b,n] of [[p,'paper'],[o,'wood'],[m,'metal']])b.done(g,'tool '+i+' '+n);g.position.set(x,py-.004,zi-.085);g.scale.setScalar(1.12);root.add(g);return g});
   const bx=.98,bz=Z-.52;stone.add(board(.3,.09,.3,.02,1.1),{at:[bx,.045,bz],color:'#d3c19a'});oak.add(turned([[.07,.08],[.062,.1],[.034,.14],[.03,.3],[.038,.5],[.03,.74],[.034,.82],[.075,.86],[.08,.885],[.074,.9],[0,.9]],22),{at:[bx,0,bz],color:OAK,grain:1});shade.push([bx-.15,bz-.15,bx+.15,bz+.15,.5]);
   parts.bell=new T.Group();{const m=batch(mats.brass,{seed:102});m.add(turned([[.0,.004],[.085,.004],[.088,.009],[.08,.013],[0,.014]],32),{color:'#8f6c34'});m.add(turned([[.078,.017],[.0765,.03],[.067,.05],[.045,.066],[.012,.073],[.01,.078],[.01,.092],[.016,.096],[.013,.103],[0,.105]],36),{color:'#cda04f'});m.done(parts.bell,'bell')}parts.bell.position.set(bx,.9,bz);root.add(parts.bell);
   parts.threshold=[0,0,Z];parts.post=[[1.4,8],[2.6,8],[3.8,8],[5.0,8]]}
  {const xi=X-.1,zc=1.95,y=1.98,w=.74,hh=1.5;
   const c=batch(mats.oak,{seed:110}),m=batch(mats.brass,{seed:111}),p=batch(mats.plain,{seed:112});parts.clock=new T.Group();
   c.add(board(w,hh,.16,.02,1.3),{at:[0,-.32,.08],color:'#a87b4c',grain:1});c.add(turned([[0,-.11],[.42,-.11],[.445,-.09],[.445,.04],[.43,.06],[.36,.075],[.345,.05],[.0,.05]],56),{at:[0,0,.12],turn:[PI/2,0,0],color:'#b78a58',tone:0});
   c.add(board(w+.1,.05,.22,.014,1.35),{at:[0,-1.075,.1],color:'#c0935f'});for(const [a,b] of [[.6,-1.13],[.42,-1.17],[.2,-1.205]])c.add(board(a,.045,.16,.014,1.3),{at:[0,b,.08],color:'#a87b4c'});
   m.add(new T.TorusGeometry(.352,.017,12,64),{at:[0,0,.195],color:'#c0954c',tone:0});p.add(new T.CircleGeometry(.345,56),{at:[0,0,.172],color:'#efe6d2',tone:0});m.add(new T.TorusGeometry(.3,.003,6,60),{at:[0,0,.174],color:'#8f6c34',tone:0});
   for(let i=0;i<60;i++){const a=i/60*PI*2,k=i%5===0;p.add(new T.BoxGeometry(k?.007:.003,k?.026:.014,.002),{at:[Math.sin(a)*.322,Math.cos(a)*.322,.173],turn:[0,0,-a],color:'#5f4a30'})}
   parts.drums=[[.145,.115],[.0,.115],[-.165,.16]].map(([x,q],i)=>{for(const s of [-1,1])m.add(board(q+.026,.011,.012,.004),{at:[x,s*.066,.178],color:B});for(const s of [-1,1])m.add(board(.011,.143,.012,.004),{at:[x+s*(q/2+.0075),0,.178],color:B});p.add(new T.PlaneGeometry(q,.122),{at:[x,0,.1735],color:'#8a7a60',tone:0});
    const d=new T.Mesh(new T.CylinderGeometry(.075,.075,q-.008,36,1,false),new T.MeshStandardMaterial({color:'#f6efdf',roughness:.6}));d.rotation.z=PI/2;const g=new T.Group();g.add(d);g.position.set(x,0,.108);parts.clock.add(g);return g});
   p.add(new T.PlaneGeometry(.3,.56),{at:[0,-.76,.162],color:'#3b2a1a',tone:0});for(const s of [-1,1])c.add(board(.035,.63,.03,.008,1.35),{at:[s*.165,-.76,.17],color:'#c0935f',grain:1});for(const s of [-1,1])c.add(board(.365,.035,.03,.008,1.35),{at:[0,-.76+s*.3,.17],color:'#c0935f'});
   parts.pendulum=new T.Group();{const q=batch(mats.brass,{seed:113});q.add(rod(.004,.5,8),{at:[0,-.25,0],color:'#c0954c'});q.add(turned([[0,-.012],[.05,-.011],[.068,-.004],[.07,0],[.068,.004],[.05,.011],[0,.013]],40),{at:[0,-.42,.004],turn:[PI/2,0,0],color:'#d0a452',tone:0});q.done(parts.pendulum,'pendulum')}parts.pendulum.position.set(0,-.5,.172);parts.clock.add(parts.pendulum);
   const pane=new T.Mesh(new T.PlaneGeometry(.3,.56),glass({bar:[9,9],milk:.03,shine:.7}));pane.position.set(0,-.76,.182);pane.renderOrder=5;parts.clock.add(pane);
   for(const [b,n] of [[c,'clock case'],[m,'clock brass'],[p,'clock face']])b.done(parts.clock,n);parts.clock.position.set(xi,y+.1,zc);parts.clock.rotation.y=-PI/2;root.add(parts.clock);
   const z0=2.6,len=5.2,yl=.78;parts.rule={from:[xi-.2,yl+.03,z0],to:[xi-.2,yl+.03,z0-len],months:39,after:2};
   stone.add(board(.4,.07,len+.36,.02,1.12),{at:[xi-.2,yl-.035,0],color:'#ebe2cf',tone:0});for(let i=0;i<5;i++){const z=-2.5+i*1.25;stone.add(board(.26,.24,.12,.02,1.1),{at:[xi-.13,yl-.18,z],color:'#dccdaa'});stone.add(board(.14,.14,.12,.02,1.1),{at:[xi-.07,yl-.35,z],color:'#cdb98f'})}
   brass.add(board(.05,.016,len+.04,.004),{at:[xi-.33,yl+.008,0],color:'#c0954c',tone:0});for(let i=0;i<=39;i++){const k=i===0||i===2||i===39;iron.add(new T.BoxGeometry(k?.05:i%12===0?.036:.024,.0025,.0045),{at:[xi-.33,yl+.0168,z0-i*len/39],color:'#3a2c1a'})}
   parts.rider=new T.Group();{const q=batch(mats.brass,{seed:114});q.add(board(.074,.05,.03,.006),{at:[0,.02,0],color:'#d0a452'});q.add(turned([[0,.045],[.008,.045],[.007,.07],[.014,.08],[.012,.092],[0,.095]],14),{color:B});q.done(parts.rider,'rider')}parts.rider.position.set(xi-.33,yl+.008,z0);root.add(parts.rider);
   const gl=new T.Mesh(turned([[0,.004],[.07,.004],[.072,.008],[.072,.218],[.0705,.221],[.068,.218],[.068,.012],[0,.012]],44),glass({bar:[9,9],milk:.05,shine:.85,tone:'#eaf6f4'}));gl.renderOrder=5;gl.position.set(xi-.16,yl,z0-2*len/39);root.add(gl);const rim=batch(mats.china,{seed:115});for(const q of [.006,.219])rim.add(new T.TorusGeometry(.07,.0022,8,48),{at:[xi-.16,yl+q,z0-2*len/39],turn:[PI/2,0,0],color:'#dceae5',tone:0});rim.done(root,'glass rims');
   parts.glasses=[gl];parts.tall=[xi-.16,yl,z0-len];shade.push([xi-.42,-2.7,xi,2.7,.34])}
  {
   const xw=-6.42;for(const [y,d] of [[1.02,.3],[1.36,.26]])oak.add(board(d,.042,1.24,.012,1.35),{at:[xw+d/2-.05,y,3.22],color:PALE,grain:2});for(const z of [2.72,3.72]){oak.add(board(.05,.78,.07,.01,1.3),{at:[xw-.03,1.2,z],color:OAK,grain:1});for(const [y,d] of [[1.02,.24],[1.36,.2]])between(iron,h=>board(.016,h,.016,.003),[xw,y-.17,z],[xw+d-.04,y-.025,z],{color:'#74827b'})}
   oak.add(board(.045,.12,1.0,.012,1.35),{at:[xw-.02,1.95,4.58],color:OAK,grain:2});for(const z of [4.26,4.58,4.9])oak.add(turned([[0,0],[.017,0],[.013,.05],[.012,.1],[.021,.115],[.02,.13],[0,.135]],14),{at:[xw,1.96,z],turn:[0,0,-PI/2+.16],color:PALE});
   stone.add(turned([[0,.0],[.8,0],[.82,.012],[.82,.04],[.8,.055],[0,.055]],56),{at:[5.3,0,4.2],color:'#d9c9a6',tone:0});shade.push([4.5,3.4,6.1,5.0,.3]);
   const bz=-5.55,b0=1.95,b1=5.65,bl=b1-b0,bc=(b0+b1)/2,t=.88;for(let i=0;i<3;i++)oak.add(board(bl,.065,.225,.012,1.4),{at:[bc,t-.0325,bz-.228+i*.228],color:i%2?OAK:PALE,tone:.1});oak.add(board(bl-.2,.11,.04,.01),{at:[bc,t-.12,bz+.28],color:DARK});for(const x of [b0+.22,bc,b1-.22]){for(const s of [-1,1])oak.add(board(.085,t-.06,.085,.014,1.3),{at:[x,(t-.06)/2,bz+s*.26],color:OAK,grain:1});oak.add(board(.07,.07,.5,.01,1.25),{at:[x,.2,bz],color:OAK,grain:2})}for(let i=0;i<2;i++)oak.add(board(bl-.3,.03,.24,.008,1.2),{at:[bc,.25,bz-.13+i*.26],color:DARK});shade.push([b0,bz-.36,b1,bz+.36,.55]);
   for(const x of [-5.25,-3.15])between(iron,h=>board(.03,h,.03,.005),[x,.5,-5.98],[x,2.4,-5.98],{color:'#39423f'});brass.add(rod(.014,2.2,12),{at:[-4.2,2.3,-5.93],turn:[0,0,PI/2],color:B});for(const x of [-4.9,-3.5])brass.add(new T.TorusGeometry(.024,.005,8,18),{at:[x,2.285,-5.93],turn:[0,PI/2,0],color:B});
   stone.add(board(.62,.09,1.1,.02,1.1),{at:[-6.2,.045,-4.45],color:'#d3c19a',tone:0});shade.push([-6.5,-5,-5.9,-3.9,.35])}
  for(const [b,n] of [[oak,'oak'],[brass,'brass'],[stone,'stone'],[iron,'ironwork'],[plain,'small things'],[china,'china']])b.done(root,n);
  parts.shade=shade;return parts
 };
 W.cat=(C,at)=>{
  const {T,V,PI,mats,batch}=C,root=new T.Group(),wood='#b07c4a';
  const lump=(f,n=40,m=26)=>{const g=new T.SphereGeometry(1,n,m),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=f(V().fromBufferAttribute(p,i));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
  const body=batch(mats.oak,{seed:120}),head=batch(mats.oak,{seed:121}),tail=batch(mats.oak,{seed:122});
  body.add(lump(v=>{const a=Math.atan2(v.z,v.x),hip=.5+.5*Math.cos(a-.25),flat=v.y<0?.35:1;return V(v.x*(.205+.018*hip),.075+v.y*flat*(.088+.05*hip)-(.03*Math.exp(-((v.x+.45)**2+(v.z-.45)**2)*7)),v.z*(.15+.016*hip))}),{color:wood,tone:0});
  body.add(lump(v=>V(.075+v.x*.095,.115+v.y*.09,.055+v.z*.09),22,14),{color:wood,tone:0});
  head.add(lump(v=>V(v.x*.068,v.y*.05-(v.z>0?v.z*.012:0),v.z*.062+(v.z>0?v.z*v.z*.018:0)),24,16),{color:'#bd8a56',tone:0});for(const s of [-1,1])head.add(new T.ConeGeometry(.021,.042,4,1),{at:[s*.038,.05,-.012],turn:[-.2,PI/4,s*-.32],color:'#bd8a56',tone:0});
  const c=new T.CatmullRomCurve3([[.17,.03,-.05],[.215,.03,.05],[.16,.032,.135],[.04,.034,.17],[-.08,.034,.155],[-.13,.036,.12]].map(p=>V(...p)));const tg=new T.TubeGeometry(c,40,.021,10);tail.add(tg,{color:wood,tone:0});
  const parts={root};for(const [b,n] of [[body,'body'],[head,'head'],[tail,'tail']]){const g=new T.Group();b.done(g,'cat '+n);root.add(g);parts[n]=g}
  parts.head.position.set(-.135,.075,.095);parts.head.rotation.set(.15,-.55,.12);root.position.set(...at);root.scale.setScalar(1.15);return parts
 }
})();
