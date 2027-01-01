
(() => {
 'use strict';
 const L=window.JourneyLighthouse=window.JourneyLighthouse||{};
 const RATIO=16/9,RAD=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const Y={quay:1,wall:1.4,yard:4.2,foot:5,watch:19,lens:23.5},TOWER=[10,-12];
 const S={
  bollard:  {he:'עמוד הקשירה',          t:[-16.6,1.45,11.8], eye:[-13.6,2.5,13.2],  aim:[-16.6,1.5,11.8], lens:42, floor:1,   pane:{eye:[-12.9,2.5,12.6],lens:40,pitch:-7,tx:.6}},
  berths:   {he:'שלושת המעגנים',        t:[-16.9,1.3,6],     eye:[-12,2.65,8.4],    aim:[-17,1.2,6],      lens:46, floor:1,   pane:{eye:[-11.9,2.6,8.2],lens:42,pitch:-6,tx:.62}},
  shelf:    {he:'הארגז על שפת הים',     t:[-16.2,1.3,-1.5],  eye:[-11.9,2.65,.2],   aim:[-16.4,1.1,-1.5], lens:44, floor:1,   pane:{eye:[-11.7,2.6,.5],lens:40,pitch:-7,tx:.69}},
  hatch:    {he:'אשנב החנות',           t:[-10.9,2,-7],      eye:[-14.6,2.65,-6],   aim:[-10.6,2.1,-7],   lens:44, floor:1,   pane:{eye:[-16.7,2.6,-5.3],lens:44,pitch:-2,tx:.62}},
  cleat:    {he:'הוו והחבלים',          t:[-20.5,1.6,-14.4], eye:[-16.6,3.05,-15],  aim:[-20.5,1.7,-14.4],lens:46, floor:1.4, pane:{eye:[-16.9,2.95,-14],lens:40,pitch:-7}},
  crane:    {he:'העגורן ושובר הגלים',   t:[-25.4,2.6,-19.6], eye:[-25.2,3.4,-14.4], aim:[-25.4,2.6,-19.6],lens:48, floor:1.4, pane:{eye:[-23.7,3.05,-14],lens:50,pitch:2,tx:.68}},
  point:    {he:'קצה שובר הגלים',       t:[-34.5,2.6,-24.4], eye:[-31.9,3.05,-22.4],aim:[-34.5,2.7,-24.4],lens:46, floor:1.4, pane:{eye:[-31.3,3.05,-22],lens:40,pitch:-3}},
  chartroom:{he:'חדר המפות',            t:[3.5,5.2,5],      eye:[3.5,5.95,7.9],    aim:[3.5,5.25,5],     lens:42, floor:4.2, pane:{eye:[3.3,5.95,8.3],lens:42,pitch:-7,tx:.6,w:2.3}},
  bench:    {he:'שולחן הפנס',           t:[9.5,5.2,6],       eye:[9.3,5.75,8.7],    aim:[9.5,5.2,6],      lens:40, floor:4.2, pane:{eye:[9.3,5.8,9.1],lens:44,pitch:2,tx:.62,w:2.4}},
  rail:     {he:'המעקה מעל הנמל',       t:[-7,5.25,-3.5],    eye:[-4.2,5.85,-2],    aim:[-7,5.2,-3.5],    lens:42, floor:4.2, pane:{eye:[-3.5,5.9,-2.1],lens:43,pitch:-7,tx:.665}},
  engine:   {he:'בית הצופר',            t:[14.8,5.5,-2.5],   eye:[9.6,5.85,-1],     aim:[15.5,5.3,-2.5],  lens:46, floor:4.2, pane:{eye:[8.7,5.85,-1.6],lens:46,pitch:-2,tx:.56}},
  mast:     {he:'תורן הדגלים',          t:[-1.5,7,-13.5],    eye:[.8,5.6,-6.6],     aim:[-1.5,7.6,-13.5], lens:52, floor:4.2, pane:{eye:[.6,5.75,-6],lens:50,pitch:5,tx:.62}},
  watch:    {he:'חדר המשמרת',           t:[10,14,-12],       eye:[-6.1,5.85,6.2],   aim:[10,14.5,-12],    lens:50, floor:4.2, pane:{eye:[-6.3,5.85,6.3],lens:61,pitch:14.5,tx:.52,w:2.6,sy:-.33,fill:.58,px:-.36,py:-.79}}
 };
 const PAGES={'no-name':'berths','never-typed':'shelf','planted-line':'chartroom','two-logbooks':'rail','no-keeper':'watch','four-for-a-client':'bollard',flags:'mast','off-switch':'engine',unanswered:'point',shop:'hatch','before-you-build':'bench','one-and-twelve':'cleat','new-laws':'crane'};
 const stationOf=(...names)=>{for(const n of names)if(typeof n==='string'){if(S[n])return n;for(const k of Object.keys(PAGES))if(n===k||n.startsWith(k+'-'))return PAGES[k]}return null};
 function pane(name,dir){
  const s=S[name],p=s.pane||{},side=dir==='ltr'?1:-1,eye=p.eye||s.eye,lens=p.lens||38,fill=p.fill||.65,w=p.w||2.7,pitch=(p.pitch??-5)*RAD,tx=p.tx??.64;
  const tv=Math.tan(lens/2*RAD),th=tv*RATIO,d=w/fill/(2*th);
  const bearing=Math.atan2(s.t[0]-eye[0],-(s.t[2]-eye[2])),yaw=bearing-side*Math.atan(tx*th);
  const f=[Math.sin(yaw),0,-Math.cos(yaw)],r=[Math.cos(yaw),0,Math.sin(yaw)],cp=Math.cos(pitch),sp=Math.sin(pitch);
  const at=(x,y,z)=>{const u=y*tv*z,fwd=z*cp-u*sp,up=z*sp+u*cp;return [0,1,2].map(i=>eye[i]+f[i]*fwd+r[i]*x*th*z+(i===1?up:0))};
  const sheet=at(-side*(.975-fill),p.sy??.085,d);
  const px=-side*(p.px??.8),py=p.py??-.8;let z=d-.3,plate=at(px,py,z);while(plate[1]<s.floor+.17&&z>1.05)plate=at(px,py,z-=.05);
  return {pane:{eye,aim:at(0,0,4),fov:lens},sheet:{at:sheet,yaw:-yaw,width:w},plate:[...plate,-yaw]}
 }
 const round=a=>Array.isArray(a)?a.map(round):a&&typeof a==='object'?Object.fromEntries(Object.entries(a).map(([k,v])=>[k,round(v)])):typeof a==='number'?+a.toFixed(3):a;
 function stations(dir='rtl',names=Object.keys(S)){
  return Object.fromEntries(names.map(n=>{const k=S[n]?n:'watch',s=S[k],q=pane(k,dir),own={eye:s.eye,aim:s.aim,fov:s.lens};
   return [n,round({at:[0,s.floor,0],yaw:0,object:[0,-s.floor,0],objectYaw:0,sheet:{...q.sheet,at:q.sheet.at.map((v,i)=>i===1?v-s.floor:v)},plate:q.plate,shots:lower({pane:q.pane,object:own,close:{eye:s.eye.map((v,i)=>mix(v,s.aim[i],i===1?.12:.25)),aim:s.aim,fov:s.lens},wide:own},s.floor)})]}))
 }
 const lower=(shots,y)=>Object.fromEntries(Object.entries(shots).map(([k,v])=>[k,{...v,eye:[v.eye[0],v.eye[1]-y,v.eye[2]],aim:[v.aim[0],v.aim[1]-y,v.aim[2]]}]));
 const E=1.65,N={
  door:[0,4.25,22.6],mouth:[0,4.85,16.9],yard:[-.9,4.2,10.6],west:[-3.2,4.2,1.5],north:[-1.4,4.2,-5],east:[8.2,4.2,.6],lee:[9.1,4.2,11.2],hut:[-.7,4.2,7.7],inhut:[2.2,4.2,7.9],
  head:[-4,4.2,10.8],foot:[-11.4,1,10.9],quay:[-13.4,1,5],quay2:[-13.4,1,-2.5],root:[-16.6,1.4,-10.4],mid:[-24.6,1.4,-16.4],end:[-31,1.4,-21.4]};
 const LINKS='door-mouth mouth-yard yard-west yard-head yard-hut hut-inhut west-north west-east north-east west-hut yard-lee head-foot foot-quay quay-quay2 quay2-root root-mid mid-end'.split(' ').map(x=>x.split('-'));
 const NEAR={bollard:'foot',berths:'quay',shelf:'quay2',hatch:'quay2',cleat:'root',crane:'mid',point:'end',chartroom:'inhut',bench:'lee',rail:'west',engine:'east',mast:'north',watch:'west'};
 function path(a,b){const far={[a]:0},from={},open=new Set([a]),D=(p,q)=>Math.hypot(...N[p].map((v,i)=>v-N[q][i]));
  while(open.size){let n=null;for(const k of open)if(n===null||far[k]<far[n])n=k;open.delete(n);if(n===b)break;for(const [p,q] of LINKS)for(const [x,y] of [[p,q],[q,p]])if(x===n&&(far[y]===undefined||far[n]+D(n,y)<far[y])){far[y]=far[n]+D(n,y);from[y]=n;open.add(y)}}
  const out=[b];while(out[0]!==a&&from[out[0]])out.unshift(from[out[0]]);return out}
 function line(a,b){
  const E1=n=>S[n].pane?.eye||S[n].eye,up=n=>[N[n][0],N[n][1]+E,N[n][2]],mid=path(a?NEAR[a]:'door',b?NEAR[b]:'door').map(up);
  let pts=[...(a?[E1(a)]:[]),...mid,...(b?[E1(b)]:[])];
  const back=(p,q,r)=>(q[0]-p[0])*(r[0]-q[0])+(q[2]-p[2])*(r[2]-q[2])<0;
  if(a&&pts.length>2&&a!=='chartroom'&&back(pts[0],pts[1],pts[2]))pts.splice(1,1);
  if(b&&pts.length>2&&b!=='chartroom'&&back(pts.at(-3),pts.at(-2),pts.at(-1)))pts.splice(-2,1);
  pts=pts.filter((c,i,l)=>!i||Math.hypot(c[0]-l[i-1][0],c[1]-l[i-1][1],c[2]-l[i-1][2])>.4);if(pts.length<2)pts.push(pts[0].map((v,i)=>v+(i?0:.05)));return pts
 }
 function travel(a,b,dir){
  if(a&&!S[a]||b&&!S[b])return null;
  const T=window.THREE,V=p=>new T.Vector3(...p),c=new T.CatmullRomCurve3(line(a,b).map(V),false,'centripetal');c.arcLengthDivisions=160;c.updateArcLengths();const len=c.getLength();
  const out=n=>V(pane(n,dir).pane.aim),aimA=a?out(a):V([-.6,6.4,6]),aimB=b?V(S[b].t):V([0,6,40]),lamp=V([TOWER[0],15,TOWER[1]]),h=a&&b?S[a].floor!==S[b].floor:true;
  return {ms:Math.round(clamp(1600+len*190,2300,7200)),at(k){
   const u=ease(k),p=c.getPointAt(u),ahead=c.getPointAt(Math.min(1,u+.2));if(ahead.distanceTo(p)<1)ahead.copy(aimB);ahead.y=Math.min(ahead.y,p.y+.4)-.12;
   if(h)ahead.lerp(lamp,.2);
   const aim=aimA.clone().lerp(ahead,ease(k/.4)).lerp(aimB,ease((k-.42)/.5));return {eye:p,aim,fov:mix(50,56,Math.sin(k*Math.PI))}}}
 }
 L.plan={S,Y,TOWER,N,PAGES,stationOf,stations,pane,path,line,travel,mix,clamp,ease,round,gate:{eye:[-.1,6.6,17.3],aim:[-.5,8.9,0],fov:62},door:[0,5.9,22]}
})();
