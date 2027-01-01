
(() => {
 'use strict';
 const R=window.JourneyRehearsal=window.JourneyRehearsal||{};
 window.JourneyWorlds.rehearsal={create(ctx,options={}){
  const m=R.matter(),{T,V,K,PI,chance,color,U,M,glow,slab,lathe,rod,tube,batch,sheet,strip,flatBack,contact}=m,P=R.plan,{mix,clamp,ease,LAMP,BOARDS}=P;
  const dir=options.dir||ctx.registry?.direction||'rtl',root=new T.Group();root.name='rehearsal house';
  const quad=(x0,z0,x1,z1,y=0)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);return g};
  const add=(g,mat,o={})=>{const x=new T.Mesh(g,mat);x.receiveShadow=true;Object.assign(x,o);(o.into||root).add(x);return x};
  add(quad(-BOARDS.x,-BOARDS.z,BOARDS.x,BOARDS.z),M.boards,{name:'boards'});
  const H={x:.56,z0:5.14,z1:6.12},dark=[[-14,-16,-6,16],[6,-16,14,16],[-6,-16,6,-5],[-6,5,6,H.z0],[-6,H.z1,6,16],[-6,H.z0,-H.x,H.z1],[H.x,H.z0,6,H.z1],[-1.5,16,1.5,19.2]].map(q=>quad(...q));
  const floor=new T.Group();root.add(floor);for(const g of dark)add(g,M.black,{into:floor,name:'black floor'});
  const hatch=add(quad(-H.x+.004,H.z0+.004,H.x-.004,H.z1-.004,.001),M.black,{name:'hatch'});
  const tapes=batch(M.tape,{cast:false}),room=(k,list)=>{for(const [a,b,w] of list)tapes.add(strip(a,b,w||.05,.003+k*.0006),{kind:k,tone:.1})};
  const arc=(k,x,z,r,a0,a1,n=6)=>{for(let i=0;i<n;i++){const a=mix(a0,a1,(i+.12)/n),b=mix(a0,a1,(i+.72)/n);tapes.add(strip([x+Math.cos(a)*r,z+Math.sin(a)*r],[x+Math.cos(b)*r,z+Math.sin(b)*r],.03,.003+k*.0006),{kind:k,tone:.1})}};
  const box=(k,x0,z0,x1,z1,w)=>room(k,[[[x0,z0],[x1,z0],w],[[x1,z0],[x1,z1],w],[[x1,z1],[x0,z1],w],[[x0,z1],[x0,z0],w]]);
  room(0,[[[-5.5,-.9],[-5.5,4.4]],[[-5.5,4.4],[-3.1,4.4]],[[-2.1,4.4],[1.15,4.4]],[[1.15,4.4],[1.15,-.9]],[[-5.5,-.9],[1.15,-.9]],[[-5.5,1.05],[-4.6,1.05]],[[-3.65,1.05],[-1.6,1.05]],[[-1.6,1.05],[-1.6,-.9]]]);arc(0,-3.65,1.05,.95,PI,PI*1.5);box(0,-5.4,-.8,-4.9,.9,.03);
  room(1,[[[-1.05,-.35],[5.45,-.35]],[[5.45,-.35],[5.45,4.15]],[[5.45,4.15],[-1.05,4.15]],[[-1.05,4.15],[-1.05,2.7]],[[-1.05,1.75],[-1.05,-.35]],[[5.45,.6],[5.25,.6]],[[5.45,2.4],[5.25,2.4]]]);arc(1,-1.05,1.75,.95,0,PI/2);box(1,4.3,2.7,5.35,4.05,.03);
  room(2,[[[-.5,-4.65],[5.6,-4.65]],[[5.6,-4.65],[5.6,.75]],[[5.6,.75],[3.9,.75]],[[2.95,.75],[-.5,.75]],[[-.5,.75],[-.5,-4.65]]]);arc(2,2.95,.75,.95,-PI/2,0);box(2,1.35,-3.35,4.65,-1.85,.035);
  room(3,[[[-5.65,-4.5],[.75,-4.5]],[[.75,-4.5],[.75,1.5]],[[.75,1.5],[-1.2,1.5]],[[-2.15,1.5],[-5.65,1.5]],[[-5.65,1.5],[-5.65,-4.5]],[[-5.52,-3.4],[-5.52,-1.6],.03]]);arc(3,-1.2,1.5,.95,-PI,-PI/2);box(3,-1.7,-4.4,.1,-3.75,.03);
  for(const [n,s] of Object.entries(P.S))if(!['ghost','walls','lia','or','committee','itay','prompter','spot','dock','ropes'].includes(n)){const [x,,z]=s.t,a=n.length*.7;for(const q of [a,a+PI/2])tapes.add(strip([x-Math.cos(q)*.13,z-Math.sin(q)*.13],[x+Math.cos(q)*.13,z+Math.sin(q)*.13],.035,.004),{kind:0,tone:.1})}
  tapes.done(root,'tape');
  const felt=batch(M.felt,{cast:false,receive:false}),r=chance(5);
  const drape=(x0,z0,x1,z1,h=9.2,y0=0,fold=.2)=>{const l=Math.hypot(x1-x0,z1-z0),u=[(x1-x0)/l,(z1-z0)/l],n=[-u[1],u[0]],k=Math.round(l/fold)*4,p=r()*9;
   felt.add(sheet((a,b)=>{const s=a*l,w=(Math.sin(s/fold*2*PI+p+Math.sin(s*.9+p)*1.3)*.075+Math.sin(s*2.1+p)*.05)*(1-.35*b);return [x0+u[0]*s+n[0]*w,y0+(h-y0)*b,z0+u[1]*s+n[1]*w]},k,3,'#19171a'),{tone:.2})};
  drape(-13.8,16,-13.8,-16);drape(13.8,-16,13.8,16);drape(-14,-15.85,-2.05,-15.85);drape(2.05,-15.85,14,-15.85);drape(-2.05,-15.8,2.05,-15.8,9.2,3.55);drape(14,15.9,1.45,15.9);drape(-1.45,15.9,-14,15.9);drape(1.45,15.88,-1.45,15.88,9.2,2.75);
  drape(-1.5,19.2,-1.5,15.9,3);drape(1.5,15.9,1.5,19.2,3);
  felt.done(root,'felt');
  const iron=batch(M.iron,{cast:false}),pipe=.032;
  for(let z=-14;z<=14.01;z+=2.8)iron.add(rod(pipe,27.6,8),{at:[0,9,z],turn:[0,0,PI/2],color:'#8d9096'});
  for(let x=-12;x<=12.01;x+=3)iron.add(rod(pipe,31.6,8),{at:[x,9.07,0],turn:[PI/2,0,0],color:'#7f8288'});
  const can=lathe([[.05,-.2],[.13,-.17],[.14,.1],[.165,.13],[.165,.2],[.15,.2],[.13,.12]],14);
  for(const [x,z,a,b] of [[-4.6,2.8,.9,.3],[-1.6,2.8,.75,-.2],[4.4,2.8,.8,-.4],[-7.4,0,.5,.9],[7.3,0,.6,-1],[2.2,-5.6,-.7,.2],[5.1,-5.6,-.8,-.3],[-5.8,-8.4,-.6,.4],[-9,5.6,.6,1],[9.2,5.6,.7,-.8],[8.3,-8.4,-.5,-.6],[.8,8.4,1,.1]]){iron.add(can,{at:[x,8.5,z],turn:[PI/2+a,0,b],color:'#303236'});iron.add(tube([[x-.19,8.5,z],[x-.18,8.78,z],[x,8.86,z],[x+.18,8.78,z],[x+.19,8.5,z]],.012,10,5),{color:'#3a3c40'});iron.add(rod(.02,.16,6),{at:[x,8.93,z],color:'#3a3c40'})}
  const hemp=batch(M.cloth,{cast:false,seed:3}),sand=lathe([[.02,0],[.13,.03],[.17,.14],[.15,.32],[.07,.44],[.035,.47],[.06,.53]],14);
  for(const [x,z,y] of [[-9.4,-8.4,5.4],[-9.1,-8.4,5.1],[9,-8.4,4.7],[9.3,-11.2,5.6],[-12.1,.2,4.9],[12.1,-5.6,5.2],[12,2.8,4.6]]){hemp.add(rod(.012,9-y-.5,6),{at:[x,(9+y+.5)/2,z],color:'#b79f74'});hemp.add(sand,{at:[x,y,z],turn:[0,x,0],color:'#6b5d45'})}
  const rig=new T.Group();rig.position.set(...LAMP);rig.lookAt(0,0,0);root.add(rig);
  const lampIron=batch(M.iron,{cast:false,receive:false});
  lampIron.add(slab(1.02,.8,.42,.03),{at:[0,0,-.24],color:'#2c2e31'});for(const s of [-1,1]){lampIron.add(slab(.9,.5,.012),{at:[0,s*.58,.16],turn:[s*.95,0,0],color:'#26282b'});lampIron.add(slab(.42,.74,.012),{at:[s*.66,0,.14],turn:[0,-s*.95,0],color:'#26282b'})}
  for(let i=-3;i<=3;i++)lampIron.add(slab(.012,.6,.05,.003),{at:[i*.13,0,-.47],color:'#3b3d41'});lampIron.done(rig,'work lamp');
  const face=new T.Mesh(new T.PlaneGeometry(.9,.68),glow('#fff1da',1));face.position.z=.006;rig.add(face);
  iron.add(tube([[LAMP[0]-.62,LAMP[1],LAMP[2]],[LAMP[0]-.6,LAMP[1]+.62,LAMP[2]],[LAMP[0],LAMP[1]+.82,LAMP[2]],[LAMP[0]+.6,LAMP[1]+.62,LAMP[2]],[LAMP[0]+.62,LAMP[1],LAMP[2]]],.02,14,6),{color:'#4a4c50'});
  iron.done(root,'grid');hemp.done(root,'ropes');
  const wood=batch(M.pine,{seed:8,cast:false}),linen=batch(M.linen,{seed:9,cast:false});
  const W=[[8.7,2,3.4],[6.5,2.1,2.6],[4.3,1.6,3.7],[2.5,2,3],[.3,1.7,4.1],[-1.7,2.1,3.2],[-3.8,1.5,3.8],[-5.7,2.1,2.7],[-7.9,1.8,3.9],[-10.1,2.2,3.3],[-12.4,1.7,4.2]];
  W.forEach(([z,w,h],i)=>{const j=(i*37%11)/11-.5;flatBack(wood,linen,{w,h,at:[-12.95+Math.abs(j)*.5,0,z],yaw:PI/2+j*.32,lean:.05,brace:i%2===0,rails:h>3?2:1,skin:['#cfc3a8','#bfb397','#d6ccb4'][i%3]});
   if(i%3===1)flatBack(wood,linen,{w:w*.8,h:h*.72,at:[-12.55+Math.abs(j)*.5,0,z+.45],yaw:PI/2-j*.3,lean:.09,brace:false,rails:1})});
  W.forEach(([z,w,h],i)=>{const j=(i*53%13)/13-.5,q=z+(i%2?.5:-.3);if(q>-.4&&q<5.6)return;
   flatBack(wood,linen,{w:w*1.05,h:h*(i%2?.86:1.08),at:[12.95-Math.abs(j)*.5,0,q],yaw:-PI/2+j*.32,lean:.05,brace:i%2===1,rails:i%2?1:2,skin:['#c6bba1','#d2c7ae','#b9ad92'][i%3]})});
  flatBack(wood,linen,{w:1.75,h:3.7,at:[-3.05,0,12.9],yaw:.34,rails:2,skin:'#cbbfa4'});flatBack(wood,linen,{w:1.9,h:3.1,at:[3.15,0,12.5],yaw:-.4,rails:1,skin:'#d2c7ae'});
  flatBack(wood,linen,{w:2.1,h:3.4,at:[-11.4,0,-12.4],yaw:.62,rails:2});
  const back=batch(M.plain,{cast:false,seed:4});for(let i=0;i<24;i++)back.add(slab(4.1,.142,.05,.012,1.3),{at:[0,.075+i*.148,-15.84],color:'#17171a',tone:.25});back.done(root,'shutter');
  const shelfX=-3.75,shelfZ=-15.35,shelf=batch(M.pine,{seed:12,cast:false}),pots=batch(M.plain,{seed:13,cast:false}),brassy=batch(M.brass,{seed:14,cast:false});
  shelf.add(slab(3.7,.045,.46,.008),{at:[shelfX,.8,shelfZ],color:'#a57a48'});for(const x of [-1.7,0,1.7])shelf.add(slab(.07,.78,.36,.008),{at:[shelfX+x,.39,shelfZ-.02],color:'#8f683c'});
  shelf.add(slab(3.7,.15,.05,.01),{at:[shelfX,2.02,shelfZ-.18],color:'#a57a48'});for(const x of [-1.8,1.8])shelf.add(slab(.06,1.22,.05,.01),{at:[shelfX+x,1.42,shelfZ-.18],color:'#8f683c'});
  const bulbGeo=lathe([[.012,-.03],[.024,-.01],[.044,.03],[.05,.06],[.043,.092],[.022,.112],[0,.117]],14),bulbs=[],bulbMat=glow('#ffcf8e',1);
  for(let i=0;i<12;i++){const x=shelfX-1.65+i*.3;bulbs.push({geo:bulbGeo,at:[x,2.02,shelfZ-.12],turn:[PI/2,0,0]});brassy.add(rod(.026,.04,12),{at:[x,2.02,shelfZ-.142],turn:[PI/2,0,0],color:'#c79a55'})}
  const bulbMesh=K.merge(bulbs,bulbMat);bulbMesh.castShadow=bulbMesh.receiveShadow=false;root.add(bulbMesh);
  const rr=chance(3);for(let i=0;i<17;i++){const x=shelfX-1.6+i*.2+rr()*.07,h=.04+rr()*.09,q=.02+rr()*.025;pots.add(lathe([[q*.9,0],[q,.006],[q,h],[q*.8,h+.008],[q*.8,h+.02],[0,h+.022]],12),{at:[x,.823,shelfZ+(rr()-.5)*.26],color:['#d8cdb6','#8a6a45','#3f3a36','#c9b48c','#7d3f31'][rr()*5|0]})}
  pots.add(lathe([[.045,0],[.05,.11],[.046,.115],[.04,.01]],14),{at:[shelfX+.9,.823,shelfZ],color:'#cfc3a8'});for(let i=0;i<7;i++)shelf.bar(l=>rod(.0045,l,5),[shelfX+.9+(rr()-.5)*.03,.84,shelfZ+(rr()-.5)*.03],[shelfX+.9+(rr()-.5)*.13,1.05+rr()*.06,shelfZ+(rr()-.5)*.13],{color:'#d9b07a'});
  shelf.done(root,'shelf');pots.done(root,'pots');brassy.done(root,'sockets');
  wood.done(root,'frames');linen.done(root,'linen');
  const pend=new T.Group();root.add(pend);pend.visible=false;const shade=batch(M.iron,{cast:false,receive:false});
  shade.add(lathe([[.2,-.02],[.205,-.015],[.17,.07],[.08,.15],[.045,.19],[.04,.25],[.012,.27]],28),{color:'#2b2f2c'});shade.add(rod(.006,6,6),{at:[0,3.26,0],color:'#1d1d1f'});shade.done(pend,'shade');
  const inner=new T.Mesh(lathe([[.196,-.018],[.16,.065],[.075,.14],[0,.15]],28),glow('#ffdfae',1));inner.material.side=T.DoubleSide;pend.add(inner);const bulb=new T.Mesh(new T.SphereGeometry(.05,14,10),glow('#ffe6bd',1));bulb.position.y=.02;pend.add(bulb);
  const X=BOARDS.x,Z=BOARDS.z,beamGeo=(()=>{const a=LAMP,c=[[-X,.012,-Z],[X,.012,-Z],[X,.012,Z],[-X,.012,Z]],g=new T.BufferGeometry(),p=[];for(let i=0;i<4;i++)p.push(...a,...c[(i+1)%4],...c[i]);p.push(...c[0],...c[1],...c[2],...c[0],...c[2],...c[3]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g})();
  const airMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,blending:T.AdditiveBlending,uniforms:{L:{value:V(...LAMP)},power:{value:0},tint:{value:color('#ffeacb')}},
   vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 p;uniform vec3 L,tint;uniform float power;
    void main(){vec3 o=cameraPosition,d=normalize(p-o);float hit=length(p-o),a=0.,b=1e4;
     // the four sides of the beam: a point is inside when |q|<half after it has been thrown to the floor
     for(int i=0;i<4;i++){vec3 n=i==0?vec3(L.y,6.-L.x,0.):i==1?vec3(-L.y,6.+L.x,0.):i==2?vec3(0.,5.-L.z,L.y):vec3(0.,5.+L.z,-L.y);n=normalize(n);
      float h=dot(o-L,n),v=dot(d,n);if(abs(v)<1e-5){if(h>0.)discard;continue;}float t=-h/v;if(v>0.)b=min(b,t);else a=max(a,t);}
     if(d.y<0.)b=min(b,(.0-o.y)/d.y);if(b<=a||hit<b-.12)discard;
     float s=0.;for(int i=0;i<6;i++){vec3 q=o+d*mix(a,b,(float(i)+.5)/6.);float r=length(q-L);s+=1./(1.+r*r*.09);}s*=(b-a)/6.;
     gl_FragColor=vec4(tint*power*s,1.);}`});
  const air=new T.Mesh(beamGeo,airMat);air.frustumCulled=false;air.renderOrder=5;root.add(air);
  const N=170,dp=new Float32Array(N*3),rd=chance(41);for(let i=0;i<N;i++){const h=.3+rd()*5.6,k=1-h/LAMP[1],x=(rd()*2-1)*X,z=(rd()*2-1)*Z;dp.set([LAMP[0]+(x-LAMP[0])*k,h,LAMP[2]+(z-LAMP[2])*k],i*3)}
  const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
  const dustMat=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},power:{value:0},h:{value:1080}},
   vertexShader:'uniform float time,h;varying float a;void main(){vec3 p=position+vec3(sin(time*.05+position.z*9.),sin(time*.04+position.x*7.)*.6,cos(time*.045+position.y*5.))*.12;vec4 q=viewMatrix*modelMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(h*.0062/max(.4,-q.z),1.,5.);a=smoothstep(4.2,6.4,-q.z)*smoothstep(19.,8.,-q.z);}',
   fragmentShader:'uniform float power;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*power*a*smoothstep(.5,.1,d),1.);}'});
  const dust=new T.Points(dg,dustMat);dust.frustumCulled=false;dust.renderOrder=6;root.add(dust);
  const sun=new T.DirectionalLight('#fff3e2',0);sun.position.set(...LAMP);
  const stopLamp=new T.PointLight('#ffc88a',9,9),rowLamp=new T.PointLight('#ffbf78',3.2,8);rowLamp.position.set(shelfX,1.95,shelfZ+.75);stopLamp.position.set(0,1.7,0);
  const live={sun,lamps:[stopLamp,rowLamp],turn:new T.Quaternion()};
  const GREY=color('#6b6862'),TAPES=['#f3f0e6','#d29a1f','#5f7d3a','#6d3557'].map(color);
  let want={place:null,work:1,key:null,tape:-1,lamp:null},place=null,level=1,work=1,lampK=0,tint=[0,0,0,0],lampNow=null,told=null,dim=1,dimTo=1;
  const stateOf=n=>{const s=n&&P.S[n];return s?{place:n,work:s.work,key:P.key(n),tape:s.tape??-1,lamp:s.lamp||null}:{place:null,work:1,key:null,tape:-1,lamp:null}};
  const same=(a,b)=>(a?.from+''+a?.pool)===(b?.from+''+b?.pool);
  let keyNow=null;R.things=R.things||[];
  function hang(k){keyNow=k;
   if(k){U.keyL.value.set(...k.from);U.keyR.value.set(k.pool[0],k.pool[1],k.r,k.r);U.keyRound.value=1;pend.position.set(...k.from);U.poolP.value.set(k.pool[0],.5,k.pool[1]);sun.color.set('#ffd3a0');sun.position.set(k.from[0]-k.pool[0],k.from[1],k.from[2]-k.pool[1]);
    ctx.light?.({shadow:{at:[k.pool[0],.6,k.pool[1]],r:k.r+1.1}})}
   else{U.keyL.value.set(...LAMP);U.keyR.value.set(0,0,X,Z);U.keyRound.value=0;sun.color.set('#fff3e2');sun.position.set(...LAMP);ctx.light?.({shadow:{at:[0,0,0],r:8.2}})}}
  function paint(){
   const w=work*dim,own=keyNow?0:Math.min(w,level),k=keyNow?level*dim:0;
   sun.intensity=keyNow?k*4.9:own*4.2;U.house.value=Math.max(0,w-own)*4.2;U.bounce.value=w*2.5;U.poolC.value.set('#ffc896').multiplyScalar(k*2.3);
   airMat.uniforms.power.value=.0125*w*(want.place&&P.S[want.place].work>.9?.3:1);dustMat.uniforms.power.value=.55*w;face.material.color.set('#fff1da').multiplyScalar(.02+15*w);
   pend.visible=!!keyNow&&level>.02;inner.material.color.set('#ffd29a').multiplyScalar(k*2.2);bulb.material.color.set('#ffe0b0').multiplyScalar(k*9);
   const row=.35+.65*dim;bulbMat.color.set('#ffc27a').multiplyScalar(4.2*row);rowLamp.intensity=3.2*row;
   if(lampNow){stopLamp.position.set(...lampNow.at);stopLamp.color.set(lampNow.color);stopLamp.distance=lampNow.reach;stopLamp.intensity=lampNow.power*lampK*dim}else stopLamp.intensity=0;
   tint.forEach((q,i)=>U.tapes.value[i].copy(GREY).lerp(TAPES[i],q))}
  function finish(){level=1;work=want.work;dim=dimTo;if(!same(keyNow,want.key)||!keyNow!==!want.key)hang(want.key);lampNow=want.lamp;lampK=lampNow?1:0;tint=[0,1,2,3].map(i=>i===want.tape?1:0);place=want.place;paint();show(true)}
  function scene({id,uid,station,step,jump}){
   const n=id===null||id===undefined?null:P.stationOf(id,uid)||(Object.hasOwn(P.S,station)?station:told);want=stateOf(n);hatch.visible=n!=='prompter';dimTo=1;if(jump)finish()}
  const eyeBox=new T.Frustum(),em=new T.Matrix4(),ball=new T.Sphere();
  function show(jump,camera){if(camera)eyeBox.setFromProjectionMatrix(em.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const o of R.things){if(o.home===want.place){o.inner.visible=true;continue}if(!o.inner.visible)continue;
    const s=P.S[o.home];ball.set(V(...s.t).applyMatrix4(root.matrixWorld),1.4);const bare=want.place==='walls'||want.place==='ghost';
    if(jump||!want.place||!camera||!eyeBox.intersectsSphere(ball)||bare&&work<.35)o.inner.visible=false}}
  hang(null);finish();
  const go=(a,b,dt,secs)=>a<b?Math.min(b,a+dt/secs):Math.max(b,a-dt/secs);
  function update(dt,t,info){dustMat.uniforms.time.value=t;
   work=go(work,want.work,dt,1.3);dim=go(dim,dimTo,dt,.9);
   if(!same(keyNow,want.key)||!keyNow!==!want.key){level=go(level,0,dt,.55);if(level<=0)hang(want.key)}else level=go(level,1,dt,.9);
   if(lampNow!==want.lamp){lampK=go(lampK,0,dt,.4);if(lampK<=0)lampNow=want.lamp}else lampK=go(lampK,lampNow?1:0,dt,.7);
   tint=tint.map((q,i)=>go(q,i===want.tape?1:0,dt,1.1));place=want.place;paint();show(false,info?.camera)}
  function environment(gpu){const s=new T.Scene(),mat=(c,p)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(p),side:T.DoubleSide}),put=(w,h,at,c,p)=>{const x=new T.Mesh(new T.PlaneGeometry(w,h),mat(c,p));x.position.set(...at);x.lookAt(0,0,0);s.add(x)};
   s.add(new T.Mesh(new T.SphereGeometry(40,16,12),new T.MeshBasicMaterial({color:'#0b0a0a',side:T.BackSide})));put(5,4,[-5,13,-7],'#fff0d8',16);put(2.4,6,[11,5,4],'#ffce96',2.2);put(9,.5,[-3,2,-15],'#ffc27a',9);put(16,14,[0,-9,0],'#c59a66',.5);
   const g=new T.PMREMGenerator(gpu),x=g.fromScene(s,.02,.1,100).texture;g.dispose();return x}
  const parts={hatch,floor,tint:i=>TAPES[i],get state(){return {place,work,level,tape:want.tape}}};
  return {root,parts,whole:true,dome:true,scene,update,arrive(s){told=s},
   cue(name,d={}){if(name==='dim')dimTo=d.lamp??1;if(name==='work')want={...want,work:d.to??1};if(name==='floor')want={...want,tape:['white','mustard','green','plum'].indexOf(d.value)}},
   size(h){dustMat.uniforms.h.value=h},
   stations:P.stations(dir,ctx.stations),door:P.doors.door,gate:P.doors.gate,travel:(a,b)=>P.travel(a,b,dir),
   env:{live,sky:{zenith:'#040405',middle:'#050506',horizon:'#060607',ground:'#040404',glow:'#000000',stars:0,bands:0},fog:{color:'#060607',density:.016},sun:{dir:LAMP,color:'#fff3e2',power:0},fill:{dir:[.3,.9,.3],color:'#8d95a6',power:0},
    air:{sky:'#3b3d43',ground:'#1b1815',power:.8},spot:{power:0},paper:.9,ibl:.32,environment,exposure:1.02,bloom:.42,threshold:1.25,shadow:{at:[0,0,0],r:8.2},grade:{saturation:1.04,contrast:1,vignette:.3}}}
 }}
})();
