
window.makeStudyObject=function(T,kind){
 'use strict';
 const root=new T.Group(), PI=Math.PI, tau=2*PI, {sin,cos}=Math;
 root.name='study-'+kind;
 const V=(...v)=>new T.Vector3(...v), axis=V(0,1,0);
 const mat=(color,emissive=0x000000,specular=0x696264,shininess=39)=>
  new T.MeshPhongMaterial({color,emissive,specular,shininess});
 const gold=mat(0xde9c4f,0x562800,0xffe8a0,65),brass=mat(0x8b4726,0x301500),
  iron=mat(0x122432,0x060a0c,0x5c92a3), charcoal=mat(0x202226,0x030409),
  teal=mat(0x0d6571,0x032533,0x5ceaf9), cream=mat(0xffebc3,0x625038);
 const lit=c=>new T.MeshBasicMaterial({color:c});
 const blue=lit(0x66ebff),hot=lit(0xffbf60),mint=lit(0x7dfad1);
 const add=(geo,m,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geo,m);root.add(o);o.position.set(x,y,z);
  o.castShadow=!m.isMeshBasicMaterial&&!m.transparent;o.receiveShadow=!m.transparent;return o
 };
 const box=(m,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(m,x,y,z,r,h,t=r,n=32)=>add(new T.CylinderGeometry(t,r,h,n),m,x,y,z);
 const ball=(m,x,y,z,r)=>add(new T.SphereGeometry(r,16,10),m,x,y,z);
 const disc=(...a)=>{const o=cyl(...a);o.rotation.x=PI/2;return o};
 const ring=(m,x,y,z,r,b=.005,flat=false)=>{
  const o=add(new T.TorusGeometry(r,b,6,44),m,x,y,z);
  if(flat)o.rotation.x=PI/2;return o
 };
 function bar(m,a,b,r){
  const d=b.clone().sub(a),p=a.clone().lerp(b,.5);
  const o=cyl(m,p.x,p.y,p.z,r,d.length(),r,10);
  o.quaternion.setFromUnitVectors(axis,d.normalize());return o
 }
 function curve(m,p,r){
  return add(new T.TubeGeometry(new T.CatmullRomCurve3(p),22,r,6,false),m)
 }
 const spun=(m,x,z,profile)=>add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48),m,x,0,z);
 const scratch=new T.Object3D();
 function bank(geo,m,n){
  const o=new T.InstancedMesh(geo,m,n);o.frustumCulled=false;
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(o);
  return (i,x,y,z,sx,sy=sx,sz=sx,angle=0)=>{
   scratch.position.set(x,y,z);scratch.scale.set(sx,sy,sz);
   scratch.rotation.set(0,0,angle);scratch.updateMatrix();o.setMatrixAt(i,scratch.matrix);
   if(i===n-1)o.instanceMatrix.needsUpdate=true
  }
 }
 const animate=[];
 if(kind==='studio'){
  box(iron,0,.029,.143,.55,.058,.32);
  box(teal,0,.063,.143,.50,.012,.286);
  for(let i=-3;i<=3;i++){
   const x=i*.06;
   for(let row=0;row<2;row++)cyl(row?cream:gold,x,.086,.058+row*.052,.018,.034,.015,12);
   box(charcoal,x,.071,.2,.012,.005,.115);
   box(i===3?hot:cream,x,.085,.19+.034*sin(i*2),.035,.023,.018)
  }
  for(const d of [-1,1]){
   const A=V(.624*d,.088,-.09),B=V(.58*d,.57,-.21),C=V(.308*d,.548,-.16);
   cyl(iron,A.x,.018,A.z,.1,.036);cyl(gold,A.x,.043,A.z,.088,.014);
   for(const p of [A,B,C]){
    disc(iron,p.x,p.y,p.z,.048,.067);disc(gold,p.x,p.y,p.z+.034,.031,.018);
    disc(brass,p.x,p.y,p.z+.045,.013,.005)
   }
   for(const [p,q] of [[A,B],[B,C]]){
    const off=V(p.y-q.y,q.x-p.x,0).normalize();
    for(const k of [-1,1])bar(iron,p.clone().addScaledVector(off,.023*k),q.clone().addScaledVector(off,.023*k),.011);
    bar(gold,p.clone().lerp(q,.18),q.clone().lerp(p,.18),.008)
   }
   const X=C.x;
   bar(gold,C,V(X,.51,-.035),.012);
   disc(iron,X,.448,-.11,.078,.23);
   disc(brass,X,.448,-.19,.086,.02);
   disc(gold,X,.448,.008,.087,.028);
   disc(charcoal,X,.448,.028,.078,.013);
   for(let j=-4;j<=4;j++){
    const y=j*.015,l=Math.sqrt(.072**2-y*y);
    bar(gold,V(X-l,.448+y,.039),V(X+l,.448+y,.039),.0046)
   }
   ring(hot,X,.448,.032,.087,.0035);
   curve(charcoal,[V(X,.448,-.235),V(.40*d,.57,-.252),V(.57*d,.578,-.245),V(.653*d,.29,-.19),A,V(.50*d,.019,-.20),V(.22*d,.024,-.014)],.007);
   const cx=d*.465;
   const arc=Array.from({length:18},(_,i)=>V(cx+.113*cos(i*PI/17),.084,.158-.129*sin(i*PI/17)));
   curve(iron,arc,.021);
   curve(gold,arc.map(p=>p.clone().add(V(0,.02,0))),.005);
   for(const s of [-1,1]){
    const x=cx+s*.103;
    const pad=cyl(charcoal,x,.079,.187,.078,.064);pad.rotation.z=PI/2;
    const band=cyl(gold,x+s*.026,.079,.187,.079,.009);band.rotation.z=PI/2;
    const cap=cyl(iron,x+s*.046,.079,.187,.063,.031);cap.rotation.z=PI/2
   }
  }
  box(iron,0,.327,-.317,.34,.65,.032);
  box(gold,0,.752,-.329,1.024,.268,.047);
  box(iron,0,.752,-.30,1.003,.246,.022);
  const wave=bank(new T.BoxGeometry(),mint,53);
  animate.push((t,f)=>{
   for(let i=0;i<53;i++){
    const a=.22+.78*Math.pow(cos(.19*i-t*1.17),2);
    const v=.012+.18*a*Math.abs(sin(i*2.6+t*4.9))*(.6+.4*f);
    wave(i,(i-26)*.018,.752,-.282,.009,v,.008)
   }
  })
 }
 if(kind==='cinema'){
  box(iron,.061,.035,-.052,.738,.07,.386);
  box(gold,.061,.079,-.052,.701,.019,.361);
  box(teal,.061,.232,-.052,.621,.292,.301);
  box(iron,.061,.236,.103,.558,.232,.031);
  for(let i=0;i<8;i++)box(brass,.08+.027*i,.249,.124,.012,.131,.016);
  for(const x of [-.135,-.033])for(const y of [.177,.282]){
   disc(gold,x,y,.132,.038,.023);disc(iron,x,y,.156,.03,.033);
   box(cream,x,y,.173,.005,.036,.003).rotation.z=x*12
  }
  const spokes=bank(new T.BoxGeometry(),gold,12);
  for(const d of [-1,1]){
   const x=.06+d*.257,y=.655;
   bar(iron,V(.06+d*.151,.36,-.108),V(x,y,-.108),.033);
   disc(charcoal,x,y,-.026,.182,.101);
   ring(gold,x,y,.053,.237,.016);ring(brass,x,y,-.091,.237,.016);
   ring(brass,x,y,.051,.175,.008);ring(charcoal,x,y,.048,.216,.010);
   disc(gold,x,y,.056,.059,.037);disc(iron,x,y,.082,.034,.022);
   disc(cream,x,y,.096,.014,.006);
   const roller=V(x,.389,.02);
   disc(gold,roller.x,roller.y,.02,.035,.053);
   bar(charcoal,V(x+d*.18,y,0),roller,.009)
  }
  animate.push((t,f)=>{
   for(let i=0;i<12;i++){
    const a=i*PI/3+t*1.25;
    spokes(i,(i<6?-.197:.317)+.131*cos(a),.655+.131*sin(a),.05,.202,.041,.016,a)
   }
  });
  const p=V(-.205,.258,-.04),dir=V(-1,.19,.53).normalize(),at=s=>p.clone().addScaledVector(dir,s);
  for(const [s,end,r,m] of [[0,.158,.112,iron],[.154,.183,.122,gold],[.179,.336,.084,brass],[.324,.423,.117,iron],[.415,.449,.124,gold],[.448,.458,.104,teal],[.457,.463,.081,blue]]){
   bar(m,at(s),at(end),r)
  }
  for(let j=0;j<3;j++)bar(gold,at(.34+j*.024),at(.348+j*.024),.119);
  for(let j=0;j<2;j++){
   const x=.476+j*.025,z=.216-j*.022,y=.032+.065*j;
   cyl(iron,x,y,z,.191,.062);ring(gold,x,y+.013,z,.191,.006,true);
   ring(brass,x,y+.032,z,.147,.004,true);cyl(teal,x,y+.031,z,.061,.004)
  }
 }
 if(kind==='words'){
  const glass=new T.MeshPhongMaterial({color:0xcaf4f7,transparent:true,opacity:.25,shininess:90,
   specular:0xc5f9ff,side:T.DoubleSide,depthWrite:false});
  const porcelain=mat(0xfff2d5,0x54432e,0xfff6cf,54), tea=mat(0xb74f13,0x6f2202),
   coffee=mat(0xb76a30,0x3b1605),water=mat(0x3d8da8,0x104f79,0xa1eeff,85),leaf=mat(0x68a33e,0x173503);
  const X=-.48,Z=-.049;
  spun(glass,X,Z,[[.11,0],[.132,.01],[.155,.474],[.146,.474],[.124,.03],[.114,.02]]);
  ring(cream,X,.472,Z,.15,.005,true);ring(blue,X,.019,Z,.132,.006,true);
  cyl(water,X,.175,Z,.121,.292,.138,40);
  ring(blue,X,.321,Z,.135,.005,true);
  for(let i=0;i<8;i++){
   const a=.85*sin(3.9*i),h=.068+i*.031;
   ring(blue,X+sin(a)*.134,h,Z+cos(a)*.135,.006+.005*cos(i)**2,.00165).rotation.y=a
  }
  const z=.117;
  spun(porcelain,0,z,[[0,.001],[.103,.001],[.228,.036],[.23,.05],[.214,.05],[.108,.023],[0,.023]]);
  ring(gold,0,.051,z,.214,.005,true);
  spun(porcelain,0,z,[[.089,.023],[.1,.026],[.104,.062],[.148,.095],[.17,.154],[.185,.244],[.184,.269],[.17,.27],[.163,.209],[.15,.161],[.1,.096],[.05,.068],[0,.068]]);
  ring(gold,0,.267,z,.181,.005,true);
  curve(porcelain,[V(.175,.212,z),V(.236,.23,z),V(.261,.182,z),V(.218,.125,z),V(.143,.112,z)],.019);
  cyl(coffee,0,.235,z,.162,.022,.168,48);
  ring(cream,0,.247,z,.155,.003,true);
  for(let i=0;i<4;i++){
   const w=.11-i*.018;
   curve(porcelain,[V(-w,.248,z-.053+i*.009),V(-w*.84,.248,z+.011),V(0,.248,z+.091-i*.019),
    V(w*.84,.248,z+.011),V(w,.248,z-.053+i*.009)],.006)
  }
  const rosetta=ball(porcelain,0,.249,z-.019,.043);rosetta.scale.set(.84,.069,1);
  const x=.49;
  spun(glass,x,Z,[[.002,.002],[.136,.002],[.153,.022],[.163,.36],[.156,.363],[.142,.026],[.012,.016]]);
  cyl(tea,x,.148,Z,.138,.262,.15,48);
  for(const h of [.021,.359])ring(cream,x,h,Z,h>.1?.16:.146,.005,true);
  curve(glass,[V(.636,.30,Z),V(.694,.3,Z),V(.705,.219,Z),V(.688,.112,Z),V(.633,.1,Z)],.019);
  for(const side of [-1,1]){
   const o=ball(leaf,x+.042*side,.302,Z,.069);
   o.scale.set(1,.18,.53);o.rotation.z=side*.45
  }
  curve(cream,[V(.45,.305,Z),V(.489,.375,.053),V(.491,.36,.116),V(.521,.207,.119)],.002);
  box(cream,.522,.173,.123,.072,.09,.005).rotation.z=.14;
  disc(teal,.522,.173,.128,.021,.005);
  const steam=new T.MeshBasicMaterial({color:0xfff4d7,transparent:true,opacity:.33,depthWrite:false});
  for(const [xc,yc,zc] of [[0,.275,z],[x,.381,Z]]){
   for(const side of [-1,1]){
    const trail=curve(steam,Array.from({length:12},(_,j)=>V(.031*sin(j*.65+side),j*.021,.006*cos(j))),.0055);
    trail.position.set(xc+.039*side,yc,zc);
    animate.push((t,f)=>{trail.scale.y=.85+.15*sin(2.6*t+side+xc);trail.rotation.y=.46*cos(2*t+side);
     steam.opacity=.26+.21*f})
   }
  }
 }
 if(kind==='agents'){
  const glass=mat(0x0e425a,0x062231);
  const ice=lit(0xb9fff3), glow=lit(0x40dccb);
  const ellipse=(m,r,b,h)=>{const o=ring(m,0,h,0,r,b,true);o.scale.y=.604};
  const base=cyl(iron,0,.027,0,.681,.054,.69,64);base.scale.z=.605;
  const face=cyl(glass,0,.058,0,.672,.012,.672,64);face.scale.z=.605;
  ellipse(gold,.68,.009,.055);ellipse(blue,.627,.003,.065);ellipse(mint,.32,.005,.066);
  const data=[], actors=[];
  for(let j=0;j<2;j++){
   const r=j?.557:.324,n=j?14:8;
   for(let i=0;i<n;i++){
    const a=tau*(i+.5)/n;
    const px=cos(a)*r,pz=sin(a)*r*.58,h=.044+.119*(.5-.5*sin(a))+.066*(.5+.5*sin(5*a));
    const guide=j===0&&i===1, material=guide?gold:teal,light=guide?hot:glow;
    cyl(material,px,.065+h/2,pz,.055,h,.055,6);
    cyl(light,px,.07+h,pz,.056,.01,.056,6);
    const bust=ball(material,px,.091+h,pz,.046);
    bust.scale.set(1.08,.61,.82);
    ball(guide?hot:ice,px,.15+h,pz,.035);
    const point=V(px,.15+h,pz);
    actors.push(point);
    if(!j||i%2) data.push(new T.QuadraticBezierCurve3(point,V(px*.61,.70,pz*.6),V(0,.588,0)))
   }
  }
  for(let k=0;k<14;k++){
   const a=actors[k+8],b=actors[Math.floor(8*(k+.5)/14)];
   bar(glow,a,b,.0025);bar(blue,a,actors[8+(k+1)%14],.00185)
  }
  cyl(teal,0,.211,0,.104,.297,.045,12);
  for(let k=0;k<3;k++)ring(k===1?hot:mint,0,.304+.046*k,0,.092+.018*k,.006,true);
  ball(glow,0,.588,0,.107);
  ring(gold,0,.588,0,.167,.007).rotation.x=.89;
  ring(mint,0,.588,0,.201,.004).rotation.set(-.51,.37,.7);
  const bankIn=bank(new T.IcosahedronGeometry(1,1),hot,data.length);
  data.forEach(c=>add(new T.TubeGeometry(c,14,.0021,4,false),teal));
  animate.push((t,f)=>data.forEach((line,i)=>{
   const k=(t*.52+i*.637)%1;
   const p=line.getPoint(k);
   bankIn(i,p.x,p.y,p.z,.008+.011*f+.003*sin(PI*k))
  }))
 }
 root.userData.animate=(seconds,focus=1)=>{
  for(const fn of animate)fn(seconds,focus)
 };
 root.userData.animate(0,1);
 return root
};
