
window.JourneyNear=(() => {
 'use strict';
 const phone=document.documentElement.classList.contains('phone'),ahead=phone?2:6,here=new Set();let REG=null,load=null,opened,holding=0,busy=false;
 const first=new Promise(done=>{opened=done}),sleep=ms=>new Promise(done=>setTimeout(done,ms)),deck=()=>typeof S!=='undefined'&&S.d;
 const until=async test=>{while(!test())await sleep(30)};
 const bring=async files=>{await Promise.all([...new Set(files)].map(f=>load(f).then(ok=>{if(ok)here.add(f)})))};
 const world=id=>REG.worlds[id]?.src||[];
 const need=a=>{const all=window.JOURNEY?.plans(),p=a&&all?.get(a.uid);return p?[...world(p.world),...[...all.values()].filter(q=>q.world===p.world&&q.object).flatMap(q=>REG.objects[q.object]?.src||[])]:[]};
 const ready=a=>!!REG&&need(a).every(f=>here.has(f)),whole=()=>[...Object.values(REG.worlds),...Object.values(REG.objects)].flatMap(x=>x.src);
 async function base(reg,loader){
  REG=reg;load=loader;await until(()=>deck()&&window.JOURNEY);
  await bring(['engine/free/board.js','engine/objects/voice-levels.js','engine/objects/words.js','engine/objects/acts.js','engine/activities.js',...world(REG.hub),...need(S.d.slides[0]),...need(S.d.slides[1]),...Object.values(REG.figures).flatMap(x=>x.src)]);opened();setInterval(tend,900)
 }
 async function tend(){
  if(busy||holding||!S.show||S.busy||document.hidden)return;
  const l=S.d.slides;try{for(const a of l.slice(S.i,S.i+3))document.querySelector('#slide').contentWindow.NEARBY.near(a.id)}catch{}
  const next=l.slice(S.i,phone?S.i+1+ahead:l.length).concat(phone?[]:l.slice(0,S.i)).find(a=>!ready(a));if(!next)return;
  busy=true;await bring(need(next));busy=false;try{JOURNEY.warm()}catch{}
 }
 async function hold(what){holding++;try{await what()}finally{holding--}}
 return {ahead,first,base,ready,must(id){if(!REG||!world(id).every(f=>here.has(f)))throw Error('the world '+id+' is not here yet')},get started(){return !!REG},
  wait:a=>hold(()=>bring(need(a))),all:()=>hold(()=>bring(whole())),get whole(){return !!REG&&whole().every(f=>here.has(f))},get waiting(){return holding>0},get count(){return [here.size,REG?new Set(whole()).size:0]}}
})();
