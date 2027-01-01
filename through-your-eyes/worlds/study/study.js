
(() => {
 'use strict';
 const S=window.JourneyStudy=window.JourneyStudy||{};
 S.things=S.things||[];
 S.stand=(station,object)=>{object.home=station;S.things=S.things.filter(o=>o.home!==station);S.things.push(object);object.inner=object.root.children[0];S.now?.();return object};
 window.JourneyWorlds.study={create(ctx,options={}){
  const m=S.matter(),{K,T,V,PI,chance,color,U,matter,slab,box,lathe,rod,tube,skin,batch,copies,lmOf}=m,P=S.plan,{HALL:H,ROOM:R,ARCH,DOOR,END,STOPS,LONG,TABLE,TOP}=P;
  const dir=options.dir||ctx.registry?.direction||'rtl',places=P.places(dir),root=new T.Group();root.name='study house';
  const topOf=(w,d)=>{const half=w.half,rise=w.top-w.rect,r=(half*half+rise*rise)/2/rise;return w.rect+Math.sqrt(Math.max(0,r*r-d*d))-(r-rise)};
  const bays=(Q,fn)=>{for(let i=0;i<Q.bays;i++)fn(Q.first-i*Q.pitch,i)},N8=16;
  const arched=(path,w,c,flip)=>{path.moveTo(c-w.half,w.sill??0);path.lineTo(c-w.half,w.rect);for(let i=1;i<=N8;i++){const d=-w.half+2*w.half*i/N8;path.lineTo(c+d,topOf(w,d))}path.lineTo(c+w.half,w.sill??0);path.closePath();return path};
  const plaster=batch(1),stone=batch(2);
  const wall=(into,shape,place,name,n)=>{const g=new T.ShapeGeometry(shape,1),p=g.attributes.position,q=g.attributes.normal,uv=[];for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);uv.push(u,v);p.setXYZ(i,...place(u,v));q.setXYZ(i,...n)}
   const I=g.index,a=V().fromBufferAttribute(p,I.getX(0)),b=V().fromBufferAttribute(p,I.getX(1)),c=V().fromBufferAttribute(p,I.getX(2));if(b.sub(a).cross(c.sub(a)).dot(V(...n))<0)for(let i=0;i<I.count;i+=3){const t=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,t)}
   into.add(g,{tone:0,light:name})};
  const rect=(w,h)=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h);s.lineTo(0,h);s.closePath();return s};
  for(const [Q,x,names] of [[H,H.x,['west','east']],[R,R.x,['rwest','reast']]])for(const s of [-1,1]){const len=Q.z0-Q.z1,sh=rect(len,Q===H?H.top:R.h);bays(Q,z=>sh.holes.push(arched(new T.Path(),Q.win,z-Q.z1)));
   wall(plaster,sh,(u,v)=>[s*x,v,Q.z1+u],lmOf(names[s<0?0:1],p=>[p.z-Q.z1,p.y]),[-s,0,0])}
  const gable=(Q,hole)=>{const s=rect(2*H.x,H.top);const q=new T.Shape(s.getPoints().map(p=>new T.Vector2(p.x-H.x,p.y)));q.holes.push(arched(new T.Path(),hole,0));return q};
  wall(plaster,gable(H,DOOR),(u,v)=>[u,v,H.z0],lmOf('front',p=>[p.x+H.x,p.y]),[0,0,-1]);wall(plaster,gable(H,ARCH),(u,v)=>[u,v,H.z1],lmOf('part',p=>[p.x+H.x,p.y]),[0,0,1]);
  const flat=(hole)=>{const s=new T.Shape();s.moveTo(-R.x,0);s.lineTo(R.x,0);s.lineTo(R.x,R.h);s.lineTo(-R.x,R.h);s.closePath();s.holes.push(arched(new T.Path(),hole,0));return s};
  wall(plaster,flat(ARCH),(u,v)=>[u,v,R.z0],lmOf('rpart',p=>[p.x+R.x,p.y]),[0,0,-1]);wall(plaster,flat(END),(u,v)=>[u,v,R.z1],lmOf('rend',p=>[p.x+R.x,p.y]),[0,0,1]);
  wall(plaster,rect(2*R.x,R.z0-R.z1),(u,v)=>[-R.x+u,R.h,R.z1+v],lmOf('rtop',p=>[p.x+R.x,p.z-R.z1]),[0,-1,0]);
  wall(plaster,rect(2*H.x,H.z0-H.z1),(u,v)=>[-H.x+u,H.top,H.z1+v],lmOf('vault',p=>[p.x+H.x,p.z-H.z1]),[0,-1,0]);
  const reveal=(Q,s,zc)=>{const w=Q.win,x0=Q.x,g=Q.glass,rel=(p)=>p;
   const quad=(a,b,c,d,n,lm)=>{const q=new T.BufferGeometry(),A=V(...a),B=V(...b),C=V(...c),flip=B.clone().sub(A).cross(C.clone().sub(A)).dot(V(...n))<0;q.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));q.setAttribute('normal',new T.Float32BufferAttribute([...n,...n,...n,...n],3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex(flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]);return [q,lm]};
   const U2=p=>H.glass*(1-(Math.abs(p.x)-x0)/g),dz=p=>(p.z-zc)/w.half*H.win.half+H.win.half,dy=p=>(p.y-w.sill)/(w.rect-w.sill)*(H.win.rect-H.win.sill);
   const X0=s*x0,X1=s*(x0+g),dim=Q===R?.9:1,W=s<0?'W':'',put=([q,lm],into=plaster,o={})=>into.add(q,{tone:0,light:lm,color:new T.Color(dim,dim,dim),...o});
   put(quad([X0,w.sill,zc-w.half],[X1,w.sill,zc-w.half],[X1,w.sill,zc+w.half],[X0,w.sill,zc+w.half],[0,1,0],lmOf('sill'+W,p=>[U2(p),dz(p)])),stone);
   put(quad([X0,w.sill,zc-w.half],[X1,w.sill,zc-w.half],[X1,w.rect,zc-w.half],[X0,w.rect,zc-w.half],[0,0,1],lmOf('jambA'+W,p=>[U2(p),dy(p)])));
   put(quad([X0,w.sill,zc+w.half],[X1,w.sill,zc+w.half],[X1,w.rect,zc+w.half],[X0,w.rect,zc+w.half],[0,0,-1],lmOf('jambB'+W,p=>[U2(p),dy(p)])));
   for(let i=0;i<N8;i++){const a=-w.half+2*w.half*i/N8,b=-w.half+2*w.half*(i+1)/N8,ya=topOf(w,a),yb=topOf(w,b),l=Math.hypot(b-a,yb-ya);put(quad([X0,ya,zc+a],[X1,ya,zc+a],[X1,yb,zc+b],[X0,yb,zc+b],[0,-(b-a)/l,(yb-ya)/l],lmOf('head'+W,p=>[U2(p),dz(p)])))}};
  for(const Q of [H,R])for(const s of [-1,1])bays(Q,z=>reveal(Q,s,z));
  const through=(w,z0,z1,lm)=>{const pts=[[-w.half,w.sill??0]],k=lm;for(let i=0;i<=N8;i++){const d=-w.half+2*w.half*i/N8;pts.push([d,topOf(w,d)])}pts.push([w.half,w.sill??0]);if(w.sill)pts.push([-w.half,w.sill]);
   for(let i=0;i<pts.length-1;i++){const [xa,ya]=pts[i],[xb,yb]=pts[i+1],l=Math.hypot(xb-xa,yb-ya)||1,n=[(yb-ya)/l,-(xb-xa)/l,0],q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([xa,ya,z0,xb,yb,z0,xb,yb,z1,xa,ya,z1],3));q.setAttribute('normal',new T.Float32BufferAttribute([...n,...n,...n,...n],3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
    const A=V(xb-xa,yb-ya,0).cross(V(xb-xa,yb-ya,z1-z0));q.setIndex(A.dot(V(...n))>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);plaster.add(q,{tone:0,light:k})}};
  through(ARCH,R.z0,H.z1,lmOf('archA',p=>[p.z-R.z0,Math.min(p.y,ARCH.rect-.1)]));through(END,R.z1-.5,R.z1,lmOf('jambA',p=>[p.z-R.z1+.5,1.5]));through(DOOR,H.z0,H.z0+.7,lmOf('archA',p=>[.2,.4+p.y*.5]));
  plaster.done(root,matter('plaster',{shell:true}),'plaster').renderOrder=1;stone.done(root,matter('trim',{shell:true}),'sills');
  const floor=batch(3);wall(floor,rect(2*H.x,H.z0-H.z1),(u,v)=>[-H.x+u,0,H.z1+v],lmOf('floor',p=>[p.x+H.x,p.z-H.z1]),[0,1,0]);wall(floor,rect(2*R.x,R.z0-R.z1),(u,v)=>[-R.x+u,0,R.z1+v],lmOf('rfloor',p=>[p.x+R.x,p.z-R.z1]),[0,1,0]);
  wall(floor,rect(2*ARCH.half,.4),(u,v)=>[-ARCH.half+u,0,R.z0+v],lmOf('floor',p=>[p.x+H.x,.1]),[0,1,0]);wall(floor,rect(3,2.4+.7),(u,v)=>[-1.5+u,0,H.z0+v],lmOf('floor',p=>[p.x+H.x,H.z0-H.z1-.1]),[0,1,0]);
  floor.done(root,matter('floor',{shell:true}),'floor').renderOrder=1;
  const wood=batch(7),oak=matter('walnut'),DK='#b3a08f',dark={color:DK},trim=batch(4);
  for(let i=0;i<=H.bays;i++){const z=Math.min(H.z0-.13,Math.max(H.z1+.13,H.first+2.2-i*H.pitch));wood.add(slab(2*H.x,.30,.24,.02,1.1),{at:[0,H.top-.15,z],...dark});for(const s of [-1,1])wood.add(slab(.34,.2,.2,.03,1.15),{at:[s*(H.x-.17),H.top-.39,z],...dark});
   if(i<H.bays)for(let k=1;k<4;k++)wood.add(box(2*H.x,.12,.10),{at:[0,H.top-.06,H.first+2.2-(i+k/4)*H.pitch],...dark})}
  for(let i=0;i<4;i++){const z=Math.min(R.z0-.1,Math.max(R.z1+.1,R.first+2.2-i*R.pitch));wood.add(slab(2*R.x,.24,.2,.02,1.1),{at:[0,R.h-.12,z],...dark});if(i<3)for(let k=1;k<4;k++)wood.add(box(2*R.x,.1,.09),{at:[0,R.h-.05,z-k*R.pitch/4],...dark})}
  for(const s of [-1,1]){bays(H,z=>trim.add(slab(.14,.06,2*H.win.half+.16,.02,1.06),{at:[s*(H.x-.03),H.win.sill-.03,z],tone:.06}));bays(R,z=>trim.add(slab(.14,.06,2*R.win.half+.16,.02,1.06),{at:[s*(R.x-.03),R.win.sill-.03,z],tone:.06}))}
  const ring=(w,z,t,d)=>{for(const x of [-1,1])trim.add(slab(t,w.rect-(w.sill??0),d,.015,1.05),{at:[x*(w.half+t/2),(w.rect+(w.sill??0))/2,z],tone:.05});for(let i=0;i<9;i++){const a=-1+2*(i+.5)/9,x=a*(w.half+t*.5),y=topOf(w,Math.min(w.half,Math.abs(a)*w.half)*1)+t*.5,sl=Math.atan2(topOf(w,(a+.05)*w.half*.99)-topOf(w,(a-.05)*w.half*.99),.1*w.half);trim.add(slab((2*w.half+t)/9*1.04/Math.cos(sl),t,d,.012,1.05),{at:[x,y,z],turn:[0,0,sl],tone:.07})}};
  ring(ARCH,H.z1+.03,.2,.1);ring(ARCH,R.z0-.03,.2,.1);ring(DOOR,H.z0-.03,.18,.1);
  trim.done(root,matter('trim'),'stone frames');
  const bars=batch(6),BR='#76583d',frame=(Q,s,zc)=>{const w=Q.win,x=s*(Q.x+Q.glass-.03),nz=Q===H?4:3,ny=Q===H?6:4,b=(h,d,y,z,t=.05)=>bars.add(box(t,h,d),{at:[x,y,z],tone:.04,color:BR});
   for(let i=0;i<=nz;i++){const z=-w.half+2*w.half*i/nz,t=topOf(w,z),e=i===0||i===nz;b(t-w.sill,e?.08:i*2===nz?.07:.036,(t+w.sill)/2,zc+z*(e?.98:1),e?.07:.05)}
   for(let i=0;i<=ny;i++){const y=w.sill+(w.rect-w.sill)*i/ny;b(i===0?.09:i===4&&Q===H?.08:.034,2*w.half,y+(i===0?.04:0),zc)}
   for(let i=0;i<N8;i++){const a=-w.half+2*w.half*(i+.5)/N8,sl=Math.atan2(topOf(w,a+.1)-topOf(w,a-.1),.2);bars.add(box(.06,.07,2*w.half/N8*1.06/Math.cos(sl)),{at:[x,topOf(w,a)-.03,zc+a],turn:[-sl,0,0],tone:.04,color:BR})}};
  for(const Q of [H,R])for(const s of [-1,1])bays(Q,z=>frame(Q,s,z));
  for(const x of [-.98,-.33,.33,.98])bars.add(box(.045,topOf(END,Math.min(x,.97))-END.sill,.05),{at:[x,(topOf(END,Math.min(Math.abs(x),.97))+END.sill)/2,R.z1-.44],color:BR});for(let i=0;i<=4;i++)bars.add(box(2,.035,.05),{at:[0,END.sill+.02+i*.4,R.z1-.44],color:BR});
  bars.done(root,matter('plain'),'window bars');
  const shelf=(Q,s,zc)=>{const w=2*Q.win.half-.06,x=s*(Q.x-.17);wood.add(slab(.36,.04,w,.008,1.3),{at:[x-s*.01,.70,zc]});wood.add(box(.3,.035,w-.06),{at:[x,.36,zc],...dark});wood.add(box(.3,.07,w-.06),{at:[x+s*.02,.035,zc],...dark});for(const k of [-1,0,1])wood.add(box(.32,.68,.04),{at:[x,.34,zc+k*(w/2-.03)],grain:1});wood.add(box(.015,.66,w-.05),{at:[s*(Q.x-.012),.34,zc],color:'#5c5048'})};
  for(const s of [-1,1]){bays(H,z=>shelf(H,s,z));bays(R,(z,i)=>i<2&&shelf(R,s,z))}
  let bn=0;for(const [n,[len,w]] of Object.entries(LONG)){const [,,z]=places[n].table;wood.add(slab(w,.065,len,.012,1.45),{at:[0,TOP-.033,z]});for(const e of [-1,1]){wood.add(box(w*.62,.07,.09),{at:[0,TOP-.1,z+e*len*.36]});wood.add(slab(w*.42,.66,.075,.012),{at:[0,.36,z+e*len*.36],grain:1});wood.add(slab(w*.72,.06,.12,.014,1.3),{at:[0,.03,z+e*len*.36]})}wood.add(box(.07,.1,len*.72),{at:[0,.28,z]});
   if(n==='two-readers')continue;for(const s of [-1,1]){const yaw=[.045,-.03,-.05,.03][bn++%4],x=s*(w/2+.45),q=(dx,dz)=>[x+dx*Math.cos(yaw)+dz*Math.sin(yaw),z-dx*Math.sin(yaw)+dz*Math.cos(yaw)],put=(g,y,dz,o={})=>{const [a,b]=q(0,dz);wood.add(g,{at:[a,y,b],turn:[0,yaw,0],...o})};put(slab(.3,.05,len*.92,.012,1.5),.45,0);for(const e of [-1,1])put(slab(.24,.43,.055,.01),.215,e*len*.37,{grain:1});put(box(.04,.07,len*.7),.2,0)}}
  {const x0=-3.25,L=3.25,a=.27,z=H.z1+.40;for(const s of [-1,1])wood.add(slab(.045,L,.07,.008,1.3),{at:[x0+s*.22,L/2*Math.cos(a),z+L/2*Math.sin(a)],turn:[a,0,0],grain:1});for(let i=1;i<10;i++){const l=L*i/10.4;wood.add(box(.42,.028,.05),{at:[x0,L-l<0?0:l*Math.cos(a),z+(L-l)*Math.sin(a)]})}}
  {const z=places['good-question'].table[2]+1.0;wood.add(slab(.34,.05,1.5,.012,1.5),{at:[-7.9,.45,z]});for(const e of [-1,1])wood.add(slab(.28,.43,.055,.01),{at:[-7.9,.215,z+e*.58],grain:1})}
  const side=Object.values(places).filter(p=>p.side!=='m'),tabled=side.filter(p=>p.cover==='table'),[TL,TW]=TABLE,tb=batch(8);
  tb.add(slab(TL,.05,TW,.012,1.6),{at:[0,TOP-.025,0]});for(const e of [-1,1]){tb.add(box(TL-.18,.085,.025),{at:[0,TOP-.092,e*(TW/2-.07)]});tb.add(box(.025,.085,TW-.18),{at:[e*(TL/2-.09),TOP-.092,0]});tb.add(box(.05,.06,TW-.18),{at:[e*(TL/2-.095),.16,0]});for(const f of [-1,1])tb.add(box(.068,TOP-.05,.068),{at:[e*(TL/2-.095),(TOP-.05)/2,f*(TW/2-.075)],grain:1})}tb.add(box(TL-.2,.06,.05),{at:[0,.16,0]});
  const tables=copies(root,tb.geo(),oak,tabled.length,'tables');tabled.forEach((p,i)=>tables.put(i,p.table,p.objectYaw));
  const loc=(p,x,y,z)=>{const c=Math.cos(p.objectYaw),s=Math.sin(p.objectYaw);return [p.table[0]+x*c+z*s,y,p.table[2]-x*s+z*c]};
  const PAIR=[['d',-.27,.21,.06],['d',.24,-.20,PI-.05]],h2=PI/2,SET={
   plato:{on:[['d',-.18,.17,.10],['p',.58,-.14,.3,5],['t',.30,-.25],['b',.37,.25,.5]],chairs:[[-.30,.92,-.35]]},
   'same-sentence':{move:PAIR,on:[['p',.72,-.18,.1,3],['t',.74,.22]],chairs:[[-.66,.95,.5],[.3,-.80,PI+.2]]},
   extended:{move:PAIR,on:[['t',.82,.40]],chairs:[[-.72,1.0,-.6]]},
   'red-team':{move:PAIR,on:[['p',-.68,-.12,-.2,6],['d',.63,.12,.12]],chairs:[[.52,.98,.75],[-.2,-.82,PI-.3]]},
   'ten-stages':{move:PAIR,on:[['t',.80,.30],['g',.30,.36,.4]],chairs:[[-.78,.86,.25],[.1,-.80,PI]]},
   'skill-inside':{on:[['d',-.42,.18,-.08],['d',.12,-.2,PI+.1],['s',.56,.12,.2,3],['p',.68,-.27,.1,2],['g',.12,.24,.2]],chairs:[[-.42,.78,.05],[.62,1.05,.8]]},
   'hypotheses-only':{on:[['d',-.56,.02,.12],['s',.02,.12,-.1,5],['b',.52,-.1,1.1],['t',.70,.24]],chairs:[[.0,.96,-.2],[-.5,-.8,PI+.25]]},
   'its-mind':{move:PAIR,on:[['p',.76,-.08,.15,4],['s',.28,.31,.1,1]],chairs:[[-.60,.92,-.45],[.2,-.8,PI+.1]]},
   'prompt-doctor':{move:PAIR,on:[['p',-.70,-.10,.2,3],['d',.62,.10,-.1]],chairs:[[-.62,1.02,.7]]},
   'guide-dont-run':{move:PAIR,on:[['p',.74,-.30,0,2]],chairs:[[-.70,.98,-.3],[.1,-.82,PI-.4]]},
   'written-layer':{on:[['p',-.62,-.06,.1,9],['d',.02,.17,.04],['b',.44,-.2,.4],['t',.64,.2]],chairs:[[.06,.84,.12]]},
   'one-rule':{on:[['d',-.52,.17,.1],['d',.05,-.2,PI],['d',.57,.17,-.12],['t',-.12,.30]],chairs:[[-.5,.8,.1],[.58,.98,-.5],[.05,-.8,PI+.1]]},
   'three-checks':{on:[['p',-.60,.0,.2,3],['p',-.18,.02,-.1,3],['p',.24,.0,.15,3],['s',.60,.18,.1,2],['g',.6,-.12,.3]],chairs:[[.5,.9,.3]]},
   'paper-with-machine':{on:[['s',-.50,.14,.2,5],['s',-.12,-.12,-.3,4],['s',.18,.18,.05,6],['d',.58,-.05,-.2],['t',-.7,-.25]],chairs:[[-.2,.9,-.15],[.45,-.8,PI]]},
   'teach-with-it':{on:[['b',-.62,.2,.1],['b',-.30,.2,-.05],['b',.02,.2,.12],['b',.34,.2,0],['b',.62,.2,-.1],['p',.0,-.24,h2,2]],chairs:[[-.55,.84,.1],[.1,.84,-.06],[.62,.9,.2]]},
   'learning-two':{on:[['d',.0,.0,.0],['t',-.5,-.24],['t',.5,.26]],chairs:[[-.30,.86,-.22],[.34,.88,.26]]},
   'old-master-tutor':{on:[['b',-.66,.05,.1],['b',-.34,.05,.0],['b',-.02,.05,.1],['b',.30,.05,-.1],['b',.62,.05,.0],['g',.0,.36,.1]],chairs:[[-.1,-.82,PI+.1]]},
   'first-tries':{move:PAIR,on:[['p',-.70,-.10,.1,5],['t',.70,.22]],chairs:[[-.72,.95,.55]]},
   'ten-principles':{move:[['d',-.62,.95,-h2+.05],['d',.62,1.02,h2-.06],['d',-.62,-.3,-h2],['d',.62,-.1,h2+.08],['b',.04,.4,.6],['p',-.05,-.75,.2,3]],on:[['p',.62,-1.45,.2,4],['t',-.66,-1.42],['b',.1,-1.47,.3]]},
   'tools-table':{on:[['d',-.46,1.75,-h2+.04],['d',.46,1.62,h2-.05],['p',.0,1.15,.3,4],['d',-.46,.35,-h2],['t',.12,.55],['d',.46,-.05,h2+.1],['s',-.4,-.75,-h2,4],['p',.35,-1.0,.1,7],['d',-.46,-1.8,-h2],['d',.46,-1.7,h2],['g',.05,1.75,.9],['b',-.05,-.3,.5]]},
   'two-readers':{on:[['d',-.27,.10,-h2],['d',.27,-.10,h2],['t',.0,.6],['p',-.2,-.62,.2,3]],chairs:[[-1.0,.10,-h2+.15],[1.0,-.12,h2+.2]]},
   'good-question':{chairs:[[-.55,.10,-h2+.2],[.45,-.1,h2-.15]]},'frank-questions':{chairs:[[.75,1.35,-.5]]}};
  const NB=['#6b2419','#4c1a16','#7a3a20','#3b241b','#8a5228','#2c2723','#5c1f22','#253027','#7d6238'],dafL=[],tomeL=[],teaL=[],pageL=[],glassL=[],chairL=[],moving={},r5=chance(71);
  const layOn=(p,[k,x,z,yaw=0,n=1],keep)=>{const Y=p.objectYaw+yaw,at=(y=TOP,dx=0,dz=0)=>loc(p,x+dx,y,z+dz);
   if(k==='d')(keep&&keep.d.push([dafL.length,x,z,yaw]),dafL.push([at(),Y]));
   if(k==='t')teaL.push([at(),Y]);if(k==='g')glassL.push([at(),Y]);
   if(k==='s')for(let i=0;i<n;i++)pageL.push([at(TOP+.0012+i*.0013,(r5()-.5)*.13*Math.min(1,n-1),(r5()-.5)*.10*Math.min(1,n-1)),Y+(r5()-.5)*.5*Math.min(1,n-1)]);
   if(k==='p'||k==='b'){let y=TOP;for(let i=0;i<n;i++){const t=.032+r5()*.03,sc=[.235+r5()*.035,t,.33+r5()*.05];keep&&keep.t.push(tomeL.length);tomeL.push([at(y+t/2,(r5()-.5)*.03,(r5()-.5)*.03),Y+(k==='b'?0:(r5()-.5)*.5+(r5()<.4?PI:0)),sc,NB[r5()*NB.length|0]]);y+=t}}};
  const shelved={};for(const [n,s] of Object.entries(SET)){const p=places[n];(s.on||[]).forEach(q=>layOn(p,q));if(s.move){const keep=moving[n]={d:[],t:[]};s.move.forEach(q=>layOn(p,q,keep))}
   (s.chairs||[]).forEach(([x,z,yaw])=>chairL.push([loc(p,x,0,z),p.objectYaw+yaw]));
   if(s.move&&p.side!=='m'){const Q=p.side[0]==='r'?R:H;shelved[n]=[0,1].map(i=>{tomeL.push([[p.face*(Q.x-.19),.72+.024+i*.046,p.table[2]-.12],p.objectYaw+h2+i*.14,[.25,.046,.36],NB[i?0:6]]);return tomeL.length-1})}}
  for(const s of [-1,1])for(let i=0;i<H.bays;i++){if((i*3+(s>0?1:0))%4===3)continue;const z=H.first-i*H.pitch+(-1.1+r5()*.5)*(r5()<.5?1:-1),n=1+(r5()*4|0);let y=.72;for(let k=0;k<n;k++){const t=.035+r5()*.03;tomeL.push([[s*(H.x-.19),y+t/2,z],(s>0?0:PI)+h2+(r5()-.5)*.4,[.24,t,.34],NB[r5()*NB.length|0]]);y+=t}}
  const dafs=copies(root,S.volume(m,.52,.35,.030),matter('daf',{side:T.DoubleSide}),dafL.length,'open folios'),cc=new T.Color();dafL.forEach(([a,y],i)=>{dafs.put(i,a,y);dafs.setColorAt(i,cc.setRGB(1-.10*(i*37%7)/7,1-.12*(i*37%7)/7,1-.18*(i*37%7)/7))});
  const tm=box(1,1,1);tm.setAttribute('tint',new T.Float32BufferAttribute(new Float32Array(72).fill(1),3));const tomes=copies(root,tm,matter('tome'),tomeL.length,'shut volumes');tomeL.forEach(([a,y,s,c],i)=>{tomes.put(i,a,y,s);tomes.setColorAt(i,cc.set(c))});
  {const b=batch(24);b.add(lathe([[0,.004],[.052,.006],[.058,.012],[.03,.008],[.026,.010]],12),{color:'#e9dcc2',tone:0});b.add(lathe([[.026,.010],[.031,.030],[.034,.075],[0,.074]],12),{color:'#9c4a12',tone:0});b.add(lathe([[.0345,.072],[.0365,.098],[.0335,.098],[.032,.074]],12),{color:'#cdbfa4',tone:0});const x=copies(root,b.geo(),matter('plain',{side:T.DoubleSide}),teaL.length,'glasses of tea');teaL.forEach(([a,y],i)=>x.put(i,a,y))}
  {const q=new T.PlaneGeometry(.21,.297);q.rotateX(-h2);const b=batch(25);b.add(q,{own:true,tone:0});const x=copies(root,b.geo(),matter('page'),pageL.length,'loose sheets');pageL.forEach(([a,y],i)=>x.put(i,a,y))}
  {const b=batch(26);for(const s of [-1,1]){b.add(new T.TorusGeometry(.021,.0016,4,14),{at:[s*.029,.022,0]});b.add(rod(.0014,.125,4),{at:[s*.052,.024,-.062],turn:[h2,0,0]})}b.add(rod(.0014,.018,4),{at:[0,.026,0],turn:[0,0,h2]});const x=copies(root,b.geo(),matter('iron'),glassL.length,'spectacles');glassL.forEach(([a,y],i)=>x.put(i,a,y+PI))}
  {const b=batch(27);b.add(slab(.41,.035,.40,.012,1.5),{at:[0,.445,0]});for(const s of [-1,1]){b.add(box(.034,.43,.034),{at:[s*.175,.215,-.17],grain:1});b.add(box(.034,.90,.034),{at:[s*.178,.45,.185],turn:[.055,0,0],grain:1});b.add(box(.02,.03,.34),{at:[s*.176,.2,.0]})}for(const y of [.62,.74,.855])b.add(box(.33,.055,.016),{at:[0,y,.185+(y-.45)*.055]});b.add(box(.33,.03,.02),{at:[0,.24,-.17]});
   const x=copies(root,b.geo(),oak,chairL.length,'chairs');chairL.forEach(([a,y],i)=>{x.put(i,a,y);x.setColorAt(i,cc.set(['#ffffff','#d9c6b2','#b8a290'][i%3]))})}
  const caseB=batch(9),CD=.36,hand=dir==='ltr'?-1:1;for(const [z0,f,xa,xb,h,rows,cols,sides] of P.CASES)for(const s of (sides.length>1?sides:sides.map(k=>k*hand))){const w=xb-xa,cx=s*(xa+xb)/2,z=z0+f*CD/2;caseB.add(box(w,h,.02),{at:[cx,h/2,z0+f*.015],color:'#5c5048'});
   for(let i=0;i<=cols;i++)caseB.add(box(.05,h,CD),{at:[s*(xa+w*i/cols),h/2,z],grain:1});for(let j=0;j<=rows;j++)caseB.add(box(w,.032,CD-.02),{at:[cx,.09+j*(h-.13)/rows,z]});caseB.add(slab(w+.12,.09,CD+.07,.02),{at:[cx,h+.03,z]});caseB.add(box(w+.03,.09,CD+.02),{at:[cx,.045,z]})}
  const PD=.28;for(const [s,z,w,h,rows,X] of P.PIERS){const x=s*(X-PD/2);caseB.add(box(.02,h,w),{at:[s*(X-.012),h/2,z],color:'#5c5048'});for(const e of [-1,1])caseB.add(box(PD,h,.04),{at:[x,h/2,z+e*(w/2-.02)],grain:1});if(w>1.5)caseB.add(box(PD,h,.04),{at:[x,h/2,z],grain:1});for(let j=0;j<=rows;j++)caseB.add(box(PD-.015,.03,w),{at:[x,.09+j*(h-.13)/rows,z]});caseB.add(slab(PD+.06,.08,w+.1,.02),{at:[x-s*.01,h+.03,z]});caseB.add(box(PD+.015,.09,w+.02),{at:[x,.045,z]})}
  const cases=caseB.done(root,oak,'cases');{const t=cases.geometry.attributes.tint;for(let i=0;i<t.array.length;i++)t.array[i]*=.62}
  {const list=[],flatL=[],r=chance(17),SETS=['#6d2318','#58191a','#7d3a22','#4a1a16','#3a2119','#8b4d28','#5e2a1a','#26211e','#2b3a2c','#6a4a26','#7a2a20','#47201b','#8f6a3c','#2a2a33'];
   const row=(L,room,put)=>{let x=.012;while(x<L-.05){const n=3+(r()*15|0),h=room*(.70+r()*.26),t=.030+r()*r()*.036,c=SETS[r()*SETS.length|0];
     for(let i=0;i<n&&x+t<L;i++){if(r()<.035){const g=.05+r()*.09;if(x+g+t>L)break;x+=g;put(x+t/2+.012,h,t,.13,c);x+=t+.03;continue}put(x+t/2,h*(1-.012*(i%3)),t,0,c);x+=t+.0015}
     if(r()<.22&&x+.34<L){let y=0;const k=2+(r()*3|0);for(let i=0;i<k;i++){const q=.034+r()*.026;if(y+q>room*.8)break;put(x+.17,q,y,0,SETS[r()*SETS.length|0],true);y+=q}x+=.35}else if(r()<.3)x+=.03+r()*.10}};
   const alongZ=(s,X,z0,L,y,room,deep=.2)=>row(L,room,(t,h,k,lean,c,lie)=>lie?flatL.push([[s*(X-.16),y+k+h/2,z0+t],s>0?PI/2:-PI/2,[.21,h,.30],c]):list.push([[s*(X-.155-r()*.014),y+h/2,z0+t],s>0?PI:0,[deep,h,k],c,lean]));
   for(const s of [-1,1]){for(const [Q,n] of [[H,H.bays],[R,2]])for(let i=0;i<n;i++){const z=Q.first-i*Q.pitch,w=2*Q.win.half-.2;for(const [y,hm] of [[.072,.27],[.379,.29]])for(const k of [-1,1])alongZ(s,Q.x,k<0?z-w/2+.04:z+.03,w/2-.08,y,hm)}}
   for(const [s,z,w,h,rows,X] of P.PIERS)for(let j=0;j<rows;j++){const hh=(h-.13)/rows,parts=w>1.5?2:1;for(let q=0;q<parts;q++){const l=w/parts;alongZ(s,X,z-w/2+q*l+.045,l-.09,.107+j*hh,hh-.045)}}
   for(const [z0,f,x0,x1,h0,rows,cols,sides] of P.CASES)for(const s of (sides.length>1?sides:sides.map(k=>k*hand)))for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const bw=(x1-x0)/cols,hh=(h0-.13)/rows,xa=x0+bw*i+.035;row(bw-.07,hh-.05,(t,h,k,lean,c,lie)=>lie?flatL.push([[s*(xa+t),.108+j*hh+k+h/2,z0+f*.19],f>0?0:PI,[.21,h,.30],c]):list.push([[s*(xa+t),.108+j*hh+h/2,z0+f*(.18+r()*.014)],-f*PI/2,[.2,h,k],c,lean]))}
   const g=box(1,1,1);g.setIndex([0,1,4,5,8,9,10,11].flatMap(i=>[0,1,2].map(k=>g.index.getX(i*3+k))));
   g.setAttribute('tint',new T.Float32BufferAttribute(new Float32Array(72).fill(1),3));const b=copies(root,g,matter('leather'),list.length,'books');list.forEach(([at,yaw,sc,c,lean],i)=>{b.put(i,at,yaw,sc,0);if(lean){const o=new T.Object3D();o.position.set(...at);o.rotation.set(lean,yaw,0,'YXZ');o.scale.set(...sc);o.updateMatrix();b.setMatrixAt(i,o.matrix)}b.setColorAt(i,cc.set(c))});
   const fl=copies(root,tm,matter('tome'),flatL.length,'lying volumes');flatL.forEach(([a,y,s,c],i)=>{fl.put(i,a,y+PI/2*0,s);fl.setColorAt(i,cc.set(c))})}
  const half=person=>{const b=batch(person?21:22),k=person?1.55:1.1,o={color:person?'#ffffff':'#b5a698'};
   b.add(slab(.46,.045,.40,.014,k),{at:[0,.0225,0],...o});for(const s of [-1,1])b.add(box(.032,.76,.25),{at:[s*.175,.42,-.01],grain:1,...o});b.add(box(.33,.022,.24),{at:[0,.46,-.01],...o});b.add(box(.33,.09,.02),{at:[0,.17,-.02],...o});b.add(box(.33,.15,.02),{at:[0,.74,.09],...o});b.add(box(.33,.2,.02),{at:[0,.76,-.12],...o});
   b.add(slab(.55,.028,.43,.01,k),{at:[0,.865,0],turn:[.36,0,0],...o});b.add(box(.55,.038,.024),{at:[0,.808,.206],turn:[.36,0,0],...o});return b.geo()};
  const pairs=Object.values(places).filter(p=>p.pair),EXTRA=[[-7.5,5.05,.5],[7.5,4.9,-2.0],[7.45,-3.7,-1.2],[-7.5,-8.3,1.9],[-7.45,-12.5,.9],[7.5,-17.1,-1.9],[2.35,-6.1,.5],[-7.1,8.9,1.1]],human=copies(root,half(true),oak,pairs.length+EXTRA.length,'shtenders, person'),other=copies(root,half(false),oak,pairs.length,'shtenders, machine');
  const openB=batch(23);{const v=S.volume(m,.46,.30,.026);openB.add(v,{at:[0,.885,-.004],turn:[.36,0,0],own:true,tone:0})}const onTop=copies(root,openB.geo(),matter('daf',{side:T.DoubleSide}),pairs.length+EXTRA.length,'folios on shtenders');
  EXTRA.forEach(([x,z,y],j)=>{const i=pairs.length+j;human.put(i,[x,0,z],y);onTop.put(i,[x,0,z],y,j%3===1?.0001:1)});
  const lineB=batch(28);lineB.add(box(.42,.006,.005),{at:[0,.826,.221],turn:[.36,0,0],tone:0});const lines=copies(root,lineB.geo(),matter('glow'),pairs.length,'cool lines'),cool=color('#2f86c9'),lit=new T.Color();
  function pair(i,k){const p=pairs[i],s=p.face,b=p.objectYaw,q=dir==='ltr'?-1:1,gap=K.mix(.235,.66,k),turn=K.mix(PI/2,.42,k);
   const put=(o,e)=>{const l=e*gap,yaw=b+e*turn,at=[p.pair[0],0,p.pair[2]+s*q*l*(q>0?1:-1)];return [at,yaw]};
   const a=put(human,-1),c=put(other,1);human.put(i,...a);onTop.put(i,...a);other.put(i,...c);lines.put(i,...c);lines.setColorAt(i,lit.copy(cool).multiplyScalar(.12+1.9*k));lines.instanceColor.needsUpdate=true}
  {const L=P.lamps(dir).filter(l=>l.length===3),op=batch(29),fit=batch(30),warm=new T.Color(2.7,1.70,.72);op.add(lathe([[0,-.115],[.07,-.105],[.13,-.06],[.155,.0],[.135,.06],[.07,.105],[.055,.13]],14),{color:warm,tone:0});const o=copies(root,op.geo(),matter('opal'),L.length,'opal globes');
   fit.add(lathe([[.062,.12],[.066,.15],[.04,.175],[.012,.2],[.008,.24],[0,.24]],12),{tone:0});const f=copies(root,fit.geo(),matter('brass',{side:T.DoubleSide}),L.length,'their holders'),rb=batch(31);rb.add(rod(.006,1,5),{at:[0,.5,0],color:'#3a2c20',tone:0});const s=copies(root,rb.geo(),matter('plain'),L.length,'their rods');
   L.forEach(([x,y,z],i)=>{const t=z<R.z0?R.h:H.top;o.put(i,[x,y,z]);f.put(i,[x,y,z]);s.put(i,[x,y+.22,z],0,[1,t-y-.22,1])});
   const T4=P.TLAMP,bb=batch(32),gb=batch(33);bb.add(lathe([[0,.02],[.075,.018],[.08,0]].reverse(),16),{tone:0});bb.add(lathe([[.012,.018],[.018,.06],[.008,.1],[.008,.27],[0,.27]],10),{tone:0});bb.add(lathe([[.035,.36],[.05,.355],[.125,.27],[.121,.268],[.04,.35]],18),{tone:0});gb.add(lathe([[0,.255],[.045,.265],[.055,.30],[.03,.34],[0,.35]],10),{color:new T.Color(4.2,2.8,1.3),tone:0});
   const b=copies(root,bb.geo(),matter('brass',{side:T.DoubleSide}),T4.length,'table lamps'),c=copies(root,gb.geo(),matter('glow'),T4.length,'their light');T4.forEach(([x,z],i)=>{b.put(i,[x,TOP,z],i);c.put(i,[x,TOP,z])})}
  {const g=new T.Group();g.position.set(0,4.86,H.z1+.03);root.add(g);const a=batch(34),b=batch(35),c=batch(36),R0=.27;a.add(lathe([[R0-.012,.0],[R0+.03,.0],[R0+.035,.035],[R0+.005,.055],[R0-.012,.04]],28),{turn:[h2,0,0],tone:0});b.add(new T.CircleGeometry(R0,28),{at:[0,0,.02],color:'#f3ead6',tone:0});for(let i=0;i<12;i++){const q=i*PI/6;c.add(box(i%3?.008:.014,.034,.004),{at:[Math.sin(q)*(R0-.035),Math.cos(q)*(R0-.035),.024],turn:[0,0,-q]})}
   for(const [q,l,w] of [[(4+20/60)*PI/6,.13,.016],[20*PI/30,.2,.010]])c.add(box(w,l,.004),{at:[Math.sin(q)*l*.42,Math.cos(q)*l*.42,.028],turn:[0,0,-q]});a.done(g,oak,'rim of the clock');b.done(g,matter('plain'),'its face');c.done(g,matter('iron'),'its strokes and hands')}
  wood.done(root,oak,'wood');
  {const p=places['frank-questions'],s=p.face,g=new T.Group();g.position.set(p.table[0]+s*.25,0,p.table[2]);g.rotation.y=p.objectYaw;root.add(g);
   const tile=batch(41),st=batch(42),ir=batch(43),br=batch(44),gl=batch(45),col=['#f3e6cb','#ecdcbc','#f6ecd6'];let q=0;
   st.add(slab(1.24,.16,.98,.03,1.05),{at:[0,.08,0]});for(const x of [-.42,.42])for(const z of [-.3,.3])st.add(lathe([[.075,0],[.09,.03],[.06,.07],[.06,.2],[.085,.25]],12),{at:[x,.16,z]});
   const tier=(w,d,y,h,nx,ny,nz)=>{for(let j=0;j<ny;j++){for(let i=0;i<nx;i++)tile.add(slab(w/nx-.006,h/ny-.006,.05,.016,1.03),{at:[-w/2+w*(i+.5)/nx,y+h*(j+.5)/ny,d/2-.02],color:col[q++%3],tone:.07});for(const e of [-1,1])for(let i=0;i<nz;i++)tile.add(slab(.05,h/ny-.006,d/nz-.006,.016,1.03),{at:[e*(w/2-.02),y+h*(j+.5)/ny,-d/2+d*(i+.5)/nz],color:col[q++%3],tone:.07})}ir.add(box(w-.05,h,d-.05),{at:[0,y+h/2,0]})};
   {const w=1.06,d=.82,y=.42,h=.9;ir.add(box(w-.05,h,d-.09),{at:[0,y+h/2,-.02]});for(let j=0;j<3;j++)for(const e of [-1,1]){tile.add(slab(.29,.294,.05,.016,1.03),{at:[e*(w/2-.15),y+.15+j*.3,d/2-.02],color:col[q++%3],tone:.07});for(let i=0;i<3;i++)tile.add(slab(.05,.294,d/3-.006,.016,1.03),{at:[e*(w/2-.02),y+.15+j*.3,-d/2+d*(i+.5)/3],color:col[q++%3],tone:.07})}tile.add(slab(.45,.294,.05,.016,1.03),{at:[0,y+.75,d/2-.02],color:col[1]});tile.add(slab(.45,.1,.05,.016,1.03),{at:[0,y+.05,d/2-.02],color:col[0]});
    ir.add(slab(.44,.045,.05,.008,1.6),{at:[0,y+.13,d/2]});ir.add(slab(.44,.045,.05,.008,1.6),{at:[0,y+.575,d/2]});for(const e of [-1,1])ir.add(slab(.045,.45,.05,.008,1.6),{at:[e*.2,y+.35,d/2]});
    gl.add(new T.PlaneGeometry(.36,.4),{at:[0,y+.35,d/2-.03],color:new T.Color(5.6,1.75,.30),tone:0});gl.add(new T.PlaneGeometry(.3,.13),{at:[0,y+.24,d/2-.026],color:new T.Color(8.5,3.9,.9),tone:0});for(let i=-2;i<=2;i++)ir.add(box(.012,.42,.014),{at:[i*.062,y+.35,d/2-.008]});ir.add(tube([[-.13,y+.2,d/2-.02],[0,y+.225,d/2-.015],[.13,y+.19,d/2-.02]],.028,6,7));
    br.add(lathe([[.0,.03],[.016,.026],[.02,.012],[.008,0]],12),{at:[.2,y+.36,d/2+.026],turn:[PI/2,0,0]})}
   st.add(slab(1.18,.075,.94,.03,1.05),{at:[0,1.355,0]});tier(.9,.68,1.39,1.2,3,4,2);st.add(slab(1.02,.07,.8,.03,1.05),{at:[0,2.625,0]});tier(.8,.6,2.66,.3,3,1,2);st.add(slab(.98,.09,.76,.036,1.05),{at:[0,3.0,0]});st.add(slab(.66,.07,.5,.03,1.05),{at:[0,3.08,0]});
   tile.done(g,matter('glaze'),'stove tiles');st.done(g,matter('trim'),'stove stone');ir.done(g,matter('iron'),'stove iron');br.done(g,matter('brass'),'stove brass');gl.done(g,matter('glow'),'fire');
   const log=batch(46),r=chance(8);for(let j=0;j<4;j++)for(let i=0;i<5-j*.5;i++)log.add(rod(.055+r()*.018,.42,7),{at:[-1.02+j*.03+(r()-.5)*.02,.075+j*.105,-.28+i*.128+j*.05],turn:[0,0,PI/2],color:['#c9b79a','#b9a385','#d6c8ae'][r()*3|0],tone:.2});log.done(g,matter('pale'),'birch');
   const fp=V(0,.72,.62).applyEuler(new T.Euler(0,p.objectYaw,0)).add(g.position);U.fireP.value.copy(fp)}
  const bimah=S.bimah(m,root,P);
  const outside=S.outside(m,root,P);
  const pages=options.pages||{},stopOf=(...n)=>{for(const x of n)if(typeof x==='string'){if(pages[x])return pages[x];if(STOPS[x])return x;const k=Object.keys(STOPS).find(k=>x.startsWith(k));if(k)return k}return null};
  const open={},aim={};for(const n of Object.keys(STOPS))open[n]=aim[n]=0;let present=null,told=null;
  const built=n=>S.things.some(o=>o.home===n);
  function lay(n){const k=open[n],p=places[n],w=moving[n],off=built(n)?K.ease(k):0;
   if(w){const gone=off>.6;for(const [i,x,z,yaw] of w.d)dafs.put(i,loc(p,x,TOP+.10*Math.sin(Math.min(1,off/.6)*PI),z-(p.side==='m'?.9:.62)*off),p.objectYaw+yaw,gone?.0001:1-.3*off);for(const i of w.t){const [a,y,s]=tomeL[i];tomes.put(i,a,y,gone?.0001:s)}
    for(const i of shelved[n]||[]){const [a,y,s]=tomeL[i];tomes.put(i,a,y,gone?s:.0001)}}
   const i=pairs.indexOf(p);if(i>=0)pair(i,K.ease(k));
   for(const o of S.things)if(o.home===n&&o.inner)o.inner.visible=n==='four-pillars'||k>.35}
  const all=()=>Object.keys(STOPS).forEach(lay);S.now=all;
  const box3=new T.Frustum(),em=new T.Matrix4(),ball=new T.Sphere();
  const sees=(n,camera)=>{const p=places[n];ball.set(V(p.object[0],1,p.object[2]).applyMatrix4(root.matrixWorld),1.7);return box3.setFromProjectionMatrix(em.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsSphere(ball)};
  function scene({id,uid,station,jump}){present=id===null||id===undefined?null:stopOf(uid,id)||(Object.hasOwn(STOPS,station)?station:told);if(present)aim[present]=1;if(jump){for(const n of Object.keys(STOPS))open[n]=aim[n]=n===present?1:0;all()}}
  const seat=new T.Vector3(),back4=new T.Matrix4();
  function update(dt,t,info){U.time.value=t;
   if(info?.camera){seat.setFromMatrixPosition(info.camera.matrixWorld).applyMatrix4(back4.copy(root.matrixWorld).invert());const inside=Math.abs(seat.x)<8.6&&seat.z<H.z0-.6&&seat.z>R.z1&&seat.y<6;for(const o of outside.skin)o.visible=!inside}
   for(const n of Object.keys(STOPS)){if(n!==present&&aim[n]&&info?.camera&&!sees(n,info.camera)){aim[n]=open[n]=0;lay(n);continue}
    if(open[n]!==aim[n]){open[n]=aim[n]>open[n]?Math.min(aim[n],open[n]+dt/1.2):Math.max(aim[n],open[n]-dt/1.2);lay(n)}}}
  all();
  const bright=(c,k)=>color(c).multiplyScalar(k),stations=Object.fromEntries(Object.entries(places).map(([n,p])=>[n,{at:[0,0,0],yaw:0,object:p.object,objectYaw:p.objectYaw,sheet:p.sheet,plate:p.plate,
    shots:{pane:{eye:p.eye,aim:p.aim,fov:p.fov},near:p.near,object:p.objectShot,wide:{eye:p.eye,aim:p.aim,fov:p.fov+10}}}]));
  const parts={places,bimah,tables,lecterns:{human,other},open,lay,pair,outside,U};
  return {root,parts,whole:true,dome:true,scene,update,stations,arrive(s){told=s},door:[0,1.7,H.z0],gate:P.LANE,travel:(a,b)=>P.travel(a,b,places,T),
   cue(name,d={}){if(name==='stove')U.fireC.value.setRGB(3.4,1.25,.32).multiplyScalar(d.value??1);if(name==='uncover'&&d.stop)aim[d.stop]=1},
   env:{sky:{zenith:bright('#5d8dc2',1.15),middle:bright('#a9c0cc',1.25),horizon:bright('#f6d7a0',1.75),ground:bright('#c4aa7e',1.2),glow:bright('#ffc477',1.7),glowDir:P.SUN,glowSize:.8,stars:0,bands:0},fog:{color:bright('#efd6aa',1.8),density:.007},
    sun:{dir:P.SUN,color:'#ffd9a0',power:0},fill:{dir:[-.7,.45,.5],color:'#ffdfae',power:.8},air:{sky:'#f2e4cc',ground:'#cda06a',power:1.8},spot:{power:0},ibl:.18,paper:1.12,pool:0,rim:0,exposure:.95,bloom:.08,threshold:2.6,shadow:{at:[0,0,0],r:8,size:512},grade:{saturation:1.04,contrast:1.03,vignette:.14}}}
 }}
})();
