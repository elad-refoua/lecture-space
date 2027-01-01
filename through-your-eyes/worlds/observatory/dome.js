
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,clamp,mix}=K,PI=Math.PI;
 window.ObservatoryDome=(root,parts)=>{
  const {D,STARS,onDome,floorAt,slope,RAD}=window.ObservatoryPlan,{M,ADD,glow,cut,cyl,turned,rod,sweep,tube,heap,shellDepth}=window.ObservatoryMatter,r=chance(47),h=heap(),C=V(0,D.cy,0);
  const BRASS='#c08a45',IRON='#26303c',col=(c,k)=>new T.Color(c).multiplyScalar(k);
  {const half=1.3,az=new Set(),el=new Set();
   for(let a=-180;a<=180;a+=5)az.add(a);for(let e=0;e<=90;e+=5)el.add(e);
   for(const s of STARS){az.add(s.az-half);az.add(s.az+half);el.add(s.el-half);el.add(s.el+half)}
   const tidy=q=>[...q].sort((a,b)=>a-b).filter((v,i,l)=>!i||v-l[i-1]>1e-6),A=tidy(az),E=tidy(el),pos=[],nor=[],hole=[];
   const inside=(s,a,e)=>Math.abs(a-s.az)<=half+1e-6&&Math.abs(e-s.el)<=half+1e-6;
   const quad=(a0,a1,p,star)=>{for(const [a,b] of [[a0,0],[a0,1],[a1,1],[a0,0],[a1,1],[a1,0]]){const [y,e]=p[b],ce=Math.cos(e*RAD)*D.R,x=Math.sin(a*RAD),z=Math.cos(a*RAD);
     pos.push(x*ce,y,z*ce);e>0||b&&p[0][1]>0?nor.push(-x*Math.cos(e*RAD),-Math.sin(e*RAD),-z*Math.cos(e*RAD)):nor.push(-x,0,-z);
     star?hole.push((a-star.az)*RAD*D.R*Math.cos(star.el*RAD),(e-star.el)*RAD*D.R):hole.push(9,9)}};
   for(let i=1;i<A.length;i++){quad(A[i-1],A[i],[[0,0],[D.cy,0]],null);
    for(let j=1;j<E.length;j++){const am=(A[i-1]+A[i])/2,em=(E[j-1]+E[j])/2,star=STARS.find(s=>inside(s,am,em));quad(A[i-1],A[i],[[D.cy+Math.sin(E[j-1]*RAD)*D.R,E[j-1]],[D.cy+Math.sin(E[j]*RAD)*D.R,E[j]]],star)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('aHole',new T.Float32BufferAttribute(hole,2));
   const m=new T.Mesh(g,M.shell());m.name='shell';m.castShadow=m.receiveShadow=true;m.customDepthMaterial=shellDepth();root.add(m);parts.shell=m;
   const disc=new T.CircleGeometry(.037,16);disc.setAttribute('aHole',new T.Float32BufferAttribute(new Float32Array(disc.attributes.position.count*2).fill(9),2));const plug=new T.InstancedMesh(disc,M.shell(),STARS.length),o=new T.Object3D();
   STARS.forEach((s,i)=>{const p=onDome(s.az,s.el,D.R+.0005);o.position.copy(p);o.quaternion.setFromUnitVectors(V(0,0,1),C.clone().sub(p).normalize());o.updateMatrix();plug.setMatrixAt(i,o.matrix)});plug.name='plugs';plug.receiveShadow=true;root.add(plug);
   Object.assign(parts,{plugs:plug,stars:STARS,holeRadius:.034,onDome})}
  {const x=D.slit.x+.1,q=Math.sqrt(D.R*D.R-x*x),end=112,n=40;
   for(const s of [-1,1]){const path=[],us=[],vs=[];for(let i=0;i<=n;i++){const e=mix(1,end,i/n)*RAD;path.push(V(s*x,D.cy+Math.sin(e)*q,-Math.cos(e)*q));us.push(V(1,0,0));vs.push(V(0,Math.sin(e),-Math.cos(e)))}
    h.add('iron',sweep(path,us,vs,[[-.1,-.34],[.1,-.34],[.1,.1],[-.1,.1]]),IRON);h.add('iron',sweep(path,us,vs,[[-.155,-.375],[.155,-.375],[.155,-.33],[-.155,-.33]]),col(IRON,1.25));
    h.add('brass',sweep(path,us,vs,[[-s*.105,-.32],[-s*.128,-.32],[-s*.128,-.29],[-s*.105,-.29]]),BRASS);
    for(let i=2;i<n;i+=1){const p=path[i].clone().addScaledVector(vs[i],-.378);h.add('brass',new T.SphereGeometry(.017,6,4),BRASS,p.clone().add(V(.125,0,0)).toArray());h.add('brass',new T.SphereGeometry(.017,6,4),BRASS,p.add(V(-.125,0,0)).toArray())}}
   const e=end*RAD;h.add('iron',cut(2*x+.3,.42,.26,.02),IRON,[0,D.cy+Math.sin(e)*q-.12,-Math.cos(e)*q],[-(end-90)*RAD,0,0]);
   parts.ribs={};
   for(const a of D.ribs){const f=(180-a)*RAD,dir=V(Math.sin(f),0,Math.cos(f)),side=V(Math.cos(f),0,-Math.sin(f)),top=Math.acos(clamp((x+.08)/(D.R*Math.abs(dir.x)),0,1)),path=[],us=[],vs=[],m=22;
    for(let i=0;i<=m;i++){const e=mix(.012,top,i/m),o=dir.clone().multiplyScalar(Math.cos(e)).add(V(0,Math.sin(e),0));path.push(C.clone().addScaledVector(o,D.R));us.push(side);vs.push(o)}
    h.add('iron',sweep(path,us,vs,[[-.055,-.24],[.055,-.24],[.055,.05],[-.055,.05]]),IRON);h.add('iron',sweep(path,us,vs,[[-.1,-.262],[.1,-.262],[.1,-.232],[-.1,-.232]]),col(IRON,1.3));
    h.add('iron',cut(.26,.2,.36,.02),IRON,C.clone().addScaledVector(dir,D.R-.15).setY(D.cy+.17).toArray(),[0,f,0]);
    for(let i=1;i<m;i+=1)h.add('brass',new T.SphereGeometry(.013,6,4),BRASS,path[i].clone().addScaledVector(vs[i],-.266).toArray());
    const hook=a===-68||a===-37;if(hook){const ey=Math.acos(7.2/(D.R-.27)),p=C.clone().addScaledVector(dir,7.2).setY(D.cy+Math.sin(ey)*(D.R-.27)-.03);h.add('iron',cut(.24,.05,.2,.01),col(IRON,1.3),p.clone().setY(p.y+.02).toArray(),[0,f,0]);h.add('brass',new T.TorusGeometry(.055,.013,8,20),BRASS,p.clone().setY(p.y-.06).toArray(),[0,f,0]);parts.ribs[a===-68?'hoist':'bells']={hook:p.clone().setY(p.y-.115).toArray(),dir:dir.toArray()}}}
   for(const e of [26,48]){const rr=D.R*Math.cos(e*RAD)-.05,y=D.cy+D.R*Math.sin(e*RAD);for(const [a0,a1] of [[-180+Math.asin((x+.1)/rr)/RAD+0,-58],[58,180-Math.asin((x+.1)/rr)/RAD]]){const path=[],us=[],vs=[];for(let i=0;i<=30;i++){const f=mix(a0,a1,i/30)*RAD;path.push(V(Math.sin(f)*rr,y,Math.cos(f)*rr));us.push(V(0,1,0));vs.push(V(Math.sin(f),0,Math.cos(f)))}h.add('iron',sweep(path,us,vs,[[-.03,-.05],[.03,-.05],[.03,.08],[-.03,.08]]),col(IRON,1.1))}}}
  {const gap=Math.asin((D.door.w+.32)/D.R),from=gap,len=PI*2-2*gap,nf=Math.atan2(D.niche.at[0],D.niche.at[1]),nd=Math.asin((D.niche.w+.17)/D.R),arcs=[[gap,nf-nd-gap],[nf+nd,2*PI-gap-nf-nd]];
   for(const [a,l] of arcs)h.add('stone',turned([[D.R+.02,1.02],[D.R-.10,1.06],[D.R-.17,1.12],[D.R-.17,1.2],[D.R+.02,1.2]],Math.round(l*15),a,l),'#566a82');
   h.add('stone',turned([[D.R+.02,.16],[D.R-.07,.14],[D.R-.07,0]],96,from,len),'#34445a');
   for(const [a,l] of arcs)h.add('brass',turned([[D.R-.03,1.2],[D.R-.13,1.2],[D.R-.13,1.235],[D.R-.03,1.235]],Math.round(l*15),a,l),BRASS);
   const tooth=new T.InstancedMesh(new T.BoxGeometry(.05,.035,.045),M.brass().clone(),300),o=new T.Object3D(),B=M.brass();tooth.material.onBeforeCompile=B.onBeforeCompile;tooth.material.customProgramCacheKey=B.customProgramCacheKey;tooth.material.vertexColors=false;tooth.material.color.set(BRASS);
   for(let i=0;i<300;i++){const f=from+len*(i+.5)/300;o.position.set(Math.sin(f)*(D.R-.145),1.218,Math.cos(f)*(D.R-.145));o.rotation.y=f;o.scale.setScalar(Math.abs(f-nf)<nd?0:1);o.updateMatrix();tooth.setMatrixAt(i,o.matrix)}root.add(tooth);
   const wheel=(q,n,hub,spokes,thick)=>{const s=new T.Shape(),m=n*4;for(let i=0;i<m;i++){const a=i/m*2*PI,rr=i%4<2?q:q-.045;i?s.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):s.moveTo(rr,0)}
     for(let i=0;i<spokes;i++){const a0=i/spokes*2*PI+.1,a1=(i+1)/spokes*2*PI-.1,p=new T.Path(),R1=q-.13,R0=hub+.05;for(let k=0;k<=8;k++){const a=mix(a0,a1,k/8);k?p.lineTo(Math.cos(a)*R1,Math.sin(a)*R1):p.moveTo(Math.cos(a)*R1,Math.sin(a)*R1)}for(let k=4;k>=0;k--){const a=mix(a0+.12,a1-.12,k/4);p.lineTo(Math.cos(a)*R0,Math.sin(a)*R0)}s.holes.push(p)}
     const g=new T.ExtrudeGeometry(s,{depth:thick,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:4});g.translate(0,0,-thick/2);return g};
   const f=(180+22)*RAD,g=new T.Group();g.position.set(Math.sin(f)*7.62,0,Math.cos(f)*7.62);g.rotation.y=f+PI;const gh=heap();
   gh.add('brass',wheel(.62,56,.09,6,.05),BRASS,[0,.86,.02]);gh.add('brass',wheel(.17,15,.03,3,.05),'#d09a50',[.70,1.17,.02]);gh.add('iron',cyl(.035,.035,.34,14),IRON,[0,.86,.02],[PI/2,0,0]);gh.add('iron',cyl(.02,.02,.3,12),IRON,[.70,1.17,.0],[PI/2,0,0]);
   gh.add('brass',cyl(.07,.085,.07,18),BRASS,[0,.86,.07],[PI/2,0,0]);
   for(const s of [-1,1])gh.add('iron',rod([s*.34,.02,.12],[0,.86,.12],.024,8),IRON);gh.add('iron',cut(.9,.05,.4,.012),IRON,[0,.025,.06]);gh.add('iron',rod([-.34,.02,-.14],[0,.86,-.1],.024,8),IRON).add('iron',rod([.34,.02,-.14],[0,.86,-.1],.024,8),IRON);
   gh.add('iron',cut(.045,.36,.022,.006),IRON,[0,.72,.2]);gh.add('wood',cyl(.022,.026,.13,12),'#8a5a34',[0,.56,.27],[PI/2,0,0]);
   gh.into(g);root.add(g);parts.gear=g}
  {const s=new T.Shape(),n=96,g0=Math.asin(D.door.w/D.R);for(let i=0;i<=n;i++){const a=g0+(2*PI-2*g0)*i/n;const p=[Math.sin(a)*(D.R+.02),-Math.cos(a)*(D.R+.02)];i?s.lineTo(...p):s.moveTo(...p)}s.lineTo(-D.door.w,-D.way.top);s.lineTo(D.door.w,-D.way.top);
   const hole=new T.Path();hole.absarc(0,0,D.well.r-.1,0,2*PI);s.holes.push(hole);const g=new T.ShapeGeometry(s,64);g.rotateX(-PI/2);const m=new T.Mesh(g,M.floor());m.name='floor';m.receiveShadow=true;root.add(m)}
  {const W=D.way,shape=(z,out=0)=>{const base=slope(z),H=D.door.h+out,w=D.door.w+out;return t=>{const c=Math.cos(t);return V(w*c,base+H*(1-Math.pow(Math.abs(c),2.6)),z)}};
   const rings=Math.round((W.z1-W.z0)/.31),blocks=23,mesh=new T.InstancedMesh(cut(1,1,1,.05),M.lapis(),rings*blocks),o=new T.Object3D(),tone=new T.Color();let i=0;
   const geo=mesh.geometry;geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));
   for(let k=0;k<rings;k++){const z=W.z0+(k+.5)*(W.z1-W.z0)/rings,at=shape(z),pts=[];
    const fine=[];for(let j=0;j<=200;j++)fine.push(at(PI*j/200));const len=[0];for(let j=1;j<fine.length;j++)len.push(len[j-1]+fine[j].distanceTo(fine[j-1]));const total=len.at(-1);let j=0;for(let b=0;b<=blocks;b++){const want=total*b/blocks;while(j<len.length-2&&len[j+1]<want)j++;pts.push(fine[j].clone().lerp(fine[j+1],clamp((want-len[j])/(len[j+1]-len[j]||1))))}
    for(let b=0;b<blocks;b++){const p=pts[b],q=pts[b+1],m=p.clone().add(q).multiplyScalar(.5),d=q.clone().sub(p),out=V(d.y,-d.x,0).normalize();o.position.copy(m).addScaledVector(out,.10+(r()-.5)*.025);o.up.set(0,0,1);
     o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(d.clone().normalize(),out,V().crossVectors(d.clone().normalize(),out)));o.scale.set(d.length()-.008,.2,(W.z1-W.z0)/rings-.010);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,tone.setScalar(.72+r()*.75).multiply(new T.Color(1,.97+r()*.06,1)));i++}}
   mesh.name='vault';mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
   {const pos=[],n=32,q=(z,j)=>shape(z,.14)(PI*j/n);for(const [a,b] of [[W.z0+.02,W.top],[W.top,W.bottom],[W.bottom,W.z1]])for(let j=0;j<n;j++){const p=[q(a,j),q(a,j+1),q(b,j+1),q(b,j)];for(const k of [0,1,2,0,2,3])pos.push(...p[k].toArray())}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));const m=new T.Mesh(g,M.dark());m.castShadow=true;root.add(m)}
   {const s=new T.Shape(),q=shape(W.z1-.02,.1);for(let j=0;j<=30;j++){const p=q(PI*j/30);j?s.lineTo(p.x,p.y):s.moveTo(p.x,p.y)}const g=new T.ShapeGeometry(s);g.rotateY(PI);g.translate(0,0,W.z1-.02);const c=[],a=g.attributes.position;for(let i=0;i<a.count;i++){const k=clamp((a.getY(i)+1.1)/3.6),t=new T.Color('#2b2a3c').lerp(new T.Color('#0c1a38'),k);c.push(t.r,t.g,t.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false}));m.name='dusk';root.add(m)}
   for(const z of [W.z0-.015,W.z0+1.86,W.z1-1.0]){const at=shape(z,-.012),p=[];for(let j=0;j<=40;j++)p.push(at(PI*j/40));h.add('brass',tube(p,.016,60,6),BRASS)}
   const face=23,fp=[];{const at=shape(W.z0,.0),fine=[];for(let j=0;j<=200;j++)fine.push(at(PI*j/200));const len=[0];for(let j=1;j<fine.length;j++)len.push(len[j-1]+fine[j].distanceTo(fine[j-1]));let j=0;for(let b=0;b<=face;b++){const w=len.at(-1)*b/face;while(j<len.length-2&&len[j+1]<w)j++;fp.push(fine[j].clone().lerp(fine[j+1],clamp((w-len[j])/(len[j+1]-len[j]||1))))}}
   for(let b=0;b<face;b++){const p=fp[b],q=fp[b+1],d=q.clone().sub(p),out=V(d.y,-d.x,0).normalize(),m=p.clone().add(q).multiplyScalar(.5).addScaledVector(out,.19),deep=.46,back=Math.sqrt(Math.max(1,D.R*D.R-Math.max(0,m.y-D.cy)**2-m.x*m.x)),g=cut(d.length()+.05,.36+(b%2)*.09,deep,.02);
     g.applyMatrix4(new T.Matrix4().makeBasis(d.clone().normalize(),out,V().crossVectors(d.clone().normalize(),out)));g.translate(m.x,m.y,back-.02);h.add('lapis',g,col('#ffffff',.75+r()*.7))}
   h.add('stone',cut(2*D.door.w+.3,.5,1.02,.012),'#4d6079',[0,-.254,W.top-.51]);
   const st=W.steps,run=(W.bottom-W.top)/st,rise=W.drop/st;for(let k=0;k<st;k++)h.add('stone',cut(2*D.door.w+.3,rise+.2,run+.05,.014),col('#4d6079',.85+r()*.3),[0,-(k+1)*rise-(rise+.2)/2+rise-rise,W.top+(k+.5)*run]);
   for(let k=0;k<st;k++)h.add('brass',new T.BoxGeometry(2*D.door.w-.1,.006,.018),BRASS,[0,-(k)*rise+.002-(k?0:0),W.top+k*run-.035]);
   for(let z=W.bottom,k=0;z<W.z1+1.2;z+=.62,k++)for(const x of [-.66,.66])h.add('stone',cut(1.31,.16,.61,.012),col('#46586f',.8+r()*.35),[x,-W.drop-.08,z+.31])}
  {const N=D.niche,f=Math.atan2(N.at[0],N.at[1]),g=new T.Group();g.position.set(Math.sin(f)*7.9,0,Math.cos(f)*7.9);g.rotation.y=f+PI;const nh=heap(),out=(w)=>{const p=[[-w,N.sill-(w-N.w)*.0]];for(let i=0;i<=16;i++){const a=PI-PI*i/16;p.push([Math.cos(a)*w,N.top+Math.sin(a)*w])}p.push([w,N.sill]);return p};
   const inner=out(N.w+.004),pos=[];for(let i=0;i<inner.length;i++){const a=inner[i],b=inner[(i+1)%inner.length],p=[[a[0],a[1],.16],[a[0],a[1],-N.deep],[b[0],b[1],-N.deep],[b[0],b[1],.16]];for(const k of [0,1,2,0,2,3])pos.push(...p[k])}
   const ig=new T.BufferGeometry();ig.setAttribute('position',new T.Float32BufferAttribute(pos,3));ig.computeVertexNormals();nh.add('stone',ig,'#152030');const s=new T.Shape(out(N.w+.05).map(([x,y],i,l)=>new T.Vector2(x,y-(i===0||i===l.length-1?.05:0)))),bg=new T.ShapeGeometry(s);bg.translate(0,0,-N.deep+.004);nh.add('stone',bg,'#121c2b');
   const o1=out(N.w),n=o1.length;for(let i=0;i<n-1;i++){const a=o1[i],b=o1[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]),parts2=L>.4?3:1;for(let k=0;k<parts2;k++){const t=(k+.5)/parts2,cx=mix(a[0],b[0],t)-Math.sin(ang)*.08,cy=mix(a[1],b[1],t)+Math.cos(ang)*.08;nh.add('stone',cut(L/parts2+.018,.16,.2,.012),col('#5b7089',.8+r()*.35),[cx,cy,.12],[0,0,ang])}}
   nh.add('stone',cut(2*N.w+.5,.09,.42,.014),'#64798f',[0,N.sill-.045,.1]);
   nh.into(g);{const b=new T.BoxGeometry(2*N.w+.4,2.1,N.deep+.05),i=[...b.index.array];b.setIndex([...i.slice(0,24),...i.slice(30)]);b.clearGroups();b.translate(0,1.5,-N.deep/2-.12);const m=new T.Mesh(b,M.dark());m.castShadow=true;g.add(m)}
   root.add(g);parts.niche={group:g,deep:N.deep,width:2*N.w,sill:N.sill,top:N.top+N.w}}
  h.into(root);
  {const list=[];[[46,-5.5,3.4,'#0b1a2c',1],[92,-7,8.5,'#17304a',2],[170,-8,18,'#38566e',3]].forEach(([q,y0,high,c,s])=>{const n=90,pos=[];for(let i=0;i<n;i++){const P=k=>{const a=(-62+124*k/n)*RAD,t=k/n*6.28;return [Math.sin(a)*q,y0+high*(.5+.26*Math.sin(t*1.3+s*2.1)+.16*Math.sin(t*3.7+s)+.06*Math.sin(t*9.+s*5)+.02*Math.sin(t*27.)),-Math.cos(a)*q]},a=P(i),b=P(i+1);pos.push(a[0],-30,a[2],b[0],-30,b[2],...b,a[0],-30,a[2],...b,...a)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();list.push({geo:g,color:c})});
   const m=K.merge(list,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}));m.castShadow=m.receiveShadow=false;m.name='ridges';root.add(m);
   const pts=[];for(let i=0;i<70;i++){const a=(-38+r()*r()*60)*RAD,q=84;pts.push(Math.sin(a)*q,-3.6+r()*2.4,-Math.cos(a)*q)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   const p=new T.Points(g,new T.PointsMaterial({color:new T.Color('#ffce8a').multiplyScalar(1.5),size:.26,map:K.soft(),transparent:true,depthWrite:false,fog:false}));p.name='town';root.add(p)}
  {const n=5,pos=[],uv=[],L=V(...parts.sunDir).normalize(),x=D.slit.x-.04;for(let i=0;i<n;i++){const e=mix(24,104,(i+.5)/n)*RAD,p=V(0,D.cy+Math.sin(e)*7.6,-Math.cos(e)*7.6),t=Math.min(11,(p.y-.1)/L.y),q=p.clone().addScaledVector(L,-t),P=(b,s)=>[b.x+s*x,b.y,b.z];const c=[[P(p,-1),0,0],[P(p,1),1,0],[P(q,1),1,1],[P(p,-1),0,0],[P(q,1),1,1],[P(q,-1),0,1]];for(const [v,a,b] of c){pos.push(...v);uv.push(a,b)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const m=new T.Mesh(g,new T.ShaderMaterial({...ADD,side:T.DoubleSide,uniforms:{tint:{value:new T.Color('#7fa9e6')},power:{value:.090},noise3:{value:window.ObservatoryMatter.table}},vertexShader:'varying vec2 q;varying vec3 w;varying float z;void main(){q=uv;w=position;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec2 q;varying vec3 w;varying float z;uniform vec3 tint;uniform float power;${window.ObservatoryMatter.NOISE}
     void main(){float a=smoothstep(0.,.16,q.x)*smoothstep(1.,.84,q.x)*(1.-.75*q.y)*smoothstep(0.,.3,q.y)*smoothstep(1.,.8,q.y);a*=.55+.9*n3(w*vec3(.7,.35,.7));a*=mix(1.,.22,smoothstep(.35,.95,normalize(w-cameraPosition).z*-1.))*smoothstep(.6,2.4,z)*smoothstep(2.2,-1.2,w.z);gl_FragColor=vec4(tint,a*power);}`}));
   m.name='air';m.castShadow=m.receiveShadow=false;m.renderOrder=5;root.add(m);parts.air=m}
 }
})();
