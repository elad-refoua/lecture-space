
(() => {
 'use strict';
 const PI=Math.PI,LAND=2.55,D=[-.64,-.77],TURN=Math.asin(.64);
 const STEP=[0,1,2,3].map(i=>[2.6+D[0]*2.1*i,.51*(i+1),-8.6+D[1]*2.1*i]);
 const X=6.4,Z0=-4,Z1=8,H=3.7,LEAF=12.8/22,OPEN=LEAF*4,TOP=3.02,W=1920,HH=1080;
 const LAMP=[-.8,1.66,-.05],LAMP2=[-4,LAND+2.28,-18.35],GLOW=[-.86,.07,-.5];
 const TABLE=[-4,LAND,-17.3];
 const CLAY='#d0967c',OAK='#a87750',DARK='#5b3a24',AMBER='#c07a30',GREEN='#4f7263',BRASS='#d2a052';
 const POSES={amber:{talk:[.45,1.2,-.92],map:[3.05,1.75,-1.75]},green:{talk:[-2.05,1.2,.92],map:[-.6,.9,.3]},amber2:{up:[-2.5,-18.5,-.62]},green2:{up:[-5.5,-18.5,.62],busy:[-5.5,-18.5,-.85]}};
 const ROOM=new Set([null,'12','21','hospitality','better-questions']);
 function state(id,step){
  const open=!ROOM.has(id),map=id==='21',up=open&&id!=='23';
  return {open,hour:!open?0:id==='23'||id==='matrix'?.5:id==='25'||id==='twice'?.8:1,map:map||open,amber:map||open?'map':'talk',green:map||open?'map':'talk',green2:id==='twice'?'busy':'up',
   levels:[0,1,2,3,4].map(i=>!open?0:up?1:i<step?1:0),rail:up||id==='23'&&step>=2}
 }
 const LATE=['25b','flattery','25c','25d','three-empathies','three-empathies-cost','three-empathies-short','where-yes','where-yes-no-number'];
 const THERE={chairs:['12','hospitality'],stair:['matrix'],'same-answer':['twice'],care:['25',...LATE],label:['25b','flattery','25c','25d'],'kind-scale':['flattery','25c','25d'],needs9:['25c','25d']};
 const NAMES=new Set(['12','21','23','25','matrix','twice',...ROOM,...Object.values(THERE).flat()]);NAMES.delete(null);
 const HOURS=[
  {h:0,zenith:'#141d3a',middle:'#4d4468',horizon:'#d98a5a',glow:'#ff9a58',size:.42,stars:.1,fog:'#8a5f58',sky:'#4f5f92',sp:.62,last:'#ff8a4a',lp:.95,bands:.5},
  {h:.5,zenith:'#13204a',middle:'#3f4a80',horizon:'#c07a68',glow:'#f0885a',size:.36,stars:.28,fog:'#6d5a72',sky:'#5b74b8',sp:.6,last:'#ff8d5c',lp:.6,bands:.5},
  {h:.8,zenith:'#0d1738',middle:'#2a3768',horizon:'#7d5f7c',glow:'#b8687a',size:.34,stars:.6,fog:'#4c4c70',sky:'#627abf',sp:.74,last:'#d8788a',lp:.36,bands:.4},
  {h:1,zenith:'#091230',middle:'#1c2a58',horizon:'#4a5078',glow:'#77587a',size:.32,stars:.85,fog:'#3c4872',sky:'#5c78c2',sp:.8,last:'#8a6a98',lp:.24,bands:.32}];
 function hourAt(h,color){
  let i=0;while(i<HOURS.length-2&&h>HOURS[i+1].h)i++;const a=HOURS[i],b=HOURS[i+1],k=Math.max(0,Math.min(1,(h-a.h)/(b.h-a.h))),o={};
  for(const n of Object.keys(a))o[n]=typeof a[n]==='number'?a[n]+(b[n]-a[n])*k:color(a[n]).lerp(color(b[n]),k);return o
 }
 function frame({eye,aim,fov,rect:[x,y,w],d},base=0){
  const f=[aim[0]-eye[0],aim[1]-eye[1],aim[2]-eye[2]],n=Math.hypot(...f);f.forEach((v,i)=>f[i]=v/n);const q=Math.hypot(f[0],f[2]),r=[-f[2]/q,0,f[0]/q],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],k=HH/2/Math.tan(fov*PI/360);
  const at=(px,py,dd)=>[0,1,2].map(i=>eye[i]+f[i]*dd+r[i]*(px-W/2)/k*dd+u[i]*(HH/2-py)/k*dd),c=at(x+w/2,y+w*9/32,d),low=p=>[p[0],p[1]-base,p[2]];
  return {sheet:{at:low(c),yaw:Math.atan2(-f[0],-f[2]),width:w/k*d},pane:{eye:low(eye),aim:low(aim),fov},at}
 }
 window.JourneyWorlds.meeting={create(ctx,options={}){
  const K=window.JourneyKit,{T,V,chance,merge,color,damp,clamp}=K,M=window.MeetingMatter,U=M.light,pad=M.pad,cyl=M.cyl;
  const root=new T.Group(),inside=new T.Group(),outside=new T.Group(),r=chance(2312);root.add(inside,outside);
  const heaps=[],heap=(kind,where,group,o={})=>{const h=M.heap(kind,heaps.length+1);h.where=where;h.group=group;h.name=(o.name||kind)+'-'+where;h.o=o;heaps.push(h);return h};
  const boxes=[],block=(x,y,z,w,h,d,yaw=0,of)=>boxes.push({at:[x,y,z],size:[w,h,d],yaw,of});
  const cuts=M.cuts,flip=a=>a.map(v=>-v).reverse();
  const clay=heap('clay','room',inside),oak=heap('oak','room',inside),floor=heap('planks','room',inside),stone=heap('stone','room',inside);
  floor.add(M.sheet(cuts(-X,X,.42,[],-.8,3.4,.13),cuts(-Z1,-Z0,.42,[],-.9,2.6,.13)),[0,0,0],'#a97b62',{turn:[-PI/2,0,0]});
  const WIN=[.1,.95,3.3,2.72];
  const inWin=(a,y)=>a>-WIN[2]&&a<-WIN[0]&&y>WIN[1]&&y<WIN[3];
  clay.add(M.sheet(cuts(-Z1,-Z0,.3,[-WIN[2],-WIN[0]]),cuts(0,H,.24,[WIN[1],WIN[3]]),inWin),[-X,0,0],CLAY,{turn:[0,PI/2,0]});
  clay.add(M.sheet(cuts(Z0,Z1,.34),cuts(0,H,.28)),[X,0,0],CLAY,{turn:[0,-PI/2,0]});
  const arch=(x,y)=>y<2.3?Math.abs(x)<1.44:Math.hypot(x,y-2.3)<1.5;
  clay.add(M.sheet(cuts(-X,X,.34,[],0,1.8,.12),cuts(0,H,.3,[],2.9,1,.12),arch),[0,0,Z1],CLAY,{turn:[0,PI,0]});
  clay.add(M.sheet(cuts(-X,X,.3,[],-.8,2.4,.18),cuts(Z0,Z1,.3,[],0,2.4,.18)),[0,H,0],'#d3a987',{turn:[PI/2,0,0]});
  clay.add(M.sheet(cuts(-X,X,.3),cuts(TOP,H,.2)),[0,0,Z0],CLAY);
  const zm=(WIN[0]+WIN[2])/2,ym=(WIN[1]+WIN[3])/2,ww=WIN[2]-WIN[0],wh=WIN[3]-WIN[1];
  for(const [z,t] of [[WIN[0],0],[WIN[2],PI]])clay.add(M.sheet(cuts(-.24,.24,.12),cuts(-wh/2,wh/2,.25)),[-X-.24,ym,z],CLAY,{turn:[0,t,0]});
  clay.add(M.sheet(cuts(-.24,.24,.12),cuts(-ww/2,ww/2,.25)),[-X-.24,WIN[3],zm],CLAY,{turn:[PI/2,0,0]});
  stone.add(pad(.62,.07,ww+.16,.02,3),[-X-.17,WIN[1]-.02,zm],'#cdb794');
  for(const k of [0,1,2,3])oak.box(.07,wh,k%3?.045:.075,-X-.4,ym,WIN[0]+ww*k/3,DARK);for(const k of [0,1,2])oak.box(.06,k%2?.045:.075,ww,-X-.4,WIN[1]+.02+(wh-.04)*k/2,zm,DARK);
  for(let i=0;i<8;i++){const z=Z0+.85+i*1.5;oak.add(pad(2*X,.24,.2,.018,2),[0,H-.12,z],'#9a6a42',{vary:.09});block(0,H-.12,z,2*X,.24,.2)}
  for(const s of [-1,1])oak.box(.1,.16,Z1-Z0,s*(X-.05),H-.32,(Z0+Z1)/2,'#6d4529');
  for(const s of [-1,1])stone.box(.05,.13,Z1-Z0,s*(X-.025),.065,(Z0+Z1)/2,'#a8886a');for(const s of [-1,1])stone.box(X-1.75,.13,.05,s*(X+1.75)/2,.065,Z1-.025,'#a8886a');
  for(let i=0;i<15;i++){const a=(i+.5)/15*PI;stone.add(pad(.42,.285,.62,.03,2),[Math.cos(a)*1.47,2.3+Math.sin(a)*1.47,Z1+.18],'#c9ad86',{turn:[0,0,a],vary:.12})}
  for(const s of [-1,1])for(let j=0;j<6;j++)stone.add(pad(.42+(j%2)*.08,.375,.62,.03,2),[s*(1.47+(j%2)*.03),.195+j*.383,Z1+.18],'#c9ad86',{vary:.12});
  const leafParts=(h,x,z=0,o={})=>{h.box(LEAF-.006,TOP-.02,.03,x,TOP/2,z-.045,'#7a5232',{...o,vary:.05});for(let k=0;k<7;k++)h.box(LEAF/7*.56,TOP-.02,.045,x-LEAF/2+LEAF*(k+.5)/7,TOP/2,z-.01,OAK,{...o,vary:.13})};
  for(let i=0;i<22;i++)if(i<7||i>14)leafParts(oak,-X+LEAF*(i+.5),Z0);
  oak.box(2*X,.26,.16,0,TOP+.09,Z0+.02,'#8a5a36');for(const s of [-1,1])oak.box(X-OPEN+.02,TOP+.04,.05,s*(X+OPEN)/2,TOP/2+.02,Z0-.085,'#3a2618');
  const shut=heap('oak','room',inside,{name:'shut'});shut.box(2*OPEN+.06,TOP+.04,.04,0,TOP/2+.02,Z0-.1,'#3a2618');
  const leaves=[];for(let i=0;i<8;i++){const h=heap('oak','room',null,{name:'leaf'+i});leafParts(h,0);h.at=[-OPEN+LEAF*(i+.5),0,Z0];leaves.push(h)}
  oak.add(cyl(.013,.02,1.42,10),[LAMP[0],.74,LAMP[2]],'#8a5a34');const metal=[{geo:new T.CylinderGeometry(.17,.19,.028,32),at:[LAMP[0],.014,LAMP[2]],color:BRASS},{geo:new T.CylinderGeometry(.018,.018,.2,12),at:[LAMP[0],1.52,LAMP[2]],color:BRASS}];
  const shade=new T.Mesh(M.lathe([[.29,-.17],[.285,-.165],[.165,.2],[.17,.205]],40),M.lit('#ffb765',{level:2.5,hot:.42}));shade.position.set(...LAMP);inside.add(shade);
  const rug=heap('wool','room',inside,{name:'rug'}),RUG=['#7d3a2b','#7d3a2b','#cfa273','#7d3a2b','#99523a','#99523a','#99523a','#9c563d','#9c563d','#a05a40','#a05a40','#a05a40','#a05a40'];
  RUG.forEach((c,i)=>{const a=2*(1-i/RUG.length),b=2*(1-(i+1)/RUG.length),g=new T.RingGeometry(b,a,64,1),p=g.attributes.position,q=[];for(let k=0;k<p.count;k++)q.push(p.getX(k),p.getY(k));g.setAttribute('uv',new T.Float32BufferAttribute(q,2));g.keep=[1,1];rug.add(g,[-.8,.018,1.2],c,{turn:[-PI/2,0,0]})});
  {const g=M.cyl(2,2,.018,64,true);rug.add(g,[-.8,.009,1.2],'#6e2c22')}
  const roll=heap('wool','room',inside,{name:'roll'});roll.add(cyl(.17,.17,3.9,22),[-2.2,.17,-3.2],'#8a3b2a',{turn:[0,.06,PI/2]});for(const k of [-1,1])roll.add(new T.TorusGeometry(.1,.028,6,20),[-2.2+k*1.95,.17,-3.2-k*.117],'#c98a5a',{turn:[0,PI/2+.06,0]});
  const inlay=heap('oak','room',inside,{name:'inlay'}),MAP=[-.6,.9,3,2.1];
  [[-1,-1,'#8d5a3a'],[1,-1,'#b07c4a'],[-1,1,'#7b5a44'],[1,1,'#a5845c']].forEach(([a,b,c],i)=>inlay.add(M.sheet(cuts(0,3,.2),cuts(0,2.1,.2)),[MAP[0]+(a<0?-3:0),.004,MAP[1]+(b<0?0:2.1)],c,{turn:[-PI/2,0,0]}));
  const brassFlat=[{geo:new T.BoxGeometry(6,.006,.03),at:[MAP[0],.005,MAP[1]],color:BRASS},{geo:new T.BoxGeometry(.03,.006,4.2),at:[MAP[0],.005,MAP[1]],color:BRASS},...[-1,1].flatMap(s=>[{geo:new T.BoxGeometry(6.03,.006,.018),at:[MAP[0],.005,MAP[1]+s*2.1],color:BRASS},{geo:new T.BoxGeometry(.018,.006,4.2),at:[MAP[0]+s*3,.005,MAP[1]],color:BRASS}])];
  const brassy=new T.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.36}),noShade=m=>Object.assign(m,{castShadow:false,receiveShadow:false});
  const lines=noShade(merge(brassFlat,brassy));inside.add(lines,noShade(merge(metal,brassy)));
  const wall=heap('clay','air',outside,{name:'walls'}),brick=heap('brick','air',outside,{lamp0:true}),deck=heap('planks','air',outside,{name:'deck'}),wood=heap('oak','air',outside,{name:'wood',lamp0:true}),coping=heap('stone','air',outside,{name:'coping'});
  const shell=heap('clay','air',root,{name:'shell'}),out=(xs,ys,at,turn,gone)=>shell.add(M.sheet(xs,ys,gone),at,'#bb8a66',{turn});
  const XO=X+.42,ZB=Z0-.36,ZF=Z1+.42;
  out(cuts(Z0-.36,ZF,.8,[WIN[0],WIN[2]]),cuts(-.3,4.15,.6,[WIN[1],WIN[3]]),[-XO,0,0],[0,-PI/2,0],(a,y)=>a>WIN[0]&&a<WIN[2]&&y>WIN[1]&&y<WIN[3]);
  out(cuts(-ZF,-ZB,.9),cuts(-.3,4.15,.7),[XO,0,0],[0,PI/2,0]);
  out(cuts(-XO,XO,.5,[],0,1.8,.12),cuts(-.3,4.15,.4,[],3,1,.12),[0,0,ZF],[0,0,0],arch);
  shell.add(M.sheet(cuts(-XO+.3,XO-.3,.7,[],0,0),cuts(-ZF+.3,-ZB-.3,.7)),[0,4.02,0],'#a87a5c',{turn:[-PI/2,0,0]});
  for(const s of [-1,1]){shell.box(.34,.36,ZF-ZB,s*(XO-.17),4.18,(ZF+ZB)/2,'#c49873');shell.box(2*XO,.36,.34,0,4.18,s>0?ZF-.17:ZB+.17,'#c49873')}
  const back=heap('clay','air',root,{name:'back'});
  back.add(M.sheet(cuts(-XO,XO,.36,[-OPEN,OPEN]),cuts(-.3,4.15,.3,[TOP]),(x,y)=>Math.abs(x)<OPEN&&y<TOP),[0,0,ZB],CLAY,{turn:[0,PI,0]});
  for(const s of [-1,1])clay.add(M.sheet(cuts(-.18,.18,.12),cuts(0,TOP,.25)),[s*OPEN,0,(Z0+ZB)/2],CLAY,{turn:[0,-s*PI/2,0]});
  clay.add(M.sheet(cuts(-OPEN,OPEN,.3),cuts(-.18,.18,.12)),[0,TOP,(Z0+ZB)/2],CLAY,{turn:[PI/2,0,0]});
  floor.add(M.sheet(cuts(-OPEN,OPEN,.3),cuts(-.18,.18,.12)),[0,0,(Z0+ZB)/2],'#a8734a',{turn:[-PI/2,0,0]});
  wood.box(2*OPEN+.7,.26,.12,0,TOP+.13,ZB-.05,'#7a4d2d');
  block(0,1.93,(ZF+ZB)/2,2*XO,4.16,ZF-ZB);
  const CX0=-9.8,CX1=8.4,CZ=-16;
  brick.add(M.sheet(cuts(CX0,CX1,.45,[],1,5,.24),cuts(-ZB,-CZ,.45,[],9.5,5,.24),(x,y)=>x<1.2&&y>14.5),[0,0,0],'#9d6c53',{turn:[-PI/2,0,0]});
  const low=(x0,z0,x1,z1,h=1)=>{const l=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(-(z1-z0),x1-x0),x=(x0+x1)/2,z=(z0+z1)/2;for(const s of [0,PI])wall.add(M.sheet(cuts(-l/2,l/2,.45),cuts(0,h,.3)),[x+Math.sin(yaw+s)*.15,0,z+Math.cos(yaw+s)*.15],CLAY,{turn:[0,yaw+s,0]});for(let i=0,n=Math.max(1,Math.round(l/.7));i<n;i++){const u=((i+.5)/n-.5)*l;coping.add(pad(l/n-.012,.09,.42,.02,2),[x+u*Math.cos(yaw),h+.045,z-u*Math.sin(yaw)],'#c4a884',{turn:[0,yaw,0],vary:.1})}block(x,h/2,z,l,h,.3,yaw)};
  low(CX0,ZB,CX0,-14.3);low(CX1,ZB,CX1,CZ);low(1.45,CZ,CX1,CZ);
  const at3=(i,x,y,z)=>{const s=STEP[i],c=Math.cos(TURN),n=Math.sin(TURN);return [s[0]+x*c+z*n,y,s[2]-x*n+z*c]};
  const level=[];
  for(let i=0;i<4;i++){
   const h=.51*(i+1);wood.add(pad(2.86,.05,2.12,.012,2),at3(i,0,h-.025,0),'#a8784a',{turn:[0,TURN,0],grain:'x'});deck.add(M.sheet(cuts(-1.42,1.42,.2),cuts(-1.05,1.05,.2)),at3(i,0,h+.002,0),['#b98a58','#b58555','#b08050','#ab7b4c'][i],{turn:[-PI/2,TURN,0],order:'YXZ'});
   for(const [w,x,z,t] of [[2.8,0,1,0],[2.8,0,-1,PI],[2,1.4,0,PI/2],[2,-1.4,0,-PI/2]]){const lowEdge=z>0&&!t&&i?h-.53:0,hh=h-.05-lowEdge,n=Math.round(w/.1);
    if(z>0&&!t){wood.add(new T.BoxGeometry(w,hh,.03),at3(i,x,lowEdge+hh/2,z-.02),'#b98c62',{turn:[0,TURN,0],grain:'x'});continue}
    wood.add(new T.BoxGeometry(w,hh,.02),at3(i,x*.985,hh/2,z*.98),'#5b3a24',{turn:[0,TURN+t,0],grain:'y'});
    for(let k=0;k<n;k++){const u=((k+.5)/n-.5)*w;wood.add(new T.BoxGeometry(.058,hh,.035),at3(i,x+(t%PI?0:u),hh/2,z+(t%PI?u:0)),'#8f5f3a',{turn:[0,TURN+t,0],grain:'y',vary:.12})}}
   for(let k=0;k<2;k++){const y=(i?STEP[i-1][1]:0)+.17*(k+1),z=1+.3*(2-k)-.15;wood.add(pad(1.05,.045,.34,.01,2),at3(i,.72,y-.022,z),'#a8784a',{turn:[0,TURN,0],grain:'x'});wood.add(new T.BoxGeometry(1,.13,.02),at3(i,.72,y-.11,z+.13),'#a87c55',{turn:[0,TURN,0],grain:'x'})}
   block(...at3(i,0,h/2-.03,0),2.7,h-.06,1.9,TURN)
  }
  {const s=new T.Shape([[-3.3,-13.2],[-1.85,-14.35],[-3.3,-14.35]].map(([x,z])=>new T.Vector2(x,-z)));deck.add(new T.ShapeGeometry(s),[0,2.036,0],'#ab7b4c',{turn:[-PI/2,0,0]})}
  const LX0=-9.2,LX1=1.3,LZ0=-22.3,LZ1=-14.3;
  deck.add(M.sheet(cuts(LX0,LX1,.42,[],-4,2.6,.15),cuts(-LZ1,-LZ0,.42,[],18.2,2.2,.15)),[0,LAND,0],'#b08050',{turn:[-PI/2,0,0]});
  wall.add(M.sheet(cuts(LX0,LX1,.4),cuts(0,LAND,.3)),[0,0,LZ1],CLAY);for(const s of [-1,1])wall.add(M.sheet(cuts(-(LZ1-LZ0)/2,(LZ1-LZ0)/2,.6),cuts(-4,LAND,.6)),[s<0?LX0:LX1,0,(LZ0+LZ1)/2],CLAY,{turn:[0,s*PI/2,0]});wall.add(M.sheet(cuts(LX0,LX1,.8),cuts(-6,LAND,.8)),[0,0,LZ0],CLAY,{turn:[0,PI,0]});
  wood.add(pad(LX1-LX0+.1,.07,.14,.015,2),[(LX0+LX1)/2,LAND-.03,LZ1+.03],'#8a5a36');block((LX0+LX1)/2,LAND/2,(LZ0+LZ1)/2,LX1-LX0,LAND-.01,LZ1-LZ0);
  for(let k=0;k<2;k++){const y=2.04+.17*(k+1),z=LZ1+.3*(2-k)-.12;wood.add(pad(1,.045,.34,.01,2),[-1.75,y-.022,z],'#a8784a',{grain:'x'});wood.box(.95,.13,.02,-1.75,y-.11,z+.13,'#7a4d2d',{grain:'x'})}
  const rods=[],rail=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(-(z1-z0),x1-x0),n=Math.round(l/1.32),x=(x0+x1)/2,z=(z0+z1)/2;wood.add(pad(l+.12,.05,.15,.018,2),[x,LAND+.965,z],'#9a6a40',{turn:[0,yaw,0]});for(let i=0;i<=n;i++){const u=i/n;wood.add(new T.BoxGeometry(.055,.95,.055),[x0+(x1-x0)*u,LAND+.475,z0+(z1-z0)*u],'#7a4d2d',{turn:[0,yaw,0]})}for(let k=0;k<5;k++)rods.push({geo:new T.CylinderGeometry(.007,.007,l,6),at:[x,LAND+.16+k*.155,z],turn:[0,yaw,PI/2],color:BRASS});block(x,LAND+.965,z,l,.05,.15,yaw)};
  rail(LX0+.12,LZ0+.1,LX1-.1,LZ0+.1);rail(LX0+.12,LZ1-.2,LX0+.12,LZ0+.1);rail(LX1-.1,LZ1-.2,LX1-.1,LZ0+.1);
  wood.add(pad(2.5,.05,.56,.016,3),[TABLE[0],LAND+.695,TABLE[2]],'#9a6438');for(const s of [-1,1]){for(const q of [-1,1])wood.add(cyl(.026,.018,.68,10),[TABLE[0]+s*1.05,LAND+.335,TABLE[2]+q*.18],'#6d4427',{turn:[q*.07,0,-s*.07]});wood.box(.04,.05,.42,TABLE[0]+s*1.03,LAND+.64,TABLE[2],'#6d4427')}wood.box(2.06,.04,.05,TABLE[0],LAND+.64,TABLE[2],'#6d4427');
  block(TABLE[0],LAND+.695,TABLE[2],2.5,.05,.56);
  wood.add(M.tube([[-4,LAND,-20.1],[-4,LAND+1.1,-20.12],[-4,LAND+2.3,-20.0],[-4,LAND+2.86,-19.5],[-4,LAND+2.95,-18.9],[-4,LAND+2.72,-18.45],[-4,LAND+2.56,-18.36]],.034,34,8),[0,0,0],'#6d4427');wood.add(cyl(.2,.24,.06,28),[-4,LAND+.03,-20.1],'#5b3a24');rods.push({geo:new T.CylinderGeometry(.05,.03,.1,16),at:[-4,LAND+2.52,-18.35],color:BRASS});
  block(-4,LAND+1.3,-20.1,.08,2.6,.08);
  const petal=new T.LatheGeometry(Array.from({length:13},(_,i)=>{const k=i/12;return new T.Vector2(.065+.245*Math.sin(k*PI/2)**.9,.2-.36*(1-Math.cos(k*PI/2)))}),14,.05,2*PI/3-.1),shade2=new T.Group(),petals=[0,1,2].map(i=>{const p=new T.Mesh(petal,i?petals0():M.lit('#ffc074',{level:2.2,hot:.35}));p.rotation.y=i*2*PI/3+.4;shade2.add(p);return p});
  function petals0(){return M.lit('#ffc074',{level:2.2,hot:.35})}
  const bulb=new T.Mesh(new T.SphereGeometry(.055,14,10),new T.MeshBasicMaterial({color:color('#ffd9a0').multiplyScalar(5)}));shade2.add(bulb);shade2.position.set(...LAMP2);outside.add(shade2);
  outside.add(noShade(merge(rods,brassy)));
  {const run=[];for(const s of [-1,1]){const p=[1,2,3].map(i=>at3(i,s*1.36,.51*(i+1)+.92,i===1?.95:0));p.push(s<0?[-3.32,LAND+.92,-14.5]:[-.95,LAND+.92,-14.5]);run.push({geo:new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q)),false,'centripetal'),30,.019,7),color:BRASS});{const e=p[3];run.push({geo:new T.CylinderGeometry(.012,.012,.92,7),at:[e[0],LAND+.46,e[2]],color:BRASS})}for(const i of [1,2,3])for(const z of i===1?[.95,-.7]:[0]){const q=at3(i,s*1.36,0,z);run.push({geo:new T.CylinderGeometry(.012,.012,.92,7),at:[q[0],.51*(i+1)+.46+(z<0?.14:0),q[2]],scale:[1,z<0?1.3:1,1],color:BRASS})}}
   parts0.stairRail=noShade(merge(run,brassy));outside.add(parts0.stairRail)}
  {const pieces=[],edge=(i,geo,at,turn)=>pieces.push({i,geo,at,turn});
   const ribbon=(pts,w)=>{const pos=[],idx=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];pos.push(p[0]+n[0],p[1]+n[1],0,p[0]-n[0],p[1]-n[1],0);if(i)idx.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
   const arc=(x,y,rx,ry,a,b,n=14)=>Array.from({length:n+1},(_,k)=>{const t=(a+(b-a)*k/n)*PI/180;return [x+rx*Math.cos(t),y+ry*Math.sin(t)]});
   const GLYPH={S:[[...arc(0,.09,.085,.075,35,270),...arc(0,-.075,.095,.09,90,-145).slice(1)]],M:[[[-.13,-.165],[-.13,.165]],[[-.13,.15],[0,-.06]],[[0,-.06],[.13,.15]],[[.13,.165],[.13,-.165]]],A:[[[-.13,-.165],[0,.165]],[[0,.165],[.13,-.165]],[[-.08,-.05],[.08,-.05]]],R:[[[-.09,-.165],[-.09,.165]],[[-.09,.148],[.01,.148],...arc(.01,.068,.085,.08,90,-90),[-.09,-.012]],[[.0,-.012],[.1,-.165]]],T:[[[-.125,.148],[.125,.148]],[[0,.148],[0,-.165]]]};
   'SMART'.split('').forEach((c,i)=>{const y=.51*(i+1)-.275,p=i<4?at3(i,-.62,y,1.004):[-2.95,y,LZ1+.012];for(const s of GLYPH[c])edge(i,ribbon(s,.045),p,[0,i<4?TURN:0,0]);
    if(i<4){edge(i,new T.BoxGeometry(2.88,.024,.016),at3(i,0,.51*(i+1)-.012,1.062),[0,TURN,0]);for(const s of [-1,1])edge(i,new T.BoxGeometry(.016,.024,2.13),at3(i,s*1.432,.51*(i+1)-.012,0),[0,TURN,0])}
    else edge(4,new T.BoxGeometry(LX1-LX0,.024,.016),[(LX0+LX1)/2,LAND-.012,LZ1+.104],[0,0,0])});
   const h=M.heap('plain',99);for(const p of pieces)h.add(p.geo.attributes.uv?p.geo:Object.assign(p.geo,{keep:undefined}),p.at,BRASS,{turn:p.turn,level:p.i});const g=h.geometry();
   parts0.levels={value:[0,0,0,0,0]};const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lit:parts0.levels,sky:U.sky,c:{value:color('#d9a659')}},vertexShader:'attribute float level;uniform float lit[5];varying float k;void main(){int i=int(level+.5);k=i==0?lit[0]:i==1?lit[1]:i==2?lit[2]:i==3?lit[3]:lit[4];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float k;uniform vec3 c,sky;void main(){gl_FragColor=vec4(c*(sky*.7+vec3(.36,.31,.25)+k*vec3(1.6,1.25,.85)),1.);}'});outside.add(new T.Mesh(g,m))}
  const body=M.heap('wool',7),legs=M.heap('oak',8);
  {const b=(g,at,turn=[0,0,0])=>body.add(g,at,'#ffffff',{turn}),lean=-.2;
   b(M.bend(pad(.76,.2,.74,.055,5),v=>{v.y+=.012*Math.cos(v.x*3)}),[0,.29,0]);
   b(M.bend(pad(.575,.17,.64,.07,9,.022),v=>{if(v.y>0){const q=Math.exp(-((v.x/.17)**2+((v.z+.03)/.19)**2));v.y-=.034*q}if(v.z>.2)v.y-=(v.z-.2)*.12}),[0,.455,.055]);
   const curve=v=>{v.z+=.34*v.x*v.x;v.x*=1-.1*Math.max(0,v.y)};
   b(M.bend(pad(.8,.72,.15,.065,9),curve),[0,.68,-.355],[lean,0,0]);
   b(M.bend(pad(.56,.44,.15,.065,8,.026),v=>{curve(v);v.z-=.02*Math.exp(-((v.x/.14)**2+((v.y+.06)/.13)**2))*(v.z>0?1:0)}),[0,.735,-.235],[lean-.02,0,0]);
   for(const s of [-1,1])b(M.bend(pad(.135,.4,.72,.06,7),v=>{v.x+=s*.05*(v.y+.2);v.y+=.035*Math.max(0,-v.z)-.025*Math.max(0,v.z);if(v.y>.1)v.x*=1.08}),[s*.42,.455,.0]);
   const seam=Array.from({length:28},(_,i)=>{const a=i/28*2*PI,c=Math.cos(a),q=Math.sin(a),k=.62;return [.272*Math.sign(c)*Math.abs(c)**k,0,.305*Math.sign(q)*Math.abs(q)**k]});body.add(M.tube(seam,.008,56,5,true),[0,.508,.055],'#c9c9c9');
   for(const s of [-1,1])for(const q of [-1,1])legs.add(cyl(.024,.014,.21,10),[s*.32,.1,q*.29],'#6d4427',{turn:[q*.16,0,-s*.16]})}
  const bodyGeo=body.geometry(),legGeo=legs.geometry(),chairBoxes=([x,z,yaw],y,of)=>{const c=Math.cos(yaw),s=Math.sin(yaw),B=(px,py,pz,w,h,d)=>({at:[x+px*c+pz*s,y+py,z-px*s+pz*c],size:[w,h,d],yaw,of});return [B(0,.33,.03,.72,.36,.66),B(0,.7,-.4,.76,.66,.13),B(-.42,.45,0,.12,.38,.68),B(.42,.45,0,.12,.38,.68)]};
  const chairs={};
  for(const [n,c,y] of [['amber',AMBER,0],['green',GREEN,0],['amber2',AMBER,LAND],['green2',GREEN,LAND]]){
   const g=new T.Group(),make=(src,m)=>{const q=new T.BufferGeometry();for(const a of ['position','normal','uv','color'])q.setAttribute(a,src.getAttribute(a));q.setIndex(src.index);const o=new T.Mesh(q,m);g.add(o);return o},wool=M.stuff('wool');wool.uniforms.tint.value=color(c);
   chairs[n]={group:g,y,meshes:[make(bodyGeo,wool),make(legGeo,M.stuff('oak'))],kept:{},pose:null};(y?outside:inside).add(g)}
  const N1=K.chance(5),wave=(()=>{const a=Array.from({length:7},()=>[N1()*6.28,N1()*6.28,.6+N1()]);return (x,z,f)=>{let s=0;a.forEach(([p,q,w],i)=>{const k=f*(1+i*.62);s+=Math.sin(x*k*Math.cos(q)+z*k*Math.sin(q)+p)*w/(1+i*.7)});return s/4}})();
  const height=(x,z)=>{const dx=Math.max(0,-15-x,x-13),dz=Math.max(0,-25-z,z-24),d=Math.hypot(dx,dz),south=clamp((-z-20)/60);let y=-.07-(26+16*south)*M.smooth(0,95,d)-.5*M.smooth(0,6,d);y+=M.smooth(8,60,d)*4*wave(x,z,.045);y+=M.smooth(90,330,d)*(58+26*wave(x,z,.013));return y+M.smooth(30,120,d)*19*(1-Math.sqrt(wave(x+60,z,.021)**2+.012)*2.2)-M.smooth(30,120,d)*9};
  const land=M.heap('stone',3);{const rs=[0,7,12,16,19,22,25,28,32,37,43,50,58,67,77,88,100,114,130,148,168,190,216,246,280,320,370,430,500],na=152,pos=[],nor=[],uv=[],col=[],idx=[],c0=color('#6d6b4a'),c1=color('#3f4a3c'),c2=color('#8f7a55'),c=color(0);
   rs.forEach((q,j)=>{for(let i=0;i<=na;i++){const a=i/na*2*PI,x=-2+Math.sin(a)*q,z=-8-Math.cos(a)*q,e=Math.max(.8,q*.02),y=height(x,z),n=V(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize();pos.push(x,y,z);nor.push(n.x,n.y,n.z);uv.push(x*.12,z*.12);c.copy(c0).lerp(c1,clamp(.5+.8*wave(x+40,z,.06))).lerp(c2,clamp(.7*wave(x,z+90,.1)));col.push(c.r,c.g,c.b)}});
   for(let j=0;j<rs.length-1;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+na+1;idx.push(a,a+1,b,b,a+1,b+1)}
   const g=new T.BufferGeometry();for(const [n,a,s] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(idx);const n=pos.length/3,b=new Float32Array(n*4),m=new Float32Array(n*3),G=V(...GLOW).normalize();for(let i=0;i<n;i++){const s=.62+.38*nor[i*3+1],l=Math.max(0,nor[i*3]*G.x+nor[i*3+1]*G.y+nor[i*3+2]*G.z+.12)*1.7;b[i*4+2]=m[i*3]=s;b[i*4+3]=m[i*3+1]=l}
   g.setAttribute('bake',new T.BufferAttribute(b,4));g.setAttribute('more',new T.BufferAttribute(m,3));root.add(new T.Mesh(g,M.stuff('stone',{s:[1,1],bump:0,gloss:0})))}
  const green=heap('plain','air',root,{name:'cypress',gloss:0}),cypress=(x,z,h,far)=>{const a=far?7:18,b=far?5:12,g=new T.LatheGeometry(Array.from({length:a},(_,i)=>{const t=i/(a-1);return new T.Vector2(.105*Math.pow(Math.sin(PI*Math.pow(clamp((t+.02)/1.02),.5)),.8)+.002,t)}),b),p=g.attributes.position;for(let i=0;i<p.count;i++){const c=(i/a|0)%b,t=(i%a)/a,q=1+(far?.12:.09*Math.sin(c*2.1+t*23+x)+.07*Math.sin(c*3.7-t*41));p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}g.computeVertexNormals();green.add(g,[x,height(x,z)-.2,z],far?'#33452f':'#4a5f42',{scale:h,turn:[0,r()*6,0],vary:.2})};
  for(const [x,z,h] of [[-13.6,-10.2,6.6],[-15.2,-12.4,7.8],[-13.2,-13.4,5.4],[-17.5,-15.5,8.4],[-20,9.8,7.6],[11.4,-15.5,7.4],[12.8,-13.2,6.2],[13.6,-17.4,8.2],[12.2,-1.2,7],[14,3.4,8],[-19,-19,8],[-21,-22,9],[17,-27,8.5],[19.5,-25,7.4],[22,-31,9]])cypress(x,z,h);
  for(let i=0;i<46;i++){const a=(r()-.5)*2.7,q=48+r()*110,x=-2+Math.sin(a)*q,z=-8-Math.cos(a)*q;cypress(x,z,6+r()*7,1)}
  const tree=heap('plain','air',outside,{name:'tree',gloss:0,side:T.DoubleSide}),bark=[[6.4,0,-12.6],[6.3,.8,-12.55],[6.45,1.7,-12.7],[6.2,2.5,-12.5]];
  wood.add(M.tube(bark,.13,16,8),[0,0,0],'#5d4a3a');for(const [x,y,z] of [[5,3.7,-12],[7.6,3.6,-12.1],[6.3,4.3,-13.6],[5.5,4.1,-13.4],[7.1,4.4,-12.9]])wood.add(M.tube([[6.2,2.4,-12.5],[(6.2+x)/2,(2.6+y)/2+.15,(-12.5+z)/2],[x,y,z]],.05,8,6),[0,0,0],'#5d4a3a');
  {const leafG=new T.BufferGeometry();leafG.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.032,.07,.008,0,.18,0,-.032,.07,.008],3));leafG.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));leafG.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));leafG.setIndex([0,1,2,0,2,3]);
   for(let i=0;i<3300;i++){const k=[[5,3.7,-12],[7.6,3.6,-12.1],[6.3,4.4,-13.6],[5.5,4.2,-13.4],[7.1,4.6,-12.9],[6.2,4.9,-12.6]][i%6],a=r()*6.28,b=Math.acos(2*r()-1),q=1.05*Math.cbrt(.25+.75*r());tree.add(leafG,[k[0]+q*Math.sin(b)*Math.cos(a),k[1]+q*.72*Math.cos(b),k[2]+q*Math.sin(b)*Math.sin(a)],r()<.3?'#7f8f62':'#55683f',{turn:[r()*3,r()*6.28,r()*3],scale:.68+r()*.55,vary:.2})}block(6.3,4.2,-12.8,2,1,2)}
  const px={value:1};{const pos=[],size=[];for(let v=0;v<17;v++){const a=(r()-.5)*2.5,q=70+r()*230,n=4+r()*13;for(let i=0;i<n;i++){const x=-2+Math.sin(a)*q+(r()-.5)*q*.16,z=-8-Math.cos(a)*q+(r()-.5)*q*.16;pos.push(x,height(x,z)+1.6,z);size.push(1.1+r()*1.6)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('size',new T.Float32BufferAttribute(size,1));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px},vertexShader:'attribute float size;uniform float px;varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);k=exp(p.z*.0032);gl_Position=projectionMatrix*p;gl_PointSize=max(2.2,size*430./-p.z)*px;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.66,.32)*2.4,k*smoothstep(1.,.0,d)*smoothstep(1.,.2,d));}'});const p=new T.Points(g,m);p.frustumCulled=false;root.add(p)}
  const portals=[{at:[-X-.3,ym,zm],u:[0,0,ww],v:[0,wh,0],n:[-1,0,0],area:ww*wh*2.6},{at:[0,TOP/2,Z0-.1],u:[2*OPEN,0,0],v:[0,TOP,0],n:[0,0,-1],area:2*OPEN*TOP,shut:true}];
  portals.forEach(p=>p.n=p.n.map(v=>v));
  const doorway=[-1,1].map(s=>({at:[s*(XO+OPEN)/2,2,(Z0+ZB)/2],size:[XO-OPEN,4.4,.36]}));doorway.push({at:[0,(TOP+4.2)/2,(Z0+ZB)/2],size:[2*OPEN,4.2-TOP,.36]});
  const baker=M.baker({boxes,doorway,isRoom:b=>b.size[0]===2*XO,lamps:[{at:LAMP,r0:.165,h0:.2,r1:.29,h1:.17,side:.34},{at:LAMP2,r0:.07,h0:.2,r1:.31,h1:.16,side:.3}],portals,glow:GLOW});
  const KEEP=window.MeetingLight||{},fresh={};let worked=0;
  const mark=(geo,m)=>{const p=geo.attributes.position.array;let s=0;for(let i=0;i<p.length;i++)s=(s*31+Math.round(p[i]*2000))|0;if(m)for(const e of m.elements)s=(s*31+Math.round(e*2000))|0;return s};
  function lit(name,geo,o){const a=KEEP[name],n=geo.attributes.position.count,c=mark(geo,o.m);let v;if(a&&a.n===n&&a.c===c)v=M.unpack(a);else{const t=performance.now();v=baker(geo,o);worked+=performance.now()-t}v.c=c;if(options.keep)fresh[name]=v;return v}
  const RAYS=options.rays||22,isRoom=b=>b.size[0]===2*XO;
  for(const h of heaps){const g=h.geometry(),m=new T.Mesh(g,M.stuff(h.kind,h.o)),o={where:h.where,lamp0:h.o.lamp0,rays:RAYS,skip:h.where==='room'?isRoom:null};
   if(h.where==='room'&&!/rug|inlay|roll/.test(h.name))o.extra=[...chairBoxes(POSES.amber.talk,0),...chairBoxes(POSES.green.talk,0)];if(/deck|wood/.test(h.name))o.extra=[...chairBoxes(POSES.amber2.up,LAND),...chairBoxes(POSES.green2.up,LAND)];
   if(h.name==='rug-room')o.extra=[...chairBoxes(POSES.amber.talk,0),...chairBoxes(POSES.green.talk,0)];if(h.name==='inlay-room')o.extra=[...chairBoxes(POSES.amber.map,0),...chairBoxes(POSES.green.map,0)];
   if(h.name==='tree-air'){const p=g.attributes.position,q=g.attributes.normal,v=V();for(let i=0;i<p.count;i++){v.set(p.getX(i)-6.3,(p.getY(i)-3.6)*1.5,p.getZ(i)+12.9).normalize();q.setXYZ(i,v.x,v.y,v.z)}}
   if(h.at){o.m=new T.Matrix4().makeTranslation(...h.at)}
   M.wear(g,lit(h.name,g,o));h.mesh=m;m.name=h.name;if(h.group)h.group.add(m);
   if(h.name==='planks-room'){h.talk=g.attributes.bake;o.extra=[...chairBoxes(POSES.amber.map,0),...chairBoxes(POSES.green.map,0)];const q=lit(h.name+'@map',g,o);h.map=new T.BufferAttribute(q.bake,4)}
  }
  const find=n=>heaps.find(h=>h.name===n).mesh,floorHeap=heaps.find(h=>h.name==='planks-room');
  function sit(n,pose){const c=chairs[n];if(c.pose===pose)return;c.pose=pose;const p=POSES[n][pose],m=new T.Matrix4().makeRotationY(p[2]).setPosition(p[0],c.y,p[1]);c.group.position.set(p[0],c.y,p[1]);c.group.rotation.y=p[2];
   if(!c.kept[pose]){const other=n.endsWith('2')?(n==='amber2'?['green2','up']:['amber2','up']):(n==='amber'?['green',pose]:['amber',pose]);c.kept[pose]=c.meshes.map((o,i)=>{const q=lit('chair-'+n+'-'+pose+i,o.geometry,{where:c.y?'air':'room',rays:RAYS+10,m,skip:isRoom,extra:[...chairBoxes(p,c.y),...chairBoxes(POSES[other[0]][other[1]],c.y)]});return {bake:new T.BufferAttribute(q.bake,4),more:new T.BufferAttribute(q.more,3)}})}
   c.meshes.forEach((o,i)=>{o.geometry.setAttribute('bake',c.kept[pose][i].bake);o.geometry.setAttribute('more',c.kept[pose][i].more)})}
  const fold=leaves.map(h=>{const g=new T.Group();g.add(h.mesh);inside.add(g);return g});
  function setFold(k){const a=k*1.5,w=LEAF;for(const s of [-1,1])for(let i=0;i<4;i++){const c=w*Math.cos(a),x0=s*(OPEN-i*c-(k>0?.03*k*i:0)),z0=i%2?-w*Math.sin(a):0,x1=x0-s*c,z1=i%2?0:-w*Math.sin(a),g=fold[s<0?i:7-i];g.position.set((x0+x1)/2,0,Z0+(z0+z1)/2-.02*k);g.rotation.y=(i%2?-1:1)*-s*a}}
  let now=state(null,0),who=null,open=0,hour=0,told=-1,aimOpen=0,aimHour=0;const lampLevel=[1,0];
  function paint(h){const e=hourAt(h,color);U.sky.value.copy(e.sky).multiplyScalar(e.sp);U.glow.value.copy(e.last).multiplyScalar(e.lp);U.glowDir.value.set(...GLOW).normalize();
   U.lampAt.value[0].set(...LAMP);U.lampAt.value[1].set(...LAMP2);U.lampCol.value[0].set('#ffd9ae').multiplyScalar(6*lampLevel[0]);U.lampCol.value[1].set('#ffd2a2').multiplyScalar(7*lampLevel[1]);U.bounce.value.set('#d9b08e').multiplyScalar(.28*lampLevel[0]);
   return e}
  function light(h){const e=paint(h);ctx.light?.({sky:{zenith:e.zenith,middle:e.middle,horizon:e.horizon,ground:e.fog,glow:e.glow,glowDir:GLOW,glowSize:e.size,stars:e.stars,bands:e.bands},fog:{color:e.fog,density:.0029},sun:{dir:GLOW,color:e.last,power:e.lp*.5},air:{sky:e.sky,ground:'#5a3826',power:.75}});told=h}
  function show(k){U.open.value=M.smooth(0,1,k);setFold(M.smooth(0,1,k));outside.visible=k>0;find('shut-room').visible=k<=0}
  function scene({id,uid=null,step=0,jump}){
   if(!NAMES.has(id)&&NAMES.has(uid))id=uid;
   now=state(id,step);who=id;aimOpen=now.open?1:0;aimHour=now.hour;
   sit('amber',now.amber);sit('green',now.green);sit('amber2','up');sit('green2',now.green2);
   find('rug-room').visible=!now.map;find('roll-room').visible=find('inlay-room').visible=lines.visible=now.map;const b=now.map?floorHeap.map:floorHeap.talk;floorHeap.mesh.geometry.setAttribute('bake',b);
   parts0.levels.value=now.levels.map(v=>v);parts0.stairRail.visible=now.rail;lampLevel[1]=now.open?1:0;
   if(jump||!now.open){open=aimOpen;hour=aimHour;show(open);light(hour)}else if(open<1)outside.visible=true
  }
  const up={at:[0,LAND,0],object:[0,-LAND,0]},down={at:[0,0,0],object:[0,0,0]},V0=options.views||{};
  const PLACES={
   chairs:{pane:{eye:[3.9,1.3,5.7],aim:[1.1,1.6,-1.7],fov:50,rect:[700,26,1190],d:3.2},plate:[1720,900,3],object:{eye:[-.8,1.22,6.1],aim:[-.8,1.32,1.2],fov:36}},
   map:{pane:{eye:[2.2,3.1,7.6],aim:[1.4,1.5,1],fov:50,rect:[800,30,1080],d:3.2},plate:[1700,860,3],object:{eye:[-.6,3.2,6.6],aim:[-.6,.12,1.15],fov:50}},
   screen:{pane:{eye:[1.2,1.4,7.4],aim:[.3,1.35,1.2],fov:46,rect:[770,60,1100],d:2.7},plate:[1730,880,2.5],object:{eye:[-.8,1.3,7.3],aim:[.62,1.25,1.2],fov:44}},
   stairs:{pane:{eye:[6.6,1.66,-4.9],aim:[4.1,1.95,-11.6],fov:56,rect:[830,50,1050],d:3.1},plate:[1720,850,3],object:{eye:[5.3,1.55,-4.8],aim:[.35,1.75,-12.4],fov:54}},
   plan:{pane:{eye:[-5.4,6.9,-16.8],aim:[-3,1.1,-7],fov:58,rect:[860,40,1010],d:3},plate:[1720,820,2.8],object:{eye:[.4,10.5,-6.2],aim:[-.2,1,-11],fov:46}},
   court:{pane:{eye:[1.2,2.55,-3.7],aim:[.4,1.25,-7.6],fov:52,rect:[760,50,1110],d:2.9},plate:[1740,870,2.7],object:{eye:[-1.3,2.75,-3.4],aim:[-1.3,.6,-6.8],fov:56}},
   pair:{up:1,pane:{eye:[-2.2,LAND+1.5,-14.3],aim:[-2.9,LAND+1.42,-18.4],fov:50,rect:[840,22,1040],d:3},plate:[1720,890,2.9],object:{eye:[-4,LAND+1.3,-14.75],aim:[-4,LAND+.95,-18.4],fov:46}},
   care:{up:1,pane:{eye:[-3.3,LAND+1.7,-14.6],aim:[-3.47,LAND+1.45,-17.6],fov:46,rect:[650,18,1230],d:3.17},plate:[1760,860,2.9],object:{eye:[-4,4.27,-14.65],aim:[-4,3.53,-17.3],fov:43}},
   bench:{up:1,pane:{eye:[1,LAND+1.6,-14.5],aim:[.6,LAND+1.1,-17.6],fov:50,rect:[760,50,1110],d:3},plate:[1740,880,2.8],object:{eye:[-.1,4.3,-14.4],aim:[.05,3.3,-17.6],fov:54}},
   label:{up:1,pane:{eye:[-.35,LAND+1.62,-18.9],aim:[-.35,LAND+1.8,-22],fov:46,rect:[720,20,1160],d:3.5},plate:[.86,LAND+1.21,-22.2],object:{eye:[-.7,4.17,-18.3],aim:[-.7,3.9,-22],fov:42}},
   scales:{up:1,pane:{eye:[-3,LAND+1.6,-19.4],aim:[-3,LAND+1.8,-22],fov:46,rect:[660,20,1210],d:3},plate:[-2.06,LAND+1.21,-22.2],object:{eye:[-3.1,LAND+1.5,-19.8],aim:[-3.1,LAND+1.15,-22.2],fov:42}},
   valley:{up:1,pane:{eye:[-5.4,4.21,-20.3],aim:[-4.1,5.4,-41],fov:50,rect:[760,60,1110],d:3},plate:[-4.25,LAND+1.21,-22.2],object:{eye:[-5.4,4.21,-20.3],aim:[-5.6,4.5,-41],fov:46}}
  };
  const stations={},plates={},frames={},lowered=(s,b)=>({eye:[s.eye[0],s.eye[1]-b,s.eye[2]],aim:[s.aim[0],s.aim[1]-b,s.aim[2]],fov:s.fov});
  for(const [name,p0] of Object.entries(PLACES)){const p={...p0,...V0[name]},b=p.up?LAND:0,f=frame(p.pane,b),q=p.plate[2]<0?p.plate:f.at(...p.plate);frames[name]=f;stations[name]={...(p.up?up:down),yaw:0,objectYaw:0,sheet:f.sheet,shots:{pane:f.pane,object:lowered(p.object,b),wide:lowered(p.object,b)}};plates[name]=[...q.map(v=>+v.toFixed(3)),+f.sheet.yaw.toFixed(3)]}
  for(const n of ctx.stations||[])stations[n]=stations[n]||stations.chairs;
  const E=1.62,WAY=[[0,1.72,7.7],[1.7,E,4.6],[1.9,E,.6],[.75,E,-2.5],[1.1,E,-5.1],[3.6,E,-6.7],[2.75,.51+E,-8.5],[1.3,1.02+E,-10.3],[-.1,1.53+E,-11.9],[-1.4,2.04+E,-13.4],[-2.5,LAND+E,-15.3],[-1.7,LAND+E,-17.4],[-1.5,LAND+E,-19.6],[-3.3,LAND+E,-20.1],[-5.4,LAND+E,-20.2]].map(p=>V(...p));
  const ON={door:0,screen:.4,chairs:.6,map:.9,court:3.6,stairs:4.4,plan:6,pair:10,care:10.2,bench:10.8,label:12.2,scales:13,valley:14};
  const curve=new T.CatmullRomCurve3(WAY,false,'centripetal'),on=u=>curve.getPoint(clamp(u/(WAY.length-1)));
  const HOME=[[-6.6,6.2,-19.6],[-8.2,8.4,-13.5],[-6.4,9.2,-5.5],[-2.6,7.4,3],[-.4,3.4,10.2]].map(p=>V(...p)),LOOKS=[[-3,1.5,-12],[1,1.4,-9],[3.4,3.4,-1],[1,7.4,16],[0,3,26]].map(p=>V(...p));
  function travel(from,to){
   if(from===null&&to===null)return null;
   if(to===null){
    if(ON[from]<2){const a=on(ON[from]),end=V(0,1.75,9.6);return {ms:2600,at:k=>({eye:a.clone().lerp(V(0,1.7,6.8),M.smooth(0,.6,k)).lerp(end,M.smooth(.35,1,k)),aim:V(-.8,1.25,.8),fov:52})}}
    const start=V(...PLACES[from].pane.eye),c=new T.CatmullRomCurve3([start,...HOME],false,'centripetal'),l=new T.CatmullRomCurve3([V(...PLACES[from].pane.aim),...LOOKS],false,'centripetal');return {ms:6800,at:k=>({eye:c.getPoint(k),aim:l.getPoint(k),fov:54})}}
   const a=from===null?0:ON[from]??1,b=ON[to]??1,n=Math.abs(b-a);
   return {ms:clamp(1700+n*620,2400,8200),at:k=>{const u=a+(b-a)*M.smooth(-.15,1.15,k),e=on(u),t=on(u+(b>=a?1.25:-1.25)).sub(e),flat=Math.hypot(t.x,t.z)<.2;if(flat)t.set(0,0,-1);t.normalize();const end=V(...(PLACES[to]||PLACES.chairs).pane.aim),aim=e.clone().addScaledVector(t,4.5);aim.y=e.y-.15+t.y*1.5;aim.lerp(end,M.smooth(.6,1,k));return {eye:e,aim,fov:54}}}
  }
  const parts={...parts0,state,chairs,sit,poses:POSES,fold:setFold,shades:{room:shade,landing:shade2,petals},lampLevel,light:U,repaint:()=>light(hour),baker:(geo,o={})=>M.wear(geo,baker(geo,{where:'air',rays:18,...o})),chairBoxes,frames,plates,places:PLACES,STEP,LAND,LAMP,LAMP2,TABLE,TURN,at3,height,seat:()=>now,there:name=>!!THERE[name]?.includes(who),fresh,worked:()=>worked,find,inside,outside};
  sit('amber','talk');sit('green','talk');sit('amber2','up');sit('green2','up');
  paint(0);
  scene({id:null,step:0,jump:false});show(0);
  let breath='';
  return {root,parts,scene,whole:true,dome:true,stations,travel,door:[0,1.7,Z1],gate:{eye:[0,1.66,7.75],aim:[-.35,1.5,-2],fov:56},
   env:{sky:{zenith:'#141d3a',middle:'#4d4468',horizon:'#d98a5a',ground:'#8a5f58',glow:'#ff9a58',glowDir:GLOW,glowSize:.42,stars:.1,bands:.5},fog:{color:'#8a5f58',density:.0029},sun:{dir:GLOW,color:'#ff8a4a',power:.45},fill:{dir:[.4,.5,.7],color:'#ffc391',power:.28},air:{sky:'#7a6a86',ground:'#5a3826',power:.75},
    lamps:[{at:LAMP,color:'#ffae66',power:9,reach:9},{at:LAMP2,color:'#ffb36c',power:10,reach:10}],spot:{power:0},paper:.72,ibl:.4,exposure:1.02,bloom:.42,threshold:1.25,grade:{saturation:.97,contrast:1,vignette:.2},shadow:{at:[-4,LAND,-18],r:9,size:1024}},
   size(h){px.value=h/1080},
   update(dt,t){
    if(open!==aimOpen){open=Math.min(1,open+dt/1.6);show(open)}
    if(hour!==aimHour){hour=damp(hour,aimHour,1.6,dt);if(Math.abs(hour-aimHour)<.006)hour=aimHour;if(Math.abs(hour-told)>.03||hour===aimHour)light(hour)}
    const b=1+.012*Math.sin(t*.9)+.008*Math.sin(t*1.53+1);const key=(b*600|0)+'/'+lampLevel;if(key!==breath){breath=key;shade.material.uniforms.level.value=2.5*b;petals.forEach(p=>p.material.uniforms.level.value=2.2*b*lampLevel[1])}},
   dispose(){K.dispose(root)}}
 }};
 const parts0={};
})();
