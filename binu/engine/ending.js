
window.JourneyEnding=(() => {
 'use strict';
 const J=window.JOURNEY,K=window.JourneyKit,{clamp,ease,load}=K,box=document.querySelector('#screen'),black=document.querySelector('#black'),asked=new URLSearchParams(location.search).get('ending');
 const PASS=3000,GOES=2200,DUSK=500,BACK=450;
 const on=()=>asked!==null?asked!=='0':S.d?.journey?.ending!==false;
 const free=()=>!!window.JourneyFree?.on||!!window.JourneyFilms?.showing;
 const alone=()=>typeof sampler!=='undefined'&&sampler||typeof rehearsal!=='undefined'&&rehearsal;
 const last=()=>S.show&&!!current()&&findIndex(1)<0;
 let state='',t0=0,wait=0,leaving=false,evening=null,out=0,began=Date.now(),took=0,drawn='';
 const css=document.createElement('style');css.textContent=`#journeyEnding{position:absolute;inset:0;z-index:14;overflow:hidden;color:#F0E9D8;font-family:Assistant,"Segoe UI",Arial,sans-serif;cursor:default}
#journeyEnding[hidden]{display:none}#journeyEnding.away{visibility:hidden}
#journeyEnding .night{position:absolute;inset:0;background:radial-gradient(ellipse 80% 70% at 80% 0%,#17223C 0%,#0D1526 66%)}
#journeyEnding .page{position:absolute;top:0;left:0;width:1600px;height:900px;transform-origin:0 0;transform:var(--stage-fit)}
#journeyEnding .words{position:absolute;inset-inline-start:150px;top:0;height:900px;display:flex;flex-direction:column;justify-content:center;gap:30px}
#journeyEnding .words b{font-weight:500;font-size:236px;line-height:1}#journeyEnding .words span{font-weight:400;font-size:76px;line-height:1.2;color:#E5B867}
#journeyEnding .code{position:absolute;inset-inline-end:150px;top:0;height:900px;width:430px;display:flex;flex-direction:column;justify-content:center;gap:24px;text-align:center;font-weight:500;font-size:60px;line-height:1.2}
#journeyEnding .code svg{display:block;width:430px;height:430px}
#journeyEnding.bare .words{inset-inline:0;align-items:center}#journeyEnding.bare .code{display:none}`;document.head.append(css);
 const el=document.createElement('div');el.id='journeyEnding';el.hidden=true;el.innerHTML='<div class="night"></div><div class="page"><div class="words"><b></b><span></span></div><div class="code"></div></div>';box.append(el);
 const night=el.firstChild,page=el.lastChild;el.addEventListener('click',e=>e.stopPropagation());
 const SAYS={text:'תודה',text2:'אלעד רפואה'};
 function words(){
  const s=S.d.slides.find(a=>a.id==='28'),src=SOURCES.find(a=>a.id==='28'),lang=S.d.journey?.lang==='en'?'en':'he',f=(k,en)=>s?.fields?.[k]??(lang==='en'?en:src?.fields.find(x=>x.key===k)?.value??SAYS[k]);
  const c=S.d.journey?.companion,link=c&&window.JourneyLinks?.open([c],1)[0];return {lang,thanks:f('text','Thank you'),name:f('text2','Elad Refoua'),link,called:link?JourneyLinks.name(link,lang):''}
 }
 function draw(){
  const w=words(),key=JSON.stringify([w.lang,w.thanks,w.name,w.link?.href,w.called,S.d.journey?.dir]);if(key===drawn)return;drawn=key;
  el.lang=w.lang;page.dir=S.d.journey?.dir||(w.lang==='en'?'ltr':'rtl');const [b,n]=page.querySelectorAll('b,span'),code=page.querySelector('.code');b.textContent=w.thanks;n.textContent=w.name;code.replaceChildren();
  let ok=false;if(w.link&&window.JourneyQR)try{code.innerHTML=JourneyQR.svg(JourneyQR.make(w.link.href));code.dataset.href=w.link.href;const t=document.createElement('div');t.textContent=w.called;code.append(t);ok=true}catch(e){code.replaceChildren();console.warn('journey: the code of the ending: '+e.message)}
  el.classList.toggle('bare',!ok)
 }
 for(const [name,src] of [['JourneyQR','objects/scan/qr.js'],['JourneyLinks','objects/scan/links.js']])if(!window[name])load(src);
 const deep=()=>{const p=J.mode==='rest'&&J.stop(current()).plan;return p&&p.content==='world'&&p.world===window.JOURNEY_REGISTRY.hub?.85:1};
 let depth=1;
 function show(k){night.style.opacity=(depth*ease(clamp(k*1.2))).toFixed(3);page.style.opacity=ease(clamp((k-.4)/.6)).toFixed(3)}
 let turn=0;const loop=f=>{const n=++turn,tick=()=>{if(n!==turn)return;if(f())J.clock.ask(tick)};tick()};
 function dusk(){const H=window.JourneyHall;if(evening||!H||J.mode==='idle'||H.state.hour==='night')return;evening={was:H.state.hour};H.hour('night',{keep:false})}
 function light(){const H=window.JourneyHall,e=evening;evening=null;if(e&&H?.state.hour==='night')H.hour(e.was,{keep:false,now:true})}
 const clear=()=>!free()&&(J.mode==='rest'||J.mode==='idle')&&!S.busy;
 function open_(goes){
  if(state)return;leaving=!!goes;took=Date.now()-began;if(!leaving){window.JourneyRoute?.sink?.();haltMedia()}
  draw();depth=deep();state='going';out=0;t0=J.clock.time();wait=leaving?GOES:0;show(0);el.hidden=false;el.classList.remove('away');
  if(!motionOK()){show(1);state='open';presenter_();window.JourneySound?.tick?.();return}
  if(!leaving)dusk();
  loop(()=>{const t=J.clock.time()-t0;if(leaving&&t>=DUSK)dusk();const k=(t-wait)/PASS;show(clamp(k));if(k<1)return true;state='open';presenter_();return false});
  presenter_();window.JourneySound?.tick?.()
 }
 function close(now){
  if(!state)return;state='';leaving=false;light();window.JourneySound?.tick?.();const from=[night,page].map(x=>+x.style.opacity||0);
  if(now||!motionOK()){turn++;el.hidden=true}else{const a=J.clock.time();loop(()=>{const k=1-clamp((J.clock.time()-a)/BACK);night.style.opacity=(from[0]*k).toFixed(3);page.style.opacity=(from[1]*k*k).toFixed(3);if(k>0)return true;el.hidden=true;return false})}
  updateSteps()
 }
 setInterval(()=>{if(state)el.classList.toggle('away',!clear())},100);
 const before={step:window.step,edge:window.edge,select:window.selectSlide,begin:window.begin,presenter:window.updatePresenter,toggle:J.toggle};
 window.step=function(dir){
  if(state&&clear()&&black.hidden){if(dir<0){const him=leaving;if(him)before.step(-1);close()}return}
  const a=current(),k=S.k,r=before.step(dir);
  if(dir>0&&!state&&a===current()&&S.k===k+1&&!S.busy&&on()&&!free()&&!alone()&&last()&&J.mode==='rest'&&J.stop(a).object?.raw.act?.leaves)open_(true);
  return r
 };
 window.edge=function(dir){if(dir>0&&on()&&last()&&!free()&&!alone()&&!state&&!S.busy){open_(false);return}return before.edge(dir)};
 window.selectSlide=function(...x){close(true);return before.select(...x)};
 window.begin=function(...x){began=Date.now();return before.begin(...x)};
 J.toggle=()=>state&&clear()?false:before.toggle();
 const presenter_=()=>window.updatePresenter();
 window.updatePresenter=function(){
  before.presenter();if(!state)return;let d=null;try{d=typeof presenter!=='undefined'&&presenter&&!presenter.closed?presenter.document:null}catch{}if(!d?.querySelector('#here'))return;
  for(const [id,text] of [['now','סוף ההרצאה'],['phase','הזמן שעבר: '+duration(took/1000)],['hint',''],['upcoming',''],['next','']])d.querySelector('#'+id).textContent=text;d.querySelector('img').hidden=true
 };
 return {on,close,get state(){return state},get hush(){return !!state},get hour(){return evening?.was},get took(){return took},words}
})();
