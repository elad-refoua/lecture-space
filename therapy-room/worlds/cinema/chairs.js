
(() => {
 'use strict';
 const K=window.JourneyKit,{T}=K;
 const WOOD='#cdb08a',DARK='#8a6c52',STEEL='#5a6064',WHITE='#ffffff',STRAW='#dccba0';
 const MAKES={
  slat({rod,board}){
   const p=[];for(const x of [-1,1]){p.push([rod([x*.19,0,-.19],[x*.18,.44,-.17],.017,.021),WHITE],[rod([x*.19,0,.23],[x*.175,.44,.17],.017,.021),WHITE],[rod([x*.175,.43,.17],[x*.17,.9,.25],.02,.015),WHITE],[rod([x*.185,.2,-.18],[x*.183,.17,.21],.011),WHITE]);}
   p.push([rod([-.185,.22,-.18],[.185,.22,-.18],.011),WHITE],[board(.43,.03,.42).translate(0,.435,0),WHITE]);
   for(const [y,z,h] of [[.56,.188,.055],[.68,.21,.055],[.8,.232,.085]]){const g=board(.345,.016,h,.004,.01);g.rotateX(Math.PI/2-.17);g.translate(0,y,z+.01);p.push([g,WHITE])}return p},
  bent({rod,tube}){
   const p=[],arc=(w,h,y,z,n)=>Array.from({length:n},(_,i)=>{const a=Math.PI*i/(n-1);return [Math.cos(a)*w,y+Math.sin(a)*h,z+Math.sin(a)*.09]});
   p.push([tube(arc(.185,.46,.45,.17,9),.014,16,5),DARK],[tube(arc(.115,.33,.45,.175,8),.010,12,4),DARK]);
   for(const [x,z] of [[-.15,-.15],[.15,-.15],[-.185,.17],[.185,.17]])p.push([rod([x*1.25,0,z*1.25],[x,.45,z],.012,.017),DARK]);
   const ring=new T.TorusGeometry(.2,.02,6,22).rotateX(Math.PI/2).translate(0,.45,0),foot=new T.TorusGeometry(.165,.009,5,18).rotateX(Math.PI/2).translate(0,.22,.0);
   p.push([ring,DARK],[foot,DARK],[new T.CylinderGeometry(.195,.195,.012,22).translate(0,.456,0),STRAW]);return p},
  tube({rod,tube,board}){
   const p=[];for(const x of [-1,1])p.push([tube([[x*.2,.44,-.17],[x*.205,.2,-.2],[x*.21,.012,-.2],[x*.21,.012,0],[x*.21,.012,.22],[x*.2,.2,.21],[x*.19,.5,.18],[x*.18,.72,.23],[x*.17,.86,.26]],.0115,18,5),STEEL]);
   p.push([rod([-.2,.43,-.15],[.2,.43,-.15],.01),STEEL],[rod([-.19,.43,.17],[.19,.43,.17],.01),STEEL]);
   p.push([board(.43,.065,.41,.022,.06).translate(0,.44,-.005),WHITE]);const g=board(.41,.05,.2,.02,.05);g.rotateX(Math.PI/2-.2);g.translate(0,.75,.255);p.push([g,WHITE]);return p},
  spindle({rod,tube,board}){
   const p=[[board(.44,.035,.42,.014,.12).translate(0,.43,0),WHITE]];for(const [x,z] of [[-.14,-.13],[.14,-.13],[-.15,.14],[.15,.14]])p.push([rod([x*1.5,0,z*1.55],[x*1.2,.24,z*1.22],.012,.02),WHITE],[rod([x*1.2,.24,z*1.22],[x,.44,z],.02,.013),WHITE]);
   p.push([rod([-.17,.24,0],[.17,.24,0],.01),WHITE]);for(let i=0;i<6;i++){const x=(i-2.5)*.062;p.push([rod([x,.455,.165],[x*1.28,.86,.25-Math.abs(x)*.12],.0075,.006,5),WHITE])}
   p.push([rod([-.19,.45,.15],[-.235,.87,.215],.013,.011),WHITE],[rod([.19,.45,.15],[.235,.87,.215],.013,.011),WHITE],[tube([[-.245,.88,.21],[-.12,.905,.25],[0,.915,.262],[.12,.905,.25],[.245,.88,.21]],.024,12,6),WHITE]);return p},
  straw({rod,tube}){
   const p=[];for(const x of [-1,1])p.push([rod([x*.2,0,-.18],[x*.195,.47,-.18],.017,.019),WOOD],[rod([x*.18,0,.18],[x*.17,.95,.22],.017,.014),WOOD],[rod([x*.198,.16,-.18],[x*.176,.16,.185],.01),WOOD],[rod([x*.198,.29,-.18],[x*.176,.29,.187],.01),WOOD]);
   p.push([rod([-.2,.22,-.18],[.2,.22,-.18],.01),WOOD]);
   p.push([new T.BoxGeometry(.38,.02,.35).translate(0,.443,0),'#a8946c']);for(let k=0;k<5;k++){const s=1-k/5.2,w=.2*s,d=.18*s,y=.45+.004*k;p.push([tube([[-w,y,-d],[0,y,-d*1.04],[w,y,-d],[w,y,0],[w*.94,y,d],[0,y,d*1.04],[-w*.94,y,d],[-w,y,0]],.019,12,3,true),k%2?'#cdb988':STRAW])}
   for(const y of [.6,.73,.86])p.push([tube([[-.172,y,.2],[-.08,y+.012,.235],[.08,y+.012,.235],[.172,y,.2]],.017,6,4).scale(1,1.5,1).translate(0,-y*.5,0),WOOD]);return p},
  school({rod,tube,board}){
   const p=[];for(const x of [-1,1])p.push([rod([x*.2,0,-.19],[x*.16,.43,-.12],.0125),STEEL],[tube([[x*.2,0,.21],[x*.165,.3,.13],[x*.16,.45,.15],[x*.158,.62,.2],[x*.155,.78,.225]],.0125,12,6),STEEL]);
   p.push([rod([-.17,.42,-.11],[.17,.42,-.11],.0105),STEEL],[rod([-.165,.4,.12],[.165,.4,.12],.0105),STEEL],[board(.4,.016,.39,.006,.09).translate(0,.445,0),WHITE]);
   const g=board(.39,.014,.2,.005,.07);g.rotateX(Math.PI/2-.16);g.translate(0,.72,.205);p.push([g,WHITE]);return p}
 };
 const NAMES=Object.keys(MAKES);
 const PLACES=[];[[5.6,3],[7.1,4],[8.6,5],[10.1,6]].forEach(([r,n],row)=>{for(const side of [-1,1])for(let i=1;i<=n;i++){const a=side*i*7.7349*Math.PI/180;PLACES.push({row:row+1,side,n:i,at:[Math.sin(a)*r,0,-7.1+Math.cos(a)*r],yaw:a})}});
 const PAINT=['#4f918d','#d9a13c','#9a3d2e','#ece0c6','#7f9a72','#7ea9c4','#c66a45','#3f5f78','#e3c9a0','#5c7a55'];
 function create(){
  const C=window.CinemaKit,r=K.chance(1962),root=new T.Group(),mat=C.matter({key:'chair',shine:true,vertex:true,rough:.55,albedo:`vec4 a=tri(vG,gn,1.7),b=tri(vG,gn,6.);diffuseColor.rgb*=.72+.5*a.r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.32,.22),smoothstep(.76,.84,b.r*.6+a.g*.5)*.35);gR=.42+.4*b.g;gH=b.g*.0006;`});
  let last=-1;const at=PLACES.map((p,i)=>{let m;do m=Math.floor(r()*NAMES.length);while(m===last||(i>7&&PLACES[i].n===1&&m===last));last=m;return {...p,make:m,paint:PAINT[Math.floor(r()*PAINT.length)],turn:p.yaw+(r()-.5)*.16,off:[(r()-.5)*.07,(r()-.5)*.09]}});
  const beside=at.findIndex(p=>p.row===2&&p.side===-1&&p.n===2);at[beside].make=NAMES.indexOf('straw');
  const o=new T.Object3D(),where=[];
  NAMES.forEach((name,m)=>{
   const list=at.map((p,i)=>[p,i]).filter(([p])=>p.make===m);if(!list.length)return;
   const g=K.merge(MAKES[name](C).map(([geo,color])=>({geo,color}))).geometry,mesh=new T.InstancedMesh(g,mat,list.length);mesh.name='chairs '+name;mesh.receiveShadow=true;
   list.forEach(([p,i],n)=>{o.position.set(p.at[0]+p.off[0],0,p.at[2]+p.off[1]);o.rotation.set(0,p.turn,0);o.scale.setScalar(.98+r()*.08);o.updateMatrix();mesh.setMatrixAt(n,o.matrix);
    mesh.setColorAt(n,new T.Color(['bent','straw'].includes(name)?['#ffffff','#e8c8a4','#c9a88a','#f3dcc0'][Math.floor(r()*4)]:p.paint));where[i]={mesh,n,matrix:o.matrix.clone()}});
   mesh.computeBoundingSphere();root.add(mesh)
  });
  const shade=K.canvasTexture(128,256,(c,w,h)=>{c.clearRect(0,0,w,h);
   const soft=(blur,f)=>{c.save();c.filter=`blur(${blur}px)`;f();c.restore()};
   soft(5,()=>{c.fillStyle='rgba(0,0,0,.9)';c.fillRect(44,10,40,34)});
   soft(4,()=>{c.fillStyle='rgba(0,0,0,.6)';for(const x of [42,81])c.fillRect(x,34,5,60)});
   for(let y=80;y<230;y+=10){const k=(y-80)/150;soft(5+k*12,()=>{c.fillStyle=`rgba(0,0,0,${.40*(1-k)})`;c.fillRect(38-16*k,y,52+32*k,16)})}},{srgb:false});
  const flat=new T.InstancedMesh(new T.PlaneGeometry(1.25,2.9).rotateX(-Math.PI/2).translate(0,0,1.18),new T.MeshBasicMaterial({map:shade,color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),at.length);
  at.forEach((p,i)=>{const d=Math.hypot(p.at[0],p.at[2]+7.1);o.position.set(p.at[0]+p.off[0],.012,p.at[2]+p.off[1]);o.rotation.set(0,p.yaw,0);o.scale.set(1,1,.62+d*.055);o.updateMatrix();flat.setMatrixAt(i,o.matrix)});flat.name='chair shadows';flat.computeBoundingSphere();flat.renderOrder=1;root.add(flat);
  const none=new T.Matrix4().makeScale(0,0,0);
  return {root,shadow:flat.material,beside,places:at.map((p,i)=>({row:p.row,side:p.side,n:p.n,at:p.at,yaw:p.yaw,seat:i})),
   show(i,on=true){const w=where[i];w.mesh.setMatrixAt(w.n,on?w.matrix:none);w.mesh.instanceMatrix.needsUpdate=true}}
 }
 function folded(){const {rod,board}=window.CinemaKit,p=[];
  for(const x of [-1,1])p.push({geo:rod([x*.2,0,.0],[x*.19,.98,.0],.014),color:WOOD},{geo:rod([x*.165,.05,.035],[x*.165,.82,.035],.012),color:WOOD});
  for(const y of [.84,.92])p.push({geo:board(.4,.014,.05,.004).rotateX(Math.PI/2).translate(0,y,0),color:WOOD});for(let i=0;i<5;i++)p.push({geo:board(.32,.014,.055,.004).rotateX(Math.PI/2).translate(0,.3+i*.068,.045),color:WOOD});p.push({geo:rod([-.2,.12,0],[.2,.12,0],.011),color:WOOD});return p}
 window.CinemaChairs={create,folded,PLACES}
})();
