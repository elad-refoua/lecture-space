
window.JourneyObjects['two-teas']={create(){
 const m=window.JourneyHosting.matter(),{T,V,PI,chance,M,batch,sheet,slab,lathe,rod,tube,contact,color,std}=m,root=new T.Group(),X=-6.25,Z=2.45,TOP=.46;
 const c=batch(M.copper,{seed:101}),w=batch(M.wood,{seed:102}),R=.44;c.add(lathe([[0,0],[R-.06,0],[R-.03,.004],[R,.03],[R+.012,.034],[R+.016,.03],[R+.004,.02],[R-.03,-.008],[0,-.008]],72),{at:[X,TOP,Z],color:'#c98455',tone:0});
 for(const [r,d] of [[.32,.0022],[.3,.0016],[.16,.002],[.145,.0014]])c.add(new T.TorusGeometry(r,d,5,72),{at:[X,TOP+.001,Z],turn:[PI/2,0,0],color:'#e0a273'});for(let k=0;k<16;k++){const a=k/16*2*PI;c.add(new T.TorusGeometry(.028,.0014,4,18),{at:[X+Math.cos(a)*.235,TOP+.001,Z+Math.sin(a)*.235],turn:[PI/2,0,0],color:'#e0a273'})}
 for(let k=0;k<4;k++){const a=k*PI/2+.4,p=[X+Math.cos(a)*.3,0,Z+Math.sin(a)*.3],q=[X+Math.cos(a+2.2)*.27,TOP-.012,Z+Math.sin(a+2.2)*.27];w.bar(l=>slab(.032,l,.024,.006),p,q,{color:'#7d5c39'})}contact(root,X,Z,.62);
 const glassM=new T.MeshStandardMaterial({color:'#eef4ea',roughness:.04,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.6}),glass=m.lit(glassM,{mirror:`{float f=pow(1.-abs(dot(normalize(cameraPosition-ownP),on)),2.5);diffuseColor.a=mix(.10,.72,f);}`});
 const water=[],K=[[-.11,.1,0],[.13,-.1,1]],r=chance(8),lf=batch(M.wool,{seed:103,cast:false}),H=.135,A=.042;
 for(const [dx,dz,k] of K){const x=X+dx,z=Z+dz,y=TOP+.003;
  const g=new T.Mesh(lathe([[.0,.0],[.034,0],[.036,.004],[.0335,.05],[.0355,.09],[A,H],[A-.0022,H+.001],[.0335,.09],[.0312,.05],[.0325,.012],[0,.011]],40),glass);g.position.set(x,y,z);g.renderOrder=4;g.name='glass '+k;root.add(g);
  const tea={value:0},mat=new T.MeshStandardMaterial({color:'#dfe6cf',roughness:.08,transparent:true,opacity:.42,depthWrite:false}),wm=m.lit(mat,{uniforms:{tea:Object.assign(tea,{type:'float'})},color:`{float h=(ownP.y-${y.toFixed(4)})/${H.toFixed(3)},s=ns(vec2(atan(ownP.z-(${z.toFixed(3)}),ownP.x-(${x.toFixed(3)}))*2.,h*4.));float d=clamp(tea*1.35-h*.35*(1.-tea)+(s-.5)*.3*tea*(1.-tea)*4.,0.,1.);
    diffuseColor.rgb=mix(vec3(.72,.78,.6),mix(vec3(.75,.42,.08),vec3(.30,.075,.012),smoothstep(.35,1.,d)),smoothstep(0.,.3,d));diffuseColor.a=mix(.26,.9,d);}`});
  const q=new T.Mesh(lathe([[0,.013],[.0318,.013],[.0308,.05],[.0328,.09],[.0365,H*.83],[0,H*.83]],36),wm);q.position.copy(g.position);q.renderOrder=3;q.name='water '+k;root.add(q);water.push({mesh:q,tea});
  for(let n=0;n<26;n++){const a=r()*6.28,d=Math.sqrt(r())*.026;lf.add(new T.SphereGeometry(1,5,4),{at:[x+Math.cos(a)*d,y+.015+r()*.008,z+Math.sin(a)*d],scale:[.0045,.0013,.0018],turn:[r(),r()*6,r()],color:r()<.7?'#2f2415':'#4b3a1e'})}
  const s=.6+k*2.4,p=[[x+Math.cos(s)*.012,y+.02,z+Math.sin(s)*.012],[x-Math.cos(s)*.004,y+.08,z-Math.sin(s)*.004],[x-Math.cos(s)*.03,y+.165,z-Math.sin(s)*.03]];lf.add(tube(p,.0016,14,5),{color:'#4d6a34'});const C=new T.CatmullRomCurve3(p.map(v=>V(...v)));for(let n=0;n<11;n++){const t=.12+n*.085,o=C.getPointAt(Math.min(.99,t)),a=n*2.4;lf.add(new T.SphereGeometry(1,8,5),{at:[o.x+Math.cos(a)*.009,o.y+.002,o.z+Math.sin(a)*.009],scale:[.0105-n*.0003,.0018,.0062],turn:[.5*Math.sin(a),-a,.5],color:n%2?'#4f7d38':'#3e6a30'})}}
 lf.done(root,'leaves');c.done(root,'copper table');w.done(root,'stand');
 return window.JourneyHosting.stand('tray',{root,parts:{water,draw(k){water[0].tea.value=Math.min(1,k*1.04);water[1].tea.value=k}},footprint:{r:.5,h:.65},focus:[X,.52,Z],cue(){},step(){},update(){}})
}};
