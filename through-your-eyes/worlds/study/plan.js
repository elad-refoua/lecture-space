
(() => {
 'use strict';
 const S=window.JourneyStudy=window.JourneyStudy||{};
 const HALL={x:8.5,z0:14.4,z1:-22.2,top:5.75,pitch:4.4,first:11.6,bays:8,win:{half:1.6,sill:.9,rect:4.6,top:5.1},glass:.52},
  ROOM={x:7,z0:-22.6,z1:-36,h:4.2,pitch:4.4,first:-24.6,bays:3,win:{half:1.1,sill:.9,rect:2.95,top:3.25},glass:.46},
  ARCH={half:1.5,rect:2.6,top:4.1},DOOR={half:1.1,rect:2.35,top:3.45},END={half:1,sill:.9,rect:2.4,top:3.4};
 const BAY={turn:20*Math.PI/180,d:5.5,cx:.86,w:3.9,y:2.07,eyeY:1.66,fov:34,sheetO:7.25,sheetR:.6};
 function bay(s,zc,inset,dir){
  const q=dir==='ltr'?-1:1,small=inset>0,{turn:a}=BAY,[d,cx,w,sr]=small?[5.1,.80,3.6,.2]:[BAY.d,BAY.cx,BAY.w,BAY.sheetR],f=[Math.cos(a),-Math.sin(a)],rt=[Math.sin(a),Math.cos(a)],sh=[BAY.sheetO-inset,sr],eye=[sh[0]-d*f[0]-cx*rt[0],sh[1]-d*f[1]-cx*rt[1]];
  const at=(o,r,y=0)=>[+(s*o).toFixed(3),y,+(zc+s*q*r).toFixed(3)],cam=(depth,x,y)=>at(eye[0]+depth*f[0]+x*rt[0],eye[1]+depth*f[1]+x*rt[1],y);
  const E=cam(0,0,BAY.eyeY),A=cam(d,0,BAY.eyeY+.0),yaw=Math.atan2(E[0]-A[0],E[2]-A[2]),T=at(5.6-inset,small?-1.4:-1.15);
  return {table:T,pair:at(6.42-inset,small?.55:.98),face:s,sheet:{at:cam(d,cx,BAY.y),yaw,width:w},eye:E,aim:A,fov:BAY.fov,plate:[...cam(small?3.75:3.9,small?1.72:1.79,.66),yaw],object:T,objectYaw:-s*Math.PI/2,
   near:{eye:cam(.75,.42,1.76),aim:cam(d,cx*.93,1.9),fov:33},objectShot:{eye:cam(1.35,-.62,1.95),aim:[T[0],.98,T[2]],fov:34}}
 }
 function middle(z,{sheet,eye,aim,fov,w,plate}){return {table:[0,0,z],pair:null,sheet:{at:sheet,yaw:0,width:w},eye,aim,fov,plate:[...plate,0],object:[0,0,z],objectYaw:0,
  near:{eye:[sheet[0],sheet[1]-.25,sheet[2]+w*1.12],aim:[sheet[0],sheet[1]-.12,sheet[2]],fov:34},objectShot:{eye:[0,eye[1]+.35,z+3.1],aim:[0,.95,z],fov:36}}}
 const STOPS={
  plato:['w',11.6,2,'הלוח השחור, ליד הדלת','the black tablet, by the door','table'],'good-question':['w',7.2,2,'הזרוע שבין החלונות','the bracket between the windows','none'],
  'same-sentence':['w',2.8,3,'שני השולחנות','the two tables','table'],extended:['w',-1.6,3,'שולחן ההעתקה','the copying table','table'],'red-team':['w',-6,3,'החלון המואר','the lit window','table'],
  'ten-stages':['w',-10.4,3,'מתקן התפירה','the sewing frame','table'],'skill-inside':['w',-14.8,2,'הדף עם החלונות','the page with windows','table'],'hypotheses-only':['w',-19.2,2,'החלון אל השדה','the window on the field','table'],
  'frank-questions':['e',11.6,2,'התנור','the stove','stove'],'its-mind':['e',7.2,3,'הסורג','the lattice','table'],'prompt-doctor':['e',2.8,3,'הנבל','the lyre','table'],'guide-dont-run':['e',-1.6,3,'שולחן העטים','the table of pens','table'],
  'written-layer':['e',-6,2,'החלון המזרחי','the east window','table'],'one-rule':['e',-10.4,2,'המובייל','the mobile','table'],'three-checks':['e',-14.8,2,'הנפות','the sieves','table'],'paper-with-machine':['e',-19.2,2,'המגילה','the scroll','table'],
  'teach-with-it':['rw',-24.6,2,'ספסל הלבנים','the bench of bricks','table'],'learning-two':['re',-24.6,2,'שתי הקשתות','the two arches','table'],'old-master-tutor':['rw',-29,1,'ספסל העדשות','the bench of lenses','table'],'first-tries':['re',-29,3,'קופסת הצעצועים','the box of toys','table'],
  'ten-principles':['m',5,3,'השולחן הראשון','the first table','table'],'four-pillars':['m',-3.6,3,'הבימה','the bimah','none'],'tools-table':['m',-14.2,1,'השולחן הארוך','the long table','table'],'two-readers':['m',-32.3,1,'קצה הבית','the end of the house','table']};
 const OBJECT={'four-pillars':'bimah','ten-principles':'forme','same-sentence':'stencil','its-mind':'lattice',extended:'pantograph','guide-dont-run':'string-cross','red-team':'held-page','ten-stages':'sewing-frame','prompt-doctor':'ten-strings','first-tries':'five-toys'};
 const LONG={'ten-principles':[3.3,1.9],'tools-table':[5.2,1.5],'two-readers':[1.7,1.15]},TABLE=[1.75,.92],TOP=.78;
 function places(dir='rtl'){
  const out={},q=dir==='ltr'?-1:1;
  for(const [n,[side,z]] of Object.entries(STOPS)){
   let p;
   if(side==='m'){
    if(n==='ten-principles')p=middle(z,{sheet:[0,2.82,1.95],eye:[0,2.06,9.15],aim:[0,1.93,1.95],fov:37,w:5,plate:[q*2.95,1.62,2.3]});
    else if(n==='tools-table')p=middle(z,{sheet:[0,2.82,-18.3],eye:[0,2.06,-10.75],aim:[0,1.93,-18.3],fov:36,w:5,plate:[q*3,1.62,-18]});
    else if(n==='two-readers')p=middle(z,{sheet:[q*1.72,2.2,-34.75],eye:[q*.95,1.7,-28.7],aim:[q*.8,1.8,-34.75],fov:35,w:3.45,plate:[q*2.75,.66,-33.6]});
    else{const a=8*Math.PI/180,f=[-Math.sin(a),-Math.cos(a)],rt=[Math.cos(a),-Math.sin(a)],e=[3,3.05],cam=(d,x,y)=>[+(q*(e[0]+d*f[0]+x*rt[0])).toFixed(3),y,+(e[1]+d*f[1]+x*rt[1]).toFixed(3)],E=cam(0,0,1.7),A=cam(4.3,0,1.86);
     p={table:null,pair:null,sheet:{at:cam(4.3,1.6,2.12),yaw:q*a,width:3.3},eye:E,aim:A,fov:47,plate:[...cam(3.9,2.55,.62),q*a],object:[0,0,z],objectYaw:0,near:{eye:cam(.9,1.25,1.95),aim:cam(4.3,1.5,2.05),fov:33},objectShot:{eye:[q*2,1.75,3.1],aim:[0,1.75,z],fov:42}}}
   }else p=bay(side.endsWith('w')?-1:1,z,side[0]==='r'?1.5:0,dir);
   if(n==='frank-questions'){p.table=p.object=[p.table[0],0,p.table[2]-.42*q]}
   out[n]={name:n,side,...p,cover:STOPS[n][5]}
  }
  return out
 }
 const LANE={eye:[-1.9,1.75,33],aim:[.4,3.3,15],fov:46},GATE={eye:[0,1.9,13.4],aim:[0,1.78,-10],fov:52},ABOVE={eye:[25,17,30],aim:[-3,1.5,-6],fov:46};
 const CASES=[[HALL.z1,1,2.25,8.2,3.55,8,3,[-1,1]],[HALL.z0,-1,1.75,8.2,3.55,8,3,[-1,1]],[ROOM.z0,-1,2.1,6.75,2.36,6,2,[-1]],[ROOM.z1,1,1.35,6.7,2.9,7,2,[-1,1]]];
 const PIERS=[];for(const s of [-1,1]){for(let i=0;i<7;i++){const z=+(HALL.first-HALL.pitch*(i+.5)).toFixed(2);if(!(s<0&&i===0))PIERS.push([s,z,1.06,2.74,7,HALL.x])}for(let i=0;i<2;i++)PIERS.push([s,+(ROOM.first-ROOM.pitch*(i+.5)).toFixed(2),1.9,2.36,6,ROOM.x])}
 const SUN=[-.77,.55,.32];
 function lamps(dir){return [...Object.values(places(dir)).filter(p=>p.side!=='m'&&p.table&&p.name!=='frank-questions').map(p=>[p.table[0],2.52,p.table[2]]),[-.5,2.42,-3.95,1],...TLAMP.map(([x,z])=>[x,TOP+.31,z,.16])]}
 const TLAMP=[[-.62,3.62],[.66,3.55],[-.5,-16.45],[.5,-16.5],[.38,-32.95]];
 S.plan={CASES,PIERS,SUN,TLAMP,lamps,HALL,ROOM,ARCH,DOOR,END,STOPS,OBJECT,LONG,TABLE,TOP,places,line,travel,LANE,GATE,ABOVE,GROUND:-.5};
 const WAY=2.95,CROSS=[9.1,.9,-8.4,-19.6];
 function line(a,b,places){
  const A=a?places[a].eye:LANE.eye,B=b?places[b].eye:LANE.eye,pts=[A],inRoom=p=>p[2]<-22.4,y=1.78;let p=A;const go=q=>{pts.push(q);p=q};
  const side=q=>Math.sign(q[0])||1,lane=(from,to)=>{
    const s=side(to),far=Math.abs(from[2]-to[2]);if(side(from)!==s||Math.abs(from[0])<1){const lo=Math.min(from[2],to[2]),hi=Math.max(from[2],to[2]),c=[...CROSS].sort((m,n)=>Math.abs(m-from[2])-Math.abs(n-from[2]))[0];
      if(Math.abs(from[0])>=1){go([side(from)*WAY*.9,y,(from[2]+c)/2]);go([0,y,c])}go([s*WAY*.8,y,c+(to[2]<c?-1.6:1.6)])}else if(far>5)go([s*WAY,y,from[2]+(to[2]-from[2])*.28]);if(far>8)go([s*WAY,y,from[2]+(to[2]-from[2])*.72])};
  if(!a){go([-.6,1.78,25]);go([0,1.8,17.5]);go([0,1.88,13.2]);if(b)go([side(B)*1.5,1.86,Math.max(9.6,Math.min(11,B[2]+3))])}
  const T0='tools-table',deep=q=>q[2]<-10.9;
  if(a===T0&&deep(B)){const s=b?side(inRoom(B)?[places[b].face||1]:B):1;go([s*1.55,y,-10.3]);go([s*2.5,y,-12.2])}
  if(b===T0&&deep(p)){if(inRoom(p)){const s=places[a].face||1;go([0,y,-23.6]);go([0,y,-21]);go([s*2.3,y,-18.4]);go([s*2.6,y,-13]);go([s*1.6,y,-10.2])}else{const s=side(p);if(p[2]<-14)go([s*2.7,y,-14]);go([s*2.4,y,-11.4]);go([s*1.5,y,-10.1])}pts.push(B);return pts}
  if(!inRoom(p)&&inRoom(B)){if(p[2]>-19)lane(p,[side(p)*WAY,y,-18.2]);if(p[2]>-17.5)go([side(p)*WAY*.93,y,-17.7]);go([0,y,-21.2]);go([0,y,-23.2])}
  else if(inRoom(p)&&!inRoom(B)){go([0,y,-23.6]);go([0,y,-21]);if(b)lane([side(B)*1.2,y,-20.5],B)}
  else if(!inRoom(p)&&b&&Math.hypot(p[0]-B[0],p[2]-B[2])>3)lane(p,B);
  if(!b){if(p[2]<9)lane(p,[side(p)*WAY,y,9.6]);go([0,1.86,12.6]);go([0,1.8,17.5]);go([-.6,1.78,25])}
  pts.push(B);return pts.filter((q,i)=>!i||Math.hypot(q[0]-pts[i-1][0],q[2]-pts[i-1][2])>.35)}
 function travel(a,b,places,T){
  if(a&&!places[a]||b&&!places[b])return null;const V=p=>new T.Vector3(...p),pts=line(a,b,places).map(V);if(pts.length<2)pts.push(pts[0].clone().add(V([0,0,.01])));
  const c=new T.CatmullRomCurve3(pts,false,'centripetal'),len=c.getLength(),ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};c.arcLengthDivisions=160;c.updateArcLengths();
  const aA=a?V(places[a].aim):V([0,2.6,12]),aB=b?V(places[b].aim):V([0,1.8,34]);
  return {ms:Math.round(Math.max(1900,Math.min(9000,1300+len*240))),length:len,at(k){const u=ease(k),p=c.getPointAt(u),ah=c.getPointAt(Math.min(1,u+.2)).setY(1.72);if(ah.distanceTo(p)<1.1)ah.copy(aB);
   const aim=aA.clone().lerp(ah,ease(k/.35)).lerp(aB,ease((k-.5)/.46));return {eye:p,aim,fov:38+14*Math.sin(Math.min(1,k*1.0)*Math.PI)}}}}
 if(typeof module!=='undefined')module.exports=S.plan
})();
