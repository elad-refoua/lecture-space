
'use strict';
(() => {
 const before={rest:restStage,walk:walkBetween};
 window.restStage=function(){if(!JOURNEY.rest())before.rest()};
 window.JourneyPages.wire();
 window.walkBetween=function(a,b){
  const plans=JOURNEY.plans(),p=plans.get(a.uid),q=plans.get(b.uid);
  if(!p||!q)return before.walk(a,b);
  return p.world!==q.world||p.station!==q.station||p.content!==q.content
 };
 const flip=e=>{if(e.code==='KeyZ'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&S.show&&!$('#dialog').open&&!e.target?.matches?.('textarea,input,select')&&JOURNEY.toggle()){e.preventDefault();e.stopImmediatePropagation()}};
 window.addEventListener('keydown',flip,true);
 const listen=()=>{try{frame.contentWindow.addEventListener('keydown',flip,true)}catch{}};frame.addEventListener('load',listen);listen();
 const button=document.createElement('button');button.id='journeyCloser';button.innerHTML='<span>השקף מקרוב · </span>Z';button.title='השקף על כל המסך, ובחזרה אל תוך העולם (Z)';
 button.onclick=()=>{JOURNEY.toggle();button.blur()};$('#showMap').before(button);
 const wish=new URLSearchParams(location.search).get('at'),first=window.begin;let asked=false;
 window.begin=function(i,...rest){if(!asked&&i===0&&wish&&!S.d.slides.some(a=>a.id===wish)){const n=S.d.slides.findIndex(a=>a.uid===wish);if(n>0)i=n}asked=true;return first(i,...rest)};
 const early=()=>{if(S.d&&S.ready&&document.readyState==='complete'){if(S.d.spatial&&motionOK()&&JOURNEY.init())JOURNEY.warm()}else setTimeout(early,150)};
 setTimeout(early,150)
})();
(() => {
 const before={step:window.step,command:window.command};
 const mine=()=>{try{return S.show&&!S.busy&&JOURNEY.mode==='rest'&&$('#black').hidden&&!$('#dialog').open&&JOURNEY.stop(current()).plan.content==='world'?JOURNEY.stop(current()).object?.raw.act:null}catch{return null}};
 window.step=function(dir){
  if(dir>0&&S.show&&JOURNEY.behind){toast('עוד רגע, המקום מתעורר');return}
  const a=mine(),r=a?.turn?a.turn(dir):false;if(r==='next')return before.step(1);if(!r)return before.step(dir)};
 window.command=function(key,code){
  if((key===' '||key==='enter')&&mine()?.take?.()){before.step(1);return true}
  const a=/^[1-9]$/.test(key)?mine():null;
  if(a?.choose&&a.choose(+key)){if(a.asking)before.step(1);return true}
  return before.command(key,code)
 }
})();
(() => {
 const asked=new URLSearchParams(location.search).get('free');window.JourneyFreeWanted=()=>asked!==null?asked==='1':typeof S!=='undefined'&&S.d?.journey?.free===true;
 const load=()=>{
  if(!window.JourneyBoards){setTimeout(load,60);return}
  if(!JourneyFreeWanted()&&!(typeof S!=='undefined'&&window.JourneyBoards?.on()&&S.d?.slides.some(a=>JourneyBoards.film(a)&&!a.hidden))){setTimeout(load,S?.d?900:40);return}
  document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'engine/free/free.css'}));
  for(const f of ['grounds','ground','there','list','beside','films','tour','route'])document.head.append(Object.assign(document.createElement('script'),{src:'engine/free/'+f+'.js',async:false}))
 };
 load()
})();
document.head.append(Object.assign(document.createElement('script'),{src:'engine/ending.js',async:false}));

