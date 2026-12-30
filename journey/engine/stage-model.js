
(() => {
 'use strict';
 const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const word=s=>typeof s==='string'&&/^[\w:.-]{1,60}$/.test(s);
 const nums=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
 const LIMIT=64*1024;
 function copy(o){
  if(!plain(o))return null;
  try{const text=JSON.stringify(o);return text.length<=LIMIT?JSON.parse(text):null}catch{return null}
 }
 const keepIf=(o,key,ok)=>{if(key in o&&!ok(o[key]))delete o[key]};
 function slide(value){
  const s=copy(value);if(!s)return null;
  s.v=1;
  for(const key of ['world','station','object','shot','content'])keepIf(s,key,word);
  keepIf(s,'caption',x=>typeof x==='string');
  keepIf(s,'sheet',plain);
  if(s.sheet){keepIf(s.sheet,'at',a=>nums(a,3));keepIf(s.sheet,'width',Number.isFinite);keepIf(s.sheet,'yaw',Number.isFinite);keepIf(s.sheet,'fill',Number.isFinite)}
  keepIf(s,'view',v=>plain(v)&&nums(v.eye,3)&&nums(v.aim,3)&&Number.isFinite(v.fov));
  keepIf(s,'plate',a=>nums(a,4));keepIf(s,'links',Array.isArray);
  keepIf(s,'travel',plain);
  if(s.travel){keepIf(s.travel,'kind',word);keepIf(s.travel,'who',word);keepIf(s.travel,'ms',Number.isFinite);keepIf(s.travel,'hour',Number.isFinite)}
  keepIf(s,'steps',plain);
  if(s.steps)for(const k of Object.keys(s.steps)){const o=s.steps[k];if(!/^\d{1,3}$/.test(k)||!plain(o)){delete s.steps[k];continue}keepIf(o,'content',word);keepIf(o,'shot',word);keepIf(o,'sheet',plain)}
  keepIf(s,'cues',Array.isArray);keepIf(s,'walkers',Array.isArray);
  if(s.cues)s.cues=s.cues.filter(c=>plain(c)&&word(c.at)&&word(c.do));
  if(s.walkers)s.walkers=s.walkers.filter(w=>plain(w)&&word(w.cast));
  return s
 }
 function deck(value){
  const j=copy(value);if(!j)return null;
  j.v=1;
  keepIf(j,'worlds',plain);keepIf(j,'rooms',plain);keepIf(j,'cast',Array.isArray);
  keepIf(j,'lang',x=>x==='he'||x==='en');keepIf(j,'dir',x=>x==='rtl'||x==='ltr');keepIf(j,'companion',plain);
  if(j.cast)j.cast=j.cast.filter(c=>plain(c)&&word(c.id)&&word(c.figure));
  return j
 }
 const appear=(content,shot,object,reg)=>{const till=content==='world'&&object&&reg.objects[object].until;return till?{content:till,shot:'auto',waits:true}:{content,shot}};
 const at=(p,k)=>{const o=p.steps?.[k];return o?{...p,...o,sheet:o.sheet?{...p.sheet,...o.sheet}:p.sheet}:p};
 function plan(d,reg=window.JOURNEY_REGISTRY){
  const out=new Map(),turn={},hints=reg.defaults.slides,j=d.journey||{};
  const pairs=new Set(reg.defaults.together.flatMap(([a,b])=>[a+' '+b,b+' '+a]));
  let last=null,hour=null;
  d.slides.forEach((item,index)=>{
   const s=item.stage||{},h=hints[item.id]||{},missing=[];
   const pick=(table,...names)=>{
    for(const name of names){if(!name)continue;if(Object.hasOwn(table,name))return name;missing.push(name)}
    return null
   };
   const home=j.rooms?.[item.room]||reg.rooms[item.room];
   const world=pick(reg.worlds,s.world,h.world,home)||reg.hub;
   const stations=reg.worlds[world].stations,names=Object.keys(stations);
   const hinted=!s.world||s.world===(h.world||home)?h.station:null;
   let station=pick(stations,s.station)||(hinted&&Object.hasOwn(stations,hinted)?hinted:null);
   if(!station&&last&&last.world===world&&pairs.has(last.id+' '+item.id))station=last.station;
   if(!station){turn[world]=(turn[world]??-1)+1;station=names[turn[world]%names.length]}
   const p={uid:item.uid,id:item.id,index,world,station,missing,given:!!item.stage,
    object:s.object==='none'?null:pick(reg.objects,s.object,h.object),
    content:pick(reg.contents,s.content)||(item.display==='projection'?'pane':'full'),shot:pick(reg.shots,s.shot)||'auto',
    sheet:s.sheet||null,view:s.view||null,travel:{kind:'auto',...s.travel},cues:s.cues||[],walkers:s.walkers||[],caption:s.caption};
   if(!Object.hasOwn(reg.travels,p.travel.kind))p.travel.kind='auto';
   const steps={};
   for(const [k,o] of Object.entries(s.steps||{})){
    const content=pick(reg.contents,o.content)||p.content,shot=pick(reg.shots,o.shot)||p.shot;
    steps[k]={...appear(content,shot,p.object,reg),...(o.sheet&&{sheet:o.sheet})}
   }
   if(Object.keys(steps).length)p.steps=steps;
   Object.assign(p,appear(p.content,p.shot,p.object,reg));
   if(Number.isFinite(s.travel?.hour)&&!item.hidden)hour=s.travel.hour;p.hour=hour;
   if(item.hidden)p.hidden=true;else last=p;
   out.set(item.uid,p)
  });
  return out
 }
 window.StageModel={slide,deck,plan,at}
})();
