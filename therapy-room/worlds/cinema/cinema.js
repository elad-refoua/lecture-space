
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,damp,clamp,mix}=K,AT=[0,0,0];
 const HOUSE={open:1,film:.15,after:.4};
 window.JourneyWorlds.cinema={create(ctx,options={}){
  const C=window.CinemaKit,M=window.CinemaMachine,{LINEN,U,matter,rod,tube}=C,root=new T.Group(),r=K.chance(8),o=new T.Object3D();
  const land=window.CinemaLand.build(),chairs=window.CinemaChairs.create();root.add(land.root,chairs.root);
  const W=LINEN.width/2+.24,H=LINEN.height/2+.23,CY=LINEN.at[1],Z=LINEN.at[2]-.07,show={value:1},tint={value:new T.Color(1,.95,.85)};
  {
   const g=new T.PlaneGeometry(2*W,2*H,48,20),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),u=Math.abs(x)/W,v=Math.abs(y)/H,e=Math.max(sm(.93,1,u),sm(.89,1,v));
    p.setZ(i,(.035*Math.sin(x*2.1+y*.5)+.02*Math.sin(x*5.3-y*1.1))*e-.012+.05*sm(.9,1,v)*Math.sin(x*8.2)*(y<0?.7:.4));
    if(v>.999)p.setY(i,y*(1-.012*(.5-.5*Math.cos(x*Math.PI*2/.64))));if(u>.999)p.setX(i,x*(1-.008*(.5-.5*Math.cos(y*Math.PI*2/.64))))}
   g.computeVertexNormals();g.translate(0,CY,Z);
   const m=matter({key:'linen',rough:.95,side:T.DoubleSide,linen:0,albedo:`vec2 q=vG.xy;vec4 a=nz(q*.12),b=nz(q*vec2(3.1,.5)),c=nz(q*vec2(.5,3.1));float weave=(b.g+c.g)*.5;vec3 cloth=vec3(.80,.745,.64)*(.86+.14*a.r+.16*weave);
     float seam=1.-smoothstep(.0,.014,abs(mod(q.x+3.84,1.097)-.55));cloth*=1.-.16*seam;
     vec4 pt[4];pt[0]=vec4(-2.35,1.35,.30,.22);pt[1]=vec4(1.75,3.75,.24,.30);pt[2]=vec4(2.95,1.02,.34,.19);pt[3]=vec4(-3.05,3.95,.22,.2);
     for(int i=0;i<4;i++){vec2 d=abs(q-pt[i].xy)-pt[i].zw;float s=max(d.x,d.y);if(s<0.)cloth*=i==1?vec3(.95,.93,.90):vec3(1.05,1.02,.95);cloth*=1.-.30*smoothstep(.016,.004,abs(s+.022))*step(.45,fract((q.x+q.y)*17.));}
     vec2 h=abs(q-vec2(0.,${CY}))-vec2(${W.toFixed(3)},${H.toFixed(3)});float hem=max(h.x,h.y);cloth*=1.-.22*smoothstep(.012,.0,abs(hem+.09));vec2 ey=vec2(mod(q.x+.32,.64)-.32,0.);
     diffuseColor.rgb=cloth;gH=weave*.0012;
     vec2 f=(q-vec2(0.,${CY}))/vec2(${(LINEN.width/2).toFixed(3)},${(LINEN.height/2).toFixed(3)});vec2 ed=smoothstep(1.004,.985,abs(f));float pic=ed.x*ed.y;
     gGlow=cloth*uTint*uShow*pic*(1.12-.30*dot(f,f)*.5)+cloth*uTint*uShow*.24;`});
   const base=m.onBeforeCompile;m.onBeforeCompile=s=>{base(s);s.uniforms.uShow=show;s.uniforms.uTint=tint;s.fragmentShader='uniform float uShow;uniform vec3 uTint;\n'+s.fragmentShader};
   const mesh=new T.Mesh(g,m);mesh.name='linen';mesh.receiveShadow=false;root.add(mesh);
   const cords=[],cord=(a,b,sag=.03)=>cords.push({geo:tube([a,[mix(a[0],b[0],.5),mix(a[1],b[1],.5)-sag,mix(a[2],b[2],.5)],b],.008,6,4),color:'#b9a27a'});
   for(const s of [-1,1]){for(const y of [H,H*.5,0,-H*.5])cord([s*W,CY+y,Z],[s*4.2,CY+y*1.06,-7.16],.015);cord([s*W,CY-H,Z],[s*4.02,.02,-6.7],0);for(const y of [H*1.06,H*.53,0,-H*.53])cords.push({geo:new T.TorusGeometry(.215,.011,5,16).rotateX(Math.PI/2),at:[s*4.28,CY+y,-7.28],color:'#b9a27a'});cords.push({geo:rod([s*4.02,-.1,-6.7],[s*4.06,.16,-6.62],.016),color:'#6b4527'})}
   cords.push({geo:tube([[-4.2,CY+H+.20,-7.2],[-2,CY+H+.105,Z],[0,CY+H+.085,Z],[2,CY+H+.105,Z],[4.2,CY+H+.20,-7.2]],.011,20,4),color:'#b9a27a'});for(let x=-3.84;x<3.9;x+=.64)cords.push({geo:new T.TorusGeometry(.058,.007,4,10).scale(1,1.3,1).rotateY(1.2),at:[x,CY+H+.03,Z],color:'#b9a27a'});
   const c=K.merge(cords,matter({key:'cords',vertex:true,rough:.9}));c.name='cords';root.add(c)
  }
  function sm(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
  const films=options.reels||[],machine=M.machine(),steel=matter({key:'reel big',shine:true,vertex:true,rough:.36,metal:.5,albedo:'vec4 a=tri(vG,gn,3.);diffuseColor.rgb*=.75+.4*a.r;gR=.28+.35*a.g;'}),reels=M.pair(steel);root.add(machine,...reels);
  const shelf=M.shelf(films),SY=1.36;shelf.root.position.set(-7.18,0,6.15);shelf.root.rotation.y=SY;root.add(shelf.root);
  {const g=window.CinemaChairs.folded(),mat=matter({key:'folded',vertex:true,rough:.7,albedo:'vec4 b=tri(vG*vec3(1.,.3,1.),gn,3.);diffuseColor.rgb*=.6+.6*b.g;'}),geo=K.merge(g).geometry,m=new T.InstancedMesh(geo,mat,4);
   for(let i=0;i<4;i++){o.position.set(-6.75+i*.10,0,7.75+i*.15);o.rotation.set(-.17,2.55,0,'YXZ');o.scale.setScalar(1);o.updateMatrix();m.setMatrixAt(i,o.matrix)}o.rotation.order='XYZ';m.castShadow=true;m.name='folded chairs';m.computeBoundingSphere();root.add(m)}
  const bulbs=[],posts=[],wire=[];
  {
   const L=[[[-4.2,5.75,-7.2],[-8.55,3.75,-2.6]],[[-8.55,3.75,-2.6],[-8.75,3.85,2.9]],[[-8.75,3.85,2.9],[-6.7,4.45,9.7]],[[4.2,5.75,-7.2],[8.75,3.8,-2.4]],[[8.75,3.8,-2.4],[9.3,4.6,3.3]],[[9.3,4.6,3.3],[9.3,6.6,10.2]],[[-6.7,4.45,9.7],[2.5,4.35,9.8]]];
   for(const [a,b] of L){const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/.92),sag=.09*n*.55,pt=k=>[mix(a[0],b[0],k),mix(a[1],b[1],k)-sag*4*k*(1-k),mix(a[2],b[2],k)];wire.push({geo:tube(Array.from({length:9},(_,i)=>pt(i/8)),.0065,14,3),color:'#15191a'});for(let i=1;i<n;i++)bulbs.push(pt(i/n))}
   for(const [x,y,z,f] of [[-8.55,3.8,-2.6,0],[-8.75,3.9,2.9,0],[-6.7,4.5,9.7,2.9],[8.75,3.85,-2.4,0],[9.3,4.65,3.3,0],[9.3,6.65,10.2,3.4],[2.5,4.4,9.8,2.9]])posts.push({geo:rod([x,f-.2,z],[x*1.004,y,z],.05,.036),color:'#a08a6c'});
  }
  shelf.root.updateMatrixWorld(true);const lamp=V(...shelf.lamp).applyMatrix4(shelf.root.matrix);bulbs.push(lamp.toArray());posts.push({geo:new T.ConeGeometry(.13,.1,16,1,true),at:[lamp.x,lamp.y+.07,lamp.z],color:'#4f918d'},{geo:rod([lamp.x,lamp.y+.1,lamp.z],[lamp.x-.36,lamp.y+.06,lamp.z-.08],.012),color:'#2a2c2d'});
  {const S=window.CinemaLand.RISE;for(const [x,y,z] of [[4.7,S,3.5],[6,S*5.6,3.5],[7.4,S*11,3.5],[9.0,S*11,3.5]])posts.push({geo:rod([x,y,z],[x,y+.9,z],.016),color:'#33393b'});const T0=[[4.7,S+.9,3.5],[7.4,S*11+.9,3.5],[9.2,S*11+.9,3.5],[9.2,S*11+1.02,5.25],[9.2,S*23+1.0,8.75],[9.2,S*23+1.0,10.3]];for(const i of [2,3,4,5])posts.push({geo:rod([T0[i][0],T0[i][1]-.95,T0[i][2]],T0[i],.016),color:'#33393b'});posts.push({geo:rod([9.2,S*17,7],[9.2,S*17+1,7],.016),color:'#33393b'});for(let i=0;i<5;i++)posts.push({geo:rod(T0[i],T0[i+1],.02),color:'#33393b'})}
  const wood=K.merge([...posts,...wire],matter({key:'posts',vertex:true,rough:.75,side:T.DoubleSide}));wood.name='posts and wire';root.add(wood);
  const glass=new T.InstancedMesh(new T.SphereGeometry(.043,7,5).scale(1,1.25,1),new T.MeshBasicMaterial(),bulbs.length),cap=new T.InstancedMesh(new T.CylinderGeometry(.02,.026,.05,8),matter({key:'caps',color:'#23282a',rough:.6}),bulbs.length);
  bulbs.forEach((b,i)=>{o.position.set(b[0],b[1]-.085,b[2]);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();glass.setMatrixAt(i,o.matrix);o.position.y+=.065;o.updateMatrix();cap.setMatrixAt(i,o.matrix)});glass.name='bulbs';for(const m of [glass,cap]){m.computeBoundingSphere();root.add(m)}
  const halo=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(b=>[b[0],b[1]-.09,b[2]]),3)),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{h:{value:1080},on:{value:1}},
   vertexShader:'uniform float h;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(h*.22,h*projectionMatrix[1][1]*.5*.56/max(.5,-p.z));a=smoothstep(.5,2.5,-p.z)*exp(-.012*-p.z);}',
   fragmentShader:'uniform float on;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(vec3(1.,.60,.25)*on*.62*g*a,1.);}'}));halo.name='bulb light';halo.frustumCulled=false;root.add(halo);
  const S0=M.LENS,DZ=S0[2]-LINEN.at[2],beamU={...U,on:{value:1},tint,apex:{value:V(...S0)}};
  {
   const x=LINEN.width/2,y=LINEN.height/2,z=LINEN.at[2]+.03,g=new T.BufferGeometry(),q=[S0,[-x,CY+y,z],[x,CY+y,z],[x,CY-y,z],[-x,CY-y,z]];g.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));g.setIndex([0,2,1,0,3,2,0,4,3,0,1,4,1,2,3,1,3,4]);
   const beam=new T.Mesh(g,new T.ShaderMaterial({uniforms:beamU,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:`varying vec3 p;uniform sampler2D uNoise;uniform float uT,on;uniform vec3 tint,apex;
     float side(vec3 q,int i){float s=(apex.z-q.z)/${DZ.toFixed(3)};float dy=q.y-apex.y-s*${(CY-S0[1]).toFixed(3)};return i==0?${x.toFixed(3)}*s-q.x:i==1?${x.toFixed(3)}*s+q.x:i==2?${y.toFixed(3)}*s-dy:i==3?${y.toFixed(3)}*s+dy:1.-s;}
     void main(){vec3 o=cameraPosition,d=normalize(p-o);float across=smoothstep(.90,.60,abs(dot(d,normalize(vec3(0.,${((CY-S0[1])/DZ).toFixed(4)},-1.)))));   // none of it before one who looks along it: the slide stays clear
      if(across<=.002)discard;float a=1.6,b=length(p-o);
      for(int i=0;i<5;i++){float f=side(o,i),g=side(o+d,i)-f;if(abs(g)<1e-6){if(f<0.)discard;}else{float t=-f/g;if(g<0.)b=min(b,t);else a=max(a,t);}}if(b<=a)discard;
      float sum=0.;for(int i=0;i<4;i++){vec3 q=o+d*mix(a,b,(float(i)+.5)/4.);float s=(apex.z-q.z)/${DZ.toFixed(3)};float n=texture2D(uNoise,q.xz*.09+vec2(uT*.004,uT*.0025)+q.y*.06).g*.65+texture2D(uNoise,q.xy*.23-vec2(uT*.006,0.)+q.z*.05).r*.35;
       float core=min(min(side(q,0),side(q,1)),min(side(q,2),side(q,3)))/max(.02,s*2.);sum+=(.35+1.3*n*n*1.6)*smoothstep(0.,.10,core)/(s*s*22.+s*2.+.035);}
      gl_FragColor=vec4(tint*on*.17*sum/4.*(b-a)*across,1.);}`}));beam.name='beam';beam.renderOrder=6;root.add(beam);
   const n=150,pos=[],seed=[];for(let i=0;i<n;i++){const s=Math.pow(r(),.6)*.8+.06;pos.push((r()*2-1)*x*.92*s,S0[1]+s*(CY-S0[1])+(r()*2-1)*y*.92*s,S0[2]-s*DZ);seed.push(r())}
   const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(pos,3));dg.setAttribute('seed',new T.Float32BufferAttribute(seed,1));
   const dust=new T.Points(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,on:beamU.on,h:halo.material.uniforms.h},vertexShader:'attribute float seed;uniform float uT,h;varying float a;void main(){vec3 q=position+vec3(sin(uT*.11+seed*40.),sin(uT*.09+seed*70.),cos(uT*.10+seed*20.))*.10;vec4 p=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(h*.0042*(1.+seed)*3./max(1.,-p.z),1.,5.);vec3 d=normalize(q-cameraPosition);a=smoothstep(1.,2.5,-p.z)*(.35+.65*seed)*smoothstep(.93,.6,-d.z);}',
    fragmentShader:'uniform float on;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.92,.78)*on*.30*a*smoothstep(.5,.1,d),1.);}'}));dust.frustumCulled=false;dust.name='dust';dust.renderOrder=7;root.add(dust)
  }
  const front=new T.PointLight('#ffe6bd',7,15),above=new T.PointLight('#ffb066',6,17);front.position.set(0,2.6,-4.6);above.position.set(.5,4.2,2.4);root.add(front,above);
  const state={house:1,want:HOUSE.open,rate:2.4,film:null,screen:1,colour:new T.Color(1,.90,.74),turning:0};
  const given=id=>options.films?.[id]||null;
  function scene({id,step,jump}){
   const f=given(id),phase=!f||f.step==null||step<f.step?'open':step===f.step?'film':'after';
   state.film=f&&{id,phase,reel:f.reel};state.want=HOUSE[phase];state.rate=2.4;shelf.take(f?.reel);reels.forEach(x=>x.visible=!!f||!id);
   parts.visit=f?.visit??options.visit??1;if(jump)state.house=state.want
  }
  function cue(name,data={}){
   if(name==='dim'){state.want=clamp(+(data.lamp??HOUSE.film));state.rate=2600/Math.max(120,+(data.ms??900))}
   if(name==='visit')parts.visit=+data.value||1
  }
  const parts={LINEN,HOUSE,state,land,places:chairs.places,beside:chairs.beside,visit:1,
   seat:(i,on)=>chairs.show(i,on),
   machine:{root:machine,reels,lit(){},turn(speed){state.turning=speed}},
   filmLight(color,level=1){state.colour.set(color);state.screen=level},
   take:id=>shelf.take(id)};
  function apply(){
   const h=state.house,s=state.screen;U.uBulbs.value.setRGB(1,.60,.27).multiplyScalar(.55*h);glass.material.color.setRGB(1,.66,.30).multiplyScalar(.35+5.2*h);halo.material.uniforms.on.value=h;
   U.uLinen.value.copy(state.colour).multiplyScalar(5.2*s);tint.value.copy(state.colour);show.value=1.25*s;beamU.on.value=.55+.45*s;chairs.shadow.opacity=.8*clamp(s);front.color.copy(state.colour);front.intensity=5*s;above.intensity=3.5*h
  }
  apply();
  const wide={eye:[6.6,3.3,5.9],aim:[-.6,1.5,-5.2],fov:46},sheet={at:LINEN.at,yaw:0,width:LINEN.width};
  const face=(x,z,to=[0,3.2])=>Math.atan2(to[0]-x,to[1]-z);
  const PANE={eye:[0,1.74,3.35],aim:[0,2.1,-7.1],fov:32};
  const NAMES={
   aisle:{pane:PANE,object:{eye:[2.5,1.7,5.2],aim:[.05,2.12,7.45],fov:42},plate:[.75,0,-4.6]},
   row:{pane:{eye:[0,1.62,.75],aim:[0,2.46,-7.1],fov:40},object:{eye:[2.5,1.7,5.2],aim:[.05,2.12,7.45],fov:42},plate:[.75,0,-4.6]},
   trellis:{thing:[-5.3,0,-5.4],pane:{eye:[-1.2,1.7,3.3],aim:[-1.28,2.05,-7.1],fov:36},object:{eye:[-3.1,1.5,-2.9],aim:[-5,1.35,-5.8],fov:40},plate:[.75,0,-4.6]},
   neighbour:{thing:[-1.9,0,-.26],pane:PANE,object:{eye:[-.955,1.18,.12],aim:[-1.895,.62,-.3],fov:40},plate:[.75,0,-4.6]},
   roadside:{thing:[7.25,0,-10.6],pane:{eye:[1.5,1.95,4.1],aim:[1.75,2,-7.1],fov:36},object:{eye:[6.1,1.6,-5.2],aim:[7.5,.95,-10.6],fov:42},plate:[-.9,0,-4.6]},
   wall:{thing:[-3.4,0,7.55],pane:PANE,object:{eye:[-1.9,1.55,3.9],aim:[-1.9,1.35,9.6],fov:40},plate:[.75,0,-4.6]},
   horn:{thing:[-6.4,0,3.4],pane:PANE,object:{eye:[-4.7,1.45,5],aim:[-6.4,1.3,3.4],fov:40},plate:[.75,0,-4.6]}
  },stations={};
  for(const n of new Set([...ctx.stations,...Object.keys(NAMES)])){const q=NAMES[n]||NAMES.aisle;stations[n]={at:AT,yaw:0,object:q.thing||AT,objectYaw:0,sheet,shots:{pane:q.pane,object:q.object,close:q.object,wide}}}
  parts.stations=NAMES;parts.plate=Object.fromEntries(Object.entries(NAMES).map(([n,q])=>[n,[...q.plate,+face(q.plate[0],q.plate[2],[q.pane.eye[0],q.pane.eye[2]]).toFixed(3)]]));
  const DOWN=[{eye:[8.25,5.7,10],aim:[1.6,2.2,-5.2],fov:54},{eye:[8.2,5.35,8.5],aim:[1.2,2.1,-5.6],fov:54},{eye:[8.15,4.35,6.7],aim:[.8,2,-6],fov:54},{eye:[7.95,3.62,4.75],aim:[.4,1.95,-6.4],fov:54},{eye:[6.5,2.95,4.3],aim:[.2,2,-6.8],fov:52},{eye:[4.7,1.9,4.35],aim:[0,2.1,-7.1],fov:48},{eye:[2.9,1.7,4.7],aim:[0,2.2,-7.1],fov:44}];
  const UP=[{eye:[1.4,1.72,4.7],aim:[6.4,1.9,4.4],fov:50},{eye:[4.3,1.85,4.4],aim:[8.6,3.1,4.6],fov:52},{eye:[6.4,2.95,4.3],aim:[8.9,3.9,7],fov:54},{eye:[7.9,3.6,4.7],aim:[8.3,5,10],fov:54},{eye:[8.2,4.4,6.8],aim:[8.1,5.8,14],fov:54},{eye:[8.2,5.6,9.2],aim:[7.4,7.2,20],fov:54},{eye:[8.1,6.2,12],aim:[6.5,8,26],fov:54}];
  const along=(list,k)=>{const x=clamp(k)*(list.length-1),i=Math.min(list.length-2,Math.floor(x)),f=x-i,g=(a,b)=>V(...a.map((v,n)=>mix(v,b[n],f)));return {eye:g(list[i].eye,list[i+1].eye),aim:g(list[i].aim,list[i+1].aim),fov:mix(list[i].fov,list[i+1].fov,f)}};
  const travel=(from,to)=>from&&to?null:{ms:10500,at:k=>along(from?UP:DOWN,k)};
  return {root,parts,scene,cue,stations,travel,door:[0,1.7+window.CinemaLand.HEAD,0],whole:true,dome:true,gate:{eye:[8.25,5.75,10.4],aim:[1.6,2.1,-5],fov:54},
   env:{sky:{zenith:'#0a2435',middle:'#1f5563',horizon:'#88a59a',ground:'#0f2329',glow:'#f0a878',glowDir:[.4,.05,.9],glowSize:.5,stars:.42,bands:.35},fog:{color:'#41696a',density:.0052},
    sun:{dir:[.62,.5,.6],color:'#ffbd94',power:.62},fill:{dir:[-.4,.7,.35],color:'#74aecb',power:.5},air:{sky:'#4a88ad',ground:'#2c3842',power:.8},spot:{power:0},paper:1,ibl:.32,exposure:1.14,bloom:.6,threshold:1.05,
    shadow:{at:[0,0,1],r:13},grade:{saturation:1.05,contrast:1.05,vignette:.24}},
   size(h){halo.material.uniforms.h.value=h;land.root.userData.px.value=h/1080},
   update(dt,t){U.uT.value=t;if(Math.abs(state.house-state.want)>.0005)state.house=damp(state.house,state.want,state.rate,dt);else state.house=state.want;
    if(state.turning)for(const [i,x] of reels.entries())x.rotation.x-=dt*state.turning*(i?1.6:1);apply()}}
 }}
})();
