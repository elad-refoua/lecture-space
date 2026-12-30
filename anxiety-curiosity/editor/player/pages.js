
(() => {
 'use strict';
 const M=window.SpaceMedia,KEYS=window.SPACE_KEYS,SHAPES=KEYS.shapes;
 const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const step=v=>Number.isFinite(v)?Math.max(0,Math.min(60,Math.floor(v))):0;
 const words=(v,most)=>typeof v==='string'?v.slice(0,most):'';
 const list=v=>v===undefined||v===null?[]:Array.isArray(v)?v:[v];
 const KINDS=['film','picture','sound'];
 function file(m,kind){
  if(typeof m==='string')m={src:m};
  if(!plain(m))return;
  const is=m.kind===undefined?kind:KINDS.includes(m.kind)?m.kind:null;if(!is||!M.ok(m.src,is))return;
  const o={...m,step:step(m.step)};if(m.kind!==undefined||kind!=='picture')o.kind=is;
  if('until' in m&&!(Number.isFinite(m.until)&&step(m.until)>o.step))delete o.until;
  if(m.stops!==undefined)o.stops=(Array.isArray(m.stops)?m.stops:[]).filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b).slice(0,20);
  for(const k of ['from','to'])if(k in m&&!(Number.isFinite(m[k])&&m[k]>=0))delete o[k];
  return o
 }
 function files(v,kind,most=20){
  if(!Array.isArray(v))return file(v,kind);
  const out=v.map(x=>file(x,kind)).filter(Boolean).slice(0,most);return out.length?out:undefined
 }
 const clip=v=>{
  if(typeof v==='string')return M.ok(v,'sound')?v:undefined;
  if(Array.isArray(v)){const a=v.map(x=>typeof x==='string'?x:x?.src).filter(x=>M.ok(x,'sound')).slice(0,6);return a.length?a:undefined}
  if(!plain(v))return;if(typeof v.src==='string')return clip(v.src);
  const o={};for(const [k,x] of Object.entries(v)){const c=Array.isArray(x)||typeof x==='string'||plain(x)&&x.src?clip(x):undefined;if(c&&/^[\w-]{1,60}$/.test(k))o[k]=c}
  return Object.keys(o).length?o:undefined
 };
 const TABLES={
  titles:v=>v.filter(t=>plain(t)&&typeof t.text==='string').map(t=>({...t,text:words(t.text,300),step:step(t.step)})).sort((a,b)=>a.step-b.step).slice(0,20),
  sides:v=>({...v,a:words(v.a,300),b:words(v.b,300)}),
  becomes:v=>typeof v.text==='string'?{...v,text:words(v.text,1200),step:step(v.step)}:undefined,
  variants:v=>v.filter(x=>plain(x)&&/^[\w-]{1,60}$/.test(x.id)).map(x=>({...x,label:words(x.label||x.id,60)})).slice(0,12),
  talk(v){
   if(!v.items&&!M.ok(v.src,'talk'))return;
   const most=Math.max(0,Math.min(400,Math.floor(Number(v.messages)||(Array.isArray(v.items)?v.items.length:0)))),o={...v,messages:most,length:v.length==='cut'?'cut':'whole'};
   for(const k of ['cut','whole'])if(k in v){
    let past=0;o[k]=list(v[k]).filter(r=>Array.isArray(r)&&r.length===2&&r.every(Number.isFinite)).map(([a,b])=>[Math.max(1,Math.floor(a)),Math.min(most||400,Math.floor(b))]).filter(([a,b])=>a>past&&b>=a&&(past=b)).slice(0,20);
    if(!o[k].length)delete o[k]
   }
   return o
  }
 };
 const NUMBERS=new Set(['level']);
 function typed(type,v,key){
  const [kind,more]=/^(\w+):?(.*)$/.exec(type).slice(1);
  if(kind==='text')return typeof v==='string'?words(v,+more):undefined;
  if(kind==='step')return step(v);
  if(kind==='bool')return v===true||v===1?true:v===false||v===0?false:undefined;
  if(kind==='one'){const t=more.split('|').find(x=>x===String(v));return t===undefined?undefined:NUMBERS.has(key)?+t:t}
  if(kind==='source'){const s=list(v).filter(x=>plain(x)&&typeof x.text==='string').slice(0,12);return Array.isArray(v)?s:s[0]}
  if(kind==='table')return plain(v)?TABLES[key]?TABLES[key](v):v:undefined;
  if(kind==='list')return !Array.isArray(v)?undefined:TABLES[key]?TABLES[key](v):more==='media'?files(v,'picture'):more.startsWith('text')?v.map(x=>typed(more,x,key)).filter(x=>x!==undefined):v;
  if(kind==='media')return key==='logo'?(M.ok(v,'picture')?v:undefined):key==='sound'||key==='then'?clip(v):files(v,key==='picture'?'picture':undefined);
  return undefined
 }
 function sift(o,types){const out={...o};for(const k of Object.keys(types))if(k in out){const v=typed(types[k],out[k],k);if(v===undefined)delete out[k];else out[k]=v}return out}
 function clean(value){
  if(!plain(value))return {shape:'lines',paper:'cream',title:'',lines:[]};
  const given=JSON.parse(JSON.stringify(value)),p=sift(given,KEYS.page);
  p.shape??='lines';p.paper??='cream';p.title??='';
  p.lines=(Array.isArray(given.lines)?given.lines:[]).filter(l=>plain(l)&&typeof l.text==='string').slice(0,40).map((l,i)=>{
   const o=sift(l,KEYS.line);if(!/^[\w-]{1,85}$/.test(o.id||''))o.id='l'+(i+1);o.step??=0;
   if('until' in o&&o.until<=o.step)delete o.until;
   return o
  });
  return p
 }
 const NOT_READY=KEYS.never.filter(k=>k!=='words');
 const waits=o=>NOT_READY.some(k=>Array.isArray(o?.[k])?o[k].length:o?.[k]);
 const seen=p=>(p?.lines||[]).filter(l=>!waits(l));
 const ranges=t=>t[t.length]||t.whole||(t.messages?[[1,t.messages]]:[]);
 const count=r=>r.reduce((n,[a,b])=>n+b-a+1,0);
 const spoken=p=>p?.talk?count(ranges(p.talk)):0;
 const shift=p=>p?.talk?.cut&&p.talk.length==='whole'?Math.max(0,spoken(p)-count(p.talk.cut)):0;
 const moved=p=>{const n=p.talk?.cut?count(p.talk.cut):0,by=shift(p);return by?l=>{const o={...l},on=v=>v>n?v+by:v;for(const k of ['step','until','label_step','struck'])if(k in o)o[k]=on(o[k]);if(o.becomes)o.becomes={...o.becomes,step:on(o.becomes.step)};return o}:l=>l};
 function steps(p){
  if(!p)return 0;let most=spoken(p);const lines=p.lines?seen(p).map(moved(p)):[];
  for(const path of KEYS.presses){
   if(path==='talk')continue;const [key,...rest]=path.split('/');
   for(const x of key==='lines'?lines:list(p[key])){let v=x;for(const k of rest){v=list(v)[0]?.[k];if(v===undefined)break}if(Number.isFinite(v))most=Math.max(most,step(v))}
  }
  return most
 }
 function undrawn(p){
  const out=new Set(),later=new Set(KEYS.later),quiet=new Set(KEYS.quiet),never=new Set(KEYS.never);
  const look=(o,types)=>{for(const [k,v] of Object.entries(o||{}))if(!Object.hasOwn(types,k)&&!quiet.has(k)&&!never.has(k)&&v!==null&&v!==false&&v!==''&&!(Array.isArray(v)&&!v.length))out.add(k)};
  look(p,KEYS.page);for(const l of p?.lines||[])look(l,KEYS.line);
  return [...out].sort((a,b)=>later.has(b)-later.has(a)||(a<b?-1:1))
 }
 const titles=p=>{const t=p.titles||[],own=p.title&&!(t.length&&t[0].step<=(p.title_step||0))?[{text:p.title,step:p.title_step||0,part:'title'}]:[];return [...own,...t.map((x,i)=>({...x,part:'titles:'+i}))]};
 const known=new WeakMap();
 function source(item){
  const p=item?.page;if(!p)return {id:'page',title:'שקף חדש',act:'',steps:0,fields:[],notes:[],thumb:thumb({title:''})};
  let s=known.get(p);
  if(!s){s={id:'page',title:p.title||p.titles?.[0]?.text||'שקף חדש',act:'',steps:steps(p),fields:[],notes:[],thumb:thumb(p)};known.set(p,s)}
  return s
 }
 function thumb(p){
  const night=p.paper==='night',esc=s=>s.replace(/[<>&"]/g,c=>`&#${c.charCodeAt(0)};`),out=[''],first=titles(p).filter(t=>t.step===0).at(-1)?.text||'';
  for(const w of first.split(/\s+/)){if((out.at(-1)+' '+w).length>20&&out.at(-1))out.push('');out[out.length-1]=(out.at(-1)+' '+w).trim()}
  const rows=out.slice(0,4);
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${night?'#0D1526':'#F5EEDF'}"/>`+
   rows.map((t,i)=>`<text x="160" y="${98+(i-(rows.length-1)/2)*32}" text-anchor="middle" direction="${p.lang==='en'?'ltr':'rtl'}" font-family="Assistant,Arial,sans-serif" font-size="25" fill="${night?'#F0E9D8':'#2A2418'}">${esc(t)}</text>`).join('')+'</svg>')
 }
 const T=window.TALK,made=new Map(),FEW=28/.72,LEAST=34;
 const SAY={he:{prelim:'ראשוני',film:'הסרט לא נמצא',picture:'התמונה לא נמצאה',sound:'ההקלטה לא נמצאה',talk:'השיחה לא נמצאה',play:'ניגון',pause:'השהיה',again:'לחיצה נוספת תעבור הלאה',empty:'השקף הזה עוד לא מוכן',gap:'כאן דילגנו על חלק מהשיחה',time:'לבחור רגע',speed:'מהירות',ask:'הקוד מחכה לאישור'},
  en:{prelim:'Preliminary',film:'The film was not found',picture:'The picture was not found',sound:'The recording was not found',talk:'The conversation was not found',play:'Play',pause:'Pause',again:'One more press goes on',empty:'This page is not ready yet',gap:'Part of the conversation is left out here',time:'Choose a moment',speed:'Speed',ask:'The code waits for a yes'}};
 const esc=s=>String(s??'').replace(/[<>&"']/g,c=>`&#${c.charCodeAt(0)};`);
 const from=(k,out)=>(k||out?`data-s="${k||0}"`:'')+(out?` data-out="${out}"`:'');
 const tongue=l=>l==='he'||l==='en'?` lang="${l}" dir="${l==='en'?'ltr':'rtl'}"`:'';
 let ground='rtl';
 const way=s=>{const he=/[\u0590-\u05ff\u0600-\u06ff]/.test(s),la=/[A-Za-z\u0400-\u04ff]/.test(s);return he===la?ground:he?'rtl':'ltr'};
 const text=(tag,part,value,more='')=>value?`<${tag} class="pg-${part.split(':')[0]}" data-part="${part}" dir="${way(value)}" ${more}>${esc(value)}</${tag}>`:'';
 function line(p,l,o={}){
  const id='line:'+l.id,big=l.big||o.big,label=l.label?`<span class="pg-label${!o.over&&!big&&l.label.length<=24?'':' pg-over'}" dir="${way(l.label)}" data-part="${id}:label" ${l.label_step?from(l.label_step):''}>${esc(l.label)}</span> `:'';
  const pic=l.picture&&o.pictures!==false?`<span class="pg-pic" data-pic="${l.id}"></span>`:'',prelim=p.prelim&&/\d/.test(l.text)?` <span class="pg-prelim">${esc(o.say.prelim)}</span>`:'';
  const own=`<span class="pg-text" dir="${l.lang?l.lang==='en'?'ltr':'rtl':way(l.text)}">${esc(l.text)}</span>`,next=l.becomes?` <span class="pg-becomes" dir="${way(l.becomes.text)}" data-part="${id}:becomes" ${from(l.becomes.step)}>${esc(l.becomes.text)}</span>`:'';
  const strike=l.struck??l.becomes?.step;
  return `<p class="pg-line${big?' pg-big':''}" data-part="${id}" data-flow ${from(l.step,l.until)} ${l.strong?'data-strong':''} ${l.small?'data-small':''} data-level="${l.level||0}"${strike!==undefined?` data-strike="${strike}"`:''}${tongue(l.lang)}>`+
   pic+(big?own+prelim+next+label:label+own+prelim+next)+(l.tag?` <span class="pg-chip" dir="${way(l.tag)}" data-part="${id}:tag">${esc(l.tag)}</span>`:'')+(l.note?`<small class="pg-note" dir="${way(l.note)}" data-aside data-part="${id}:note">${esc(l.note)}</small>`:'')+'</p>'
 }
 const block=(p,h,rows=p.lines,cls='')=>rows.length?`<div class="pg-lines ${cls}" data-fit>${rows.map(l=>line(p,l,{say:h.say,...(h.line||{})})).join('')}</div>`:'';
 function head(p,h){
  const t=titles(p),rows=t.map((x,i)=>text('h1',x.part,x.text,from(x.step,t[i+1]?.step))).join('').replaceAll('class="pg-titles"','class="pg-title"');
  const more=text('p','eyebrow',p.eyebrow===p.title?'':p.eyebrow)+(rows?`<div class="pg-names">${rows}</div>`:'')+text('p','sub',p.sub)+(p.tag?text('p','tag',p.tag):'');
  return more?`<header class="pg-head">${more}<i class="pg-rule"></i></header>`:''
 }
 function foot(p){
  const s=list(p.source).filter(x=>x.text),row=text('p','credit',p.credit,'data-aside')+text('p','disclosure',p.disclosure,'data-aside')+(s.length?`<p class="pg-source" data-part="source" data-aside>${s.map(x=>`<span dir="${way(x.text)}" data-full="${esc(x.text)}">${esc(x.text)}</span>`).join('<i> · </i>')}</p>`:'');
  return row?`<footer class="pg-foot"><div class="pg-foot-in">${row}</div></footer>`:''
 }
 function groups(p){
  const all=[...list(p.media),...list(p.picture),...list(p.pictures)].map((m,i)=>({m,i})),at=[...new Set(all.map(x=>x.m.step))].sort((a,b)=>a-b);
  return at.map((k,n)=>{const g=all.filter(x=>x.m.step===k),ends=g.map(x=>x.m.until).filter(Boolean),out=Math.min(at[n+1]??99,ends.length===g.length?Math.max(...ends):99);return {step:k,out:out<99?out:0,items:g}})
 }
 const slot=(p,cls='')=>{const g=groups(p);return g.length?`<div class="pg-slot ${cls}">${g.map(x=>`<div class="pg-group fade" ${from(x.step,x.out)} data-n="${x.items.length}">${x.items.map(({m,i})=>`<figure class="pg-media" data-part="media" data-item="${i}">${m.caption?`<figcaption dir="${way(m.caption)}">${esc(m.caption)}</figcaption>`:''}</figure>`).join('')}</div>`).join('')}</div>`:''};
 const page=(p,h,main,cls='')=>`<div class="pg-sheet ${cls}">${head(p,h)}<main class="pg-body">${main}</main>${foot(p)}</div>`;
 const helpers={esc,way,text,from,line,lines:block,head,foot,slot,page,groups,titles,list};
 const draw={
  lines(p,h){
   const shown=p.lines.filter(l=>l.picture);
   if(shown.length&&!groups(p).length){const q={...p,media:undefined,pictures:shown.map(l=>({...l.picture,step:l.step,...(l.until&&{until:l.until})}))};h.items=q;return page(p,h,block(p,{...h,line:{pictures:false}})+slot(q),'pg-two')}
   return groups(p).length?draw.media(p,h):page(p,h,block(p,h))
  },
  media:(p,h)=>page(p,h,block(p,h)+slot(p),p.lines.length&&groups(p).length?'pg-two':''),
  full(p,h){
   if(!groups(p).length)return draw.lines(p,h);
   const film=list(p.media).some(m=>m.kind==='film'),t=film?'':titles(p).map((x,i,a)=>text('h1',x.part,x.text,'data-flow '+from(x.step,a[i+1]?.step))).join('').replaceAll('class="pg-titles"','class="pg-title"');
   const say=t+(p.lines.length?block(p,h):''),f=foot(p);
   return slot(p,'pg-whole')+(say||f?`<div class="pg-over-film">${say}${f}</div>`:'')
  },
  cover:(p,h)=>`<div class="pg-sheet pg-front"><main class="pg-cover">${text('p','eyebrow',p.eyebrow)}<div class="pg-names">${titles(p).map((x,i,a)=>text('h1',x.part,x.text,from(x.step,a[i+1]?.step))).join('').replaceAll('class="pg-titles"','class="pg-title"')}</div><i class="pg-rule"></i>${text('p','sub',p.sub)}${text('p','event',p.event)}${p.tag?text('p','tag',p.tag):''}${block(p,h)}</main>${groups(p).length?slot(p):''}${foot(p)}</div>`+
   (M.at(p.logo,'picture')?`<img class="pg-logo" data-part="logo" alt="" src="${esc(M.at(p.logo,'picture'))}">`:'')
 };
 const shapeOf=p=>{const s=draw[p.shape]||draw.lines;return typeof s==='function'?{html:s}:s};
 const HOLDS=/ראשוני|טרם|בהכנה|כפי ש|preliminary|unpublished|not (yet )?published|preprint|in press|in prep|under re|as (quoted|reported|cited)/i;
 function names(who,few){
  const he=/[\u0590-\u05ff]/.test(who),all=[];let more=false,cut=false;
  for(let n of who.split(/\s*,\s*(?:(?:&|and)\s+)?|\s+(?:&|and)\s+/)){
   n=n.trim();if(!n)continue;
   if(/^(?:[A-Z]\.[\s-]?)*[A-Z]\.?\*?$/.test(n)){if(n.endsWith('*')&&all.length&&!all.at(-1).endsWith('*'))all[all.length-1]+='*';cut=true;continue}
   if(/^et al\.?\*?$/i.test(n)){more=true;continue}
   if(/\s+et al\.?$/i.test(n)){more=true;n=n.replace(/\s+et al\.?$/i,'')}
   all.push(n)
  }
  if(!all.length||all.some(n=>/\d/.test(n)||n.length>32))return who;
  if(few&&(all.length>2||more)){const own=/^(Refoua|רפואה)\*?$/.test(all[1]||'')?2:1;return all.slice(0,own).join(', ').replaceAll('*','')+(he?' ואחרים':' et al.')}
  if(!cut||more&&!/et al\.?\*?$/i.test(who))return who.replace(/, (?=et al)/,' ');
  return more?all.join(', ')+' et al.':all.length>1&&!he?all.slice(0,-1).join(', ')+' & '+all.at(-1):all.join(', ')
 }
 function short(s,much=1){
  const t=String(s??'').replace(/\s*(?:https?:\/\/|\bdoi:\s*)\S+/gi,'').trim(),few=much>1;if(!much||!t)return String(s??'');
  let m=/^([^()·]{2,}?)[.,]?\s*\(((?=\d)[^()]*\b(?:19|20)\d\d\b[^()]*|in press)\)\s*(·|[.:])\s*(.+)$/.exec(t);
  if(!m){m=/^([^()·]{2,}?)\s+·\s+(.+)$/.exec(t);return m&&/[,&]/.test(m[1])?names(m[1],few)+' · '+m[2]:t}
  const [,who,when,mark,rest]=m,year=/in press/.test(when)?when:/(?:19|20)\d\d/.exec(when)[0],first=names(who.trim(),few)+' ('+year+') · ';
  if(mark==='·')return first+rest;
  const parts=rest.split(/(?<=[.?!])\s+(?=["“]?[A-Z\u05d0-\u05ea]|npj |arXiv)/).map(x=>x.replace(/\.$/,'').trim()).filter(Boolean),held=parts.slice(1).filter(x=>HOLDS.test(x));
  const at=parts.filter((x,i)=>i&&!held.includes(x)&&!/^(Figure|Fig|Table|Multimedia|Appendix|Supplement|Advance online|p|pp)\b|^עמ/.test(x)).at(-1)??(held.length?null:parts[0]);
  const place=at&&at.replace(/,\s*(?:\d|pp?\.|עמ|סתיו|חורף|אביב|קיץ|article\b).*$/,'');
  return first+[...(HOLDS.test(parts[0])&&at!==parts[0]?[parts[0]]:[]),...(place?[few&&at===parts[0]&&!HOLDS.test(at)?place.replace(/\s*\[[^\]]*\]$/,'').replace(/^(.{3,}?)\s*[:;]\s.*$/,'$1'):place]:[]),...held].join(' · ')
 }
 const HOME=location.protocol==='file:'?'*':location.origin;
 function cue(d,at,more={}){const say={uid:d.uid,at,...more};if(window!==parent)parent.postMessage({studio:1,type:'cue',...say},HOME);dispatchEvent(new CustomEvent('space-cue',{detail:say}))}
 function player(d,m,i){
  const kind=m.kind||'picture',key=JSON.stringify([i,m.src,kind,m.poster,m.loop,m.mute,m.alt]),was=d.films.find(f=>f.key===key);
  if(was){was.m=m;return was}
  const box=document.createElement('div'),src=M.at(m.src,kind),f={key,box,m,el:null,passed:0,waits:false,want:false};box.className='pg-player pg-'+kind;
  if(!src){box.classList.add('pg-lost');box.textContent=d.say[kind];return f}
  const el=document.createElement(kind==='picture'?'img':kind==='sound'?'audio':'video');
  if(kind==='picture')el.alt=words(m.alt,400);
  else{
   f.el=el;el.preload=kind==='sound'?'metadata':'auto';el.playsInline=true;el.loop=!!m.loop;el.muted=!!m.mute;
   if(kind==='film'&&M.at(m.poster,'picture'))el.poster=M.at(m.poster,'picture');
   if(m.alt)el.setAttribute('aria-label',words(m.alt,400));
   const go=document.createElement('button');go.type='button';go.className='pg-go';go.setAttribute('aria-label',d.say.play);
   go.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5 19.5 12 7 19.5Z"/></svg><i></i>';
   const show=()=>{box.classList.toggle('on',!el.paused);go.setAttribute('aria-label',el.paused?d.say.play:d.say.pause)};
   for(const e of ['play','pause','ended'])el.addEventListener(e,show);
   el.addEventListener('ended',()=>{f.want=false;cue(d,'film:end',{item:i})});
   el.addEventListener('canplay',()=>{if(f.want&&el.paused&&!el.ended)el.play().catch(()=>{})});
   el.addEventListener('timeupdate',()=>{
    go.style.setProperty('--part',String(el.duration?el.currentTime/el.duration:0));
    if(el.paused)return;
    const next=(f.m.stops||[]).find(x=>x>f.passed+.01);
    if(next!==undefined&&el.currentTime>=next){f.passed=next;f.waits=true;f.want=false;el.pause()}
    else if(f.m.to&&el.currentTime>=f.m.to){if(f.m.loop)el.currentTime=f.m.from||0;else{f.want=false;el.pause();cue(d,'film:end',{item:i})}}
   });
   el.addEventListener('seeked',()=>{f.passed=Math.max(0,...(f.m.stops||[]).filter(x=>x<=el.currentTime+.05))});
   box.onclick=e=>{e.stopPropagation();el.paused?play(f):halt(f)};box.append(go)
  }
  el.addEventListener('error',()=>{box.classList.add('pg-lost');box.dataset.why=d.say[kind]});
  el.src=src;box.prepend(el);return f
 }
 function play(f){
  if(!f?.el)return;const m=f.m;
  if(f.el.ended||m.to&&f.el.currentTime>=m.to-.05){f.passed=0;f.el.currentTime=m.from||0}
  f.waits=false;f.want=true;f.el.play().catch(()=>{})
 }
 const halt=f=>{f.want=false;f.el?.pause()};
 function rewind(f){
  if(!f?.el)return;halt(f);f.passed=0;f.waits=false;
  const to=f.m.from||0,set=()=>{f.el.currentTime=to};
  if(f.el.currentTime!==to)f.el.readyState?set():f.el.addEventListener('loadedmetadata',set,{once:true})
 }
 const running=f=>!!f?.el&&!f.el.paused&&!f.el.ended;
 const live=(d,k)=>d.films.filter(f=>f.el&&k>=f.step&&(!f.out||k<f.out));
 function paint(d,k){
  const next=d.turns.find(u=>u>k)??1e9;
  for(const n of d.flow){const s=+(n.dataset.s||0),out=+(n.dataset.out||1e9);n.classList.toggle('away',out<=k||s>=next&&s>k)}
  for(const n of d.strikes)n.classList.toggle('struck',k>=+n.dataset.strike)
 }
 const GROW=[['.pg-title',112],['.pg-sub',64],['.pg-eyebrow',50],['.pg-tag',50],['.pg-event',72],['.pg-column h2',72],['.pg-quote',100],['.pg-by',58],['.pg-caption',84]],
  LINE=92,LONE=132,COVER=140;
 function fit(d){
  if(!d.page)return;
  const el=d.el,p=d.page;small(d);delete el.dataset.tight;delete el.dataset.few;const at=T?.state?.().id===d.id?T.state().k:0;
  el.classList.remove('pg-dense','pg-tight','pg-thin','pg-lone');
  for(const [sel] of GROW)for(const n of el.querySelectorAll(sel))n.style.fontSize='';
  const px=n=>parseFloat(getComputedStyle(n).fontSize),body=el.querySelector('.pg-body');
  if(body&&!body.textContent.trim()&&!body.querySelector('img,video,audio,.pg-chat,.pg-player,.pg-pic'))el.classList.add('pg-lone');
  for(const t of el.querySelectorAll('.pg-title')){
   let s=px(t);const most=p.shape==='cover'||p.shape==='quote'?3:2;
   while(s>48&&t.offsetHeight>most*s*1.16+4)t.style.fontSize=(s-=2)+'px'
  }
  const moments=[0,...d.turns];
  const all=[...el.querySelectorAll('[data-fit]')];
  const boxes=[...new Set([...el.querySelectorAll('.pg-body,.pg-cover,.pg-over-film,.pg-column,.pg-side')])].filter(b=>!(b.matches('.pg-body')&&b.closest('.pg-talk')));
  for(const b of all){b.style.fontSize='';b.classList.remove('pg-cols')}
  el.classList.add('pg-measuring');
  const over=()=>moments.some(k=>{paint(d,k);return boxes.some(b=>b.scrollHeight>b.clientHeight+2)||all.some(b=>b.scrollWidth>b.clientWidth+2)});
  if(all.length){
   const size0=all.map(px),first=Math.max(...size0);
   const set=s=>all.forEach((b,i)=>b.style.fontSize=Math.min(size0[i],s)+'px');
   const down=(s,floor=LEAST)=>{set(s);while(s>floor&&over())set(s=Math.max(floor,s-2));return s};
   let s=down(first);
   const two=el.querySelector('.pg-two');two?.classList.remove('pg-wide');
   if(two&&s<40&&over()){two.classList.add('pg-wide');s=down(Math.min(first,44))}
   const many=all.filter(b=>b.children.length>5&&!b.closest('.pg-column,.pg-two'));
   if(s<44&&many.length){
    const fits=!over();for(const b of many)b.classList.add('pg-cols');const wide=down(Math.min(first,46));
    if(over()?fits:fits&&wide<=s+3){for(const b of many)b.classList.remove('pg-cols');set(s)}else s=wide
   }
   if(over()){el.classList.add('pg-dense');s=down(44)}
   if(over()){el.classList.add('pg-tight');s=down(LEAST,30)}
   if(over())s=down(30,24);
   if(s<FEW)el.dataset.few=String(s);
   if(s>=first&&!el.matches('.pg-tight,.pg-dense')&&!many.some(b=>b.classList.contains('pg-cols')))grow(d,all,boxes,moments)
  }else if(el.matches('.pg-lone')||el.querySelector('.pg-quoted,.pg-count'))grow(d,all,boxes,moments);
  if(over())el.dataset.tight='1';
  large(d,moments);
  el.classList.remove('pg-measuring');paint(d,at)
 }
 const BIG=46,SOME=36,LITTLE=30,CARD=42;
 const span=(n,s)=>{n.textContent=s;n.dir=way(s)};
 function small(d){
  const f=d.el.querySelector('.pg-foot'),c=d.el.querySelector('.pg-code');
  if(f){f.classList.remove('large');f.style.height='';const b=f.firstElementChild;b.style.fontSize=b.style.insetBlockEnd='';for(const n of f.querySelectorAll('[data-full]'))span(n,n.dataset.full);for(const n of f.querySelectorAll('.pg-source i'))n.textContent=' · ';f.querySelector('.pg-source')?.removeAttribute('dir')}
  if(c){c.style.width='';const b=c.querySelector('b');b.style.fontSize='';if(b.dataset.full)b.textContent=b.dataset.full}
 }
 function large(d,moments){
  const el=d.el,own=ground,box=el.getBoundingClientRect(),z=box.width?el.offsetWidth/box.width:0,rect=n=>{const r=n.getBoundingClientRect();return {l:(r.left-box.left)*z,r:(r.right-box.left)*z,t:(r.top-box.top)*z,b:(r.bottom-box.top)*z}};if(!z)return;
  ground=el.dir==='ltr'?'ltr':'rtl';
  const words=[...el.querySelectorAll('.pg-title,.pg-sub,.pg-tag,.pg-event,.pg-line,.pg-quoted,.pg-by,.pg-number,.pg-caption,.pg-column h2,.pg-player,.pg-chat,.pg-pic')];
  const seen=[];for(const k of moments){paint(d,k);for(const n of words)if(!n.closest('.away')){const r=rect(n);if(r.r-r.l>2&&r.b-r.t>2)seen.push(r)}}
  const c=el.querySelector('.pg-code:not(.pg-code-ask)'),f=el.querySelector('.pg-foot');
  if(c){
   const b=c.querySelector('b'),full=b.dataset.full||'',bare=full.replace(/\s*\([^()]*\)\s*$/,''),says=[...new Set([full,bare,bare.replace(/:\s.*$/,'')])],most=el.matches('.pg-tight')?240:290;
   const free=()=>{const r=rect(c);return !seen.some(s=>Math.min(s.r,r.r)-Math.max(s.l,r.l)>2&&Math.min(s.b,r.b)-Math.max(s.t,r.t)>2)};
   const good=s=>{b.style.overflowWrap='normal';const wide=b.scrollWidth>b.clientWidth+1;b.style.overflowWrap='';return !wide&&b.offsetHeight<=3*s*1.15+4&&free()};
   let done=false;
   for(const [w,least] of [[most,CARD-3],[most,SOME],[Math.min(most,260),SOME],[230,SOME]]){c.style.width=w+'px';for(const t of says){b.textContent=t;for(let s=CARD;s>=least&&!done;s-=1){b.style.fontSize=s+'px';done=good(s)}if(done)break}if(done)break}
   if(!done){c.style.width='';b.style.fontSize='';b.textContent=full}
  }
  if(f){
   const b=f.firstElementChild,source=f.querySelector('.pg-source'),all=[...f.querySelectorAll('.pg-source [data-full]')],was=f.offsetHeight,top=rect(f).t,over=f.closest('.pg-over-film');
   const near=over?[...over.children].filter(n=>n!==f&&!n.classList.contains('away')).map(rect):seen,above=Math.max(0,...near.filter(r=>r.t<top).map(r=>r.b)),free=Math.max(0,Math.min(130,top-above-12));
   const below=Math.max(0,el.offsetHeight-(top+was)-22),lines=[...el.querySelectorAll('[data-fit]')].map(n=>parseFloat(getComputedStyle(n).fontSize)),cap=Math.max(SOME,Math.min(BIG,...lines));
   f.style.height=was+'px';f.classList.add('large');
   const say=much=>{all.forEach(n=>span(n,short(n.dataset.full,much)));for(const i of f.querySelectorAll('.pg-source i'))i.textContent=much?'; ':' · ';
    if(source)all.every(n=>n.dir==='ltr')?source.dir='ltr':source.removeAttribute('dir')};
   const good=s=>{b.style.fontSize=s+'px';return b.offsetHeight<=was+free+below&&b.scrollWidth<=b.clientWidth+1&&(!source||source.offsetHeight<=2*s*1.15+3)};
   let s=0;
   for(const much of all.length?[0,1,2]:[0]){say(much);for(let x=cap;x>=Math.max(SOME,cap-4)&&!s;x--)if(good(x))s=x;if(s)break}
   for(let x=cap-5;x>=LITTLE&&!s;x--)if(good(x))s=x;
   if(!s)small(d);
   else{const more=b.offsetHeight-was;b.style.insetBlockEnd=-Math.round(Math.max(more-free,Math.min(below,Math.max(0,more)*.55)))+'px'}
  }
  ground=own
 }
 function grow(d,all,boxes,moments){
  const el=d.el,p=d.page;if(el.querySelector('.pg-over-film,.pg-talk'))return;
  const px=n=>parseFloat(getComputedStyle(n).fontSize),parts=[];
  for(const [sel,most] of GROW)for(const n of el.querySelectorAll(sel)){
   const to=sel==='.pg-title'?(el.matches('.pg-lone')?LONE:p.shape==='cover'?COVER:most):most;parts.push({n,from:px(n),to,title:sel==='.pg-title',was:n.style.fontSize})}
  for(const n of all)parts.push({n,from:px(n),to:n.closest('.pg-cover')?72:n.closest('.pg-column')?80:LINE,was:n.style.fontSize});
  el.classList.add('pg-thin');
  const texts=[...el.querySelectorAll('.pg-line')],rows=n=>Math.round(n.offsetHeight/(px(n)*1.32));
  const before=texts.map(rows),slots=[...el.querySelectorAll('.pg-stack .pg-slot,.pg-counted .pg-slot')],high=slots.map(n=>n.offsetHeight);
  const titles=[...el.querySelectorAll('.pg-title')],code=el.querySelector('.pg-code');
  const under=()=>{if(!code)return false;const c=code.getBoundingClientRect();return [...el.querySelectorAll('.pg-line,.pg-quoted,.pg-by,.pg-title,.pg-sub')].some(n=>{if(n.classList.contains('away'))return false;const g=document.createRange();g.selectNodeContents(n);return [...g.getClientRects()].some(r=>Math.min(r.right,c.right)-Math.max(r.left,c.left)>2&&Math.min(r.bottom,c.bottom)-Math.max(r.top,c.top)>4)})};
  const tall=t=>Math.round(t.offsetHeight/(px(t)*1.14)),was=titles.map(tall);
  const bad=()=>titles.some((t,i)=>tall(t)>Math.max(p.shape==='cover'||p.shape==='quote'?3:2,was[i])||t.scrollWidth>t.clientWidth+2)||slots.some((n,i)=>n.offsetHeight<high[i]*.7)||
   moments.some(k=>{paint(d,k);return boxes.some(b=>b.scrollHeight>b.clientHeight+2)||all.some(b=>b.scrollWidth>b.clientWidth+2)||under()||texts.some((n,i)=>!n.classList.contains('away')&&rows(n)>Math.max(n.closest('.pg-column')?6:4,before[i]))});
  const set=t=>{for(const x of parts)x.n.style.fontSize=t&&x.to>x.from?Math.floor(x.from+(x.to-x.from)*t)+'px':x.was};
  set(1);if(!bad())return;
  let lo=0,hi=1;for(let i=0;i<7;i++){const mid=(lo+hi)/2;set(mid);bad()?hi=mid:lo=mid}
  set(lo)
 }
 function code(p,look){
  const L=window.JourneyLinks,Q=window.JourneyQR;if(!L||!Q)return '';
  const goes=Array.isArray(look.goes)?look.goes:[],same=u=>{try{return new URL(u).href}catch{return null}};
  const own=p.qr?goes.find(l=>same(l?.url)&&same(l.url)===same(p.qr)):null,all=L.open(own?[own]:p.qr?[]:goes,1)[0];
  if(!all)return p.qr&&look.edit?`<div class="pg-code pg-code-ask" data-part="qr"><b>${esc(look.say.ask)}</b></div>`:'';
  try{return `<div class="pg-code" data-part="qr" data-href="${esc(all.href)}">${Q.svg(Q.make(all.href))}<b data-aside data-full="${esc(L.name(all,look.lang))}">${esc(L.name(all,look.lang))}</b></div>`}catch{return ''}
 }
 let look0={lang:'he',dir:'rtl',edit:false,goes:null};
 function define(uid,value,given){
  if(given)look0={lang:given.lang==='en'?'en':'he',dir:['rtl','ltr'].includes(given.dir)?given.dir:given.lang==='en'?'ltr':'rtl',edit:!!given.edit,goes:given.goes||null};
  let d=made.get(uid);
  if(!d){
   const el=document.createElement('section'),of=()=>made.get(uid);
   d=T.screen({id:'page-'+uid,uid,isPage:true,extra:true,progress:false,trans:'fade',act:0,title:'',clicks:0,el,html:'',films:[],flow:[],strikes:[],turns:[],
    step(el,k,o){
     const d=of();paint(d,k);window.SpaceFilmBar?.(d,live(d,k),k);
     if(o.prev===k)return;
     for(const f of d.films){
      if(!f.el)continue;
      if(k<f.step||!o.anim&&o.prev===null)rewind(f);
      else if(f.out&&k>=f.out)halt(f);
      else if(o.anim&&(k===f.step||f.waits))play(f)
     }
     d.shape.step?.(d,k,o)
    },
    leave(){const d=of();for(const f of d.films)halt(f);d.shape.leave?.(d);window.SpaceFilmBar?.(d,[],0);clearTimeout(d.hint);d.el.classList.remove('pg-ask')},
    guardNext(el,k){
     const d=of(),f=live(d,k).at(-1);if(!f||k<d.clicks)return false;
     if(f.waits){play(f);return true}
     const m=f.m,left=((m.to||f.el.duration||0)-f.el.currentTime)/(f.el.playbackRate||1);
     if(!running(f)||m.loop||m.mute||left<1.5||performance.now()-(d.asked||-9e9)<3500)return false;
     d.asked=performance.now();el.classList.add('pg-ask');clearTimeout(d.hint);d.hint=setTimeout(()=>el.classList.remove('pg-ask'),3500);return true
    }});
   d.idx=T.all().indexOf(d);el.className='screen pg';el.id='s'+d.id;document.getElementById('screens').append(el);made.set(uid,d)
  }
  const sig=JSON.stringify([value,look0]);
  if(d.sig===sig)return d;
  const p=clean(value),look={...look0};d.sig=sig;d.given=value;
  if(p.lang&&p.lang!==look.lang){look.lang=p.lang;look.dir=p.lang==='en'?'ltr':'rtl'}
  look.say=d.say=SAY[look.lang];d.look=look;
  const shut=waits(p)&&!look.edit;
  p.lines=shut?[]:seen(p).map(moved(p));d.page=p;d.title=p.title;d.clicks=shut?0:steps({...p,talk:p.talk&&{...p.talk,cut:undefined,whole:ranges(p.talk),length:'whole'}});d.theme=p.paper==='night'?'night':'paper';
  d.el.dataset.theme=d.theme;d.el.dataset.shape=p.shape;for(const k of ['size','place'])p[k]?d.el.dataset[k]=p[k]:delete d.el.dataset[k];d.el.lang=look.lang;d.el.dir=look.dir;d.el.setAttribute('aria-label',shut?'':p.title);
  d.shape=shut?{html:()=>''}:shapeOf(p);ground=look.dir;const h={...helpers,say:d.say,look};
  const qr=shut?'':code(p,look);
  d.el.innerHTML=d.shape.html(p,h,d)+qr+(waits(p)&&look.edit?`<div class="pg-unready">${esc(d.say.empty)}</div>`:'')+`<div class="pg-hint" aria-hidden="true">${esc(d.say.again)}</div>`;
  d.el.classList.toggle('pg-coded',!!qr);
  const old=d.films,g=groups(h.items||p);d.films=[];const now=[];
  for(const x of g)for(const {m,i} of x.items){
   const hole=d.el.querySelector(`[data-item="${i}"]`);if(!hole)continue;d.films=old;const f=player(d,m,i);f.step=x.step;f.out=x.out;hole.prepend(f.box);now.push(f)
  }
  d.films=now;for(const f of old)if(!now.includes(f))halt(f);
  for(const n of d.el.querySelectorAll('[data-pic]')){const m=p.lines.find(l=>l.id===n.dataset.pic)?.picture,src=M.at(list(m)[0]?.src,'picture'),i=document.createElement('img');i.alt=words(list(m)[0]?.alt,400);if(src){i.src=src;n.append(i)}else{n.textContent=d.say.picture;n.classList.add('pg-lost')}}
  d.flow=[...d.el.querySelectorAll('[data-flow]')];d.strikes=[...d.el.querySelectorAll('[data-strike]')];
  d.turns=[...new Set(d.flow.map(n=>+n.dataset.out||0))].filter(Boolean).sort((a,b)=>a-b);
  d.shape.mount?.(d,h);fit(d);return d
 }
 function repaint(d,k){for(const n of d.el.querySelectorAll('[data-s]')){const out=+(n.dataset.out||1e9);n.classList.toggle('in',k>=+n.dataset.s&&k<out);n.classList.toggle('out',k>=out)}paint(d,k);window.SpaceFilmBar?.(d,live(d,k),k);d.shape.repaint?.(d,k)}
 if(T)document.fonts.ready.then(()=>made.forEach(fit));
 window.SpacePages={clean,short,steps,source,undrawn,waits,titles,ranges,SHAPES,define,made,fit,paint,repaint,cue,play,halt,step,
  shape(name,fn){draw[name]=fn;for(const d of made.values())if(d.page?.shape===name){d.sig='';define(d.uid,d.given)}},
  arrive(d){if(!d.isPage)return;for(const f of d.films)if(f.el&&f.step===0&&!(f.out&&f.out<=0))play(f);d.shape.step?.(d,0,{anim:true,prev:null,arrive:true})}}
})();
