
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,merge,windy,canvasTexture}=K,PI=Math.PI;
 const MOODS={
  garden:{floor:'grass',tree:true,grass:24000,reed:'#a8a263',stone:'#a8957a',wall:null,env:{
   sky:{zenith:'#1d2f55',middle:'#8a6f86',horizon:'#f0a868',ground:'#3b3029',glow:'#ff9d52',glowDir:[-.75,.1,-.65],glowSize:.42,stars:.22,bands:.75},
   fog:{color:'#c79a80',density:.0125},sun:{dir:[-.72,.42,-.5],color:'#ffbe88',power:3},fill:{dir:[.6,.5,.7],color:'#9db4e0',power:.75},
   air:{sky:'#b9aecb',ground:'#8f7458',power:2.3},land:{color:'#7d7350',path:'#cdb795'},ibl:.7,exposure:1.05,bloom:.6,threshold:1.1,
   grade:{saturation:1.02,contrast:1.1,vignette:.24}}},
  booth:{floor:'wood',wall:'slats',wood:'#a98a68',lamps:[[-3.2,2.4,-1.8,'#ffc894',13,8],[3.4,2.4,-1.2,'#ffc894',13,8]],env:{
   sky:{zenith:'#141a2c',middle:'#383447',horizon:'#8d6a58',ground:'#201a17',glow:'#d99a66',glowDir:[.4,.04,-.9],glowSize:.4,stars:.55,bands:.4},
   fog:{color:'#6a5650',density:.013},sun:{dir:[.4,.75,.5],color:'#ffbe86',power:.9},fill:{dir:[-.6,.4,.6],color:'#7787b5',power:.35},
   air:{sky:'#a0949c',ground:'#73604f',power:1.8},land:{color:'#5d5142',path:'#c4aa86'},paper:.55,ibl:.6,exposure:1.1,bloom:.7,threshold:1.05,grade:{saturation:1.02,contrast:1.05,vignette:.4}}},
  wonders:{floor:'grass',grass:26000,reed:'#7f938c',stone:'#8a8b88',islands:true,fireflies:260,lamps:[],env:{
   sky:{zenith:'#0a1226',middle:'#1d3047',horizon:'#4d6f80',ground:'#0f161d',glow:'#7fa9ad',glowDir:[.25,.06,-.95],glowSize:.5,stars:1,bands:.18},
   fog:{color:'#2e4554',density:.0145},sun:{dir:[.45,.62,.4],color:'#c9daf2',power:1.5},fill:{dir:[-.5,.35,.7],color:'#ffc9a0',power:.55},
   air:{sky:'#7d95ad',ground:'#4c5a5c',power:2.1},land:{color:'#3c4a48',path:'#9fb0b2'},paper:.28,spot:{color:'#ffd9a8',power:17},ibl:.7,exposure:1.1,bloom:.9,threshold:.95,grade:{saturation:1.05,contrast:1.08,vignette:.38}}},
  workshop:{floor:'stone',wall:'frames',wood:'#c79a68',lamps:[[-2,3.4,0,'#fff0d2',16,11]],env:{
   sky:{zenith:'#5f87a8',middle:'#b9cdd2',horizon:'#f3e2c0',ground:'#8c7d69',glow:'#fff0c8',glowDir:[-.5,.4,-.6],glowSize:.5,stars:0,bands:.7},
   fog:{color:'#d8ccb2',density:.012},sun:{dir:[-.5,.62,.2],color:'#fff0d0',power:2.6},fill:{dir:[.6,.4,.6],color:'#bcd3e6',power:.6},
   air:{sky:'#cfdbe0',ground:'#a08c70',power:1.1},land:{color:'#8b7f68',path:'#e2d0ac'},ibl:.6,exposure:.82,bloom:.35,threshold:1.3,grade:{vignette:.2}}},
  meeting:{floor:'wood',wall:'slats',wood:'#7d4f33',lamps:[[-2.6,1.9,-1,'#ffb765',20,9],[3,2.4,-2,'#ffa858',8,8]],env:{
   sky:{zenith:'#1b2138',middle:'#4a3b52',horizon:'#b87556',ground:'#241a16',glow:'#ef8d58',glowDir:[-.3,.03,-.95],glowSize:.35,stars:.35,bands:.5},
   fog:{color:'#6b4a40',density:.014},sun:{dir:[-.4,.5,.5],color:'#ffb783',power:1.1},fill:{dir:[.6,.4,.5],color:'#8a93c0',power:.45},
   air:{sky:'#8a7480',ground:'#523525',power:.95},land:{color:'#4c3a30',path:'#cfa67a'},ibl:.4,exposure:1.05,bloom:.6,threshold:1.05,grade:{vignette:.36}}},
  library:{floor:'wood',wall:'shelves',wood:'#5d3f2c',lamps:[[0,2.9,-1.4,'#ffd08a',20,11],[-3.2,2.1,0,'#ffbe70',8,7],[3.2,2.1,0,'#ffbe70',8,7]],env:{
   sky:{zenith:'#101b2c',middle:'#28384a',horizon:'#7d6a55',ground:'#17130f',glow:'#c99a62',glowDir:[.6,.05,-.7],glowSize:.35,stars:.45,bands:.3},
   fog:{color:'#4a4338',density:.013},sun:{dir:[.35,.7,.45],color:'#ffd9a8',power:1},fill:{dir:[-.6,.4,.5],color:'#7f9cc4',power:.4},
   air:{sky:'#6f7480',ground:'#47331f',power:.9},land:{color:'#3e372c',path:'#c2a67c'},ibl:.38,exposure:1.1,bloom:.6,threshold:1.05,grade:{vignette:.38}}},
  practice:{floor:'stone',wall:'frames',wood:'#b98a5e',lamps:[],env:{
   sky:{zenith:'#3f6e9e',middle:'#a5c4d4',horizon:'#ffdcae',ground:'#7f7a70',glow:'#ffe0a0',glowDir:[.6,.2,-.7],glowSize:.5,stars:0,bands:.8},
   fog:{color:'#e2cdae',density:.011},sun:{dir:[.65,.42,.25],color:'#ffdfac',power:3},fill:{dir:[-.6,.5,.5],color:'#b4cde8',power:.6},
   air:{sky:'#c3d3df',ground:'#a08d74',power:1.1},land:{color:'#8f8a74',path:'#ead7b2'},ibl:.6,exposure:.8,bloom:.35,threshold:1.3,grade:{vignette:.2}}}
 };
 const wood=canvasTexture(512,512,(c,w)=>{
  const r=chance(4);c.fillStyle='#d8d0c6';c.fillRect(0,0,w,w);
  for(let x=0;x<8;x++){const s=205+r()*45;c.fillStyle=`rgb(${s},${s-6},${s-14})`;c.fillRect(x*64+1,0,62,w);
   for(let k=0;k<26;k++){c.strokeStyle=`rgba(70,45,25,${.05+r()*.12})`;c.beginPath();const a=x*64+r()*62;c.moveTo(a,0);c.bezierCurveTo(a+r()*8-4,170,a+r()*8-4,340,a+r()*4-2,512);c.stroke()}}
 },{repeat:true});
 const speck=canvasTexture(512,512,(c,w)=>{
  const r=chance(9);c.fillStyle='#c9c6c0';c.fillRect(0,0,w,w);
  for(let k=0;k<5200;k++){const s=150+r()*105,q=1+r()*r()*9;c.fillStyle=`rgba(${s},${s-3},${s-8},.22)`;c.beginPath();c.arc(r()*w,r()*w,q,0,7);c.fill()}
 },{repeat:true});
 function create(ctx,options){
  const mood=MOODS[options.mood]||MOODS.garden,R=ctx.place.radius,root=new T.Group(),r=chance(options.mood.length*97+R);
  const parts=[],lit=[],boxG=new T.BoxGeometry(1,1,1),box=(at,scale,color,turn)=>parts.push({geo:boxG,at,scale,color,turn});
  const names=options.use||ctx.stations,stations={},winds=[],hub=options.mood==='garden';
  names.forEach((name,i)=>{
   const n=names.length;let phi,at,yaw;
   if(hub){
    phi=[.62,2.75,4.75][i]??i*2;at=[Math.sin(phi)*4.1,0,-Math.cos(phi)*4.1];yaw=PI-phi
   }else{
    phi=n===1?0:mixDeg(66,-66,i/(n-1));const q=n===1?.12:R*.7;at=[Math.sin(phi)*q,0,-Math.cos(phi)*q];yaw=-phi
   }
   stations[name]={at,yaw}
  });
  function mixDeg(a,b,k){return (a+(b-a)*k)*PI/180}
  const tex=(mood.floor==='wood'?wood:speck).clone();tex.needsUpdate=true;tex.repeat.set(R/2.4,R/2.4);
  const ground=new T.Mesh(new T.CircleGeometry(R,72),new T[mood.floor==='wood'?'MeshStandardMaterial':'MeshLambertMaterial']({map:tex,color:mood.floor==='wood'?mood.wood:mood.floor==='stone'?'#b9a88e':mood.env.land.color,...(mood.floor==='wood'&&{roughness:.55})}));
  ground.rotation.x=-PI/2;ground.position.y=mood.floor==='grass'?.004:.06;ground.receiveShadow=true;root.add(ground);
  if(mood.floor!=='grass')parts.push({geo:new T.CylinderGeometry(R,R+.12,.06,72,1,true),at:[0,.03,0],color:mood.wood});
  if(!hub)for(const s of [-1,1]){box([s*1.7,.55,R-.3],[.34,1.1,.34],mood.stone||'#8d7a63');box([s*1.7,1.13,R-.3],[.42,.06,.42],'#3a3128');lit.push([s*1.7,1.27,R-.3])}
  if(mood.wall==='slats'){
   for(let i=0;i<96;i++){const a=(i/95-.5)*PI*1.32,h=3.1+.25*Math.sin(i*.35);box([Math.sin(a)*(R-.35),h/2+.05,-Math.cos(a)*(R-.35)],[.085,h,.2],i%7===3?'#d5a066':mood.wood,[0,-a,0])}
   parts.push({geo:new T.CylinderGeometry(R-.2,R-.2,3.6,64,1,true,PI-PI*.68,PI*1.36),at:[0,1.8,0],color:'#2c2019'})
  }
  if(mood.wall==='shelves'){
   const books=['#7c3b2e','#c79a55','#3c5560','#8c7a5c','#d9c7a0','#4d5a3f','#5b3547'];
   for(let i=0;i<13;i++){const a=(i/12-.5)*PI*1.18,x=Math.sin(a)*(R-.5),z=-Math.cos(a)*(R-.5),c=Math.cos(a),s=Math.sin(a);
    box([x*1.03,2.1,z*1.03],[1.5,4.2,.06],'#2e2018',[0,-a,0]);box([x+c*.76,2.1,z+s*.76],[.05,4.2,.36],mood.wood,[0,-a,0]);
    for(let y=0;y<7;y++){box([x,.12+y*.6,z],[1.5,.045,.36],mood.wood,[0,-a,0]);
     for(let u=-.68;u<.66;){const w=.03+r()*.05,h=.3+r()*.18;if(r()>.1)box([x+c*(u+w/2),.15+y*.6+h/2,z+s*(u+w/2)],[w*.92,h,.24],books[Math.floor(r()*7)],[0,-a,0]);u+=w+(r()>.93?.12:0)}}}
  }
  if(mood.wall==='frames'){
   for(let i=0;i<9;i++){const a=(i/8-.5)*PI*1.15,x=Math.sin(a)*(R-.35),z=-Math.cos(a)*(R-.35),c=Math.cos(a),s=Math.sin(a);
    for(const u of [-1.05,0,1.05])box([x+c*u,1.9,z+s*u],[u?.1:.045,3.7,u?.14:.06],mood.wood,[0,-a,0]);
    for(const y of [.12,1.2,3.72])box([x,y,z],[2.2,y===1.2?.05:.12,.14],mood.wood,[0,-a,0])}
  }
  if(mood.islands)for(const s of Object.values(stations)){
   parts.push({geo:new T.CylinderGeometry(2.5,2.72,.13,56),at:[s.at[0],.065,s.at[2]],color:mood.stone});
   const ring=new T.Mesh(new T.TorusGeometry(2.56,.012,6,90),new T.MeshBasicMaterial({color:new T.Color('#9fe0ea').multiplyScalar(1.1)}));
   ring.rotation.x=PI/2;ring.position.set(s.at[0],.1,s.at[2]);root.add(ring)
  }
  let kite,line,kiteAt;
  if(mood.tree){
   if(window.createAtriumTree){const tree=window.createAtriumTree(T);tree.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});root.add(tree)}
   for(let i=0;i<44;i++){const a=i/44*PI*2;parts.push({geo:boxG,at:[Math.sin(a)*2.35,.2,-Math.cos(a)*2.35],scale:[.33,.4+.03*r(),.42],turn:[0,-a,0],color:r()>.5?'#a8957a':'#97846a'})}
   for(const s of Object.values(stations)){const a=s.yaw;lit.push([s.at[0]+Math.sin(a+1)*2.6,.34,s.at[2]+Math.cos(a+1)*2.6]);box([s.at[0]+Math.sin(a+1)*2.6,.12,s.at[2]+Math.cos(a+1)*2.6],[.2,.24,.2],'#4a3d30')}
   kite=new T.Group();const mid=V(0,0,.16),c=[V(0,.78,0),V(.6,0,0),V(0,-.92,0),V(-.6,0,0)];
   for(let k=0;k<4;k++){const g=new T.BufferGeometry().setFromPoints([c[k],c[(k+1)%4],mid]);g.computeVertexNormals();
    kite.add(new T.Mesh(g,new T.MeshStandardMaterial({color:['#f1bb6e','#d67249','#ffefc5','#40a8a0'][k],side:T.DoubleSide,roughness:.7,emissive:['#f1bb6e','#d67249','#ffefc5','#40a8a0'][k],emissiveIntensity:.16})))}
   root.add(kite);
   line=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(25*3),3)),new T.LineBasicMaterial({color:'#f6e6c8',transparent:true,opacity:.6}));line.frustumCulled=false;root.add(line)
  }
  const solid=merge(parts,new T.MeshLambertMaterial({vertexColors:true}));root.add(solid);
  if(lit.length)root.add(Object.assign(merge(lit.map(at=>({geo:boxG,at,scale:[.17,.2,.17],color:'#ffd595'})),new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.9,1.7,1.4)})),{castShadow:false}));
  if(mood.grass){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.02,0,0,.02,0,0,-.014,.24,.03,.014,.24,.03,0,.5,.1]),3));g.setIndex([0,1,2,2,1,3,2,3,4]);
   g.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,.3,0,1,.3,0,1,.3,0,1,.3,0,1,.3]),3));
   const mat=windy(new T.MeshLambertMaterial({color:mood.reed,side:T.DoubleSide}),{strength:.13,height:.5});winds.push(mat.userData.wind);
   const field=new T.InstancedMesh(g,mat,mood.grass),o=new T.Object3D(),tint=new T.Color();let n=0;
   const free=(x,z)=>Object.values(stations).every(s=>{
     const dx=x-s.at[0],dz=z-s.at[2],c=Math.cos(s.yaw),q=Math.sin(s.yaw),lx=dx*c-dz*q,lz=dx*q+dz*c;return Math.hypot(dx,dz)>2.75&&!(Math.abs(lx)<1.5&&lz>0&&lz<5.6)});
   for(let tries=0;n<mood.grass&&tries<mood.grass*4;tries++){
    const a=r()*PI*2,q=Math.sqrt(r())*(R+4),x=Math.sin(a)*q,z=Math.cos(a)*q;
    if(hub&&q<2.7||!free(x,z)||!hub&&Math.abs(x)<1.3&&z>0||hub&&Math.abs(q-8.3)<.8)continue;
    if(Math.sin(x*.9+1.3)*Math.sin(z*.8)+r()*1.6<.1)continue;
    o.position.set(x,0,z);o.rotation.set(0,r()*PI*2,(r()-.5)*.5);const h=(.3+r()*r()*.9)*(hub?.85:1.2);o.scale.set(1.1,h,1.1);o.updateMatrix();field.setMatrixAt(n,o.matrix);
    field.setColorAt(n,tint.setScalar(.65+r()*.6));n++
   }
   field.count=n;field.receiveShadow=true;field.frustumCulled=false;root.add(field)
  }
  let flies;
  if(mood.fireflies){
   const p=new Float32Array(mood.fireflies*3);for(let i=0;i<mood.fireflies;i++){const a=r()*PI*2,q=Math.sqrt(r())*R;p.set([Math.sin(a)*q,.3+r()*r()*3.4,Math.cos(a)*q],i*3)}
   const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3));
   flies=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},w:{value:1}},
    vertexShader:'uniform float time;varying float a;void main(){vec3 p=position;float s=p.x*7.+p.z*3.;p+=vec3(sin(time*.31+s),.5*sin(time*.47+s*1.7),cos(time*.27+s*.6))*.55;a=pow(.5+.5*sin(time*.8+s*2.3),4.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(46./-m.z,1.5,12.);}',
    fragmentShader:'varying float a;uniform float w;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.9,1.35,.6),a*w*smoothstep(.5,.0,d));}',
    blending:T.AdditiveBlending}));flies.frustumCulled=false;root.add(flies)
  }
  const env={...mood.env,lamps:(mood.lamps||[]).map(([x,y,z,color,power,reach])=>({at:[x,y,z],color,power,reach}))};
  const anchor=V(-3.6,1.1,5.2);kiteAt=V();
  return {root,env,stations,
   track:{kite:()=>kiteAt.clone().applyMatrix4(root.matrixWorld)},
   presence(w){if(flies)flies.material.uniforms.w.value=w},
   update(dt,t){
    for(const w of winds)w.value=t;
    if(flies)flies.material.uniforms.time.value=t;
    if(kite){
     const gust=.5+.5*Math.sin(t*.37)*Math.sin(t*.91+1);
     kiteAt.set(2.1+Math.sin(t*.5)*.55+gust*.5,6.3+Math.sin(t*.83)*.3+gust*.35,.6+Math.cos(t*.41)*.5);kite.position.copy(kiteAt);
     kite.rotation.set(-.35+Math.sin(t*1.3)*.07,.35+Math.sin(t*.6)*.2,-.3+Math.sin(t*1.9)*.09*(.5+gust));
     const p=line.geometry.attributes.position;
     for(let i=0;i<25;i++){const k=i/24,s=Math.sin(k*PI);p.setXYZ(i,K.mix(anchor.x,kiteAt.x,k)+s*.15*Math.sin(t*2+k*5),K.mix(anchor.y,kiteAt.y,k)-s*.55,K.mix(anchor.z,kiteAt.z,k))}
     p.needsUpdate=true
    }
   }}
 }
 window.JourneyWorlds.sketch={create}
})();
