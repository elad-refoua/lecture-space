
(function () {
  'use strict';
  const T=window.TALK, K=window.K, embedded=window!==window.parent;
  const ids=new Map(T.all().map(s=>[s.id,s]));
  const own=(o,k)=>o && Object.prototype.hasOwnProperty.call(o,k) && typeof o[k]==='string';
  const target=location.protocol==='file:'?'*':location.origin;
  const send=(type,payload)=>{if(embedded) parent.postMessage(Object.assign({studio:1,type},payload),target)};
  const at=(a,i)=>a[Math.min(i,a.length-1)]||'';
  const range=d=>Array.from({length:d.clicks+1},(_,i)=>i);
  const labels=[
    ['.ttl','כותרת הפתיחה','title'],['.tname','שם המרצה','author'],['.tplace','תאריך ומקום','event'],
    ['.reg','שורת משנה','sub'],['.qcap','כיתוב הקוד','qr'],['.set12','הקדמה לסיפור','intro'],
    ['.pinch12','משפט הסיום','prompt'],['.back12','חזרה לסיפור','return'],
    ['.title,h1,h2','כותרת','title'],['.eyebrow','כותרת פרק','eyebrow'],
    ['h3,h4,.sub,.subtitle','כותרת משנה','sub'],['strong,b','הדגשה','bold']
  ];
  const exclude=['button','a','svg','audio','video','script','style','textarea','select','[data-q]','[data-fact]',
    '[data-cite]','[data-prelim]','[data-story]','.cite','.fiction','.tr01r','.kfilm','.sims-play',
    '.qaddr','.rc-cap','.ncB-date','[class^="sp-"]','.kfhint','[data-num]','.y1','.y2'].join(',');
  const fields=new Map(), refs=new WeakMap(), originalStory=K.STORY.slice();
  for(const d of ids.values()){
    const entries=[], count=new Map(), root=d.el;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      const parent=node.parentElement, raw=node.data, value=raw.trim();
      if((!/[A-Za-z\u05d0-\u05ea]/.test(value)&&!parent.closest('.tplace'))||parent.closest(exclude)||value.length>640)continue;
      if(parent.closest('[data-fixed]')&&!parent.closest('.tplace,.tname,.ttl,.reg,.title'))continue;
      const [,label,base]=labels.find(([sel])=>parent.closest(sel))||['','טקסט','text'];
      const n=(count.get(base)||0)+1, key=base+(n>1?n:'');
      count.set(base,n);
      const k=Number(parent.closest('[data-s]')?.dataset.s||0);
      const entry={node,raw,field:{key,label:label+(n>1?' '+n:''),value,k}};
      entries.push(entry); if(!refs.has(parent))refs.set(parent,entry);
    }
    if(d.id==='12') originalStory.forEach((value,i)=>entries.push({story:i,field:{key:'story'+i,label:'יעל · משפט '+(i+1),value,k:i+1}}));
    if(d.id==='25'&&d.el.querySelector('.y25')) entries.push({story:0,field:{key:'story0',label:'יעל · משפט חוזר',value:originalStory[0],k:3}});
    fields.set(d.id,entries);
  }
  if(!embedded&&new URLSearchParams(location.search).has('collect')) window.studioCatalog=()=>Array.from(ids.values(),d=>{
    const notes=T.studioNotes(d);
    return {id:d.id,title:d.title,act:T.studioActs()[d.act||0],steps:d.clicks,time:d.time||'',skip:!!d.skip,extra:!!d.extra,
      fields:fields.get(d.id).map(e=>e.field),notes:range(d).map(i=>at(notes.steps,i)),aside:notes.aside};
  });
  if(!embedded)return;
  let active=null, changed=[];
  const podRoot=ids.get('01r').el, podAudio=podRoot.querySelector('audio');
  const recording=podAudio.getAttribute('src');
  const podDefaults={title:'שיחה להאזנה',text3:'מה שמעתם בשיחה?',bold:'המילים',text4:'איזה משפט נשאר איתכם?',
    bold2:'הקול',text5:'מה שמעתם בטון הדיבור?',bold3:'השיחה',text6:'מה הייתם רוצים לשאול את הדוברים?'};
  const podNotes=['','',''];
  function localAudio(url){
    if(typeof url!=='string'||!url)return '';
    if(/^data:(?:audio\/[\w.+-]+|application\/octet-stream|video\/(?:mp4|webm));(?:[^,]*;)?base64,/i.test(url))return url;
    try{
      const u=new URL(url,location.href);
      if(u.protocol==='file:'&&!u.hostname&&location.protocol==='file:')return u.href;
      if(u.protocol==='blob:'&&u.origin===location.origin)return u.href;
      if(u.origin===location.origin&&/^https?:$/.test(u.protocol))return u.href;
    }catch(e){}
    return '';
  }
  function syncPodcast(p){
    const el=podRoot;
    if(!p&&!el._studioPodcast)return;
    const src=p?window.SpaceMedia.at(p.url,'podcast')||localAudio(p.url):recording;
    if(podAudio.getAttribute('src')!==src){
      podAudio.pause();
      if(src)podAudio.setAttribute('src',src);
      else podAudio.removeAttribute('src');
      podAudio.load();
    }
    el.querySelectorAll('.cite').forEach(x=>x.style.display=p?'none':'');
    el.querySelectorAll('.tr01r .p,.tr01r .c').forEach(x=>x.textContent='');
    if(el._p01r)el._p01r.key='';
    el._studioPodcast=null;
    if(!p)return;
    const cues=(Array.isArray(p.cues)?p.cues:[]).filter(c=>Array.isArray(c)&&Number.isFinite(c[0])&&Number.isFinite(c[1])&&c[0]>=0&&c[1]>c[0]&&typeof c[2]==='string')
        .map(c=>({a:c[0],b:c[1],he:c[2]})).sort((a,b)=>a.a-b.a);
    const data=el._studioPodcast={cues,bars:[],dur:0,given:p.env};
    function resize(dur){
      data.dur=dur>0&&Number.isFinite(dur)?dur:(cues[cues.length-1]?.b||1);
      const occupancy=new Array(96).fill(0);
      for(const c of cues){
        const a=96*c.a/data.dur,b=96*c.b/data.dur;
        for(let j=Math.floor(a);j<Math.min(96,b);j++)occupancy[j]+=Math.max(0,Math.min(j+1,b)-Math.max(j,a));
      }
      data.bars=occupancy.map(n=>12+Math.min(1,n)*74);
    }
    resize(p.duration);
    if(!p.duration&&src){
      const metadata=()=>{if(el._studioPodcast===data)resize(podAudio.duration)};
      if(podAudio.readyState)metadata();else podAudio.addEventListener('loadedmetadata',metadata,{once:true});
    }
  }
  function restore(){
    for(const entry of changed){
      if(entry.node)entry.node.data=entry.raw;
      else K.STORY[entry.story]=originalStory[entry.story];
    }
    changed=[];
  }
  function apply(d,changes){
    for(const entry of fields.get(d.id)){
      const {node,raw,story,field}=entry;
      if(!own(changes,field.key))continue;
      const value=changes[field.key];
      if(value===field.value)continue;
      if(node)node.data=raw.slice(0,raw.indexOf(field.value))+value+raw.slice(raw.indexOf(field.value)+field.value.length);
      else K.STORY[story]=value;
      changed.push(entry);
    }
  }
  const entrances=new Set(['03','11p','11c','18','21','25c','25f','26d']);
  const heldFx={later(){},type(el){el.textContent=''}};
  let pendingEntry=null;
  function firstBuild(d,hold,animate){
    const reset=animate&&['03','18','21','25c','25f'].includes(d.id);
    if(reset)d.el.classList.add('jump');
    d.step(d.el,0,{anim:animate,prev:null,variant:T.variant,fx:hold?heldFx:T.fx});
    if(reset){void d.el.offsetWidth;d.el.classList.remove('jump');}
    if(!hold)return;
    if(d.el._c4?.raf)cancelAnimationFrame(d.el._c4.raf);
    if(d.id==='26d')for(const w of d.el.querySelectorAll('.hold26d .word'))w.style.animationPlayState='paused';
  }
  function settle(m){
    const d=pendingEntry;
    pendingEntry=null;
    if(landing&&landing.id===active.id&&landing.el.classList.contains('active')&&T.state().k===0)window.SpacePages.arrive(landing);
    landing=null;
    if(d&&d.id===active.id&&d.el.classList.contains('active')&&T.state().k===0){
      firstBuild(d,false,!m.skip&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    window.RoomRuntime.settled(active);
  }
  function stop(){
    pendingEntry=landing=null;
    T.studioStop();
    document.querySelectorAll('video,audio').forEach(el=>el.pause());
    speed.hidden=true;
  }
  const outside=d=>d.isPage?'page':d.id;let landing=null;
  function companion(el,c){
    el.querySelector('.space-companion')?.remove();if(!c)return;
    const box=document.createElement('div'),name=document.createElement('b');box.className='space-companion';box.dataset.href=c.href;
    box.innerHTML=window.JourneyQR.svg(window.JourneyQR.make(c.href));name.textContent=c.name;box.append(name);el.append(box);
  }
  function pageOf(m){
    const d=window.SpacePages.define(m.uid,m.page,m.look);
    if(!ids.has(d.id)){ids.set(d.id,d);fields.set(d.id,[])}
    m.id=d.id;return d;
  }
  function show(m){
    const d=m.id==='page'?pageOf(m):ids.get(m.id);landing=null;document.documentElement.classList.toggle('space-other-event',!!m.otherEvent);if(d&&d.id==='28')companion(d.el,m.companion);
    if(!d)return;
    window.RoomRuntime.prepare(d,m);
    const k=Math.min(d.clicks,Math.max(0,Math.floor(Number(m.k)||0)));
    T.studioClose();
    if(active&&(m.uid!==active.uid||m.id!==active.id))stop();
    restore();
    syncPodcast(d.id==='01r'?m.podcast:null);
    if(d.id==='01r'&&m.podcast){
      m.fields={...podDefaults,...m.fields};
      m.notes={...podNotes,...m.notes};
    }
    active=m; apply(d,m.fields);
    if(m.id==='01'&&!m.editing&&d.el.classList.contains('active')){
      d.el.classList.remove('active');
      void d.el.offsetWidth;
      d.el.classList.add('active');
    }
    pendingEntry=null;
    T.go(m.id,k,false);
    if(d.isPage&&m.arrive){if(m.travelling)landing=d;else window.SpacePages.arrive(d)}
    if(k===0&&m.forward===true&&!m.editing&&!m.sampling&&entrances.has(m.id)&&
       !matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(m.travelling)pendingEntry=d;
      firstBuild(d,!!m.travelling,true);
    }
  }
  window.studio={
    notes(d,n){
      if(!active||active.id!==d.id||!active.notes)return n;
      return {steps:range(d).map(i=>own(active.notes,i)?active.notes[i]:at(n.steps,i)),aside:active.id==='01r'&&active.podcast?[]:n.aside};
    },
    paint(d,k,n){
      if(!active)return;
      window.RoomRuntime.paint(d,k,active);
      if(d.id!==active.id&&changed.length)restore();
      if(d.id===active.id&&!changed.length)apply(d,active.fields);
      if(!video||video.paused||!d.el.contains(video))speed.hidden=true;
      send('state',{id:outside(d),uid:active.uid,k,steps:d.clicks,note:at(n.steps,k),aside:n.aside});
    },
    edge(d,dir){
      if(!active||d.id!==active.id)return false;
      send('edge',{id:outside(d),uid:active.uid,dir});return true;
    },
    fieldAt(x,y){
      for(let p=document.elementFromPoint(x,y);p&&p!==document.body;p=p.parentElement){
        const key=p.dataset?.part||refs.get(p)?.field.key||(active?.id==='12'&&p.matches('.y1')?'story0':active?.id==='12'&&p.matches('.y2')?'story1':null);
        if(key){const r=p.getBoundingClientRect();return {key,rect:[r.left,r.top,r.right,r.bottom]}}
      }
      return null
    }
  };
  addEventListener('message',e=>{
    if(e.source!==window.parent || (target==='*'?e.origin!=='null':e.origin!==target))return;
    const m=e.data;
    if(!m||m.studio!==1)return;
    if(m.type==='show')show(m);
    else if(m.type==='settled'&&active&&active.uid===m.uid)settle(m);
    else if(m.type==='hold'){
      document.querySelectorAll('audio,video').forEach(el=>{if(!el.paused)el.pause()});
      speed.hidden=true;
    }
    else if(m.type==='pause')stop();
    else if(m.type==='page'&&active&&active.uid===m.uid){
      const d=window.SpacePages.define(m.uid,m.page);if(ids.get(d.id)!==d)return;
      const k=Math.min(d.clicks,T.state().k);if(k!==T.state().k)T.go(d.id,k,false);
      else{d.el.classList.add('jump');window.SpacePages.repaint(d,k);void d.el.offsetWidth;requestAnimationFrame(()=>d.el.classList.remove('jump'))}
      send('state',{id:'page',uid:active.uid,k,steps:d.clicks,note:at(window.studio.notes(d,{steps:[],aside:[]}).steps,k),aside:[]});
    }
    else if(m.type==='step'&&active&&(m.dir===1||m.dir===-1))m.dir===1?T.next():T.prev();
    else if(m.type==='keyboard'&&typeof m.key==='string')document.dispatchEvent(new KeyboardEvent('keydown',{key:m.key,code:m.code||'',bubbles:true,cancelable:true}));
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.target===speed&&e.key!=='Escape'){e.stopImmediatePropagation();return;}
    let key=e.key.toLowerCase();
    if(e.repeat&&['arrowleft','arrowright','arrowup','arrowdown','pagedown','pageup',' ','enter','backspace'].includes(key)
       &&!e.target?.closest?.('input,textarea,select,video,audio,[contenteditable="true"]')){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(/^Key[PFMG]$/.test(e.code))key=e.code.slice(3).toLowerCase();
    if(key==='escape'&&document.querySelector('#overlay.on,#map.on,#notes.on,#black.on'))return;
    if(!['escape','p','f','m','g','home','end'].includes(key))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)send('key',{key});
  },true);
  document.addEventListener('dblclick',e=>{
    if(!active||!active.editing||T.state().id!==active.id)return;
    for(let p=e.target;p&&p!==document.body;p=p.parentElement){
      const entry=refs.get(p);
      let key=entry?.field.key;
      if(!key&&(active.id==='12'||active.id==='25'))key=p.matches('.y1')?'story0':p.matches('.y2')&&active.id==='12'?'story1':null;
      if(key){send('field',{uid:active.uid,id:active.id,k:T.state().k,key});break;}
    }
  },true);
  const speed=document.createElement('select');
  speed.id='studio-speed'; speed.hidden=true;speed.dir='ltr';
  speed.title='מהירות הסרטון';speed.setAttribute('aria-label',speed.title);
  speed.style.cssText='position:fixed;inset:auto 3% 11% auto;z-index:9999;border:1px solid #ffffff6a;border-radius:16px;background:#082431d9;color:white;padding:5px 8px;font:600 clamp(12px,1.2vw,19px) system-ui;cursor:pointer;color-scheme:dark';
  for(const x of [1,1.5,2])speed.add(new Option(x+'×',String(x)));
  document.body.appendChild(speed);
  let video=null;
  for(const name of ['pointerup','click','touchstart','touchend'])speed.addEventListener(name,e=>e.stopPropagation());
  speed.addEventListener('change',()=>{if(video)video.playbackRate=Number(speed.value);speed.blur()});
  document.addEventListener('playing',e=>{
    if(e.target.matches?.('.pvv'))return;
    if(!(e.target instanceof HTMLVideoElement)||e.target.closest('.pg')||!active||!ids.get(T.state().id).el.contains(e.target))return;
    video=e.target;video.playbackRate=Number(speed.value);speed.hidden=false;
  },true);
  document.addEventListener('ended',e=>{if(video===e.target)speed.hidden=true},true);
  let lastMove=0;
  document.addEventListener('pointermove',()=>{
    if(performance.now()-lastMove<350)return;
    lastMove=performance.now();send('pointer');
  },{passive:true});
  const cover=ids.get('01')?.el.querySelectorAll('img')||[];
  Promise.allSettled([document.fonts.ready,...Array.from(cover,img=>img.decode())]).then(()=>{
    let sent=false;
    const ready=()=>{if(!sent){sent=true;send('ready')}};
    if(!innerWidth||!innerHeight)return ready();
    const timer=setTimeout(ready,1500);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timer);ready()}))
  });
})();
