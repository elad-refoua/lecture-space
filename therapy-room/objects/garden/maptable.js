
(() => {
 'use strict';
 const {T,V,chance,clamp,damp}=window.JourneyKit,PI=Math.PI,R=.52,H=.84,LEAN=24*PI/180;
 let grave=null;
 function engraving(mirror){
  if(grave)return grave;const N=1024,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');
  c.fillStyle='#000';c.fillRect(0,0,N,N);c.lineCap=c.lineJoin='round';if(mirror){c.translate(N,0);c.scale(-1,1)}
  let part=0;const ink=()=>`rgb(255,${part*50},0)`,line=(w,...p)=>{c.strokeStyle=ink();c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()},ring=(w,x,y,r,a=0,b=2*PI)=>{c.strokeStyle=ink();c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
  const m=N/2,L=392,wob=(k,s)=>Math.sin(k*5.1+s)*2.4;
  ring(5,m,m,478);ring(3,m,m,462);for(let i=0;i<48;i++){const a=i/48*2*PI,q=i%12?i%4?9:15:0;if(q)line(3,[m+Math.cos(a)*462,m+Math.sin(a)*462],[m+Math.cos(a)*(462-q),m+Math.sin(a)*(462-q)])}
  line(11,...Array.from({length:21},(_,i)=>[m+wob(i/20,1),m-L+i/20*2*L]));line(11,...Array.from({length:21},(_,i)=>[m-L+i/20*2*L,m+wob(i/20,2.2)]));
  for(const [x,y,dx,dy] of [[m,m-L,0,1],[m,m+L,0,-1],[m-L,m,1,0],[m+L,m,-1,0]])line(11,[x+dx*24+dy*20,y+dy*24+dx*20],[x,y],[x+dx*24-dy*20,y+dy*24-dx*20]);
  const at=(x,y,k,p,f)=>{part=p;c.save();c.translate(m+x,m+y);c.scale(k,k);f();c.restore()};
  at(-186,-186,1.5,1,()=>{c.strokeStyle=ink();c.lineWidth=7;c.beginPath();c.moveTo(-44,34);c.bezierCurveTo(-86,30,-84,-22,-46,-22);c.bezierCurveTo(-40,-62,18,-70,30,-38);c.bezierCurveTo(66,-54,96,-10,66,8);c.bezierCurveTo(76,38,30,52,12,32);c.bezierCurveTo(-4,48,-34,48,-44,34);c.stroke();for(const x of [-28,0,28])ring(8,x,-4,2);ring(6,-48,62,9);ring(6,-68,82,3)});
  at(186,-186,1.5,2,()=>{line(8,[52,76],[52,-66]);line(6,[50,-62],[8,-62],[22,-46],[8,-30],[50,-30]);ring(7,0,6,19);line(7,[-34,76],[-30,50],[-12,36],[12,36],[30,50],[34,76]);ring(6,-56,24,14);line(6,[-82,76],[-78,58],[-62,48],[-44,50])});
  at(-186,186,1.5,3,()=>{ring(7,0,12,27);line(7,[-46,84],[-42,58],[-20,44],[20,44],[42,58],[46,84],[-46,84]);line(6,[-24,6],[-8,-2],[10,4],[25,-2]);for(const [x,s] of [[-44,1],[0,0],[44,-1]])line(7,[x-6*s-4,-66],[x+7,-50],[x-7,-44],[x+6*s+3,-26])});
  at(186,186,1.5,4,()=>{line(7,[-38,-72],[-38,-42],[38,-42],[38,-72],[20,-72],[20,-58],[9,-58],[9,-72],[-9,-72],[-9,-58],[-20,-58],[-20,-72],[-38,-72]);line(7,[-25,-42],[-30,40]);line(7,[25,-42],[30,40]);line(7,[-42,40],[42,40],[52,72],[-52,72],[-42,40])});
  const t=new T.CanvasTexture(cv);t.anisotropy=8;t.colorSpace=T.NoColorSpace;return grave=t
 }
 function stone(parts){
  const rnd=chance(41),pos=[],nor=[],col=[],uv=[],C=new T.Color('#c9b28d'),D=new T.Color('#b59c79');
  const tri=(a,b,c,k,flat)=>{const n=V().crossVectors(b.p.clone().sub(a.p),c.p.clone().sub(a.p)).normalize();for(const q of [a,b,c]){pos.push(q.p.x,q.p.y,q.p.z);const m=flat?n:q.n;nor.push(m.x,m.y,m.z);col.push(k.r,k.g,k.b);uv.push(q.u??-1,q.v??-1)}};
  const N=44;
  const turned=(prof,M,k,flat)=>{
   for(let j=0;j<prof.length-1;j++){const [r0,y0]=prof[j],[r1,y1]=prof[j+1],nr=y1-y0,ny=r0-r1,l=Math.hypot(nr,ny)||1;
    const P=(i,r,y)=>{const a=i/N*2*PI,w=1+.006*Math.sin(a*3+y*9)+.004*Math.sin(a*11+y*31);return {p:V(Math.sin(a)*r*w,y,Math.cos(a)*r*w).applyMatrix4(M),n:V(Math.sin(a)*nr/l,ny/l,Math.cos(a)*nr/l).transformDirection(M)}};
    for(let i=0;i<N;i++){const a=P(i,r0,y0),b=P(i+1,r0,y0),c=P(i+1,r1,y1),d=P(i,r1,y1);if(r0)tri(a,b,c,k,flat);if(r1)tri(a,c,d,k,flat)}}
  };
  const I=new T.Matrix4();
  turned([[.34,-.03],[.34,.075],[.315,.10]],I,D);turned([[.315,.10],[.25,.105]],I,D);turned([[.235,.105],[.208,.2],[.188,.40],[.184,.56],[.205,.66],[.262,.735]],I,C);
  const S=new T.Matrix4().makeRotationX(LEAN).setPosition(0,H,0);
  turned([[.245,-.15],[.31,-.09],[.36,-.055]],S,D);
  turned([[0,-.055],[R-.03,-.055]],S,D);turned([[R-.03,-.055],[R,-.03],[R+.004,.03],[R-.022,.058]],S,C);
  const mark=pos.length;  const top=[],rings=[0,.2,.4,.52,R-.022];rings.forEach((r,j)=>{top.push(Array.from({length:N+1},(_,i)=>{const a=i/N*2*PI,x=Math.sin(a)*r,z=Math.cos(a)*r;return {p:V(x,.058+(r&&j<4?.0015*Math.sin(a*2+j):0),z).applyMatrix4(S),n:V(0,1,0).transformDirection(S),u:.5+x/(2*R),v:.5-z/(2*R)}}))});
  for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){if(j>1)tri(top[j-1][i],top[j][i],top[j-1][i+1],C);tri(top[j-1][i+1],top[j][i],top[j][i+1],C)}
  const cut=mark/3,part=(a,b)=>{const g=new T.BufferGeometry();for(const [k,l,n] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(l.slice(a*n,b*n),n));return g};return {g:part(0,cut),top:part(cut,pos.length/3),S}
 }
 const shade=()=>{const m=new T.Mesh(new T.PlaneGeometry(2.1,2.1),new T.MeshBasicMaterial({map:window.JourneyKit.soft(),color:'#0a0806',transparent:true,opacity:.75,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.012;m.renderOrder=1;return m};
 window.JourneyObjects.maptable={create(ctx,options){
  const parts=window.JourneyParts.garden,root=new T.Group(),inner=new T.Group();root.add(inner);
  const U={uGrave:{value:engraving(options.mirror)},uCut:{value:0},uLit:{value:0}},{g,top,S}=stone(parts);
  const mat=parts.material('stone',{key:'map',uniforms:U,vdecl:'varying vec2 vMap;',vert:'vMap=uv;',fdecl:'varying vec2 vMap;uniform sampler2D uGrave;uniform float uCut,uLit;',
   albedo:`float cut=0.,wide=0.;if(vMap.x>=0.){cut=texture2D(uGrave,vMap).r;wide=textureLod(uGrave,vMap,4.).r;}if(vMap.x>=0.)gH*=.45;gH-=cut*.010*uCut;diffuseColor.rgb*=1.-cut*uCut*.62;`,
   last:'outgoingLight+=vec3(1.,.55,.18)*uLit*(cut*1.35+wide*.20);'});
  const body=new T.Mesh(g,mat);body.castShadow=body.receiveShadow=true;inner.add(body,shade());
  const face=new T.Mesh(top,mat);inner.add(face);
  const pg=new T.SphereGeometry(.052,18,12);pg.scale(1.15,.62,.9);{const n=pg.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)c.set([.86,.84,.79],i*3);pg.setAttribute('color',new T.BufferAttribute(c,3))}
  const pebble=new T.Mesh(pg,parts.material('stone',{key:'pebble',albedo:'diffuseColor.rgb=vec3(.80,.78,.73)*(.88+.16*a2);gAo=1.;'},{roughness:.5}));pebble.castShadow=true;inner.add(pebble);
  const lay=(x,z)=>{pebble.position.set(x,.058+.026,z).applyMatrix4(S);pebble.rotation.set(LEAN,.6,0)};
  let dawn=null;const where=()=>{if(dawn!==null)return dawn;const p=V().setFromMatrixPosition(root.matrixWorld),far=n=>{const s=parts.stations[n],m=new T.Matrix4().makeRotationY(s.yaw).setPosition(...s.at);return s.object?V(...s.object).applyMatrix4(m).distanceTo(p):1e9};return dawn=far('dawn')<far('bench')};
  const state=id=>where()?{on:id==='28',cut:1,lit:.62,rim:true}:{on:id!=='27'&&id!=='28',cut:id==='02'||id===null?0:1,lit:id==='02'||id===null?0:.34,rim:false};
  let first=true;
  function update(dt){
   const s=state(parts.now.id);inner.visible=s.on;lay(...(s.rim?[-.27,.355]:[0,0]));
   const now=first||parts.now.jump||!(dt>0);first=false;
   U.uCut.value=now?s.cut:damp(U.uCut.value,s.cut,2.6,dt);U.uLit.value=now?s.lit:damp(U.uLit.value,s.lit,1.9,dt)
  }
  return {root,footprint:{r:.56,h:1.08},focus:[0,.86,0],shots:{object:{eye:[.35,1.56,2.5],aim:[0,.80,0],fov:40},close:{eye:[.05,1.62,1.45],aim:[0,.80,0],fov:40}},update,step(){},cue(){}}
 }}
})();
