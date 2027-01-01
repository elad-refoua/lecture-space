
(() => {
 'use strict';
 const K=window.JourneyKit,{T,V,chance,merge,canvasTexture,mix,color}=K,PI=Math.PI;
 const smooth=(a,b,x)=>{x=K.clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const LOOK={
  booth:{w:8.6,d:11,h:4.3,env:{
   sky:{zenith:'#141a2c',middle:'#3a3147',horizon:'#8d6a58',ground:'#2a1c14',glow:'#d99a66',glowDir:[.4,.04,-.9],glowSize:.4,stars:.5,bands:.4},
   fog:{color:'#3a261b',density:.012},sun:{dir:[.3,.9,.4],color:'#ffbe86',power:.25},fill:{dir:[-.3,.5,.8],color:'#ffc48f',power:.5},
   air:{sky:'#c79a72',ground:'#6b452c',power:1.15},land:{color:'#4a3626',path:'#c4aa86'},paper:.55,ibl:.3,exposure:1.08,bloom:.55,threshold:1.1,spot:{color:'#ffd9a8',power:7},grade:{contrast:1.04,saturation:.84,vignette:.26}},
   lamps:[[-2.6,2.9,-2.6,'#ffb878',15,9],[2.6,2.9,-2.6,'#ffb878',15,9]]},
  workshop:{w:13.5,d:12.5,h:3.3,env:{
   sky:{zenith:'#5f8fb8',middle:'#a9cbd8',horizon:'#f6e3bd',ground:'#9c8f78',glow:'#fff0c8',glowDir:[-.5,.3,-.75],glowSize:.5,stars:0,bands:.75},
   fog:{color:'#dccfb2',density:.0075},sun:{dir:[-.62,.62,-.28],color:'#ffeccb',power:3.1},fill:{dir:[.6,.4,.6],color:'#cfe0ee',power:.55},
   air:{sky:'#d3e2ea',ground:'#a3927a',power:1.25},land:{color:'#8c8a62',path:'#e2d0ac'},ibl:.5,exposure:.94,bloom:.3,threshold:1.35,spot:{power:0},grade:{vignette:.16}},lamps:[]},
  meeting:{w:12.5,d:11.5,h:3.7,env:{
   sky:{zenith:'#1b2442',middle:'#54486a',horizon:'#d98a5a',ground:'#2a1c16',glow:'#ff9d5e',glowDir:[.85,.08,-.5],glowSize:.45,stars:.3,bands:.6},
   fog:{color:'#6b4a3a',density:.009},sun:{dir:[.86,.36,-.3],color:'#ffa968',power:1.5},fill:{dir:[-.4,.5,.7],color:'#ffd2a6',power:.42},
   air:{sky:'#cda98e',ground:'#7a4f38',power:1.05},land:{color:'#5a4a38',path:'#cfa67a'},ibl:.32,exposure:1.02,bloom:.5,threshold:1.15,spot:{color:'#ffd2a0',power:4},grade:{saturation:.9,vignette:.22}},
   lamps:[[-3.1,1.72,-2.9,'#ffb468',17,9],[3.3,2.5,1.6,'#ffb673',7,9]]},
  library:{w:10.6,d:14.5,h:5.6,env:{
   sky:{zenith:'#101b2c',middle:'#2c3a52',horizon:'#a07a52',ground:'#1c140e',glow:'#ffbe72',glowDir:[0,.12,-1],glowSize:.5,stars:.4,bands:.3},
   fog:{color:'#4a3420',density:.011},sun:{dir:[.1,.5,-.86],color:'#ffd29a',power:1.1},fill:{dir:[-.4,.5,.6],color:'#ffcf9a',power:.4},
   air:{sky:'#b08a62',ground:'#5e3f28',power:.95},land:{color:'#3e372c',path:'#c2a67c'},ibl:.28,exposure:1.1,bloom:.55,threshold:1.1,spot:{color:'#ffd9a8',power:6},grade:{saturation:.88,vignette:.24}},
   lamps:[[0,3.35,.6,'#ffc67e',20,11],[0,3.35,-4.2,'#ffc67e',20,11]]},
  practice:{w:13,d:11,h:3.5,env:{
   sky:{zenith:'#4a7fb0',middle:'#a5cbe0',horizon:'#ffe6c4',ground:'#b0a48e',glow:'#ffe8b4',glowDir:[-.62,.3,-.7],glowSize:.5,stars:0,bands:.85},
   fog:{color:'#e8dac0',density:.006},sun:{dir:[-.62,.5,-.42],color:'#ffe6bd',power:3.2},fill:{dir:[.6,.5,.5],color:'#d6e4f2',power:.45},
   air:{sky:'#fff6e8',ground:'#f2e2c8',power:2.3},land:{color:'#a3a878',path:'#ead7b2'},ibl:.55,exposure:1.2,bloom:.28,threshold:1.4,spot:{power:0},grade:{vignette:.14}},lamps:[]}
 };
 const once=make=>{let v;return ()=>v||=make()};
 const boards=once(()=>canvasTexture(1024,1024,(c,w)=>{const r=chance(4);for(let x=0;x<8;x++){let y=-r()*400;while(y<w){const l=300+r()*420,s=188+r()*58;c.fillStyle=`rgb(${s},${s-5},${s-12})`;c.fillRect(x*128+1.5,y+1.5,125,l-3);c.save();c.beginPath();c.rect(x*128+1.5,y+1.5,125,l-3);c.clip();
   for(let k=0;k<17;k++){c.strokeStyle=`rgba(60,38,20,${.04+r()*.12})`;c.lineWidth=.7+r()*1.6;const a=x*128+r()*128;c.beginPath();c.moveTo(a,y);c.bezierCurveTo(a+r()*16-8,y+l*.3,a+r()*16-8,y+l*.6,a+r()*10-5,y+l);c.stroke()}c.restore();y+=l}}},{repeat:true}));
 const flags=once(()=>canvasTexture(1024,1024,(c,w)=>{const r=chance(8);c.fillStyle='#8d8578';c.fillRect(0,0,w,w);for(let y=0;y<6;y++)for(let x=0;x<4;x++){const s=196+r()*46,o=(y%2)*128;for(const k of [-1024,0]){c.fillStyle=`rgb(${s},${s-6},${s-16})`;c.beginPath();c.roundRect(x*256+o+4+k,y*170.67+4,248,162.67,9);c.fill()}}
   for(let k=0;k<5200;k++){const s=r()<.5?70:245;c.fillStyle=`rgba(${s},${s-8},${s-20},${.03+r()*.05})`;c.beginPath();c.arc(r()*w,r()*w,1+r()*r()*13,0,7);c.fill()}},{repeat:true}));
 const plaster=once(()=>canvasTexture(512,512,(c,w)=>{const r=chance(12);c.fillStyle='#ececec';c.fillRect(0,0,w,w);for(let k=0;k<1500;k++){const s=r()<.5?200:255;c.fillStyle=`rgba(${s},${s},${s},.034)`;c.beginPath();c.ellipse(r()*w,r()*w,8+r()*50,4+r()*20,r()*3,0,7);c.fill()}},{repeat:true}));
 function pad(w,h,d,r=.06,n=4){
  const g=new T.BoxGeometry(w,h,d,n,n,n),p=g.attributes.position,q=g.attributes.normal,a=V(),b=V();r=Math.min(r,w/2,h/2,d/2);
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);b.set(K.clamp(a.x,-w/2+r,w/2-r),K.clamp(a.y,-h/2+r,h/2-r),K.clamp(a.z,-d/2+r,d/2-r));a.sub(b);if(a.lengthSq()<1e-9)a.fromBufferAttribute(q,i);a.normalize();q.setXYZ(i,a.x,a.y,a.z);p.setXYZ(i,b.x+a.x*r,b.y+a.y*r,b.z+a.z*r)}
  return g
 }
 const cyl=(r0,r1,h,n=20)=>new T.CylinderGeometry(r0,r1,h,n);
 const glow=(c,k)=>new T.MeshBasicMaterial({color:color(c).multiplyScalar(k)});
 function create(ctx,{kind}){
  const L=LOOK[kind],{w:W,d:D,h:H}=L,root=new T.Group(),r=chance(kind.length*131+7),X=W/2,Z=D/2,parts=[],metal=[],lights=[];
  const add=(geo,at,c,turn,scale)=>parts.push({geo,at,color:c,turn,scale});
  const box=(w,h,d,x,y,z,c,turn)=>add(new T.BoxGeometry(w,h,d),[x,y,z],c,turn);
  const shadeOf=c=>{const v=color(c),k=.88+r()*.24;return v.multiplyScalar(k)};
  function sheet(w,h,at,turn,material,openings=[],{scale=.33,edge=1,peak=0}={}){
   const cut=(n,list)=>{const s=new Set([0,n]);for(let i=1;i<n/.45;i++)s.add(Math.min(n,i*.45));for(const v of list)if(v>0&&v<n)s.add(v);return [...s].sort((a,b)=>a-b)};
   const xs=cut(w,openings.flatMap(o=>[o[0],o[2]])),ys=cut(h,openings.flatMap(o=>[o[1],o[3]])),pos=[],nor=[],uv=[],col=[],idx=[];
   const soft=d=>.66+.34*smooth(0,1.15,d);
   for(const y of ys)for(const x of xs){pos.push(x-w/2,y,0);nor.push(0,0,1);uv.push(x*scale,y*scale);
    let near=1;for(const o of openings){const dx=Math.max(o[0]-x,0,x-o[2]),dy=Math.max(o[1]-y,0,y-o[3]);near=Math.min(near,Math.hypot(dx,dy))}
    const a=edge?soft(y)*soft(h-y)*soft(x)*soft(w-x)*(1+.12*(1-smooth(0,.7,near))*(openings.length?1:0)):1;col.push(a,a,a)}
   const n=xs.length;for(let j=0;j<ys.length-1;j++)for(let i=0;i<n-1;i++){const mx=(xs[i]+xs[i+1])/2,my=(ys[j]+ys[j+1])/2;if(openings.some(o=>mx>o[0]&&mx<o[2]&&my>o[1]&&my<o[3]))continue;const q=j*n+i;idx.push(q,q+1,q+n,q+n,q+1,q+n+1)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
   const m=new T.Mesh(g,material);m.position.set(...at);m.rotation.set(...turn);m.castShadow=m.receiveShadow=true;root.add(m);return m
  }
  const wallOf=(c,map=plaster())=>new T.MeshLambertMaterial({color:c,map,vertexColors:true});
  const floorOf=(c,map,rough)=>new T.MeshStandardMaterial({color:c,map,vertexColors:true,roughness:rough});
  const floor=(m,scale)=>sheet(W+.6,D+3,[0,0,Z+2.2],[-PI/2,0,0],m,[],{scale});
  const ceiling=m=>sheet(W,D,[0,H,-Z],[PI/2,0,0],m);
  const back=(m,o)=>sheet(W,H,[0,0,-Z],[0,0,0],m,o),left=(m,o)=>sheet(D,H,[-X,0,0],[0,PI/2,0],m,o),right=(m,o)=>sheet(D,H,[X,0,0],[0,-PI/2,0],m,o);
  const front=(m,h=2.9,w=2.5)=>{sheet(W,H,[0,0,Z],[0,PI,0],m,[[X-w/2,0,X+w/2,h]]);
   const g=new T.PlaneGeometry(w,h,1,1),dusk=new T.Mesh(g,new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){vec3 c=mix(vec3(.62,.30,.16),vec3(.07,.10,.24),smoothstep(.05,.9,u.y));gl_FragColor=vec4(c,1.);}'}));dusk.position.set(0,h/2,Z+.05);dusk.rotation.y=PI;root.add(dusk)};
  const window_=(at,turn,w,h,nx,ny,c,t=.05)=>{const m=new T.Matrix4().makeRotationY(turn).setPosition(...at),bar=(x,y,a,b,d=.09)=>{const p=V(x,y,0).applyMatrix4(m);box(a,b,d,p.x,p.y,p.z,c,[0,turn,0])};
   for(let i=0;i<=nx;i++)bar((i/nx-.5)*w,h/2,i%nx?t*.7:t*1.7,h);for(let j=0;j<=ny;j++)bar(0,j/ny*h,w+t*1.7,j%ny?t*.7:t*1.7);bar(0,-.05,w+.24,.06,.34)};
  const armchair=(x,z,yaw,c)=>{const m=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z),put=(g,px,py,pz,tx=0)=>{const p=V(px,py,pz).applyMatrix4(m);const e=new T.Euler().setFromRotationMatrix(m.clone().multiply(new T.Matrix4().makeRotationX(tx)));add(g,p.toArray(),c,[e.x,e.y,e.z])};
   put(pad(.66,.2,.66,.09),0,.42,.02);put(pad(.8,.22,.72,.08),0,.27,0);put(pad(.78,.74,.2,.1),0,.74,-.33,-.17);for(const s of [-1,1]){put(pad(.17,.4,.74,.08),s*.43,.44,.02);for(const q of [-1,1]){const p=V(s*.34,.08,q*.28).applyMatrix4(m);add(cyl(.02,.014,.17,8),p.toArray(),'#3a2417')}}};
  const lamp=(x,z,h=1.65)=>{add(cyl(.15,.17,.03),[x,.015,z],'#2c241d');add(cyl(.012,.012,h,8),[x,h/2,z],'#8d6a3a');lights.push({geo:new T.CylinderGeometry(.15,.24,.28,28,1,true),at:[x,h+.05,z],color:'#ffc583'})};
  const cypress=(x,z,h)=>{const n=16,g=new T.LatheGeometry(Array.from({length:n+1},(_,i)=>{const t=i/n;return new T.Vector2(t<.04?.025:.115*Math.pow(Math.sin(PI*Math.pow(K.clamp((t-.03)/.97),.52)),.8)+.001,t-.02)}),11),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const a=i/(n+1)|0,q=1+.16*Math.sin((a%11)*4.3+(i%(n+1))*2.7)+.08*Math.sin(i%(n+1)*5.1);p.setXYZ(i,p.getX(i)*q,p.getY(i)+.012*Math.sin((a%11)*3.7+i),p.getZ(i)*q)}g.computeVertexNormals();
   add(cyl(.09,.14,h*.09,7),[x,h*.04,z],'#4a3a2a');add(cyl(1.25,1.25,.02,20),[x,.004,z],'#6f7048');add(g,[x,h*.03,z],shadeOf('#4a5a3a'),[0,r()*6,0],h)};
  const outside=(list)=>{for(const [x,z,h] of list)cypress(x,z,h)};
  const pot=(x,z,s=1)=>{add(cyl(.2*s,.14*s,.34*s),[x,.17*s,z],'#b4714a');for(let i=0;i<46;i++){const a=r()*6.28,q=.1+r()*.9,l=(.35+r()*.5)*s,t=.25+r()*.85;add(new T.ConeGeometry(.03*s,l,4),[x+Math.sin(a)*Math.sin(t)*l*.55*q,.34*s+Math.cos(t)*l*.55+.1*s*r(),z+Math.cos(a)*Math.sin(t)*l*.55*q],shadeOf('#5f7546'),[t*Math.cos(a),0,-t*Math.sin(a)],[1,1,.35])}};
  const spots={a:{at:[3.05,0,-.95],yaw:-.72},b:{at:[0,0,-Z+2.35],yaw:0},c:{at:[-3.05,0,-.95],yaw:.72},desk:{at:[.1,0,-1.55],yaw:0}};
  if(kind==='booth'){
   const prof=(hw,h,q)=>{const p=[[hw,0],[hw,h-q]];for(let i=1;i<=10;i++){const a=i/10*PI/2;p.push([hw-q+Math.cos(a)*q,h-q+Math.sin(a)*q])}return [...p,...p.slice(0,-1).reverse().map(([x,y])=>[-x,y])]};
   const shell=prof(X,H,2.6),pos=[],idx=[];for(const z of [Z,-Z])for(const [x,y] of shell)pos.push(x,y,z);for(let i=0,n=shell.length;i<n-1;i++)idx.push(i,i+n,i+1,i+1,i+n,i+n+1);
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:'#4a2c1a',side:T.DoubleSide}));m.receiveShadow=true;root.add(m);
   const ribs=19,strip=[];for(let k=0;k<ribs;k++){const z=Z-.25-k*(D-.5)/(ribs-1),deep=.24+.08*Math.sin(k*.9),p=prof(X-.02,H-.02,2.6),c=shadeOf(k%2?'#a8713f':'#7d4c2a');
    for(let i=0;i<p.length-1;i++){const [x,y]=p[i],[u,v]=p[i+1],l=Math.hypot(u-x,v-y),nx=(v-y)/l,ny=-(u-x)/l,cx=(x+u)/2-nx*deep/2,cy=(y+v)/2-ny*deep/2;if(l<.01)continue;add(new T.BoxGeometry(deep,l+.03,.17),[cx,cy,z],c,[0,0,Math.atan2(v-y,u-x)-PI/2])}
    if(k%3===1)for(const s of [-1,1])strip.push({geo:new T.BoxGeometry(.03,2.1,.05),at:[s*(X-.07),1.1,z-.17],color:'#ffb066'})}
   root.add(Object.assign(merge(strip,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.1,2.1,2.1)})),{castShadow:false}));
   for(let i=0;i<41;i++){const x=(i/40-.5)*(W-.5),top=Math.min(H-.1,H-2.6+Math.sqrt(Math.max(0,2.6**2-Math.max(0,Math.abs(x)-(X-2.6))**2)));box(.105,top,.1+.12*Math.abs(Math.sin(i*.5)),x,top/2,-Z+.14,shadeOf('#8f5c34'))}
   box(W,H,.05,0,H/2,-Z+.02,'#2f1c11');floor(floorOf('#a5744a',boards(),.5),.3);front(wallOf('#5b3a24',boards()),2.95,2.44);
   add(cyl(2.35,2.35,.015,56),[0,.012,-1.2],'#6d2f24');add(cyl(2.15,2.15,.017,56),[0,.013,-1.2],'#8c4230')
  }
  if(kind==='workshop'){
   const iron='#2b2f33',R=5.5,b=(x0,y0,z0,x1,y1,z1,t)=>{const p=V(x0,y0,z0),q=V(x1,y1,z1),d=q.clone().sub(p),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));metal.push({geo:new T.BoxGeometry(t,d.length(),t),at:p.add(q).multiplyScalar(.5).toArray(),turn:[e.x,e.y,e.z],color:iron})};
   const nz=7,nx=8;for(let i=0;i<=nz;i++){const z=Z-i/nz*D,t=i%nz?.05:.09;for(const s of [-1,1]){b(s*X,.5,z,s*X,H,z,t);b(s*X,H,z,0,R,z,t)}}
   for(const s of [-1,1]){for(const y of [1.45,2.4])b(s*X,y,Z,s*X,y,-Z,.03);b(s*X,H,Z,s*X,H,-Z,.09);for(const k of [.33,.66])b(s*X*(1-k),mix(H,R,k),Z,s*X*(1-k),mix(H,R,k),-Z,.04)}b(0,R,Z,0,R,-Z,.1);
   for(let i=0;i<=nx;i++){const x=(i/nx-.5)*W;b(x,.5,-Z,x,mix(R,H,Math.abs(x)/X),-Z,i%nx?.045:.09);if(Math.abs(x)>1.4)b(x,.5,Z,x,mix(R,H,Math.abs(x)/X),Z,.045)}for(const y of [1.45,2.4,H])b(-X,y,-Z,X,y,-Z,y===H?.07:.03);
   const glass=new T.MeshBasicMaterial({color:'#dff0f6',transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide}),pane=(pts)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,2,0,2,3]);const m=new T.Mesh(g,glass);m.renderOrder=4;root.add(m)};
   for(const s of [-1,1]){pane([[s*X,.5,Z],[s*X,.5,-Z],[s*X,H,-Z],[s*X,H,Z]]);pane([[s*X,H,Z],[s*X,H,-Z],[0,R,-Z],[0,R,Z]])}
   for(const s of [-1,1])add(pad(.34,.62,D,.04,3),[s*X,.2,0],'#cdbb98');add(pad(W,.62,.34,.04,3),[0,.2,-Z],'#cdbb98');
   floor(floorOf('#c9b998',flags(),.75),.28);
   const bench=(x,z,l,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];const put=(g,u,y,v,k,t)=>{const [a,b1]=at(u,v);add(g,[a,y,b1],k,[0,yaw+(t||0),0])};
    put(pad(l,.08,.8,.02,2),0,.88,0,'#b07b48');put(new T.BoxGeometry(l-.3,.05,.6),0,.32,0,'#96653a');for(const u of [-1,1])for(const v of [-1,1])put(new T.BoxGeometry(.09,.85,.09),u*(l/2-.16),.43,v*.3,'#8a5a32');
    for(let i=0;i<7;i++){const u=-l*.42+i*l*.14,h=.14+r()*.26;put(cyl(.05+r()*.05,.05+r()*.05,h),u,.92+h/2,(r()-.5)*.35,['#9cc3c4','#d8b26a','#c98a5a','#dfe6e2'][i%4])}
    put(pad(.42,.05,.3,.02,2),l*.22,.945,.12,'#7c3b2e',.3);put(pad(.36,.045,.26,.02,2),l*.215,.99,.11,'#d9c7a0',.1)};
   bench(-4.9,-1.4,3.6,PI/2);bench(5,-3.1,2.6,-PI/2);pot(-5.7,-5,1.35);pot(5.6,-5.2,1.1);pot(-5.8,2.9,1.1);pot(5.7,1.6,1.5);pot(1.95,-5.55,.8);
   outside([[-10,-9,8],[-11.6,-7,6.4],[9.5,-11,8.6],[11,-9.4,7],[-13,3,8],[13.5,1,7.4],[2.5,-15,9],[4,-16,7.5],[-4,-17,8]])
  }
  if(kind==='meeting'){
   const m=wallOf('#d9b594');floor(floorOf('#a06a44',boards(),.55),.27);ceiling(wallOf('#e2c6a6'));front(m,3.5,2.6);left(m);
   right(m,[[D/2-1.7,.85,D/2+1.7,2.75]]);window_([X-.02,.85,0],-PI/2,3.4,1.9,4,2,'#5a3822');
   back(m);for(let i=0;i<7;i++)box(.2,.22,D,-X+W*(i+.5)/7,H-.11,0,shadeOf('#6b452b'));
   for(const x of [-3.9,3.9]){
    for(let i=0;i<13;i++){const a=(i+.5)/13*PI;add(pad(.3,.24,.2,.03,2),[x+Math.cos(a)*1.02,2.02+Math.sin(a)*1.02,-Z+.08],shadeOf('#cdb48e'),[0,0,a])}
    for(const s of [-1,1])for(let j=0;j<5;j++)add(pad(.26,.385,.2,.03,2),[x+s*1.02,.2+j*.395,-Z+.08],shadeOf('#cdb48e'));add(new T.CircleGeometry(.92,28,0,PI),[x,2.02,-Z+.02],'#a9744e');add(new T.PlaneGeometry(1.84,2.02),[x,1.01,-Z+.02],'#a9744e')}
   add(cyl(1.75,1.75,.016,56),[-2.6,.012,-2.45],'#7a2f22');add(cyl(1.5,1.5,.019,56),[-2.6,.013,-2.45],'#a45a3a');add(cyl(1.42,1.42,.021,56),[-2.6,.014,-2.45],'#8b3d2b');
   armchair(-3.55,-2.35,1.15,'#8d4a2c');armchair(-1.7,-3.15,-.75,'#3f5a55');lamp(-3.05,-3.7);
   add(cyl(.3,.3,.035,32),[-2.6,.52,-2.3],'#7a5030');add(cyl(.03,.03,.5,10),[-2.6,.26,-2.3],'#5a3822');add(cyl(.17,.2,.03),[-2.6,.015,-2.3],'#5a3822');for(const s of [-1,1])add(cyl(.042,.032,.075),[-2.6+s*.12,.575,-2.3+s*.05],'#efe4d0');
   box(1.9,.5,.42,4.1,.25,3.4,'#6b452b');add(pad(1.86,.13,.42,.05),[4.1,.56,3.4],'#c9a47a');outside([[12,-4,8],[14,-1.4,7],[13,3.5,8.6],[17,1,9]])
  }
  if(kind==='library'){
   const dark='#5d3c26',m=wallOf('#7a5236');floor(floorOf('#8d5c3a',boards(),.45),.27);ceiling(wallOf('#8a6446'));front(m,4.2,1.9);
   const gap=[X-1.05,.0,X+1.05,4.7];back(m,[[X-1.05,1.1,X+1.05,4.7]]);window_([0,1.1,-Z+.02],0,2.1,3.6,3,5,'#4a2e1c');left(m);right(m);
   const books=[],tones=['#7c3b2e','#b98d4f','#33505c','#8c7a5c','#d9c7a0','#4d5a3f','#5b3547','#a8583a','#2f3d4d'];
   const shelf=(x,z,l,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),P=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c],bay=1.32,n=Math.round(l/bay);
    for(let i=0;i<=n;i++)add(new T.BoxGeometry(.07,H-.35,.4),P(-l/2+i*l/n,(H-.35)/2,.2),dark,[0,yaw,0]);for(let j=0;j<=11;j++)add(new T.BoxGeometry(l,.045,.38),P(0,.1+j*.455,.2),dark,[0,yaw,0]);add(new T.BoxGeometry(l+.1,.2,.46),P(0,H-.3,.22),'#4a2e1c',[0,yaw,0]);
    for(let j=0;j<11;j++)for(let i=0;i<n;i++){let u=-l/2+i*l/n+.06;const end=u+l/n-.12;while(u<end-.05){const w=.03+r()*.045,h=.25+r()*.13;if(r()<.05){u+=.1+r()*.2;continue}books.push([...P(u+w/2,.125+j*.455+h/2,.21+r()*.03),w*.94,h,.22+r()*.05,yaw,r()<.06?.14:0,tones[r()*9|0]]);u+=w}}};
   shelf(-X+.02,-.2,D-1.2,PI/2);shelf(X-.02,-.2,D-1.2,-PI/2);for(const s of [-1,1])shelf(s*(X+1.25)/2,-Z+.02,X-1.55,0);
   const one=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),books.length),o=new T.Object3D();books.forEach(([x,y,z,w,h,d,yaw,tilt,c],i)=>{o.position.set(x,y,z);o.rotation.set(0,yaw,tilt,'YXZ');o.scale.set(w,h,d);o.updateMatrix();one.setMatrixAt(i,o.matrix);one.setColorAt(i,shadeOf(c))});one.frustumCulled=false;one.receiveShadow=true;root.add(one);
   for(const z of [.6,-4.2]){add(cyl(.008,.008,H-3.6,6),[0,(H+3.6)/2,z],'#33261b');add(cyl(.05,.26,.16,28),[0,3.62,z],'#2f4a42');lights.push({geo:new T.SphereGeometry(.12,20,14),at:[0,3.5,z],color:'#ffd394'})}
   add(new T.BoxGeometry(1.7,.02,6.2),[0,.012,.2],'#6d2f24');add(new T.BoxGeometry(1.45,.022,5.95),[0,.013,.2],'#8a4030');
   {
    const x=X-.95,z=2.4;for(const s of [-1,1])add(new T.BoxGeometry(.05,3.9,.07),[x+.18,1.9,z+s*.24],'#9a6a3e',[0,0,-.2]);for(let i=0;i<9;i++)add(cyl(.016,.016,.48,8),[x-.17+.085*(i+.7),.35+i*.42,z],'#b98350',[PI/2,0,0])}
   spots.a={at:[1.35,0,-1.2],yaw:-.62};spots.b={at:[0,0,-Z+2.7],yaw:0};spots.c={at:[-1.35,0,-1.2],yaw:.62}
  }
  if(kind==='practice'){
   const m=wallOf('#f3ece0');floor(floorOf('#c9a47a',boards(),.5),.27);ceiling(wallOf('#f7f1e6'));front(m,2.7,2.3);right(m);
   left(m,[[1.2,.8,4.6,2.85],[6.2,.8,9.6,2.85]]);for(const z of [Z-2.9,Z-7.9])window_([-X+.02,.8,z],PI/2,3.4,2.05,3,2,'#e9dfcd');
   back(m,[[1.1,.8,4.1,2.85]]);window_([-X+2.6,.8,-Z+.02],0,3,2.05,3,2,'#e9dfcd');
   const linen=new T.MeshLambertMaterial({color:'#f4e9d6',side:T.DoubleSide});for(const [x,z,yaw] of [[-X+.16,Z-.95,PI/2],[-X+.16,Z-4.9,PI/2],[-X+.16,Z-9.9,PI/2],[-X+.85,-Z+.16,0],[-X+4.4,-Z+.16,0]]){const g=new T.PlaneGeometry(.78,2.75,30,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*34)*.045);g.computeVertexNormals();const c=new T.Mesh(g,linen);c.position.set(x,1.45,z);c.rotation.y=yaw;c.castShadow=c.receiveShadow=true;root.add(c)}
   add(pad(1.9,.06,.85,.02,2),[4.1,.74,-3.6],'#b98a5e',[0,-.5,0]);for(const [u,v] of [[-.8,-.32],[.8,-.32],[.8,.32],[-.8,.32]]){const c=Math.cos(-.5),s=Math.sin(-.5);add(cyl(.026,.018,.72,10),[4.1+u*c+v*s,.36,-3.6-u*s+v*c],'#8d633e')}
   add(pad(.5,.02,.34,.008,2),[3.95,.785,-3.5],'#efe9dd',[0,-.35,0]);add(pad(.3,.035,.22,.01,2),[4.6,.79,-3.95],'#7f9a8c',[0,-.2,0]);add(cyl(.042,.034,.09),[4.5,.815,-3.4],'#c96f4a');
   armchair(3.05,-2.45,2.5,'#8fa79a');armchair(5.35,-2.75,-2.2,'#c98f63');for(let j=0;j<4;j++)box(2.3,.045,.3,4.6,1.36+j*.42,-Z+.17,'#c49a6c');for(let j=0;j<4;j++)for(let i=0;i<13;i++)if(r()>.22)add(new T.BoxGeometry(.05+r()*.05,.2+r()*.13,.2),[3.6+i*.165,1.5+j*.42,-Z+.16],shadeOf(['#c96f4a','#7f9a8c','#e2cfa8','#5d7f8c','#d9a75a'][r()*5|0]));
   pot(-5.6,-4.6,1.3);pot(5.8,3.6,1.2);add(cyl(1.6,1.6,.016,56),[4,.012,-2.9],'#d8c3a0');outside([[-13,-3,8],[-15,1,7.2],[-13.5,4,8.6],[-6,-13,8],[-3.5,-14.5,9],[-8.5,-12,6.8]])
  }
  if(lights.length)root.add(Object.assign(merge(lights,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:new T.Color(2.2,2,1.7)})),{castShadow:false}));
  if(metal.length)root.add(merge(metal,new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.3})));
  root.add(merge(parts,new T.MeshStandardMaterial({vertexColors:true,roughness:.74,side:kind==='meeting'?T.DoubleSide:T.FrontSide})));
  const STANDS={rings:'a',counter:'b',doors:'c',clock:'a',chairs:'a',map:'b',stairs:'c',care:'a',label:'b',valley:'c',books:'a',window:'b',lamps:'c',seat:'a',catalogue:'b',shelf:'c',desks:'a',trays:'b',crossing:'c',path:'a',table:'b',live:'c'};
  const stations={};for(const name of ctx.stations){const s=spots[name]||spots[STANDS[name]]||spots.b;stations[name]={...s,sheet:{at:[.2,1.68,-.55],yaw:0,width:3.2},object:[-1.8,0,-.05],objectYaw:.25,shots:{wide:{eye:[-.4,1.75,Math.min(5.2,Z+1-s.at[2])],aim:[-.1,1.5,-.6],fov:50}}}}
  const reach=Math.max(W,D)*.6;
  return {root,stations,door:[0,1.7,Z],gate:{eye:[0,1.72,Z-.35],aim:[0,1.6,-Z*.4],fov:58},
   env:{...L.env,shadow:{at:[0,0,0],r:reach},lamps:L.lamps.map(([x,y,z,c,power,far])=>({at:[x,y,z],color:c,power,reach:far}))},
   update(){}}
 }
 window.JourneyWorlds=window.JourneyWorlds||{};window.JourneyWorlds.room={create};
 window.JourneyRooms=Object.fromEntries(Object.keys(LOOK).map(kind=>[kind,{status:'room',src:[],make:'room',options:{kind},place:{distance:16.25,radius:LOOK[kind].d/2}}]))
})();
