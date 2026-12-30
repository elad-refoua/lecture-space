
(() => {
 'use strict';
 const R=window.JourneyRehearsal=window.JourneyRehearsal||{};
 const RATIO=16/9,RAD=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const BOARDS={x:6,z:5},LAMP=[-2.7,8.1,-3.9];
 const S={
  ghost:    {he:'מול הבמה הריקה',        t:[0,1.15,0],     eye:[0,1.6,7.2],     aim:[0,1.4,0],      lens:40, work:0, pane:{eye:[.4,1.5,4.9],tx:.7,pitch:-4}, lamp:{at:[0,1.72,0],color:'#ffc88a',power:22,reach:16}},
  walls:    {he:'בתוך הקירות',           t:[0,.4,-6.3],    eye:[0,1.15,1.3],    aim:[0,1.2,-.6],    lens:52, work:.22, pane:{lens:40,tx:.72,pitch:-2}},
  lia:      {he:'החדר של ליה, סרט לבן',   t:[-3.4,.38,2.2], eye:[-1,1.25,5],     aim:[-3.4,.45,2.2], lens:44, work:1, tape:0, pane:{eye:[-.75,1.3,5.35],pitch:-7,tx:.64}},
  or:       {he:'החדר של אור, סרט חרדל',  t:[3.4,.5,2.2],   eye:[1,1.3,5],       aim:[3.4,.45,2.2],  lens:44, work:1, tape:1, pane:{pitch:-7}},
  committee:{he:'שולחן הוועדה, סרט ירוק',  t:[3,.9,-2.6],    eye:[5.4,1.4,.6],    aim:[3,.85,-2.6],   lens:42, work:1, tape:2, pane:{eye:[4.72,1.5,-.1],pitch:-6,tx:.69,lens:37}},
  itay:     {he:'החדר של איתי, סרט שזיף',  t:[-3,.35,-2.8],  eye:[-.4,1.75,.6],   aim:[-3,.1,-2.8],   lens:48, work:1, tape:3, pane:{eye:[-.35,1.6,.55],pitch:-8.5,lens:38}},
  prompter: {he:'ליד תא הלחשן',          t:[0,.1,5.6],     eye:[0,1.4,2.7],     aim:[0,.3,5.6],     lens:46, work:.55, key:{off:[-.9,3.4,1.1],r:1.6}, pane:{eye:[.25,1.66,2.7],pitch:-11,lens:56,w:2.1,sy:.16}, lamp:{at:[.33,.14,5.56],color:'#ffb867',power:1.1,reach:2.4}},
  sewing:   {he:'ליד שולחן התפירה',       t:[-11.2,.9,6.6], eye:[-7.8,1.4,6.4],  aim:[-11.2,.9,6.6], lens:40, work:.2},
  brackets: {he:'מול הסוגריים',          t:[-10.8,.62,2.6],eye:[-7,1.35,3],     aim:[-10.8,.8,2.6], lens:46, work:.2, pane:{eye:[-5.85,1.4,2.75],lens:42}, key:{r:1.8}},
  flat:     {he:'מול התפאורה',           t:[-10.8,1.2,-1.6],eye:[-7,1.4,-1.2],  aim:[-10.8,1.3,-1.6],lens:46, work:.2, pane:{eye:[-5.75,1.4,-1.35],lens:45,pitch:-1.5,tx:.655}, key:{r:1.9}},
  weights:  {he:'מול המשקולות',          t:[-10.6,.62,-5.6],eye:[-7.2,1.35,-5], aim:[-10.6,.45,-5.6],lens:44, work:.2, pane:{eye:[-6.9,1.3,-4.9],lens:40}, key:{r:1.75}},
  moon:     {he:'ליד הארכובה של הירח',    t:[-9.6,2.55,-10],eye:[-6,1.5,-7.4],   aim:[-9.6,2.2,-10], lens:50, work:.2, pane:{pitch:3,lens:42,tx:.7}, key:{r:1.7}, lamp:{at:[-9.45,2.62,-9.75],color:'#ffe0a8',power:5,reach:7}},
  rack:     {he:'מול המתלה',             t:[-9.6,1.1,14.6], eye:[-8.2,1.6,9],    aim:[-8.2,1.5,14.6],lens:56, work:.2, pane:{lens:40,tx:.62,pitch:-3}, key:{r:3.2,off:[1.3,4.6,-2.8]}},
  desk:     {he:'ליד שולחן ההצגה',        t:[10.9,.95,6.4], eye:[7.5,1.5,6.6],   aim:[10.9,.95,6.4], lens:42, work:.2},
  spot:     {he:'מעל הכתף של הזרקור',     t:[11.55,1.45,2.35],eye:[13.2,2.05,2.4],aim:[9.6,.6,2.1],   lens:48, work:.2, pane:{tx:.62,pitch:-6.5,lens:52,w:2.3}, key:{at:[11.3,0,2.35],r:1.5,off:[1.5,3.6,-1.1]}, via:[[13,1.7,4.4]]},
  shadows:  {he:'מול שלושת הצללים',       t:[10.8,1.1,-2.8],eye:[6.9,1.5,-2.8],  aim:[10.8,1.2,-2.8],lens:50, work:.2, pane:{eye:[6.15,1.5,-2.8],lens:44,tx:.64,pitch:-3}, key:{r:2.5}},
  metronome:{he:'ליד השולחן החשוף',       t:[10.4,1,-6.8],  eye:[7.2,1.25,-6.4], aim:[10.4,1,-6.8],  lens:38, work:.12},
  props:    {he:'ליד שולחן האביזרים',     t:[10,.9,-10.4],  eye:[6.8,1.5,-9.6],  aim:[10,.9,-10.4],  lens:42, work:.2},
  ropes:    {he:'מול החבלים',            t:[-8.6,1.2,-14.8],eye:[-5.4,1.6,-10.2],aim:[-8.6,1.2,-14.8],lens:54, work:.2, key:{r:2.4,off:[1.4,4.6,2]}},
  dock:     {he:'מול תריס ההעמסה',        t:[0,1.2,-15.6],  eye:[0,1.6,-9.4],    aim:[0,1.2,-15.6],  lens:46, work:.2, key:{r:2,off:[1.2,4.6,2.6]}},
  turntable:{he:'ליד הבמה המסתובבת',      t:[5.8,.7,-13.4], eye:[2.8,2,-10.2],   aim:[5.8,.7,-13.4], lens:48, work:.2, key:{r:2}},
  musicbox: {he:'ליד תיבת הנגינה',        t:[11,1,-14.4],   eye:[8.2,1.3,-12.8], aim:[11,1,-14.4],   lens:36, work:.2},
  cloakroom:{he:'מול דלפק המלתחה',       t:[8.6,1.4,14.6], eye:[8.6,1.6,9.6],   aim:[8.6,1.4,14.6], lens:50, work:.2, key:{r:2.4,off:[1.4,4.6,-2]}},
  model:    {he:'מעל דגם הבמה',          t:[4.4,1.05,10.4],eye:[4.2,1.45,7.4],  aim:[4.4,1.05,10.4],lens:38, work:.2},
  forks:    {he:'ליד הקולנים',           t:[-4,.95,10.6],  eye:[-3.8,1.3,7.6],  aim:[-4,.95,10.6],  lens:38, work:.2}
 };
 const PAGES={'sit-lia':'lia','sit-or':'or','sit-dan-nir':'committee','sit-itay':'itay','safe-room':'walls','menti-reel':'ghost','inside-a-character':'prompter','meet-lia':'sewing','her-body':'brackets','hidden-voice':'flat','two-prompts':'weights','one-step':'moon','bot-cast':'rack','round-her':'desk',menton:'spot','one-visit':'shadows','hard-talk':'metronome','talk-to-freud':'props','hollow-dots':'ropes','in-the-room':'dock','returning-patient':'turntable','written-craft':'musicbox','who-tried':'cloakroom','first-room':'model','how-human':'forks'};
 const stationOf=(...names)=>{for(const n of names)if(typeof n==='string'){if(S[n])return n;for(const k of Object.keys(PAGES))if(n===k||n.startsWith(k+'-'))return PAGES[k]}return null};
 const onBoards=s=>Math.abs(S[s].eye[0])<BOARDS.x+.1&&Math.abs(S[s].eye[2])<BOARDS.z+.1;
 function pane(name,dir){
  const s=S[name],p=s.pane||{},side=dir==='ltr'?1:-1,eye=p.eye||s.eye,lens=p.lens||36,fill=p.fill||.65,w=p.w||2.7,pitch=(p.pitch??-5)*RAD,tx=p.tx??.665;
  const tv=Math.tan(lens/2*RAD),th=tv*RATIO,d=w/fill/(2*th);
  const bearing=Math.atan2(s.t[0]-eye[0],-(s.t[2]-eye[2])),yaw=bearing-side*Math.atan(tx*th);
  const f=[Math.sin(yaw),0,-Math.cos(yaw)],r=[Math.cos(yaw),0,Math.sin(yaw)],cp=Math.cos(pitch),sp=Math.sin(pitch);
  const at=(x,y,z)=>{const u=y*tv*z,fwd=z*cp-u*sp,up=z*sp+u*cp;return [0,1,2].map(i=>eye[i]+f[i]*fwd+r[i]*x*th*z+(i===1?up:0))};
  const sheet=at(-side*(.975-fill),p.sy??.085,d);
  let z=d-.3,plate=at(-side*.8,-.79,z);while(plate[1]<.17&&z>1.1)plate=at(-side*.8,-.79,z-=.05);
  return {pane:{eye,aim:at(0,0,4),fov:lens},sheet:{at:sheet,yaw:-yaw,width:w},plate:[...plate,-yaw]}
 }
 const round=a=>Array.isArray(a)?a.map(round):a&&typeof a==='object'?Object.fromEntries(Object.entries(a).map(([k,v])=>[k,round(v)])):typeof a==='number'?+a.toFixed(3):a;
 function stations(dir='rtl',names=Object.keys(S)){
  return Object.fromEntries(names.map(n=>{const s=S[n]||S.ghost,k=S[n]?n:'ghost',q=pane(k,dir),own={eye:s.eye,aim:s.aim,fov:s.lens};
   return [n,round({at:[0,0,0],yaw:0,object:[0,0,0],objectYaw:0,sheet:q.sheet,plate:q.plate,shots:{pane:q.pane,object:own,close:{eye:s.eye.map((v,i)=>mix(v,s.aim[i],i===1?.12:.25)),aim:s.aim,fov:s.lens},wide:own}})]}))
 }
 function key(name){const s=S[name];if(!s||s.work>.9||name==='ghost'||name==='walls')return null;
  const k=s.key||{},t=k.at||s.t,o=k.off;let off=o;
  if(!off){const dx=s.eye[0]-s.t[0],dz=s.eye[2]-s.t[2],l=Math.hypot(dx,dz)||1,u=dx/l,v=dz/l;off=[u*.75+v*1.35,4.1,v*.75-u*1.35]}
  return {pool:[t[0],t[2]],r:k.r||1.55,from:[t[0]+off[0],off[1],t[2]+off[2]]}}
 const RX=7.35,ZF=7.35,ZB=-7.7,LEN=[2*RX,ZF-ZB,2*RX,ZF-ZB],SUM=LEN[0]*2+LEN[1]*2;
 const ringAt=u=>{u=((u%SUM)+SUM)%SUM;if(u<LEN[0])return [RX-u,ZF];u-=LEN[0];if(u<LEN[1])return [-RX,ZF-u];u-=LEN[1];if(u<LEN[2])return [-RX+u,ZB];u-=LEN[2];return [RX,ZB+u]};
 const corners=[0,LEN[0],LEN[0]+LEN[1],2*LEN[0]+LEN[1]];
 function join(x,z){let best=0,far=1e9;for(let u=0;u<SUM;u+=.1){const p=ringAt(u),d=Math.hypot(p[0]-x,p[1]-z);if(d<far){far=d;best=u}}return best}
 function line(a,b){
  const A=a?[S[a].pane?.eye||S[a].eye]:[[0,1.72,14.4],[0,1.7,10.6]],B=b?[S[b].pane?.eye||S[b].eye]:[[0,1.72,14.4],[0,1.7,10.6]];
  const from=A.concat(a&&S[a].via||[]),to=B.concat(b&&S[b].via||[]),p=from.at(-1),q=to.at(-1),near=Math.hypot(p[0]-q[0],p[2]-q[2]);
  const mid=[];
  if(near>3.4&&!(a&&b&&onBoards(a)&&onBoards(b)&&near<4.2)){
   const u=join(p[0],p[2]),v=join(q[0],q[2]),d=((v-u)%SUM+SUM*1.5)%SUM-SUM/2,add=k=>{const c=ringAt(k);mid.push([c[0],1.7,c[1]])};
   add(u);const cs=[];for(const c of corners)for(const k of [c-SUM,c,c+SUM]){const e=(k-u)/d;if(e>.02&&e<.98)cs.push([e,k])}
   for(const [e,k] of cs.sort((x,y)=>x[0]-y[0])){const c=ringAt(k),z=[c[0]*.93,1.7,c[1]*.93];mid.push(z)}
   if(Math.abs(d)>.6)add(v)
  }
  const pts=[...from,...mid,...to.reverse()].filter((c,i,l)=>!i||Math.hypot(c[0]-l[i-1][0],c[2]-l[i-1][2])>.35);if(pts.length<2)pts.push(to.at(-1).map((v,i)=>v+(i===0?.01:0)));return pts
 }
 function travel(a,b,dir){
  if(a&&!S[a]||b&&!S[b])return null;
  const T=window.THREE,V=p=>new T.Vector3(...p),pts=line(a,b).map(V),c=new T.CatmullRomCurve3(pts,false,'centripetal'),len=c.getLength();c.arcLengthDivisions=120;c.updateArcLengths();
  const out=n=>{const q=pane(n,dir).pane;return V(q.aim)},aimA=a?out(a):V([0,1.4,-2]),aimB=b?V(S[b].t).setY(Math.max(.7,S[b].t[1])):V([0,1.5,20]),centre=V([0,.7,0]);
  return {ms:Math.round(clamp(1500+len*330,2300,6200)),at(k){
   const u=ease(k),p=c.getPointAt(u),ahead=c.getPointAt(Math.min(1,u+.22)).setY(1.35);if(ahead.distanceTo(p)<.9)ahead.copy(aimB);
   ahead.lerp(centre,.34);const aim=aimA.clone().lerp(ahead,ease(k/.42)).lerp(aimB,ease((k-.42)/.5));return {eye:p,aim,fov:mix(50,54,Math.sin(k*Math.PI))}}}
 }
 R.plan={S,PAGES,BOARDS,LAMP,stationOf,stations,pane,key,travel,line,mix,clamp,ease,round,doors:{gate:{eye:[0,1.95,15.2],aim:[0,1.15,-3],fov:54},door:[0,1.7,16]}}
})();
