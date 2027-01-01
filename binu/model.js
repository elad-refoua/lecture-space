'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),a=>a.toString(36)).join('-');
const rooms={
 lobby:['המבואה','איפה אנחנו?'],
 studio:['האולפן','למי אנחנו מקשיבים?'],
 discovery:['גלריית התגליות','מה היא כבר יודעת לעשות?'],
 research:['מעבדת המחקר','מה למדנו מהמחקר?'],
 meeting:['חדר השיחה','מה קורה בינינו?'],
 practice:['חדר התרגול','איך זה נראה בעבודה שלנו?']
};
const library=new Map(SOURCES.map(x=>[x.id,x]));
function roomFor(id){
 if(id==='01r')return 'studio';
 if(/^(07|08|09|10|11)/.test(id))return 'discovery';
 if(['13','14','15','16','18','19'].includes(id))return 'research';
 if(['12','21','23','25','25b','25c','25d','25e'].includes(id))return 'meeting';
 if(/^(25|26|29)/.test(id))return 'practice';
 return 'lobby'
}
function make(id){return {uid:uid(),id,room:roomFor(id),transition:'auto',fields:{},notes:{},hidden:false}}
function source(item){
 if(item?.id==='page')return SpacePages.source(item);
 const d=library.get(item?.id);
 if(!d||(!item.mediaSlots&&!item.letter))return d;
 const notes=replacementNotes(item);
 return notes?{...d,notes,steps:notes.length-1,aside:[]}:d
}
const label=item=>item?.name||item?.fields?.title||item?.podcast?.name||item?.mediaSlots?.song?.name||source(item)?.title||'שקף חדש';
const group=item=>item?.act||source(item)?.act||'שקפים אישיים';
const duration=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,85}$/.test(s);
function clean(o,keys){return Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>keys(k)&&typeof v==='string'))}
function normalize(d){
 if(!d||!validId(d.id)||d.version!==1||typeof d.title!=='string'||!Array.isArray(d.slides))throw Error('הקובץ אינו מצגת מהסטודיו');
 const ids=new Set();
 const slides=d.slides.map(s=>{
  if(!source(s)&&s.id!=='custom')throw Error('שקף חסר בספרייה. יש לבדוק את הגרסה');
  let id=validId(s.uid)&&!ids.has(s.uid)?s.uid:uid();ids.add(id);
  const keys=source(s)?.fields.map(x=>x.key)||['title','body','caption'];
  const a={...make(s.id),uid:id,room:Object.hasOwn(rooms,s.room)?s.room:roomFor(s.id),
   transition:['always','direct'].includes(s.transition)?s.transition:'auto',hidden:!!s.hidden,
   fields:clean(s.fields,k=>keys.includes(k)),notes:clean(s.notes,k=>/^\d{1,3}$/.test(k))};
  for(const key of ['name','act','intro'])if(typeof s[key]==='string')a[key]=s[key];
  normalizeExhibit(s,a);
  const stage=StageModel.slide(s.stage);if(stage)a.stage=stage;
  if(s.film&&typeof s.film==='object'&&!Array.isArray(s.film)){
   const f={};for(const k of ['from','to'])if(Number.isFinite(s.film[k])&&s.film[k]>0)f[k]=s.film[k];
   if(s.film.start==='press')f.start='press';if(s.film.sound===false)f.sound=false;
   if(Array.isArray(s.film.marks)){const l=s.film.marks.filter(m=>m&&Number.isFinite(m.at)&&m.at>=0&&typeof m.name==='string'&&m.name.trim()).slice(0,9).map(m=>({at:m.at,name:m.name.slice(0,40)}));if(l.length)f.marks=l}
   if(Object.keys(f).length)a.film=f
  }
  if(s.id==='page'){a.page=SpacePages.clean(s.page);if(Array.isArray(s.goes))a.goes=s.goes.slice(0,8)}
  if(s.id==='custom'){
    a.bright=!!s.bright;
    if(s.media){
     if(!SpaceMedia.ok(s.media.url,'picture')&&!SpaceMedia.ok(s.media.url,'film'))throw Error('פורמט מדיה לא נתמך');
     a.media={url:s.media.url,name:String(s.media.name)};
    }
  }
  if(s.id==='01r'&&s.podcast){
   const p=s.podcast;
   if(!SpaceMedia.ok(p.url,'podcast')||!Array.isArray(p.cues)||!p.cues.every(c=>Array.isArray(c)&&Number.isFinite(c[0])&&Number.isFinite(c[1])&&c[1]>c[0]&&c[0]>=0&&typeof c[2]==='string'))throw Error('יש לבדוק את תזמון הפודקאסט');
   a.podcast={name:String(p.name),url:p.url,cues:p.cues,duration:Number(p.duration)||0,...(Array.isArray(p.env)&&{env:p.env})};
  }
  return a;
 });
 const journey=StageModel.deck(d.journey);
 return {...(journey&&{journey}),version:1,id:d.id,title:d.title,spatial:d.spatial!==false,pace:[.8,1,1.5,2].includes(d.pace)?d.pace:1,updated:d.updated,slides}
}
let toastTimer;
const S={d:null,rev:null,i:0,k:0,show:false,ready:false,tab:'room',past:[],future:[],dirty:false,busy:false,branch:null};
const current=()=>S.d?.slides[S.i];
function toast(t){$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,4300)}
