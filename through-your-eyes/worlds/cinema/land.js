
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,mix,clamp}=K,PI=Math.PI,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const R=9.25,RISE=.174,HEAD=RISE*23;
 const LANE=new T.CatmullRomCurve3([[40,2.2,16],[27,1.2,7],[17.5,.45,-2],[11.6,.05,-7.2],[7.2,0,-10.7],[1.6,-.7,-14.6],[-7,-2.6,-18.5],[-18,-6.2,-23],[-28,-11,-33],[-24,-16,-48],[-6,-20,-62]].map(p=>V(...p)),false,'centripetal'),LINE=LANE.getSpacedPoints(110);
 function hill(x,z,lane=true){
  const f=Math.min(z,0)*1.12,d=Math.max(0,Math.hypot(x,f)-10.6);
  let y=z>0?3.05*sm(1.2,9.7,z)+.17*clamp(z-9.7,0,24)+(HEAD-3.1)*Math.exp(-((x-8.3)**2+(z-10.2)**2)/8):0;
  y-=(25*sm(0,95,d)+.05*d)*(1-.72*sm(0,26,z));y+=(1.5*Math.sin(x*.075+1)*Math.cos(z*.061)+.5*Math.sin(x*.21)*Math.sin(z*.17+2))*sm(5,30,d)+(3.2*Math.sin(x*.041+2)*Math.sin(z*.05+x*.012))*sm(28,75,d);y-=.06;
  if(lane){let q=1e9,h=0;for(const p of LINE){const e=(p.x-x)**2+(p.z-z)**2;if(e<q){q=e;h=p.y}}y=mix(h-.03,y,sm(1.7,5.2,Math.sqrt(q)))}
  return y
 }
 const EDGE=(()=>{const p=[[-6.5,9.8],[2.5,9.8],[7.3,9.85],[8.2,10.7],[9.12,10.25],[9.12,3.45]];for(let a=74;a<=286;a+=5.3)p.push([Math.sin(a*PI/180)*R,Math.cos(a*PI/180)*R]);p.push([-8.35,4.6],[-7.8,7.5]);return p})();
 function rim(a){const dx=Math.sin(a),dz=Math.cos(a);let best=R;for(let i=0;i<EDGE.length;i++){const [x1,z1]=EDGE[i],[x2,z2]=EDGE[(i+1)%EDGE.length],ex=x2-x1,ez=z2-z1,det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;const t=(x1*ez-z1*ex)/det,u=(x1*dz-z1*dx)/det;if(t>0&&u>=-1e-6&&u<=1+1e-6)best=t}return best}
 function build(){
  const C=window.CinemaKit,{matter,rod,board}=C,root=new T.Group(),r=K.chance(47),o=new T.Object3D(),add=(m,name,cast=false)=>{m.name=name;m.castShadow=cast;m.receiveShadow=true;root.add(m);return m};
  const shape=new T.Shape(EDGE.map(([x,z])=>new T.Vector2(x,-z))),floor=new T.ShapeGeometry(shape,1);floor.rotateX(-PI/2);
  add(new T.Mesh(floor,matter({key:'gravel',rough:.95,albedo:`
   vec2 p=vG.xz;vec4 a=nz(p*.045),b=nz(p*.31),c=nz(p*1.6+.11*b.rg),e=nz(p*3.1+.37);float r=length(p),q=length(p-vec2(0.,-7.1));
   vec3 clay=mix(vec3(.30,.225,.155),vec3(.46,.37,.265),a.r*.6+b.g*.5);
   vec3 stone=mix(vec3(.34,.29,.235),vec3(.70,.62,.50),c.a)*(.75+.4*b.g);float peb=smoothstep(.10,.42,c.b)*smoothstep(.28,.62,b.r+.18)*smoothstep(.30,.42,c.a),peb2=smoothstep(.12,.45,e.b);
   // feet have worn the aisle, the way from the stair, and a line before every row
   float walk=smoothstep(.95,.35,abs(p.x)+.25*(b.g-.5))*smoothstep(-6.4,-4.,p.y)*smoothstep(7.,5.6,p.y);walk=max(walk,smoothstep(.95,.3,abs(p.y-4.35+.09*p.x)+.3*(b.g-.5))*step(0.,p.x));
   float arc=0.;for(int i=0;i<4;i++)arc=max(arc,smoothstep(.34,.06,abs(q-(5.02+float(i)*1.5))+.16*(b.r-.5)));walk=max(walk,arc*.6*smoothstep(9.,7.,r));
   vec3 col=mix(clay*.8,mix(stone*.8,stone,peb2),mix(peb*.85+.15*peb2,.12,walk));col=mix(col,clay*1.18,walk*.55);
   // what grows where nobody walks, and needles under the two trees
   float green=smoothstep(.56,.74,a.g*.55+b.r*.45+.20*smoothstep(6.4,9.2,r)-.4*walk);col=mix(col,vec3(.13,.15,.06)*(.6+.8*c.g),green*.8);
   float needle=(smoothstep(2.3,.6,length(p-vec2(-4.2,-7.2)))+smoothstep(2.3,.6,length(p-vec2(4.2,-7.2))))*(.4+.8*b.g);col=mix(col,vec3(.12,.075,.045)*(.6+c.g),clamp(needle,0.,.85));
   gAoG=mix(.45,1.,smoothstep(9.35,8.2,r))*mix(.5,1.,smoothstep(9.62,8.7,p.y));
   diffuseColor.rgb=col*gAoG;gH=(peb*.008*c.b+peb2*.003)*(1.-.75*walk)+b.g*.01+green*c.g*.012;`.replace('gAoG=','float gAoG=')})),'terrace');
  {
   const seg=132,ds=[0,.45,1,1.7,2.6,3.7,5,6.6,8.6,11,14,18,23,29,37,48,62,78,96,116],pos=[],ix=[];
   ds.forEach((d,j)=>{for(let i=0;i<=seg;i++){const a=i/seg*2*PI,q=rim(a)+d,x=Math.sin(a)*q,z=Math.cos(a)*q;pos.push(x,hill(x,z)-(j?0:.02),z);if(j&&i){const b=(j-1)*(seg+1)+i-1,c=j*(seg+1)+i-1;ix.push(b,c,b+1,b+1,c,c+1)}}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
   const grass=`vec4 a=nz(vG.xz*.021),b=nz(vG.xz*.13),c=nz(vG.xz*.9);float t=a.r*.5+b.g*.5;diffuseColor.rgb=mix(vec3(.10,.13,.06),vec3(.29,.28,.15),smoothstep(.3,.72,t))*(.55+.8*c.g);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.32,.26)*(.6+.6*c.r),smoothstep(.70,.82,b.r*.5+c.a*.25+a.g*.3)*.7);
     // the valley floor is fields and hedges, or in the evening haze it would be taken for a sea
     float away=smoothstep(26.,58.,length(vG.xz));vec4 fl=nz(vG.xz*.0021+.02*a.rg);vec3 field=mix(vec3(.10,.16,.07),vec3(.42,.36,.19),fl.a)*(.75+.5*b.g);field*=mix(.22,1.,smoothstep(.02,.13,fl.b));diffuseColor.rgb=mix(diffuseColor.rgb,field*1.25,away*.9);gH=(b.g*.12+c.g*.05)*(1.-away);`;
   const m=matter({key:'slope',rough:1,albedo:grass,haze:'#2a463e'});add(new T.Mesh(g,m),'slope').receiveShadow=false;
   const bed=new T.BufferGeometry();bed.setAttribute('position',new T.Float32BufferAttribute([2.5,2.98,9.85,4.55,2.02,5.2,7.34,2.24,5.2,7.34,3.98,8.6,7.34,4,9.95],3));bed.setIndex([0,2,1,0,3,2,0,4,3]);bed.computeVertexNormals();const n=bed.attributes.normal;if(n.getY(0)<0)bed.setIndex([0,1,2,0,2,3,0,3,4]),bed.computeVertexNormals();add(new T.Mesh(bed,m),'bed')
  }
  {
   const pos=[],ix=[],w=1.55,up=V(0,1,0);LINE.forEach((p,i)=>{const t=LINE[Math.min(i+1,110)].clone().sub(LINE[Math.max(0,i-1)]).setY(0).normalize(),s=t.cross(up);[-1,-.33,.33,1].forEach(k=>pos.push(p.x+s.x*w*k,p.y+.03-(Math.abs(k)===1?.05:0),p.z+s.z*w*k));if(i)for(let k=0;k<3;k++){const b=(i-1)*4+k,c=i*4+k;ix.push(b,b+1,c,c,b+1,c+1)}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(8)<0){g.index.array.reverse();g.computeVertexNormals()}
   add(new T.Mesh(g,matter({key:'lane',rough:.95,albedo:'vec4 a=nz(vG.xz*.16),b=nz(vG.xz*1.3);diffuseColor.rgb=mix(vec3(.25,.235,.19),vec3(.42,.39,.32),a.g*.7+b.g*.4)*(.7+.4*b.b);gH=b.b*.003+a.g*.02;'})),'lane')
  }
  const blocks=[],put=(x,y,z,yaw,l,h,d,tone=1,pitch=0,inner=false)=>blocks.push([x,y,z,yaw,l,h,d,tone,pitch,inner]);
  function dry(line,top,foot=()=>0,deep=.36,cap=true){
   const at=line.map(p=>V(p[0],0,p[1])),lens=at.slice(1).map((p,i)=>p.distanceTo(at[i])),all=lens.reduce((a,b)=>a+b,0);
   const where=s=>{let i=0;while(i<lens.length-1&&s>lens[i]){s-=lens[i];i++}const k=clamp(s/lens[i]),p=at[i].clone().lerp(at[i+1],k),d=at[i+1].clone().sub(at[i]);return [p.x,p.z,Math.atan2(-d.z,d.x)]};
   let y=0,row=0;const max=Math.max(...Array.from({length:21},(_,i)=>top(i/20)));
   while(y<max-.03){const h=.16+r()*.07;let s=-(row%2)*.17;
    while(s<all){const l=.27+r()*.33,m=clamp(s+l/2,0,all),k=m/all,t=top(k),f=foot(k);if(y<t-.04&&y+h>f){const [x,z,yaw]=where(m),hh=Math.min(h,t-y);if(hh>.045)put(x+(r()-.5)*.035,y+hh/2,z+(r()-.5)*.035,yaw+(r()-.5)*.05,l*1.0,hh*1.0,deep*(.94+r()*.12),.72+r()*.5,0,l/2<s&&s+l*1.2<all)}s+=l}
    y+=h;row++}
   if(cap){let s=0;while(s<all){const l=.42+r()*.3,m=Math.min(all,s+l/2),[x,z,yaw]=where(m);const k=m/all,k0=Math.max(0,k-.03),k1=Math.min(1,k+.03),slope=Math.atan2(top(k1)-top(k0),(k1-k0)*all);put(x,top(k)+.04,z,yaw+(r()-.5)*.02,l/Math.cos(slope)*1.0,.085+r()*.02,deep+.09,1.05+r()*.25,slope);s+=l}}
   const steep=Math.abs(top(.45)-top(.3))>.05,N=steep?56:24;for(let i=0;i<N;i++){const k=(i+.5)/N,[x,z,yaw]=where(k*all),t=top(k)-(steep?.02:.05),f=Math.max(Math.min(foot(k),t),steep?t-.42:-9);if(t-f>.03)put(x,(t+f)/2,z,yaw,all/N+.03,t-f,deep*(steep?.86:.72),steep?.7:.16)}
   if(steep)for(let i=0;i<14;i++){const k=(i+.5)/14,[x,z,yaw]=where(k*all),t=top(k)-.4,f=Math.min(foot(k),t);if(t-f>.03)put(x,(t+f)/2,z,yaw,all/14+.03,t-f,deep*.72,.16)}
  }
  const arc=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=mix(a,b,i/n)*PI/180;return [Math.sin(t)*(R+.12),Math.cos(t)*(R+.12)]});
  dry(arc(72,286,30),()=>.56+.0);
  dry([arc(286,286,1)[0],[-8.45,4.6],[-7.9,7.5],[-6.55,9.85]],k=>mix(.56,3.05,sm(.05,.8,k)));
  dry([[2.42,9.8],[4.5,5.24]],k=>mix(3.05,2.06,k));dry([[4.5,5.2],[7.36,5.2]],()=>2.06);
  const climb=z=>Math.min(HEAD,RISE*11+Math.max(0,z-5.25)*.6)+.16;
  dry([[7.28,5.25],[7.28,9.9]],k=>climb(mix(5.25,9.9,k)),k=>mix(1.7,3.6,k),.24);
  dry([[9.2,3.4],[9.2,10.3]],k=>climb(mix(3.4,10.3,k)),k=>mix(-.4,2.6,k));
  dry([[7.42,3.42],[9.3,3.42]],()=>RISE*11+.02,()=>0,.3,false);dry([[4.62,3.44],[7.42,3.44]],k=>RISE*Math.max(.4,Math.floor(k*10)),()=>0,.24,false);
  for(let i=0;i<10;i++){put(4.62+i*.28+.15,RISE*(i+1)-RISE/2,4.3,PI/2+(r()-.5)*.01,1.62,RISE*.97,.33,1.05+r()*.3);if(i)put(4.62+i*.28+.2,RISE*i/2,4.3,PI/2,1.5,RISE*i,.28,.3)}
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)put(7.68+i*.54,RISE*11-.06,3.76+j*.54,(r()-.5)*.02,.53,.12,.53,1+r()*.3);put(8.2,.9,4.3,0,1.6,1.75,1.5,.3);
  for(let i=0;i<12;i++){put(8.2,RISE*(12+i)-RISE/2,5.12+i*.29+.15,(r()-.5)*.01,1.68,RISE*.97,.34,1.05+r()*.3);put(8.2,RISE*(11+i)-.25,5.12+i*.29+.2,0,1.6,.4,.3,.3)}
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)put(7.55+j*.58,HEAD-.06,8.9+i*.52,(r()-.5)*.03,.56,.12,.5,1+r()*.3);
  for(let i=0;i<34;i++){const z=11+i*.62,x=8.2-.0035*i*i*1.7+(r()-.5)*.35;put(x,hill(x,z,false)+.05,z,(r()-.5)*.6,.55+r()*.3,.09,.42+r()*.12,1+r()*.3)}
  const crest=[];for(let i=-16;i<=16;i++){const a=i*.075,x=Math.sin(a)*15.6,z=40-Math.cos(a)*15.6,y=hill(x,z,false);if(Math.abs(i-1.5)>1.6)put(x,y+.35,z,-a,1.2,1.05+r()*.05,.5,.8+r()*.3);if(i%6===0)crest.push([x+.6,y+1.12,z])}
  for(let x=-6.45;x<2.45;){const l=.5+r()*.25;put(x+l/2,3.06,9.82,0,l*.985,.09,.56,1.05+r()*.25);x+=l}
  {
   const face=keep=>{const g=new T.BoxGeometry(1,1,1);g.setIndex(Array.from(g.index.array).filter((_,i)=>keep(i)));return g},m=matter({key:'stone',rough:.92,albedo:`vec4 a=tri(vG,gn,.42),b=tri(vG,gn,1.15);diffuseColor.rgb*=mix(vec3(.38,.325,.26),vec3(.68,.60,.485),a.r*.6+b.g*.4);
     vec3 e=(.5-abs(vL))*vS;float ed=e.x+e.y+e.z-min(e.x,min(e.y,e.z))-max(e.x,max(e.y,e.z))+(b.r-.5)*.012,jo=smoothstep(.0,.026,ed);diffuseColor.rgb*=mix(.22,1.,jo);
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.72,.48),smoothstep(.55,.75,a.g+.18*gn.y)*.6);gH=b.g*.010+a.r*.012+smoothstep(0.,.05,ed)*.02;`});
   for(const inner of [true,false]){const list=blocks.filter(b=>b[9]===inner),mesh=new T.InstancedMesh(face(inner?i=>i>=12&&i<18||i>=24:i=>i<18||i>=24),m,list.length);list.forEach(([x,y,z,yaw,l,h,d,t,pitch],i)=>{o.position.set(x,y,z);o.rotation.set((r()-.5)*.02,yaw,pitch+(r()-.5)*.02,'YZX');o.scale.set(l,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(t,t*(.985+r()*.03),t*(.95+r()*.07)))});o.rotation.order='XYZ';
   mesh.computeBoundingSphere();add(mesh,'stone')}
  }
  add(new T.Mesh(new T.BoxGeometry(9.05,3.04,.42).translate(-2,1.5,9.81),matter({key:'plaster',rough:.93,albedo:`vec4 a=tri(vG,gn,.09),b=tri(vG,gn,.6),c=tri(vG,gn,2.6);float foot=smoothstep(.95,.0,vG.y+.5*(a.g-.5)),run=smoothstep(.5,.95,nz(vec2(vG.x*.7,vG.y*.05)).g)*smoothstep(1.2,3.,vG.y);
    diffuseColor.rgb=mix(vec3(.60,.52,.42),vec3(.74,.67,.56),a.r*.7+b.r*.35)*(.9+.16*c.g);diffuseColor.rgb*=1.-.35*foot-.28*run;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.32,.24),smoothstep(.72,.80,b.r*.55+a.g*.5)*.5);gH=b.g*.008+c.g*.0025;`})),'plaster wall',true);
  {
   const pos=[],nor=[],q=K.chance(5);for(let i=0;i<5;i++){const a=q()*2*PI,l=.13+q()*.2,w=.008,b=.04*q(),x=Math.cos(a),z=Math.sin(a),e=.05+q()*.1;pos.push(x*b-z*w,0,z*b+x*w,x*b+z*w,0,z*b-x*w,x*(b+e),l,z*(b+e));for(let k=0;k<3;k++)nor.push(x*.35,.9,z*.35)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
   const list=[];const tuft=(x,z,y,s)=>list.push([x,y,z,s]);
   for(let i=0;i<360;i++){const a=(72+r()*214)*PI/180,out=r()<.62,q2=R+(out?.45+r()*1.6:-.12-r()*r()*1.1),x=Math.sin(a)*q2,z=Math.cos(a)*q2;tuft(x,z,out?hill(x,z):0,out?1+r()*1.1:.6+r()*.6)}
   for(let i=0;i<90;i++)tuft(-6.3+r()*8.6,9.55-r()*r()*.6,0,.6+r()*.7);for(let i=0;i<70;i++){const s=r()<.5?-1:1;tuft(s*4.2+(r()-.5)*1.4,-7.2+(r()-.5)*1.3,0,.6+r()*.6)}
   for(let i=0;i<150;i++){const x=2.9+r()*4.2,z=5.5+r()*4.2;if(x<4.5-(z-5.2)*.45+.2)continue;tuft(x,z,2.02+Math.max(0,(z-5.2))*.41+(x-4.5)*.03,.5+r()*.7)}
   for(let i=0;i<130;i++){const s=r()<.6?1:-1,z=10.5+r()*9,x=8.2+s*(.7+r()*3);tuft(x,z,hill(x,z),1+r()*1.3)}
   for(let i=0;i<150;i++){const p=LINE[18+Math.floor(r()*40)],a=r()*2*PI,e=1.7+r()*1.6,x=p.x+Math.cos(a)*e,z=p.z+Math.sin(a)*e;if(Math.hypot(x,z)>R+.5)tuft(x,z,hill(x,z),1+r()*1.4)}
   const mesh=new T.InstancedMesh(g,matter({key:'grass',side:T.DoubleSide,rough:1,albedo:'vec4 a=nz(vG.xz*.25);diffuseColor.rgb*=mix(vec3(.20,.23,.09),vec3(.56,.49,.27),a.r)*(.5+.9*a.a);'}),list.length);
   list.forEach(([x,y,z,s],i)=>{o.position.set(x,y-.01,z);o.rotation.set(0,r()*7,0);o.scale.set(s,s*(.8+r()*.5),s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)});mesh.computeBoundingSphere();add(mesh,'grass')
  }
  const ragged=(h,prof,seg,rows,rag,seed)=>{const q=K.chance(seed),pos=[],ix=[];for(let j=0;j<=rows;j++){const t=j/rows,p=prof(t);for(let i=0;i<seg;i++){const a=(i+(j%2)*.5)/seg*2*PI,w=p*(1+rag*(.9*Math.sin(i*4.3+j*2.7)*Math.sin(j*1.3+i)+(q()-.5)*1.6));pos.push(Math.cos(a)*w,t*h+(j&&j<rows?(q()-.5)*.7*h/rows:0),Math.sin(a)*w);if(j){const b=(j-1)*seg,c=j*seg,k=(i+1)%seg;ix.push(b+i,c+i,b+k,b+k,c+i,c+k)}}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const flame=t=>t<.04?.12:.95*Math.pow(Math.sin(PI*Math.pow(clamp((t-.03)/.97),.52)),.8)+.012;
  const twigs=K.canvasTexture(256,256,(c,w)=>{c.clearRect(0,0,w,w);const q=K.chance(12),h=w/2;
   for(let i=0;i<230;i++){const x=h+(q()-.5)*w*.80*Math.pow(q(),.4),y=w-4-q()*h*.62,l=12+q()*30,v=70+q()*120;c.strokeStyle=`rgb(${v*.62},${v*.86},${v*.52})`;c.lineWidth=2+q()*3;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(x-h)*.06,y-l*.5,x+(x-h)*.10+(q()-.5)*6,Math.max(h+3,y-l));c.stroke()}
   for(let i=0;i<13;i++){let x=h+(q()-.5)*30,y=h-4,a=-Math.PI/2+(i-6)*.17+(q()-.5)*.2;for(let k=0;k<9;k++){const nx=x+Math.cos(a)*11,ny=y+Math.sin(a)*11;for(const s of [-1,1]){const v=95+q()*120,b=a+s*(.7+q()*.5),L=13+q()*7;c.fillStyle=`rgb(${v*.80},${v*.92},${v*.66})`;c.save();c.translate(nx,Math.max(9,ny));c.rotate(b);c.beginPath();c.ellipse(L*.55,0,L*.6,2.9,0,0,7);c.fill();c.restore()}x=nx;y=ny;a+=(q()-.5)*.25;if(y<14)break}}
   c.fillStyle='rgb(92,104,76)';c.fillRect(0,0,16,16)});
  const leaf=matter({key:'far trees',rough:1,map:twigs,alphaTest:.42,side:T.DoubleSide,albedo:'diffuseColor.rgb*=.75+.6*nz(vG.xz*.4+vG.y*.3).g;'});
  function tree(core,n,size,half,skin,seed){
   const q=K.chance(seed),c=core.toNonIndexed(),m=c.attributes.position.count,pos=[...c.attributes.position.array],nor=[...c.attributes.normal.array],uv=Array.from({length:m*2},(_,i)=>i%2?.98:.02),e=new T.Object3D(),v=V(),g=new T.PlaneGeometry(size,size).translate(0,size*.32,0).toNonIndexed(),gp=g.attributes.position,gu=g.attributes.uv;
   for(let i=0;i<n;i++){const [p,a,lean]=skin(q);e.position.set(...p);e.rotation.set(lean,a+(q()-.5)*1.1,(q()-.5)*.6,'YXZ');e.scale.setScalar(.7+q()*.6);e.updateMatrix();for(let k=0;k<6;k++){v.fromBufferAttribute(gp,k).applyMatrix4(e.matrix);pos.push(v.x,v.y,v.z);v.set(Math.sin(a)*.8,.6,Math.cos(a)*.8).normalize();nor.push(v.x,v.y,v.z);uv.push(.09+gu.getX(k)*.86,half?.5+gu.getY(k)*.5:gu.getY(k)*.5)}}
   const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.Float32BufferAttribute(nor,3));out.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return out}
  const PI2=2*PI,olive=t=>1.5*Math.pow(Math.sin(PI*Math.pow(clamp((t-.19)/.81),.7)),.62)+.02;
  {
   const cy=[],ol=[];for(const [x,z,n] of [[-15,-13,4],[19,-15,3],[-24,-4,3],[14,-26,4],[-9,-31,3],[27,-6,3],[-30,-24,4],[33,-30,3],[-17,9,3],[19,13,3],[1,24,2],[-11,19,2]])for(let i=0;i<n;i++)cy.push([x+(r()-.5)*7,z+(r()-.5)*6,.7+r()*.6]);
   for(let i=0;i<44;i++){const a=(60+r()*240)*PI/180,q=17+78*Math.pow(r(),.8),x=Math.sin(a)*q,z=Math.cos(a)*q;if(LINE.some(p=>Math.hypot(p.x-x,p.z-z)<3.4))continue;ol.push([x,z,.6+r()*.8])}
   for(const [x,z,s] of [[0,40,2.1],[-9.9,8,.7],[-3,13,.85],[3.2,14.5,.9],[12.6,6.4,.55]])ol.push([x,z,s]);
   const inst=(g,list,color,sink)=>{const m=new T.InstancedMesh(g,leaf,list.length),c=new T.Color(color);list.forEach(([x,z,s],i)=>{const bed=x>4&&x<7.3&&z>5&&z<9.8;o.position.set(x,bed?2.1+(z-5.2)*.4:hill(x,z)-sink,z);o.rotation.set(0,r()*6,0);o.scale.set(s,s*(.9+r()*.3),s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.clone().multiplyScalar(.75+r()*.5))});m.computeBoundingSphere();return m};
   add(inst(tree(ragged(8.2,t=>flame(t)*.74,8,11,.08,3),42,1.2,0,q=>{const t=.04+q()*.86,a=q()*PI2,w=flame(t)*.86;return [[Math.sin(a)*w,t*8.2,Math.cos(a)*w],a,-.16]},5),cy,'#8fa384',.2),'cypresses');
   add(inst(tree(ragged(3.2,t=>t<.2?.12:olive(t)*.66,8,6,.16,8),52,1.05,1,q=>{const t=.26+q()*.7,a=q()*PI2,w=olive(t)*(.75+q()*.25);return [[Math.sin(a)*w,t*3.1,Math.cos(a)*w],a,mix(1.2,-.5,t)]},9),ol,'#b9c0a0',.15),'olives')
  }
  {
   const bark=[],crown=[];for(const s of [-1,1]){const x=s*4.28,z=-7.28,g=new T.CylinderGeometry(.15,.27,5.9,12,10);g.translate(0,2.9,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),w=1+.10*Math.sin(a*4+y*.9+s)+.5*Math.exp(-Math.max(0,y)*3.2)*(.5+.5*Math.sin(a*5+s*2));p.setX(i,p.getX(i)*w+.05*Math.sin(y*.8+s));p.setZ(i,p.getZ(i)*w)}g.computeVertexNormals();bark.push({geo:g,at:[x,0,z]});
    crown.push({geo:ragged(8.4,t=>t<.03?.25:1.02*Math.pow(Math.sin(PI*Math.pow(clamp((t+.05)/1.05),.58)),.75)+.02,14,22,.10,s+7),at:[x,5.3,z]})}
   add(K.merge(bark,matter({key:'bark',rough:.95,albedo:'vec4 a=tri(vG*vec3(1.,.22,1.),gn,2.1),b=tri(vG,gn,.7);diffuseColor.rgb=mix(vec3(.16,.115,.08),vec3(.42,.33,.25),a.g*.8+b.r*.2);gH=a.g*.03;'})),'trunks',true);
   add(K.merge(crown,matter({key:'crown',rough:1,albedo:'vec4 a=tri(vG,gn,.6);diffuseColor.rgb=vec3(.035,.055,.032)*(.6+a.g);gH=a.g*.1;'})),'crowns',true);
   const g=new T.PlaneGeometry(.72,.72).translate(0,.24,0),n=720;for(let i=0;i<4;i++)g.attributes.uv.setY(i,g.attributes.uv.getY(i)*.5);const mesh=new T.InstancedMesh(g,matter({key:'sprays',map:twigs,alphaTest:.45,side:T.DoubleSide,rough:1,linen:.8}),n*2);let i=0;
   for(const s of [-1,1])for(let k=0;k<n;k++){const t=Math.pow(r(),1.15),a=r()*2*PI,w=(1.02*Math.pow(Math.sin(PI*Math.pow(clamp((t+.05)/1.05),.58)),.75)+.02)*(.86+r()*.2);o.position.set(s*4.28+Math.sin(a)*w,5.18+t*8.2,-7.28+Math.cos(a)*w);o.rotation.set(-.28-r()*.25,a+(r()-.5)*.9,(r()-.5)*.35,'YXZ');o.scale.setScalar(.75+r()*.6);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i++,new T.Color('#ffffff').multiplyScalar(.45+r()*.6))}
   o.rotation.order='XYZ';mesh.computeBoundingSphere();add(mesh,'sprays')
  }
  {
   const pos=[],col=[],at=[],ix=[],seg=420,q0=K.chance(61),L=[[122,-1,6,'#16302b','#36574f'],[196,7,9,'#24483f','#527672'],[305,24,16,'#3a625c','#6d918c']];
   L.forEach(([q,base,h,lo,hi],k)=>{const b=pos.length/3,A=new T.Color(lo),B=new T.Color(hi);for(let i=0;i<=seg;i++){const a=i/seg*2*PI,wood=Math.max(0,Math.sin(a*11+k*4)*.6+Math.sin(a*29+k)*.6-.25),y=base+h*(.4+.34*Math.sin(a*3+k*2)+.18*Math.sin(a*7+k)+.07*Math.sin(a*17+k*5)+.03*Math.sin(a*41+k))+(i%seg?q0()*wood*(1.7+k*.8):0);
    pos.push(Math.sin(a)*q,base-(k?15+k*6:34),Math.cos(a)*q,Math.sin(a)*q,y,Math.cos(a)*q);col.push(B.r,B.g,B.b,A.r,A.g,A.b);at.push(a*q,k,a*q,k);if(i)ix.push(b+i*2-2,b+i*2,b+i*2-1,b+i*2-1,b+i*2,b+i*2+1)}});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('tone',new T.Float32BufferAttribute(col,3));g.setAttribute('at',new T.Float32BufferAttribute(at,2));g.setIndex(ix);
   const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:C.U,side:T.DoubleSide,vertexShader:'attribute vec3 tone;attribute vec2 at;varying vec3 c,p;varying vec2 w;void main(){c=tone;p=position;w=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 c,p;varying vec2 w;uniform sampler2D uNoise;void main(){vec2 q=vec2(w.x*.0034+w.y*.37,p.y*.011+w.x*.0006);vec4 f=texture2D(uNoise,q),n=texture2D(uNoise,vec2(w.x*.011,p.y*.05)),t=texture2D(uNoise,vec2(w.x*.05,p.y*.16));float far=1.-w.y*.27;vec3 k=c*(1.+(f.a-.5)*.85*far);k=mix(k,k*vec3(1.22,1.10,.80),smoothstep(.5,.8,f.a)*far);k*=mix(1.,.55+.45*smoothstep(.02,.12,f.b),far);k*=mix(1.,.45+.5*t.g,smoothstep(.50,.62,n.r)*.8*far);gl_FragColor=vec4(k,1.);}'}));m.frustumCulled=false;m.name='ridges';root.add(m);
   const pt=[],size=[];for(const [a0,q,y,n] of [[172,112,-3.5,26],[205,108,-4.5,34],[148,114,-2.5,22],[238,184,3,20],[120,186,5,18]])for(let i=0;i<n;i++){const a=(a0+(r()+r()-1)*9)*PI/180;pt.push(Math.sin(a)*q,y+(r()+r()-1)*3,Math.cos(a)*q);size.push(.6+r()*r()*2.2)}
   for(const c of crest){pt.push(...c);size.push(5.5)}
   const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(pt,3));lg.setAttribute('size',new T.Float32BufferAttribute(size,1));
   const lm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:1}},vertexShader:'attribute float size;uniform float px;varying float a;void main(){a=min(1.,.35+size*.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.6+size*1.3)*px;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.4,.86,.42),a*smoothstep(.5,.05,d));}'});
   const lights=new T.Points(lg,lm);lights.frustumCulled=false;lights.name='far windows';root.add(lights);root.userData.px=lm.uniforms.px
  }
  return {root,hill,blocks:blocks.length}
 }
 window.CinemaLand={build,hill,LANE,RISE,HEAD,R}
})();
