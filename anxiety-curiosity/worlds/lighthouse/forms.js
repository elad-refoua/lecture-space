
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};let made;
 L.forms=()=>made||=make();
 function make(){
  const m=L.matter(),{T,V,K,PI,M,U,batch,slab,lathe,rod,tube,rope,sheet,color,mix,clamp,contact,chance,own,bakeAt}=m;
  function single(geo,mat,bake,parent,name){const n=geo.attributes.position.count,b=new Float32Array(n*2),p=geo.attributes.position,q=geo.attributes.normal;for(let i=0;i<n;i++)b.set(typeof bake==='function'?bake(p.getX(i),p.getY(i),p.getZ(i),q.getX(i),q.getY(i),q.getZ(i)):bake,i*2);geo.setAttribute('bake',new T.BufferAttribute(b,2));geo.setAttribute('kind',new T.BufferAttribute(new Float32Array(n),1));geo.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));const x=new T.Mesh(geo,mat);x.name=name||'';parent?.add(x);return x}
  const drawn=(w,h,paint,name)=>{const t=K.canvasTexture(w,h,paint);t.anisotropy=8;const x=own(new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:.9,side:T.DoubleSide}),`{float g=texture2D(noise,ownP.xz*1.3+ownP.y).g;diffuseColor.rgb*=.86+.2*g;ruf=.86;}`);return x};
  function boat(state){
   const root=new T.Group(),hull=new T.Group(),X=-16.95,Z=6.05;hull.position.set(X,1.12,Z);hull.rotation.set(0,1.28,.035);root.add(hull);root.updateMatrixWorld(true);
   const bk=(x,y,z,nx,ny,nz)=>{const p=V(x,y,z).applyMatrix4(hull.matrixWorld),n=V(nx,ny,nz).applyQuaternion(hull.quaternion);return bakeAt(p.x,Math.max(1.02,p.y),p.z,n.x,n.y,n.z).map((v,i)=>v*(i?1:mix(.45,1,clamp(.35+y*1.1+ny*.25))))};
   const wood=batch(M.wood,{seed:31,bake:bk,uv:.7}),skin=batch(M.paint,{seed:30,bake:bk}),LEN=3.9,B=.76;
   const b=u=>u>.42?B*Math.max(0,1-Math.pow((u-.42)/.58,2.5)):B*(1-.26*Math.pow((.42-u)/.42,2)),sheer=u=>.6+.26*Math.pow(u,3)+.09*Math.pow(1-u,2.5),keel=u=>.03+.34*Math.pow(clamp((u-.8)/.2),2);
   const at=(u,v,s,o=0)=>{const k=keel(u),h=sheer(u);return [s*(b(u)*Math.pow(v,.5)+o),k+(h-k)*Math.pow(v,1.45),(u-.5)*LEN+.3*v*Math.pow(u,7)]};
   const tones=['#2c2925','#2c2925','#8f958a','#959b90','#9aa095','#9aa095','#23413b'];
   for(const s of [-1,1])for(let i=0;i<7;i++){const f=sheet((u,k)=>{const v=mix(i/7,(i+1)/7,k)+(k?.0:-.012*(i>0));return [...at(u,clamp(v,0,1),s,.02*(1-k)),k>.9?.5:k>.6?.86:1.04]},26,4);if(s>0){const ix=f.index;for(let q=0;q<ix.count;q+=3){const a=ix.getX(q);ix.setX(q,ix.getX(q+1));ix.setX(q+1,a)}f.computeVertexNormals()}skin.add(f,{color:tones[i],tone:.1})}
   for(const s of [-1,1]){const f=sheet((u,k)=>at(u,k,s,-.004),24,9);if(s>0){const ix=f.index;for(let q=0;q<ix.count;q+=3){const a=ix.getX(q);ix.setX(q,ix.getX(q+1));ix.setX(q+1,a)}f.computeVertexNormals()}skin.add(f,{color:'#5d6159',tone:0})}
   for(const s of [-1,1]){const f=sheet((u,k)=>at(u*.985,k,s,-.022),22,7);if(s<0){const ix=f.index;for(let q=0;q<ix.count;q+=3){const a=ix.getX(q);ix.setX(q,ix.getX(q+1));ix.setX(q+1,a)}f.computeVertexNormals()}wood.add(f,{color:'#6f6048',grain:2,bake:(x,y,z)=>[clamp(.16+y*.75),.25*clamp(y*1.6-.3)]});
    wood.add(tube(Array.from({length:15},(_,i)=>at(i/14,1,s,-.004)),.024,40,7),{color:'#7c6a4d',grain:2})}
   for(let i=1;i<9;i++){const u=.06+i*.095;wood.add(tube([...[1,.8,.5,.2].map(v=>at(u,v,-1,-.035)),[0,keel(u)+.03,(u-.5)*LEN],...[.2,.5,.8,1].map(v=>at(u,v,1,-.035))],.017,22,5),{color:'#665640',grain:0,bake:(x,y)=>[clamp(.18+y*.8),.2]})}
   for(const u of [.2,.45,.68])wood.add(slab(b(u)*1.86,.035,.23,.008),{at:[0,sheer(u)-.17,(u-.5)*LEN],color:'#84745a',grain:0});
   wood.add(tube([[0,.0,-LEN/2+.05],[0,0,LEN*.28],[0,.1,LEN*.42],[0,.36,LEN*.49],[0,.68,LEN*.553],[0,.96,LEN*.582]],.036,30,8),{color:'#3a332a',grain:2});
   {const g=new T.Shape(),n=10;for(let i=0;i<=n;i++){const p=at(0,i/n,1);i?g.lineTo(p[0],p[1]):g.moveTo(0,p[1])}for(let i=n;i>=0;i--){const p=at(0,i/n,-1);g.lineTo(p[0],p[1])}const q=new T.ExtrudeGeometry(g,{depth:.045,bevelEnabled:false});wood.add(q,{at:[0,0,-LEN/2-.045],color:'#8d8168',grain:0})}
   for(const u of [.24,.7])for(const s of [-1,1])wood.add(slab(.5,.16,.14,.02),{at:[s*.3,-.045,(u-.5)*LEN],turn:[0,0,s*.24],color:'#4b4034',grain:0});
   const cloth=batch(M.canvas,{seed:33,bake:bk}),cord=batch(M.rope,{seed:34,bake:bk}),out=new T.Group();
   if(state==='closed'){
    cloth.add(sheet((u,k)=>{const w=mix(-1.02,1.03,u),q=clamp((w+1)/2,.0,.995),s=k*2-1,a=Math.abs(s),e=b(q)+.05,h=sheer(q),over=a>.72?(a-.72)/.28:0,x=s<0?-1:1,ridge=.3*(1-Math.pow(Math.abs(w),3))*(1-Math.pow(Math.min(1,a/.72),1.5)),fold=.018*Math.sin(u*46+s*3)*over+.012*Math.sin(u*19)*a;return [x*(Math.min(1,a/.72)*e+fold+.012*over),h+.03+ridge-over*.27-.02*Math.sin(u*31)*over,w*LEN/2+(q>.9?.16*(1-a):0)]},56,16),{color:'#6b7568'});
    for(const u of [.14,.32,.5,.68,.86]){const e=b(u)+.075,h=sheer(u);cord.add(rope([[-e,h-.24,(u-.5)*LEN],[-e*.98,h+.02,(u-.5)*LEN],[-e*.5,h+.2,(u-.5)*LEN],[0,h+.335*(1-Math.pow(Math.abs(u*2-1),3))+.02,(u-.5)*LEN],[e*.5,h+.2,(u-.5)*LEN],[e*.98,h+.02,(u-.5)*LEN],[e,h-.24,(u-.5)*LEN]],.011,28),{color:'#a79a7f'})}
   }else{
    const roll=sheet((u,k)=>{const a=k*2*PI,z=mix(-1.28,1.22,u),r=(.085+.03*Math.sin(u*PI))*(1+.1*Math.sin(a*3+u*9))*(1-.24*Math.pow(Math.abs(Math.sin(u*PI*6)),14));return [-.2+Math.cos(a)*r,.68+.02*u+Math.sin(a)*r*.86,z]},54,14);cloth.add(roll,{color:'#b57f47'});wood.add(rod(.03,3.2,10),{at:[-.2,.7,-.05],turn:[PI/2,0,0],color:'#8a7550',grain:1});
    for(let i=0;i<6;i++){const z=mix(-1.28,1.22,(i+.5)/6);cord.add(rope(Array.from({length:9},(_,q)=>{const a=q/9*2*PI;return [-.2+Math.cos(a)*.094,.69+Math.sin(a)*.084,z]}),.009,26,true),{color:'#d2c5a4'})}
    const paint=batch(M.paint,{seed:35,bake:bk});for(const [x,t] of [[.2,.03],[.33,-.035]]){const P=z=>[x+t*z,.665+.04*z,z];wood.bar(l=>rod(.021,l,10),P(-1.05),P(1.72),{color:'#a08a60'});wood.add(slab(.125,.022,.72,.01),{at:P(-1.35),turn:[-.04,t,0],color:'#a08a60',grain:2});for(const z of [-1.52,-1.36,-1.2])paint.add(slab(.132,.03,.075,.01),{at:P(z),turn:[-.04,t,0],color:'#2f5f93'});for(const z of [1.2,1.34])paint.add(rod(.026,.085,12),{at:P(z),turn:[PI/2,0,0],color:'#2f5f93'})}
    const r=chance(5);for(const s of [-1,1]){const on=(u,v,o)=>at(u,v,s,o);for(let i=0;i<11;i++){const u=.735+i*.0165,h=.35+r()*.55;paint.add(tube([on(u,.935-.03*h,.012),on(u+.004,.935+.028*h,.012)],.0065,3,5),{color:'#b9ae8d'})}
     const p=sheet((u,k)=>{const e=k*2-1,q=mix(.70,.935,u),w=(.052+.008*Math.sin(u*23)+.006*Math.sin(u*61))*(u<.06?u/.06:1)*(u>.9?1-(u-.9)*5:1);return on(q,clamp(.936+e*w+.004*Math.sin(u*9)),.0165+.002*Math.sin(k*40+u*6))},40,7);const ix=p.index;if(s>0)for(let q=0;q<ix.count;q+=3){const a=ix.getX(q);ix.setX(q,ix.getX(q+1));ix.setX(q+1,a)}p.computeVertexNormals();paint.add(p,{color:'#f4f3ea',tone:0});
     for(const [u,l] of [[.745,.05],[.81,.1],[.868,.065]])paint.add(tube([on(u,.89,.018),on(u,.89-l*.6,.019),on(u,.89-l,.018)],.005,8,6),{color:'#f4f3ea',tone:0})}
    paint.done(hull,'name painted over');
    const tarp=batch(M.canvas,{seed:36}),c=V(-.2,0,-2.5).applyAxisAngle(V(0,1,0),1.28).add(V(X,0,Z));tarp.add(sheet((u,k)=>{const a=u*2*PI,q=k,rr=(1-q)*(.62+.1*Math.sin(a*3+1)+.06*Math.sin(a*7));return [c.x+Math.cos(a)*rr*.8,1.01+.26*Math.pow(q,.55)*(1+.25*Math.sin(a*4+q*5))+.05*Math.sin(a*6)*(1-q),c.z+Math.sin(a)*rr]},60,9),{color:'#6b7568'});tarp.done(root,'tarpaulin');contact(root,c.x,1,c.z,.95,.95)
    const pot=batch(M.iron,{seed:37}),pp=[-15.45,1,7.45];pot.add(lathe([[.0,.0],[.085,0],[.09,.01],[.092,.17],[.098,.178],[.09,.182],[.086,.16]],22),{at:pp,color:'#7a817c'});pot.done(root,'pot');const wh=batch(M.paint,{seed:38});wh.add(new T.CircleGeometry(.086,22),{at:[pp[0],pp[1]+.15,pp[2]],turn:[-PI/2,0,0],color:'#f2f1e8'});wh.add(slab(.055,.018,.07,.006),{at:[pp[0]-.12,pp[1]+.196,pp[2]+.02],turn:[0,.4,.1],color:'#f2f1e8'});wh.done(root,'white');const hd=batch(M.wood,{seed:39});hd.add(rod(.011,.24,8),{at:[pp[0]+.03,pp[1]+.19,pp[2]-.045],turn:[0,.4,PI/2-.06],color:'#8a6a42'});hd.done(root,'brush');contact(root,...pp,.17)
   }
   wood.done(hull,'hull');skin.done(hull,'planks');cloth.done(hull,'sailcloth');cord.done(hull,'cords');
   const d=V(0,0,1).applyAxisAngle(V(0,1,0),1.28);contact(root,X,1,Z,1.05,2.2,1.28);return {root,parts:{hull}}
  }
  function chest(state){
   const root=new T.Group(),box=new T.Group(),X=-16.05,Z=-1.75,W=1.24,D=.68,H=.5,open=state!=='closed',lid=new T.Group();box.position.set(X,1.02,Z);box.rotation.y=PI/2+.34;root.add(box);root.updateMatrixWorld(true);
   const bk=(x,y,z,nx,ny,nz)=>{const p=V(x,y,z).applyMatrix4(box.matrixWorld),n=V(nx,ny,nz).applyQuaternion(box.quaternion);const q=bakeAt(p.x,Math.max(1.03,p.y),p.z,n.x,n.y,n.z);return [q[0]*mix(.5,1,clamp(y/.4+Math.max(0,ny))),q[1]]};
   const inside=(x,y,z,nx,ny,nz)=>[clamp(.09+.7*Math.pow(clamp(y/H),1.4)),.05];
   const iron=batch(M.iron,{seed:43,bake:bk}),I='#79857f',J='#434c49',plate=(w,h,d,at,c=I,o={})=>iron.add(slab(w,h,d,.008),{at,color:c,tone:.06,...o});
   plate(W,H,.025,[0,H/2,D/2]);plate(W,H,.025,[0,H/2,-D/2]);plate(.025,H,D,[W/2,H/2,0]);plate(.025,H,D,[-W/2,H/2,0]);
   if(open){iron.add(new T.PlaneGeometry(W-.03,D-.03),{at:[0,.05,0],turn:[-PI/2,0,0],color:'#66706b',bake:inside});for(const [w,x,z,t] of [[W-.03,0,-D/2+.016,0],[W-.03,0,D/2-.016,PI],[D-.03,-W/2+.016,0,PI/2],[D-.03,W/2-.016,0,-PI/2]])iron.add(new T.PlaneGeometry(w,H-.05,4,4),{at:[x,H/2+.025,z],turn:[0,t,0],color:'#66706b',bake:inside})}
   const rivet=new T.SphereGeometry(.0135,8,5);for(const x of [-.46,0,.46]){plate(.075,H+.01,.014,[x,H/2,D/2+.016],J);for(let i=0;i<5;i++)for(const s of [-.022,.022])iron.add(rivet,{at:[x+s,.05+i*.1,D/2+.026],color:'#717a76'})}
   for(const y of [.03,H-.03]){plate(W+.03,.055,.014,[0,y,D/2+.018],J);for(let i=0;i<15;i++)iron.add(rivet,{at:[-W/2+.05+i*(W-.1)/14,y,D/2+.028],color:'#717a76'});for(const s of [-1,1]){plate(.014,.055,D+.03,[s*(W/2+.018),y,0],J);for(let i=0;i<8;i++)iron.add(rivet,{at:[s*(W/2+.028),y,-D/2+.05+i*(D-.1)/7],color:'#717a76'})}}
   for(const s of [-1,1]){iron.add(new T.TorusGeometry(.085,.013,8,22),{at:[s*(W/2+.045),.27,0],turn:[0,PI/2,0],color:J});plate(.04,.05,.09,[s*(W/2+.025),.355,0],J);for(const z of [-.24,.24]){plate(.15,.022,.12,[s*(W/2+.07),.005,z],J);iron.add(lathe([[.026,0],[.026,.03],[.014,.034],[.014,.055],[0,.056]],6),{at:[s*(W/2+.1),.014,z],color:'#6b746f'})}}
   iron.done(box,'chest');
   lid.position.set(0,H,-D/2);lid.rotation.x=open?-1.92:0;box.add(lid);const li=batch(M.iron,{seed:44,bake:open?((x,y,z,nx,ny)=>[.62,.35]):((x,y,z,nx,ny,nz)=>bk(x,y+H,z-D/2,nx,ny,nz))}),n=11,arc=k=>{const a=k*PI;return [D/2-Math.cos(a)*D/2,.03+Math.sin(a)*.15]};
   li.add(sheet((u,k)=>{const [z,y]=arc(k);return [mix(-W/2-.01,W/2+.01,1-u),y,z]},6,n*2),{color:I});li.add(sheet((u,k)=>{const [z,y]=arc(k);return [mix(-W/2+.01,W/2-.01,u),y-.02,z]},6,n*2),{color:'#6a7570',dark:.9});
   for(const s of [-1,1]){const g=new T.Shape();g.moveTo(0,0);for(let i=0;i<=16;i++){const [z,y]=arc(i/16);g.lineTo(z,y)}g.lineTo(D,0);g.closePath();li.add(new T.ExtrudeGeometry(g,{depth:.02,bevelEnabled:false}),{at:[s*(W/2)-(s>0?0:0),0,0],turn:[0,-PI/2,0],scale:[1,1,s>0?-1:1],color:I})}
   for(const x of [-.46,0,.46]){li.add(sheet((u,k)=>{const [z,y]=arc(k);return [x+mix(.04,-.04,u),y+.014,mix(D/2,z,1.02)]},1,18),{color:J});for(let i=1;i<9;i++){const [z,y]=arc(i/9);li.add(rivet,{at:[x,y+.018,z],color:'#717a76'})}}
   li.add(slab(.1,.2,.02,.006),{at:[0,-.04,D+.02],color:J});li.add(new T.TorusGeometry(.032,.009,6,16),{at:[0,-.09,D+.035],color:'#7d8681'});li.done(lid,'lid');
   contact(root,X,1.015,Z,1,.72,PI/2+.34);
   const g=new T.PlaneGeometry(4.2,4.9,24,24);g.rotateX(-PI/2);const wash=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,k:{value:0}},vertexShader:'varying vec2 q;varying vec3 p;void main(){q=uv;vec4 o=modelMatrix*vec4(position,1.);p=o.xyz;gl_Position=projectionMatrix*viewMatrix*o;}',
    fragmentShader:`varying vec2 q;varying vec3 p;uniform float k;uniform sampler2D noise;uniform vec3 strip,cloudL;uniform float bright;void main(){float w=(texture2D(noise,p.xz*.21).g-.5)*.34+(texture2D(noise,p.xz*.7).b-.5)*.1;float reach=k*1.14-.1+w;float d=reach-q.x;float side=smoothstep(0.,.1,q.y)*smoothstep(1.,.9,q.y);float lace=texture2D(noise,p.xz*vec2(.8,.55)-vec2(k*.3,0.)).a;
     float hem=smoothstep(0.,.012,d)*smoothstep(.13,.0,d),body=smoothstep(0.,.03,d);float foam=clamp(hem*(.55+.6*lace)+body*smoothstep(.6,.9,lace)*.55,0.,1.);vec3 c=mix(cloudL*.42,vec3(.62,.68,.65),foam)*bright;gl_FragColor=vec4(c,(body*.34+foam*.6)*side*smoothstep(0.,.05,q.x));}`}));wash.position.set(-19.25,.5,-1.65);wash.renderOrder=2;wash.name='one wave';wash.visible=open;root.add(wash);
   const swell=t=>{const a=(t%9)/9;return a<.28?K.ease(a/.28):a<.62?1-K.ease((a-.28)/.34):0};
   return {root,parts:{box,lid,wash},tick(t){wash.material.uniforms.k.value=swell(t)}}
  }
  function chart(state){
   const root=new T.Group(),bk=L.room||(()=>[.5,0]),X=3.5,Y=5.06,Z=4.95,tilt=.36,desk=new T.Group();root.add(desk);
   const q=new T.Quaternion().setFromAxisAngle(V(1,0,0),tilt),P=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(V(X,Y,Z)).toArray();
   const wood=batch(M.wood,{seed:51,bake:bk}),brass=batch(M.brass,{seed:52,bake:bk}),W=1.62,D=1.02,T1='#6d4a2b';
   for(const s of [-1,1]){wood.add(slab(.075,.07,D+.15,.012),{at:P(s*W/2,-.02,0),q,color:T1,grain:2});wood.add(slab(W,.07,.075,.012),{at:P(0,-.02,s*(D/2+.037)),q,color:T1,grain:0});for(const z of [-1,1]){const p=P(s*(W/2-.01),-.04,z*(D/2-.02));wood.bar(l=>slab(.07,l,.07,.01),[p[0],4.25,p[2]],p,{color:T1})}wood.add(slab(.05,.05,D-.05,.01),{at:[X+s*(W/2-.01),4.55,Z],color:T1,grain:2})}
   wood.add(slab(W,.05,.05,.01),{at:[X,4.55,Z+.02],color:T1,grain:0});wood.add(slab(W-.1,.02,.035,.006),{at:P(0,.02,D/2+.02),q,color:'#4d331d',grain:0});
   const pane=new T.Mesh(new T.PlaneGeometry(W-.07,D),new T.MeshBasicMaterial({color:color('#8fa39b'),transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,fog:false}));pane.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2));pane.position.set(...P(0,.002,0));pane.name='glass';desk.add(pane);
   const parts={desk,pane};
   if(state==='closed'){const rolls=batch(M.paper,{seed:53,bake:bk});rolls.add(rod(.052,1.08,22),{at:P(0,.06,.1),q:q.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),PI/2)),color:'#cbbf9f'});rolls.done(root,'rolled chart')}
   else{
    const CW=1536,CH=1024,r=chance(4),coast=[];{const f=m.layers(91,4,5);for(let i=0;i<=120;i++){const t=i/120;coast.push([mix(-40,CW+40,t),760-470*Math.pow(t,1.5)+ (f(t*.98,.2)-.5)*330])}}
    const mat=drawn(CW,CH,c=>{c.fillStyle='#e3d6b6';c.fillRect(0,0,CW,CH);for(let i=0;i<220;i++){c.fillStyle=`rgba(${r()<.5?'150,120,70':'255,248,226'},${.02+r()*.04})`;c.beginPath();c.ellipse(r()*CW,r()*CH,40+r()*190,20+r()*90,r()*3,0,7);c.fill()}
      c.strokeStyle='rgba(72,56,36,.16)';c.lineWidth=2;for(let i=1;i<8;i++){c.beginPath();c.moveTo(i*CW/8,0);c.lineTo(i*CW/8,CH);c.stroke()}for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,i*CH/6);c.lineTo(CW,i*CH/6);c.stroke()}
      const line=(o,close)=>{c.beginPath();coast.forEach(([x,y],i)=>i?c.lineTo(x,y+o):c.moveTo(x,y+o));if(close){c.lineTo(CW+40,CH+40);c.lineTo(-40,CH+40);c.closePath()}};
      line(0,true);c.fillStyle='rgba(176,140,84,.5)';c.fill();for(const [o,a] of [[-14,.34],[-30,.24],[-52,.16],[-82,.1]]){line(o);c.strokeStyle=`rgba(52,84,84,${a})`;c.lineWidth=3;c.stroke()}line(0);c.strokeStyle='#33261a';c.lineWidth=6;c.lineJoin='round';c.stroke();
      for(let i=0;i<150;i++){const x=r()*CW,k=coast[Math.min(120,x/CW*120|0)][1],y=k+40+r()*(CH-k);if(y>CH-20)continue;c.strokeStyle='rgba(60,42,24,.4)';c.lineWidth=2.5;c.beginPath();c.moveTo(x-9,y+7);c.quadraticCurveTo(x,y-9,x+10,y+6);c.stroke()}
      for(let i=0;i<330;i++){const x=r()*CW,k=coast[Math.min(120,x/CW*120|0)][1],y=r()*(k-50);if(y<30)continue;c.fillStyle='rgba(45,58,58,.55)';c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}
      for(const [x,y] of [[1010,170],[1052,150],[1040,198],[1090,182],[1000,214],[1072,222]]){c.strokeStyle='#3a2a1a';c.lineWidth=4.5;for(const a of [0,PI/3,2*PI/3]){c.beginPath();c.moveTo(x-Math.cos(a)*12,y-Math.sin(a)*12);c.lineTo(x+Math.cos(a)*12,y+Math.sin(a)*12);c.stroke()}}
      c.strokeStyle='#1f3650';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(265,560);c.bezierCurveTo(420,400,640,330,820,330);c.bezierCurveTo(1010,330,1180,330,1330,120);c.stroke();c.fillStyle='#1f3650';c.beginPath();c.arc(265,560,12,0,7);c.fill();
      c.save();c.translate(330,190);for(let i=0;i<16;i++){c.rotate(PI/8);const l=i%4===3?104:i%2?74:46;c.fillStyle=i%2?'#5b4329':'#8b6d46';c.beginPath();c.moveTo(0,-l);c.lineTo(11,-14);c.lineTo(-11,-14);c.closePath();c.fill()}c.strokeStyle='#5b4329';c.lineWidth=3;for(const q of [62,112]){c.beginPath();c.arc(0,0,q,0,7);c.stroke()}c.restore();c.strokeStyle='#4a3826';c.lineWidth=5;c.strokeRect(22,22,CW-44,CH-44);c.lineWidth=2;c.strokeRect(34,34,CW-68,CH-68)});
    const w=1.26,h=.84,g=sheet((u,k)=>P((u-.5)*w,.012+.03*Math.pow(Math.max(0,Math.abs(u-.5)*2-.86)/.14,2),(.5-k)*h),36,14);{const ix=g.index;g.computeVertexNormals()}
    single(g,mat,(x,y,z)=>{const a=bk(x,y,z,0,.93,-.36);return [a[0]*1.15,a[1]]},root,'chart');
    const onChart=(px,py,o=.03)=>P((px/CW-.5)*w,o,(py/CH-.5)*h);parts.onChart=onChart;
    for(const [a,b] of [[-.55,-.34],[.55,-.34]])brass.add(lathe([[0,0],[.045,0],[.048,.008],[.046,.022],[.02,.03],[.012,.05],[.02,.06],[0,.066]],22),{at:P(a,.014,b),q,color:'#b08a4a'});
    const dv=[P(.38,.022,.24),P(.54,.026,.05),P(.49,.022,.28)];brass.bar(l=>rod(.0055,l,8,.002),dv[1],dv[0],{color:'#c09b58'});brass.bar(l=>rod(.0055,l,8,.002),dv[1],dv[2],{color:'#c09b58'});brass.add(new T.SphereGeometry(.013,12,8),{at:dv[1],color:'#c09b58'});
    const dot=new T.Group();dot.position.set(...onChart(265,560,.028));root.add(dot);dot.add(new T.Mesh(new T.SphereGeometry(.0105,16,12),m.glow('#a9d8ff',5)));const hal=new T.Mesh(new T.PlaneGeometry(.17,.17),new T.MeshBasicMaterial({map:K.soft(),color:color('#5fb2ff').multiplyScalar(1.1),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));hal.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2));dot.add(hal);parts.dot=dot}
   wood.done(desk,'desk');brass.done(root,'brass on the desk');
   return {root,parts}
  }
  function logs(state){
   const root=new T.Group(),X=-7.02,Y=5.27,Z=-3.5,yaw=PI/2-.12,g=new T.Group();g.position.set(X,Y,Z);g.rotation.y=yaw;root.add(g);root.updateMatrixWorld(true);
   const bk=(x,y,z,nx,ny,nz)=>{const n=V(nx,ny,nz).applyQuaternion(g.quaternion);return bakeAt(X,Y+Math.max(0,y),Z,n.x,n.y,n.z)},wood=batch(M.wood,{seed:61,bake:bk}),iron=batch(M.iron,{seed:62,bake:bk}),brass=batch(M.brass,{seed:63,bake:bk}),lean=.3;
   const q=new T.Quaternion().setFromAxisAngle(V(1,0,0),lean),P=(x,y,z)=>V(x,y,z).applyQuaternion(q).toArray();
   wood.add(slab(1.62,.045,.5,.012),{at:P(0,0,.04),q,color:'#7b5836',grain:0});wood.add(slab(1.62,.05,.022,.006),{at:P(0,.035,.285),q,color:'#5e4127',grain:0});for(const s of [-.62,.62]){iron.add(slab(.05,.05,.34,.008),{at:P(s,-.045,.02),q,color:'#3b4442'});iron.add(tube([P(s,-.05,.16),[s,-.24,.06],[s,-.4,-.16]],.014,10,6),{color:'#3b4442'})}
   const parts={ledge:g};
   if(state==='closed'){wood.add(slab(.36,.05,.27,.012),{at:P(-.3,.05,.03),q,color:'#2d3f3b',grain:0});const pp=batch(M.paper,{seed:64,bake:bk});pp.add(slab(.345,.036,.262,.003),{at:P(-.294,.05,.034),q,color:'#d8ceb2'});pp.done(g,'block of pages')}
   else{
    const bx=-.3,cover=batch(M.wood,{seed:65,bake:bk});cover.add(slab(.74,.012,.46,.005),{at:P(bx,.03,.03),q,color:'#22332f',grain:0});cover.done(g,'cover');
    const page=drawn(1024,640,(c,w,h)=>{const r=chance(12);c.fillStyle='#ece3ca';c.fillRect(0,0,w,h);const s=c.createLinearGradient(w/2-90,0,w/2+90,0);s.addColorStop(0,'rgba(90,70,40,0)');s.addColorStop(.5,'rgba(70,54,32,.55)');s.addColorStop(1,'rgba(90,70,40,0)');c.fillStyle=s;c.fillRect(w/2-90,0,180,h);
     for(const o of [0,1])for(let i=0;i<9;i++){c.strokeStyle='rgba(80,110,120,.25)';c.lineWidth=2;c.beginPath();c.moveTo(o*w/2+48,82+i*58);c.lineTo(o*w/2+w/2-48,82+i*58);c.stroke()}
     let n=0;for(const o of [1,0])for(let i=0;i<6;i++){const y=74+i*58,len=(w/2-120)*[1,.96,.99,.93,1,.95,.97,.9,.82,.66,.5,.3][n++];c.strokeStyle='#26303c';c.lineWidth=9;c.lineCap='round';let x=o*w/2+w/2-56,e=x-len;while(x>e){const l=Math.min(x-e,24+r()*64);c.beginPath();c.moveTo(x,y+(r()-.5)*2);c.lineTo(x-l,y+(r()-.5)*2);c.stroke();x-=l+20}}});
    const leaf=sheet((u,k)=>{const e=Math.abs(u-.5)*2,h=.042+.034*Math.sin(Math.min(1,e*1.25)*PI*.62)*(e<.02?.3:1)-.03*Math.pow(1-e,10);return P(bx+(u-.5)*.7,h,.03+(.5-k)*.43)},40,6);single(leaf,page,bakeAt(X,Y+.1,Z,.3,.9,0),g,'pages');
    const pen=[P(bx+.02,.062,.2),P(bx-.004,.066,-.12)];brass.bar(l=>rod(.006,l,10,.0035),pen[0],pen[1],{color:'#c4a15e'});
    const d=new T.Group();d.position.set(...P(.47,.17,-.02));d.rotation.set(-.42,-.1,0);g.add(d);const db=batch(M.brass,{seed:66,bake:bk});db.add(lathe([[0,-.1],[.1,-.1],[.15,-.08],[.158,-.03],[.16,.02],[.172,.025],[.176,.04],[.166,.052],[.15,.05],[.147,.034]],48),{turn:[PI/2,0,0],color:'#b98f4a'});db.add(slab(.12,.12,.05,.012),{at:[0,-.17,-.05],color:'#9b7638'});for(let i=0;i<8;i++){const a=i/8*2*PI;db.add(new T.SphereGeometry(.007,8,5),{at:[Math.cos(a)*.162,Math.sin(a)*.162,.05],color:'#d6b26a'})}db.done(d,'dial');
    const fm=drawn(512,512,(c,w)=>{c.fillStyle='#dcd8c6';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.strokeStyle='#23282a';for(let i=0;i<72;i++){const a=i/72*2*PI,k=i%6===0;c.lineWidth=k?9:3;c.beginPath();c.moveTo(Math.cos(a)*236,Math.sin(a)*236);c.lineTo(Math.cos(a)*(k?190:216),Math.sin(a)*(k?190:216));c.stroke()}c.lineWidth=3;c.beginPath();c.arc(0,0,240,0,7);c.stroke();c.beginPath();c.arc(0,0,120,0,7);c.strokeStyle='rgba(35,40,42,.4)';c.stroke()});
    single(new T.CircleGeometry(.149,48).translate(0,0,.036),fm,bakeAt(X,Y+.2,Z,.6,.7,0).map(v=>v*.8),d,'face');const needle=new T.Group();needle.position.z=.046;needle.rotation.z=.7;d.add(needle);const ne=batch(M.plain,{seed:67,bake:[.8,.4]});ne.add(slab(.011,.15,.004,.001),{at:[0,.05,0],color:'#1b2022'});ne.add(new T.CylinderGeometry(.014,.014,.01,16),{turn:[PI/2,0,0],color:'#1b2022'});ne.done(needle,'needle');
    const wh=P(.74,.06,-.2);brass.add(new T.TorusGeometry(.055,.012,8,26),{at:wh,color:'#b98f4a'});for(let i=0;i<4;i++)brass.add(slab(.1,.008,.006,.002),{at:wh,turn:[0,0,i*PI/4],color:'#b98f4a'});brass.bar(l=>rod(.008,l,8),P(.62,.05,-.12),wh,{color:'#8f6d35'});
    const from=V(...wh).applyMatrix4(g.matrixWorld),to=V(-19.4,-.3,-7.2),line=batch(M.rope,{seed:68,bake:[.8,.8]});line.add(rope(Array.from({length:14},(_,i)=>{const t=i/13;return [mix(from.x,to.x,t),mix(from.y,to.y,t)-1.1*Math.sin(t*PI)*(1-.25*t),mix(from.z,to.z,t)]}),.0085,90),{color:'#d6caa8'});const cord=line.done(root,'the line into the water');line.done;cord.frustumCulled=false;parts.dial=d;parts.needle=needle;parts.line=cord}
   wood.done(g,'ledge');iron.done(g,'brackets');brass.done(g,'brass');return {root,parts}
  }
  function lead(state){
   const root=new T.Group(),X=-16.6,Y=1,Z=11.8,iron=batch(M.iron,{seed:71}),cord=batch(M.rope,{seed:72}),HEMP='#c2ad80';
   iron.add(lathe([[.4,0],[.4,.05],[.36,.08],[.23,.13],[.2,.22],[.19,.46],[.22,.58],[.31,.67],[.325,.74],[.3,.81],[.2,.86],[.08,.885],[0,.89]],36),{at:[X,Y,Z],color:'#4a5452',tone:0});for(let i=0;i<6;i++){const a=i/6*2*PI;iron.add(lathe([[.03,0],[.03,.02],[.02,.028],[0,.03]],6),{at:[X+Math.cos(a)*.335,Y+.07,Z+Math.sin(a)*.335],color:'#5a6462'})}
   const turns=(n,y0,r,a0=0,step=.031)=>Array.from({length:n*14+1},(_,i)=>{const a=a0+i/14*2*PI;return [X+Math.cos(a)*(r+.004*Math.sin(i*1.7)),Y+y0+i/14*step+.004*Math.sin(i*2.3),Z+Math.sin(a)*(r+.004*Math.cos(i*1.3))]});
   const parts={};
   if(state==='closed'){
    cord.add(rope(turns(9,.86,.225,1.2,.018).map((p,i)=>{const k=Math.floor(i/14)%3;return [X+(p[0]-X)*(1+.09*k),p[1]-.02*k,Z+(p[2]-Z)*(1+.09*k)]}),.0165,240),{color:HEMP});cord.add(rope([[X+.24,Y+.93,Z+.12],[X+.37,Y+.8,Z+.14],[X+.365,Y+.5,Z+.14],[X+.36,Y+.36,Z+.14]],.0145,18),{color:HEMP});iron.add(lathe([[0,0],[.042,.005],[.046,.02],[.03,.24],[.018,.265],[.014,.285],[0,.287]],18),{at:[X+.36,Y+.09,Z+.14],color:'#878f8d'})
   }else{
    const t=turns(3,.25,.215,2.2,.036),e=t.at(-1);cord.add(rope(t,.0165,150),{color:HEMP});
    const run=[e,[X-.35,Y+.35,Z-.36],[X-.9,Y+.19,Z-.52],[-18.02,Y+.095,Z-.68],[-18.24,Y+.06,Z-.7],[-18.31,Y-.12,Z-.7],[-18.33,-.1,Z-.7],[-18.34,-1.4,Z-.7]];cord.add(rope(run,.0165,80),{color:HEMP});
    const c=[X+.95,Z+.62],flat=Array.from({length:7*16+1},(_,i)=>{const a=i/16*2*PI,r=.13+i/16*.0365;return [c[0]+Math.cos(a)*r*(1+.03*Math.sin(a*2)),Y+.022+.004*Math.sin(i*1.9),c[1]+Math.sin(a)*r]});const lift=[[X+.34,Y+.03,Z+.72],[X-.05,Y+.04,Z+.52],t[0]];cord.add(rope([...flat,[c[0]-.3,Y+.02,c[1]+.42],...lift],.0165,280),{color:HEMP});contact(root,c[0],Y,c[1],.52);
    iron.add(slab(.34,.03,.3,.01),{at:[-18.07,Y+.055,Z-.69],color:'#59625f'});for(const s of [-.11,.11])iron.add(slab(.3,.07,.025,.008),{at:[-18.07,Y+.09,Z-.69+s],color:'#59625f'})}
   iron.done(root,'bollard');cord.done(root,'sounding line');contact(root,X,Y,Z,.68);return {root,parts}
  }
  return {boat,chest,chart,logs,lead,closed:{berths:boat,shelf:chest,chartroom:chart,rail:logs,bollard:lead}}
 }
 L.things=L.things||[];
 L.stand=(home,own)=>{const T=window.JourneyKit.T,inner=new T.Group();inner.name='the thing at '+home;for(const c of [...own.root.children])inner.add(c);own.root.add(inner);L.things.push({home,inner});return {...own,inner}}
})();
