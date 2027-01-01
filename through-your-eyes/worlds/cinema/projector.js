
(() => {
 'use strict';
 const K=window.JourneyKit,{T}=K,LENS=[0,2.24,7.02];
 const IRON='#59605f',BLACK='#2a2c2d',BRASS='#c79a4e',PLANK='#b3936a',PLANK2='#9c8160',FILMCOLOR='#3a2b25';
 function reel(r=.19,full=.75,seg=26){
  const s=new T.Shape();s.absarc(0,0,r,0,Math.PI*2);for(let i=0;i<5;i++){const a=i/5*Math.PI*2,h=new T.Path();h.absarc(Math.cos(a)*r*.58,Math.sin(a)*r*.58,r*.235,0,Math.PI*2,true);s.holes.push(h)}const c=new T.Path();c.absarc(0,0,r*.07,0,Math.PI*2,true);s.holes.push(c);
  const side=()=>new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:false,curveSegments:8}),p=[{geo:side(),at:[0,0,.017],color:'#b9bcb8'},{geo:side(),at:[0,0,-.02],color:'#b9bcb8'}];
  p.push({geo:new T.CylinderGeometry(r*full,r*full,.032,seg,1).rotateX(Math.PI/2),color:FILMCOLOR},{geo:new T.CylinderGeometry(r*.16,r*.16,.046,12).rotateX(Math.PI/2),color:IRON});return p
 }
 function small(r=.2,full=.8){const s=new T.Shape();s.absarc(0,0,r,0,Math.PI*2);for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4,h=new T.Path();h.absarc(Math.cos(a)*r*.58,Math.sin(a)*r*.58,r*.23,0,Math.PI*2,true);s.holes.push(h)}
  return [{geo:new T.ShapeGeometry(s,5),at:[0,0,.02],color:'#b9bcb8'},{geo:new T.ShapeGeometry(s,5),at:[0,0,-.02],turn:[0,Math.PI,0],color:'#b9bcb8'},{geo:new T.CylinderGeometry(r*full,r*full,.034,16,1).rotateX(Math.PI/2),color:FILMCOLOR},{geo:new T.CylinderGeometry(r*.15,r*.15,.046,8).rotateX(Math.PI/2),color:IRON}]}
 function machine(){
  const {rod,tube,board,matter}=window.CinemaKit,p=[],g=(geo,color,at,turn)=>p.push({geo,color,at,turn});
  g(board(.3,.4,.5,.025,.05),IRON,[0,2.02,7.42]);g(board(.24,.3,.3,.02,.04),'#4b5251',[0,2.06,7.84]);
  for(let i=0;i<5;i++)g(new T.BoxGeometry(.246,.012,.2),BLACK,[0,2.12+i*.045,7.86]);
  g(new T.CylinderGeometry(.05,.055,.16,14),BLACK,[0,2.44,7.84]);g(new T.CylinderGeometry(.075,.075,.018,14),BLACK,[0,2.54,7.84]);
  g(new T.CylinderGeometry(.062,.07,.16,20).rotateX(Math.PI/2),BLACK,[0,LENS[1],7.11]);g(new T.TorusGeometry(.062,.01,8,22),BRASS,[0,LENS[1],7.03]);g(new T.TorusGeometry(.069,.007,8,22),BRASS,[0,LENS[1],7.16]);
  g(board(.05,.24,.16,.01,.02),'#77807d',[.165,2.12,7.32]);for(const [y,z] of [[2.33,7.3],[2.1,7.3],[2.22,7.46]])g(new T.CylinderGeometry(.03,.03,.05,14).rotateZ(Math.PI/2),'#b9bcb8',[.185,y,z]);
  g(rod([.15,2.2,7.58],[.26,2.2,7.58],.008),'#b9bcb8');g(rod([.255,2.2,7.58],[.255,2.1,7.62],.008),'#b9bcb8');g(new T.SphereGeometry(.02,10,8),'#6b2b20',[.275,2.1,7.62]);
  g(rod([.17,2.36,7.4],[.19,2.70,7.16],.016,.013),IRON);g(rod([.17,2.36,7.5],[.19,2.68,7.72],.016,.013),IRON);
  g(tube([[.225,2.70,6.98],[.21,2.45,7.2],[.21,2.33,7.27],[.21,2.1,7.27],[.21,2.24,7.49],[.225,2.55,7.60]],.004,20,4),FILMCOLOR);
  const H=1.62;for(const x of [-1,1])for(const z of [7.1,8.05])g(rod([x*.42,0,z+(z>7.5?.08:-.08)],[x*.34,H,z],.04,.035,4),PLANK2);
  for(const x of [-1,1])g(rod([x*.41,.25,7.05],[x*.36,1.4,8.05],.022,.022,4),PLANK);for(const z of [7.06,8.1])g(rod([-.4,.35,z],[.36,1.35,z],.022,.022,4),PLANK);
  for(let i=0;i<6;i++)g(board(.94,.035,.165,.006,.01),i%2?PLANK:'#b59a76',[(i%3-1)*.012,H,7.12+i*.177]);
  for(const y of [0,1,2])for(const z of [7.22,7.98])g(board(.56,.018,.095,.004,.006).rotateX(Math.PI/2),y%2?'#bfa684':'#b0956f',[0,1.715+y*.125,z]);
  for(const y of [0,1,2])for(const x of [-.28,.28])g(board(.018,.095,.76,.004,.004),y%2?'#b0956f':'#bfa684',[x,1.665+y*.125,7.6]);
  g(board(.58,.02,.8,.005,.01),'#bfa684',[0,2.0,7.6]);
  g(board(.5,.03,.28,.006,.01),PLANK,[.72,.34,7.85]);for(const x of [.5,.94])g(new T.BoxGeometry(.03,.34,.26),PLANK2,[x,.17,7.85]);
  const mat=matter({key:'machine',shine:true,vertex:true,rough:.5,metal:.15,albedo:`vec4 a=tri(vG,gn,2.4),b=tri(vG*vec3(1.,1.,6.),gn,1.4);float iron=1.-smoothstep(.02,.10,abs(diffuseColor.r-diffuseColor.b));diffuseColor.rgb*=mix(.62+.7*b.g,.8+.35*a.r,iron);gR=mix(.8,.34+.35*a.g,iron);gH=(1.-iron)*b.g*.0025;`});
  const m=K.merge(p,mat);m.name='machine';return m
 }
 function pair(mat){
  const make=(r,full,at)=>{const m=K.merge(reel(r,full,28),mat),h=new T.Group();m.rotation.y=Math.PI/2;h.position.set(...at);h.add(m);h.userData.mesh=m;return h};
  return [make(.215,.86,[.225,2.72,7.14]),make(.215,.36,[.225,2.70,7.74])]
 }
 function shelf(films){
  const {rod,board,matter}=window.CinemaKit,root=new T.Group(),p=[],W=2.5,D=.42,g=(geo,color,at,turn)=>p.push({geo,color,at,turn});
  for(const x of [-W/2,0,W/2])g(board(.045,2.02,D,.006,.008),PLANK2,[x,0,0]);
  for(const y of [.2,.74,1.28,1.82])g(board(W,.035,D,.006,.01),y>1.8?PLANK2:PLANK,[0,y,0]);
  g(new T.BoxGeometry(W,1.9,.02),'#6b5540',[0,1,-D/2+.01]);
  for(let i=0;i<7;i++)g(board(.4,.02,.78,.004,.008),i%2?'#a58a68':'#957a59',[(i-3)*.385,2.1,.05],[.16,0,0]);
  const mat=matter({key:'shelf',vertex:true,rough:.8,albedo:'vec4 b=tri(vG*vec3(1.,5.,1.),gn,1.1),a=tri(vG,gn,.8);diffuseColor.rgb*=.55+.6*b.g+.25*a.r;gH=b.g*.003;'});
  const wood=K.merge(p,mat);wood.name='shelf';root.add(wood);
  const metal=matter({key:'reel',shine:true,vertex:true,rough:.38,metal:.5,albedo:'vec4 a=tri(vG,gn,5.);diffuseColor.rgb*=.75+.4*a.r;gR=.3+.35*a.g;'}),base=K.merge(small()).geometry,n=films.length,mesh=new T.InstancedMesh(base,metal,Math.max(1,n)),tab=new T.InstancedMesh(new T.BoxGeometry(.05,.03,.05),matter({key:'tab',rough:.9}),Math.max(1,n));
  const o=new T.Object3D(),r=K.chance(35),at=[],COLORS=['#c4622d','#4f918d','#d9a13c','#7ea9c4','#9a3d2e','#ece0c6'];
  films.forEach((f,i)=>{const row=2-Math.floor(i/8),k=i%8,x=-W/2+.2+k*.285+(k>3?.07:0),y=[.235,.775,1.315][row]+.2;o.position.set(x,y,.02+(r()-.5)*.05);o.rotation.set(0,Math.PI/2+.42*(k%5===4?-1:1)*(.5+r()*.5),0);o.scale.set(1,1,1);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);at.push(o.matrix.clone());
   o.translateY(.198);o.updateMatrix();tab.setMatrixAt(i,o.matrix);tab.setColorAt(i,new T.Color(COLORS[i%6]))});
  mesh.name='reels';mesh.castShadow=true;root.add(mesh,tab);const none=new T.Matrix4().makeScale(0,0,0);
  return {root,lamp:[0,2.32,.42],take(id){films.forEach((f,i)=>{const on=f.id!==id;mesh.setMatrixAt(i,on?at[i]:none)});mesh.instanceMatrix.needsUpdate=true}}
 }
 window.CinemaMachine={LENS,machine,pair,shelf,reel};
 window.JourneyObjects=window.JourneyObjects||{};
 window.JourneyObjects.reels={create(){const root=new T.Group(),parts=window.JourneyParts?.cinema||null;return {root,parts,footprint:{r:.8,h:2.7},focus:[0,2.2,7.3],
  shots:{object:{eye:[2.35,1.72,5.35],aim:[.05,2.12,7.45],fov:40},close:{eye:[1.35,2.1,6.2],aim:[.12,2.3,7.4],fov:40}},
  cue(name){if(name==='wake')parts?.machine?.lit?.(true)},step(){}}}};
 window.JourneyActs=window.JourneyActs||{};
})();
