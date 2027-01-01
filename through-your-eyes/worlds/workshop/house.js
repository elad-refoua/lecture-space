
(() => {
 'use strict';
 const W=window.JourneyWorkshop=window.JourneyWorkshop||{};
 const X=6.75,Z=6.25,H=3.3,R=5.5;
 W.size={X,Z,H,R};
 W.house=(C,root)=>{
  const {T,V,PI,chance,mats,batch,board,turned,rod,between,glass}=C,r=chance(41);
  const iron='#74827b',ironB=batch(mats.iron,{seed:2}),fineB=batch(mats.iron,{seed:7,cast:false}),wall=batch(mats.stone,{seed:3,uv:.5}),lime=batch(mats.plaster,{seed:4,uv:.4}),oak=batch(mats.oak,{seed:5}),brass=batch(mats.brass,{seed:6});
  const fine=(p,q,t,t2=t)=>between(fineB,l=>new T.BoxGeometry(t,l,t2),p,q,{color:iron,tone:.08});
  const roof=(x)=>R-(R-H)*Math.abs(x)/X,bar=(p,q,t,t2=t)=>between(ironB,l=>new T.BoxGeometry(t,l,t2),p,q,{color:iron,tone:.08});
  const bays=7,small=21,zAt=(i,n)=>Z-i/n*2*Z;
  const solidE=z=>Math.abs(z)<3.12;
  for(let i=0;i<=bays;i++){const z=zAt(i,bays);for(const s of [-1,1]){bar([s*X,.5,z],[s*X,H,z],.075,.1);bar([s*X,H,z],[0,R,z],.06,.1);
    const n=9,cx=s*(X-1.05),cy=H-.72;for(let k=0;k<n;k++){const a=k/n*PI*.5,b=(k+1)/n*PI*.5,P=t=>[cx+s*Math.cos(t)*1.03,cy+Math.sin(t)*1.0,z];bar(P(a),P(b),.028,.045)}
    ironB.add(new T.TorusGeometry(.105,.014,6,18),{at:[s*(X-.2),H-.13,z],color:iron})}}
  for(let i=0;i<=small;i++){if(i%3===0)continue;const z=zAt(i,small);for(const s of [-1,1]){if(!(s>0&&solidE(z)))fine([s*X,.5,z],[s*X,H,z],.02,.04);fine([s*X,H,z],[0,R,z],.02,.045)}}
  for(const s of [-1,1]){bar([s*X,H,Z],[s*X,H,-Z],.09,.1);ironB.add(new T.CylinderGeometry(.075,.075,2*Z+.5,10,1,false,0,PI*2),{at:[s*(X+.11),H-.02,0],turn:[PI/2,0,0],color:'#87938c'});
   for(const y of [1.45,2.4])for(const [a,b] of s>0?[[Z,3.12],[-3.12,-Z]]:[[Z,-Z]])bar([s*X,y,a],[s*X,y,b],.03);for(const k of [.34,.67])bar([s*X*(1-k),H+(R-H)*k,Z],[s*X*(1-k),H+(R-H)*k,-Z],.045)}
  bar([0,R,Z+.1],[0,R,-Z-.1],.09,.12);for(let i=0;i<=26;i++){const z=Z-i/26*2*Z;ironB.add(new T.ConeGeometry(.022,.17,6),{at:[0,R+.14,z],color:iron})}ironB.add(new T.BoxGeometry(.02,.02,2*Z),{at:[0,R+.09,0],color:iron});
  const doorL=-2.05,doorR=-1.15;
  for(const z of [Z,-Z]){const n=20;for(let i=0;i<=n;i++){const x=(i/n-.5)*2*X,big=i%5===0;let y0=z>0?(x<-1.2?H:Math.abs(x)<1.3?3.3:.5):(x>doorL-.05&&x<doorR+.05?2.12:.5);(big?bar:fine)([x,y0,z],[x,roof(x),z],big?.06:.02,big?.09:.04)}
   for(const y of [1.45,2.4])for(const [a,b] of z>0?[[1.25,X]]:[[-X,doorL],[doorR,X]])bar([a,y,z],[b,y,z],.03);bar([-X,H,z],[X,H,z],.075,.09);for(const y of [4.1,4.8]){const x=X*(R-y)/(R-H);bar([-x,y,z],[x,y,z],.03)}
   for(const s of [-1,1])bar([s*X,H,z],[0,R,z],.075,.11)}
  bar([doorL,0,-Z],[doorL,2.4,-Z],.055,.08);bar([doorR,0,-Z],[doorR,2.4,-Z],.055,.08);bar([doorL,2.12,-Z],[doorR,2.12,-Z],.05,.08);
  {const x0=doorL+.045,x1=doorR-.045,z=-Z+.01;for(const x of [x0,x1,(x0+x1)/2])bar([x,.05,z],[x,2.08,z],x===(x0+x1)/2?.022:.05,.04);for(const y of [.07,.62,1.1,1.58,2.06])bar([x0,y,z],[x1,y,z],y<.1||y===.62||y>2?.05:.022,.04);brass.add(new T.SphereGeometry(.028,12,8),{at:[x1-.03,1.02,z+.055],color:'#a57a3a'})}
  const panes=[],quad=(a,b,c,d,w,h)=>panes.push({p:[a,b,c,d],w,h});
  const L=2*Z,slope=Math.hypot(X,R-H);
  quad([-X,.5,Z],[-X,.5,-Z],[-X,H,-Z],[-X,H,Z],L,2.8);quad([X,.5,3.12],[X,.5,Z],[X,H,Z],[X,H,3.12],3.13,2.8);quad([X,.5,-Z],[X,.5,-3.12],[X,H,-3.12],[X,H,-Z],3.13,2.8);
  quad([-X,H,Z],[-X,H,-Z],[0,R,-Z],[0,R,Z],L,slope);quad([X,H,-Z],[X,H,Z],[0,R,Z],[0,R,-Z],L,slope);
  quad([1.25,.5,Z],[X,.5,Z],[X,H,Z],[1.25,H,Z],5.5,2.8);quad([-X,.5,-Z],[doorL,.5,-Z],[doorL,H,-Z],[-X,H,-Z],4.7,2.8);quad([doorR,.5,-Z],[X,.5,-Z],[X,H,-Z],[doorR,H,-Z],7.9,2.8);quad([doorL,.05,-Z],[doorR,.05,-Z],[doorR,2.1,-Z],[doorL,2.1,-Z],.9,2);
  const gm=glass({bar:[2*Z/small,.98]}),pos=[],uv=[],idx=[];panes.forEach(({p,w,h},i)=>{pos.push(...p.flat());uv.push(0,0,w,0,w,h,0,h);idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
  for(const z of [Z,-Z]){const n=pos.length/3;pos.push(-X,H,z,X,H,z,0,R,z);uv.push(0,0,2*X,0,X,R-H);idx.push(n,n+1,n+2)}
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();const panel=new T.Mesh(gg,gm);panel.renderOrder=4;panel.name='glass';root.add(panel);
  const course=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/.74)),a=Math.atan2(-(z1-z0),x1-x0),P=(t)=>[x0+(x1-x0)*t,z0+(z1-z0)*t];
   for(let row=0;row<2;row++){const m=n+(row?1:0);for(let i=0;i<m;i++){const s=row?Math.max(0,(i-.5)/n):i/n,e=row?Math.min(1,(i+.5)/n):(i+1)/n,[x,z]=P((s+e)/2);wall.add(board((e-s)*l-.008,.205,.3,.014,1.08),{at:[x,.105+row*.21,z],turn:[0,a,0],color:'#e6dac0',tone:.17})}}
   const k=Math.max(1,Math.round(l/1.3));for(let i=0;i<k;i++){const [x,z]=P((i+.5)/k);wall.add(board(l/k-.006,.085,.4,.03,1.1),{at:[x,.462,z],turn:[0,a,0],color:'#efe6d0',tone:.1})}};
  course(-X,Z-.2,-X,-Z+.2);course(X,Z-.2,X,3.12);course(X,-3.12,X,-Z+.2);course(1.4,Z,X,Z);course(-X,-Z,doorL-.03,-Z);course(doorR+.03,-Z,X,-Z);
  const slab=(w,h,holes,deep)=>{const s=new T.Shape([[0,0],[w,0],[w,h],[0,h]].map(p=>new T.Vector2(...p)));for(const [a,b,c,d] of holes)s.holes.push(new T.Path([[a,b],[a,d],[c,d],[c,b]].map(p=>new T.Vector2(...p))));return new T.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false})};
  const hatch={x:-4.15,y:1.35,w:.5,h:.36},frost={x:-2.8,w:.95,h:2.1};
  const fw=X-1.3+.12,u=x=>-1.3-x;lime.add(slab(fw,H,[[u(hatch.x)-hatch.w/2,hatch.y-hatch.h/2,u(hatch.x)+hatch.w/2,hatch.y+hatch.h/2],[u(frost.x)-frost.w/2,.0001,u(frost.x)+frost.w/2,frost.h]],.26),{at:[-1.3,0,Z+.13],turn:[0,PI,0],color:'#fbf6ea',tone:0});
  lime.add(slab(6.24,H,[],.2),{at:[X+.1,0,-3.12],turn:[0,-PI/2,0],color:'#fbf6ea',tone:0});
  for(let x=-X+.25;x<-3.4;x+=.62)wall.add(board(.612,.17,.05,.012,1.08),{at:[x,.085,Z-.15],color:'#cdb98f',tone:.15});for(let z=-2.8;z<3.1;z+=.62)wall.add(board(.05,.17,.612,.012,1.08),{at:[X-.12,.085,z],color:'#cdb98f',tone:.15});
  const door=1.25;for(const s of [-1,1])oak.add(board(.15,2.96,.34,.018),{at:[s*(door+.07),1.48,Z],color:'#c9a273',grain:1});oak.add(board(2*door+.44,.17,.38,.02),{at:[0,2.98,Z],color:'#c9a273',grain:0});
  {const s=board(2*door+.1,.09,.62,.03,1.12);wall.add(s,{at:[0,-.02,Z+.06],color:'#dccaa6'})}
  for(const s of [-1,1]){const a=s*1.92,c=Math.cos(a),q=Math.sin(a),P=(d,y)=>[s*door-s*d*c*1,y,Z+.18+d*Math.abs(q)],w=1.2;for(const d of [.03,w/2,w-.03])bar(P(d,.06),P(d,2.84),d===w/2?.024:.05,.04);for(const y of [.08,.7,1.4,2.1,2.82])bar(P(0,y),P(w,y),y<.1||y===.7||y>2.8?.05:.022,.04)}
  const shade=(list)=>{const s=1024,w=2*X,d=2*Z;return C.canvasTexture(s,s,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,s,s);const px=(x,z)=>[(x+X)/w*s,(z+Z)/d*s];
   const g=(x0,z0,x1,z1,k)=>{const [a,b]=px(x0,z0),[e,f]=px(x1,z1);c.fillStyle=`rgba(0,0,0,${k})`;c.fillRect(a,b,e-a,f-b)};
   c.filter='blur(26px)';for(const [a,b,e,f,k] of [[-X-1,-Z-1,-X+.35,Z+1,.6],[X-.35,-Z-1,X+1,Z+1,.6],[-X-1,-Z-1,X+1,-Z+.35,.6],[-X-1,Z-.35,-1.3,Z+1,.6],[1.3,Z-.35,X+1,Z+1,.6]])g(a,b,e,f,k);c.filter='blur(14px)';for(const [a,b,e,f,k] of list)g(a,b,e,f,k);c.filter='blur(5px)';for(const [a,b,e,f,k] of list)if(k>.55)g(a+.05,b+.05,e-.05,f-.05,k*.6)},{srgb:false})};
  function floor(list){const g=new T.PlaneGeometry(2*X,2*Z,1,1);g.rotateX(-PI/2);const p=g.attributes.position,uv=new Float32Array(p.count*2),uv1=uv.slice(),n=p.count;for(let i=0;i<n;i++){uv.set([p.getX(i)*.277+.13,p.getZ(i)*.277],i*2);uv1.set([(p.getX(i)+X)/(2*X),1-(p.getZ(i)+Z)/(2*Z)],i*2)}
   g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('uv1',new T.BufferAttribute(uv1,2));g.setAttribute('color',new T.Float32BufferAttribute(Array(n).fill([.95,.9,.8]).flat(),3));
   const ao=shade(list);ao.channel=1;mats.flags.aoMap=ao;mats.flags.aoMapIntensity=1;const m=new T.Mesh(g,mats.flags);m.receiveShadow=true;m.name='floor';root.add(m);return m}
  for(const [b,n] of [[ironB,'iron'],[fineB,'glazing bars'],[wall,'low walls'],[lime,'lime walls'],[oak,'door frame'],[brass,'handles']])b.done(root,n);
  return {floor,hatch,frost,door:{x:doorL+.45,z:-Z}}
 };
 W.grounds=(C,root)=>{
  const {T,V,PI,chance,smooth,mats,batch,board,turned,rod,between,leaves,color}=C,r=chance(77);
  const n2=(()=>{const g=Array.from({length:4096},()=>r());return (x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,s=t=>t*t*(3-2*t),q=(a,b)=>g[((a&63)*64+(b&63))];return (q(i,j)*(1-s(f))+q(i+1,j)*s(f))*(1-s(h))+(q(i,j+1)*(1-s(f))+q(i+1,j+1)*s(f))*s(h)}})();
  const land=(x,z)=>{const d=Math.hypot(x*.95,z*.85);return -.045-smooth(18,48,d)*3.2+(n2(x*.05+9,z*.05+4)-.5)*smooth(16,40,d)*3};
  {const g=new T.PlaneGeometry(1,1,84,84);g.rotateX(-PI/2);const p=g.attributes.position,col=[],uv=[],G=color('#8f9d55'),D=color('#b1b06c'),E=color('#77894a'),Q=color('#cdb98e'),S=color('#6d5136');
   for(let i=0;i<p.count;i++){const a=p.getX(i)*2,b=p.getZ(i)*2,x=Math.sign(a)*(Math.abs(a)*14+Math.pow(Math.abs(a),3)*60),z=Math.sign(b)*(Math.abs(b)*17+Math.pow(Math.abs(b),3)*60),d=Math.hypot(x*.95,z*.85);
    const y=land(x,z);p.setXYZ(i,x,y,z);uv.push(x*.35,z*.35);
    const c=G.clone().lerp(D,smooth(.35,.75,n2(x*.35+3,z*.35+8))).lerp(E,smooth(.5,.8,n2(x*.12+30,z*.12)));col.push(c.r,c.g,c.b)}
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=new T.Mesh(g,mats.earth);m.receiveShadow=true;m.name='land';root.add(m)}
  {const pos=[],col=[],idx=[],rings=[[66,7.5,'#77824f','#8f945f',3],[104,16,'#6d8a72','#88a07c',21],[165,31,'#6f98ac','#88aebb',47],[250,54,'#8db4cb','#a4c6d6',80]];
   for(const [q,h,lo,hi,s] of rings){const n=120,o=pos.length/3,a=color(lo),b=color(hi);for(let i=0;i<=n;i++){const t=i/n*PI*2,x=Math.sin(t),z=Math.cos(t),w=i%n;const y=h*(.34+.5*n2(w*.115+s,s)+.3*n2(w*.31+s,s+9)+.05*n2(w*1.3,s));for(const [k,f] of [[0,.0],[1,.55],[2,1]]){const c=a.clone().lerp(b,f*(.55+.6*n2(w*.9+s,k*5)));pos.push(x*(q-(1-f)*q*.13),k?-4+(y+4)*(k===1?.62:1):-5,z*(q-(1-f)*q*.13));col.push(c.r,c.g,c.b)}
     if(i<n){const m=o+i*3;for(const k of [0,1])idx.push(m+k,m+k+1,m+k+3,m+k+1,m+k+4,m+k+3)}}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.name='hills';root.add(m)}
  const stone=batch(mats.stone,{seed:11,uv:.5}),wood=batch(mats.oak,{seed:12}),soil=batch(mats.earth,{seed:13,cast:false,uv:.8}),iron=batch(mats.iron,{seed:14}),clay=batch(mats.stone,{seed:15,uv:.9}),green=[],grass=[];
  const leaf=(x,y,z,s,yaw,tilt,c,roll=0)=>green.push([x,y,z,s,yaw,tilt,roll,c]);
  const flat=(x0,z0,x1,z1,c,y=.002)=>{const g=new T.BoxGeometry(x1-x0,.04,z1-z0);soil.add(g,{at:[(x0+x1)/2,y-.02,(z0+z1)/2],color:c,tone:.03})};
  flat(-2.4,-13,.9,-6.4,'#cdb88c');flat(-6.2,-7.3,6.2,-6.4,'#cdb88c',.0);flat(2.0,-12.2,7.2,-7.8,'#d2be94',.004);flat(-1.5,6.4,1.5,17,'#cbb68b');
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)stone.add(board(.86+r()*.08,.06,.58+r()*.06,.02,1.05),{at:[.55+i*.94,-.012,7.75+j*.64],turn:[0,(r()-.5)*.05,0],color:'#d5c4a0',tone:.16});
  for(let i=0;i<9;i++)stone.add(board(1.5+r()*.5,.06,.8,.03,1.05),{at:[(r()-.5)*.3,-.008,7.0+i*1.02],turn:[0,(r()-.5)*.12,0],color:'#d5c4a0',tone:.16});
  const bed=(x0,z0,x1,z1)=>{soil.add(new T.BoxGeometry(x1-x0,.2,z1-z0),{at:[(x0+x1)/2,.06,(z0+z1)/2],color:'#6b4c33',tone:0});for(const [w,d,x,z] of [[x1-x0+.1,.05,(x0+x1)/2,z0],[x1-x0+.1,.05,(x0+x1)/2,z1],[.05,z1-z0,x0,(z0+z1)/2],[.05,z1-z0,x1,(z0+z1)/2]])wood.add(board(w,.24,d,.008,1.1),{at:[x,.09,z],color:'#8d7352',grain:w>d?0:2})};
  const cabbage=(x,z,s,c)=>{for(let i=0;i<15;i++){const k=i/15,a=i*2.4;leaf(x+Math.sin(a)*.02,.17+.05*(1-k),z+Math.cos(a)*.02,s*(1-.45*k),a,-.25-1.0*k,color(c).multiplyScalar(.7+.55*k+r()*.12))}};
  const herb=(x,z,s,c,n=26)=>{for(let i=0;i<n;i++){const a=r()*6.28,q=r();leaf(x+Math.sin(a)*.05*q,.15+r()*.12*s,z+Math.cos(a)*.05*q,(.16+r()*.16)*s,a,-(.35+r()*1.05),color(c).multiplyScalar(.75+r()*.5))}};
  bed(-6.1,-8.75,-2.9,-7.5);for(let i=0;i<10;i++)for(let j=0;j<3;j++)cabbage(-5.85+i*.31,-8.45+j*.33,.17+r()*.04,j===1?'#7f8f86':'#8fa45a');
  bed(1.3,-8.6,1.95,-7.5);for(let i=0;i<8;i++)herb(1.45+(i%2)*.32,-8.4+(i>>1)*.27,1,'#7f8d4e');
  bed(-6.1,-11.25,-2.75,-8.95);
  bed(2.3,-12.7,6.9,-11.75);for(let i=0;i<34;i++){const x=2.5+i*.128;herb(x,-12.25+(r()-.5)*.5,1.25,r()<.5?'#7f8a78':'#8c8f6e',12);for(let k=0;k<7;k++){const a=r()*6.28;leaf(x+r()*.08,.38+r()*.14,-12.25+(r()-.5)*.5,.1,a,-1.45,'#8d7fae')}}
  for(const s of [-1,1])for(let i=0;i<6;i++){const z=-7.9-i*.82,x=s*7.25;for(const q of [-1,1])between(wood,l=>rod(.014,l,6),[x+q*.3,0,z],[x-q*.05,2.15,z+.05*q],{color:'#9a7a50',grain:1});
   for(let k=0;k<64;k++){const y=.15+Math.pow(r(),.8)*1.85,w=.3*(1-y/2.3)+.09,a=r()*6.28;leaf(x+Math.sin(a)*w,y,z+Math.cos(a)*w,.1+r()*.08,a,-.1+r()*.7,color('#6f8a3c').multiplyScalar(.7+r()*.6))}}
  const sheds=[];{const y1=2.2,holes=[[-.55,.9,1.5],[.95,.9,1.5],[3.4,1.1,2.2]],xs=[-9];for(const [x,w] of holes)xs.push(x-w/2,x+w/2);xs.push(9);
   for(let i=0;i<xs.length;i+=2){const a=xs[i],b=xs[i+1];let row=0;for(let y=0;y<y1-.01;y+=.2,row++){let x=a;while(x<b-.02){let l=.3+r()*.42;if(b-x-l<.2)l=b-x;stone.add(new T.BoxGeometry(l-.012,.188,.34+r()*.07),{at:[x+l/2,y+.1,-13.18+(r()-.5)*.02],color:'#cbb48b',tone:.26});x+=l}}}
   for(const [x,w,h] of holes.slice(0,2)){stone.add(board(w+.5,.22,.42,.02,1.06),{at:[x,h+.11,-13.18],color:'#d8c49c'});let row=0;for(let y=h+.22;y<y1-.05;y+=.24)stone.add(new T.BoxGeometry(w+.03,Math.min(.23,y1-y),.38),{at:[x,y+.115,-13.18],color:'#cbb48b',tone:.2})}
   for(let x=-9;x<9;x+=.7)if(x<2.75||x>3.7)stone.add(board(.69,.09,.5,.025,1.1),{at:[x+.35,y1+.045,-13.18],color:'#dbcba6',tone:.14});
   const one=batch(mats.oak,{seed:21});for(let i=0;i<6;i++)one.add(board(.145,1.46,.035,.006,1.12),{at:[-.365+i*.146,.75,0],color:'#8c7a5e',grain:1,tone:.1});for(const y of [.28,1.2])one.add(board(.82,.1,.03,.006),{at:[0,y,.03],color:'#7b6a50'});const twin=one.done(null);
   for(const [x] of holes.slice(0,2)){const g=new T.Group(),m=twin.clone();g.add(m);g.position.set(x,0,-13.08);root.add(g);sheds.push(g);for(const y of [.28,1.2])iron.add(board(.42,.035,.012,.004),{at:[x-.2,y,-13.03],color:'#3a3f3b'});iron.add(new T.TorusGeometry(.04,.009,6,16),{at:[x+.33,.78,-13.03],color:'#3a3f3b'})}
   for(let i=0;i<=8;i++)iron.add(rod(.011,1.7+.18*Math.sin(i/8*PI),6),{at:[2.86+i*.135,.87+.09*Math.sin(i/8*PI),-13.15],color:'#2f3734'});for(const y of [.2,1.5])iron.add(new T.BoxGeometry(1.1,.03,.02),{at:[3.4,y,-13.15],color:'#2f3734'})}
  const cypress=(x,z,h)=>{const n=20,m=12,g=new T.LatheGeometry(Array.from({length:n+1},(_,i)=>{const t=i/n;return new T.Vector2(t<.012?.02:.108*Math.pow(Math.sin(PI*Math.pow(Math.min(1,t*.94+.06),.52)),.75)+.001,t)}),m),p=g.attributes.position,c=[];
   for(let i=0;i<p.count;i++){const a=((i/(n+1)|0)%m),q=.9+.09*Math.sin(a*4.7+(i%(n+1))*1.9)+.05*Math.sin((i%(n+1))*3.3+a);p.setXYZ(i,p.getX(i)*q,p.getY(i)+.014*Math.sin(a*3.1+i),p.getZ(i)*q);const k=.55+.4*((q-.76)/.28);c.push(k,k,k*.95)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const y0=land(x,z)-.085*h;trees.add(g,{at:[x,y0,z],scale:h,color:'#56663f',tone:.2,turn:[0,r()*6,0]});
   const far=Math.hypot(x,z),N=far<14?1300:far<18?900:520;for(let i=0;i<N;i++){const t=.05+.93*Math.pow(r(),1.15),q=.108*Math.pow(Math.sin(PI*Math.pow(Math.min(1,t*.94+.06),.52)),.75)*h*(.9+r()*.22),a=r()*6.28,s=(.022+.015*r())*h*(1.15-t*.5);cy.push([x+Math.sin(a)*q,t*h+y0,z+Math.cos(a)*q,s,a,-1.12-r()*.3,0,color('#56683f').multiplyScalar(.8+r()*.3)])}};
  const cy=[],trees=batch(mats.plain,{seed:16});
  for(const [x,z,h] of [[-10.6,-9.8,7.2],[-12.2,-7.6,5.8],[-13.2,-11,8],[10.4,-11.5,7.6],[12.2,-9,6.2],[-13.5,2.4,7.4],[-14.6,5.6,6.2],[13.8,1.6,7],[15.2,4.6,8],[1.6,-17,7.4],[-3.5,-19,8.4],[-5.4,-17.5,6.4],[-6.2,15.5,7.4],[-8.2,14,6],[7.6,16.2,8],[9.6,14.4,6.4],[11.6,16,7.2],[3.6,21,8.5],[-3.4,22,8]])cypress(x,z,h);
  const lemon=(x,z,s,pot)=>{const y0=pot?.42:0;if(pot)clay.add(turned([[.0,0],[.2,0],[.23,.03],[.29,.36],[.325,.37],[.325,.45],[.28,.45],[.27,.4],[0,.4]],22),{at:[x,0,z],color:'#b06f49'});
   between(wood,l=>rod(.028*s,l,7,.018*s),[x,y0,z],[x+.04,y0+1.0*s,z],{color:'#7b6449',grain:1});for(let i=0;i<6;i++){const a=i*1.05+r();between(wood,l=>rod(.014*s,l,5,.006),[x+.03,y0+(.75+i*.05)*s,z],[x+Math.sin(a)*.38*s,y0+(1.25+r()*.3)*s,z+Math.cos(a)*.38*s],{color:'#7b6449',grain:1})}
   for(let i=0;i<430;i++){const a=r()*6.28,b=Math.acos(2*r()-1),q=.62+.38*Math.pow(r(),.4),X=Math.sin(b)*Math.sin(a)*q*.62*s,Y=Math.cos(b)*q*.52*s,ZZ=Math.sin(b)*Math.cos(a)*q*.62*s;leaf(x+X,y0+1.42*s+Y,z+ZZ,.12+r()*.05,a+(r()-.5),.2+r()*.7-Y*.6,color('#5f7a35').multiplyScalar(.62+.5*(Y/s+.5)+r()*.25))}
   for(let i=0;i<9;i++){const a=r()*6.28,b=.9+r()*1.2;clay.add(new T.SphereGeometry(.036*s,8,6),{at:[x+Math.sin(b)*Math.sin(a)*.6*s,y0+(1.36+Math.cos(b)*.4)*s,z+Math.sin(b)*Math.cos(a)*.6*s],scale:[1,1.25,1],color:'#e2b93c'})}};
  W.lemon=lemon;lemon(-7.9,-9.6,1.5);lemon(8.6,-8.7,1.6);lemon(5.0,11.2,1.7);lemon(8.4,9.6,1.5);lemon(-8.2,10.4,1.6);
  for(const s of [-1,1])for(let i=0;i<8;i++)for(let k=0;k<17;k++){const x=s*(16.5+i*1.9)+(k-8)*s*.12,z=-11+k*1.45+(r()-.5)*.3,y=land(x,z);if(cy.some(([a,,b],n)=>n%60===0&&Math.hypot(a-x,b-z)<1.3))continue;for(let q=0;q<9;q++){const a=r()*6.28;leaf(x+(r()-.5)*.35,y+.12+r()*.62,z+(r()-.5)*1.1,.3+r()*.2,a,-.2+r()*.9,color('#7c9448').multiplyScalar(.65+r()*.5))}}
  const walk=(x,z)=>Math.abs(x)<1.7&&z>6||Math.abs(x)<7&&z>-6.5&&z<6.5||z<-6.2&&z>-13.5&&Math.abs(x)<7.0||z>7.3&&z<8.9&&x>0&&x<7.2;
  for(let i=0;i<2900;i++){const a=r()*6.28,q=6.8+Math.pow(r(),1.5)*17,x=Math.sin(a)*q*1.02,z=Math.cos(a)*q;if(walk(x,z)||Math.abs(z+13.2)<.5)continue;grass.push([x,-.05,z,.09+r()*.12,r()*6.28,-(1.1+r()*.45),0,color(r()<.7?'#8b9450':'#b0a566').multiplyScalar(.75+r()*.5)]);grass.push([x+.03,-.05,z+.02,.08+r()*.1,r()*6.28,-(1.0+r()*.5),0,color('#7f8a48').multiplyScalar(.7+r()*.5)])}
  leaves(grass,root,{wide:.16,cast:false,thin:true}).name='grass';
  const vine=(b,path,n,spread)=>{const c=new T.CatmullRomCurve3(path.map(p=>V(...p)));b.add(new T.TubeGeometry(c,40,.016,5),{color:'#6f573a',grain:1});for(let i=0;i<n;i++){const t=Math.pow(r(),.75),p=c.getPoint(t),a=r()*6.28;leaf(p.x+(r()-.5)*spread,p.y+(r()-.5)*spread*.7,p.z+(r()-.5)*spread,.1+r()*.09,a,.15+r()*.9,color('#6d8a3a').multiplyScalar(.65+r()*.6))}};
  vine(wood,[[-6.45,0,-5.95],[-6.5,1.4,-5.9],[-6.42,2.7,-5.7],[-6.2,3.35,-4.6],[-5.9,3.5,-2.9],[-6.1,3.42,-1.0],[-6.3,3.3,.5]],620,.5);
  vine(wood,[[6.5,0,-5.95],[6.45,1.8,-5.9],[6.2,3.3,-5.8],[4.4,4.05,-5.95],[2.6,4.6,-6.0],[.6,5.25,-6.0]],420,.45);
  for(const [b,n] of [[stone,'garden stone'],[wood,'garden wood'],[soil,'paths and beds'],[iron,'gate'],[clay,'pots'],[trees,'cypresses']])b.done(root,n);
  leaves(green,root,{wide:.5}).name='leaves';leaves(cy,root,{wide:.3,cast:false,thin:true,glow:false}).name='cypress leaves';
  return {sheds}
 }
})();
