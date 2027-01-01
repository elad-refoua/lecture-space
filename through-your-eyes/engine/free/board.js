
(() => {
 'use strict';
 const {T}=window.JourneyKit,REG=window.JOURNEY_REGISTRY,SHARE=.73,LENS=40;
 const boardOf=(world,station)=>{const s=REG.worlds[world]?.stations;return s&&Object.hasOwn(s,station)&&s[station].board||null};
 const find=id=>{for(const [w,x] of Object.entries(REG.worlds))if(x.stations[id]?.board)return {world:w,...x.stations[id].board};return null};
 (window.JourneyObjects||={})['film-board']={create(ctx){
  const b=find(ctx.id),w=b.width,d=w/(SHARE*2*Math.tan(LENS*Math.PI/360)*16/9),v={eye:[d*.05,.03,d],aim:[0,-.035*w,0],fov:LENS};
  return {root:new T.Group(),footprint:{r:w/2,h:w*9/16},focus:[0,0,0],shots:{object:v,close:v,wide:{eye:[d*.3,.12,d*1.45],aim:[0,0,0],fov:46}}}
 }};
 const before=window.JourneyAdapt.world;
 window.JourneyAdapt.world=(raw,id)=>{
  const w=before(raw,id),mine=Object.entries(REG.worlds[id]?.stations||{}).filter(([,s])=>s.board);if(!mine.length)return w;
  for(const [name,{board:b}] of mine){
   const d=b.width*1.7,n=[Math.sin(b.yaw),Math.cos(b.yaw)],far={eye:[b.at[0]+n[0]*d+n[1]*b.width*.18,b.at[1]+.1,b.at[2]+n[1]*d-n[0]*b.width*.18],aim:b.at,fov:48};
   w.stations[name]={at:[0,0,0],yaw:0,object:b.at,objectYaw:b.yaw,sheet:{at:b.at,yaw:b.yaw,width:b.width},shots:{wide:far},board:b}
  }
  const walk=w.travel,is=n=>!!boardOf(id,n),like=n=>REG.worlds[id].stations[n].like||Object.keys(REG.worlds[id].stations).find(k=>!is(k));
  const {V}=window.JourneyKit,enter=n=>{
   const g=w.gate,f=w.stations[n].shots.wide;if(!g)return null;const a=V(...g.eye),b=V(...f.eye),u=V(...g.aim),v=V(...f.aim),far=a.distanceTo(b);
   return {ms:Math.min(8200,1800+far*230),at(k){const e=a.clone().lerp(b,k),t=Math.min(1,k*1.5),s=t*t*(3-2*t);return {eye:e,aim:u.clone().sub(a).normalize().multiplyScalar(1-s).add(v.clone().sub(e).normalize().multiplyScalar(s)).normalize().multiplyScalar(5).add(e),fov:(g.fov||56)+(f.fov-(g.fov||56))*k}}}
  };
  if(walk)w.travel=(from,to)=>is(to)?from===null?enter(to):null:is(from)&&to!==null?null:walk(is(from)?like(from):from,to);
  return w
 };
 const OWN='own:';
 const own=item=>{
  if(item?.id!=='page'||!boardOf(item.stage?.world,item.stage?.station))return null;
  const m=[].concat(item.page?.media||[]).map(x=>typeof x==='string'?{src:x,kind:'film'}:x).find(x=>x?.kind==='film'&&typeof x.src==='string');
  return m?{title:String(item.name||item.page.title||'סרט'),credit:[item.page.credit,item.page.disclosure].filter(x=>typeof x==='string'&&x).join(' · '),src:/^media:/.test(m.src)?'':m.src,seconds:0}:null
 };
 const places=(l,from,to)=>(Array.isArray(l)?l:[]).filter(m=>m&&Number.isFinite(m.at)&&typeof m.name==='string'&&m.name.trim()&&m.at>=from-.05&&(!to||m.at<to-.5)).map(m=>({at:Math.max(0,m.at),name:m.name.trim().slice(0,40)})).sort((a,b)=>a.at-b.at).slice(0,9);
 const film=item=>item&&(REG.pages?.[item.id]?.film||(own(item)?OWN+item.uid:null))||null;
 const how=item=>{const f=item?.film||{},n=v=>Number.isFinite(v)&&v>0?v:0,from=n(f.from),to=n(f.to);return {from,to:to>from?to:0,press:f.start==='press'&&!(REG.pages?.[item.id]?.steps>0),sound:f.sound!==false,marks:places(f.marks,from,to>from?to:0)}};
 const clock=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0');
 function told(item,d){
  if(!d||!film(item))return d;const mine=!REG.pages?.[item.id]?.film,h=how(item),steps=mine?0:d.steps||0,part=h.from||h.to;if(!mine&&!part&&!h.press&&h.sound)return d;
  const long=part?(h.to||d.seconds||0)-h.from:0,time=long>0?clock(long):d.time,lines=Array.from({length:steps+1},(_,k)=>d.notes?.[k]||'');
  if(!lines[0]&&mine)lines[0]='הסרט מתחיל לבד. לחיצה אחת ממשיכה הלאה בכל רגע; רווח עוצר וממשיך.';
  if(part&&long>0)lines[0]=lines[0].replace(/ונמשך [\d:]+ דקות/,'ונמשך '+time+' דקות').replace(/הסרט \([\d:]+ דקות\)/,'הסרט ('+time+' דקות)');
  if(!h.sound)lines[0]+=' הסרט מוצג בלי קול.';
  if(h.press)lines.unshift('הסרט מחכה על הלוח. לחיצה אחת מתחילה אותו.'),lines[1]=lines[1].replace('הסרט מתחיל לבד','הסרט מוצג');
  return {...d,steps:steps+h.press,notes:lines,time,...(mine&&{aside:[]})}
 }
 const asked=new URLSearchParams(location.search).get('films'),on=()=>asked!==null?asked!=='0':S.d?.journey?.films!==false;
 const plays=a=>on()&&(!window.JourneyFilms||JourneyFilms.has(film(a)));
 const passed=a=>film(a)?!plays(a):!!S.d&&S.d.slides.some(x=>!x.hidden&&film(x)&&REG.pages[x.id]?.instead?.includes(a?.id)&&plays(x));
 window.JourneyBoards={of:boardOf,find,film,own,how,told,on,passed,OWN};
 const join=()=>{
  if(typeof findIndex==='undefined'||typeof updateSteps==='undefined')return;
  const was={find:window.findIndex,steps:window.updateSteps,map:window.mapDialog,begin:window.begin,source:window.source};
  window.source=function(item){return told(item,was.source(item))};
  window.findIndex=function(dir,from=S.i){let n=was.find(dir,from);while(S.show&&n>=0&&passed(S.d.slides[n]))n=was.find(dir,n);return n};
  window.updateSteps=function(){was.steps();if(!S.d)return;const l=S.d.slides.filter(a=>onRoute(a)&&!passed(a));$('#position').textContent=l.filter(a=>S.d.slides.indexOf(a)<=S.i).length+' / '+l.length};
  window.mapDialog=function(){was.map();for(const b of document.querySelectorAll('#map [data-card]'))if(passed(S.d.slides[+b.dataset.card]))b.remove()};
  const list=document.querySelector('#showMap');if(list)list.onclick=()=>window.mapDialog();
  window.begin=function(i,...x){while(S.d.slides[i]&&passed(S.d.slides[i])&&i<S.d.slides.length-1)i++;return was.begin(i,...x)}
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',join):join()
})();
