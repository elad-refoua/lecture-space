
(() => {
 'use strict';
 const POINTS= [[2019.12047,0.0128],[2020.4052,0.056238],[2022.19986,0.25538],[2023.19713,0.889561],[2023.846,0.783032],[2024.36413,1.267009],[2024.46817,1.671757],[2024.69815,4.420545],[2024.80767,2.595677],[2024.92813,7.090121],[2025.14784,12.09179],[2025.28747,29.981603],[2025.59685,38.312431],[2025.87885,54.142849],[2025.89528,49.430584],[2025.94182,66.002649],[2026.09582,69.874587],[2026.26283,185.911829]] ;
 window.JourneyObjects.rods={create(ctx){
  const F=window.JourneyField,{T,V,M,PI,TAU,STONE,LIT,WOOD,grid,block,lathe,rod,tube,place}=F,root=new T.Group(),r=F.chance(18);
  const points=(window.METR?.points||[]).map(p=>[p.x,p.min]),data=points.length?points:POINTS,N=data.length,x0=data[0][0],YEAR=.45;
  const far=V(-.80,0,-4.30),near=V(.16,0,-1.24),dir=near.clone().sub(far).normalize(),side=V(-dir.z,0,dir.x),turn=Math.atan2(-dir.z,dir.x),TOP=.085;
  const at=(s,o=0,y=0)=>far.clone().addScaledVector(dir,s).addScaledVector(side,o).setY(y),along=i=>(data[i][0]-x0)*YEAR,socket=i=>at(along(i),i%2?.028:-.028,TOP);
  const LAMP=at(2.45,-.44,.30),mat=F.matter({lamp:{at:[LAMP.x,LAMP.y,LAMP.z],color:'#ffb060',power:.20},lamp2:{at:at(1.35,.30,.75).toArray(),color:'#ffb060',power:.13}}),b=new F.Press();
  const L=3.21+.34,n=6;for(let i=0;i<n;i++){const w=L/n,c=at(-.17+(i+.5)*w),g=new T.BoxGeometry(w-.008,TOP,.190,10,2,4),p=g.attributes.position;for(let k=0;k<p.count;k++){const X=p.getX(k),Y=p.getY(k),Z=p.getZ(k),e=Math.max(0,Math.abs(X)/(w/2-.004)-.93)/.07,f=Math.max(0,Math.abs(Z)/.095-.86)/.14,j=.004*Math.sin(X*31+i*3)*Math.cos(Z*47);if(Y>0)p.setY(k,Y-(e*e+f*f)*.007+j*.35);p.setZ(k,Z+j)}g.computeVertexNormals();b.add(g,place(c.x,TOP/2,c.z,turn),{...M.stone,color:i%2?'#a89d8a':'#9a907f'})}
  for(let y=Math.ceil(x0);y<=Math.floor(data[N-1][0]);y++){const p=at((y-x0)*YEAR,0,TOP-.0015);b.add(block(.0045,.0030,.150,.0008),place(p.x,p.y,p.z,turn),{color:'#3b352c',r:1})}
  for(let i=0;i<N;i++){const p=socket(i);b.add(lathe([[0,-.010],[.0075,-.010],[.0078,.0085],[.0125,.0095],[.0150,.0060],[.0175,.0005],[.0185,-.0015]],22),place(p.x,p.y,p.z),{...M.brass,r:.22});b.add(new T.CircleGeometry(.0076,18),place(p.x,p.y+.0010,p.z,0,-PI/2),{color:'#0b0806',r:1})}
  const K=at(3.21+.135,.015,TOP),limbs=[[0,.0,.415],[.0145,.395,.415],[.0,.790,.330]],tilt=[.030,-.022,.05];
  limbs.forEach(([z,y,h],i)=>{const m=new T.Matrix4().multiplyMatrices(place(K.x,K.y+y,K.z,.34),place(0,0,z,0,0,tilt[i]));b.add(block(.044,h,.0058,.0012),m,{color:'#d9a94e',k:WOOD,r:.5,along:'y'});for(let c=0;c<Math.round(h*100);c++){const v=Math.round((y+c*.01)*100),w=v%10===0?.030:v%5===0?.019:.011;b.add(block(w,.0014,.0009,.0002),new T.Matrix4().multiplyMatrices(m,place(-.022+w/2+.001,.004+c*.01,.0033)),{color:v===60?'#8b1f12':'#241a10',r:.8})}
   if(i)b.add(lathe([[0,0],[.0085,0],[.0085,.003],[.004,.0042],[0,.0042]],16),new T.Matrix4().multiplyMatrices(m,place(0,.018,.0030,0,PI/2)),M.brass)});
  {const g=place(K.x,K.y,K.z,.34);b.add(block(.060,.020,.030,.004),g,M.brassDull)}
  F.lantern(b,LAMP.x,.0,LAMP.z,1.75);const L2=at(1.35,.30);F.lantern(b,L2.x,0,L2.z,1.55);
  const body=b.build(mat,root,{name:'kerb and rule'});
  const halo=[F.glow('#ffb060',1.0,[LAMP.x,.24,LAMP.z],.40),F.glow('#ffb060',.8,[L2.x,.22,L2.z],.34)];root.add(...halo);
  const mid=at(1.6);root.add(F.shades([[mid.x,.012,mid.z,3.9,.52,.7,0,turn],[LAMP.x,.013,LAMP.z,.42,.42,.6,1],[L2.x,.013,L2.z,.38,.38,.6,1]]));
  let lit=1;const glows=[...halo].map(h=>[h,h.material.opacity]);
  return {root,parts:{body,halo,mat,count:N,socket:i=>socket(i).toArray(),minutes:i=>data[i][1],height:i=>data[i][1]*.01,at:(year,y=0)=>at((year-x0)*YEAR,0,TOP+y).toArray(),grey:window.METR?.grey,colour:window.METR?.colour},
   footprint:{r:1.6,h:1.2},focus:[0,.5,-2.6],shots:{object:{eye:[-1.25,.95,.35],aim:[-.22,.25,-2.55],fov:40},close:{eye:[1.0,.62,-.35],aim:[.15,.20,-2.0],fov:40}},
   step(){},cue(){},update(dt,t){mat.uniforms.uTime.value=t;const l=window.JourneyParts.wonders?.field?.dimmed.lamp??1;if(l!==lit){lit=l;mat.uniforms.uK.value.set(l,l);for(const [h,o] of glows)h.material.opacity=o*l}}}
 }}
})();
