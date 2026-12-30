
(() => {
 'use strict';
 if(window.__journeyVoice||!window.TALK||window===window.parent)return;
 window.__journeyVoice=true;
 const T=window.TALK,K=window.K,home=location.protocol==='file:'?'*':location.origin;
 const post=(type,data)=>parent.postMessage({journey:1,type,...data},home);
 const defs=new Map();
 const one=(el,s)=>el.querySelector(s)?.textContent.trim()||'',all=(el,s)=>[...el.querySelectorAll(s)].map(x=>x.textContent.trim());
 const own=(el,s)=>{const n=el.querySelector(s);return n?[...n.childNodes].map(x=>x.textContent).join(' ').replace(/\s+/g,' ').trim():''};
 const words={
  '08':el=>({title:one(el,'.title'),he:one(el,'.wlabel'),langs:[...el.querySelectorAll('.lb08')].map(b=>({code:b.dataset.code,he:one(b,'.lh08'),own:one(b,'.lo08')})),
   same:one(el,'.same08'),few:one(el,'.few08'),arabic:one(el,'.ll08'),hers:all(el,'.fr08.her .tg8'),his:all(el,'.fr08.him .tg8'),live:one(el,'.pt08'),lines:all(el,'.tx08 .ln08'),
   alone:one(el,'.ovr08'),google:one(el,'.und08'),chips:one(el,'.chips08'),cite:all(el,'.cite .ln')}),
  '10s':el=>({title:one(el,'.title'),stations:all(el,'.sn10'),sheet:one(el,'.shl10'),taken:one(el,'.cap10'),tool:one(el,'.wn10'),sentAs:one(el,'.wm10'),
   style:one(el,'.style .wl10'),lyrics:own(el,'.lyr .wl10'),styleText:window.SONG?.style_as_sent||'',rows:[...el.querySelectorAll('.sr10')].map(r=>[one(r,'.sl10'),one(r,'.sh10')]),make:one(el,'.btn10'),
   song:one(el,'.sgt10'),third:one(el,'.hdA10'),you:one(el,'.hdB10'),verse:one(el,'.is10'),hint:one(el,'.kshint'),A:[...el.querySelectorAll('.ln10.pa')].map(r=>[one(r,'.lt10'),one(r,'.lat10')]),
   B:[...el.querySelectorAll('.ln10.pb')].map(r=>[one(r,'.lt10'),one(r,'.lat10')]),upload:one(el,'.rm-track b'),cite:all(el,'.cite .ln')}),
  '09':el=>({title:one(el,'.title'),incoming:one(el,'.s-in'),on:one(el,'.s-on'),who:one(el,'.nm09'),no:one(el,'.kb09.no span'),yes:one(el,'.kb09.yes span'),never:one(el,'.nv09'),
   outlet:one(el,'.ncB-out'),date:one(el,'.ncB-date'),head:one(el,'.ncB-head'),claim:one(el,'.fb09'),secret:one(el,'.rw09.a span'),call:one(el,'.rw09.b span'),teach:one(el,'.tt09'),cite:all(el,'.cite .ln')}),
  '11':el=>({title:one(el,'.title'),who:one(el,'.who11'),sent:one(el,'.sent11'),gloss:one(el,'.gloss11'),three:all(el,'.th11 span'),folder:one(el,'.fdl11'),dot:one(el,'.leg11'),more:one(el,'.pre11'),
   count:K.text('D_FABLE52_SUBAGENTS'),agents:one(el,'.n11a .lbl11'),roles:all(el,'.words11 span'),n:K.value('D_FABLE52_SUBAGENTS'),days:K.value('D_FABLE52_DAYS'),daysLabel:one(el,'.n11b .lbl11'),
   on:one(el,'.on11'),chips:all(el,'.chips11 span'),proto:one(el,'.proto11'),cite:all(el,'.cite .ln')})
 };
 const readers=window.JourneyReaders=window.JourneyReaders||{},built=new Set(Object.keys(words));let loading=0;
 const read=d=>{const f=words[d.id]||readers[d.id];return f?f(d.el,{one,all,own,K,T}):{}};
 function bring(src){
  if(!/^(worlds|objects|engine|figures)\/[\w\/.-]+\.js$/.test(src)||src.includes('..')||bring[src])return;bring[src]=1;loading++;
  const s=document.createElement('script');s.src='../'+src;s.onload=s.onerror=e=>{loading--;if(e.type==='error')console.warn('journey: missing '+src);if(!loading)does.hello()};document.head.append(s)
 }
 const custom=()=>Object.keys(window.RoomItem?.mediaSlots||{});
 function tell(d,k,o){
  steps.set(d.id,k);if(loading&&!built.has(d.id))return;
  try{post('step',{id:d.id,uid:window.RoomItem?.uid,k,anim:!!o.anim,prev:o.prev??null,finish:!o.anim&&o.prev===k,custom:custom(),words:read(d)})}
  catch(e){console.warn('journey: slide '+d.id+': '+e.message)}
 }
 function listenTo(ids){
  for(const d of T.all())if(ids.includes(d.id)&&!defs.has(d.id)){
   defs.set(d.id,d);const was=d.step;
   d.step=function(el,k,o){const r=was?.apply(this,arguments);tell(d,k,o||{});return r}
  }
 }
 const steps=new Map(),now=()=>{for(const d of defs.values())if(d.el.classList.contains('active'))return {d,k:steps.get(d.id)??0};return null};
 listenTo([...built]);{const s=T.state();steps.set(s.id,s.k)}
 const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let last='',sent=0,sounding=[];
 function listen(t){
  requestAnimationFrame(listen);
  const a=now();if(!a){if(last){last='';post('voice',{clip:null,playing:false})}return}
  const live=[...a.d.el.querySelectorAll('audio')].filter(x=>!x.paused&&!x.ended);
  if(live.length)sounding=live;
  const x=live[0],song=a.d.id==='10s'?K.song.st(a.d.el):null,ring=a.d.id==='09'&&K.sfx.ringing(),hint=!!a.d.el.querySelector('.kshint.on');
  const mark=[a.d.id,x?.dataset.clip||(x?'song':''),ring,hint,song?.done,song?.failed].join();
  if(mark===last&&(!x||t-sent<45))return;
  last=mark;sent=t;
  post('voice',{id:a.d.id,clip:x?x.dataset.clip||'song':null,playing:!!x,t:x?x.currentTime:0,dur:x?.duration||0,custom:!!x&&/^(data|blob):|^\.\.\/media\//.test(x.getAttribute('src')||''),ring,hint,done:!!song?.done&&!song.out,failed:!!song?.failed})
 }
 requestAnimationFrame(listen);
 function language(code){
  const a=now();if(a?.d.id!=='08'||a.k>2||code!=='he'&&a.k<1)return;
  const el=a.d.el,b=code==='he'?el.querySelector('.air-he'):el.querySelector(`.lb08[data-code="${code}"]`);
  if(b){b.click();return}
  const x=el.querySelector('audio[data-clip="voice_'+code+'"]');
  if(x){for(const y of el.querySelectorAll('audio'))y.pause();x.currentTime=0;x.play().catch(()=>{})}
 }
 const does={
  hello(){const a=now();if(a)tell(a.d,a.k,{anim:false,prev:null})},
  want(m){
   const s=T.state(),fresh=(m.ids||[]).filter(id=>!defs.has(id));for(const src of m.src||[])bring(src);
   listenTo(fresh);if(fresh.includes(s.id)){steps.set(s.id,s.k);does.hello()}
  },
  language:m=>language(m.code),
  begin(){const a=now();if(a?.d.id==='08'&&a.k===0&&!quiet()&&![...a.d.el.querySelectorAll('audio')].some(x=>!x.paused))language('he')},
  answer(){const a=now();if(a?.d.id!=='09'||a.k)return;a.d.el.querySelector('.kb09.yes')?.click();if(T.state().k===0&&T.state().id==='09')T.next()},
  resume(){
   const a=now();if(!a||quiet())return;
   if(a.d.id==='09'&&a.k===0){if(!K.sfx.ringing())K.sfx.ring({anim:true});return}
   for(const x of held)if(a.d.el.contains(x)&&x.paused&&!x.ended)x.play().catch(()=>{});held=[]
  }
 };
 let held=[];
 addEventListener('message',e=>{
  if(e.source!==parent||(home!=='*'&&e.origin!==home))return;
  const m=e.data;if(!m)return;
  if(m.studio===1&&m.type==='hold'){const a=now();held=a?sounding.filter(x=>a.d.el.contains(x)&&x.paused&&!x.ended&&x.currentTime>0):[];sounding=[]}
  else if(m.studio===1&&(m.type==='pause'||m.type==='show'))held=[];
  else if(m.journey===1&&does[m.type])does[m.type](m)
 });
 let walk=-1;
 document.addEventListener('keydown',e=>{
  const a=now();if(a?.d.id!=='08'||a.k<1||a.k>2||e.ctrlKey||e.metaKey||e.altKey)return;
  const row=[...a.d.el.querySelectorAll('.lb08')],cur=row.findIndex(b=>b.classList.contains('cur'));
  if(cur>=0)walk=cur;
  const n=e.key==='0'?9:e.code==='KeyL'?(walk+1)%row.length:-1;
  if(n<0||!row[n])return;walk=n;e.preventDefault();row[n].click()
 });
 does.hello()
})();
