
(() => {
 'use strict';
 window.JourneyObjects['watch-lamp']={create(ctx){
  const F=window.JourneyField,{T,V,M,PI,TAU,LIT,PAPER,STONE,grid,block,lathe,rod,tube,place}=F,root=new T.Group();
  const EYE=[.06,1.98,-.10],DESK=[-.10,0,.16],HD=.66,fly0=V(DESK[0]+.03,HD+.105,DESK[2]+.04);
  const mat=F.matter({lamp:{at:[EYE[0],EYE[1]-.22,EYE[2]+.05],color:'#ffbe78',power:.30},lamp2:{at:fly0.toArray(),color:'#8ed0ff',power:.022}}),b=new F.Press();
  b.add(lathe([[0,0],[.150,0],[.156,.020],[.140,.090],[.105,.120],[0,.122]],10),place(.30,0,-.42),{...M.stone});b.add(block(.074,2.20,.074,.010),place(.30,.10,-.42,.12),{...M.oak,color:'#7a5738',along:'y',shade:(x,y)=>.62+.38*Math.min(1,y/.5)});b.add(lathe([[0,0],[.062,0],[.066,.012],[.040,.034],[.012,.056],[0,.058]],20),place(.30,2.30,-.42),M.brassDull);
  b.add(tube([[.30,2.085,-.42],[.30,2.255,-.38],[.22,2.345,-.27],[.135,2.330,-.165],[EYE[0],EYE[1]+.165,EYE[2]]],.0115,40,10),null,M.iron);b.add(tube([[.30,1.88,-.41],[.262,2.06,-.35],[.235,2.215,-.30],[.250,2.300,-.31]],.0075,20,8),null,M.iron);
  const post=b;
  const eye=new F.Press(),lid=(s,o,q=1)=>eye.add(grid(44,16,(u,v)=>{const X=(u*2-1),w=Math.pow(Math.max(0,1-X*X),.72),a=v*PI/2;return [X*.205*q,s*Math.sin(a)*.098*w*q,Math.cos(a)*.105*w*q]}),null,o),back=(s,o)=>eye.add(grid(44,12,(u,v)=>{const X=(u*2-1),w=Math.pow(Math.max(0,1-X*X),.72),a=v*PI/2;return [X*.205,s*Math.sin(a)*.098*w,-Math.cos(a)*.080*w]}),null,o);
  for(const s of [-1,1]){eye.add(grid(44,10,(u,v)=>{const X=(u*2-1),w=Math.pow(Math.max(0,1-X*X),.72),a=.50+v*(PI/2-.50);return [X*.205,s*Math.sin(a)*.098*w,Math.cos(a)*.108*w+.006]}),null,{...M.brass,r:.24});back(s,{...M.brassDull})}
  lid(1,{color:'#ffdca6',k:LIT,e:.34,r:.2},.93);lid(-1,{color:'#ffdca6',k:LIT,e:.34,r:.2},.93);
  eye.add(lathe([[0,.014],[.030,.0125],[.046,.008],[.050,.0],[.050,-.010]],36),place(0,0,.098,0,PI/2),{color:'#ff9f3e',k:LIT,e:2.1,r:.2,shade:(x,y)=>{const q=Math.hypot(x,y)/.05;return .55+1.3*Math.exp(-q*q*2.2)}});eye.add(lathe([[.050,-.006],[.056,-.004],[.056,.006],[.050,.009]],36),place(0,0,.098,0,PI/2),M.brass);
  eye.add(tube([[-.206,.004,.0],[-.13,.088,.062],[0,.120,.088],[.13,.088,.062],[.206,.004,.0]],.0055,34,8),null,{...M.brass});
  F.table(post,.52,.36,HD,M.walnut,{leg:.034,apron:.055,at:DESK,ry:.16});b.frame=place(DESK[0],HD,DESK[2],.16);const paper=(x,z,ry,o)=>{b.add(grid(4,4,(u,v)=>[(u-.5)*.150,.0012+.0025*Math.pow(u-.5,2),(.5-v)*.205]),place(x,o,z,ry),{color:'#eae1cc',k:PAPER,r:.9});const w=[.10,.115,.085,.112,.06,.10,.09],back=F.reading()<0;w.forEach((l,i)=>b.add(new T.PlaneGeometry(l,.0045).rotateX(-PI/2),new T.Matrix4().multiplyMatrices(place(x,o+.0030,z,ry),place(back?.062-l/2:-.062+l/2,0,-.072+i*.021)),{color:'#4a4d53',r:.9}))};
  paper(-.115,.005,.10,0);paper(.050,.012,-.07,.002);b.add(lathe([[0,0],[.022,0],[.024,.004],[.023,.050],[.020,.052],[.020,.010],[0,.010]],20),place(.205,0,-.085),M.brassDull);for(const [a,h] of [[.2,.14],[-.16,.125],[.05,.15]])b.add(rod(.0030,.0030,h,6),place(.205,.008,-.085,a*4,a*.5,a),{color:a>.1?'#b9762c':'#39434d',r:.5});b.frame=null;
  const body=b.build(mat,root,{name:'post and desk'}),head=new T.Group();head.position.set(...EYE);root.add(head);const eyeMesh=eye.build(mat,root,{name:'the eye',parent:head});
  const LEN=2.35,beamMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec3 n,v;varying float y;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
   fragmentShader:'uniform float k;varying vec3 n,v;varying float y;void main(){float f=abs(dot(normalize(n),normalize(v)));float q=clamp(y,0.,1.),a=pow(f+1e-4,1.7)*q*q*(1.-smoothstep(.965,1.,q));gl_FragColor=vec4(vec3(1.,.66,.30)*a*.30*k,1.);}'});
  const cone=new T.CylinderGeometry(.040,.50,LEN,44,14,true);cone.translate(0,-LEN/2,0);const beam=new T.Mesh(cone,beamMat);beam.rotation.x=-.30;beam.scale.setScalar(.72);beam.renderOrder=9;beam.name='beam';const spin=new T.Group();spin.position.set(0,-.05,.03);spin.add(beam);head.add(spin);head.rotation.set(.20,-.10,0,'YXZ');head.scale.setScalar(1.22);
  const iris=F.glow('#ffb45c',.62,[0,0,.13],.55);head.add(iris);
  const fly=F.glow('#8fd3ff',.150,fly0.toArray(),1),core=F.glow('#e9f7ff',.036,fly0.toArray(),1);fly.material.color.multiplyScalar(1.5);core.material.color.multiplyScalar(2.6);root.add(fly,core);
  root.add(F.shades([[DESK[0],.014,DESK[2],.80,.62,.72,0,.16],[.30,.014,-.42,.62,.62,.75,1]]));
  let dark=0;
  const turn=t=>{spin.rotation.y=.35+t*TAU/12};
  return {root,parts:{body,head,spin,beam,iris,fly,core,mat,desk:DESK,home:fly0.toArray(),lamp:EYE},out(k){dark=k;beamMat.uniforms.k.value=1-k;iris.material.opacity=.55*(1-k);mat.uniforms.uK.value.x=1-k},footprint:{r:.6,h:2.35},focus:[0,1.25,0],
   shots:{object:{eye:[-.70,1.60,3.30],aim:[.03,1.22,-.05],fov:42},close:{eye:[-.55,1.15,1.35],aim:[-.06,.72,.12],fov:40}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;if(dark<1)turn(t);const w=t*.9,p=[fly0.x+.035*Math.sin(w)+.012*Math.sin(w*2.7),fly0.y+.010*Math.sin(w*1.9),fly0.z+.020*Math.cos(w*.8)];fly.position.set(...p);core.position.set(...p)}}
 }}
})();
