
'use strict';
(() => {
 const WEB=JSON.parse(document.getElementById('web').textContent),at=id=>document.getElementById(id),root=document.documentElement,none=()=>{};
 const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820;root.classList.toggle('phone',phone);
 const card=at('webCard'),go=at('webGo'),again=at('webAgain'),say=t=>{at('webSay').textContent=t};
 Object.assign(window,{drawList:none,drawInspector:none,drawAppearance:none,updateTrail:none,tab:none,updatePresenter:none,togglePresenter:none,closePresenter:none,stopSampling:none,flush:async()=>true});
 const able=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}})();
 if(!able){
  say('ההרצאה הזאת בנויה כמרחב תלת־ממדי, והדפדפן או המכשיר הזה לא יכולים להציג אותו. במחשב אחר, או בדפדפן מעודכן, היא תיפתח. אלה התחנות שלה:');
  at('webStops').replaceChildren(...WEB.stops.map(t=>Object.assign(document.createElement('li'),{textContent:t})));at('webStops').hidden=false;return
 }
 say('הולכים בין המקומות ורואים את ההרצאה, תחנה אחרי תחנה.');
 at('webHow').textContent=phone?'כדאי להפעיל קול. מתקדמים בכפתור ״הלאה״.':'כדאי להפעיל קול. מתקדמים בכפתור ״הלאה״, בחץ שמאלה או ברווח.';go.hidden=false;
 let loading=null,wanted=false,from=0,step0=0,open=false;
 const script=src=>new Promise((done,fail)=>{let n=0;const one=()=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=done;s.onerror=()=>{s.remove();++n<4?setTimeout(one,800*n):fail(Error(src))};document.head.append(s)};one()});
 function bring(){
  return loading||=(async()=>{
   for(const href of WEB.styles)document.head.insertBefore(Object.assign(document.createElement('link'),{rel:'stylesheet',href}),document.querySelector('link[href="web/page.css"]'));
   for(const src of WEB.scripts)document.head.append(Object.assign(document.createElement('link'),{rel:'preload',as:'script',href:src}));
   for(const src of WEB.scripts)await script(src);
   S.d=normalize(window.PORTABLE);if(phone&&S.d.journey)Object.assign(S.d.journey,{walkers:false,heads:false});S.i=S.k=0;selectSlide(0);soon();return true
  })().catch(e=>{say('משהו לא נטען. כדאי לבדוק את החיבור ולפתוח את הדף שוב.');go.disabled=false;go.textContent='לפתוח שוב';go.onclick=()=>location.reload();console.error('the page did not load: '+e.message);return false})
 }
 const soon=()=>{if(phone)return;const go=()=>{if(!S.show&&JourneyNear.started&&JourneyNear.ready(S.d.slides[0])&&motionOK())try{JOURNEY.first(S.d.slides[0])}catch{}else if(!S.show)setTimeout(go,200)};setTimeout(go,400)};
 async function enter(){
  if(wanted)return;wanted=true;go.disabled=true;go.textContent='נכנסים…';again.hidden=true;if(!await bring())return;const t0=performance.now();
  if(window.JourneyStills?.of(S.d.slides[from]?.uid)){while(!S.ready&&performance.now()-t0<20000)await new Promise(done=>setTimeout(done,30));ready();begin_();return}
  const wait=()=>{
   say('המקומות נבנים. זה לוקח כמה שניות.');
   let up=false;try{up=S.d&&S.ready&&document.readyState==='complete'&&JOURNEY.init()}catch{}
   if(!up&&performance.now()-t0>120000){say('הדפדפן הזה לא מצליח להציג את המרחב. במחשב אחר, או בדפדפן מעודכן, הוא ייפתח.');go.hidden=true;return}
   if(!up)return setTimeout(wait,120);
   if(!wait.warm){wait.warm=performance.now();if(motionOK()&&!JOURNEY.gpu.cpu)JOURNEY.warm()}
   if(motionOK()&&!JOURNEY.gpu.cpu&&JOURNEY.waiting>=Math.min(JourneyNear.ahead,S.d.slides.length)&&performance.now()-wait.warm<20000)return setTimeout(wait,120);
   ready();begin_()
  };wait()
 }
 function begin_(){card.hidden=true;at('webBar').hidden=false;open=true;wanted=false;begin(from,false);if(step0)setTimeout(()=>{if(S.busy)finishMovie(true);selectSlide(S.i,step0)},0);paint()}
 let laid=false;
 function ready(){
  if(laid)return;laid=true;
  const select=window.selectSlide;let turn=0;
  window.selectSlide=(i,...more)=>{const a=S.d.slides[Math.max(0,Math.min(i,S.d.slides.length-1))],n=++turn;if(!a||JourneyNear.ready(a)||window.JourneyStills?.of(a.uid))return select(i,...more);toast('רגע, המקום הבא נטען');JourneyNear.wait(a).then(()=>{if(n===turn){at('toast').hidden=true;select(i,...more)}})};
  const step=window.step;window.step=dir=>{
   if(JourneyNear.waiting)return;const a=asking();if(!a)return step(dir);
   if(dir>0){a.take?.();return step(1)}
   if(S.k>0)selectSlide(S.i,S.k-1,false);else edge(-1)
  };
  const command=window.command;window.command=(key,code)=>{
   if((key==='t'||key==='א'||code==='KeyT'||key==='g')&&S.show&&!JourneyNear.whole){toast('רגע, שאר המקומות נטענים');JourneyNear.all().then(()=>{at('toast').hidden=true;window.command(key,code)});return true}
   return command(key,code)
  };
  const leave=window.leave;window.leave=()=>{if(!S.show)return;from=S.i;step0=S.k;leave();document.body.classList.add('show');card.hidden=false;at('webBar').hidden=true;say('ההרצאה מחכה במקום שבו עצרת.');go.textContent='להמשיך';go.disabled=false;again.hidden=false;go.focus()};
  const steps=window.updateSteps;window.updateSteps=()=>{steps();paint()};setInterval(paint,400)
 }
 function paint(){
  if(!laid||!S.show||!S.d)return;const a=current(),on=S.d.slides.filter(x=>onRoute(x)&&!window.JourneyBoards?.passed(x)),n=on.indexOf(a)+1,bar=at('webWhere'),name=label(a),many=(n||'')+' מתוך '+on.length;
  if(bar.firstElementChild.textContent!==name)bar.firstElementChild.textContent=name;if(bar.lastElementChild.textContent!==many)bar.lastElementChild.textContent=many;
  const film=window.JourneyRoute?.now,b=at('webFilm');b.hidden=!film?.film||film.waits||S.busy;if(!b.hidden)b.textContent=film.playing&&!film.over?'לעצור את הסרט':film.over?'שוב מההתחלה':'לנגן את הסרט';
  let near='';try{near=!S.busy&&!window.JourneyFree?.on&&a&&JourneyNear.ready(a)?JOURNEY.stop(a).plan.content:''}catch{}at('webNear').hidden=near!=='pane'&&near!=='full'||near==='full'&&!paint.near;at('webNear').textContent=near==='full'?'חזרה למקום':'השקף מקרוב';if(paint.at!==S.i){paint.at=S.i;paint.near=false}
  at('webSound').setAttribute('aria-pressed',String(!window.JourneySound?.muted));at('webFree').hidden=phone||!window.JourneyFreeWanted?.();at('webFree').textContent=window.JourneyFree?.on?'חזרה להרצאה':'סיור חופשי';
  at('webFull').hidden=!document.documentElement.requestFullscreen;at('webFull').textContent=document.fullscreenElement?'חלון רגיל':'מסך מלא'
 }
 const asking=()=>{try{const o=JOURNEY.stop(current()).object?.raw;return o?.act?.asking&&o.state?.mark>0?o.act:null}catch{return null}};
 const press=(id,fn)=>{at(id).onclick=e=>{e.stopPropagation();e.currentTarget.blur();fn()}};
 press('webNext',()=>window.step(1));press('webBack',()=>window.step(-1));press('webList',()=>{if(S.busy)finishMovie(true);mapDialog()});press('webFree',()=>window.command('t','KeyT'));
 press('webSound',()=>{const off=!window.JourneySound?.muted;window.JourneySound?.mute(off);paint()});press('webFull',()=>fullscreen());press('webNear',()=>{if(JOURNEY.toggle()){paint.near=!paint.near;setTimeout(paint,900)}});press('webFilm',()=>{window.JourneyRoute?.toggle();setTimeout(paint,60)});
 again.onclick=()=>{from=step0=0;go.textContent='נכנסים…';begin_()};
 go.onclick=()=>open?begin_():enter();
 addEventListener('keydown',e=>{if(card.hidden||e.ctrlKey||e.altKey||e.metaKey)return;e.stopImmediatePropagation();if((e.key==='Enter'||e.key===' '||e.key==='ArrowLeft'||e.key==='PageDown')&&document.activeElement!==again){e.preventDefault();if(!e.repeat&&!go.disabled&&!go.hidden)go.click()}},true);
 if(!phone&&!navigator.connection?.saveData){const soon=()=>setTimeout(bring,250);document.readyState==='complete'?soon():addEventListener('load',soon,{once:true})}
})();
