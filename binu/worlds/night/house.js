
(() => {
 'use strict';
 const G=typeof window==='undefined'?globalThis:window,P=G.NightPlan;
 const PAT={plain:0,plaster:1,wood:2,weave:3,tile:4,terrazzo:5,town:6,stucco:7,asphalt:8,glazed:9,earth:10};
 G.NightHouse=(T,K)=>{
  const PI=Math.PI,V=K.V,r=K.chance(1207),zones={},M4=()=>new T.Matrix4();
  const zone=n=>zones[n]||={parts:[],panels:[]};
  let here='room';
  const at=(x,y,z,rx=0,ry=0,rz=0,s=1)=>M4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),Array.isArray(s)?V(...s):V(s,s,s));
  const put=(geo,m,color,gloss=.15,pat='plain')=>{zone(here).parts.push({geo,m:base?base.clone().multiply(m):m,color:K.color(color),gloss,pat:PAT[pat]})};
  let base=null;const inside=(m,fn)=>{const was=base;base=was?was.clone().multiply(m):m;fn();base=was};
  const tone=(c,k=.1)=>K.color(c).multiplyScalar(1-k/2+r()*k);
  const pads=new Map();
  function pad(w,h,d,q=.02,n=2){
   const key=[w,h,d,q,n].map(v=>+v.toFixed(4)).join();if(pads.has(key))return pads.get(key);
   const g=new T.BoxGeometry(w,h,d,n+1,n+1,n+1),p=g.attributes.position,m=g.attributes.normal,a=V(),b=V();q=Math.min(q,w/2.01,h/2.01,d/2.01);
   const snap=(v,l)=>{const s=Math.round((v/l+.5)*(n+1));return s===0?-l/2:s===n+1?l/2:(s===1?-l/2+q*.999:s===n?l/2-q*.999:v)};
   for(let i=0;i<p.count;i++){a.set(snap(p.getX(i),w),snap(p.getY(i),h),snap(p.getZ(i),d));b.set(K.clamp(a.x,-w/2+q,w/2-q),K.clamp(a.y,-h/2+q,h/2-q),K.clamp(a.z,-d/2+q,d/2-q));a.sub(b);
    if(a.lengthSq()<1e-10)a.fromBufferAttribute(m,i);a.normalize();m.setXYZ(i,a.x,a.y,a.z);p.setXYZ(i,b.x+a.x*q,b.y+a.y*q,b.z+a.z*q)}
   pads.set(key,g);return g
  }
  const box=(w,h,d,x,y,z,c,gloss=.15,pat='plain',o={})=>put(o.sharp?new T.BoxGeometry(w,h,d):pad(w,h,d,o.q??Math.min(.012,w/3,h/3,d/3),o.n??2),at(x,y,z,o.rx||0,o.ry||0,o.rz||0),c,gloss,pat);
  const cyl=(a,b,h,x,y,z,c,gloss=.2,pat='plain',n=20,o={})=>put(new T.CylinderGeometry(a,b,h,n,o.rows||1,!!o.open),at(x,y,z,o.rx||0,o.ry||0,o.rz||0),c,gloss,pat);
  const lathe=(list,x,y,z,c,gloss=.3,pat='plain',n=28,s=1)=>put(new T.LatheGeometry(list.map(q=>new T.Vector2(...q)),n),at(x,y,z,0,0,0,s),c,gloss,pat);
  const tube=(pts,rad,c,gloss=.2,n=24,q=7,pat='plain')=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,rad,q),at(0,0,0),c,gloss,pat);
  const cloth=(w,h,nx,ny,shape,m,c,pat='weave',gloss=.03)=>{const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=shape(p.getX(i)/w+.5,p.getY(i)/h+.5);p.setXYZ(i,p.getX(i)+(q[0]||0),p.getY(i)+(q[1]||0),q[2]||0)}g.computeVertexNormals();put(g,m,c,gloss,pat)};
  const panel=(name,o,u,v,res,color,gloss,pat,holes=[])=>zone(here).panels.push({name,o,u,v,res,color:K.color(color),gloss,pat:PAT[pat],holes});
  const {X,Z,H,win,door,hall,opp}=P;
  here='room';
  const wall='#c9c3b4';
  panel('floor',[-X,0,Z],[2*X,0,0],[0,0,-2*Z],.07,'#ffffff',.62,'tile');
  panel('ceiling',[-X,H,-Z],[2*X,0,0],[0,0,2*Z],.058,'#d8d3c6',.02,'plaster');
  panel('north',[-X,0,-Z],[2*X,0,0],[0,H,0],.07,wall,.05,'plaster',[[win.x0+X,win.y0,win.x1+X,win.y1]]);
  panel('south',[X,0,Z],[-2*X,0,0],[0,H,0],.07,wall,.05,'plaster',[[X-door.w/2,0,X+door.w/2,door.h]]);
  panel('west',[-X,0,Z],[0,0,-2*Z],[0,H,0],.07,wall,.05,'plaster',[[Z-hall.door[1],0,Z-hall.door[0],2.08]]);
  panel('east',[X,0,-Z],[0,0,2*Z],[0,H,0],.07,wall,.05,'plaster');
  {
   const sk=(w,x,z,ry)=>box(w,.1,.022,x,.036,z,'#6a5a4a',.5,'terrazzo',{ry,n:1});
   sk(2*X,0,-Z+.011,0);sk(X-door.w/2,-(X+door.w/2)/2,Z-.011,PI);sk(X-door.w/2,(X+door.w/2)/2,Z-.011,PI);sk(2*Z,X-.011,0,-PI/2);
   const a=Z+hall.door[0],b=Z-hall.door[1];sk(a,-X+.011,-Z+a/2,PI/2);sk(b,-X+.011,Z-b/2,PI/2);
   for(const [l,x,z,ry] of [[2*X,0,-Z+.03,0],[2*X,0,Z-.03,0],[2*Z,X-.03,0,PI/2],[2*Z,-X+.03,0,PI/2]])box(l,.06,.06,x,H-.03,z,'#d2ccbe',.04,'plaster',{ry,q:.028})
  }
  {
   const w=win.x1-win.x0,m=(win.x0+win.x1)/2,y=(win.y0+win.y1)/2,h=win.y1-win.y0,frame='#d9d6cc';
   box(w+.24,.05,.5,m,win.y0-.012,-Z+.03,'#b9b1a2',.55,'terrazzo',{q:.014});
   box(w+.1,.05,.3,m,win.y1+.02,-Z-.12,wall,.05,'plaster');for(const s of [win.x0-.02,win.x1+.02])box(.05,h,.3,s,y,-Z-.12,wall,.05,'plaster');
   const zf=-Z-.1;box(w,.06,.09,m,win.y0+.03,zf,frame,.4);box(w,.06,.09,m,win.y1-.03,zf,frame,.4);
   for(let i=0;i<=4;i++)box(i%4?.05:.07,h,.08,win.x0+i*w/4+(i===0?.035:i===4?-.035:0),y,zf,frame,.4);
   for(let i=0;i<4;i++){const x=win.x0+(i+.5)*w/4,zz=zf+(i%2?.03:-.025);for(const s of [-1,1])box(.035,h-.12,.03,x+s*(w/8-.045),y,zz,frame,.4,'plain',{n:1});for(const s of [-1,1])box(w/4-.09,.035,.03,x,y+s*(h/2-.08),zz,frame,.4,'plain',{n:1})}
   box(.02,.16,.03,.05,1.62,zf+.06,'#8d8a80',.6);
   box(w+.16,.2,.2,m,win.y1+.13,-Z+.1,'#cfc9ba',.12,'plaster',{q:.02});
   const n=15;for(let i=0;i<n;i++)box(w/4-.03,.04,.012,win.x1-w/8,win.y1-.04-i*.048,-Z-.19,'#b8b4a6',.3,'plain',{n:1,rx:.12})
  }
  {
   const fold=(x,w,dir)=>cloth(w,2.42,64,10,(u,v)=>{const s=1-v,q=u*7+Math.sin(u*9)*.35;return [dir*s*.05*Math.sin(u*3.1),0,(.045+.025*s)*Math.sin(q*PI*2)+.012*Math.sin(v*5+u*20)]},at(x,1.26,-Z+.3),'#d9cfb8');
   fold(-2.98,.72,1);fold(2.9,.4,-1);cyl(.012,.012,6.5,0,2.5,-Z+.3,'#7d6b4e',.5,'plain',10,{rz:PI/2});for(const s of [-1,1])put(new T.SphereGeometry(.03,14,10),at(s*3.27,2.5,-Z+.3),'#7d6b4e',.5)
  }
  {
   for(let i=0;i<15;i++)put(pad(.06,.56,.12,.028,2),at(-1.62+i*.075,.44,-Z+.13),'#cbc7ba',.32);
   for(const y of [.22,.66])cyl(.018,.018,1.12,-1.1,y,-Z+.13,'#cbc7ba',.3,'plain',10,{rz:PI/2});tube([[-1.68,.22,-Z+.13],[-1.8,.22,-Z+.13],[-1.82,.1,-Z+.12],[-1.82,0,-Z+.12]],.012,'#b5b0a2',.3,14);cyl(.026,.026,.05,-1.72,.22,-Z+.13,'#d8d4c8',.4,'plain',14,{rz:PI/2})
  }
  {
   const s=P.shelf;box(1.02,.032,.24,s.x,s.y-.016,-Z+.125,'#8a6240',.28,'wood',{q:.008});
   for(const d of [-.38,.38]){box(.02,.16,.02,s.x+d,s.y-.11,-Z+.014,'#2b2a28',.35);box(.02,.02,.2,s.x+d,s.y-.042,-Z+.11,'#2b2a28',.35);tube([[s.x+d,s.y-.18,-Z+.02],[s.x+d,s.y-.13,-Z+.1],[s.x+d,s.y-.05,-Z+.19]],.007,'#2b2a28',.35,10,6)}
   const c=[];for(let i=0;i<=70;i++){const a=i/70*PI*2*2.9+.6,q=.066+.004*Math.sin(i*1.7);c.push([s.x+.3+Math.cos(a)*q*1.15,s.y+.006+i/70*.008,-Z+.135+Math.sin(a)*q])}c.push([s.x+.14,s.y+.006,-Z+.14],[s.x+.075,s.y+.008,-Z+.13]);tube(c,.0032,'#d8d3c6',.3,150,6);
   box(.072,.009,.15,s.x-.02,s.y+.0055,-Z+.12,'#15161a',.8,'plain',{ry:.32,q:.004,n:2})
  }
  const chair=(x,z,ry,c)=>inside(at(x,0,z,0,ry,0),()=>{
   for(const [a,b] of [[-1,1],[1,1]])cyl(.017,.013,.45,a*.165,.225,b*.165,c,.3,'wood',10,{rz:a*.05,rx:-b*.05});
   for(const a of [-1,1]){tube([[a*.175,.0,-.2],[a*.162,.45,-.168],[a*.165,.7,-.185],[a*.15,.9,-.225]],.0155,c,.3,16,8,'wood')}
   box(.4,.032,.39,0,.46,0,c,.34,'wood',{q:.014,n:3});for(const y of [.66,.75,.86])tube([[-.16,y,-.186-(y-.66)*.14],[0,y+.012,-.215-(y-.66)*.14],[.16,y,-.186-(y-.66)*.14]],y>.8?.021:.011,c,.3,12,8,'wood');
   for(const a of [-1,1])cyl(.009,.009,.33,a*.168,.2,0,c,.3,'wood',8,{rx:PI/2});cyl(.009,.009,.33,0,.24,.165,c,.3,'wood',8,{rz:PI/2})});
  chair(P.shelf.x-.02,-4.02,PI+.12,'#8f6a45');
  {
   const t=P.table;box(.92,.035,.72,t.x,.735,t.z,'#94683f',.4,'wood',{q:.012,n:3});box(.8,.07,.6,t.x,.685,t.z,'#7c5532',.25,'wood');for(const a of [-1,1])for(const b of [-1,1])cyl(.026,.017,.68,t.x+a*.38,.34,t.z+b*.28,'#7c5532',.25,'wood',12);chair(t.x+.12,t.z+.72,PI-.3,'#7c5b3c')
  }
  {
   const x=-X+.31,c='#6f8076';for(let i=0;i<4;i++){const z=-3.05+i*.46;box(.56,.74,.448,x,.47,z,tone(c,.05),.22,'plain',{q:.006});box(.014,.012,.16,x+.3,.76,z,'#a89468',.75);}
   box(.56,.1,1.86,x-.03,.05,-2.36,'#2c2f2d',.1);box(.64,.035,1.92,x+.01,.862,-2.36,'#b7b1a5',.6,'terrazzo',{q:.008});
   panel('tiles',[-X+.012,.88,-1.4],[0,0,-1.92],[0,.62,0],.07,'#b9c4bd',.7,'glazed');
   box(.4,.02,.44,x+.02,.882,-2.13,'#c9cbc8',.7,'plain',{q:.01});box(.33,.012,.37,x+.02,.888,-2.13,'#454a4b',.6);tube([[-X+.09,.88,-2.13],[-X+.09,1.12,-2.13],[-X+.13,1.17,-2.13],[-X+.21,1.15,-2.13],[-X+.225,1.1,-2.13]],.011,'#c4c4be',.85,20,9);
   box(.22,.028,1.5,-X+.13,1.63,-2.36,'#8a6240',.28,'wood');for(const z of [-2.95,-1.78])box(.18,.14,.018,-X+.1,1.56,z,'#5b4029',.2,'wood');
   const pots=[[-3,'#b98d4f',.055,.15],[-2.84,'#8fa39a',.05,.11],[-2.62,'#d6cdb8',.042,.085],[-2.5,'#d6cdb8',.042,.085],[-2.37,'#c9b893',.042,.085],[-2.05,'#5e4632',.06,.18],[-1.88,'#a3b3b0',.048,.13]];
   for(const [z,k,a,h] of pots)lathe([[0,0],[a*.8,0],[a,.012],[a*1.02,h*.6],[a*.86,h],[a*.78,h],[a*.76,h*.9],[0,h*.88]],-X+.13,1.645,z,k,.55,'plain',20);
   const kz=-2.84,kx=x+.02;lathe([[0,0],[.095,0],[.105,.02],[.1,.1],[.065,.165],[.03,.18],[.012,.2],[.016,.215],[0,.22]],kx,.88,kz,'#7e3a2b',.6);tube([[kx+.085,.95,kz],[kx+.13,.99,kz],[kx+.16,1.04,kz]],.013,'#7e3a2b',.6,8);tube([[kx,1.03,kz-.07],[kx,1.13,kz-.06],[kx,1.15,kz],[kx,1.13,kz+.06],[kx,1.03,kz+.07]],.007,'#2b2a28',.4,18);
   box(.62,1.62,.62,-X+.35,.85,-4.05,'#cdd2c8',.42,'plain',{q:.09,n:5});box(.03,.012,.6,-X+.655,1.22,-4.05,'#8f948c',.3);box(.03,.24,.028,-X+.69,1.4,-3.83,'#bdb9a8',.85);box(.03,.24,.028,-X+.69,.98,-3.83,'#bdb9a8',.85)
  }
  {
   const g=new T.SphereGeometry(.24,30,34),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),q=1+.02*Math.cos(y*2*PI/.03);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q);p.setY(i,y*.9)}g.computeVertexNormals();put(g,at(.9,2.28,-1.35),'#d9d2c0',.04,'weave');cyl(.004,.004,.36,.9,2.67,-1.35,'#3a352c',.1,'plain',6);
   for(const s of [-1,1])box(.09,door.h+.05,.26,s*(door.w/2+.03),(door.h+.05)/2,Z+.09,'#826b4c',.25,'wood');box(door.w+.15,.09,.26,0,door.h+.045,Z+.09,'#826b4c',.25,'wood');
   box(.08,.12,.012,1.0,1.18,Z-.006,'#d6d1c4',.35,'plain',{q:.005});box(.9,.09,.02,2.35,1.72,Z-.012,'#826b4c',.25,'wood');for(let i=0;i<4;i++)tube([[2.03+i*.21,1.74,Z-.02],[2.03+i*.21,1.7,Z-.07],[2.03+i*.21,1.73,Z-.1]],.007,'#2b2a28',.45,8,6);
   const [a,b]=hall.door;for(const z of [a-.035,b+.035])box(.26,2.12,.08,-X-.1,1.06,z,'#826b4c',.25,'wood');box(.26,.08,b-a+.15,-X-.1,2.11,(a+b)/2,'#826b4c',.25,'wood')
  }
  {
   const x=3.35,z=P.sofa.z;put(pad(1.35,.014,2.5,.006,14),at(x,.007,z,0,.04,0),'#6e5443',.04,'weave');put(pad(1.12,.004,2.24,.002,12),at(x,.0155,z,0,.04,0),'#a98f68',.04,'weave');put(pad(1.02,.004,2.12,.002,12),at(x,.0175,z,0,.04,0),'#5a4538',.04,'weave');
   for(let i=0;i<6;i++)put(pad(.84,.004,.05,.002,4),at(x-Math.sin(.04)*0+(i%2?.0:.0),.0195,z-.86+i*.345,0,.04,0),i%2?'#c0a97e':'#4d5a58',.04,'weave');for(const e of [-1,1])for(let i=0;i<34;i++)box(.006,.005,.05,x-.65+i*.0394+e*.05,.004,z+e*1.27,'#cdbd9c',.03+.01,'plain',{n:1,sharp:1});
   const lx=4.72,lz=2.45;lathe([[0,0],[.15,0],[.155,.012],[.03,.03],[.014,.05],[.012,1.42],[0,1.42]],lx,0,lz,'#8a6f42',.6,'plain',26);const sh=new T.CylinderGeometry(.135,.215,.27,40,3,true);put(sh,at(lx,1.5,lz),'#cbbd9d',.04,'weave');put(new T.CylinderGeometry(.133,.213,.268,40,3,true).applyMatrix4(new T.Matrix4().makeScale(-1,1,1)),at(lx,1.5,lz),'#b3a684',.04,'weave');tube([[lx+.05,1.36,lz+.03],[lx+.055,1.3,lz+.03],[lx+.05,1.2,lz+.035]],.0025,'#cbbd9d',.2,8,5);
  }
  here='sofa';
  inside(at(P.sofa.x,0,P.sofa.z,0,P.sofa.yaw,0),()=>{
   const c='#4c6650',seat=(x,deep)=>{const g=pad(.93,.2,.78,.07,9).clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/.33,b=(p.getZ(i)+.03)/.27,y=p.getY(i);if(y>0)p.setY(i,y+.022*(1-Math.pow(Math.abs(p.getX(i))/.465,3))-deep*Math.exp(-(a*a+b*b)))}g.computeVertexNormals();put(g,at(x,.43,.08),c,.05,'weave')};
   box(2.02,.2,.84,0,.23,.02,tone(c,.04),.05,'weave',{q:.05,n:5});seat(-.475,.012);seat(.475,.075);
   for(const [x,lean] of [[-.475,0],[.475,.03]]){const g=pad(.94,.52,.24,.1,8).clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z>0)p.setZ(i,z+.03*(1-(p.getX(i)/.47)**2)-lean*Math.exp(-((p.getX(i)/.3)**2+((p.getY(i)+.04)/.2)**2)))}g.computeVertexNormals();put(g,at(x,.72,-.3,-.2),c,.05,'weave')}
   box(2.06,.6,.16,0,.52,-.4,tone(c,.04),.05,'weave',{q:.07,n:5,rx:-.13});
   for(const s of [-1,1]){put(pad(.2,.46,.88,.09,7),at(s*1.06,.4,.02),c,.05,'weave');for(const b of [-1,1])cyl(.024,.016,.14,s*.95,.07,b*.34,'#3a2616',.35,'wood',12)}
   for(let i=0;i<3;i++)put(pad(.25-i*.012,.035,.34-i*.02,.016,4),at(1.06,.645+i*.033,.06,0,.06*i-.05,0),['#a58a63','#9b805a','#b0966f'][i],.04,'weave');
  });
  { const m=at(P.sofa.x,0,P.sofa.z,0,P.sofa.yaw,0);P.phoneSofaM=m.clone().multiply(at(.9,.632,.17,0,-PI/2+.72,0)).multiply(at(0,0,0,-.3,0,0));inside(P.phoneSofaM,()=>box(.074,.152,.009,0,0,-.0055,'#15161a',.8,'plain',{q:.004}));P.phoneShelfM=at(P.shelf.x-.02,P.shelf.y+.0112,-Z+.12,0,.32,0).multiply(at(0,0,0,-PI/2,0,0)) }
  const cord=(i)=>{here='cord'+i;const c=P.cords,x=(i-1.5)*c.step,l=c.top-c.low;inside(at(c.x+x,c.top,-Z+.075),()=>{
    cyl(.0032,.0032,l,0,-l/2,0,'#d9cfb8',.05,'weave',8,{rows:16});lathe([[0,-.036],[.006,-.036],[.0145,-.024],[.0175,-.006],[.0165,.004],[.0205,.008],[.0205,.015],[.012,.027],[.0045,.034],[0,.035]],0,-l,0,'#a9733f',.42,'wood',22,1.35)})};
  for(let i=0;i<4;i++)cord(i);
  here='room';{const c=P.cords;box(.66,.075,.075,c.x,c.top+.03,-Z+.05,'#cfc9ba',.2,'plain',{q:.012});for(let i=0;i<4;i++)cyl(.008,.008,.012,c.x+(i-1.5)*c.step,c.top-.012,-Z+.075,'#a89468',.7,'plain',12);tube([[c.x+.36,1.62,-Z],[c.x+.36,1.62,-Z+.045],[c.x+.36,1.66,-Z+.05]],.006,'#a89468',.7,8,8)}
  here='bundle';{const c=P.cords;for(let i=0;i<4;i++){const x=c.x+(i-1.5)*c.step,k=c.x+.36+(i-1.5)*.012;tube([[x,c.top,-Z+.075],[x*.5+k*.5,2.06,-Z+.07],[k,1.68,-Z+.045],[k+.01,1.5,-Z+.04],[k+(i-1.5)*.006,1.36-i*.02,-Z+.038]],.0032,'#d9cfb8',.05,30,6,'weave');lathe([[0,-.036],[.006,-.036],[.0145,-.024],[.0175,-.006],[.0165,.004],[.0205,.008],[.0205,.015],[.012,.027],[0,.035]],k+(i-1.5)*.018,1.33-i*.02,-Z+.04,'#a9733f',.42,'wood',16,1.35)}
   put(new T.TorusGeometry(.026,.0045,8,24),at(c.x+.365,1.6,-Z+.045,PI/2,0,0),'#d9cfb8',.05,'weave')}
  here='hall';
  {
   const {x0,x1,z0,z1,h,side}=hall,w=x1-x0,d=z1-z0,upper='#c4bfae',oil='#64898a',y=1.38;
   panel('hfloor',[x0,0,z1],[w,0,0],[0,0,-d],.08,'#b9b2a4',.55,'terrazzo');panel('hceil',[x0,h,z0],[w,0,0],[0,0,d],.1,upper,.03,'plaster');
   const two=(n,o,u,holes=[])=>{panel(n,o,u,[0,y,0],.08,oil,.42,'plain',holes.map(a=>[a[0],a[1],a[2],Math.min(a[3],y)]));panel(n+'u',[o[0],y,o[2]],u,[0,h-y,0],.08,upper,.05,'plaster',holes.filter(a=>a[3]>y).map(a=>[a[0],0,a[2],a[3]-y]))};
   two('hend',[x0,0,z1],[0,0,-d]);two('hn',[x0,0,z0],[w,0,0]);two('hs',[x1,0,z1],[-w,0,0],[[x1-side[1],0,x1-side[0],2.08]]);
   const [a,b]=hall.door;two('hdoor',[x1,0,z0],[0,0,d],[[a-z0,0,b-z0,2.08]]);
   for(const [l,x,z,ry] of [[w,(x0+x1)/2,z0+.006,0],[d,x0+.006,(z0+z1)/2,PI/2]])box(l,.022,.012,x,y,z,'#2f3a34',.3,'plain',{ry,n:1});for(const [l,x] of [[side[0]-x0,(side[0]+x0)/2],[x1-side[1],(x1+side[1])/2]])box(l,.022,.012,x,y,z1-.006,'#2f3a34',.3,'plain',{n:1});
   for(const [l,x,z,ry] of [[w,(x0+x1)/2,z0+.01,0],[d,x0+.01,(z0+z1)/2,PI/2]])box(l,.1,.02,x,.05,z,'#4c463d',.45,'terrazzo',{ry,n:1});
   const sx=(side[0]+side[1])/2,sw=side[1]-side[0];for(const s of [-1,1])box(.08,2.12,.14,sx+s*(sw/2+.035),1.06,z1+.02,'#5b4029',.25,'wood');box(sw+.15,.08,.14,sx,2.11,z1+.02,'#5b4029',.25,'wood');
   box(sw-.012,2.055,.045,sx,1.043,z1+.045,'#826b4c',.3,'wood');for(const [q,l] of [[.55,.72],[1.48,.86]])box(sw-.3,l,.012,sx,q,z1+.02,'#6f583c',.3,'wood',{q:.005});box(.12,.02,.03,sx-.3,1.04,z1-.005,'#a89468',.85);cyl(.024,.024,.012,sx-.34,1.04,z1+.016,'#a89468',.8,'plain',16,{rx:PI/2});
   panel('hgap',[side[1],0,z1+.075],[-sw,0,0],[0,2.1,0],.3,'#0d0d0d',0,'plain');
   const bx=x0+.24,bz=.36;for(let i=0;i<4;i++)box(.085,.032,1.12,bx-.145+i*.097,.45,bz,tone('#8a6240',.12),.35,'wood',{q:.01});for(const s of [-1,1]){box(.36,.03,.035,bx,.42,bz+s*.44,'#2b2a28',.35);for(const q of [-1,1])box(.03,.41,.03,bx+q*.15,.205,bz+s*.44,'#2b2a28',.35)}
   const l=P.lampHall;
   cyl(.075,.075,.03,x0+.015,l[1],l[2],'#6d665c',.4,'plain',22,{rz:PI/2});cyl(.034,.034,.07,x0+.06,l[1],l[2],'#2b2a28',.4,'plain',16,{rz:PI/2});cyl(.011,.011,h-l[1]-.07,x0+.02,(h+l[1]+.07)/2,l[2],'#8d877a',.3,'plain',10);for(const q of [2.3,2.55])box(.03,.02,.05,x0+.015,q,l[2],'#55524a',.3);
   for(let i=0;i<6;i++){const a=i/6*PI*2,c=Math.cos(a),s=Math.sin(a);tube([[x0+.08,l[1]+c*.062,l[2]+s*.062],[x0+.2,l[1]+c*.088,l[2]+s*.088],[x0+.3,l[1]+c*.05,l[2]+s*.05],[x0+.325,l[1],l[2]]],.0035,'#2b2a28',.4,14,5)}for(const [q,d] of [[.1,.068],[.2,.088],[.285,.06]])put(new T.TorusGeometry(d,.0035,5,28),at(x0+q,l[1],l[2],0,PI/2,0),'#2b2a28',.4);
   box(.05,.62,.46,x0+.026,1.86,-1.45,'#8f8c80',.3,'plain',{q:.008});box(.012,.56,.4,x0+.055,1.86,-1.45,'#9b988b',.35,'plain',{q:.004});box(.02,.05,.016,x0+.066,1.84,-1.3,'#2b2a28',.4);box(.7,.018,.42,(side[0]+side[1])/2,.009,z1-.28,'#5b4a38',.04,'weave',{q:.006,n:4});
   box(.075,.075,.02,-5.95,1.2,z1-.01,'#d6d1c4',.4,'plain',{q:.008});
  }
  here='front';
  const stucco='#b9a98e';
  {
   const top=3.62,z=Z+.2;
   panel('ffront',[-X-.2,0,z],[2*X+.4,0,0],[0,top,0],.09,stucco,.03,'stucco',[[X+.2-door.w/2,0,X+.2+door.w/2,door.h]]);
   panel('fwing',[hall.x0-.2,0,1.25],[-X-.2-hall.x0+.2,0,0],[0,3.1,0],.12,stucco,.03,'stucco');
   panel('fback',[X+.2,-6.2,-Z-.2],[-2*X-.4,0,0],[0,9.82,0],.3,stucco,.03,'stucco',[[X+.2-win.x1,win.y0+6.2,X+.2-win.x0,win.y1+6.2]]);
   panel('feast',[X+.2,-6.2,Z+.2],[0,0,-2*Z-.4],[0,9.82,0],.45,stucco,.03,'stucco');panel('fwest',[-X-.2,-6.2,-Z-.2],[0,0,2*Z+.4],[0,9.82,0],.45,stucco,.03,'stucco');
   panel('wwest',[hall.x0-.2,-3,-2.15],[0,0,3.4],[0,6.1,0],.4,stucco,.03,'stucco');panel('wback',[-X-.2,-3,-2.15],[hall.x0+X,0,0],[0,6.1,0],.4,stucco,.03,'stucco');
   panel('roof',[-X-.2,3.12,Z+.2],[2*X+.4,0,0],[0,0,-2*Z-.4],.3,'#a49b8b',.05,'asphalt');panel('wroof',[hall.x0-.2,3.1,1.25],[-X-hall.x0,0,0],[0,0,-3.4],.2,'#a49b8b',.05,'asphalt');
   for(const [l,x,zz,ry] of [[2*X+.46,0,z-.085,0],[2*X+.46,0,-Z-.115,0],[2*Z+.4,X+.115,0,PI/2],[2*Z+.4,-X-.115,0,PI/2]]){box(l,.48,.2,x,3.39,zz,tone(stucco,.04),.03,'stucco',{ry});box(l+.04,.05,.26,x,3.66,zz,'#c9bda4',.08,'stucco',{ry})}
   box(1.9,.1,.75,0,.05,z+.36,'#a69c89',.2,'terrazzo',{q:.02});box(2.5,.1,.62,0,.0,z+.62,'#9b917e',.15,'terrazzo',{q:.02});
   box(2.1,.05,.86,0,2.62,z+.4,'#6f583c',.2,'wood',{rx:.16});for(let i=0;i<12;i++)put(new T.CylinderGeometry(.092,.092,.92,10,1,true,-PI/2,PI),at(-.99+i*.18,2.665,z+.42,PI/2+.16,0,0),tone('#96543a',.25),.08,'stucco');for(const s of [-1,1])tube([[s*.9,2.1,z],[s*.9,2.25,z+.35],[s*.9,2.52,z+.7]],.022,'#4b3320',.2,10,8,'wood');
   const l=P.lampDoor;box(.09,.16,.04,l[0],l[1]+.02,z+.02,'#2b2a28',.4);tube([[l[0],l[1]+.05,z+.03],[l[0],l[1]+.17,z+.07],[l[0],l[1]+.15,l[2]]],.011,'#2b2a28',.4,12,8);cyl(.03,.085,.05,l[0],l[1]+.105,l[2],'#2b2a28',.4);
   for(const x of [-3.35,3.35]){box(1.5,.09,.26,x,.98,z+.06,'#c9bda4',.12,'stucco');box(1.42,.1,.1,x,2.3,z+.02,'#c9bda4',.1,'stucco');for(const s of [-1,1]){box(.62,1.22,.045,x+s*.315,1.64,z+.035,'#3f5a4f',.22,'wood');for(let i=0;i<11;i++)box(.5,.055,.02,x+s*.315,1.14+i*.1,z+.066,'#4b6a5d',.25,'wood',{rx:.5,n:1})}}
   tube([[X+.05,3.4,z+.07],[X+.05,1.8,z+.07],[X+.05,.06,z+.07]],.045,'#8d857a',.35,8,10);for(const y of [.8,2.4])cyl(.058,.058,.04,X+.05,y,z+.07,'#6d665c',.4,'plain',14);
   const pot=(x,zz,s,seed)=>{const q=K.chance(seed);lathe([[0,0],[.17,0],[.19,.03],[.235,.3],[.26,.31],[.26,.36],[.225,.36],[.2,.33],[0,.31]],x,0,zz,'#a35f3f',.12,'stucco',24,s);
    const leaf=new T.PlaneGeometry(.036,.082,1,4);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)/.082+.5;p.setX(i,p.getX(i)*(Math.sin(v*PI)*.9+.1));p.setZ(i,-.02*v*v)}leaf.computeVertexNormals()}
    for(let i=0;i<7;i++){const a=q()*6.28,h=.9+q()*1.3,bx=x+Math.cos(a)*.08*s,bz=zz+Math.sin(a)*.08*s,tx=x+Math.cos(a)*(.18+q()*.28),tz=Math.max(z+.05,zz+Math.sin(a)*.24-.12);const c=new T.CatmullRomCurve3([V(bx,.3*s,bz),V((bx+tx)/2,.3+h*.5,(bz+tz)/2),V(tx,.3+h,tz)]);put(new T.TubeGeometry(c,8,.008,5),at(0,0,0),'#4b3d2a',.05);
     for(let k=0;k<74;k++){const u=.12+q()*.88,p=c.getPoint(u);put(leaf,at(p.x+(q()-.5)*.13,p.y+(q()-.5)*.1,Math.max(z+.03,p.z+(q()-.5)*.13),q()*1.4-.9,q()*6.28,q()*.8-.4,.7+q()*.7),tone(q()<.1?'#d9d6c6':'#4f6b45',.35),.16)}}};
   pot(-1.62,z+.48,1.1,5);pot(2.75,z+.42,1.25,9);
   {const g=new T.PlaneGeometry(30,9,40,18);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.014*Math.sin(p.getX(i)*1.7)*Math.cos(p.getZ(i)*2.3));g.computeVertexNormals();put(g,at(0,-.035,z+4.45),'#5d5a48',.02,'earth')}
   for(const s of [-1,1])box(X+.2-door.w/2,.24,.05,s*(X+.2+door.w/2)/2,.1,z+.02,'#8d816c',.04,'stucco',{q:.015,n:6});
   for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<9;i++)box(.6+r()*.05,.235,.34+r()*.05,s*(X+.65+i*.66+(j%2)*.3),.12+j*.24,Z-.1,tone('#9c8f78',.28),.05,'stucco',{q:.03,n:2});
   const rr=K.chance(44);for(let row=0;row<34;row++){let x=-1.75+(rr()-.5)*.2;const zz=Z+1.5+row*.52;while(x<1.7){const w=.42+rr()*.5;put(pad(w-.035,.07,.485,.022,2),at(x+w/2,-.012+rr()*.012,zz+(rr()-.5)*.03,0,(rr()-.5)*.04,0),tone('#8f8574',.3),.24,'asphalt');x+=w}}
   const heater=(x,zz,y,ry)=>inside(at(x,y,zz,0,ry,0),()=>{box(1.9,.05,.95,0,.55,.35,'#27313d',.7,'plain',{rx:.62});cyl(.24,.24,1.15,0,1.12,-.22,'#b9bcb8',.4,'plain',22,{rz:PI/2});for(const s of [-.7,.7])for(const b of [-.35,.65])box(.03,b<0?.95:.28,.03,s,b<0?.47:.14,b,'#6d6a62',.3,'plain',{n:1})});
   heater(-2.6,-1.6,3.12,0);heater(.7,-2.1,3.12,0);P.heater=heater
  }
  here='bells';
  inside(at(P.bells.x,P.bells.y,Z+.2),()=>{box(.36,.64,.03,0,0,.012,'#8a6f42',.72,'plain',{q:.012,n:3});box(.335,.615,.012,0,0,.027,'#a98a52',.78,'plain',{q:.005});
   for(let i=0;i<10;i++){const y=.2585-i*.0575;box(.19,.036,.006,.045,y,.0345,'#cfc7b4',.35,'plain',{q:.0025});box(.205,.05,.004,.045,y,.0325,'#6d5733',.6);box(.055+(i*7%5)*.017,.006,.002,.012+(i*7%5)*.0085-.03,y,.0385,'#4a4338',.1);cyl(.0165,.0165,.012,-.11,y,.036,'#c0a266',.8,'plain',22,{rx:PI/2});put(new T.TorusGeometry(.0205,.0035,8,24),at(-.11,y,.033),'#6d5733',.7)}
   for(const a of [-1,1])for(const b of [-1,1])put(new T.SphereGeometry(.007,10,6),at(a*.152,b*.292,.033),'#6d5733',.7)});
  const leaf=(w,h,c)=>{box(w,h,.05,w/2,h/2+.008,0,c,.26,'wood',{q:.006});for(const s of [-1,1]){for(const [y,l] of [[.5,.7],[1.32,.74],[h-.3,.28]])box(w-.32,l,.014,w/2,y,s*.026,c,.3,'wood',{q:.006,n:2});box(.12,.018,.022,w-.12,1.05,s*.065,'#a89468',.85);cyl(.01,.01,.05,w-.075,1.05,s*.045,'#a89468',.8,'plain',10,{rx:PI/2});cyl(.026,.026,.01,w-.075,1.05,s*.03,'#a89468',.8,'plain',18,{rx:PI/2})}};
  here='leaf';leaf(door.w-.01,door.h-.02,'#4f6b5c');here='hallLeaf';leaf(hall.door[1]-hall.door[0]-.01,2.05,'#8f7b5a');
  P.leafM=k=>at(-door.w/2+.005,0,Z+.12,0,1.78*k,0);P.hallLeafM=k=>at(-X-.08,0,hall.door[1]-.005,0,PI/2+1.62*k,0);
  here='opp';
  {
   const {z,x0,x1,roof,ground}=opp,w=x1-x0,h=roof-ground+.5,c='#c2b59c',lv=[-5.15,-2.05,1.05];
   const ww=1.16,wh=1.4,holes=[];for(const y of lv)for(const x of opp.windows)holes.push([x-ww/2-x0,y-ground,x+ww/2-x0,y+wh-ground]);
   panel('ofront',[x0,ground,z],[w,0,0],[0,h,0],.125,c,.03,'stucco',holes);panel('oside',[x1,ground,z],[0,0,-9],[0,h,0],.3,c,.03,'stucco');panel('oside2',[x0,ground,z-9],[0,0,9],[0,h,0],.3,c,.03,'stucco');panel('oroof',[x0,roof,z],[w,0,0],[0,0,-9],.3,'#8f887a',.05,'asphalt');
   for(const y of [ground+3.02,ground+6.12])box(w+.06,.1,.09,(x0+x1)/2,y,z+.02,'#cbbfa6',.06,'stucco');box(w+.14,.09,.32,(x0+x1)/2,roof+.52,z-.02,'#cfc3aa',.08,'stucco');box(w+.03,.5,.2,(x0+x1)/2,roof+.25,z-.08,c,.03,'stucco');
   lv.forEach((y,f)=>opp.windows.forEach((x,i)=>{
    box(ww+.26,.075,.3,x,y-.03,z+.07,'#cbbfa6',.08,'stucco');box(ww+.2,.1,.12,x,y+wh+.05,z+.02,'#cbbfa6',.06,'stucco');for(const s of [-1,1]){box(.04,wh,.16,x+s*ww/2,y+wh/2,z-.07,'#cfc7b6',.1);box(.045,wh,.05,x+s*(ww/2-.04),y+wh/2,z-.1,'#d9d6cc',.35)}box(ww,.05,.05,x,y+.03,z-.1,'#d9d6cc',.35);box(ww,.05,.05,x,y+wh-.03,z-.1,'#d9d6cc',.35);box(.05,wh,.05,x,y+wh/2,z-.1,'#d9d6cc',.35);
    const shut=f===2?(i===opp.lone?0:[.28,0,.42,.12][i]):[.7,1,.35,1,.9,.2,1,.6][(f*4+i)%8],n=Math.round(shut*wh/.062);for(let k=0;k<n;k++)box(ww-.06,.052,.016,x,y+wh-.03-k*.062,z-.055,'#a9a595',.25,'plain',{n:1,rx:.12});
    if(!(f===2&&opp.glow.includes(x)))put(new T.PlaneGeometry(ww,wh),at(x,y+wh/2,z-.12),'#0d1420',.9)}));
   for(const [x,y] of [[-2,.55],[2.05,-2.5],[-4.3,-2.4],[4.35,.6]]){box(.82,.56,.3,x,y,z+.24,'#b6b3a8',.22,'plain',{q:.03,n:3});put(new T.TorusGeometry(.2,.012,6,28),at(x-.12,y,z+.395),'#77756c',.2);for(let k=1;k<4;k++)put(new T.TorusGeometry(.05*k,.006,5,24),at(x-.12,y,z+.395),'#77756c',.2);for(const s of [-.3,.3])box(.03,.03,.36,x+s,y-.3,z+.2,'#55524a',.3);tube([[x+.36,y-.1,z+.2],[x+.5,y-.2,z+.05],[x+.5,y-1.2,z+.03]],.018,'#a9a595',.2,10,6)}
   tube([[4.9,roof+.3,z+.08],[4.9,0,z+.08],[4.9,ground,z+.08]],.05,'#9a917f',.3,10,10);tube([[-5.2,roof,z+.05],[-5.2,-2,z+.05],[-5.2,ground+.6,z+.05]],.02,'#b98a3f',.3,8,8);
   for(const y of [.72,.66])tube([[.35,y,z+.42],[1,y-.045,z+.42],[1.65,y,z+.42]],.004,'#d9d6cc',.1,14,5);for(const x of [.35,1.65])box(.02,.02,.44,x,.69,z+.21,'#55524a',.3);
   box(1.3,2.3,.08,-6.3,ground+1.15,z+.01,'#4b3a2a',.3,'wood');box(1.6,.12,.7,-6.3,ground+2.5,z+.35,'#cbbfa6',.08,'stucco');
   P.heater(-4.6,z-2.4,roof,.1);P.heater(-1.2,z-3.2,roof,0);P.heater(2.6,z-2.2,roof,-.05);tube([[.9,roof,z-1.4],[.9,roof+1.7,z-1.4],[.9,roof+2.4,z-1.4]],.018,'#6d6a62',.3,4,6);for(let i=0;i<5;i++)tube([[.9-.45+i*.05,roof+1.55+i*.17,z-1.4],[.9,roof+1.55+i*.17,z-1.4],[.9+.45-i*.05,roof+1.55+i*.17,z-1.4]],.007,'#6d6a62',.3,2,5);
   panel('street',[-17,ground,-5.1],[34,0,0],[0,0,-5.9],.25,'#4c4a4a',.5,'asphalt');box(34,.14,1.1,0,ground+.05,-10.45,'#8d8677',.15,'terrazzo',{q:.03});box(34,.14,.9,0,ground+.05,-5.35,'#8d8677',.15,'terrazzo',{q:.03});
   for(const [x,y,zz] of P.lampStreet){const zp=-9.95;cyl(.05,.085,y-ground+.55,x,(ground+y+.55)/2,zp,'#2e3431',.4,'plain',14);cyl(.12,.15,.5,x,ground+.35,zp,'#2e3431',.4,'plain',14);tube([[x,y+.5,zp],[x,y+.75,zp+.35],[x,y+.7,zz-.15],[x,y+.33,zz]],.026,'#2e3431',.4,18,8);cyl(.05,.2,.1,x,y+.25,zz,'#2e3431',.4,'plain',22)}
   const car=(x,c1,s)=>inside(at(x,ground,-6.35,0,s*PI/2,0),()=>{const q=[[-2,.42],[-2.02,.62],[-1.9,.8],[-1.15,.92],[-.55,1.36],[.75,1.4],[1.45,.98],[1.95,.88],[2.02,.6],[2,.4]],sh=new T.Shape();q.forEach((a,i)=>i?sh.lineTo(...a):sh.moveTo(...a));const g=new T.ExtrudeGeometry(sh,{depth:1.42,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:3,curveSegments:4});g.translate(0,0,-.71);put(g,at(0,-.02,0,0,-PI/2,0),c1,.7);for(const a of [-1.25,1.25])for(const b of [-.74,.74])cyl(.31,.31,.2,b,.31,a,'#17171a',.2,'plain',20,{rz:PI/2});});
   inside(at(0,0,0),()=>{car(-7,'#59636b',1);car(-1.2,'#7a3b32',1);car(4.2,'#8d8d86',-1)})
  }
  here='far';
  {
   const q=K.chance(311),hill=(x,z)=>z<-5?-6.2+Math.pow(Math.max(0,-z-24)/60,1.35)*24*(1+.25*Math.sin(x*.05)):-6.2*K.ease(K.span(z,3.5,-5.2))+Math.max(0,Math.abs(x)-14)*-.05*K.span(z,0,30);
   P.ground=hill;
   const house=(x,z,w,d,h,c)=>{const y=hill(x,z)-1.5;put(new T.BoxGeometry(w,h+1.5,d),at(x,y+(h+1.5)/2,z,0,(q()-.5)*.16,0),tone(c||['#b9ae9b','#a99b86','#c2b7a4','#9d9488'][q()*4|0],.18),.02,'town');
    put(new T.BoxGeometry(w+.2,.25,d+.2),at(x,y+h+1.5,z),tone('#b3a994',.1),.02);if(q()<.75){put(new T.CylinderGeometry(.26,.26,1.1,10),at(x+(q()-.5)*w*.5,y+h+2.5,z,0,0,PI/2),'#a9aca8',.1);put(new T.BoxGeometry(1.6,.05,.9),at(x+(q()-.5)*w*.4,y+h+2,z+.5,.6),'#27313d',.3)}};
   house(11.6,-14.6,8.6,8,7.6);house(-13.2,-14.8,9,8,8.6);house(20.5,-13.5,7,7,9.6);house(-22.5,-14,8,7,7);
   for(const [zz,n,a] of [[-25,8,11],[-34,9,12],[-44,10,13],[-56,11,14],[-70,11,17]])for(let i=0;i<n;i++)house((i-(n-1)/2)*a+(q()-.5)*4,zz+(q()-.5)*4,6+q()*4,6+q()*3,5+q()*7);
   house(-15.6,2.2,6.4,7,5.6);house(12.6,1.6,7,7,4.4);house(21.5,3.4,7,7,5.6);house(-24.5,4.6,7,7,4.6);house(14.6,17.6,7,8,4.6);house(-13.4,18.4,7,7,5.2);
   const n=[56,76],g=new T.PlaneGeometry(128,128,n[0],n[1]);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)/64,z=p.getZ(i)/64;x=Math.sign(x)*Math.pow(Math.abs(x),1.7)*70;z=z<0?-Math.pow(-z,1.7)*92:Math.pow(z,1.5)*40;let y=hill(x,z)-.06;if(Math.abs(x)<X&&z<Z&&z>-Z-.4||x>-10.3&&x<0&&z<1&&z>-2)y=Math.min(y,-3);p.setXYZ(i,x,y,z)}g.computeVertexNormals();put(g,at(0,0,0),'#5d5a48',.02,'earth')
  }
  const atlas={w:512,h:0,row:0,x:0,cells:{}};
  const all=[];for(const [n,z] of Object.entries(zones))for(const p of z.panels){const U=V(...p.u),W=V(...p.v);p.len=[U.length(),W.length()];p.n=U.clone().cross(W).normalize();p.nx=Math.max(3,Math.ceil(p.len[0]/p.res)+1);p.ny=Math.max(3,Math.ceil(p.len[1]/p.res)+1);p.zone=n;all.push(p)}
  for(const p of [...all].sort((a,b)=>b.ny-a.ny||b.nx-a.nx||(a.name<b.name?-1:1))){if(atlas.x+p.nx>atlas.w){atlas.h+=atlas.row;atlas.x=0;atlas.row=0}p.px=atlas.x;p.py=atlas.h;atlas.x+=p.nx;atlas.row=Math.max(atlas.row,p.ny)}atlas.h+=atlas.row;
  const luv=(p,a,b)=>[(p.px+.5+a*(p.nx-1))/atlas.w,(p.py+.5+b*(p.ny-1))/atlas.h];
  const out={};
  for(const [n,z] of Object.entries(zones)){
   const pos=[],nor=[],col=[],look=[],idx=[],v=V(),nm=new T.Matrix3();
   for(const p of z.parts){const g=p.geo,o=pos.length/3,a=g.attributes.position,b=g.attributes.normal;nm.getNormalMatrix(p.m);const flip=p.m.determinant()<0;
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(p.m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);col.push(p.color.r,p.color.g,p.color.b);look.push(p.gloss,p.pat)}
    const q=g.index?Array.from(g.index.array):Array.from({length:a.count},(_,i)=>i);for(let i=0;i<q.length;i+=3)flip?idx.push(o+q[i],o+q[i+2],o+q[i+1]):idx.push(o+q[i],o+q[i+1],o+q[i+2])}
   const e={count:pos.length/3};
   if(idx.length){const g=e.geo=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('look',new T.Float32BufferAttribute(look,2));g.setIndex(idx)}
   if(z.panels.length){
    const P3=[],N3=[],C3=[],L2=[],UV=[],I=[];
    for(const p of z.panels){const cut=(len,k)=>[...new Set([0,len,...p.holes.flatMap(h=>[h[k],h[k+2]])])].filter(x=>x>=0&&x<=len+1e-6).sort((a,b)=>a-b),xs=cut(p.len[0],0),ys=cut(p.len[1],1),o=P3.length/3;
     for(const y of ys)for(const x of xs){const a=x/p.len[0],b=y/p.len[1];P3.push(p.o[0]+p.u[0]*a+p.v[0]*b,p.o[1]+p.u[1]*a+p.v[1]*b,p.o[2]+p.u[2]*a+p.v[2]*b);N3.push(p.n.x,p.n.y,p.n.z);C3.push(p.color.r,p.color.g,p.color.b);L2.push(p.gloss,p.pat);UV.push(...luv(p,a,b))}
     for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){const mx=(xs[i]+xs[i+1])/2,my=(ys[j]+ys[j+1])/2;if(p.holes.some(h=>mx>h[0]&&mx<h[2]&&my>h[1]&&my<h[3]))continue;const q=o+j*xs.length+i;I.push(q,q+1,q+xs.length,q+xs.length,q+1,q+xs.length+1)}}
    const g=e.flat=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P3,3));g.setAttribute('normal',new T.Float32BufferAttribute(N3,3));g.setAttribute('color',new T.Float32BufferAttribute(C3,3));g.setAttribute('look',new T.Float32BufferAttribute(L2,2));g.setAttribute('luv',new T.Float32BufferAttribute(UV,2));g.setIndex(I)
   }
   out[n]=e
  }
  return {zones:out,panels:all,atlas,rect:Object.fromEntries(all.map(p=>[p.name,[...luv(p,0,0),...luv(p,1,1)]])),PAT}
 }
})();
