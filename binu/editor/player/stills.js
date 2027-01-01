
window.JourneyStills=(() => {
 'use strict';
 const hash=t=>{let a=2166136261,b=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)};
 const plan=s=>{try{return window.JOURNEY.plans().get(s.uid)}catch{return null}},here=()=>typeof S!=='undefined'&&S.d;
 const place=s=>{const p=plan(s);return p?hash(JSON.stringify([p.world,p.station,p.object,p.content,p.shot,p.sheet,p.view,p.hour,(p.walkers||[]).map(w=>[w.cast,w.at,w.yaw]),S.d.journey?.worlds?.[p.world]||0])):''};
 const look=s=>{const {notes,uid,intro,...x}=s;return hash(JSON.stringify(x)+place(s))};
 const given=window.JOURNEY_STILLS,ahead=new Set();let list=given||null,root='',ready=Promise.resolve();
 function of(uid){
  const x=list?.[uid];if(!x?.src||!here())return null;const i=S.d.slides.findIndex(s=>s.uid===uid),s=S.d.slides[i];if(!given&&(!s||x.place!==place(s)))return null;
  for(const n of S.d.slides.slice(Math.max(0,i),i+4)){const y=list[n.uid];if(y?.src&&!ahead.has(y.src)){ahead.add(y.src);const q=new Image();q.decoding='async';q.src=root+y.src}}
  return {src:root+x.src,m:x.m}
 }
 if(!given){
  const ask=new URLSearchParams(location.search),talk=ask.get('deck');
  if(ask.get('space')==='1'&&talk)window.JourneyDeck=null;
  if(talk&&/^http/.test(location.protocol))ready=Promise.reject().then(r=>r.ok?r.json():null).then(x=>{list=x?.stops||null},()=>{});
  window.JourneyFirst=new Promise(done=>{
   const t=performance.now();let known=false;ready.then(()=>{known=true});
   const see=()=>{const e=document.querySelector('#journeyStill'),a=here()&&S.d.slides[S.i];
    if(e&&!e.hidden&&e.complete&&document.body.classList.contains('arrived')||known&&a&&!of(a.uid)||performance.now()-t>12000)done();else setTimeout(see,40)};
   see()
  })
 }
 return {of,get ready(){return ready},place,look,get list(){return list}}
})();
