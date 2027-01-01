
(() => {
 'use strict';
 const H=window.JourneyHosting=window.JourneyHosting||{};
 const RATIO=16/9,RAD=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const SUN=(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)})([.25,.8,.54]),HIGH=4.4;
 const walls=[];
 function run(axis,a0,a1,b0,b1,h,holes=[],kind='lime',y0=0){
  const put=(p,q,y,z)=>{if(q-p<.001||z-y<.001)return;walls.push(axis==='x'?[p,y,b0,q,z,b1,kind]:[b0,y,p,b1,z,q,kind])};let at=a0;
  for(const [p,q,lo,hi] of [...holes].sort((x,y)=>x[0]-y[0])){put(at,p,y0,h);put(p,q,y0,lo);put(p,q,hi,h);at=q}put(at,a1,y0,h)}
 const DOOR={x0:-.7,x1:.7,top:2.75},ARCH=[-1.95,0,1.95].map(x=>({x,r:.75,spring:2.4}));
 const WINDOWS=[{x0:-6.1,x1:-4.7,y0:.95,y1:2.6},{x0:4.9,x1:6.3,y0:.95,y1:2.6}],WEST={z0:1.1,z1:2.4,y0:.9,y1:2.4},LOFT={x0:6.3,x1:7.3,z0:-3.1,z1:-2.1};
 const DOORS={A:{axis:'z',at:-3.2,a:4.5,b:5.6,into:-1,top:2.35},B:{axis:'z',at:-3.2,a:2.45,b:3.5,into:-1,top:2.35},C:{axis:'z',at:-3.2,a:-2.15,b:-1.05,into:-1,top:2.35},
  K:{axis:'z',at:3.2,a:5.6,b:6.7,into:1,top:2.35},W:{axis:'z',at:3.2,a:.42,b:1.58,into:1,top:2.35},D:{axis:'z',at:3.2,a:-4.5,b:-3.5,into:1,top:2.35}};
 const hole=k=>[DOORS[k].a,DOORS[k].b,0,DOORS[k].top];
 run('x',-8.4,8.4,9,9.4,4.7,[[DOOR.x0,DOOR.x1,0,DOOR.top],...WINDOWS.map(w=>[w.x0,w.x1,w.y0,w.y1])]);
 run('x',-8.4,8.4,-5.4,-5,4.7,ARCH.map(a=>[a.x-a.r,a.x+a.r,0,a.spring+a.r*.86]));
 run('z',-5,9,-3.4,-3,HIGH,['A','B','C'].map(hole));run('z',-5,9,3,3.4,HIGH,['K','W','D'].map(hole));
 run('z',-5,9,-8.4,-8,4.7,[[WEST.z0,WEST.z1,WEST.y0,WEST.y1]]);run('z',2.2,9,8,8.4,4.7);run('z',-5,-.2,8,8.4,4.7);
 run('x',-8,-3.4,3.7,4.1,HIGH);run('x',-8,-3.4,-.4,0,HIGH);run('x',3.4,11,1.85,2.2,HIGH);run('x',3.4,11,-.2,.15,HIGH);
 run('z',-3.35,4.35,11,11.35,3.3,[[.5,1.5,0,2.12]]);run('x',11.35,16.35,4,4.35,3.3);run('x',11.35,16.35,-3.35,-3,3.3);run('z',-3,4,16,16.35,3.3);
 const roof=(x0,z0,x1,z1,y,t=.3)=>walls.push([x0,y,z0,x1,y+t,z1,'roof']);
 roof(-8.4,-5.4,3.4,9.4,HIGH);roof(3.4,1.85,8.4,9.4,HIGH);roof(3.4,-5.4,LOFT.x0,.15,HIGH);roof(LOFT.x1,-5.4,8.4,.15,HIGH);roof(LOFT.x0,-5.4,LOFT.x1,LOFT.z0,HIGH);roof(LOFT.x0,LOFT.z1,LOFT.x1,.15,HIGH);
 roof(3.4,.15,11,1.85,2.75);roof(3.4,-.2,8.4,2.2,HIGH);roof(11,-3.35,16.35,4.35,3);roof(8.4,-.2,11,2.2,3.05,.25);
 run('z',-14,-5.4,-6.4,-6,3.1,[[-13.3,-9.9,0,2.6]]);run('z',-14,-5.4,6,6.4,3.1);run('x',-6.4,6.4,-14.4,-14,3.1);
 run('x',-12.6,-6.4,-9.6,-9.2,3.1,[[-11.3,-8.1,1.15,2.5]]);run('x',-12.6,-6.4,-14,-13.6,3.1);run('z',-14,-9.2,-12.6,-12.2,3.1);roof(-12.6,-14,-6,-9.2,2.85,.25);
 run('x',-13,8.9,13.6,14,1.02);run('z',9.4,14,-13.4,-13,4.6,[[10.7,12.1,0,2.5]]);run('x',-13.4,-8.4,8.6,9,4.1);run('z',9.4,12.2,10.2,10.6,3.4);run('x',8.4,10.6,9,9.4,3.4);run('z',13.6,16,8.9,9.3,2.6);
 const VINE={x0:-6,x1:6,z0:-11.6,z1:-5.4,y:2.9,hole:{x:3.7+2.9*SUN[0]/SUN[1],z:-10+2.9*SUN[2]/SUN[1],r:.95}};
 const STAND=[[7.25,5.6,8,8.6,.9],[5,3.55,6.5,4.65,.78],[11.75,2.6,13.05,3.85,.74]];
 const ROOMS={H:{box:[-3.2,-5.2,3.2,9.2],band:1.42,dado:'#2f5240',wall:'#a9b89f',top:'#5d5a45'},A:{box:[-8.2,3.9,-3.2,9.2],band:1.2,dado:'#4a6b52',wall:'#cfd2ba',top:'#6b6650'},
  B:{box:[-8.2,-.2,-3.2,3.9],band:.85,dado:'#a07a44',wall:'#ddd3b8',top:'#74674c'},C:{box:[-8.2,-5.2,-3.2,-.2],band:1.95,dado:'#2a4635',wall:'#6f8570',top:'#3f4234'},
  K:{box:[3.2,2,8.2,9.2],band:1.3,dado:'#47765a',wall:'#e2dcc8',top:'#75694e'},D:{box:[3.2,-5.2,8.2,0],band:1.05,dado:'#2f5240',wall:'#bfc7ac',top:'#5d5a45'},
  W:{box:[3.2,0,11.18,2],band:1.2,dado:'#4b4336',wall:'#a39c8c',top:'#4c4436'},S:{box:[11.18,-3.2,16.2,4.2],band:1.05,dado:'#4f4c3d',wall:'#b3ab9a',top:'#574d3d'},M:{box:[-12.4,-13.8,-6.2,-9.4],band:0,dado:'#e0d9c6',wall:'#e0d9c6',top:'#7a6c50'}};
 const OUT={wall:'#ece5d4',stone:'#cfc3a8',tile:'#7d8061'},LAMPS=[{at:[9.75,1.92,1.55],power:3.4},{at:[14.25,2.12,1.35],power:5}];
 const S={
  shutters:   {he:'התריסים, מהרחוב',        room:null,t:[-5.4,1.75,9.4],  eye:[-4.2,1.5,12.9], aim:[-5.4,1.6,9.4], lens:42, gain:1.45,   pane:{eye:[-3.3,1.6,13.1],tx:.55,pitch:0,w:2.2}},
  sill:       {he:'הסף',                   room:null,t:[0,1.2,9],       eye:[-.9,1.35,3.9],  aim:[.2,1.1,9],     lens:44, gain:3.2, pane:{eye:[-.35,1.35,2.6],tx:.6,pitch:-3,w:2.1,lens:38}},
  pegs:       {he:'הקולבים',               room:null,t:[-2.8,1.35,6.75], eye:[1.4,1.45,6],    aim:[-2.8,1.4,6.6], lens:40, gain:3.9, pane:{eye:[1.35,1.4,5.6],tx:.6,pitch:-2,w:1.95}},
  plinth:     {he:'הפסל על העמוד',          room:null,t:[2.5,1.4,4.7],   eye:[-1.9,1.3,3.2],  aim:[2.5,1.55,4.7], lens:44, gain:3.6,   pane:{eye:[-1.9,1.3,5.6],tx:.63,pitch:3,w:1.95,lens:42}},
  glass:      {he:'המראה',                 room:null,t:[-2.3,1.2,1.2],  eye:[1.9,1.4,1.9],   aim:[-2.2,1.2,1.4], lens:40, gain:3.7, pane:{eye:[1.7,1.4,.9],tx:.6,pitch:-3,w:1.95}},
  rack:       {he:'מעמד המזוודות',          room:null,t:[2.4,.6,-1.3],   eye:[-1.4,1.35,-2.6],aim:[2.4,.7,-1.3],  lens:40, gain:3.7, pane:{eye:[-1.3,1.45,-.4],tx:.62,pitch:-7,w:1.9}},
  tubes:      {he:'צינורות הדיבור',         room:'A', t:[-7.7,1.25,6.2], eye:[-3.9,1.4,5.2],  aim:[-7.7,1.3,6.2], lens:40, gain:3.9, pane:{eye:[-3.9,1.4,7.2],tx:.6,pitch:-4,w:1.75}},
  tray:       {he:'חדר הישיבה',             room:'B', t:[-6.3,.5,2.5],   eye:[-3.8,1.15,1.5],  aim:[-6.2,.52,2.4],   lens:38, gain:2.7, pane:{eye:[-3.75,1.2,2.85],tx:.6,pitch:-6,w:1.7}},
  den:        {he:'השולחן שמתחתיו מתחבאים',  room:'C', t:[-6.5,.45,-3.1], eye:[-3.8,1.3,-.9],  aim:[-6.3,.5,-3.1],     lens:44, gain:3,   pane:{eye:[-3.75,1.25,-1.5],tx:.52,pitch:-8,w:1.7,lens:44}},
  kettle:     {he:'הכיריים',               room:'K', t:[7.6,1.05,7.4],  eye:[4.2,1.4,5.7],   aim:[7.4,1.05,7.2], lens:38, gain:3.4, pane:{eye:[4.1,1.45,6.4],tx:.6,pitch:-5,w:1.8}},
  table:      {he:'שולחן המטבח',            room:'K', t:[5.75,.85,4.1],  eye:[3.9,1.5,6.4],   aim:[5.7,.85,4.1],  lens:42, gain:3.5, pane:{eye:[4.2,1.5,6.75],tx:.55,pitch:-9,w:1.7,lens:40}},
  stone:      {he:'אבן הגפרור',             room:'K', t:[7.5,1.1,2.3],   eye:[4.3,1.35,2.9],  aim:[7.4,1,2.4],    lens:36, gain:3.6, pane:{eye:[3.85,1.45,3],tx:.6,pitch:-3,w:1.6,plate:[.4,-.8,1.45]}},
  'six-doors':{he:'החדר עם שש הדלתות',       room:'D', t:[6.8,.4,-2.9],   eye:[4.1,1.7,-1.5],  aim:[7.3,.3,-2.6],  lens:44, gain:4.4, pane:{eye:[3.95,1.6,-3.7],tx:.55,pitch:-7,w:1.8,lens:42}},
  wall:       {he:'הקיר הלבן',              room:'Y', t:[-2.6,1.2,-13.4],eye:[.7,1.5,-7.2],   aim:[.7,1.35,-13.8],lens:46, gain:1.55,pane:{eye:[.9,1.55,-7.3],tx:.62,pitch:-2,w:2.3,lens:42}},
  'two-hosts':{he:'הספסל שמתחת לגפן',        room:'Y', t:[-4.7,.95,-8.7], eye:[-.5,1.35,-7.1], aim:[-4.7,.95,-8.7],lens:40, gain:1.65, pane:{eye:[-1,1.3,-8.6],tx:.62,pitch:-4,w:1.9}},
  flagstone:  {he:'המרצפת בשמש',            room:'Y', t:[3.7,.05,-10],   eye:[1.6,2.05,-7.8], aim:[3.7,0,-10],    lens:44, gain:1.55, pane:{eye:[1.1,1.75,-7.7],tx:.5,pitch:-10,w:1.9,lens:42}},
  screen:     {he:'חדר הקיץ',               room:'Y', t:[-9.4,.9,-11.3], eye:[-6.7,1.4,-11.3],aim:[-9.4,.95,-11.3],lens:44,gain:1.9, pane:{eye:[-6.2,1.4,-10.7],tx:.58,pitch:-5,w:1.7}},
  'blue-door':{he:'הדלת הכחולה',            room:'W', t:[11,1.1,1],      eye:[6.4,1.4,1],     aim:[11,1.15,1],    lens:38, gain:1.9, pane:{eye:[6.9,1.4,.5],tx:.55,pitch:-2,w:.8,lens:36,plate:[.33,-.8,1.95]}},
  staff:      {he:'חדר המדריכים',           room:'S', t:[14.6,.8,2.5],   eye:[12,1.4,-1],     aim:[14.6,1.05,2.4],lens:42, gain:1.8, pane:{eye:[12.1,1.4,-1.6],tx:.55,pitch:-5,w:1.8}},
  inside:     {he:'הדלת הכחולה, מבפנים',     room:'S', t:[11.4,1.1,1],    eye:[15.3,1.35,.3],  aim:[11.3,1.15,1],  lens:40, gain:1.8, pane:{eye:[15.6,1.35,.2],tx:.6,pitch:-3,w:1.9}}
 };
 const PAGES={'third-enters':'pegs',threshold:'sill','broken-mirror':'glass',survives:'wall','the-flaw':'two-hosts','hide-and-seek':'den','fourth-blow':'plinth','talking-cure':'tubes','two-minutes':'tray','ask-the-guest':'rack','thinking-room':'screen','at-the-door':'blue-door','one-question-only':'table','third-chair':'staff',rub:'stone','he-could-delete':'flagstone','almost-asked':'kettle','can-he-tell-me':'shutters','who-else':'six-doors','door-again':'inside'};
 const stationOf=(...names)=>{for(const n of names)if(typeof n==='string'){if(S[n]&&!PAGES[n])return n;for(const k of Object.keys(PAGES))if(n===k||n.startsWith(k+'-'))return PAGES[k];if(S[n])return n}return null};
 function pane(name,dir){
  const s=S[name],p=s.pane||{},side=dir==='ltr'?1:-1,eye=p.eye||s.eye,lens=p.lens||38,fill=p.fill||.62,w=p.w||1.9,pitch=(p.pitch??-4)*RAD,tx=p.tx??.62;
  const tv=Math.tan(lens/2*RAD),th=tv*RATIO,d=w/fill/(2*th),bearing=Math.atan2(s.t[0]-eye[0],-(s.t[2]-eye[2])),yaw=bearing-side*Math.atan(tx*th);
  const f=[Math.sin(yaw),0,-Math.cos(yaw)],r=[Math.cos(yaw),0,Math.sin(yaw)],cp=Math.cos(pitch),sp=Math.sin(pitch);
  const at=(x,y,z)=>{const u=y*tv*z,fwd=z*cp-u*sp,up=z*sp+u*cp;return [0,1,2].map(i=>eye[i]+f[i]*fwd+r[i]*x*th*z+(i===1?up:0))};
  let z=d-.15,plate=at(-side*.78,-.8,z);while(plate[1]<.17&&z>1)plate=at(-side*.78,-.8,z-=.05);
  if(p.plate)plate=at(-side*p.plate[0],p.plate[1],p.plate[2]);
  return {pane:{eye,aim:at(0,0,4),fov:lens},sheet:{at:at(-side*(.965-fill),p.sy??.085,d),yaw:-yaw,width:w},plate:[...plate,-yaw]}}
 const round=a=>Array.isArray(a)?a.map(round):a&&typeof a==='object'?Object.fromEntries(Object.entries(a).map(([k,v])=>[k,round(v)])):typeof a==='number'?+a.toFixed(3):a;
 function stations(dir='rtl',names=Object.keys(S)){
  return Object.fromEntries(names.map(n=>{const k=S[n]?n:'sill',s=S[k],q=pane(k,dir),own={eye:s.eye,aim:s.aim,fov:s.lens};
   return [n,round({at:[0,0,0],yaw:0,object:[0,0,0],objectYaw:0,sheet:q.sheet,plate:q.plate,shots:{pane:q.pane,object:own,close:{eye:s.eye.map((v,i)=>mix(v,s.aim[i],i===1?.12:.25)),aim:s.aim,fov:s.lens},wide:own}})]}))}
 const N={gate:[5.6,1.72,13],street:[2,1.7,11.9],sill:[0,1.66,9.5],front:[0,1.6,7.2],mid:[.1,1.6,5.4],mid2:[.1,1.6,3],mid3:[.1,1.6,1],back:[0,1.6,-1.6],foot:[0,1.6,-3.9],arch:[0,1.6,-5.6],yard:[0,1.6,-7.6],
  a:[-3.2,1.5,5.05],a2:[-4.3,1.45,5.5],b:[-3.2,1.45,2.97],c:[-3.2,1.45,-1.6],k:[3.2,1.5,6.15],k2:[4.45,1.45,5.5],d:[3.2,1.5,-4],w:[3.2,1.5,1],w2:[7,1.45,1],w3:[11.18,1.45,1],s:[12.4,1.45,.7],m1:[-3.2,1.5,-10.9],m2:[-6.2,1.45,-11.6]};
 const E=[['gate','street'],['street','sill'],['sill','front'],['front','mid'],['mid','mid2'],['mid2','mid3'],['mid3','back'],['back','foot'],['foot','arch'],['arch','yard'],['mid','a'],['a','a2'],['mid2','b'],['back','c'],['mid','k'],['front','k'],['k','k2'],['foot','d'],['mid3','w'],['w','w2'],['w2','w3'],['w3','s'],['yard','m1'],['m1','m2']];
 const HOME={shutters:'street',sill:'mid2',pegs:'mid',plinth:'mid',glass:'mid3',rack:'back',tubes:'a2',tray:'b',den:'c',kettle:'k',table:'k',stone:'k2','six-doors':'d',wall:'yard','two-hosts':'yard',flagstone:'yard',screen:'m2','blue-door':'w2',staff:'s',inside:'s'};
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
 function way(a,b){const D={[a]:0},P={},open=new Set(Object.keys(N));while(open.size){let u=null;for(const n of open)if(D[n]!==undefined&&(u===null||D[n]<D[u]))u=n;if(u===null||u===b)break;open.delete(u);for(const e of E)if(e.includes(u)){const v=e[0]===u?e[1]:e[0],d=D[u]+dist(N[u],N[v]);if(D[v]===undefined||d<D[v]){D[v]=d;P[v]=u}}}const out=[b];while(out[0]!==a)out.unshift(P[out[0]]);return out}
 function line(a,b){
  const A=a?S[a].pane.eye:N.gate,B=b?S[b].pane.eye:N.gate,ha=a?HOME[a]:'gate',hb=b?HOME[b]:'gate';let mid=ha===hb?[]:way(ha,hb).map(n=>N[n]);
  const cut=(p,l)=>{while(l.length>1&&dist(p,l[1])<=dist(l[0],l[1])+.15&&!doorway(l[0]))l=l.slice(1);return l};mid=cut(A,mid);mid=cut(B,mid.slice().reverse()).reverse();
  const pts=[A,...mid,B].filter((c,i,l)=>!i||i===l.length-1||dist(c,l[i-1])>.3&&dist(c,l.at(-1))>.3);return pts}
 const doorway=p=>['a','b','c','k','d','w','w3','sill','arch'].some(n=>N[n]===p);
 function travel(a,b,dir){
  if(a&&!S[a]||b&&!S[b])return null;
  const T=window.THREE,V=p=>new T.Vector3(...p),pts=line(a,b);if(pts.length<3)pts.splice(1,0,pts[0].map((v,i)=>mix(v,pts.at(-1)[i],.5)+(i===0?.01:0)));
  const c=new T.CatmullRomCurve3(pts.map(V),false,'centripetal');c.arcLengthDivisions=160;c.updateArcLengths();const len=c.getLength();
  const aimOf=n=>V(pane(n,dir).pane.aim),aimA=a?aimOf(a):V([-1.5,1.5,10.4]),aimB=b?V(S[b].t).setY(mix(S[b].t[1],1.4,.4)):V([0,1.5,16]);
  return {ms:Math.round(clamp(1500+len*250,2200,7000)),at(k){
   const u=ease(k),p=c.getPointAt(u),ahead=c.getPointAt(Math.min(1,u+1.9/Math.max(len,2.5))).setY(1.38);if(ahead.distanceTo(p)<.8)ahead.copy(aimB);
   const aim=aimA.clone().lerp(ahead,ease(k/.35)).lerp(aimB,ease((k-.55)/.42));return {eye:p,aim,fov:mix(48,56,Math.sin(k*Math.PI))}}}}
 function roomAt(x,y,z){
  if(y>4.6||z>9.2)return 'street';if(x>11.18)return 'S';if(x>3.2&&z>-.1&&z<2)return 'W';if(z<-5.2)return x<-6.2?'M':'Y';if(x<-3.2)return z>3.9?'A':z>-.2?'B':'C';if(x>3.2)return z>2?'K':'D';return 'H'}
 H.plan={S,PAGES,SUN,HIGH,walls,DOOR,ARCH,WINDOWS,WEST,LOFT,DOORS,VINE,STAND,ROOMS,OUT,LAMPS,N,HOME,stationOf,stations,pane,travel,line,roomAt,mix,clamp,ease,round,doors:{gate:{eye:[5.6,1.72,13],aim:[-1.1,1.8,9.2],fov:50},door:[0,1.7,9]}};
})();
